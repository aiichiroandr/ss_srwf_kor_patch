import {F_CREDITS_HASH,F_CREDITS_FOURTH_HASH} from '../assets/nightly-ending-layout.mjs';
import assert from 'node:assert/strict';
import {existsSync,openAsBlob} from 'node:fs';
import {join} from 'node:path';
import test from 'node:test';
import {NIGHTLY_SRW4_INTERMISSION_LAYOUT as layout,packIntoSlot,relocateNightlySrw4Dispatch} from '../assets/nightly-srw4-intermission.mjs';
import {BROKEN_SRW4_HASH,REPAIRED_SRW4_HASH,LINKED_SRW4_HASH,SOLO_SRW4_HASH,nightlySrw4GrantsOnLoad} from '../assets/nightly-srw4-profile.mjs';
import {compressTsr,createMode1Sector,decompressTsr,readCdUserExtent} from '../assets/editor-core.mjs';
import {asset,discBlob,have,endingBlob,haveEnding,requestFor,sessionOf} from './helpers/nightly-golden.mjs';

const be32=(bytes,at)=>((bytes[at]<<24)|(bytes[at+1]<<16)|(bytes[at+2]<<8)|bytes[at+3])>>>0;
// The former dispatch site: zero on disc, but runtime data in RAM (the game
// writes fixed-point values there). The dispatch was overwritten and sub-op 0 hung.
const runtimeData=[0x060b6d90,0x060b6dc0];

// Small synthetic sectors cover both the relocation and all preimages
// without shipping an executable or needing an image on CI.
function oldDispatchFixture(corrupt){
 const bytes=new Uint8Array(386*2352);
 for(const lba of [134,381,385]){
  const payload=new Uint8Array(2048);
  if(lba===381)payload.set(layout.dispatch,0x590);
  if(lba===385)new DataView(payload.buffer).setUint32(0x464,runtimeData[0]);
  if(lba===corrupt)payload[lba===134?0x408:lba===381?0x590:0x464]^=1;
  payload[0x7ff]=0x5a;
  bytes.set(createMode1Sector(lba,payload),lba*2352);
 }
 return new Blob([bytes]);
}

test('tables that no longer fit are refused with their size, and those that do keep the length of the file',async()=>{
 const noise=(length,seed=7)=>Uint8Array.from({length},()=>(seed=seed*1103515245+12345&0x7fffffff)>>16),decoded=new Uint8Array(4096);decoded.set(noise(300));
 const stream=await compressTsr(decoded),slot=new Uint8Array(stream.length+40);slot.set(stream);
 const changed=decoded.slice();changed[4000]=9;const packed=await packIntoSlot(slot,changed);
 assert.equal(packed.length,slot.length);assert.deepEqual(decompressTsr(packed),changed);
 changed.set(noise(1500,9),1000);
 await assert.rejects(packIntoSlot(slot,changed),({code,details})=>code==='EDITOR_TSR_GROWTH_UNSUPPORTED'&&details.writableBytes===slot.length&&details.packedBytes>slot.length);
});
test('old Fourth SRW grant relocation restores runtime data, checks all three sectors and preserves the source',async()=>{
 const base=oldDispatchFixture();
 const {outputBlob,changedSectors}=await relocateNightlySrw4Dispatch(base);
 assert.deepEqual(changedSectors,[134,381,385]);
 const sector=lba=>readCdUserExtent(outputBlob,lba,2048);
 assert.deepEqual((await sector(134)).slice(0x420,0x448),layout.dispatch);
 assert.deepEqual((await sector(381)).slice(0x590,0x5b8),new Uint8Array(40));
 assert.equal(be32(await sector(385),0x464),0x0603b420);
 assert.equal(be32(await readCdUserExtent(base,385,2048),0x464),runtimeData[0]);
 for(const lba of changedSectors){
  assert.equal((await sector(lba))[0x7ff],0x5a);
  await assert.rejects(relocateNightlySrw4Dispatch(oldDispatchFixture(lba)),/원본 실행 코드/);
 }
 await assert.rejects(relocateNightlySrw4Dispatch(outputBlob),/원본 실행 코드/);
 await assert.rejects(relocateNightlySrw4Dispatch(base,{signal:AbortSignal.abort()}),{name:'AbortError'});
});

test('only Fourth SRW outputs with the intermission grant advertise it',()=>{
 for(const sha of [BROKEN_SRW4_HASH,REPAIRED_SRW4_HASH,LINKED_SRW4_HASH])assert.equal(nightlySrw4GrantsOnLoad(sha),true);
 for(const sha of [SOLO_SRW4_HASH,'edede127087919543318c316b58c64f01778ea969d16376c11319f5298c57f54',null])
  assert.equal(nightlySrw4GrantsOnLoad(sha),false);
});

test('srw4 intermission dispatch stays inside the zero-filled Nightly gap',()=>{
 const {execBase,gapAddress,gapBytes,dispatchAddress,hookAddress,dispatch,stockHook}=layout;
 assert.equal(dispatch.length,40);
 assert.equal(dispatchAddress%4,0);
 assert.ok(dispatchAddress>=gapAddress&&dispatchAddress+dispatch.length<=gapAddress+gapBytes);
 const gapOffset=gapAddress-execBase;
 assert.equal(Math.floor(gapOffset/2048),Math.floor((gapOffset+gapBytes-1)/2048));
 assert.ok(dispatchAddress+dispatch.length<=runtimeData[0]||dispatchAddress>=runtimeData[1]);
 assert.equal(hookAddress,0x060b8c64);
 assert.equal(be32(stockHook,0),0x0601b07c);
});

test('srw4 intermission dispatch literals and branch resolve at its address',()=>{
 const {dispatchAddress:base,dispatch}=layout;
 const loads=[];
 let elseAt=null;
 for(let at=0;at<0x18;at+=2){
  const op=(dispatch[at]<<8)|dispatch[at+1];
  if((op&0xff00)===0x8b00)elseAt=at+4+(op&0xff)*2;
  if((op&0xf000)!==0xd000)continue;
  const target=((base+at+4)&~3)+(op&0xff)*4-base;
  assert.ok(target>=0x18&&target+4<=dispatch.length);
  loads.push([at,be32(dispatch,target)]);
 }
 // cursor global, grant cursor, resident grant, stock sub-op 0 handler
 assert.deepEqual(loads.map(([,value])=>value),[0x060c6d70,0x20223da6,0x2024b640,0x0601b07c]);
 assert.equal(elseAt,loads[3][0]);
});

const dir=process.env.SRWF_GOLDEN_NIGHTLY_DIR;
const linkedImage=dir&&join(dir,'linked.bin');
async function withFreshFWorker(run){
 const previous=globalThis.self;
 const messages=[];
 const scope=globalThis.self={postMessage:message=>messages.push(message)};
 try{
  await import('../assets/nightly-f-choice-worker.mjs?retry='+crypto.randomUUID());
  await run(async data=>{
   messages.length=0;
   await scope.onmessage({data:{type:'export',edits:[],...data}});
   return messages.slice();
  });
 }finally{
  if(previous===undefined)delete globalThis.self;
  else globalThis.self=previous;
 }
}

test('a fresh F worker can abort recovery and rejects a matching size and claimed hash without valid bytes',async()=>{
 const {NIGHTLY}=await import('../assets/nightly-build.mjs');
 let reads=0;
 class InvalidBase extends Blob{
  get size(){return NIGHTLY.target.size;}
  stream(){
   if(++reads===1)self.onmessage({data:{type:'cancel'}});
   return new Blob(['wrong']).stream();
  }
 }
 await withFreshFWorker(async send=>{
  const recoverBase=new InvalidBase();
  assert.equal((await send({job:'abort',recoverBase})).at(-1).type,'cancelled');
  const received=await send({job:'bad',recoverBase,sha256:NIGHTLY.target.sha256});
  assert.equal(reads,2);
  assert.equal(received.at(-1).type,'error');
  assert.equal(received.some(m=>m.type==='exported'),false);
  assert.equal((await send({job:'still-empty'})).at(-1).type,'error');
 });
});

test('golden Nightly linked: a fresh F worker recovers once and exports F and Fourth with their verified hashes',{
 timeout:180000,skip:!haveEnding||!linkedImage||!existsSync(linkedImage),
},async()=>{
 const {NIGHTLY}=await import('../assets/nightly-build.mjs');
 const recoverBase=await openAsBlob(linkedImage);
 // The base is proven once, block by block, and never hashed as one stream.
 const stream=recoverBase.stream.bind(recoverBase),slice=recoverBase.slice.bind(recoverBase);
 let reads=0,bytes=0;
 recoverBase.stream=()=>{reads++;return stream();};
 recoverBase.slice=(...range)=>{const part=slice(...range),read=part.arrayBuffer.bind(part);part.arrayBuffer=()=>{bytes+=part.size;return read();};return part;};
 await withFreshFWorker(async send=>{
  for(const [request,expected] of [[{job:'recover',recoverBase,recoverEnding:await endingBlob(),srw4Enabled:true},F_CREDITS_FOURTH_HASH],
    [{job:'reuse'},F_CREDITS_HASH]]){
   const messages=await send(request);
   const result=messages.at(-1);
   assert.equal(result.type,'exported',result.message);
   assert.equal(result.result.sha256,expected);
   assert.equal(result.result.receipt.baseTargetSha256,NIGHTLY.target.sha256);
   assert.equal(reads,0);assert.ok(bytes>=recoverBase.size&&bytes<recoverBase.size*1.5,String(bytes));
  }
 });
});

test('golden Nightly linked: 4th SRW export writes the dispatch into the gap',{
 timeout:180000,skip:!linkedImage||!existsSync(linkedImage),
},async()=>{
 const {NIGHTLY}=await import('../assets/nightly-build.mjs');
 const {prepareLinkedSrw4Roster,writeNightlySrw4Image}=await import('../assets/nightly-srw4-editor.mjs');
 const signal=new AbortController().signal;
 const base=await openAsBlob(linkedImage);
 const roster=await prepareLinkedSrw4Roster(base,{signal,expectSha256:NIGHTLY.target.sha256});
 const out=await writeNightlySrw4Image({outputBlob:base,targetSha256:NIGHTLY.target.sha256},{roster},{signal});
 assert.equal(out.targetSha256,LINKED_SRW4_HASH);
 const exec=async(address,length)=>{
  const offset=address-layout.execBase,lba=24+Math.floor(offset/2048),at=offset%2048;
  const sector=new Uint8Array(await out.outputBlob.slice(lba*2352+16,lba*2352+2064).arrayBuffer());
  return sector.subarray(at,at+length);
 };
 const gap=await exec(layout.gapAddress,layout.gapBytes);
 const expected=new Uint8Array(layout.gapBytes);
 expected.set(layout.dispatch,layout.dispatchAddress-layout.gapAddress);
 assert.deepEqual([...gap],[...expected]);
 assert.ok((await exec(runtimeData[0],runtimeData[1]-runtimeData[0])).every(byte=>byte===0));
 assert.equal(be32(await exec(layout.hookAddress,4),0),layout.dispatchAddress);
});

const legacy=process.env.SRWF_GOLDEN_SRW4_INTERMISSION_V1;
test('golden old SRW4 BIN and its edits are saved with the intermission fix',{
 timeout:240000,skip:!legacy||!existsSync(legacy),
},async()=>{
 const {inspectNightlyMainEditor,exportNightlyMainEditor,attachNightlyMainSrw4}=await import('../assets/nightly-main-editor.mjs');
 const {writeNightlyPreset}=await import('../assets/nightly-migration.mjs');
 const {openNightlyEditor}=await import('../assets/nightly-reedit.mjs');
 const original=await openAsBlob(legacy);
 const inspect=blob=>inspectNightlyMainEditor(blob,{gameId:'srwf-final',imageKind:'local',targetSize:blob.size});
 const save=(session,nightlyEdits=[])=>exportNightlyMainEditor(session,{sessionToken:session.sessionToken,nightlyEdits});
 const {session,view}=await inspect(original);
 assert.equal(view.baseTargetSha256,BROKEN_SRW4_HASH);
 const clean=await save(session);
 assert.equal(clean.sha256,REPAIRED_SRW4_HASH);
 assert.equal(clean.bytesChanged,3*2352);
 const cartridge=process.env.SRWF_GOLDEN_SRW4_ROM;
 if(cartridge&&existsSync(cartridge)){
  assert.equal((await attachNightlyMainSrw4(session,await openAsBlob(cartridge))).installed,true);
  assert.equal((await save(session)).sha256,REPAIRED_SRW4_HASH);
 }
 // An edit written before the fix keeps its values and gets the fix.
 const edits=[{kind:'unit',id:1,field:'hp',value:2999}];
 const oldEdit=await writeNightlyPreset(original,(await openNightlyEditor(original,null)).preset(edits));
 const single=await inspect(oldEdit.outputBlob);
 assert.equal(single.view.baseTargetSha256,BROKEN_SRW4_HASH);
 assert.equal(single.view.targetHash,oldEdit.targetSha256);
 assert.equal(single.view.units.find(row=>row.recordIndex===1).hp,2999);
 const fixed=await save(single.session);
 assert.notEqual(fixed.sha256,oldEdit.targetSha256);
 assert.equal(fixed.sha256,(await save(session,edits)).sha256);
 const reopened=await inspect(fixed.outputBlob);
 assert.equal(reopened.view.baseTargetSha256,REPAIRED_SRW4_HASH);
 assert.equal(reopened.view.units.find(row=>row.recordIndex===1).hp,2999);
 const last=new Uint8Array(await fixed.outputBlob.slice(-1).arrayBuffer())[0];
 await assert.rejects(inspect(new Blob([fixed.outputBlob.slice(0,-1),Uint8Array.of(last^1)])),{code:'NIGHTLY_RECONSTRUCTION_MISMATCH'});
});

// The editor stores Fourth's units on a standalone disc in its own places, so
// that disc is no published file. It holds the same things all the same.
test('a standalone disc that got the Fourth units in the editor is as current as the published one',{
 timeout:900000,skip:!haveEnding||!have('solo','solo4','linked','linked4')||!process.env.SRWF_GOLDEN_SRW4_ROM||!existsSync(process.env.SRWF_GOLDEN_SRW4_ROM),
},async()=>{
 const main=await asset('nightly-main-editor.mjs'),{planSrw4UnusedImport}=await asset('editor-srw4-unused.mjs'),{nightlySrw4IconId}=await asset('editor-srw4-nightly-map.mjs'),{chooseNightlyEditorFiles,hashNightlyBlob,nightlyBuildStem}=await asset('nightly-linked-trust.mjs');
 const open=async blob=>main.inspectNightlyMainEditor(blob,{gameId:'srwf-final',imageKind:'local',targetSize:blob.size,targetSha256:'0'.repeat(64)},{}),solo=await discBlob('solo'),pinned=await discBlob('solo4');
 const make=async(source,change=()=>{})=>{
  const {session,view}=await open(source),s=sessionOf(view);
  if(!view.srw4Installed){await main.attachNightlyMainSrw4(session,await main.prepareNightlyMainSrw4(await openAsBlob(process.env.SRWF_GOLDEN_SRW4_ROM),{session}),{});Object.assign(s,planSrw4UnusedImport(s.units,s.weapons,'srwf-final',{iconId:nightlySrw4IconId}));}
  change(s);return main.exportNightlyMainEditor(session,requestFor(s),{});
 };
 const made=await make(solo),{view}=await open(made.outputBlob),published=(await open(pinned)).view;
 assert.notEqual(made.sha256,SOLO_SRW4_HASH);assert.equal(published.targetHash,SOLO_SRW4_HASH);
 // Everything the page, the save editor and the carryover of a clear save go by.
 for(const key of ['baseTargetSha256','nightlyFull','srw4Installed','units','pilots','weapons','partNames'])assert.deepEqual(view[key],published[key],key);
 assert.equal(nightlyBuildStem(made.sha256),null,'not taken for an older build that needs a move');
 const hashes=new Map([[solo,view.baseTargetSha256],[made.outputBlob,made.sha256]]);assert.equal((await chooseNightlyEditorFiles([solo,made.outputBlob],{hash:async file=>hashes.get(file)})).file,made.outputBlob);
 // With ALICE on board its F link gives the published linked disc, and so does the
 // published disc as it is. Left out in a saved disc she is left out there as well,
 // and an edit on either gives one file.
 const hp=s=>{s.units.find(row=>row.recordIndex===430).hp+=100;},ride=s=>{Object.assign(s.aiPilots[0],{enabled:1,crewEnabled:1});},edits=[await make(made.outputBlob,hp),await make(pinned,hp)];
 await withFreshFWorker(async send=>{
  const link=async({outputBlob:blob,sha256},recoverBase)=>{const posts=await send({job:sha256.slice(0,8),edited:{blob,sha256},recoverBase,recoverEnding:recoverBase?await endingBlob():undefined}),{type,result}=posts.at(-1);assert.equal(type,'exported');assert.equal(result.srw4Installed,true);return {posts,result,sha256:result.sha256};};
  assert.equal((await link(await make(made.outputBlob,ride),await discBlob('linked'))).sha256,F_CREDITS_FOURTH_HASH);
  assert.equal((await link({outputBlob:pinned,sha256:SOLO_SRW4_HASH})).sha256,F_CREDITS_FOURTH_HASH);
  const own=await link(made);assert.notEqual(own.sha256,F_CREDITS_FOURTH_HASH);
  assert.equal((await open(own.result.outputBlob)).view.alice.enabled,false);
  const [one,two]=[await link(edits[0]),await link(edits[1])];assert.equal(await hashNightlyBlob(one.result.outputBlob),await hashNightlyBlob(two.result.outputBlob));assert.notEqual(one.sha256,F_CREDITS_FOURTH_HASH);
  assert.ok(one.posts.some(post=>post.phase==='output-check'));
 });
});
