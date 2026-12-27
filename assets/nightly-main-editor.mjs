import {WITH_F_CREDITS_SIZE} from './nightly-ending-layout.mjs?v=20261113-alicecopies1&h=a80d5868';
import {splitEnding,attachEnding,withCreditsHash,endingFromTrack} from './nightly-credits.mjs?v=20261113-alicecopies1&h=7b2e144b';
import {LINKED_SRW4_HASH,SOLO_SRW4_HASH,nightlySrw4Installed} from './nightly-srw4-profile.mjs?v=20261113-alicecopies1&h=798deb2b';
import {clearNightlySrw4Source,connectNightlySrw4Source,prepareNightlySoloSrw4,writeNightlySrw4Image} from './nightly-srw4-editor.mjs?v=20261113-alicecopies1&h=1a891e7d';
import {SOLO} from './nightly-solo-build.mjs?v=20261113-alicecopies1&h=5e0bf8d6';
import {SOLO_CUE_TRACKS,soloTargetStem} from './nightly-solo-cue.mjs?v=20261113-alicecopies1&h=73bf9804';
import {nightlyBuildStem} from './nightly-linked-trust.mjs?v=20261113-alicecopies1&h=da48faae';
import {isBlockIdentity,localImageId,pinnedFileHash} from './editor-provenance.mjs?v=20261113-alicecopies1&h=8afbe811';
import {NIGHTLY} from './nightly-build.mjs?v=20261113-alicecopies1&h=762fbabe';
import {fieldSpecs,hashNightlyBlob,isReadFailure,proveNightlyBase,writeNightlyPreset} from './nightly-migration.mjs?v=20261113-alicecopies1&h=df4a28fa';
import {openNightlyEditor} from './nightly-reedit.mjs?v=20261113-alicecopies1&h=d98e1c66';
import {attachSrw4EditorSource,clearSrw4EditorSource,exportEditedImage,exportLinkedDraft,locateIsoFiles,preflightEditedImage,prepareSrw4EditorSource,previewEditorRecord,readCdUserExtent,tsrStreamEnd,verifyNightlySrw4EditorSource} from './editor-core.mjs?v=20261113-alicecopies1&h=7c93f4f5';
import {writtenImageId} from './output-crc.mjs?v=20261113-alicecopies1&h=4682206e';
import {sha256Hex} from './sha256.mjs?v=20261113-alicecopies1&h=0962fecf';
import {isShippedUnit} from './nightly-linked-tsr.mjs?v=20261113-alicecopies1&h=758b7591';
import {aroundShippedBoot,matchRosterGrant} from './nightly-linked-settings.mjs?v=20261113-alicecopies1&h=a79436ec';
import {makeSrw4StartRosterConfig} from './editor-srw4-start-roster.mjs?v=20261113-alicecopies1&h=6bb4f8f8';
import {NIGHTLY_EDITOR_TARGETS,inspectNightlyEditorImage,nightlyEditorTargetFor} from './nightly-editor-trust.mjs?v=20261113-alicecopies1&h=9a93914f';

const sha=NIGHTLY.target.sha256;
// Older builds and images the current build cannot vouch for: numbers only.
const owners=new WeakMap();
// The current builds: the stable editor core, with this module only adding
// what a v0.4 disc needs around it (CUE layout, F-linked base, receipt).
const fullOwners=new WeakMap();
const hashedBases=new WeakMap();
// What this module has just written and hashed, by the exact Blob it returned.
const writtenHashes=new WeakMap();
// TSR.BIN of the published discs. Nearly every edit changes it, so one short look
// tells which way a picked file is read once and not twice. A wrong guess costs
// time, never trust.
export const PUBLISHED_TSR=new Set(['fbdeb5ece6878aa9ee8f7ae74f3235b2ffe3755390d9a348eae33a6d20f7288b','1c46580270b81083aa30d6848376e326631ca21c253a126ba48eb4b6bd26ec3c',
 '744c625fe3be27c4cc14de6a498649936cc2a7b060506c2289442133496757c5','942b07b5d094adc9394c3f21e1cd230abb908b828903073ca388077205ce53fc']);
async function looksEdited(blob,signal){
 try{
  const {tsr}=await locateIsoFiles(blob,signal,['TSR.BIN']);
  return !PUBLISHED_TSR.has(sha256Hex(await readCdUserExtent(blob,tsr.extentLba,tsr.byteLength,{signal})));
 }catch{signal?.throwIfAborted();return false;}
}
const isHashedBase=(blob,sha256)=>typeof sha256==='string'&&hashedBases.get(blob)===sha256;
const LINKED_CUE_LINES=Object.freeze(['  TRACK 01 MODE1/2352','    INDEX 01 00:00:00','  TRACK 02 MODE2/2352','    INDEX 00 17:03:64','    INDEX 01 17:06:64','  TRACK 03 AUDIO','    INDEX 00 56:59:20','    INDEX 01 57:01:20','  TRACK 04 MODE1/2352','    INDEX 01 57:21:20']);
function fail(message,code='NIGHTLY_EDITOR_FAILED',cause){throw Object.assign(Error(message,cause?{cause}:{}),{code});}
export function acceptsNightlyMainEditor(blob,descriptor){
 return descriptor?.gameId==='srwf-final'&&blob instanceof Blob&&(blob.size===WITH_F_CREDITS_SIZE||nightlyEditorTargetFor(blob)!==null);
}
export function isNightlyMainSession(session){return owners.has(session)||fullOwners.has(session);}
export function isFullNightlySession(session){return fullOwners.has(session);}
// A personal image proves its own base through the generated profile, so it
// needs neither its unedited twin nor a receipt from this browser.
async function inspectFullNightly(src,file,options){
 const opened=await inspectNightlyEditorImage(src,{sha256:file.sha256,file,...options});
 const {baseTargetSha256:baseSha,targetHash:sha256}=opened.view;
 // `targetHashKind` says that the image was proven block by block and that its name is not the SHA-256 of the file.
 const view={...opened.view,provenanceMode:'nightly-linked',nightlyFull:true,baseReleaseId:NIGHTLY.id,
  acceptedReleaseMatch:sha256===baseSha,targetHash:sha256,...(isBlockIdentity(sha256)?{targetHashKind:'blocks'}:{})};
 fullOwners.set(opened.session,{view});
 if(sha256===baseSha&&src.size===NIGHTLY.target.size)hashedBases.set(src,sha256);
 return {session:opened.session,view};
}
// The unedited image of an earlier build only has the numbers view.
const CURRENT=new Set([...Object.keys(NIGHTLY_EDITOR_TARGETS),SOLO_SRW4_HASH]);
const BROKEN_DISC=/^EDITOR_(?:GAME_MISMATCH|IMAGE_|ISO_|SECTOR_)/;
const isEarlierBuild=sha256=>!CURRENT.has(sha256)&&nightlyBuildStem(sha256)!==null;
// Rebuild the exact canonical representation from the picked disc. The
// ending proof alone never authorizes a base or any of its editable fields.
export function endingSource(session){return fullOwners.get(session)?.source;}
async function inspectWithEnding(src,options){
 const {core,ending,menuOnly}=await splitEnding(src,options);
 const opened=await inspectNightlyMainEditor(core,{gameId:'srwf-final',imageKind:'local',targetSize:core.size,targetSha256:sha},options);
 const full=fullOwners.get(opened.session);
 if(!full?.view.linkedDisc)fail('F 엔딩 영상과 연동판 정보가 일치하지 않습니다.','EDITOR_IMAGE_F_CREDITS_INVALID');
 const published=withCreditsHash(opened.view.targetHash,menuOnly);
 const targetHash=published??writtenHashes.get(src)??localImageId();
 full.ending=ending;
 full.source={blob:src,descriptor:{...opened.session.descriptor,targetSize:src.size,targetSha256:targetHash}};
 const view={...opened.view,targetHash,acceptedReleaseMatch:Boolean(published),hasFCredits:true,menuOnlyCredits:menuOnly};
 if(!published)view.targetHashKind='blocks';
 return {session:opened.session,view};
}
export async function inspectNightlyMainEditor(src,descriptor,{signal,onProgress,readInSlices}={}){
 if(src.size===WITH_F_CREDITS_SIZE)return inspectWithEnding(src,{signal,onProgress,readInSlices});
 // The local patch worker has just verified this exact output against its
 // manifest; every file the person picked is hashed in full here.
 const justBuilt=descriptor.imageKind==null?descriptor.verifiedPatchTargetSha256:descriptor.builtTargetSha256;
 const file={blob:src,sha256:writtenHashes.get(src)??(justBuilt===descriptor.targetSha256
  &&descriptor.targetSha256===nightlyEditorTargetFor(src,descriptor.targetSha256)&&descriptor.targetSize===src.size
  ?descriptor.targetSha256:null)};
 let refusal=null;
 const full=async()=>{
  try{const opened=await inspectFullNightly(src,file,{signal,onProgress,readInSlices});return isEarlierBuild(opened.view.targetHash)?null:opened;}
  catch(error){
   signal?.throwIfAborted();
   if(isReadFailure(error)||!String(error?.code).startsWith('EDITOR_'))throw error;
   refusal=error;return null;
  }
 };
 // A published BIN of the current builds is known by its blocks. A file that is none of them is an edited one or an
 // earlier build, and neither needs its whole hash to be tried as an edited one.
 const published=file.sha256===null?await pinnedFileHash(src,{signal,onProgress}):null;
 if(published)file.sha256=published;
 const edited=file.sha256===null&&(published===false||await looksEdited(src,signal))?await full():null;
 if(edited)return edited;
 // A file that was refused as an edited one is hashed only once an earlier build claims it.
 const hashed=async()=>file.sha256??=await hashNightlyBlob(src,signal,{onProgress,readInSlices});
 if(!refusal&&!isEarlierBuild(await hashed())){const opened=await full();if(opened)return opened;}
 try{return await inspectScalarNightly(src,descriptor,hashed,{signal,onProgress});}
 catch(error){
  signal?.throwIfAborted();
  // No build claims the image. What the first check stumbled over says more
  // only where it is the disc itself; the rest would read like a failed save.
  throw error?.code==='NIGHTLY_RECONSTRUCTION_MISMATCH'&&BROKEN_DISC.test(refusal?.code)?refusal:error;
 }
}
async function inspectScalarNightly(src,descriptor,hashed,{signal,onProgress}){
 const refused=reason=>{
  signal?.throwIfAborted();
  if(isReadFailure(reason)||reason?.name==='AbortError')throw reason;
  fail('공개된 v0.4 빌드에서 수치만 바꾼 BIN으로 확인되지 않습니다. 다른 도구로 고쳤거나 파일이 손상됐을 수 있습니다.','NIGHTLY_RECONSTRUCTION_MISMATCH',reason);
 };
 // The shipped data in the image and every byte outside it name its build.
 const {base}=await proveNightlyBase(src,{signal,onProgress}).catch(refused);
 const actual=await hashed();
 const bounded=await openNightlyEditor(base,src,{signal,customSha256:actual}).catch(refused);
 const baseSha=bounded.baseSha256;
 const rows={units:[],pilots:[],weapons:[]};
 const names={unit:'units',pilot:'pilots',weapon:'weapons'};
 for(const {kind,id,name,identity,stock,values} of bounded.rows){
  const fields=Object.keys(values);
  if(!names[kind]||fields.some(field=>!Object.hasOwn(fieldSpecs[kind],field)))fail('Nightly 대응표를 읽지 못했습니다.');
  rows[names[kind]].push({recordIndex:id,name,identity,editable:true,...values,nightlyEditableFields:fields,nightlyStock:stock});
 }
 const sessionToken='nightly-linked:'+actual+':'+globalThis.crypto.randomUUID();
 const session={sessionToken,sourceBlob:src,descriptor:{...descriptor,targetSha256:actual,targetSize:src.size,baseTargetSha256:baseSha}};
 const view={
  ...rows,sessionToken,gameId:'srwf-final',targetHash:actual,baseTargetSha256:baseSha,baseImageKind:'korean',
  srw4Installed:nightlySrw4Installed(baseSha),baseReleaseId:NIGHTLY.id,acceptedReleaseMatch:actual===baseSha,provenanceMode:'nightly-linked',
  unitCount:rows.units.length,pilotCount:rows.pilots.length,weaponCount:rows.weapons.length,
  pilotAliases:[],unitAbilityNames:[],pilotAbilityNames:[],partNames:[],
 };
 owners.set(session,{bounded,base,view});
 // Same-worker proof that this exact linked Blob hashed to baseSha here.
 if(src.size===NIGHTLY.target.size&&actual===baseSha)hashedBases.set(base,baseSha);
 return {session,view};
}
// Neither file is loaded before a move is asked for, so without a connection it
// ends here already, for the same reason as at the patch itself.
export async function loadNightlyUpdate(signal){
 try{
  const [code,index]=await Promise.all([import('./nightly-old-upgrade.mjs?v=20261113-alicecopies1&h=1106b871'),import('./nightly-upgrades.mjs?v=20261113-alicecopies1&h=1f4877bd')]);
  return {...code,...index};
 }catch(cause){
  signal?.throwIfAborted();
  fail('v0.4 업데이트 파일을 내려받지 못했습니다.','NIGHTLY_UPDATE_UNAVAILABLE',cause);
 }
}
// The newest build of the same kind, made from an image that opened for its
// numbers only. It needs that image and a small patch from this site, and holds
// the shipped numbers: the page puts the edits on it.
export async function upgradeNightlyMainEditor(session,{signal,onProgress}={}){
 const data=owners.get(session);
 if(!data)fail('검증된 이전 v0.4 BIN을 먼저 열어 주세요.','EDITOR_SESSION_MISSING');
 const {NIGHTLY_UPGRADES,fetchUpgradePatch,nightlyKind,upgradeEntry,upgradeNightlyDisc}=await loadNightlyUpdate(signal);
 const baseSha=data.view.baseTargetSha256;
 const entry=upgradeEntry(NIGHTLY_UPGRADES,nightlyKind(Boolean(soloTargetStem(baseSha)),Boolean(nightlySrw4Installed(baseSha))));
 onProgress?.({phase:'upgrade-download',indeterminate:true});
 const patch=await fetchUpgradePatch(entry.patch,{signal});
 onProgress?.({phase:'upgrade-apply',indeterminate:true});
 const outputBlob=await upgradeNightlyDisc(data.base,patch,entry,{signal,onProgress:({processed,total})=>onProgress?.({phase:'upgrade-apply',processed,total})});
 return {outputBlob};
}
// A written disc that has to be a published one: known by the blocks that were written where the opened image is a
// published one, else proven block by block with the browser's own digest. One that does not pass, or cannot be read
// that way, is left to the hash of the whole, which refuses it.
async function provenPublished(outputBlob,sha256,signal){
 try{
  if(await writtenImageId(outputBlob,{signal})===sha256)return {outputBlob,targetSha256:sha256};
  const {pinnedImage,provePinned}=await import('./pinned-proof.mjs?v=20261113-alicecopies1&h=b8a57502'),image=pinnedImage(sha256);
  return image&&await provePinned(outputBlob,image,{signal})?{outputBlob,targetSha256:sha256}:null;
 }catch{signal?.throwIfAborted();return null;}
}
function requireRequest(session,request){
 const data=owners.get(session),keys=Object.keys(request??{});
 if(!data||request?.sessionToken!==session.sessionToken||keys.length!==2||!keys.includes('nightlyEdits')||
  !Array.isArray(request.nightlyEdits))fail('이전 v0.4 빌드에서는 수치 및 이동 후 공격(P) 변경만 저장할 수 있습니다.','EDITOR_REQUEST_INVALID');
 return data;
}
function nightlyCueText(name,baseSha){
 return ['FILE "'+name+'.bin" BINARY',...(soloTargetStem(baseSha)?[...SOLO_CUE_TRACKS]:LINKED_CUE_LINES),''].join('\r\n');
}
// The edits and the stages of the connected cartridge, not hashed yet. The map's
// writer pins the shipped boot page, and the roster comes with ALICE; what this
// disc has set differently is put back behind both. The routine that hands out
// the units is packed into the same file as the edits, so the budget is measured
// again behind it.
async function composeLinkedRoster(session,srw4,request,options){
 const {signal,onProgress,onBudget}=options,unhashed=outputBlob=>({outputBlob,targetSha256:null});let budget=null;
 const draft=await exportLinkedDraft(session,request,{...options,onBudget:value=>{budget=value;onBudget?.(value);}});
 const written=await aroundShippedBoot(draft.outputBlob,outputBlob=>writeNightlySrw4Image({outputBlob},srw4,{signal,onProgress,verifyOutput:unhashed}),{signal});
 const {outputBlob,changedSectors}=await matchRosterGrant(written.outputBlob,{signal});
 // An untouched disc has not measured anything yet.
 budget??=await preflightEditedImage(session,request,options);
 const {tsr}=await locateIsoFiles(outputBlob,signal,['TSR.BIN']),usedBytes=tsrStreamEnd(await readCdUserExtent(outputBlob,tsr.extentLba,tsr.byteLength,{signal}));
 budget={...budget,rows:budget.rows.map(row=>row.id==='tsr-disk'?{...row,usedBytes,remainingBytes:row.limitBytes-usedBytes}:row)};
 onBudget?.(budget);
 return {result:{...draft,outputBlob,srw4Installed:true,bytesChanged:draft.bytesChanged+written.bytesChanged+(written.changedSectors.length+changedSectors.length)*2352},budget};
}
async function exportLinkedRoster(session,{view,srw4},request,options){
 const {signal,onProgress,unhashed}=options,{result}=await composeLinkedRoster(session,srw4,request,options),{outputBlob}=result,{size}=outputBlob;
 if(!unhashed)onProgress?.({phase:'output-hash',indeterminate:true});
 const sha256=unhashed?await writtenImageId(outputBlob,{signal}):await hashNightlyBlob(outputBlob,signal,{onProgress,withCrc:true});
 return {...result,size,sha256,receipt:{schema:'srwf.editor-output-receipt.v1',gameId:'srwf-final',baseTargetSha256:view.baseTargetSha256,sha256,size}};
}
async function exportFullNightly(session,full,request,options){
 const draft=await (full.srw4?exportLinkedRoster(session,full,request,options):exportEditedImage(session,request,options)),baseSha=full.view.baseTargetSha256;
 let result=draft.bytesChanged?await (await import('./nightly-motion-captions.mjs?v=20261113-alicecopies1&h=de0fe505')).markNightlyExport(draft,Boolean(full.view.linkedDisc),options):draft;
 const ending=full.ending??(options.endingDonor?await endingFromTrack(options.endingDonor,options):null);
 if(ending)result=await attachEnding(result,ending,options);
 if(result.outputBlob!==session.sourceBlob)writtenHashes.set(result.outputBlob,result.sha256);
 return {...result,cueText:nightlyCueText((soloTargetStem(baseSha)??NIGHTLY.target.filename.replace(/\.bin$/i,''))+'-custom-'+result.sha256.slice(0,8),baseSha)};
}
export async function exportNightlyMainEditor(session,request,options={}){
 const {signal,onProgress}=options,full=fullOwners.get(session);
 if(options.endingDonor&&(!full?.view.linkedDisc||full.ending||session.sourceBlob.size!==NIGHTLY.target.size))
  fail('F 엔딩 영상을 추가할 수 있는 연동판이 아닙니다.','EDITOR_F_ENDING_SOURCE_INVALID');
 if(full)return exportFullNightly(session,full,request,options);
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
  const expected=soloTargetStem(view.baseTargetSha256)?SOLO_SRW4_HASH:LINKED_SRW4_HASH;
  const clean=srw4.output??await writeNightlySrw4Image({outputBlob:base,targetSha256:view.baseTargetSha256},srw4,{signal,onProgress,
   verifyOutput:outputBlob=>provenPublished(outputBlob,expected,signal)});
  if(clean.targetSha256!==expected)fail('제4차 연결을 저장한 BIN이 검증본과 일치하지 않습니다.');
  signal?.throwIfAborted();
  srw4.output=clean;
  const preset=bounded.preset(request.nightlyEdits);
  const edited=Object.values(preset.entries).some(rows=>rows.length)
   ?await writeNightlyPreset(clean.outputBlob,preset,{signal,unhashed:options.unhashed===true}):null;
  written=edited?{...edited,bytesChanged:clean.bytesChanged+edited.bytesChanged}:clean;
 }else{
  written=await bounded.save(request.nightlyEdits,{signal,unhashed:options.unhashed===true});
 }
 const size=written.outputBlob.size,sha256=written.targetSha256;
 const name=bounded.stem+'-custom-'+sha256.slice(0,8);
 const cueText=nightlyCueText(name,view.baseTargetSha256);
 return {outputBlob:written.outputBlob,size,sha256,bytesChanged:written.bytesChanged??0,cueText,
  receipt:{schema:'srwf.editor-output-receipt.v1',gameId:'srwf-final',baseTargetSha256:view.baseTargetSha256,sha256,size},safetyWarnings:[]};
}
export async function preflightNightlyMainEditor(session,request,options={}){
 const full=fullOwners.get(session);
 if(full&&!full.srw4)return preflightEditedImage(session,request,options);
 if(full){const {result,budget}=await composeLinkedRoster(session,full.srw4,request,options);return {...budget,safetyWarnings:result.safetyWarnings};}
 // Only whether it can be written is asked for.
 await exportNightlyMainEditor(session,request,{...options,unhashed:true});
 return {schema:'srwf.editor-storage-budget.v1',canExport:true,rows:[],safetyWarnings:[]};
}
export function previewNightlyMainRecord(session,kind,id,options){
 if(fullOwners.has(session))return previewEditorRecord(session,kind,id,options);
 const data=owners.get(session);
 if(!data)fail('검증된 Nightly 편집 세션을 찾을 수 없습니다.','EDITOR_SESSION_MISSING');
 return data.bounded.preview(kind,id,options);
}

export function prepareNightlyMainSrw4(blob,options={}){
 return fullOwners.has(options.session)?prepareSrw4EditorSource(blob,options):blob;
}

export async function attachNightlyMainSrw4(session,prepared,{signal,onProgress,linkedPreviewBlob}={}){
 const full=fullOwners.get(session);
 if(full?.view.linkedDisc)return attachLinkedSrw4(session,full,prepared,signal);
 if(full)return attachSrw4EditorSource(session,prepared,{signal,onProgress});
 const data=owners.get(session);
 if(!data)fail('검증된 나이틀리 세션을 먼저 열어 주세요.','EDITOR_SESSION_MISSING');
 const baseHash=data.view.baseTargetSha256;
 if(baseHash!==SOLO.target.sha256&&baseHash!==NIGHTLY.target.sha256&&!nightlySrw4Installed(baseHash))
  fail('제4차 ROM을 연결하려면 최신 v0.4 나이틀리 BIN을 열어 주세요.');
 const solo=Boolean(soloTargetStem(baseHash));
 const base={outputBlob:data.base,targetSha256:data.view.baseTargetSha256};
 const linkedPreview=solo&&linkedPreviewBlob instanceof Blob&&linkedPreviewBlob.size===NIGHTLY.target.size
  ?linkedPreviewBlob:undefined;
 const connection=await connectNightlySrw4Source(base,prepared,{signal,onProgress,solo,linkedPreviewBlob:linkedPreview,verifyBuiltBase:isHashedBase});
 signal?.throwIfAborted();
 clearNightlySrw4Source(data.srw4);
 data.srw4=connection;
 return connection.catalog;
}
// The linked disc already holds the units. Connecting the cartridge adds the
// stages that hand them out, on top of whatever else the disc has edited.
async function attachLinkedSrw4(session,full,handle,signal){
 const catalog=await verifyNightlySrw4EditorSource(session.sourceBlob,handle,{signal});
 signal?.throwIfAborted();
 if(full.view.srw4Installed)return {...catalog,installed:true};
 // The units it ships with, whatever was added.
 full.srw4={roster:makeSrw4StartRosterConfig(full.view.units.filter(row=>!row.construction||isShippedUnit(row)),{gameId:'srwf-final',aliceEnabled:true})};
 return catalog;
}
export function clearNightlyMainSrw4(session){
 const full=fullOwners.get(session);
 if(full?.view.linkedDisc){full.srw4=null;return;}
 if(full){clearSrw4EditorSource(session);return;}
 const data=owners.get(session);
 if(data){clearNightlySrw4Source(data.srw4);data.srw4=null;}
}
