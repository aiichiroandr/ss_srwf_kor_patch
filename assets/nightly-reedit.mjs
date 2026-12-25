import {SOLO} from './nightly-solo-build.mjs?v=20261113-alicecopies1&h=75a3d58f';
import {NIGHTLY} from './nightly-build.mjs?v=20261113-alicecopies1&h=1ee0514f';
import {fieldSpecs,hashNightlyBlob,inspectNightlyReplayBase,nightlyTables,proveNightlyBase,readNightlyScalar,writeNightlyPreset} from './nightly-migration.mjs?v=20261113-alicecopies1&h=06153887';
import {decompressTsr,locateIsoFiles,previewEditorRecord,readCdUserExtent,readFinalNumericEditorName,splitRootSegments} from './editor-core.mjs?v=20261113-alicecopies1&h=749798b6';
import {inspectLinkedNightlyBase} from './nightly-linked-trust.mjs?v=20261113-alicecopies1&h=a095a9c4';
import {BROKEN_SRW4_HASH,REPAIRED_SRW4_HASH} from './nightly-srw4-profile.mjs?v=20261113-alicecopies1&h=bb6c25f5';
import {relocateNightlySrw4Dispatch} from './nightly-srw4-intermission.mjs?v=20261113-alicecopies1&h=f7ca3335';

const kinds=['unit','pilot','weapon'];
async function decoded(blob,file,signal){
 return decompressTsr(await readCdUserExtent(blob,file.extentLba,file.byteLength,{signal}));
}
function presetFor(rows){
 const entries={unit:[],pilot:[],weapon:[]};
 for(const row of rows.values()){
  const fields=Object.keys(row.fields).filter(field=>row.values[field]!==row.fields[field])
   .map(field=>({field,from:row.fields[field],to:row.values[field]}));
  if(fields.length)entries[row.kind].push({recordIndex:row.id,identity:row.identity,fields});
 }
 return {releaseId:NIGHTLY.id,entries};
}
// `custom` is an edited image and `base` the stand-in proveNightlyBase() made
// from it; without one, `base` is a published disc. customSha256: the caller's
// own full hash of `custom`, computed in this worker a moment ago (never a
// value taken from a message).
export async function openNightlyEditor(base,custom,{signal,expectSha256=null,verifyBuiltBase,customSha256=null}={}){
 const profile=custom===null&&base?.size!==SOLO.target.size&&typeof verifyBuiltBase==='function'
  ?await inspectLinkedNightlyBase(base,{signal,expectSha256,verifyBuiltBase})
  :await inspectNightlyReplayBase(base,{signal,expectSha256});
 if(custom!==null&&profile.image!==custom)throw Object.assign(Error('같은 Nightly 빌드의 편집 BIN만 열 수 있습니다.'),{code:'NIGHTLY_RECONSTRUCTION_MISMATCH'});
 const {files}=profile;
 const raw=await decoded(base,files.tsr,signal);
 const original=new DataView(raw.buffer,raw.byteOffset,raw.byteLength);
 const bytes=custom?await decoded(custom,files.tsr,signal):raw;
 const view=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
 const root=splitRootSegments(raw), tables=nightlyTables(profile,raw), rows=new Map();
 for(const kind of kinds){
  for(const [id,[identity,offset,fields]] of Object.entries(tables[kind])){
   const name=readFinalNumericEditorName(raw,root,kind,Number(id));
   const values={};
   for(const [field,expected] of Object.entries(fields)){
    const [,,off,type]=fieldSpecs[kind][field], pos=offset+off;
    const read=d=>readNightlyScalar(d,pos,type);
    if(read(original)!==expected)throw Error('Nightly 기본값이 대응표와 다릅니다.');
    values[field]=read(view);
   }
   rows.set(kind+':'+id,{kind,id:Number(id),identity,name:name||'#'+id,fields,values});
  }
 }
 const opened=new Map([...rows].map(([key,row])=>[key,row.values]));
 // A stand-in is no published file: it is hashed only when it is saved as is.
 const originalBase={outputBlob:base,targetSha256:custom===null?profile.sha256:custom===base?customSha256:null,bytesChanged:0};
 let repairedBase;
 async function outputBase(saveSignal){
  saveSignal?.throwIfAborted();
  if(profile.sha256!==BROKEN_SRW4_HASH)return originalBase;
  if(repairedBase)return repairedBase;
  // Only the verified, fixed counterpart may be used for export.
  const {outputBlob,changedSectors}=await relocateNightlySrw4Dispatch(base,{signal:saveSignal});
  const fixed=await proveNightlyBase(outputBlob,{signal:saveSignal});
  if(fixed.profile.sha256!==REPAIRED_SRW4_HASH)throw Error('제4차 연동 구판의 1화 멈춤 수정 결과가 검증본과 다릅니다.');
  repairedBase={outputBlob:fixed.base,targetSha256:null,bytesChanged:changedSectors.length*2352};
  return repairedBase;
 }
 async function applyPreset(clean,preset,saveSignal,unhashed){
  if(!Object.values(preset.entries).some(list=>list.length))
   return {...clean,targetSha256:clean.targetSha256??await hashNightlyBlob(clean.outputBlob,saveSignal),changeCount:0};
  const edited=await writeNightlyPreset(clean.outputBlob,preset,{signal:saveSignal,unhashed,kept:(kind,id,field,to)=>opened.get(kind+':'+id)?.[field]===to});
  return {...edited,bytesChanged:clean.bytesChanged+edited.bytesChanged};
 }
 // Use only the locally verified base disc and its authentic record pointers.
 // Media stays lazy and session-local; the stable decoder does not need a full
 // stable-editor initialization or a second disc verification.
 let previewSource;
 async function preview(kind,id,options={}){
  if((kind!=='unit'&&kind!=='pilot')||!rows.has(kind+':'+id)||!Number.isSafeInteger(id))
   throw Object.assign(Error('검증된 기체·파일럿만 이미지를 볼 수 있습니다.'),{code:'EDITOR_PREVIEW_INVALID'});
  if(!previewSource){
   previewSource=locateIsoFiles(base,undefined,['FACE.BIN','C_ROBOT.BIN']).then(found=>({
    sessionToken:'verified-nightly-preview',sourceBlob:base,root,
    descriptor:{gameId:NIGHTLY.gameId},
    mediaFiles:{face:found.face,robot:found.c_robot}
   })).catch(error=>{previewSource=null;throw error;});
  }
  return previewEditorRecord(await previewSource,kind,id,options);
 }
 function editPreset(edits){
   if(!Array.isArray(edits)||edits.length>20000)throw Error("편집 항목 수가 올바르지 않습니다.");
   const working=new Map([...rows].map(([key,row])=>[key,{...row,values:{...row.values}}]));
   const seen=new Set();
   for(const {kind,id,field,value} of edits){
    const row=working.get(kind+':'+id),fieldKey=kind+':'+id+':'+field;
    if(!row||!Object.hasOwn(row.fields,field)||seen.has(fieldKey)||typeof value!==typeof row.fields[field]||(typeof value==='number'&&!Number.isSafeInteger(value)))throw Error('지원하지 않는 편집 항목입니다.');
    seen.add(fieldKey);row.values[field]=value;
   }
   return presetFor(working);
 }
 return {
  stem:profile.stem,
  preview,
  baseSha256:profile.sha256,
  rows:[...rows.values()].map(({kind,id,name,identity,fields,values})=>({kind,id,name,identity,stock:{...fields},values:{...values}})),
  preset:editPreset,
  async save(edits,{signal:saveSignal=signal,unhashed=false}={}){
   const preset=editPreset(edits);
   return applyPreset(await outputBase(saveSignal),preset,saveSignal,unhashed);
  },
 };
}
