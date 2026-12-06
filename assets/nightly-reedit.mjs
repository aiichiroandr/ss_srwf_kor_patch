import {SOLO} from './nightly-solo-build.mjs?v=20261113-alicecopies1&solo=20261206-1&solohud=1';
import {SOLO_TABLES} from './nightly-solo-index.mjs?v=20261113-alicecopies1&solo=20261206-1';
import {inspectSoloBase,inspectVerifiedSoloLayout} from './nightly-migration.mjs?v=20261113-alicecopies1&solo=20261206-1&mobile28=1&solohud=1&hpen=20261207-1';
import {NIGHTLY} from './nightly-build.mjs?v=20261113-alicecopies1&reedit=20261129-1&caption=20261130-4&hpen=20261207-1';
import {fieldSpecs,hashNightlyBlob,writeNightlyPreset} from './nightly-migration.mjs?v=20261113-alicecopies1&nightlyedit=20261130-linked1&nightlymain=1&caption=20261130-4&solo=20261206-1&mobile28=1&solohud=1&hpen=20261207-1';
import {decompressTsr,locateIsoFiles,previewEditorRecord,readCdUserExtent,readFinalNumericEditorName,splitRootSegments} from './editor-core.mjs?v=20261113-alicecopies1&reedit=20261129-1';
import {MIGRATION_INDEX} from './nightly-migration-index.mjs?v=20261113-alicecopies1&reedit=20261129-1';
import {inspectLinkedNightlyBase} from './nightly-linked-trust.mjs?v=20261113-alicecopies1&nightlyedit=20261130-linked1&nightlymain=1&caption=20261130-4&flink=20261206-1&hpen=20261207-1';
import {WEAPON_POST_MOVE_MASK} from './editor-weapon-post-move.mjs?v=20261113-alicecopies1&reedit=20261129-1';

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
export async function openNightlyEditor(base,custom,{signal,expectSha256=null,verifiedBuiltSolo=false,verifyBuiltBase}={}){
 const profile=base?.size===SOLO.target.size?await (verifiedBuiltSolo&&custom===null?inspectVerifiedSoloLayout:inspectSoloBase)(base,{signal}):await inspectLinkedNightlyBase(base,{signal,expectSha256,verifyBuiltBase:custom===null?verifyBuiltBase:undefined});
 if(custom!==null&&(!(custom instanceof Blob)||custom.size!==base.size))throw Error('같은 Nightly 빌드의 편집 BIN만 열 수 있습니다.');
 const {files}=profile;
 const raw=await decoded(base,files.tsr,signal);
 const original=new DataView(raw.buffer,raw.byteOffset,raw.byteLength);
 const bytes=custom?await decoded(custom,files.tsr,signal):raw;
 if(bytes.length!==raw.length)throw Error('편집본의 게임 데이터 구조가 다릅니다.');
 const view=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
 const root=splitRootSegments(raw), rows=new Map();
 for(const kind of kinds){
  for(const [id,[identity,offset,fields]] of Object.entries((profile.solo?SOLO_TABLES:MIGRATION_INDEX.tables)[kind])){
   const name=readFinalNumericEditorName(raw,root,kind,Number(id));
   const values={};
   for(const [field,expected] of Object.entries(fields)){
    const [,,off,type]=fieldSpecs[kind][field], pos=offset+off;
    const read=d=>type==='u16'?d.getUint16(pos):type==='u8'?d.getUint8(pos):type==='i8'?d.getInt8(pos):Boolean(d.getUint8(pos)&WEAPON_POST_MOVE_MASK);
    if(read(original)!==expected)throw Error('Nightly 기본값이 대응표와 다릅니다.');
    values[field]=read(view);
   }
   rows.set(kind+':'+id,{kind,id:Number(id),identity,name:name||'#'+id,fields,values});
  }
 }
 if(custom){
  const before=presetFor(rows), expected=await hashNightlyBlob(custom,signal);
  const changed=Object.values(before.entries).some(list=>list.length);
  const rebuilt=changed?await writeNightlyPreset(base,before,{signal}):{targetSha256:profile.sha256};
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
 return {
  stem:profile.stem,
  preview,
  baseSha256:profile.sha256,
  rows:[...rows.values()].map(({kind,id,name,identity,fields,values})=>({kind,id,name,identity,stock:{...fields},values:{...values}})),
  async save(edits,{signal:saveSignal=signal}={}){
   if(!Array.isArray(edits)||edits.length>10000)throw Error('편집 항목 수가 올바르지 않습니다.');
   const working=new Map([...rows].map(([key,row])=>[key,{...row,values:{...row.values}}]));
   const seen=new Set();
   for(const {kind,id,field,value} of edits){
    const row=working.get(kind+':'+id),fieldKey=kind+':'+id+':'+field;
    if(!row||!Object.hasOwn(row.fields,field)||seen.has(fieldKey)||typeof value!==typeof row.fields[field]||(typeof value==='number'&&!Number.isSafeInteger(value)))throw Error('지원하지 않는 편집 항목입니다.');
    seen.add(fieldKey);row.values[field]=value;
   }
   const preset=presetFor(working);
   if(!Object.values(preset.entries).some(list=>list.length))return {outputBlob:base,targetSha256:profile.sha256,changeCount:0};
   return writeNightlyPreset(base,preset,{signal:saveSignal});
  },
 };
}
