import {SOLO} from './nightly-solo-build.mjs?v=20261113-alicecopies1&h=1dc9f91e';
import {inspectNightlyReplayBase,inspectVerifiedSoloLayout} from './nightly-migration.mjs?v=20261113-alicecopies1&h=3463b918';
import {NIGHTLY} from './nightly-build.mjs?v=20261113-alicecopies1&h=030bafea';
import {fieldSpecs,hashNightlyBlob,nightlyTables,readNightlyScalar,writeNightlyPreset} from './nightly-migration.mjs?v=20261113-alicecopies1&h=3463b918';
import {decompressTsr,locateIsoFiles,previewEditorRecord,readCdUserExtent,readFinalNumericEditorName,splitRootSegments} from './editor-core.mjs?v=20261113-alicecopies1&h=ddecca2d';
import {inspectLinkedNightlyBase} from './nightly-linked-trust.mjs?v=20261113-alicecopies1&h=3ec18c56';
import {BROKEN_SRW4_HASH,REPAIRED_SRW4_HASH} from './nightly-srw4-profile.mjs?v=20261113-alicecopies1&h=11309232';
import {hasRelocatedSrw4Hook,relocateNightlySrw4Dispatch} from './nightly-srw4-intermission.mjs?v=20261113-alicecopies1&h=cc4b4337';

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
// customSha256: the caller's own full hash of this exact custom Blob, computed
// in this worker a moment ago (never a value taken from a message).
export async function openNightlyEditor(base,custom,{signal,expectSha256=null,verifiedBuiltSolo=false,verifyBuiltBase,customSha256=null}={}){
 const profile=custom===null&&verifiedBuiltSolo&&base?.size===SOLO.target.size
  ?await inspectVerifiedSoloLayout(base,{signal})
  :custom===null&&base?.size!==SOLO.target.size&&typeof verifyBuiltBase==='function'
   ?await inspectLinkedNightlyBase(base,{signal,expectSha256,verifyBuiltBase})
   :await inspectNightlyReplayBase(base,{signal,expectSha256});
 if(custom!==null&&(!(custom instanceof Blob)||custom.size!==base.size))throw Error('같은 Nightly 빌드의 편집 BIN만 열 수 있습니다.');
 const {files}=profile;
 const raw=await decoded(base,files.tsr,signal);
 const original=new DataView(raw.buffer,raw.byteOffset,raw.byteLength);
 const bytes=custom?await decoded(custom,files.tsr,signal):raw;
 if(bytes.length!==raw.length)throw Object.assign(Error('편집본의 게임 데이터 구조가 다릅니다.'),{code:'NIGHTLY_RECONSTRUCTION_MISMATCH'});
 const view=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
 const root=splitRootSegments(raw), tables=nightlyTables(profile,raw), rows=new Map();
 let customHash=null;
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
 // Keep the original base for authenticating old edits and for the input
 // receipt. Only the verified, fixed counterpart may be used for export.
 const originalBase={outputBlob:base,targetSha256:profile.sha256,bytesChanged:0};
 let repairedBase;
 async function outputBase(saveSignal){
  saveSignal?.throwIfAborted();
  if(profile.sha256!==BROKEN_SRW4_HASH)return originalBase;
  if(repairedBase)return repairedBase;
  const {outputBlob,changedSectors}=await relocateNightlySrw4Dispatch(base,{signal:saveSignal});
  const targetSha256=await hashNightlyBlob(outputBlob,saveSignal);
  saveSignal?.throwIfAborted();
  if(targetSha256!==REPAIRED_SRW4_HASH)throw Error('제4차 연동 구판의 1화 멈춤 수정 결과가 검증본과 다릅니다.');
  repairedBase={outputBlob,targetSha256,bytesChanged:changedSectors.length*2352};
  return repairedBase;
 }
 async function applyPreset(clean,preset,saveSignal){
  if(!Object.values(preset.entries).some(list=>list.length))return {...clean,changeCount:0};
  const edited=await writeNightlyPreset(clean.outputBlob,preset,{signal:saveSignal});
  return {...edited,bytesChanged:clean.bytesChanged+edited.bytesChanged};
 }
 if(custom){
  const before=presetFor(rows), expected=typeof customSha256==='string'&&/^[0-9a-f]{64}$/.test(customSha256)?customSha256:await hashNightlyBlob(custom,signal);
  customHash=expected;
  // A user may have kept only the original unedited BIN after repair.
  // Select one reconstruction instead of rebuilding a 644 MB image twice.
  const corrected=profile.sha256===BROKEN_SRW4_HASH&&await hasRelocatedSrw4Hook(custom,{signal});
  const rebuilt=await applyPreset(corrected?await outputBase(signal):originalBase,before,signal);
  if(rebuilt.targetSha256!==expected) throw Object.assign(Error('기준 BIN과 차수가 다르거나 지원 범위 밖의 편집이 있습니다. 편집할 때 쓴 같은 날짜·차수의 미편집 BIN을 함께 골라 주세요. 기존 파일은 그대로입니다.'),{code:'NIGHTLY_RECONSTRUCTION_MISMATCH'});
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
   if(!Array.isArray(edits)||edits.length>10000)throw Error('편집 항목 수가 올바르지 않습니다.');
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
  // Full hash of the custom image, already checked against the rebuilt edits.
  customSha256:customHash,
  rows:[...rows.values()].map(({kind,id,name,identity,fields,values})=>({kind,id,name,identity,stock:{...fields},values:{...values}})),
  preset:editPreset,
  async save(edits,{signal:saveSignal=signal}={}){
   const preset=editPreset(edits);
   return applyPreset(await outputBase(saveSignal),preset,saveSignal);
  },
 };
}
