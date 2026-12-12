import {SOLO} from './nightly-solo-build.mjs?v=20261113-alicecopies1&h=1dc9f91e';
import {NIGHTLY} from './nightly-build.mjs?v=20261113-alicecopies1&h=030bafea';
import {parsePatchV3,buildV3Download} from './patch-core-v3.mjs?v=20261113-alicecopies1&h=763f83a3';
let prepared=null,active=null;
const tell=(jobId,type,info={})=>postMessage({jobId,type,...info});
self.addEventListener('message',async({data:m})=>{
 if(!m||typeof m.jobId!=='string')return;
 if(m.type==='CANCEL'){if(active?.id===m.jobId)active.controller.abort();return;}
 if(active)return;
 const controller=new AbortController(),signal=controller.signal,id=m.jobId;
 active={id,controller};
 try{
  if(m.type==='PREPARE_SOURCE'){
   prepared=null;
   const release=m.releaseKey===SOLO.id+':'+SOLO.patch.sha256?SOLO:NIGHTLY;
   const d=release.descriptor;
   if(m.releaseKey!==release.id+':'+d.patchSha256||Object.keys(m.descriptor??{}).length!==Object.keys(d).length||Object.entries(d).some(([k,v])=>m.descriptor[k]!==v))throw Object.assign(Error('Nightly identity mismatch'),{code:'PATCH_DESCRIPTOR_INVALID'});
   if(m.sourceFile?.size!==d.sourceSize||(release.solo&&m.donorFile!=null))throw Object.assign(Error('Nightly original size mismatch'),{code:'SOURCE_SIZE_MISMATCH'});
   // A linked build without an F file is an F-side failure, not a Final one.
   if(!release.solo&&!(m.donorFile instanceof Blob))throw Object.assign(Error('Nightly F file missing'),{code:'DONOR_SIZE_MISMATCH'});
   const url=new URL(release.patch.url,new URL('../',self.location.href));
   url.searchParams.set('build', d.patchSha256);
   tell(id,'phase',{phase:'patch-download'});
   // An offline/DNS failure, a cut, oversized or unreadable download is a
   // network problem, not an internal state error: report PATCH_FETCH_FAILED.
   const fetchFailed=message=>Object.assign(Error(message),{code:'PATCH_FETCH_FAILED'});
   let res;
   try{res=await fetch(url,{signal,redirect:'error',referrerPolicy:'no-referrer'});}
   catch(error){if(signal.aborted)throw error;throw fetchFailed('Nightly patch request failed');}
   if(!res.ok||!res.body)throw fetchFailed('Nightly patch unavailable');
   let b=new Uint8Array(d.patchSize);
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
     tell(id,'progress',{processed:w,total:b.length});
    }
   }finally{await reader.cancel().catch(()=>{});reader.releaseLock();}
   if(signal.aborted)throw signal.reason??new DOMException("취소됨","AbortError");
   tell(id,'phase',{phase:'patch-parse'});
   const plan=parsePatchV3(b,d);
   b=null; // parsePatchV3 keeps its own copy; release the download buffer.
   const token=crypto.randomUUID();
   prepared={id,token,plan,release,source:m.sourceFile,donor:m.donorFile};
   tell(id,'complete',{preparationToken:token,operation:'PREPARE_SOURCE'});
  }else if(m.type==='BUILD_PATCH_DOWNLOAD'){
   if(prepared?.id!==id||!prepared?.token||prepared.token!==m.preparationToken)throw Error('Unprepared Nightly build');
   const p=prepared;prepared=null;
   const result=await buildV3Download(p.source,p.donor,p.plan,{signal,moviePins:p.release.movies,onPhase:phase=>tell(id,'phase',{phase}),onProgress:info=>tell(id,'progress',info)});
   if(signal.aborted)throw signal.reason??new DOMException("취소됨","AbortError");
   tell(id,'phase',{phase:'output-verify'});
   tell(id,'complete',{operation:'BUILD_PATCH_DOWNLOAD',result:{targetSha256:result.targetSha256,outputBlob:result.blob,imageName:p.release.target.filename,cueName:p.release.target.cueFilename}});
  }
 }catch(e){
  prepared=null;
  if(signal.aborted)tell(id,'cancelled');
  else tell(id,'error',{error:{code:e?.code??'PATCH_OPERATION_FAILED',message:e?.message??'Nightly patch failed'}});
 }finally{active=null;}
});
