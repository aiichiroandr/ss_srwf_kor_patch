import assert from 'node:assert/strict';
import {existsSync,openAsBlob} from 'node:fs';
import test from 'node:test';
import {addUnit,addWeapon,asset,core,discBlob,DISCS,find,have,inspectBlob,newLetters,openDisc,reopen,requestFor,sessionOf} from './helpers/nightly-golden.mjs';

const {aliceDigest,LINKED_SHIPPED_ALICE,withLinkedAlice}=await asset('nightly-linked-tsr.mjs'),{planLinkedCarry}=await asset('nightly-linked-carry.mjs'),
 {SOLO_TERRAIN_BASE}=await asset('nightly-editor-profiles.mjs'),{aliceCrewConfig}=await asset('editor-alice-crew-data.mjs'),{readResidentBlock,writeResidentBlock}=await asset('nightly-resident-block.mjs'),
 {readIntermissionGrant,setIntermissionGrant}=await asset('nightly-linked-settings.mjs');
const view=bytes=>new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
const LINKED=DISCS.filter(name=>name.startsWith('linked')),cartridge=process.env.SRWF_GOLDEN_SRW4_ROM;
const save=(opened,s,extra)=>core.exportEditedImage(opened.session,requestFor(s,{criticalFix:s.criticalFixes[0].enabled===1,glyphEntries:s.glyphEntries,...extra}),{});
const SPIRITS=[[1,1],[2,5],[3,10],[4,20],[5,30],[7,99]];
const spirits=row=>Object.assign(row,...SPIRITS.map(([id,level],i)=>({[`spirit${i+1}`]:id,[`spiritLevel${i+1}`]:level})));
const settings=v=>({critical:v.criticalFix.enabled,collection:v.collectionUnlock,pose:v.exsBeamPose.enabled,alice:v.alice.enabled,crew:v.alice.crew.enabled,sp:v.alice.crew.spBase});
// Both name cells of pilot 399 in the stored tables: six bytes are her name.
const storedNames=({session:{storedDecoded:bytes}})=>[12,13].map(list=>{const at=cell=>cell+view(bytes).getInt32(cell),from=at(at(list*4)+399*4);return [...bytes.subarray(from,from+6)];});
const SHIPPED={critical:true,collection:true,pose:true,alice:true,crew:true,sp:25};

test('her block takes other settings, and everything else in it counts',()=>{
 const block=Uint8Array.from({length:85},(_,i)=>i*7&255),form=withLinkedAlice({alice:block},LINKED_SHIPPED_ALICE);
 const crew=aliceCrewConfig({enabled:false,spBase:300,spirits:SPIRITS.map(([id,level])=>({id,level}))},{unitIds:LINKED_SHIPPED_ALICE.crew.unitIds});
 const next=withLinkedAlice(form,{enabled:true,crew});
 assert.notDeepEqual(next.alice,form.alice);assert.equal(aliceDigest(next),aliceDigest(form));
 assert.deepEqual(withLinkedAlice(next,LINKED_SHIPPED_ALICE).alice,form.alice);assert.equal(block[20],140,'the opened form stays as it is');
 const wrong={alice:next.alice.slice()};wrong.alice[46]^=1;assert.notEqual(aliceDigest(wrong),aliceDigest(form));
});
test('tables without the intermission routine have nothing to switch',()=>{
 const tables=Uint8Array.from({length:0x2e900},(_,i)=>i*13&255),before=tables.slice();
 assert.equal(readIntermissionGrant(tables),null);assert.deepEqual(setIntermissionGrant(tables,false),before);
});

// Each disc as its owner has it (tests/helpers/nightly-golden.mjs).
for(const name of LINKED){
 test(`${name}: the switches go off, stay off and give the shipped disc back`,{skip:!have(name),timeout:600000},async()=>{
  const opened=await openDisc(name),s=sessionOf(opened.view);assert.deepEqual(settings(opened.view),SHIPPED);
  s.collections[0].enabled=0;s.exsBeamPoses[0].enabled=0;s.criticalFixes[0].enabled=0;
  const off=await reopen(await save(opened,s)),again=sessionOf(off.view);
  assert.deepEqual(settings(off.view),{...SHIPPED,critical:false,collection:false,pose:false});assert.equal((await save(off,again)).bytesChanged,0);
  again.collections[0].enabled=1;again.exsBeamPoses[0].enabled=1;again.criticalFixes[0].enabled=1;
  assert.equal((await save(off,again)).sha256,opened.view.targetHash);
 });
 test(`${name}: ALICE's crew, SP and spirits change, and she can be left out`,{skip:!have(name),timeout:600000},async()=>{
  const opened=await openDisc(name),s=sessionOf(opened.view),plain=await openDisc(name),granted=v=>v.srw4Installed?.aliceEnabled;
  spirits(Object.assign(s.aiPilots[0],{crewEnabled:0,spBase:300}));
  const alone=await reopen(await save(opened,s));
  assert.deepEqual(settings(alone.view),{...SHIPPED,crew:false,sp:300});assert.deepEqual(alone.view.alice.crew.spirits.map(({id,level})=>[id,level]),SPIRITS);
  assert.equal(granted(alone.view),name==='linked4'?false:undefined);assert.equal((await save(alone,sessionOf(alone.view))).bytesChanged,0);
  const next=sessionOf(alone.view);next.aiPilots[0].enabled=0;
  const without=await reopen(await save(alone,next));assert.deepEqual(settings(without.view),{...SHIPPED,alice:false,crew:false,sp:300});
  // The dictionary of this disc keeps her entry, so her name stays with it.
  assert.deepEqual(storedNames(without),storedNames(opened));
  assert.ok(without.session.statTables.synced);assert.equal((await save(without,sessionOf(without.view))).bytesChanged,0);
  // Back as shipped: the compressed form may differ, what the game reads does not.
  const back=await reopen(await save(without,Object.assign(sessionOf(without.view),{aiPilots:sessionOf(plain.view).aiPilots})));
  assert.deepEqual(settings(back.view),SHIPPED);assert.equal(granted(back.view),granted(opened.view));
  for(const read of [disc=>disc.session.storedDecoded,disc=>disc.session.statTables.bytes,disc=>disc.session.linked.scenario])assert.ok(Buffer.from(read(back)).equals(Buffer.from(read(opened))));
 });
}
const newLetter=v=>newLetters(v,['뷁']);
const PRESETS=['s-gundam','ex-s-gundam','sirbine','zwauss','blood-temple'];
// What an owner might do in one sitting: everything the disc has room for.
function everything(s){
 for(const preset of [...PRESETS,...PRESETS])addUnit(s,preset);
 const copy=addWeapon(s,467,'새 라이플');find(s.units,1).weaponAdditions=[470,copy];find(s.weapons,6).name='새 사벨';find(s.units,2).hp+=100;
 spirits(Object.assign(s.aiPilots[0],{crewEnabled:0,spBase:44}));s.criticalFixes[0].enabled=0;s.collections[0].enabled=0;
 const level=s.scenario.rows('roster').find(row=>row.editable&&row.scenarioSlots.includes(74));level.initialLevel+=1;
 return {copy,extra:{titleLogo:false,dictionaryPortraits:true}};
}
function requireEverything(opened,{copy},hp){
 const {view:v,session}=opened;
 assert.deepEqual(settings(v),{critical:false,collection:false,pose:true,alice:true,crew:false,sp:44});
 assert.deepEqual(v.units.filter(row=>row.construction).map(row=>row.construction.preset).slice(7),[...PRESETS,...PRESETS]);
 assert.equal(find(v.weapons,copy).name,'새 라이플');assert.equal(find(v.weapons,6).name,'새 사벨');assert.equal(find(v.units,2).hp,hp);
 assert.deepEqual(find(v.units,1).weaponList.entries.slice(-2).map(entry=>entry.weaponIndex),[470,copy]);
 assert.equal(v.titleLogo.enabled,false);assert.equal(v.dictionaryPortraits.enabled,true);assert.deepEqual(session.glyphEntries.map(entry=>entry.unicode),['뷁']);
 assert.ok(session.statTables.synced);
}
for(const name of LINKED){
 test(`${name}: settings, additions, names and a new letter go into one file`,{skip:!have(name),timeout:600000},async()=>{
  const opened=await openDisc(name),s=sessionOf(opened.view),done=everything(s),{hp}=find(opened.view.units,2),glyphEntries=newLetter(opened.view);
  const first=await reopen(await save(opened,s,{...done.extra,glyphEntries}));requireEverything(first,done,hp+100);
  assert.equal((await save(first,sessionOf(first.view))).bytesChanged,0);
  // The crew comes back and rides the shipped pair, whatever else is on board.
  const next=sessionOf(first.view);next.aiPilots[0].crewEnabled=1;
  const crew=await reopen(await save(first,next));assert.deepEqual(crew.view.alice.crew.unitIds,[430,431,432,433]);assert.equal(settings(crew.view).crew,true);
  assert.deepEqual(crew.view.srw4Installed,opened.view.srw4Installed);
  // She can leave a full disc as well.
  const last=sessionOf(crew.view);last.aiPilots[0].enabled=0;last.aiPilots[0].crewEnabled=0;
  const without=await reopen(await save(crew,last));assert.equal(without.view.alice.enabled,false);assert.deepEqual(storedNames(without),storedNames(opened));
  assert.ok(without.session.statTables.synced);assert.equal((await save(without,sessionOf(without.view))).bytesChanged,0);
 });
}
test('the Fourth cartridge joins a disc with its own settings and additions',{skip:!have('linked','linked4')||!cartridge||!existsSync(cartridge),timeout:600000},async()=>{
 const N=await asset('nightly-main-editor.mjs'),[blob,rom]=await Promise.all([discBlob('linked'),openAsBlob(cartridge)]),{targetHash}=(await openDisc('linked')).view,{view:joined}=await openDisc('linked4');
 const connect=async(source,edit)=>{
  const opened=await N.inspectNightlyMainEditor(source.blob,{gameId:'srwf-final',targetSha256:source.sha256,targetSize:source.blob.size,imageKind:'local'},{});
  await N.attachNightlyMainSrw4(opened.session,await N.prepareNightlyMainSrw4(rom,{session:opened.session}),{});
  const s=sessionOf(opened.view),extra=edit?.(s,opened.view)??{};
  return N.exportNightlyMainEditor(opened.session,requestFor(s,{criticalFix:s.criticalFixes[0].enabled===1,glyphEntries:s.glyphEntries,...extra}),{});
 };
 const shipped={blob,sha256:targetHash};assert.equal((await connect(shipped)).sha256,joined.targetHash);
 let done;const first=await connect(shipped,(s,v)=>{done=everything(s);return {...done.extra,glyphEntries:newLetter(v)};}),hp=find(joined.units,2).hp+100;
 const again=await reopen(first);requireEverything(again,done,hp);assert.equal(again.view.baseTargetSha256,joined.targetHash);assert.equal(again.view.srw4Installed.aliceEnabled,false);
 assert.equal((await save(again,sessionOf(again.view))).bytesChanged,0);
 // The same edits saved first and the cartridge joined to that file later.
 const opened=await openDisc('linked'),s=sessionOf(opened.view),{extra}=everything(s),edited=await save(opened,s,{...extra,glyphEntries:newLetter(opened.view)});
 const later=await reopen(await connect({blob:edited.outputBlob,sha256:edited.sha256}));requireEverything(later,done,hp);
 assert.ok(Buffer.from(later.session.storedDecoded).equals(Buffer.from(again.session.storedDecoded)));assert.ok(Buffer.from(later.session.linked.scenario).equals(Buffer.from(again.session.linked.scenario)));
});
test('the storage check counts the Fourth stages in, and says by how much a disc is too full',{skip:!have('linked')||!cartridge||!existsSync(cartridge),timeout:600000},async()=>{
 const N=await asset('nightly-main-editor.mjs'),blob=await discBlob('linked'),{session,view:shown}=await N.inspectNightlyMainEditor(blob,{gameId:'srwf-final',targetSha256:'0'.repeat(64),targetSize:blob.size,imageKind:'local'},{});
 const words=[...new Set(shown.weapons.flatMap(row=>(row.name??'').split(/[^가-힣]+/)))].filter(word=>word.length>1);
 const named=count=>{const s=sessionOf(shown),rows=s.weapons.filter(row=>row.nameEditable&&!row.weaponClone&&!row.cloneEligible&&row.name?.length>1);
  for(let i=0;i<count;i++)rows[i*2].name=`${words[i*7%words.length]}${words[(i*31+3)%words.length]}${words[(i*17+5)%words.length]}`.slice(0,8);return requestFor(s,{criticalFix:true});};
 const size=budget=>budget.rows.find(row=>row.id==='tsr-disk').usedBytes,check=async count=>N.preflightNightlyMainEditor(session,named(count),{}).then(budget=>({used:size(budget)}),error=>({error}));
 const plain=await check(100);
 await N.attachNightlyMainSrw4(session,await N.prepareNightlyMainSrw4(await openAsBlob(cartridge),{session}),{});
 assert.ok((await check(100)).used>plain.used,'the stages take room of their own');
 let fits=100,over=null;for(let count=180;!over;count+=8){assert.ok(count<400);const found=await check(count);if(found.error)over={count,...found};else fits=count;}
 assert.equal(over.error.code,'EDITOR_TSR_GROWTH_UNSUPPORTED');assert.ok(over.error.details.packedBytes>over.error.details.writableBytes);
 await assert.rejects(N.exportNightlyMainEditor(session,named(over.count),{}),({code,details})=>code===over.error.code&&details.packedBytes===over.error.details.packedBytes);
 const {used}=await check(fits),{outputBlob}=await N.exportNightlyMainEditor(session,named(fits),{}),{tsr}=await core.locateIsoFiles(outputBlob);
 assert.equal(core.tsrStreamEnd(await core.readCdUserExtent(outputBlob,tsr.extentLba,tsr.byteLength,{})),used);
});
test('settings that disagree with each other or foreign bytes around them are refused',{skip:!have('linked4'),timeout:600000},async()=>{
 const opened=await openDisc('linked4'),blob=await discBlob('linked4'),s=sessionOf(opened.view);s.criticalFixes[0].enabled=0;s.aiPilots[0].crewEnabled=0;
 const {outputBlob:off}=await save(opened,s);
 const files=await core.locateIsoFiles(blob,undefined,['0','C6X.BIN','BTSR.BIN']);
 const put=async(source,file,change)=>{const bytes=(await core.readCdUserExtent(source,file.extentLba,file.byteLength,{})).slice();change(bytes,view(bytes));return (await core.rewriteCdUserExtent(source,file,bytes,{})).outputBlob;};
 // The resident block with a fitting checksum in all its places.
 const boot=async(source,change)=>{const block=await readResidentBlock(source),bytes=block.bytes.slice();change(bytes,view(bytes));return (await writeResidentBlock(source,block,bytes)).outputBlob;};
 const ids=(v,values)=>values.forEach((id,i)=>v.setUint32(0xe4c+i*4,id));
 const settingsOnly=await inspectBlob(await boot(off,(bytes,v)=>v.setUint32(0x8b8c,1)));assert.equal(settingsOnly.view.criticalFix.enabled,true);
 for(const [label,source,change] of [
  ['critical word 2',blob,source=>boot(source,(bytes,v)=>v.setUint32(0x8b8c,2))],
  ['one crew number cleared',blob,source=>boot(source,(bytes,v)=>v.setUint32(0xe4c,0))],
  ['another crew number',blob,source=>boot(source,(bytes,v)=>v.setUint32(0xe58,500))],
  ['crew off in the resident code only',blob,source=>boot(source,(bytes,v)=>ids(v,[0,0,0,0]))],
  ['crew on in the resident code only',off,source=>boot(source,(bytes,v)=>ids(v,[430,431,432,433]))],
  ['crew code',blob,source=>boot(source,bytes=>{bytes[0xb80]^=1;})],
  ['other resident code',blob,source=>boot(source,bytes=>{bytes[0x9000]^=1;})],
  ['one of the two resident copies',blob,source=>put(source,files.c6x,(bytes,v)=>v.setUint32(0x8b8c,0))],
  ['another opcode at the collection switch',blob,source=>put(source,files[0],(bytes,v)=>v.setUint16(0x17fb4,0xe000))],
  ['main program',off,source=>put(source,files[0],bytes=>{bytes[0x5000]^=1;})],
  ['pose name without its points',blob,source=>put(source,{...files.btsr,byteLength:81920},bytes=>{bytes[80814]=0x35;})],
  ['point file',off,source=>put(source,files.btsr,bytes=>{bytes[0x900]^=1;})],
 ])await assert.rejects(async()=>inspectBlob(await change(source)),error=>/^EDITOR_/.test(error.code),label);
});
test('the settings of a standalone disc follow to the linked one',{skip:!have('solo','solo4','linked4'),timeout:900000},async()=>{
 const linked=await openDisc('linked4'),solo4=await openDisc('solo4'),solo=await openDisc('solo');
 const change=async(opened,edit,extra)=>{const s=sessionOf(opened.view);edit(s.aiPilots[0]);return reopen(await core.exportEditedImage(opened.session,requestFor(s,extra),{}));};
 const joined=async({view:source})=>{
  const plan=planLinkedCarry(source,linked.view,SOLO_TERRAIN_BASE);assert.deepEqual(plan.left,[]);
  const {view:v}=await reopen(await core.exportEditedImage(linked.session,plan.request,{}));return [settings(v),v.alice.crew.spirits.map(({id,level})=>[id,level])];
 };
 const own=SPIRITS,shipped=linked.view.alice.crew.spirits.map(({id,level})=>[id,level]);
 // A disc with her units shows whether she rides. Off there is off here.
 assert.deepEqual(await joined(solo4),[{...SHIPPED,alice:false,crew:false},shipped]);
 const on=await change(solo4,row=>Object.assign(spirits(row),{enabled:1,crewEnabled:1,spBase:66}));assert.deepEqual(await joined(on),[{...SHIPPED,sp:66},own]);
 const crewless=await change(on,row=>{row.crewEnabled=0;},{exsBeamPose:false});assert.deepEqual(await joined(crewless),[{...SHIPPED,pose:false,crew:false,sp:66},own]);
 const without=await change(on,row=>Object.assign(row,{enabled:0,crewEnabled:0}));assert.deepEqual(await joined(without),[{...SHIPPED,alice:false,crew:false,sp:66},own]);
 // Her crew cannot be on without one of her units, so off says nothing there.
 const early=await change(solo,row=>Object.assign(row,{enabled:1,spBase:77}));assert.equal(early.view.alice.crew.enabled,false);assert.deepEqual(await joined(early),[{...SHIPPED,sp:77},shipped]);
});
