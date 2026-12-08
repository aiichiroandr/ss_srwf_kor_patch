import {LINKED_SRW4_HASH} from './nightly-srw4-profile.mjs?v=20261113-alicecopies1&srw4=20261207-1&markers=20261208-1';
import {prepareLinkedSrw4Roster,writeNightlySrw4Image} from './nightly-srw4-editor.mjs?v=20261113-alicecopies1&srw4=20261207-1&srw4save=20261207-2&markers=20261208-1';
import {NIGHTLY} from './nightly-build.mjs?v=20261113-alicecopies1&solo=20261206-1&markers=20261208-1';
import {parsePatchV3,buildV3Download,isVerifiedBuiltV3Blob} from './patch-core-v3.mjs?v=20261113-alicecopies1&solo=20261206-1&mobile28=1&best=20261206-1&flink=20261206-1&f03=1&solohud=2&nightlyread=20261206-1&soloread=1&markers=20261208-1&fread=20261207-1';
import {openNightlyEditor} from './nightly-reedit.mjs?v=20261113-alicecopies1&solo=20261206-1&mobile28=1&flink=20261206-1&solohud=2&markers=20261208-1&srw4=20261207-1';
const linkedSha='4efaa79f2f50802df9f2c0c4cd0a3422eb1aa7305640693d072f76671608b1de';
const linkedSrw4Sha='471d5a480aec7fabeb177b383c2f7887743d871edd487fb4eb6b09cf0b5e003b';
// CRCs are keyed by the exact published BIN SHA-256. Each export already
// authenticates its output in this worker before a CRC can be reused.
const linkedZipCrcs=new Map([
 [linkedSha,0xa0746c23],
 [linkedSrw4Sha,0xc1d636ad],
]);
// Independent whole-image comparison of the two reviewed linked BINs.
const srw4BlockBytes=2*1024*1024;
const srw4ChangedBlocks=new Map([
 [0,'7ba8130c8d65505dab8089b56cd96fbc2af928cc84bede0d819b0a6c5becd3ae'],
 [306,'04408e8634f3ced499b697564af457a3c4a3ab1c5516395780cf9b52038a5a2f'],
 [307,'f814571630084fc4ee628213b2a75309080de6e07b1adc568b73fcf429d72fa4'],
]);
let linked=null,linkedBaseBlob=null,linkedSrw4Output=null,controller=null;
async function verifyLinkedSrw4Output(base,output,sectors,signal){
 if(LINKED_SRW4_HASH!==linkedSrw4Sha||!isVerifiedBuiltV3Blob(base,linkedSha)||!globalThis.crypto?.subtle)return null;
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
   if(!linked)throw Error('검증된 F 연동 정보가 없습니다.');
   const progress=update=>self.postMessage({type:'progress',job:m.job,...update});
   const stage=phase=>progress({phase,indeterminate:true});
   let out,outputBase=linkedBaseBlob;
   if(m.srw4Enabled===true){
    if(!linkedSrw4Output){
     stage('srw4-roster');
     const base={outputBlob:linkedBaseBlob,targetSha256:linked.baseSha256};
     const roster=await prepareLinkedSrw4Roster(base.outputBlob,{
      signal,expectSha256:base.targetSha256,verifyBuiltBase:isVerifiedBuiltV3Blob,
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
    verifiedBinCrc32:linkedZipCrcs.get(sha256),receipt:{schema:'srwf.editor-output-receipt.v1',gameId:'srwf-final',baseTargetSha256:linked.baseSha256,sha256,size}}});
  }
 }catch(e){
  if(signal.aborted)self.postMessage({type:'cancelled',job:m.job});
  else self.postMessage({type:'error',job:m.job,code:e.code??'',message:e.message});
 }
 finally{controller=null;}
};
