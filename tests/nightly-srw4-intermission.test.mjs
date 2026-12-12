import assert from 'node:assert/strict';
import {existsSync,openAsBlob} from 'node:fs';
import {join} from 'node:path';
import test from 'node:test';
import {NIGHTLY_SRW4_INTERMISSION_LAYOUT as layout,relocateNightlySrw4Dispatch} from '../assets/nightly-srw4-intermission.mjs';
import {BROKEN_SRW4_HASH,REPAIRED_SRW4_HASH,LINKED_SRW4_HASH,SOLO_SRW4_HASH,nightlySrw4GrantsOnLoad} from '../assets/nightly-srw4-profile.mjs';
import {createMode1Sector,readCdUserExtent} from '../assets/editor-core.mjs';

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
 timeout:180000,skip:!linkedImage||!existsSync(linkedImage),
},async()=>{
 const {NIGHTLY}=await import('../assets/nightly-build.mjs');
 const recoverBase=await openAsBlob(linkedImage);
 const stream=recoverBase.stream.bind(recoverBase);
 let reads=0;
 recoverBase.stream=()=>{reads++;return stream();};
 await withFreshFWorker(async send=>{
  for(const [request,expected] of [[{job:'recover',recoverBase,srw4Enabled:true},LINKED_SRW4_HASH],
    [{job:'reuse'},NIGHTLY.target.sha256]]){
   const messages=await send(request);
   const result=messages.at(-1);
   assert.equal(result.type,'exported',result.message);
   assert.equal(result.result.sha256,expected);
   assert.equal(result.result.receipt.baseTargetSha256,NIGHTLY.target.sha256);
   assert.equal(reads,1);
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
test('golden old SRW4 BIN and edits resave as verified r2 and reopen with either base',{
 timeout:240000,skip:!legacy||!existsSync(legacy),
},async()=>{
 const {inspectNightlyMainEditor,exportNightlyMainEditor,attachNightlyMainSrw4}=await import('../assets/nightly-main-editor.mjs');
 const {writeNightlyPreset}=await import('../assets/nightly-migration.mjs');
 const {openNightlyEditor}=await import('../assets/nightly-reedit.mjs');
 const original=await openAsBlob(legacy);
 const inspect=(blob,base)=>inspectNightlyMainEditor(blob,{gameId:'srwf-final',imageKind:'local',targetSize:blob.size},{nightlyBaseBlob:base});
 const save=(session,nightlyEdits=[])=>exportNightlyMainEditor(session,{sessionToken:session.sessionToken,nightlyEdits});
 const {session,view}=await inspect(original);
 assert.equal(view.baseTargetSha256,BROKEN_SRW4_HASH);
 const clean=await save(session);
 assert.equal(clean.sha256,REPAIRED_SRW4_HASH);
 assert.equal(clean.linkedBaseBlob,original);
 assert.equal(clean.receipt.baseTargetSha256,BROKEN_SRW4_HASH);
 assert.equal(clean.bytesChanged,3*2352);
 const cartridge=process.env.SRWF_GOLDEN_SRW4_ROM;
 if(cartridge&&existsSync(cartridge)){
  assert.equal((await attachNightlyMainSrw4(session,await openAsBlob(cartridge))).installed,true);
  assert.equal((await save(session)).sha256,REPAIRED_SRW4_HASH);
 }
 const edits=[{kind:'unit',id:1,field:'hp',value:2999}];
 const old=await openNightlyEditor(original,null);
 const oldEdit=await writeNightlyPreset(original,old.preset(edits));
 const single=await inspect(oldEdit.outputBlob);
 assert.equal(single.view.baseTargetSha256,BROKEN_SRW4_HASH);
 assert.equal(single.view.targetHash,oldEdit.targetSha256);
 assert.equal(single.view.units.find(row=>row.recordIndex===1).hp,2999);
 const fixed=await save((await inspect(oldEdit.outputBlob,original)).session);
 assert.equal(fixed.linkedBaseBlob,original);
 assert.notEqual(fixed.sha256,oldEdit.targetSha256);
 assert.equal(fixed.sha256,(await save(session,edits)).sha256);
 for(const base of [original,clean.outputBlob]){
  const reopened=await openNightlyEditor(base,fixed.outputBlob);
  assert.equal(reopened.rows.find(r=>r.kind==='unit'&&r.id===1).values.hp,2999);
  assert.equal((await reopened.save([])).targetSha256,fixed.sha256);
 }
 const tampered=new Blob([fixed.outputBlob.slice(0,-1),Uint8Array.of(new Uint8Array(await fixed.outputBlob.slice(-1).arrayBuffer())[0]^1)]);
 await assert.rejects(openNightlyEditor(original,tampered),{code:'NIGHTLY_RECONSTRUCTION_MISMATCH'});
 await assert.rejects(inspect(tampered),{code:'NIGHTLY_RECONSTRUCTION_MISMATCH'});
});
