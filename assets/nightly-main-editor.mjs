import {SOLO} from './nightly-solo-build.mjs?v=20261113-alicecopies1&solo=20261206-1&solohud=1';
import {SOLO_CUE_TRACKS,soloTargetStem} from './nightly-solo-cue.mjs?v=20261113-alicecopies1&solo=20261206-1&solohud=1';
import {SHARED_NIGHTLY_REOPEN_HASHES} from './nightly-linked-trust.mjs?v=20261113-alicecopies1&caption=20261130-4&hpen=20261207-3';
import {NIGHTLY} from './nightly-build.mjs?v=20261113-alicecopies1&nightly=20261130-1&caption=20261130-4&hpen=20261207-3';
import {fieldSpecs,hashNightlyBlob} from './nightly-migration.mjs?v=20261113-alicecopies1&nightlyedit=20261130-linked1&caption=20261130-4&solo=20261206-1&mobile28=1&solohud=1&hpen=20261207-3';
import {openNightlyEditor} from './nightly-reedit.mjs?v=20261113-alicecopies1&nightlymain=1&caption=20261130-4&json=1&solo=20261206-1&mobile28=1&preview=20261206-1&solohud=1&hpen=20261207-3';

const sha=NIGHTLY.target.sha256;
const owners=new WeakMap();
const kinds=['unit','pilot','weapon'];
function fail(message){throw Object.assign(Error(message),{code:'EDITOR_REQUEST_INVALID'});}
export function acceptsNightlyMainEditor(blob,descriptor,base){
 return descriptor?.gameId==='srwf-final'&&blob instanceof Blob&&
 (blob.size===NIGHTLY.target.size&&(descriptor.targetSha256===sha||base instanceof Blob)||blob.size===SOLO.target.size&&(Boolean(soloTargetStem(descriptor.targetSha256))||base?.size===SOLO.target.size));
}
export function isNightlyMainSession(session){return owners.has(session);}
export async function inspectNightlyMainEditor(src,descriptor,{signal,nightlyBaseBlob,nightlyAlternateBaseBlob}={}){
 let base=nightlyBaseBlob??src;
 let bounded;
 // Same trusted local patch-worker handoff as the stable editor; selected
 // files and custom images still get full identity verification.
 const verifiedBuiltSolo=nightlyBaseBlob==null&&descriptor.imageKind==null
   &&descriptor.verifiedPatchTargetSha256===SOLO.target.sha256&&descriptor.targetSha256===SOLO.target.sha256
   &&descriptor.targetSize===SOLO.target.size&&src.size===SOLO.target.size;
 try{bounded=await openNightlyEditor(base,base===src?null:src,{signal,verifiedBuiltSolo});}
 catch(error){
  if(error?.code!=='NIGHTLY_RECONSTRUCTION_MISMATCH'||!(nightlyAlternateBaseBlob instanceof Blob)||base===src)throw error;
  signal?.throwIfAborted();
  base=nightlyAlternateBaseBlob;
  bounded=await openNightlyEditor(base,src,{signal});
 }
 const baseSha=bounded.baseSha256;
 if(!soloTargetStem(baseSha)&&!SHARED_NIGHTLY_REOPEN_HASHES.includes(baseSha))fail('이전 Nightly 빌드입니다. 같은 버전에서 내보낸 편집값이나 지원되는 Nightly BIN을 선택해 주세요.');
 const rows={units:[],pilots:[],weapons:[]};
 const names={unit:'units',pilot:'pilots',weapon:'weapons'};
 for(const {kind,id,name,identity,stock,values} of bounded.rows){
  const fields=Object.keys(values);
  if(!names[kind]||fields.some(field=>!Object.hasOwn(fieldSpecs[kind],field)))fail('Nightly 대응표를 읽지 못했습니다.');
  rows[names[kind]].push({recordIndex:id,name,identity,editable:true,...values,nightlyEditableFields:fields,nightlyStock:stock});
 }
 const actual=base===src?baseSha:await hashNightlyBlob(src,signal);
 const sessionToken='nightly-linked:'+actual+':'+globalThis.crypto.randomUUID();
 const session={sessionToken,sourceBlob:src,descriptor:{...descriptor,targetSha256:actual,targetSize:src.size,baseTargetSha256:baseSha}};
 const view={
  ...rows,sessionToken,gameId:'srwf-final',targetHash:actual,baseTargetSha256:baseSha,baseImageKind:'korean',
  baseReleaseId:NIGHTLY.id,acceptedReleaseMatch:actual===baseSha,provenanceMode:'nightly-linked',
  unitCount:rows.units.length,pilotCount:rows.pilots.length,weaponCount:rows.weapons.length,
  pilotAliases:[],unitAbilityNames:[],pilotAbilityNames:[],partNames:[],
 };
 owners.set(session,{bounded,base,view});
 return {session,view};
}
function requireRequest(session,request){
 const data=owners.get(session),keys=Object.keys(request??{});
 if(!data||request?.sessionToken!==session.sessionToken||keys.length!==2||!keys.includes('nightlyEdits')||
  !Array.isArray(request.nightlyEdits))fail('Nightly에서 검증된 수치 및 이동 후 공격(P) 변경만 저장할 수 있습니다.');
 return data;
}
export async function exportNightlyMainEditor(session,request,{signal}={}){
 const {bounded,view}=requireRequest(session,request);
 const written=await bounded.save(request.nightlyEdits,{signal}),size=written.outputBlob.size,sha256=written.targetSha256;
 const name=bounded.stem+'-custom-'+sha256.slice(0,8);
 const cueText=soloTargetStem(view.baseTargetSha256)?['FILE "'+name+'.bin" BINARY',...SOLO_CUE_TRACKS,''].join('\r\n'):['FILE "'+name+'.bin" BINARY','  TRACK 01 MODE1/2352','    INDEX 01 00:00:00','  TRACK 02 MODE2/2352','    INDEX 00 17:03:64','    INDEX 01 17:06:64','  TRACK 03 AUDIO','    INDEX 00 56:59:20','    INDEX 01 57:01:20','  TRACK 04 MODE1/2352','    INDEX 01 57:21:20',''].join('\r\n');
 return {outputBlob:written.outputBlob,size,sha256,bytesChanged:written.bytesChanged??0,cueText,
  receipt:{schema:'srwf.editor-output-receipt.v1',gameId:'srwf-final',baseTargetSha256:view.baseTargetSha256,sha256,size},safetyWarnings:[]};
}
export async function preflightNightlyMainEditor(session,request,{signal}={}){
 await exportNightlyMainEditor(session,request,{signal});
 return {schema:'srwf.editor-storage-budget.v1',canExport:true,rows:[],safetyWarnings:[]};
}
export function previewNightlyMainRecord(session,kind,id,options){
 const data=owners.get(session);
 if(!data)fail('검증된 Nightly 편집 세션을 찾을 수 없습니다.');
 return data.bounded.preview(kind,id,options);
}
export function nightlyMainBase(session){return owners.get(session)?.base;}
