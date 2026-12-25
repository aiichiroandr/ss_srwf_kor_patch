// From the standalone disc to the linked one: the F worker takes the edits from what the editor's worker read back.
import assert from 'node:assert/strict';
import test from 'node:test';
import {asset,discBlob,have,inspectBlob,sessionOf,requestFor,find,core} from './helpers/nightly-golden.mjs';

const skip=!have('solo','linked'),timeout=600000;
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
test('the linked disc is the same from the handed-over contents as from the file, and is read once',{skip,timeout},async()=>{
 const linked=await discBlob('linked'),opened=await inspectBlob(await discBlob('solo')),s=sessionOf(opened.view);
 find(s.units,20).hp+=100;find(s.weapons,30).power+=50;
 const written=await core.exportEditedImage(opened.session,requestFor(s),{unhashed:true}),{view}=await inspectBlob(written.outputBlob,written.sha256),worker=await linkWorker();
 try{
  const file=await worker.ask({type:'export',recoverBase:linked,edited:{blob:written.outputBlob,sha256:null}});assert.equal(file.type,'exported',file.message);
  const {outputBlob:blob}=written,{result:{sha256,verifiedBinCrc32}}=file,watch=watchReads();
  try{
   // Opened ahead for the right disc, for the wrong one, and not at all after a stop in the middle of it.
   for(const srw4 of [false,true,null]){
    if(srw4===null){
     worker.tell({type:'open-ahead',srw4:false});const stopped=worker.ask({type:'export',edited:{blob,sha256:null,view}});worker.tell({type:'cancel'});assert.equal((await stopped).type,'cancelled');
    }else worker.tell({type:'open-ahead',srw4});
    watch.reads.length=0;const {result}=await worker.ask({type:'export',edited:{blob,sha256:null,view}});
    assert.deepEqual([result.sha256,result.verifiedBinCrc32],[sha256,verifiedBinCrc32]);assert.deepEqual(watch.reads,[linked.size]);
   }
  }finally{watch.stop();}
 }finally{worker.close();}
});
test('a disc without an edit still gives the published linked disc',{skip,timeout},async()=>{
 const linked=await discBlob('linked'),blob=await discBlob('solo'),{view}=await inspectBlob(blob),{NIGHTLY}=await asset('nightly-build.mjs'),worker=await linkWorker();
 try{
  // Known by its hash, and unknown: then it is hashed here to tell.
  for(const sha256 of [view.targetHash,null]){const {type,result,message}=await worker.ask({type:'export',recoverBase:linked,edited:{blob,sha256,view}});assert.equal(type,'exported',message);assert.equal(result.sha256,NIGHTLY.target.sha256);}
 }finally{worker.close();}
});
