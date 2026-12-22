import {LINKED_SRW4_HASH} from './nightly-srw4-profile.mjs?v=20261113-alicecopies1&h=daab0686';
import {prepareLinkedSrw4Roster,writeNightlySrw4Image} from './nightly-srw4-editor.mjs?v=20261113-alicecopies1&h=497e6dde';
import {NIGHTLY} from './nightly-build.mjs?v=20261113-alicecopies1&h=df570b09';
import {parsePatchV3,buildV3Download,isVerifiedBuiltV3Blob} from './patch-core-v3.mjs?v=20261113-alicecopies1&h=0e56f403';
import {openNightlyEditor} from './nightly-reedit.mjs?v=20261113-alicecopies1&h=84d38f1e';
const linkedSha='15ff1502a421068d57e3eda22070d8527c972811ee3b5963239b71f3766d8007';
const linkedSrw4Sha='4237a0e87edc8392c434b266c5d3c03179957bb68817782110ccc3e4faf3233e';
// CRCs are keyed by the exact published BIN SHA-256. Each export already
// authenticates its output in this worker before a CRC can be reused.
const linkedZipCrcs=new Map([
 [linkedSha,0x56700250],
 [linkedSrw4Sha,0xd54c840a],
]);
// Independent whole-image comparison of the two reviewed linked BINs.
const srw4BlockBytes=2*1024*1024;
const srw4ChangedBlocks=new Map([
 [0,'56a8e6a76b33bbcf9aa7ad463be7672c07fb7ecd3d4a93e5d400be15930c9510'],
 [1,'2b34e5f901ccb4d7f694ee7049c764c936e015baa78620cbab4f62a72343885d'],
 [3,'41e0e8714002b3e7d7362c697b6afe648d4cc7c650af25f56806c270813adaa8'],
 [289,'dde3135fb0d7f3adce9cf6d2b397fa878cde6a49214b06333b4c785df14221d5'],
 [306,'d18997ccd829a80ad1f651d06f0bcded538757924450d9dd61631dcb6e045e4f'],
 [307,'04e8ae1688a8a915883e9d28af3935735d045b8be3f623d4c4a33e4ea8af6212'],
]);
let linked=null,linkedBaseBlob=null,linkedSrw4Output=null,controller=null;
// Both connect and recovery install this exact immutable Blob only after
// openNightlyEditor authenticates the current linked build in this worker.
const isLinkedBase=(blob,sha256)=>blob===linkedBaseBlob&&sha256===NIGHTLY.target.sha256&&linked?.baseSha256===sha256;
async function verifyLinkedSrw4Output(base,output,sectors,signal){
 if(LINKED_SRW4_HASH!==linkedSrw4Sha||!isLinkedBase(base,linkedSha)||!globalThis.crypto?.subtle)return null;
 const mismatch=()=>Error('제4차 연동 BIN이 검증본과 다릅니다.');
 if(output.size!==base.size)throw mismatch();
 const affected=new Set();
 for(const sector of sectors){
  const start=sector*2352;
  affected.add(Math.floor(start/srw4BlockBytes));
  affected.add(Math.floor((start+2351)/srw4BlockBytes));
 }
 if(affected.size!==srw4ChangedBlocks.size||[...affected].some(index=>!srw4ChangedBlocks.has(index)))throw mismatch();
 const parts=[];
 for(let start=0,index=0;start<base.size;start+=srw4BlockBytes,index++){
  signal.throwIfAborted();
  const end=Math.min(start+srw4BlockBytes,base.size);
  const expected=srw4ChangedBlocks.get(index);
  // Take unchanged bytes from the authenticated base itself. Only blocks
  // with a changed fingerprint are ever taken from the derived image.
  if(!expected){parts.push(base.slice(start,end));continue;}
  const bytes=await output.slice(start,end).arrayBuffer();
  const digest=new Uint8Array(await crypto.subtle.digest('SHA-256',bytes));
  const sha=Array.from(digest,b=>b.toString(16).padStart(2,'0')).join('');
  if(sha!==expected)throw mismatch();
  parts.push(new Blob([bytes]));
 }
 signal.throwIfAborted();
 return {outputBlob:new Blob(parts,{type:'application/octet-stream'}),targetSha256:linkedSrw4Sha};
}
self.onmessage=async({data:m})=>{
 if(m.type==='cancel'){controller?.abort();return;}
 if(controller)return;
 controller=new AbortController();
 const {signal}=controller;
 try{
  if(m.type==='connect'){
   if(!(m.source instanceof Blob)||!(m.donor instanceof Blob))throw Error('검증된 완결편 원본과 F 파일이 필요합니다.');
   const d=NIGHTLY.descriptor;
   const url=new URL('../'+NIGHTLY.patch.url,import.meta.url);
   url.searchParams.set('build',d.patchSha256);
   let phase='patch-download',last=0;
   const notify=(p,percent)=>{
    if(phase!==p){phase=p;last=0;}
    self.postMessage({type:'progress',job:m.job,phase:p,percent});
   };
   notify(phase,0);
   const r=await fetch(url,{signal,redirect:'error'});
   if(!r.ok)throw Error('F 연동 패치를 읽을 수 없습니다.');
   let patch=new Uint8Array(d.patchSize);
   const reader=r.body.getReader();
   let length=0;
   try{
    for(;;){
     const {value,done}=await reader.read();
     if(done)break;
     if(length+value.length>patch.length)throw Error('F 연동 패치 크기가 다릅니다.');
     patch.set(value,length);length+=value.length;
     if(length-last>=1024*1024||length===patch.length){last=length;notify(phase,Math.floor(100*length/patch.length));}
    }
    if(length!==patch.length)throw Error('F 연동 패치가 완전하지 않습니다.');
   }finally{await reader.cancel().catch(()=>{});reader.releaseLock();}
   notify('patch-parse',null);
   const plan=parsePatchV3(patch,d);
   patch=null; // The plan owns its authenticated copy; release the download buffer.
   const base=await buildV3Download(m.source,m.donor,plan,{
    signal,packLinkedSourceReads:true,moviePins:NIGHTLY.movies,onPhase:p=>notify(p,0),
    onProgress:({processed,total})=>{const n=Math.floor(1000*processed/total)/10;if(n!==last){last=n;notify(phase,n);}},
   });
   notify('inspect',null);
   if(base.targetSha256!==NIGHTLY.target.sha256)throw Error('F 연동 결과가 검증본과 다릅니다.');
   const verified=await openNightlyEditor(base.blob,null,{signal,expectSha256:NIGHTLY.target.sha256,verifyBuiltBase:isVerifiedBuiltV3Blob});
   signal.throwIfAborted();
   linked=verified;linkedBaseBlob=base.blob;linkedSrw4Output=null;
   self.postMessage({type:'connected',job:m.job,sha256:base.targetSha256,linkedBaseBlob});
  }else if(m.type==='export'){
   const progress=update=>self.postMessage({type:'progress',job:m.job,...update});
   const stage=phase=>progress({phase,indeterminate:true});
   if(!linked){
    const base=m.recoverBase;
    if(!(base instanceof Blob)||base.size!==NIGHTLY.target.size)throw Error('기타 탭에서 F 연동을 해제한 뒤 다시 연결해 주세요.');
    stage('linked-recovery');
    // A replacement worker has no same-worker proof. Require a full hash.
    const verified=await openNightlyEditor(base,null,{signal,expectSha256:NIGHTLY.target.sha256});
    signal.throwIfAborted();
    linked=verified;linkedBaseBlob=base;linkedSrw4Output=null;
   }
   let out,outputBase=linkedBaseBlob;
   if(m.srw4Enabled===true){
    if(!linkedSrw4Output){
     stage('srw4-roster');
     const base={outputBlob:linkedBaseBlob,targetSha256:linked.baseSha256};
     const roster=await prepareLinkedSrw4Roster(base.outputBlob,{
      signal,expectSha256:base.targetSha256,verifyBuiltBase:isLinkedBase,
     });
     const verified=await writeNightlySrw4Image(base,{roster},{signal,onProgress:progress,
      verifyOutput:(blob,sectors)=>verifyLinkedSrw4Output(base.outputBlob,blob,sectors,signal)});
     if(verified.targetSha256!==LINKED_SRW4_HASH)throw Error('제4차 연동 BIN이 검증본과 다릅니다.');
     signal.throwIfAborted();
     linkedSrw4Output=verified;
    }
    const clean=linkedSrw4Output;
    outputBase=clean.outputBlob;
    out=clean;
    if(!Array.isArray(m.edits)||m.edits.length){
     stage('nightly-edits');
     const opened=await openNightlyEditor(outputBase,null,{signal,expectSha256:LINKED_SRW4_HASH,
      verifyBuiltBase:(blob,sha256)=>blob===clean.outputBlob&&sha256===clean.targetSha256});
     const edited=await opened.save(m.edits,{signal});
     out={...edited,bytesChanged:clean.bytesChanged+(edited.bytesChanged??0)};
    }
   }else{
    stage('nightly-edits');
    out=await linked.save(m.edits,{signal});
   }
   signal.throwIfAborted();
   const size=out.outputBlob.size,sha256=out.targetSha256;
   self.postMessage({type:'exported',job:m.job,result:{outputBlob:out.outputBlob,size,sha256,bytesChanged:out.bytesChanged??0,optionalF:true,linkedBaseBlob:outputBase,
    verifiedBinCrc32:linkedZipCrcs.get(sha256),receipt:{schema:'srwf.editor-output-receipt.v1',gameId:'srwf-final',baseTargetSha256:linked.baseSha256,sha256,size,
     ...(out.nightlyReferences?{nightlyReferences:out.nightlyReferences}:{})}}});
  }
 }catch(e){
  if(signal.aborted)self.postMessage({type:'cancelled',job:m.job});
  else self.postMessage({type:'error',job:m.job,code:e.code??'',message:e.message});
 }
 finally{controller=null;}
};
