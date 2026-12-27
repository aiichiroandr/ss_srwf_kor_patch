import {SOLO} from './nightly-solo-build.mjs?v=20261113-alicecopies1&h=5e0bf8d6';
import {NIGHTLY} from './nightly-build.mjs?v=20261113-alicecopies1&h=762fbabe';
import {parsePatchV3Native,buildV3Download,noteProven,provenAs} from './patch-core-v3.mjs?v=20261113-alicecopies1&h=5220032b';
let prepared=null,active=null,early=null;
const tell=(jobId,type,info={})=>postMessage({jobId,type,...info});
const releaseOf=key=>key===SOLO.id+':'+SOLO.patch.sha256?SOLO:NIGHTLY;
const stopped=signal=>signal.reason??new DOMException("취소됨","AbortError");
const until=(promise,signal)=>new Promise((resolve,reject)=>{
 const stop=()=>reject(stopped(signal));
 if(signal.aborted){stop();return;}
 signal.addEventListener('abort',stop,{once:true});
 promise.then(resolve,reject).finally(()=>signal.removeEventListener('abort',stop));
});
// An offline/DNS failure, a cut, oversized or unreadable download is a
// network problem, not an internal state error: report PATCH_FETCH_FAILED.
const fetchFailed=message=>Object.assign(Error(message),{code:'PATCH_FETCH_FAILED'});
async function loadPlan(release,signal,{onProgress,onParse}={}){
 const d=release.descriptor,url=new URL(release.patch.url,new URL('../',self.location.href));
 url.searchParams.set('build', d.patchSha256);
 let res;
 try{res=await fetch(url,{signal,redirect:'error',referrerPolicy:'no-referrer'});}
 catch(error){if(signal.aborted)throw error;throw fetchFailed('Nightly patch request failed');}
 if(!res.ok||!res.body)throw fetchFailed('Nightly patch unavailable');
 const b=new Uint8Array(d.patchSize);
 const reader=res.body.getReader();
 try {
  let w=0;
  while(true){
   let chunk;
   try{chunk=await reader.read();}
   catch(error){if(signal.aborted)throw error;throw fetchFailed('Nightly patch read failed');}
   const {done,value}=chunk;
   if(done){if(w!==b.length)throw fetchFailed('Truncated Nightly patch');break;}
   if(value.length>b.length-w)throw fetchFailed('Oversized Nightly patch');
   b.set(value,w);w+=value.length;
   onProgress?.(w,b.length);
  }
 }finally{await reader.cancel().catch(()=>{});reader.releaseLock();}
 if(signal.aborted)throw stopped(signal);
 onParse?.();
 // parsePatchV3 keeps its own copy; the download buffer goes with this call.
 return parsePatchV3Native(b,d);
}
// The patch is fetched as soon as the page knows it will be needed, before anybody presses a button. Nothing is said
// about it: if it fails, the build loads the patch itself and reports what it meets.
function loadEarly(key){
 const release=releaseOf(key);
 if(key!==release.id+':'+release.descriptor.patchSha256||early?.key===key)return;
 early?.stop.abort();
 const stop=new AbortController(),mine=early={key,stop,report:null};
 mine.plan=loadPlan(release,stop.signal,{onProgress:(processed,total)=>mine.report?.(processed,total)});
 mine.plan.catch(()=>{if(early===mine)early=null;});
}
self.addEventListener('message',async({data:m})=>{
 if(m?.type==='LOAD_PATCH_AHEAD'&&typeof m.releaseKey==='string'){loadEarly(m.releaseKey);return;}
 if(!m||typeof m.jobId!=='string')return;
 if(m.type==='CANCEL'){if(active?.id===m.jobId){active.controller.abort();early?.stop.abort();early=null;}return;}
 if(active)return;
 const controller=new AbortController(),signal=controller.signal,id=m.jobId;
 active={id,controller};
 try{
  if(m.type==='PREPARE_SOURCE'){
   prepared=null;
   const release=releaseOf(m.releaseKey);
   const d=release.descriptor;
   if(m.releaseKey!==release.id+':'+d.patchSha256||Object.keys(m.descriptor??{}).length!==Object.keys(d).length||Object.entries(d).some(([k,v])=>m.descriptor[k]!==v))throw Object.assign(Error('Nightly identity mismatch'),{code:'PATCH_DESCRIPTOR_INVALID'});
   if(m.sourceFile?.size!==d.sourceSize||(release.solo&&m.donorFile!=null))throw Object.assign(Error('Nightly original size mismatch'),{code:'SOURCE_SIZE_MISMATCH'});
   // A linked build without an F file is an F-side failure, not a Final one.
   if(!release.solo&&!(m.donorFile instanceof Blob))throw Object.assign(Error('Nightly F file missing'),{code:'DONOR_SIZE_MISMATCH'});
   tell(id,'phase',{phase:'patch-download'});
   const onProgress=(processed,total)=>tell(id,'progress',{processed,total});
   let plan=null;
   const mine=early?.key===m.releaseKey?early:null;
   if(mine){
    mine.report=onProgress;
    try{plan=await until(mine.plan,signal);}catch(error){if(signal.aborted)throw error;}
    finally{mine.report=null;}
   }
   plan??=await loadPlan(release,signal,{onProgress,onParse:()=>tell(id,'phase',{phase:'patch-parse'})});
   // The page read these files from front to back before and found them to be the originals.
   if(m.sourceProven===d.sourceSha256)noteProven(m.sourceFile,d.sourceSha256);
   if(!release.solo&&m.donorProven===d.donorSha256&&m.donorFile.size===d.donorSize)noteProven(m.donorFile,d.donorSha256);
   const token=crypto.randomUUID();
   prepared={id,token,plan,release,source:m.sourceFile,donor:m.donorFile};
   tell(id,'complete',{preparationToken:token,operation:'PREPARE_SOURCE'});
  }else if(m.type==='BUILD_PATCH_DOWNLOAD'){
   if(prepared?.id!==id||!prepared?.token||prepared.token!==m.preparationToken)throw Error('Unprepared Nightly build');
   const p=prepared;prepared=null;
   // An upgrade from both originals can also include F's ending.
   // Standalone sessions and the canonical patch API retain their old geometry.
   const media=m.withFCredits===true&&!p.release.solo?await import('./nightly-credits.mjs?v=20261113-alicecopies1&h=7b2e144b'):null;
   const donorExtent=media?.collectFEnding();
   const result=await buildV3Download(p.source,p.donor,p.plan,{signal,donorExtent,packLinkedSourceReads:true,moviePins:p.release.movies,onPhase:phase=>tell(id,'phase',{phase}),onProgress:info=>tell(id,'progress',info)});
   if(signal.aborted)throw stopped(signal);
   tell(id,'phase',{phase:'output-verify'});
   // Which of the two files were read whole and found to be the originals: the page notes it for the files it holds.
   const proven={source:provenAs(p.source),...(p.donor?{donor:provenAs(p.donor)}:{})};
   const base={sha256:result.targetSha256,outputBlob:result.blob};
   const output=media?await media.attachEnding(base,await donorExtent.finish(p.donor,signal),{signal}):base;
   tell(id,'complete',{operation:'BUILD_PATCH_DOWNLOAD',proven,result:{targetSha256:output.sha256,outputBlob:output.outputBlob,imageName:p.release.target.filename,cueName:p.release.target.cueFilename}});
  }
 }catch(e){
  prepared=null;
  if(signal.aborted)tell(id,'cancelled');
  else tell(id,'error',{error:{code:e?.code??'PATCH_OPERATION_FAILED',message:e?.message??'Nightly patch failed'}});
 }finally{active=null;}
});
