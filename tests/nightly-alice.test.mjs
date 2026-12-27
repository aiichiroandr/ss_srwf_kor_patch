// ALICE on the standalone v0.4 disc: her crew code lies in the resident block,
// her portrait takes number 343 and her data the freed part of the unit table.
import assert from 'node:assert/strict';
import test from 'node:test';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {addUnit,addWeapon,asset,core,have,inspectBlob,openDisc,reopen,requestFor,sessionOf} from './helpers/nightly-golden.mjs';
import {buildDisc} from './helpers/synthetic-iso.mjs';

const {changeNightlyAliceCrew,inspectNightlyAliceCrew,nightlyCrewCode}=await asset('nightly-alice-native.mjs'),{NIGHTLY_ALICE_CREW:CREW}=await asset('nightly-alice-crew-code.mjs'),
 {RESIDENT_BLOCK,readResidentBlock,writeResidentBlock}=await asset('nightly-resident-block.mjs'),{ALICE_CREW_NATIVE}=await asset('editor-alice-crew-native.mjs'),
 {carryLeftovers,carryPreset,carryRequest,carrySession}=await asset('editor-carry.mjs'),
 {bytesEqual}=await asset('editor-bytes.mjs'),{buildPreset}=await asset('editor-preset.mjs');
const IP={extentLba:0,byteLength:0x1800},MIXED={code:'EDITOR_ALICE_INVALID'};

test('the crew code is what the assembler makes of our source',()=>{
 const path=name=>fileURLToPath(new URL(`../${name}`,import.meta.url));
 execFileSync('python3',[path('scripts/build_alice_crew_nightly_code.py'),'--module',path('assets/nightly-alice-crew-code.mjs'),'--check']);
 assert.throws(()=>nightlyCrewCode([5,5]),MIXED);assert.throws(()=>nightlyCrewCode([1,2,3,4,5]),MIXED);assert.throws(()=>nightlyCrewCode([512]),MIXED);
});

// A disc with nothing but the three places the crew touches.
async function crewDisc(){
 const block=new Uint8Array(RESIDENT_BLOCK.byteLength),exec=new Uint8Array(ALICE_CREW_NATIVE.execBytes);
 for(let i=0x1000;i<block.length;i++)block[i]=i*7;
 for(const {offset,old} of ALICE_CREW_NATIVE.callSites)new DataView(exec.buffer).setUint32(offset,old);
 const mirror=new Uint8Array(block.length+4096);mirror.set(block);
 const {blob}=buildDisc({slot:new Uint8Array(0),extraFiles:[{name:'0',bytes:exec},{name:'C6X.BIN',bytes:mirror},{name:'C6B.BIN',bytes:block}]});
 const files=await core.locateIsoFiles(blob,undefined,['C6X.BIN','C6B.BIN']),ip=await core.readCdUserExtent(blob,IP.extentLba,IP.byteLength,{});
 assert.equal(await readResidentBlock(blob),null);
 return (await writeResidentBlock(blob,{ip,files},block)).outputBlob;
}
const bytesOf=async blob=>new Uint8Array(await blob.arrayBuffer());
test('the crew code goes in, changes its units and comes out without a trace',async()=>{
 const disc=await crewDisc();assert.deepEqual((await inspectNightlyAliceCrew(disc)).unitIds,[]);
 const on=await changeNightlyAliceCrew(disc,[430]),more=await changeNightlyAliceCrew(on.outputBlob,[430,431,432,433]);
 assert.deepEqual((await inspectNightlyAliceCrew(more.outputBlob)).unitIds,[430,431,432,433]);assert.ok(await readResidentBlock(more.outputBlob));
 assert.equal((await changeNightlyAliceCrew(more.outputBlob,[430,431,432,433])).changedSectors.length,0);
 assert.ok(bytesEqual(await bytesOf((await changeNightlyAliceCrew(more.outputBlob,[])).outputBlob),await bytesOf(disc)));
});
test('half an installation or a copy that differs is no known state',async()=>{
 const disc=await crewDisc(),on=(await changeNightlyAliceCrew(disc,[430,431])).outputBlob,{resident,file,exec}=await inspectNightlyAliceCrew(on),at=CREW.base-RESIDENT_BLOCK.address;
 const block=edit=>{const next=resident.bytes.slice();edit(next);return next;},calls=edit=>{const next=exec.slice();edit(new DataView(next.buffer));return next;};
 const foreign=[
  (await writeResidentBlock(on,resident,block(next=>{next[at+40]^=1;}))).outputBlob,
  (await writeResidentBlock(on,resident,block(next=>{next[at+CREW.unitLiterals[3]+3]=5;}))).outputBlob,
  (await writeResidentBlock(on,resident,block(next=>next.fill(0,at,at+CREW.scratchEnd-CREW.base)))).outputBlob,
  (await writeResidentBlock(on,resident,block(next=>{next[at+CREW.scratchEnd-CREW.base-1]=1;}))).outputBlob,
  (await core.rewriteCdUserExtent(on,file,calls(view=>view.setUint32(ALICE_CREW_NATIVE.callSites[5].offset,ALICE_CREW_NATIVE.callSites[5].old)))).outputBlob,
  (await core.rewriteCdUserExtent(on,resident.files.c6b,block(next=>{next[0x2000]^=1;}))).outputBlob,
  (await core.rewriteCdUserExtent(on,IP,resident.ip.with(0x1678,resident.ip[0x1678]^1))).outputBlob,
 ];
 for(const blob of foreign){assert.equal(await inspectNightlyAliceCrew(blob),null);await assert.rejects(changeNightlyAliceCrew(blob,[]),MIXED);}
});

const settings=row=>({enabled:row.enabled,crewEnabled:row.crewEnabled,spBase:row.spBase,spirit1:row.spirit1,spiritLevel1:row.spiritLevel1});
const WANT={enabled:1,crewEnabled:1,spBase:44,spirit1:3,spiritLevel1:7};
for(const name of ['solo','solo4'])test(`${name}: ALICE goes on with everything else, survives reopening alone and comes off again`,{skip:!have(name)},async()=>{
 const first=await openDisc(name),s=sessionOf(first.view);
 assert.equal(first.view.alice.available,true);assert.equal(first.view.savePilotCatalog.aliceAbsent,true);
 if(name==='solo')for(const concept of ['s-gundam','ex-s-gundam'])addUnit(s,concept);
 const crew=s.units.filter(row=>['s-gundam','s-g-cruiser','ex-s-gundam','g-cruiser'].includes(row.construction?.preset)).map(row=>row.recordIndex);
 Object.assign(s.aiPilots[0],WANT);s.weapons.find(row=>row.recordIndex===6).name='새 사벨';s.units.find(row=>row.recordIndex===2).hp+=100;
 const extra={criticalFix:true,dictionaryPortraits:true,titleLogo:false},out=await core.exportEditedImage(first.session,requestFor(s,extra),{}),on=await reopen(out),{alice}=on.view;
 assert.deepEqual([alice.enabled,alice.crew.enabled,alice.faceId,alice.crew.unitIds],[true,true,343,crew]);assert.deepEqual(settings(sessionOf(on.view).aiPilots[0]),WANT);
 assert.equal(on.view.pilots.find(row=>row.recordIndex===399).name,'ALICE');assert.equal(on.session.statTables.synced,true);
 assert.equal(on.session.storedDecoded.length,first.session.storedDecoded.length);
 assert.deepEqual([on.view.criticalFix.enabled,on.view.dictionaryPortraits.enabled,on.view.titleLogo.enabled],[true,true,false]);
 assert.equal(on.view.weapons.find(row=>row.recordIndex===6).name,'새 사벨');assert.equal(on.view.units.find(row=>row.recordIndex===2).hp,first.view.units.find(row=>row.recordIndex===2).hp+100);
 assert.equal(on.view.savePilotCatalog.aliceAbsent,undefined);assert.equal(Boolean(on.view.savePilotCatalog.aliceDependent),name==='solo4');
 if(name==='solo4')assert.equal(on.view.srw4Installed.aliceEnabled,true);
 assert.equal((await core.exportEditedImage(on.session,requestFor(sessionOf(on.view),extra),{})).sha256,out.sha256);
 // Crew off: a plain unit for the save editor. The code goes, the portrait stays.
 const plain=sessionOf(on.view);plain.aiPilots[0].crewEnabled=0;
 const crewless=await reopen(await core.exportEditedImage(on.session,requestFor(plain,extra),{}));
 assert.deepEqual([crewless.view.alice.enabled,crewless.view.alice.crew.enabled,crewless.view.savePilotCatalog.aliceAbsent],[true,false,true]);
 assert.deepEqual((await inspectNightlyAliceCrew(crewless.session.sourceBlob)).unitIds,[]);
 const none=sessionOf(on.view);Object.assign(none.aiPilots[0],{enabled:0,crewEnabled:0});
 const off=await reopen(await core.exportEditedImage(on.session,requestFor(none,{criticalFix:false,dictionaryPortraits:false,titleLogo:true}),{}));
 assert.equal(off.view.alice.enabled,false);assert.notEqual(off.view.pilots.find(row=>row.recordIndex===399).name,'ALICE');assert.equal(off.view.savePilotCatalog.aliceAbsent,true);
 // Removing ALICE keeps both new Gundams. Their Ex-S motion still needs
 // the packed caption index at soft reset, identical to the cold-boot one.
 const expected=(await readResidentBlock(first.session.sourceBlob)).bytes;
 if(name==='solo'){
  const cold=await core.readCdUserExtent(off.session.sourceBlob,54,4096);
  const index=cold.subarray(0x768,0x768+19*16+4);
  const {sha256Hex}=await asset('sha256.mjs');
  assert.equal(sha256Hex(index),'79d9e38f06767b768eec627bcba73ca0764945c7684d203980a84479c792add9');
  expected.set(index,0x1b88);
  const map=await core.readCdUserExtent(first.session.sourceBlob,991,2048);
  expected.set(map.subarray(0x580,0x5a0),0x1b88+index.length);
 }
 assert.ok(bytesEqual((await readResidentBlock(off.session.sourceBlob)).bytes,expected));
 // One foreign byte in the resident block: this disc is nobody's.
 const {resident}=await inspectNightlyAliceCrew(out.outputBlob),bytes=resident.bytes.slice();bytes[0x30]^=1;
 await assert.rejects(inspectBlob((await writeResidentBlock(out.outputBlob,resident,bytes)).outputBlob),{code:'EDITOR_CUSTOM_PROVENANCE'});
 await assert.rejects(inspectBlob((await core.rewriteCdUserExtent(out.outputBlob,resident.files.c6b,bytes)).outputBlob),{code:'EDITOR_CUSTOM_PROVENANCE'});
});
test('solo4: ALICE, clones, added weapons, one more unit and many names fit together',{skip:!have('solo4')},async()=>{
 const first=await openDisc('solo4'),s=sessionOf(first.view),texts=new Map();
 // The Fourth's own S, Ex-S and their two cruisers fill her four places, so a further S goes without her.
 const alone=addUnit(s,'s-gundam');Object.assign(s.aiPilots[0],{enabled:1,crewEnabled:1});
 for(let i=0;i<10;i++){const name=`새 라이플 ${String.fromCharCode(0xff21+i)}`;texts.set(addWeapon(s,467+i,name),name);}
 let armed=0;for(const row of s.units)if(armed<20&&row.recordIndex&&row.editable&&!row.construction&&row.weaponAdditionLimit>1){row.weaponAdditions=[467,470];armed++;}
 const named=s.weapons.filter(row=>row.nameEditable&&row.name.length>1&&!row.weaponClone&&!row.cloneEligible),letters='가나다라마바사아자차';
 for(let i=0;i<190;i++){const row=named[i*3];row.name=`${letters[i%10]}${letters[Math.floor(i/10)%10]} 초월빔${letters[Math.floor(i/100)]}포`;texts.set(row.recordIndex,row.name);}
 const out=await core.exportEditedImage(first.session,requestFor(s),{}),again=await reopen(out);
 assert.equal(again.view.alice.crew.enabled,true);assert.equal(again.view.alice.crew.unitIds.length,4);assert.ok(!again.view.alice.crew.unitIds.includes(alone));
 assert.equal(again.session.weaponClones.length,first.session.weaponClones.length+10);
 for(const [id,text] of texts)assert.equal(again.view.weapons.find(row=>row.recordIndex===id).name,text);
 assert.equal((await core.exportEditedImage(again.session,requestFor(sessionOf(again.view)),{})).sha256,out.sha256);
});
test('ALICE of an edited v0.3 disc follows, from the image and from its JSON file',{skip:!have('solo','v03')},async()=>{
 const old=await openDisc('v03'),s=sessionOf(old.view);for(const concept of ['s-gundam','ex-s-gundam'])addUnit(s,concept);Object.assign(s.aiPilots[0],WANT);
 const image=await core.exportEditedImage(old.session,requestFor(s),{}),edited=await core.inspectPatchedImage(image.outputBlob,{gameId:'srwf-final',imageKind:'local',targetSize:image.size,targetSha256:image.sha256},{});
 assert.equal(edited.view.alice.faceId,342);
 const saved=buildPreset({gameId:'srwf-final',releaseId:null,createdAt:new Date()},{unit:s.units,weapon:s.weapons,alice:s.aiPilots});
 for(const [from,file] of [['image',null],['json',saved]]){
  const {session,view}=await openDisc('solo'),target=sessionOf(view),{request,skipped}=carryRequest(file??carryPreset(carrySession(edited.view),target),target);
  assert.deepEqual(skipped,[],from);if(!file)assert.deepEqual(carryLeftovers(edited.view,target),[]);
  const {alice}=(await reopen(await core.exportEditedImage(session,request,{}))).view;
  assert.deepEqual([alice.enabled,alice.faceId,alice.crew.enabled,alice.crew.unitIds.length,alice.crew.spBase,alice.crew.spirits[0]],[true,343,true,2,44,{id:3,level:7}],from);
 }
});
