import assert from 'node:assert/strict';
import {existsSync,openAsBlob,readFileSync} from 'node:fs';
import {join} from 'node:path';
import test from 'node:test';
import {assetUrl} from './helpers/asset-url.mjs';

// Some modules load their own data files; the site serves them over HTTP.
const nativeFetch=globalThis.fetch;
globalThis.fetch=async(url,options)=>{const file=new URL(url);if(file.protocol!=='file:')return nativeFetch(url,options);file.search='';return new Response(readFileSync(file));};
const core=await import(assetUrl('editor-core.mjs')),linked=await import(assetUrl('nightly-linked-scenario.mjs')),
 {readScenarioArchive}=await import(assetUrl('editor-scenario-archive.mjs'));
const view=bytes=>new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
const same=(a,b)=>a.length===b.length&&a.every((value,i)=>value===b[i]);

// A linked-shaped archive: body 0 for slot 0, Final bodies, then F bodies.
function noise(seed,length){const out=new Uint8Array(length);let x=seed;for(let i=0;i<length;i++){x=(x*1103515245+12345)&0x7fffffff;out[i]=x>>16;}return out;}
function scriptBody(seed,length=400,shared=300){
 const out=new Uint8Array(length);out.set(noise(seed,length-shared),shared);
 for(let i=0;i<14;i++)view(out).setInt32(i*4,104);
 return out;
}
async function archive({slack=0}={}){
 const groups=[[0],...Array.from({length:126},(_,i)=>[74+i]),...Array.from({length:72},(_,i)=>[1+i]),[73]];
 const streams=[];for(const [i] of groups.entries())streams.push(await core.compressTsr(scriptBody(i+1)));
 const starts=[];let at=1600;for(const stream of streams){at=(at+3)&~3;starts.push(at);at+=stream.length;}
 const bytes=new Uint8Array(at+slack),v=view(bytes);
 groups.forEach((slots,i)=>{const end=i===groups.length-1?bytes.length:starts[i]+streams[i].length;bytes.set(streams[i],starts[i]);
  for(const slot of slots){v.setUint32(slot*8,starts[i]-slot*8);v.setUint32(slot*8+4,end-slot*8);}});
 return bytes;
}

test('a body that no longer fits moves the ones behind it, and nothing else changes',async()=>{
 const source=await archive({slack:400}),before=readScenarioArchive(source,'srwf-final');
 const wanted=before.bodies[5].decoded.slice();wanted.set(noise(777,120),120);
 const {bytes,rows}=await linked.storeScenarioBodies(source,new Map([[5,wanted]])),after=readScenarioArchive(bytes,'srwf-final');
 assert.equal(bytes.length,source.length);
 assert.ok(rows[0].usedBytes>before.bodies[5].end-before.bodies[5].start,'the edit has to outgrow its place');
 assert.deepEqual([...after.slots],[...before.slots]);
 for(const [i,body] of after.bodies.entries())assert.ok(same(body.decoded,i===5?wanted:before.bodies[i].decoded),`body ${i}`);
 assert.equal(linked.linkedScenarioDigest(bytes),linked.linkedScenarioDigest(source));
 const back=await linked.storeScenarioBodies(source,new Map());assert.ok(same(back.bytes,source));
});
test('an edit that does not fit anywhere is refused instead of cut',async()=>{
 const source=await archive(),{bodies}=readScenarioArchive(source,'srwf-final'),wanted=bodies[5].decoded.slice();
 wanted.set(noise(777,240),110);
 await assert.rejects(linked.storeScenarioBodies(source,new Map([[5,wanted]])),{code:'EDITOR_SCENARIO_GROWTH_UNSUPPORTED'});
});
test('the F half is behind the digest, never in the projection',async()=>{
 const source=await archive({slack:400}),{bodies}=readScenarioArchive(source,'srwf-final'),fBody=bodies.findIndex(body=>body.slots.includes(30));
 const wanted=bodies[fBody].decoded.slice();wanted[350]^=1;
 const {bytes}=await linked.storeScenarioBodies(source,new Map([[fBody,wanted]]));
 assert.notEqual(linked.linkedScenarioDigest(bytes),linked.linkedScenarioDigest(source));
 assert.ok(!linked.linkedFinalBodies(readScenarioArchive(source,'srwf-final')).some(body=>body?.slots.includes(30)));
});
test('map projection drops the F directory entries and stores edits back in place',()=>{
 const counts={all:5,final:3},lengths=[40,24,32,48,16],bytes=new Uint8Array(40+160),v=view(bytes);let at=40;
 // Two cells per member, both relative to themselves: its start and its end.
 lengths.forEach((length,i)=>{bytes.set(noise(i+9,length),at);v.setUint32(i*8,at-i*8);at+=length;v.setUint32(i*8+4,at-i*8-4);});
 const projected=linked.projectLinkedMembers(bytes,counts);
 assert.equal(projected.length,24+96);assert.equal(view(projected).getUint32(8)+8,24+40);
 const edited=projected.slice();edited[24+45]^=0x55;
 const stored=linked.storeLinkedMaps(bytes,projected,edited,counts);
 assert.deepEqual([...stored.keys()].filter(i=>stored[i]!==bytes[i]),[40+45]);
 assert.throws(()=>linked.storeLinkedMaps(bytes,edited,projected,counts),{code:'EDITOR_MAP_INVALID'});
});
// What the page sends for every row, changed or not.
const RANKS=['ground','sea','air','space'],FIELDS={
 unit:row=>['hp','en','armor','speed','limit','killMoney','killExp','partSlots','move',...RANKS,...[1,2,3,4].flatMap(n=>['ability'+n,'abilityValue'+n]),'shield','parry',...Object.keys(row).filter(key=>/^weapon\d+$/.test(key))],
 pilot:()=>['exp','atk','shot','agi','hit','tech','cnt','mp',...RANKS,...['attack','shot','hit','tech','agi','cnt','mind','sync'].map(name=>name+'Growth')],
 weapon:row=>['attack','hit','critical','minRange','maxRange','terrain','energy','ammo','requiredMorale','requiredSkill',...(typeof row.postMove==='boolean'?['postMove']:[])],
};
// The rest needs the discs: a folder with linked.bin and linked4.bin.
const folder=process.env.SRWF_GOLDEN_NIGHTLY_DIR;
for(const name of ['linked','linked4']){
 const file=folder&&join(folder,name+'.bin');
 test(`${name}: opens, edits, saves and reopens on its own`,{skip:!file||!existsSync(file)},async()=>{
  const trust=await import(assetUrl('nightly-editor-trust.mjs')),stat=await import(assetUrl('nightly-stat-tables.mjs')),{LINKED_SRW4_HASH}=await import(assetUrl('nightly-srw4-profile.mjs')),{NIGHTLY}=await import(assetUrl('nightly-build.mjs'));
  const sha256=name==='linked'?NIGHTLY.target.sha256:LINKED_SRW4_HASH,blob=await openAsBlob(file),{session,view:shown}=await trust.inspectNightlyEditorImage(blob,{sha256});
  assert.equal(shown.provenanceMode,'accepted');assert.equal(shown.deployments.length,3106);assert.equal(shown.rosterLevels.length,382);assert.equal(shown.maps.length,127);
  assert.deepEqual(shown.units.filter(row=>row.construction).map(row=>row.recordIndex),[430,431,432,433,434,435,436]);
  assert.equal(Boolean(shown.srw4Installed?.aliceEnabled),name==='linked4');assert.ok(shown.alice.enabled&&shown.alice.available&&shown.alice.crew.enabled);
  const pairs=list=>list.map(({id,level})=>({id,level}));
  const rowsOf=(kind,rows)=>rows.map(row=>({recordIndex:row.recordIndex,fields:Object.fromEntries(FIELDS[kind](row).map(key=>[key,row[key]])),
   ...(kind==='pilot'?{specialAbilities:pairs(row.specialAbilities??[]),...(Array.isArray(row.spirits)?{spirits:pairs(row.spirits)}:{})}:{})}));
  const base={sessionToken:session.sessionToken,unitEdits:rowsOf('unit',shown.units),pilotEdits:rowsOf('pilot',shown.pilots),weaponEdits:rowsOf('weapon',shown.weapons)};
  const untouched=await core.exportEditedImage(session,base);assert.equal(untouched.bytesChanged,0);assert.equal(untouched.sha256,sha256);

  const unitOf=(rows,id)=>rows.find(row=>row.recordIndex===id),unit=unitOf(shown.units,3);
  const placed=[118,130,133,137,147,157].map(slot=>shown.deployments.find(row=>row.scenarioSlots.includes(slot)&&row.editable&&row.width));
  const level=shown.rosterLevels.find(row=>row.scenarioSlots.includes(74));
  const output=await core.exportEditedImage(session,{...base,unitEdits:base.unitEdits.map(edit=>edit.recordIndex===3?{...edit,fields:{...edit.fields,hp:unit.hp+100,weapon1:unit.weapon2}}:edit),
   deploymentEdits:placed.map(row=>({recordIndex:row.recordIndex,x:(row.x+1)%row.width,y:row.y})),rosterLevelEdits:[{recordIndex:level.recordIndex,initialLevel:level.initialLevel+1}]});
  const reopened=await trust.inspectNightlyEditorImage(output.outputBlob,{sha256:output.sha256});
  assert.equal(reopened.view.provenanceMode,'bounded-editor-profile');assert.equal(reopened.view.baseTargetSha256,sha256);
  assert.equal(unitOf(reopened.view.units,3).hp,unit.hp+100);assert.equal(unitOf(reopened.view.units,3).weapon1,unit.weapon2);
  for(const row of placed)assert.equal(reopened.view.deployments.find(item=>item.recordIndex===row.recordIndex).x,(row.x+1)%row.width);
  assert.deepEqual(reopened.view.srw4Installed,shown.srw4Installed);
  assert.deepEqual(reopened.session.scenario.srw4StartRoster,session.scenario.srw4StartRoster);
  // Both tables of the stat file follow, with a weapon count that matches.
  const {bytes,base:own}=reopened.session.statTables;assert.ok(stat.inspectStatFile(bytes,reopened.session.storedDecoded,own).synced);
  for(const start of [4096,4096+79872]){
   const table=bytes.subarray(start,start+79872),at=12+view(table).getInt32(12);let count=0;
   while(view(table).getUint16(at+48+count*4))count++;
   assert.equal(view(table).getUint16(at+36),unit.hp+100);assert.equal(table[at+46],count);
  }
  const files=await core.locateIsoFiles(blob,undefined,['FACE.BIN','MAP_MAP.BIN']);
  for(const target of [files.face,files.map_map]){
   const changed=await core.readCdUserExtent(blob,target.extentLba,target.byteLength);changed[changed.length-5000]^=1;
   const {outputBlob}=await core.rewriteCdUserExtent(blob,target,changed);
   await assert.rejects(trust.inspectNightlyEditorImage(outputBlob,{sha256:'0'.repeat(64)}),{code:'EDITOR_CUSTOM_PROVENANCE'});
  }
 });
}
