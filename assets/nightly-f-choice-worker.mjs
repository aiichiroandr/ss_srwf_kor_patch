import {LINKED_SRW4_HASH,SOLO_SRW4_HASH} from './nightly-srw4-profile.mjs?v=20261113-alicecopies1&h=798deb2b';
import {prepareLinkedSrw4Roster,writeNightlySrw4Image} from './nightly-srw4-editor.mjs?v=20261113-alicecopies1&h=a42db829';
import {NIGHTLY} from './nightly-build.mjs?v=20261113-alicecopies1&h=762fbabe';
import {parsePatchV3Native,buildV3Download,readV3SourceAhead,isVerifiedBuiltV3Blob,noteProven,provenAs} from './patch-core-v3.mjs?v=20261113-alicecopies1&h=ed332371';
import {openNightlyEditor} from './nightly-reedit.mjs?v=20261113-alicecopies1&h=32dc0bc6';
import {collectFEnding,attachEnding,verifyEnding} from './nightly-credits.mjs?v=20261113-alicecopies1&h=cdf1d5aa';
import {pinnedFileHash} from './editor-provenance.mjs?v=20261113-alicecopies1&h=8afbe811';
import {hashNightlyBlob,isReadFailure} from './nightly-migration.mjs?v=20261113-alicecopies1&h=4a231b95';
import {SOLO} from './nightly-solo-build.mjs?v=20261113-alicecopies1&h=5e0bf8d6';
const linkedSha='d393875ea331258837ca338ef02a0ce43a830f7ee1a5a2b578270d278f9fd86d';
const linkedSrw4Sha='055fea85f338703aea660aa3d1fdce8fa8b16bbd73ec89a8b956d9bab32fd1b7';
// Independent whole-image comparison of the two reviewed linked BINs.
const srw4BlockBytes=2*1024*1024;
const srw4ChangedBlocks=new Map([
 [0,'753751decb0b64a4630ba9d3fef2bf7820d25ee3276d803993495fd54ebf4597'],
 [1,'2b34e5f901ccb4d7f694ee7049c764c936e015baa78620cbab4f62a72343885d'],
 [3,'57a36971223c145703e51762c47f28423d31367f9317eb5d4eb578cec45ea89c'],
 [289,'5d4977785eb92b156f8e81aa02b6ecbb57c79a17b80f37a79b5e7663b55bcdf6'],
 [306,'d18997ccd829a80ad1f651d06f0bcded538757924450d9dd61631dcb6e045e4f'],
 [307,'6f17bf944afa78a631886ac28f78fd28814fd9ef01bdac6542576cdbf6cae999'],
]);
// Sizes and the names of what was refused; the page writes the sentence.
const plainDetails=details=>Object.fromEntries(Object.entries(details??{}).filter(([,value])=>Number.isSafeInteger(value)||typeof value==='string'));
let linked=null,linkedBaseBlob=null,endingBlob=null,linkedSrw4Output=null,controller=null,opening=null;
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
// The linked disc with Fourth's units on their stages, made once per worker.
async function linkedWithSrw4({signal,stage,progress}){
 if(linkedSrw4Output)return linkedSrw4Output;
 stage('srw4-roster');
 const base={outputBlob:linkedBaseBlob,targetSha256:linked.baseSha256};
 const roster=await prepareLinkedSrw4Roster(base.outputBlob,{
  signal,expectSha256:base.targetSha256,verifyBuiltBase:isLinkedBase,
 });
 const verified=await writeNightlySrw4Image(base,{roster},{signal,onProgress:progress,
  verifyOutput:(blob,sectors)=>verifyLinkedSrw4Output(base.outputBlob,blob,sectors,signal)});
 if(verified.targetSha256!==LINKED_SRW4_HASH)throw Error('제4차 연동 BIN이 검증본과 다릅니다.');
 signal.throwIfAborted();
 noteProven(verified.outputBlob,verified.targetSha256);
 return linkedSrw4Output=verified;
}
const quiet={stage(){},progress(){}};
// The clean linked disc as the editor opens it, for the edits to go into.
async function openLinkedTarget(srw4,tools){
 const {signal,progress=()=>{}}=tools,base=srw4?await linkedWithSrw4(tools):{outputBlob:linkedBaseBlob,targetSha256:linked.baseSha256,bytesChanged:0};
 tools.stage('linked-read');
 const {inspectNightlyEditorImage}=await import('./nightly-editor-trust.mjs?v=20261113-alicecopies1&h=5c64a139');
 return {base,target:await inspectNightlyEditorImage(base.outputBlob,{sha256:base.targetSha256,signal,onProgress:progress})};
}
// It does not depend on the edits. So it is opened while the editor's worker is still writing them, and kept for that one
// save only: a phone has no memory to spare for a second open disc while its user goes on editing.
function openAhead(srw4){
 dropAhead();
 const ahead=new AbortController(),job=openLinkedTarget(srw4,{...quiet,signal:ahead.signal});
 job.catch(()=>{});opening={srw4,job,stop:()=>ahead.abort()};
}
function dropAhead(){opening?.stop();opening=null;}
async function linkedTarget(srw4,tools){
 const ahead=opening;opening=null;
 if(ahead?.srw4!==srw4){ahead?.stop();return openLinkedTarget(srw4,tools);}
 tools.stage('linked-read');
 const {signal}=tools,stop=()=>ahead.stop();
 signal.throwIfAborted();signal.addEventListener('abort',stop,{once:true});
 // Whatever kept it from opening early is met again, and reported, by opening it now.
 try{return await ahead.job.catch(()=>{signal.throwIfAborted();return openLinkedTarget(srw4,tools);});}
 finally{signal.removeEventListener('abort',stop);}
}
// A standalone disc of the current build carries every edit in itself. The
// editor's worker has just opened the file it wrote and hands on what it read
// there, so the linked disc gets exactly those values without a third reading.
async function carryEditedSolo({edited,allowPartial},tools){
 const {signal,stage,progress}=tools,{blob}=edited;let {sha256=null}=edited;
 // Reading a whole disc back takes a phone minutes. It is shown as the step it belongs to, once per percent.
 const reading=phase=>{let shown=-1;return({processed,total})=>{
  if(!(total>0)||!(processed>=0))return;
  const percent=Math.floor(Math.min(processed,total)*100/total);
  if(percent!==shown){shown=percent;progress({phase,processed,total});}
 };};
 if(!(blob instanceof Blob)||blob.size!==SOLO.target.size||sha256!==null&&!/^[0-9a-f]{64}$/.test(sha256))throw Error('완결편 편집본을 읽지 못했습니다.');
 // A single different block rules out both published discs. A file without
 // a handed-over view still needs its own identity for the editor to open it.
 const identify=async publishedOnly=>{
  if(sha256!==null)return sha256;
  const onProgress=reading('linked-read'),pinned=await pinnedFileHash(blob,{signal,onProgress});
  signal.throwIfAborted();
  if(pinned===false&&publishedOnly)return null;
  return sha256=pinned||await hashNightlyBlob(blob,signal,{onProgress});
 };
 stage('linked-read');
 const inspect=async(image,hash,phase)=>{
  const {inspectNightlyEditorImage}=await import('./nightly-editor-trust.mjs?v=20261113-alicecopies1&h=5c64a139');
  signal.throwIfAborted();
  return (await inspectNightlyEditorImage(image,{sha256:hash,signal,onProgress:reading(phase)})).view;
 };
 signal.throwIfAborted();
 const view=edited.view??await inspect(blob,await identify(false),'linked-read');
 const srw4=Boolean(view.srw4Installed);
 // The two files as they are published give the published linked discs, where ALICE
 // rides. Every other file with Fourth's units was saved by a player who saw whether
 // she does, and goes the long way.
 const published=()=>{
  if(sha256!==SOLO.target.sha256&&sha256!==SOLO_SRW4_HASH)return false;
  if(srw4!==(sha256===SOLO_SRW4_HASH))throw Error('완결편 편집본의 제4차 연동 정보가 일치하지 않습니다.');
  return true;
 };
 if(published()){dropAhead();return {srw4,out:srw4?await linkedWithSrw4(tools):{outputBlob:linkedBaseBlob,targetSha256:linked.baseSha256,bytesChanged:0}};}
 const [{exportEditedImage},{planLinkedCarry},{SOLO_TERRAIN_BASE},{findUnsavedEdit}]=await Promise.all([
  import('./editor-core.mjs?v=20261113-alicecopies1&h=7fa24241'),import('./nightly-linked-carry.mjs?v=20261113-alicecopies1&h=0fb3d117'),
  import('./nightly-editor-profiles.mjs?v=20261113-alicecopies1&h=2c30fdc4'),import('./editor-reopen-check.mjs?v=20261113-alicecopies1&h=a45d2d97'),
 ]);
 signal.throwIfAborted();
 const {base,target}=await linkedTarget(srw4,tools);
 const plan=planLinkedCarry(view,target.view,SOLO_TERRAIN_BASE);
 // A file with an edit in it is neither of the two. Only one without has to be hashed to tell.
 if(sha256===null&&!plan.applied&&!plan.left.length){await identify(true);if(published())return {srw4,out:base};}
 if(plan.left.length&&allowPartial!==true)return {left:plan.left};
 stage('nightly-edits');
 // The page gets a name for the file, not its SHA-256: that is taken when its user asks for it.
 const options={signal,onProgress:progress,unhashed:true};
 const draft=await exportEditedImage(target.session,plan.request,options);
 const {markNightlyExport}=await import('./nightly-motion-captions.mjs?v=20261113-alicecopies1&h=393b7508');
 const written=await markNightlyExport(draft,true,options);
 // The same last step as in the editor worker: no file that does not open with every edit in it.
 stage('output-check');
 let unsaved;
 try{
  const saved=written.outputBlob===target.session.sourceBlob?target.view:await inspect(written.outputBlob,written.sha256,'output-check');
  unsaved=saved.targetHash!==written.sha256?{reason:'unreadable',cause:'hash'}:findUnsavedEdit(plan.request,saved,target.view);
 }
 catch(error){signal.throwIfAborted();if(isReadFailure(error))throw error;unsaved={reason:'unreadable',cause:String(error?.code||error?.name||'error').replace(/[^A-Za-z0-9]+/g,'-').slice(0,40)};}
 if(unsaved)throw Object.assign(Error('The linked image does not open again with the requested edits.'),{code:'EDITOR_OUTPUT_CHECK_FAILED',details:{reason:'missing',...unsaved}});
 return {srw4,out:{outputBlob:written.outputBlob,targetSha256:written.sha256,bytesChanged:written.bytesChanged,safetyWarnings:written.safetyWarnings}};
}
const until=(promise,signal)=>new Promise((resolve,reject)=>{
 const stop=()=>reject(signal.reason??new DOMException('취소됨','AbortError'));
 if(signal.aborted){stop();return;}
 signal.addEventListener('abort',stop,{once:true});
 promise.then(resolve,reject).finally(()=>signal.removeEventListener('abort',stop));
});
async function loadLinkedPatch(signal,onProgress){
 const d=NIGHTLY.descriptor;
 const url=new URL('../'+NIGHTLY.patch.url,import.meta.url);
 url.searchParams.set('build',d.patchSha256);
 const r=await fetch(url,{signal,redirect:'error'});
 if(!r.ok)throw Error('F 연동 패치를 읽을 수 없습니다.');
 const patch=new Uint8Array(d.patchSize);
 const reader=r.body.getReader();
 let length=0;
 try{
  for(;;){
   const {value,done}=await reader.read();
   if(done)break;
   if(length+value.length>patch.length)throw Error('F 연동 패치 크기가 다릅니다.');
   patch.set(value,length);length+=value.length;
   onProgress(length,patch.length);
  }
  if(length!==patch.length)throw Error('F 연동 패치가 완전하지 않습니다.');
 }finally{await reader.cancel().catch(()=>{});reader.releaseLock();}
 onProgress(length,patch.length,true);
 // The plan owns its authenticated copy; the download buffer goes with this call.
 return parsePatchV3Native(patch,d);
}
// Neither the patch nor the proof of the Final original depends on the F file. Both are started while that file is still
// being looked for. Nothing is said about it: what goes wrong is met again, and reported, when the F file arrives.
let early=null;
function dropEarly(){early?.stop.abort();early=null;}
function startEarly(m){
 dropEarly();
 const stop=new AbortController(),{signal}=stop,mine=early={id:m.id,source:m.source,stop,report:null};
 if(m.sourceProven===NIGHTLY.descriptor.sourceSha256)noteProven(m.source,m.sourceProven);
 mine.plan=loadLinkedPatch(signal,(...progress)=>mine.report?.(...progress));
 mine.pass=mine.plan.then(plan=>readV3SourceAhead(m.source,plan,{signal,packLinkedSourceReads:true}));
 mine.pass.then(pass=>pass.done).then(()=>{
  if(early===mine)self.postMessage({type:'proven',id:m.id,source:provenAs(m.source)});
 },()=>{});
}
self.onmessage=async({data:m})=>{
 if(m.type==='cancel'){controller?.abort();dropAhead();if(controller)dropEarly();return;}
 if(m.type==='prepare'){if(!controller&&m.source instanceof Blob&&early?.id!==m.id)startEarly(m);return;}
 if(m.type==='open-ahead'){if(linked&&!controller)openAhead(m.srw4===true);return;}
 if(m.type==='drop-ahead'){dropAhead();return;}
 if(controller)return;
 controller=new AbortController();
 const {signal}=controller;
 if(m.type!=='export'||!m.edited)dropAhead();
 try{
  if(m.type==='connect'){
   if(!(m.source instanceof Blob)||!(m.donor instanceof Blob))throw Error('검증된 완결편 원본과 F 파일이 필요합니다.');
   let phase='patch-download',last=0;
   const notify=(p,percent)=>{
    if(phase!==p){phase=p;last=0;}
    self.postMessage({type:'progress',job:m.job,phase:p,percent});
   };
   notify(phase,0);
   const downloading=(length,total,parsing)=>{
    if(parsing)notify('patch-parse',null);
    else if(length-last>=1024*1024||length===total){last=length;notify(phase,Math.floor(100*length/total));}
   };
   // The page handed this Final original over before, when it was picked.
   let mine=early?.id===m.early?early:null,plan=null,sourceAhead;
   if(!mine)dropEarly();
   const source=mine?.source??m.source;
   if(m.sourceProven===NIGHTLY.descriptor.sourceSha256)noteProven(source,m.sourceProven);
   if(m.donorProven===NIGHTLY.descriptor.donorSha256&&m.donor.size===NIGHTLY.descriptor.donorSize)noteProven(m.donor,m.donorProven);
   if(mine){
    mine.report=downloading;
    try{plan=await until(mine.plan,signal);sourceAhead=await mine.pass;}
    catch(error){signal.throwIfAborted();dropEarly();mine=null;}
    finally{if(mine)mine.report=null;}
   }
   plan??=await loadLinkedPatch(signal,downloading);
   const donorExtent=collectFEnding();
   let base;
   try{
    base=await buildV3Download(source,m.donor,plan,{
     signal,sourceAhead,donorExtent,packLinkedSourceReads:true,moviePins:NIGHTLY.movies,onPhase:p=>notify(p,0),
     onProgress:({processed,total})=>{const n=Math.floor(1000*processed/total)/10;if(n!==last){last=n;notify(phase,n);}},
    });
   }catch(error){
    // Another F file is tried with the Final original as it was read; anything else starts over.
    if(!/^DONOR_/.test(error?.code??''))dropEarly();
    throw error;
   }
   dropEarly();
   notify('ending',null);
   const ending=await donorExtent.finish(m.donor,signal);
   notify('inspect',null);
   if(base.targetSha256!==NIGHTLY.target.sha256)throw Error('F 연동 결과가 검증본과 다릅니다.');
   const verified=await openNightlyEditor(base.blob,null,{signal,expectSha256:NIGHTLY.target.sha256,verifyBuiltBase:isVerifiedBuiltV3Blob});
   signal.throwIfAborted();
   linked=verified;linkedBaseBlob=base.blob;endingBlob=ending;linkedSrw4Output=null;
   // Which of the two files were read whole and found to be the originals: the page notes it for the files it holds.
   self.postMessage({type:'connected',job:m.job,sha256:base.targetSha256,linkedBaseBlob,endingBlob,proven:{source:provenAs(source),donor:provenAs(m.donor)}});
  }else if(m.type==='export'){
   const progress=update=>self.postMessage({type:'progress',job:m.job,...update});
   const stage=phase=>progress({phase,indeterminate:true});
   if(!linked){
    const base=m.recoverBase;
    if(!(base instanceof Blob)||base.size!==NIGHTLY.target.size)throw Error('기타 탭에서 F 연동을 해제한 뒤 다시 연결해 주세요.');
    stage('linked-recovery');
    // A replacement worker has no same-worker proof: every byte is proven again, block by block against the pinned
    // values. A file that does not pass, or cannot be read that way, is hashed whole and refused by that, as before.
    let proven=false;
    try{
     const {pinnedImage,provePinned}=await import('./pinned-proof.mjs?v=20261113-alicecopies1&h=b8a57502'),image=pinnedImage(NIGHTLY.target.sha256);
     proven=Boolean(image)&&await provePinned(base,image,{signal,onProgress:({processed,total})=>progress({phase:'linked-recovery',processed,total})});
    }catch{signal.throwIfAborted();}
    const verified=await openNightlyEditor(base,null,{signal,expectSha256:NIGHTLY.target.sha256,
     ...(proven?{verifyBuiltBase:(blob,sha256)=>blob===base&&sha256===NIGHTLY.target.sha256}:{})});
    signal.throwIfAborted();
    endingBlob=await verifyEnding(m.recoverEnding,signal);
    linked=verified;linkedBaseBlob=base;linkedSrw4Output=null;
   }
   // Both are published discs, proven here: the ZIP of what is made from them needs no reading of the unchanged blocks.
   noteProven(linkedBaseBlob,linked.baseSha256);
   const tools={signal,stage,progress};
   let out,srw4Installed=m.srw4Enabled===true;
   if(m.edited){
    const carried=await carryEditedSolo(m,tools);
    if(carried.left){self.postMessage({type:'partial',job:m.job,left:carried.left});return;}
    out=carried.out;srw4Installed=carried.srw4;
   }else if(srw4Installed){
    const clean=await linkedWithSrw4(tools);
    out=clean;
    if(!Array.isArray(m.edits)||m.edits.length){
     stage('nightly-edits');
     const opened=await openNightlyEditor(clean.outputBlob,null,{signal,expectSha256:LINKED_SRW4_HASH,
      verifyBuiltBase:(blob,sha256)=>blob===clean.outputBlob&&sha256===clean.targetSha256});
     const edited=await opened.save(m.edits,{signal,unhashed:true});
     out={...edited,bytesChanged:clean.bytesChanged+(edited.bytesChanged??0)};
    }
   }else{
    stage('nightly-edits');
    out=await linked.save(m.edits,{signal,unhashed:true});
   }
   signal.throwIfAborted();
   const {outputBlob,size,sha256,verifiedBinCrc32}=await attachEnding(
    {outputBlob:out.outputBlob,sha256:out.targetSha256},endingBlob,{signal,onProgress:progress,unhashed:true});
   signal.throwIfAborted();
   self.postMessage({type:'exported',job:m.job,result:{outputBlob,size,sha256,bytesChanged:out.bytesChanged??0,optionalF:true,srw4Installed,
    ...(out.safetyWarnings?.length?{safetyWarnings:out.safetyWarnings}:{}),
    verifiedBinCrc32,receipt:{schema:'srwf.editor-output-receipt.v1',gameId:'srwf-final',baseTargetSha256:linked.baseSha256,sha256,size}}});
  }
 }catch(e){
  if(signal.aborted)self.postMessage({type:'cancelled',job:m.job});
  else self.postMessage({type:'error',job:m.job,code:e.code??'',message:e.message,details:plainDetails(e.details)});
 }
 finally{controller=null;}
};
