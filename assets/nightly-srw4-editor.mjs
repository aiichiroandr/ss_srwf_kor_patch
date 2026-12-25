// Only the authenticated Nightly worker passes a sealed clean/numeric image to
// this adapter. The regular editor still owns the unit, weapon and art writes.
import {createEditorInspector,attachSrw4EditorSource,clearSrw4EditorSource,exportEditedImage,preflightSrw4HandPoints,prepareSrw4EditorSource,verifyNightlySrw4EditorSource} from './editor-core.mjs?v=20261113-alicecopies1&h=f7b379e5';
import {planSrw4UnusedImport} from './editor-srw4-unused.mjs?v=20261113-alicecopies1&h=c07319b9';
import {EDITOR_FIELD_BOUNDS} from './editor-fields.mjs?v=20261113-alicecopies1&h=002b3fb5';
import {unitWeaponFields} from './editor-loadout.mjs?v=20261113-alicecopies1&h=c6f7809f';
import {makeSrw4StartRosterConfig} from './editor-srw4-start-roster.mjs?v=20261113-alicecopies1&h=6bb4f8f8';
import {changeSrw4StartImage} from './editor-srw4-start-image.mjs?v=20261113-alicecopies1&h=1de94fcf';
import {changeNightlyFFirstClearImage} from './nightly-srw4-f-roster.mjs?v=20261113-alicecopies1&h=ce83b74d';
import {readNightlyCarryoverCatalog} from './nightly-carryover-catalog.mjs?v=20261113-alicecopies1&h=98a2e80b';
import {installNightlySrw4IntermissionGrant} from './nightly-srw4-intermission.mjs?v=20261113-alicecopies1&h=0a4e9e98';
import {nightlySrw4Installed} from './nightly-srw4-profile.mjs?v=20261113-alicecopies1&h=1f4ff5b8';
import {installLinkedSrw4Map} from './nightly-srw4-render.mjs?v=20261113-alicecopies1&h=5c694882';
import {hashNightlyBlob} from './nightly-linked-trust.mjs?v=20261113-alicecopies1&h=b437015c';

const gameId='srwf-final',releaseId='nightly-srw4-solo';
const fail=message=>{throw Object.assign(Error(message),{code:'SRW4_SOURCE_INVALID'});};
const fields=(kind,row)=>Object.fromEntries(Object.keys(EDITOR_FIELD_BOUNDS[kind])
 .filter(key=>key!=='voiceType'&&row[key]!==undefined).map(key=>[key,row[key]]));
const records=(kind,rows)=>rows.map(row=>({recordIndex:row.recordIndex,fields:fields(kind,row)}));
async function inspectSolo({outputBlob,targetSha256},{signal}){
 const inspector=createEditorInspector({
  targets:{[targetSha256]:{gameId,size:outputBlob.size,releaseId,kind:'private-candidate'}},
  profiles:[],latestGroups:{[gameId]:releaseId},
 });
 return inspector.inspectPatchedImage(outputBlob,{gameId,targetSize:outputBlob.size,targetSha256,
  verifiedPatchTargetSha256:targetSha256,imageKind:'local'},{signal});
}
function planImport(view,session){
 const units=structuredClone(view.units),weapons=structuredClone(view.weapons);
 const slots=new Set(view.unitRestorationSlots);
 for(const row of units){
  Object.assign(row,unitWeaponFields(row.weaponList));
  row.original={...row};row.restorationEligible=slots.has(row.recordIndex);row.weaponAdditions=[];
 }
 for(const row of weapons)row.original={...row};
 const plan=planSrw4UnusedImport(units,weapons,gameId);
 if(plan.added.length!==7)fail('완결편 단독판의 제4차 기체 7형태를 모두 준비하지 못했습니다.');
 const added=plan.units.filter(row=>row.pendingConstruction),clones=plan.weapons.filter(row=>row.pendingWeaponClone);
 const unitRestorations=added.map(row=>({recordIndex:row.recordIndex,preset:row.pendingConstruction,loadoutVersion:row.construction.loadoutVersion}));
 const request={
  sessionToken:session.sessionToken,srw4Native:true,
  unitRestorations,
  unitEdits:records('unit',plan.units),
  pilotEdits:records('pilot',view.pilots).map((edit,i)=>({...edit,specialAbilities:view.pilots[i].specialAbilities.map(({id,level})=>({id,level}))})),
  weaponEdits:records('weapon',plan.weapons),
  weaponClones:clones.map(row=>({recordIndex:row.recordIndex,sourceRecordIndex:row.weaponClone.sourceRecordIndex})),
  weaponNameEdits:clones.map(row=>({recordIndex:row.recordIndex,text:row.name})),
  unitWeaponAdditions:plan.units.filter(row=>row.weaponAdditions?.length)
   .map(row=>({recordIndex:row.recordIndex,weapons:row.weaponAdditions})),
  exsBeamPose:true,
 };
 return {request,roster:makeSrw4StartRosterConfig(plan.units,{gameId})};
}
export async function prepareLinkedSrw4Roster(blob,{signal,expectSha256,verifyBuiltBase}={}){
 const installed=await readNightlyCarryoverCatalog(blob,{signal,expectSha256,verifyBuiltBase});
 signal?.throwIfAborted();
 return makeSrw4StartRosterConfig(installed.units,{gameId,aliceEnabled:installed.srw4Installed.aliceEnabled});
}
export async function connectNightlySrw4Source(base,sourceBlob,{signal,onProgress,solo,linkedPreviewBlob,verifyBuiltBase}={}){
 const handle=await prepareSrw4EditorSource(sourceBlob,{signal,onProgress});
 if(nightlySrw4Installed(base.targetSha256)){
  const catalog=await verifyNightlySrw4EditorSource(base.outputBlob,handle,{signal});
  return {catalog:{...catalog,installed:true}};
 }
 if(!solo){
  // One failure stops the other branch at once instead of letting a full
  // read run on. The base was hashed when the session opened (same worker),
  // so the roster does not hash it again.
  const controller=new AbortController();
  const relay=()=>controller.abort(signal.reason);
  if(signal?.aborted)controller.abort(signal.reason);
  else signal?.addEventListener('abort',relay,{once:true});
  const stopOnFailure=promise=>promise.catch(error=>{controller.abort(error);throw error;});
  try{
   const [catalog,roster]=await Promise.all([
    stopOnFailure(verifyNightlySrw4EditorSource(base.outputBlob,handle,{signal:controller.signal})),
    stopOnFailure(prepareLinkedSrw4Roster(base.outputBlob,{signal:controller.signal,expectSha256:base.targetSha256,verifyBuiltBase})),
   ]);
   return {catalog,roster};
  }finally{signal?.removeEventListener('abort',relay);}
 }
 if(linkedPreviewBlob){
  onProgress?.({phase:'srw4-target-check',indeterminate:true});
  const catalog=await verifyNightlySrw4EditorSource(linkedPreviewBlob,handle,{signal});
  // The linked image already has these shapes. Keep the verified cartridge
  // handle so a later solo export can still prepare its own insertion.
  return {catalog:{...catalog,alreadyInstalled:false,addedUnitCount:7,beamApplied:true},pendingSolo:handle};
 }
 return prepareNightlySoloSrw4(base,handle,{signal,onProgress});
}
export async function prepareNightlySoloSrw4(base,handle,{signal,onProgress}={}){
 onProgress?.({phase:'srw4-target-check',indeterminate:true});
 const {session,view}=await inspectSolo(base,{signal});
 const {request,roster}=planImport(view,session);
 await preflightSrw4HandPoints(session,request.unitRestorations,{signal});
 const catalog=await attachSrw4EditorSource(session,handle,{signal,nightlySolo:true});
 return {catalog:{...catalog,nightly:true,addedUnitCount:7,beamApplied:true,aliceHint:'ALICE 동승 OFF'},session,request,roster};
}
export async function writeNightlySrw4Image(base,connection,{signal,onProgress,verifyOutput}={}){
 if(!connection?.roster)return base;
 const {session,request,roster}=connection;
 if(session&&base.outputBlob!==session.sourceBlob)fail('연결할 때 확인한 완결편 BIN이 달라졌습니다.');
 const written=session?await exportEditedImage(session,request,{signal,onProgress,unhashed:true}):base;
 onProgress?.({phase:'srw4-roster',indeterminate:true});
 const writtenRoster=await changeSrw4StartImage(written.outputBlob,{gameId,config:roster,signal});
 const writtenF=session?null:await changeNightlyFFirstClearImage(writtenRoster.outputBlob,roster,{signal});
 const intermission=writtenF?await installNightlySrw4IntermissionGrant(writtenF.outputBlob,{signal}):null;
 const colored=intermission?await installLinkedSrw4Map(intermission.outputBlob,{signal}):null;
 const outputBlob=colored?.outputBlob??writtenRoster.outputBlob;
 if(outputBlob.size!==base.outputBlob.size||!writtenRoster.changedSectors.length)
  fail('제4차 초기 편성을 새 BIN에 저장하지 못했습니다.');
 const rosterSectors=new Set([...writtenRoster.changedSectors,...(writtenF?.changedSectors??[]),...(intermission?.changedSectors??[]),...(colored?.changedSectors??[])]);
 if(verifyOutput)onProgress?.({phase:'srw4-output',indeterminate:true});
 const verified=verifyOutput?await verifyOutput(outputBlob,rosterSectors):null;
 if(!verified)onProgress?.({phase:'output-hash',indeterminate:true});
 return {
  outputBlob:verified?.outputBlob??outputBlob,
  // A caller that names the image itself gets no hash of the whole from here.
  targetSha256:verified?verified.targetSha256:await hashNightlyBlob(outputBlob,signal,{withCrc:true}),
  bytesChanged:(written.bytesChanged??0)+rosterSectors.size*2352,
 };
}
export function clearNightlySrw4Source(connection){
 if(connection?.session)clearSrw4EditorSource(connection.session);
}
