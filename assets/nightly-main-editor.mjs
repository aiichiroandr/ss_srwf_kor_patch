import {LINKED_SRW4_HASH,SOLO_SRW4_HASH,nightlySrw4Installed} from './nightly-srw4-profile.mjs?v=20261113-alicecopies1&srw4=20261207-1&markers=20261211-5&srw4grant=20261209-2';
import {clearNightlySrw4Source,connectNightlySrw4Source,prepareNightlySoloSrw4,writeNightlySrw4Image} from './nightly-srw4-editor.mjs?v=20261113-alicecopies1&srw4=20261207-1&srw4save=20261207-2&markers=20261211-5&srw4grant=20261209-2';
import {SOLO} from './nightly-solo-build.mjs?v=20261113-alicecopies1&solo=20261206-1&solohud=4';
import {SOLO_CUE_TRACKS,soloTargetStem} from './nightly-solo-cue.mjs?v=20261113-alicecopies1&solo=20261206-1&solohud=4&srw4=20261207-1&srw4grant=20261209-2&markers=20261211-5';
import {SHARED_NIGHTLY_REOPEN_HASHES} from './nightly-linked-trust.mjs?v=20261113-alicecopies1&caption=20261130-4&markers=20261211-5&srw4=20261207-1&srw4grant=20261209-2';
import {NIGHTLY} from './nightly-build.mjs?v=20261113-alicecopies1&nightly=20261130-1&caption=20261130-4&markers=20261211-5';
import {fieldSpecs,hashNightlyBlob,writeNightlyPreset} from './nightly-migration.mjs?v=20261113-alicecopies1&nightlyedit=20261130-linked1&caption=20261130-4&solo=20261206-1&mobile28=1&solohud=4&markers=20261211-5&srw4=20261207-1&srw4grant=20261209-2';
import {openNightlyEditor} from './nightly-reedit.mjs?v=20261113-alicecopies1&nightlymain=1&caption=20261130-4&json=1&solo=20261206-1&mobile28=1&preview=20261206-1&solohud=4&markers=20261211-5&srw4=20261207-1&srw4grant=20261209-2';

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
  srw4Installed:nightlySrw4Installed(baseSha),baseReleaseId:NIGHTLY.id,acceptedReleaseMatch:actual===baseSha,provenanceMode:'nightly-linked',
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
export async function exportNightlyMainEditor(session,request,{signal,onProgress}={}){
 const data=requireRequest(session,request);
 const {bounded,view,base}=data;
 let {srw4}=data;
 if(srw4?.pendingSolo){
  const prepared=await prepareNightlySoloSrw4({outputBlob:base,targetSha256:view.baseTargetSha256},srw4.pendingSolo,{signal,onProgress});
  signal?.throwIfAborted();
  data.srw4=srw4=prepared;
 }
 let written;
 if(srw4?.roster){
  const clean=srw4.output??await writeNightlySrw4Image({outputBlob:base,targetSha256:view.baseTargetSha256},srw4,{signal,onProgress});
  const expected=soloTargetStem(view.baseTargetSha256)?SOLO_SRW4_HASH:LINKED_SRW4_HASH;
  if(clean.targetSha256!==expected)fail('제4차 연결을 저장한 BIN이 검증본과 일치하지 않습니다.');
  signal?.throwIfAborted();
  srw4.output=clean;
  const preset=bounded.preset(request.nightlyEdits);
  const edited=Object.values(preset.entries).some(rows=>rows.length)
   ?await writeNightlyPreset(clean.outputBlob,preset,{signal}):null;
  written=edited?{...edited,bytesChanged:clean.bytesChanged+edited.bytesChanged}:clean;
 }else{
  written=await bounded.save(request.nightlyEdits,{signal});
 }
 const size=written.outputBlob.size,sha256=written.targetSha256;
 const name=bounded.stem+'-custom-'+sha256.slice(0,8);
 const cueText=soloTargetStem(view.baseTargetSha256)?['FILE "'+name+'.bin" BINARY',...SOLO_CUE_TRACKS,''].join('\r\n'):['FILE "'+name+'.bin" BINARY','  TRACK 01 MODE1/2352','    INDEX 01 00:00:00','  TRACK 02 MODE2/2352','    INDEX 00 17:03:64','    INDEX 01 17:06:64','  TRACK 03 AUDIO','    INDEX 00 56:59:20','    INDEX 01 57:01:20','  TRACK 04 MODE1/2352','    INDEX 01 57:21:20',''].join('\r\n');
 return {outputBlob:written.outputBlob,size,sha256,bytesChanged:written.bytesChanged??0,cueText,
  receipt:{schema:'srwf.editor-output-receipt.v1',gameId:'srwf-final',baseTargetSha256:view.baseTargetSha256,sha256,size},safetyWarnings:[]};
}
export async function preflightNightlyMainEditor(session,request,options={}){
 await exportNightlyMainEditor(session,request,options);
 return {schema:'srwf.editor-storage-budget.v1',canExport:true,rows:[],safetyWarnings:[]};
}
export function previewNightlyMainRecord(session,kind,id,options){
 const data=owners.get(session);
 if(!data)fail('검증된 Nightly 편집 세션을 찾을 수 없습니다.');
 return data.bounded.preview(kind,id,options);
}
export function nightlyMainBase(session){return owners.get(session)?.base;}

export async function attachNightlyMainSrw4(session,prepared,{signal,onProgress,linkedPreviewBlob}={}){
 const data=owners.get(session);
 if(!data)fail('검증된 나이틀리 세션을 먼저 열어 주세요.');
 const baseHash=data.view.baseTargetSha256;
 if(baseHash!==SOLO.target.sha256&&baseHash!==NIGHTLY.target.sha256&&!nightlySrw4Installed(baseHash))
  fail('제4차 ROM을 연결하려면 최신 v0.4 나이틀리 BIN을 열어 주세요.');
 const solo=Boolean(soloTargetStem(baseHash));
 const base={outputBlob:data.base,targetSha256:data.view.baseTargetSha256};
 const linkedPreview=solo&&linkedPreviewBlob instanceof Blob&&linkedPreviewBlob.size===NIGHTLY.target.size
  ?linkedPreviewBlob:undefined;
 const connection=await connectNightlySrw4Source(base,prepared,{signal,onProgress,solo,linkedPreviewBlob:linkedPreview});
 signal?.throwIfAborted();
 clearNightlySrw4Source(data.srw4);
 data.srw4=connection;
 return connection.catalog;
}
export function clearNightlyMainSrw4(session){
 const data=owners.get(session);
 if(data){clearNightlySrw4Source(data.srw4);data.srw4=null;}
}
