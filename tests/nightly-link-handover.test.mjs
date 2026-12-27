// From the standalone disc to the linked one: the F worker takes the edits from what the editor's worker read back.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import test from 'node:test';
import {asset,discBlob,have,endingBlob,haveEnding,inspectBlob,sessionOf,requestFor,find,core} from './helpers/nightly-golden.mjs';

const skip=!haveEnding||!have('solo','linked'),timeout=600000;
const [{Crc32},{isLocalImageId}]=await Promise.all(['crc32.mjs','editor-provenance.mjs'].map(asset));
async function whole(blob){
 const sha=createHash('sha256'),crc=new Crc32();
 for(let at=0;at<blob.size;at+=4<<20){const bytes=new Uint8Array(await blob.slice(at,at+(4<<20)).arrayBuffer());sha.update(bytes);crc.update(bytes);}
 return {sha256:sha.digest('hex'),crc32:crc.value()};
}
let job=0;
async function linkWorker(){
 const previous=globalThis.self,waiting=[],scope={postMessage:message=>{if(message.type!=='progress')waiting.splice(0).forEach(wake=>wake(message));else scope.phases.push(message.phase);},phases:[]};
 globalThis.self=scope;await import(`../assets/nightly-f-choice-worker.mjs?handover=${++job}`);
 return {scope,tell:data=>scope.onmessage({data}),ask:data=>{scope.phases=[];const answer=new Promise(resolve=>waiting.push(resolve));scope.onmessage({data:{job:'link',...data}});return answer;},close:()=>{if(previous===undefined)delete globalThis.self;else globalThis.self=previous;}};
}
// Every reading of more than 50 MB, by size.
function watchReads(){
 const reads=[],own={};for(const how of ['stream','arrayBuffer']){own[how]=Blob.prototype[how];Blob.prototype[how]=function(){if(this.size>50e6)reads.push(this.size);return own[how].call(this);};}
 return {reads,stop:()=>Object.assign(Blob.prototype,own)};
}
test('the linked disc is the same from the handed-over contents as from the file, and is not read whole again',{skip,timeout},async()=>{
 const linked=await discBlob('linked'),opened=await inspectBlob(await discBlob('solo')),s=sessionOf(opened.view);
 find(s.units,20).hp+=100;find(s.weapons,30).power+=50;
 const written=await core.exportEditedImage(opened.session,requestFor(s),{unhashed:true}),{view}=await inspectBlob(written.outputBlob,written.sha256),worker=await linkWorker();
 try{
  const file=await worker.ask({type:'export',recoverBase:linked,recoverEnding:await endingBlob(),edited:{blob:written.outputBlob,sha256:null}});assert.equal(file.type,'exported',file.message);
  // The page gets a name for the file and the checksum of its ZIP, joined from the blocks of the published disc.
  const {outputBlob:blob}=written,expected=await whole(file.result.outputBlob),watch=watchReads();
  assert.ok(isLocalImageId(file.result.sha256));assert.equal(file.result.receipt.sha256,file.result.sha256);assert.equal(file.result.verifiedBinCrc32,expected.crc32);
  try{
   // Opened ahead for the right disc, for the wrong one, and not at all after a stop in the middle of it.
   for(const srw4 of [false,true,null]){
    if(srw4===null){
     worker.tell({type:'open-ahead',srw4:false});const stopped=worker.ask({type:'export',edited:{blob,sha256:null,view}});worker.tell({type:'cancel'});assert.equal((await stopped).type,'cancelled');
    }else worker.tell({type:'open-ahead',srw4});
    watch.reads.length=0;const {result}=await worker.ask({type:'export',edited:{blob,sha256:null,view}});
    assert.deepEqual(watch.reads,[]);assert.ok(isLocalImageId(result.sha256));assert.equal(result.verifiedBinCrc32,expected.crc32);
   }
  }finally{watch.stop();}
 }finally{worker.close();}
});
test('a disc without an edit still gives the published linked disc',{skip,timeout},async()=>{
 const linked=await discBlob('linked'),blob=await discBlob('solo'),{view}=await inspectBlob(blob),{F_CREDITS_HASH}=await asset('nightly-ending-layout.mjs'),worker=await linkWorker();
 const watch=watchReads();
 try{
  // Known by its hash, and unknown: block proofs are enough to tell.
  for(const sha256 of [view.targetHash,null]){const {type,result,message}=await worker.ask({type:'export',recoverBase:linked,recoverEnding:await endingBlob(),edited:{blob,sha256,view}});assert.equal(type,'exported',message);assert.equal(result.sha256,F_CREDITS_HASH);}
  assert.deepEqual(watch.reads,[]);
 }finally{watch.stop();worker.close();}
});
