import {F_CREDITS_HASH,WITH_F_CREDITS_SIZE} from '../assets/nightly-ending-layout.mjs';
// Every published disc still comes out of its worker with its published hash, made from the original discs.
// No disc is in the repository: set SRWF_GOLDEN_STOCK_DIR to the folder that holds the two stock dumps
// "Super Robot Taisen F - Kanketsu-hen (Japan) (Rev A) (11M)/" and "Super Robot Taisen F (Japan) (Rev B) (21M)/".
import assert from 'node:assert/strict';
import test from 'node:test';
import {createHash} from 'node:crypto';
import {existsSync,openAsBlob,readFileSync} from 'node:fs';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';

const stockDir=process.env.SRWF_GOLDEN_STOCK_DIR;
const FIN='Super Robot Taisen F - Kanketsu-hen (Japan) (Rev A) (11M)',FREV='Super Robot Taisen F (Japan) (Rev B) (21M)';
const track=(name,n)=>stockDir&&join(stockDir,name,`${name} (Track ${n}).bin`);
const have=name=>Boolean(stockDir)&&existsSync(track(name,1));
const disc=async name=>new Blob(await Promise.all([1,2,3].map(n=>openAsBlob(track(name,n)))));
const root=new URL('../',import.meta.url);
const shaOf=async blob=>{const hash=createHash('sha256');for await(const chunk of blob.stream())hash.update(chunk);return hash.digest('hex');};
// Patches come from the repository, as the site serves them.
const serve=async url=>{
 const asked=new URL(url),file=asked.protocol==='file:'?new URL(asked.pathname,root):new URL(asked.pathname.replace(/^\/+/,''),root);
 const bytes=new Uint8Array(readFileSync(fileURLToPath(file)));
 let sent=false;
 return {ok:true,body:{getReader:()=>({read:async()=>sent?{done:true}:(sent=true,{done:false,value:bytes}),cancel:async()=>{},releaseLock(){}})}};
};
// Whole reads of an original (streams; the packed patch body is a small stream of its own) and how much is asked in slices.
function meter(){
 const count={streams:0,sliceBytes:0},own={stream:Blob.prototype.stream,arrayBuffer:Blob.prototype.arrayBuffer};
 Blob.prototype.stream=function(){if(this.size>=256*1024*1024)count.streams++;return own.stream.call(this);};
 Blob.prototype.arrayBuffer=function(){count.sliceBytes+=this.size;return own.arrayBuffer.call(this);};
 return {count,stop(){Object.assign(Blob.prototype,own);}};
}
async function scope(href,module){
 const posted=[],saved={self:globalThis.self,postMessage:globalThis.postMessage,fetch:globalThis.fetch};
 let handler=null;
 globalThis.self={location:new URL(href),addEventListener:(type,listener)=>{if(type==='message')handler=listener;},postMessage:message=>posted.push(message)};
 globalThis.postMessage=message=>posted.push(message);
 globalThis.fetch=serve;
 await import(`../assets/${module}?discs=${Date.now()}`);
 handler??=event=>globalThis.self.onmessage(event);
 const wait=async find=>{
  for(const end=Date.now()+15*60*1000;Date.now()<end;await new Promise(resolve=>setTimeout(resolve,20))){const hit=posted.find(find);if(hit)return hit;}
  throw Error('No answer from the worker: '+posted.map(m=>m.type).slice(-5).join(','));
 };
 return {posted,send:data=>handler({data}),wait,
  done:jobId=>wait(m=>m.jobId===jobId&&['complete','error','cancelled'].includes(m.type)),
  restore(){for(const [key,value] of Object.entries(saved)){if(value===undefined)delete globalThis[key];else globalThis[key]=value;}}};
}

for(const [label,pick,needsF] of [['standalone',m=>m.SOLO,false],['F-linked',m=>m.NIGHTLY,true]]){
 test(`v0.4 ${label} from the originals, twice: the second build proves nothing again`,{skip:!have(FIN)||needsF&&!have(FREV)},async()=>{
  const release=pick({...(await import('../assets/nightly-solo-build.mjs')),...(await import('../assets/nightly-build.mjs'))});
  const releaseKey=release.id+':'+release.patch.sha256,sourceFile=await disc(FIN),donorFile=needsF?await openAsBlob(track(FREV,1)):undefined;
  const worker=await scope('https://example.test/assets/patch-worker-v3.mjs','patch-worker-v3.mjs');
  try{
   worker.send({type:'LOAD_PATCH_AHEAD',releaseKey});
   const build=async(jobId,proven={},withFCredits=false)=>{
    worker.send({type:'PREPARE_SOURCE',jobId,releaseKey,descriptor:{...release.descriptor},sourceFile,...(donorFile?{donorFile}:{}),...proven});
    const prepared=await worker.done(jobId);
    assert.equal(prepared.type,'complete',JSON.stringify(prepared.error));
    worker.posted.length=0;
    worker.send({type:'BUILD_PATCH_DOWNLOAD',jobId,preparationToken:prepared.preparationToken,withFCredits});
    const built=await worker.done(jobId);
    assert.equal(built.type,'complete',JSON.stringify(built.error));
    const expected=withFCredits&&needsF?F_CREDITS_HASH:release.target.sha256;
    assert.equal(built.result.targetSha256,expected);
    assert.equal(await shaOf(built.result.outputBlob),expected);
    return built;
   };
   const first=await build('first');
   assert.equal(first.proven.source,release.descriptor.sourceSha256);
   if(needsF)assert.equal(first.proven.donor,release.descriptor.donorSha256);
   // What the page then says about the same files: no block of an original is digested again.
   const subtle=globalThis.crypto.subtle,own=subtle.digest,digested=[];
   subtle.digest=function(algorithm,bytes){digested.push(bytes.byteLength);return own.call(this,algorithm,bytes);};
   try{await build('second',{sourceProven:first.proven.source,donorProven:first.proven.donor},needsF);}finally{delete subtle.digest;}
   assert.equal(digested.filter(length=>length===4*1024*1024).length,0);
  }finally{worker.restore();}
 });
}

for(const [id,folder] of [['srwf-final-20261005-v0-3-c',FIN],['srwf-f-20260928-v0-5-c',FREV]]){
 test(`${id} from the original: folder pick, download and folder writing`,{skip:!have(folder)},async()=>{
  const manifest=JSON.parse(readFileSync(new URL(`../releases/${id}.json`,import.meta.url),'utf8')),{patch,source,target}=manifest;
  const descriptor={patchSize:patch.size,patchSha256:patch.sha256,sourceSize:source.size,sourceSha256:source.sha256,targetSize:target.size,targetSha256:target.sha256,
   recordCount:patch.recordCount,bodyUncompressedSize:patch.bodyUncompressedSize,...(patch.format==='srwf.sparse-byte-delta.v2'?{format:patch.format}:{})};
  const sourceFile=await disc(folder),worker=await scope('https://example.test/assets/patch-worker.mjs','patch-worker.mjs'),reads=meter();
  const common={releaseKey:id,patchUrl:'../'+patch.url,descriptor};
  try{
   worker.send({type:'LOAD_PATCH_AHEAD',...common});
   worker.send({type:'PREPARE_SOURCE',jobId:'pick',...common,sourceFile,verifySource:true});
   const prepared=await worker.done('pick');
   assert.equal(prepared.type,'complete',JSON.stringify(prepared.error));
   assert.equal(prepared.sourceVerified,true);assert.equal(prepared.proven.source,source.sha256);
   // The proof read the original once, in slices; it was not streamed through a hash in JavaScript.
   assert.equal(reads.count.streams,0);
   reads.count.sliceBytes=0;
   worker.send({type:'BUILD_PATCH_DOWNLOAD',jobId:'download',releaseKey:id,preparationToken:prepared.preparationToken,imageName:target.filename,cueName:target.cueFilename});
   const built=await worker.done('download');
   assert.equal(built.type,'complete',JSON.stringify(built.error));
   assert.equal(built.result.targetSha256,target.sha256);
   // Only the blocks the patch changes were read for it.
   assert.equal(reads.count.streams,0);assert.ok(reads.count.sliceBytes<80*1024*1024,String(reads.count.sliceBytes));
   reads.stop();
   assert.equal(await shaOf(built.result.outputBlob),target.sha256);
   // The folder-writing variant: the same bytes, written in order.
   const hash=createHash('sha256'),state={closed:false,aborted:false};
   const outputHandle={createWritable:async()=>({write:async chunk=>{hash.update(chunk);},close:async()=>{state.closed=true;},abort:async()=>{state.aborted=true;}})};
   worker.send({type:'APPLY_PATCH',jobId:'folder',releaseKey:id,preparationToken:prepared.preparationToken,outputHandle});
   const written=await worker.done('folder');
   assert.equal(written.type,'complete',JSON.stringify(written.error));
   assert.deepEqual(state,{closed:true,aborted:false});
   assert.equal(hash.digest('hex'),target.sha256);
  }finally{reads.stop();worker.restore();}
 });
}

test('F link in its own worker: the Final original is read while the F file is still being looked for',{skip:!have(FIN)||!have(FREV)},async()=>{
 const {NIGHTLY}=await import('../assets/nightly-build.mjs');
 const source=await disc(FIN),donor=await openAsBlob(track(FREV,1));
 const worker=await scope(new URL('assets/nightly-f-choice-worker.mjs',root).href,'nightly-f-choice-worker.mjs');
 try{
  worker.send({type:'prepare',id:'early',source});
  const proven=await worker.wait(m=>m.type==='proven'||m.type==='error');
  assert.deepEqual(proven,{type:'proven',id:'early',source:NIGHTLY.descriptor.sourceSha256});
  // Nothing else was said while nobody was waiting.
  assert.equal(worker.posted.length,1);
  const reads=meter();
  let linked;
  try{
   worker.send({type:'connect',job:'link',source,donor,early:'early'});
   linked=await worker.wait(m=>m.job==='link'&&m.type!=='progress');
  }finally{reads.stop();}
  assert.equal(linked.type,'connected',linked.message);
  assert.equal(linked.sha256,NIGHTLY.target.sha256);
  assert.deepEqual(linked.proven,{source:NIGHTLY.descriptor.sourceSha256,donor:NIGHTLY.descriptor.donorSha256});
  // With the Final original read ahead, what is left is the F track and a little of both for the result and its check.
  assert.ok(reads.count.sliceBytes<NIGHTLY.descriptor.donorSize+160*1024*1024,String(reads.count.sliceBytes));
  assert.equal(await shaOf(linked.linkedBaseBlob),NIGHTLY.target.sha256);
  assert.equal(linked.endingBlob.size,WITH_F_CREDITS_SIZE-linked.linkedBaseBlob.size);
  worker.send({type:'export',job:'save',edits:[]});
  const done=await worker.wait(m=>m.job==='save'&&m.type!=='progress');
  assert.equal(done.type,'exported',done.message);
  assert.equal(done.result.sha256,F_CREDITS_HASH);
  assert.equal(await shaOf(done.result.outputBlob),F_CREDITS_HASH);
 }finally{worker.restore();}
});
