// The v0.4 dictionary switch: the eight default protagonists in the person
// list. The F-linked discs ship the unit and ALICE entries; on a standalone
// disc they come with the switch.
import assert from 'node:assert/strict';
import test from 'node:test';
import {asset,core,discBlob,have,inspectBlob,openDisc,reopen,requestFor,sessionOf} from './helpers/nightly-golden.mjs';

const {NIGHTLY_DICTIONARY:N,composeNightlyDictionaryWindow,nightlyDictionaryExecState,nightlyDictionaryWindowForm,setNightlyDictionaryExec}=await asset('nightly-dictionary.mjs'),
 {NIGHTLY_DICTIONARY_DATA:D}=await asset('nightly-dictionary-data.mjs'),{writeDictionaryOutputSwitch}=await asset('editor-dictionary-options.mjs'),
 {planLinkedCarry}=await asset('nightly-linked-carry.mjs'),{SOLO_TERRAIN_BASE}=await asset('nightly-editor-profiles.mjs');
const invalid={code:'EDITOR_DICTIONARY_PORTRAIT_INVALID'};
function stockExec(){const bytes=new Uint8Array(758232),view=new DataView(bytes.buffer);for(const [at,value] of [...N.queue,...N.cells])view.setUint32(at,value);return bytes;}

test('every state of the nine EXEC cells reads back and is undone exactly; nothing else is accepted',()=>{
 const base=stockExec();
 for(const heroes of [false,true])for(const alice of [false,true])for(const units of [false,true]){
  const want={enabled:true,heroes,alice,units},out=setNightlyDictionaryExec(base,want);
  assert.deepEqual({...nightlyDictionaryExecState(out)},want);
  assert.deepEqual(setNightlyDictionaryExec(out,{enabled:false}),base);
  for(const [at] of N.cells){
   const bad=out.slice();bad[at+3]^=2;
   assert.equal(nightlyDictionaryExecState(bad),null);assert.throws(()=>setNightlyDictionaryExec(bad,want),invalid);
  }
 }
 for(const [at] of N.queue){const bad=base.slice();bad[at]^=1;assert.equal(nightlyDictionaryExecState(bad),null);}
});
test('the authored parts stay behind the stock text and never overlap',()=>{
 for(const segments of [[...D.persons,D.heroList],D.robots]){
  let end=D.tailStart;
  for(const [at,text] of [...segments].sort((a,b)=>a[0]-b[0])){assert.ok(at>=end);end=at+Buffer.from(text,'base64url').length;assert.ok(end<=D.sectionBytes);}
 }
});
test('a v0.4 save asks for the entries of what it really installs, and v0.3 code stays out',async()=>{
 const calls=[],written={outputBlob:'before',bytesChanged:3},ops={changeNightlyDictionaryImage:async(blob,options)=>{calls.push([blob,options]);return {outputBlob:'after',changedSectors:options.enabled?[1,2]:[]};}};
 const write=(enabled,alice,units)=>writeDictionaryOutputSwitch(written,{enabled,alice,units,gameId:'srwf-final',nightly:'solo'},{finish:next=>next,ops});
 assert.deepEqual(await write(true,true,false),{outputBlob:'after',bytesChanged:3+2*2352});
 assert.equal(await write(false,false,true),written);
 assert.deepEqual(calls.map(([blob,{enabled,alice,units}])=>[blob,enabled,alice,units]),[['before',true,true,false],['before',false,false,true]]);
});

const readWindow=async(name,disc)=>core.readCdUserExtent(await discBlob(name),N.extents[disc],D.windowBytes,{});
test('the windows of both discs convert into each other byte for byte',{skip:!have('solo','linked')},async()=>{
 const plain=await readWindow('solo','solo'),shipped=await readWindow('linked','linked');
 assert.equal(nightlyDictionaryWindowForm(plain),'plain');assert.equal(nightlyDictionaryWindowForm(shipped),'shipped');
 const forms={plain,shipped,heroes:await composeNightlyDictionaryWindow(plain,'heroes')};
 for(const from of Object.keys(forms))for(const to of Object.keys(forms))
  assert.deepEqual(await composeNightlyDictionaryWindow(forms[from],to,undefined,{from}),forms[to],`${from} -> ${to}`);
});
const save=(disc,extra)=>core.exportEditedImage(disc.session,requestFor(sessionOf(disc.view),extra),{});
for(const [name,has] of [['solo',{alice:false,units:false}],['solo4',{alice:false,units:true}],['linked',{alice:true,units:true}],['linked4',{alice:true,units:true}]]){
 test(`${name}: the hidden heroes are off as shipped and switch both ways`,{skip:!have(name)},async()=>{
  const disc=await openDisc(name),{available,enabled}=disc.view.dictionaryPortraits;
  assert.deepEqual({available,enabled},{available:true,enabled:false});
  const plain=await save(disc,{}),on=await save(disc,{dictionaryPortraits:true}),again=await reopen(on),state=again.view.dictionaryPortraits;
  assert.deepEqual({enabled:state.enabled,alice:state.alice,units:state.units},{enabled:true,...has});
  assert.equal((await save(again,{})).sha256,on.sha256,'a request without the switch keeps it on');
  assert.equal((await save(again,{dictionaryPortraits:false})).sha256,plain.sha256,'off gives the shipped dictionary back');
  // Neither a hook without its data nor a stray byte of the data is a known state.
  const {0:exec,dic}=await core.locateIsoFiles(on.outputBlob,undefined,['0','DIC.BIN']);
  for(const [file,at] of [[exec,N.cells[0][0]+3],[dic,D.windowBytes-1]]){
   const bytes=await core.readCdUserExtent(on.outputBlob,file.extentLba,file.byteLength,{});bytes[at]^=2;
   await assert.rejects(inspectBlob((await core.rewriteCdUserExtent(on.outputBlob,file,bytes)).outputBlob),{code:'EDITOR_CUSTOM_PROVENANCE'});
  }
 });
}
test('the hidden heroes and an edit made with them follow when F is linked',{skip:!have('solo','linked')},async()=>{
 const solo=await openDisc('solo'),linked=await openDisc('linked'),s=sessionOf(solo.view);
 assert.equal(Object.hasOwn(planLinkedCarry(solo.view,linked.view,SOLO_TERRAIN_BASE).request,'dictionaryPortraits'),false);
 s.units.find(row=>row.recordIndex===3).hp+=100;
 const edited=await reopen(await core.exportEditedImage(solo.session,requestFor(s,{dictionaryPortraits:true}),{})),plan=planLinkedCarry(edited.view,linked.view,SOLO_TERRAIN_BASE);
 assert.deepEqual(plan.left,[]);
 const {view}=await reopen(await core.exportEditedImage(linked.session,plan.request,{})),hp=disc=>disc.units.find(row=>row.recordIndex===3).hp;
 assert.equal(view.dictionaryPortraits.enabled,true);assert.equal(hp(view),hp(linked.view)+100);
});
