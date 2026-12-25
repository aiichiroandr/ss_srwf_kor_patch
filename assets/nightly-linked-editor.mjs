// Saving an edited F-linked v0.4 disc. The tables are edited in the same logical
// form as the standalone disc's, by the same routines, and nightly-linked-tsr.mjs
// stores them. One edit has to reach every copy the game reads: TSR.BIN, the two
// tables of ZZFSTAT.BIN, the hand points of BTSR.BIN when a unit was added, and
// the Final half of the scenario and map archives. What the disc ships switched on
// (nightly-linked-settings.mjs) can be switched off and on again.
import {buildEditorRows,dataRecordOffsets,locateIsoFiles,readCdUserExtent,rewriteCdUserExtent,splitRootSegments,updatePilotRecords,updateUnitRecords,updateWeaponRecords} from './editor-core.mjs?v=20261113-alicecopies1&h=ec4667f1';
import {ownData,readDenseList} from './editor-own.mjs?v=20261113-alicecopies1&h=0fe18d3d';
import {aliceCrewConfig} from './editor-alice-crew-data.mjs?v=20261113-alicecopies1&h=2e432af7';
import {setDebugEntry} from './editor-debug-entry.mjs?v=20261113-alicecopies1&h=ddbe58f0';
import {updateUpgradeCosts} from './editor-costs.mjs?v=20261113-alicecopies1&h=77dd3ab4';
import {updateRewardRecords} from './editor-rewards.mjs?v=20261113-alicecopies1&h=2d9efdf8';
import {updateTerrainRecords} from './editor-terrain.mjs?v=20261113-alicecopies1&h=debf0f56';
import {applyWeaponCloneRecords,requireWeaponCloneScreenFields} from './editor-weapon-clone.mjs?v=20261113-alicecopies1&h=8e0907eb';
import {requireSingleByteFontPreserved} from './editor-battle-scene-labels.mjs?v=20261113-alicecopies1&h=9e243d2b';
import {snapshotPilotObjectiveContext} from './editor-scenario-pilot-context.mjs?v=20261113-alicecopies1&h=32a3b066';
import {EVENT_PHASE_FIELDS} from './editor-scenario-event-phase.mjs?v=20261113-alicecopies1&h=02db7163';
import {CRITERIA_FIELDS} from './editor-scenario-criteria.mjs?v=20261113-alicecopies1&h=689bb12b';
import {repackScenarioDeployments} from './editor-deployments.mjs?v=20261113-alicecopies1&h=b11943da';
import {repackMapTiles} from './editor-map-archive.mjs?v=20261113-alicecopies1&h=257498e4';
import {inspectScenarioScopes} from './editor-scenario-provenance.mjs?v=20261113-alicecopies1&h=b76168dd';
import {inspectFinalOutputSwitches,requestedFinalOutputSwitch,writeDictionaryOutputSwitch} from './editor-dictionary-options.mjs?v=20261113-alicecopies1&h=e15f94d7';
import {planFinalTitleLogoImage} from './editor-title-logo-image.mjs?v=20261113-alicecopies1&h=c9f99dcf';
import {editorStorageBudget} from './editor-storage-budget.mjs?v=20261113-alicecopies1&h=1cf395ff';
import {repackUnitAdditions} from './editor-unit-storage.mjs?v=20261113-alicecopies1&h=6c87eb5c';
import {repackUnitRestorations} from './editor-unit-restoration.mjs?v=20261113-alicecopies1&h=3f9ff0a4';
import {nightlySrw4IconId} from './editor-srw4-nightly-map.mjs?v=20261113-alicecopies1&h=635f74e8';
import {STAT_FILE_NAME} from './nightly-stat-tables.mjs?v=20261113-alicecopies1&h=3ac35100';
import {inspectLinkedStatFile} from './nightly-stat-window.mjs?v=20261113-alicecopies1&h=dcd27a5e';
import {writePointLists} from './nightly-linked-points.mjs?v=20261113-alicecopies1&h=c9c25ab2';
import {LINKED_FIXED_UNITS,LINKED_SHIPPED_ALICE,isShippedUnit,readLinkedTsr,storeLinkedTsr,withLinkedAlice} from './nightly-linked-tsr.mjs?v=20261113-alicecopies1&h=24b96841';
import {readLinkedSettings,setIntermissionGrant,shippedGrantBodies,writeLinkedSettings,writeRosterGrant} from './nightly-linked-settings.mjs?v=20261113-alicecopies1&h=a61ea44e';
import {linkedMapDigest,linkedScenarioDigest,projectLinkedMaps,projectLinkedScenario,storeLinkedMaps,storeLinkedScenario} from './nightly-linked-scenario.mjs?v=20261113-alicecopies1&h=8600f149';
import {bytesEqual as same} from './editor-bytes.mjs?v=20261113-alicecopies1&h=5af34060';

const gameId='srwf-final',PRESETS=new Set(LINKED_FIXED_UNITS.map(entry=>entry.preset));
const UNSUPPORTED='NIGHTLY_LINKED_UNSUPPORTED';
function fail(message,code=UNSUPPORTED,details){throw Object.assign(Error(message),{code,...(details?{details}:{})});}

function requestList(request,field,maximum=2048){
 if(!Object.hasOwn(request,field))return [];
 const {list}=readDenseList(ownData(request,field),maximum);
 if(!list)fail('편집 요청을 읽지 못했습니다.','EDITOR_REQUEST_INVALID');
 return list;
}
// The switches after the request. One the request leaves out stays as it is.
function requestedSettings(session,request){
 const flag=(field,value)=>{
  if(!Object.hasOwn(request,field))return value;
  const wanted=ownData(request,field);if(typeof wanted!=='boolean')fail('편집 설정은 참 또는 거짓이어야 합니다.','EDITOR_REQUEST_INVALID');
  return wanted;
 };
 const now=session.linkedSettings,enabled=flag('alicePilot',now.alice.enabled),{unitIds,...current}=now.alice.crew;
 const crew=aliceCrewConfig(ownData(request,'aliceCrew')??{...current,enabled:enabled&&current.enabled},{unitIds:LINKED_SHIPPED_ALICE.crew.unitIds});
 if(crew.enabled&&!enabled)fail('ALICE 서브파일럿을 켠 뒤 동승을 설정하세요.','EDITOR_ALICE_INVALID');
 // The Fourth's units are on the disc whatever this says.
 flag('srw4Native',true);
 return {critical:flag('criticalFix',now.critical),collection:flag('collectionUnlock',now.collection),pose:flag('exsBeamPose',now.pose),
  debugEntry:flag('debugEntry',session.debugEntry.enabled),alice:{enabled,crew}};
}
const settingsKey=({critical,collection,pose,alice})=>JSON.stringify([critical,collection,pose,alice.enabled,alice.crew]);
const LISTS={deploymentEdits:[['recordIndex','x','y','rewardSelector'],5000],eventEdits:[['recordIndex','turn',...EVENT_PHASE_FIELDS],4096],
 deadlineEdits:[['recordIndex','deadline',...CRITERIA_FIELDS],200],rosterLevelEdits:[['recordIndex','initialLevel'],4096],
 mapEdits:[['mapIndex','plane','x','y','tileId'],20000],reinforcementEdits:[['recordIndex'],0],dialogueEdits:[['recordIndex'],0]};
function scenarioRequest(request,snapshot){
 for(const field of Object.keys(LISTS))if(Object.hasOwn(request,field)&&ownData(request,field)===undefined)fail('편집 목록을 읽지 못했습니다.','EDITOR_REQUEST_INVALID');
 for(const [field,message] of [['reinforcementEdits','새 증원은 사용할 수 없습니다.'],['dialogueEdits','F 연동판에서는 시나리오 대사를 바꿀 수 없습니다.']])if(requestList(request,field).length)fail(message);
 return Object.fromEntries(Object.entries(LISTS).map(([field,[fields,maximum]])=>[field,snapshot(ownData(request,field),fields,maximum)]));
}

// Added glyphs live in blank cells of the font; a request without them keeps
// those the disc has.
function glyphRequest(session,request,snapshot){
 if(!Object.hasOwn(request,'glyphEntries'))return session.glyphEntries;
 const entries=ownData(request,'glyphEntries');
 if(entries===undefined)fail('추가 글자 목록을 읽지 못했습니다.','EDITOR_REQUEST_INVALID');
 return snapshot(entries,['unicode','code','bitmap','originalSha256','originalBitmap'],64);
}
const listed=entries=>JSON.stringify(entries.map(entry=>Object.entries(entry).sort()));

const unitTable=root=>dataRecordOffsets(root[27].bytes,48),weaponTable=root=>dataRecordOffsets(root[29].bytes,17);
const ammoOf=root=>weaponTable(root).records.map(({recordIndex,start})=>({recordIndex,ammo:root[29].bytes[start+12]}));
// Every weapon name the disc has to carry: those it already has, and the new
// ones. `changed` is false when the request only repeats what is on the disc.
function requestedNames(session,request,rows,weaponClones){
 const names=new Map(session.weaponNames.map(entry=>[entry.recordIndex,entry.text])),byId=new Map(rows.map(row=>[row.recordIndex,row])),seen=new Set();let changed=false;
 for(const edit of requestList(request,'weaponNameEdits',1408)){
  const id=ownData(edit,'recordIndex'),text=ownData(edit,'text'),row=byId.get(id);
  if(!edit||Reflect.ownKeys(edit).length!==2||seen.has(id)||!row?.editable||row.nameStatus!=='decoded'||typeof text!=='string')fail('이 무장 이름은 바꿀 수 없습니다.','EDITOR_WEAPON_NAME_INVALID');
  seen.add(id);
  const fresh=weaponClones.some(entry=>entry.recordIndex===id)&&!names.has(id);
  if(!fresh&&(names.get(id)??row.name)===text)continue;
  names.set(id,text);changed=true;
 }
 if(weaponClones.some(entry=>!names.has(entry.recordIndex)))fail('독립 무기에는 이름이 필요합니다.','EDITOR_WEAPON_CLONE_INVALID');
 return {names:[...names].map(([recordIndex,text])=>({recordIndex,text})),changed};
}
// The edited tables in the logical form, with what has to be stored beside them.
function editTables(session,request,wanted,core){
 let decoded=session.decoded.slice();
 if(wanted.debugEntry!==session.debugEntry.enabled)decoded=setDebugEntry(decoded,gameId,wanted.debugEntry);
 if(wanted.alice.crew.enabled!==session.alice.crew.enabled)setIntermissionGrant(decoded,wanted.alice.crew.enabled);
 let root=splitRootSegments(decoded);
 const rowsOf=clones=>buildEditorRows(root,decoded,gameId,null,clones,{exsBeamPose:true}).weapons;
 const cloned=requestList(request,'weaponClones'),built=requestList(request,'unitRestorations'),added=requestList(request,'unitWeaponAdditions');
 const weaponClones=applyWeaponCloneRecords(root,weaponTable(root),rowsOf(session.weaponClones),cloned,session.weaponClones,gameId);
 const {pilot}=session.readOnly,[unit,weapon]=[session.readOnly.unit,session.readOnly.weapon].map(rows=>new Map(rows));for(const entry of weaponClones)weapon.delete(entry.recordIndex);
 let {unitStorage,unitRestorations}=session;
 if(built.length){
  decoded=repackUnitRestorations(decoded,root,unitTable(root),built,unitStorage,session.baseDecodedLength,gameId,ammoOf(root));root=splitRootSegments(decoded);
  const {offsets}=unitTable(root),fresh=built.map(entry=>{
   const recordIndex=ownData(entry,'recordIndex'),preset=ownData(entry,'preset'),icon=nightlySrw4IconId(preset,gameId),at=offsets[recordIndex];
   if(ownData(entry,'loadoutVersion')!==2||Object.hasOwn(entry,'previousVersion'))fail('F 연동판에는 최신 구성의 추가 기체만 넣을 수 있습니다.');
   // Only the seven kinds the disc has the art of.
   if(icon===null||!PRESETS.has(preset))fail('이 기체는 F 연동판에 그림이 없어 추가할 수 없습니다.');
   root[27].bytes[at]=(root[27].bytes[at]&254)|(icon>>>8);root[27].bytes[at+1]=icon&255;unit.delete(recordIndex);
   return {recordIndex,preset,loadoutVersion:2};
  });
  unitRestorations=[...unitRestorations,...fresh].sort((a,b)=>a.recordIndex-b.recordIndex);
  unitStorage={...unitStorage,expandable:[...new Set([...unitStorage.expandable,...fresh.map(entry=>entry.recordIndex)])]};
 }
 updateUnitRecords(root[27].bytes,ownData(request,'unitEdits'),unit,root[29].bytes);
 updatePilotRecords(root[28].bytes,ownData(request,'pilotEdits'),pilot,gameId);
 updateWeaponRecords(root[29].bytes,ownData(request,'weaponEdits'),weapon,gameId);
 requireWeaponCloneScreenFields(root[29].bytes,weaponTable(root),weaponClones);
 updateUpgradeCosts(root[31],gameId,ownData(request,'upgradeCostEdits'));
 updateRewardRecords(root[32],ownData(request,'rewardEdits'));
 updateTerrainRecords(root[34],gameId,ownData(request,'terrainEdits'));
 const armed=repackUnitAdditions(decoded,root,unitTable(root),ammoOf(root),added,unit,unitStorage,session.baseDecodedLength,gameId);
 if(armed){decoded=armed;root=splitRootSegments(decoded);}
 // As on v0.3, the pose belongs to a beam that only the Ex-S carries.
 const pose=core.setExsBeamPose(root,unitRestorations,weaponClones,wanted.pose);
 const names=requestedNames(session,request,rowsOf(weaponClones),weaponClones);
 return {decoded,root,weaponClones,unitRestorations,unitStorage,weaponNames:names.names,settings:{...wanted,pose},
  newUnits:built.length>0,extended:session.linkedForm.window||Boolean(cloned.length||built.length||armed||names.changed)};
}
// Everything the disc stores after the request, with nothing written yet.
async function planLinkedExport(session,request,core,{signal,onProgress}){
 const wanted=requestedSettings(session,request),form=withLinkedAlice(session.linkedForm,wanted.alice);
 const glyphEntries=glyphRequest(session,request,core.snapshotScenarioEdits);
 const [titleLogo,dictionaryPortraits]=['titleLogo','dictionaryPortraits'].map(key=>requestedFinalOutputSwitch(session,request,key)??session[key].enabled);
 const edits=scenarioRequest(request,core.snapshotScenarioEdits),{scenario,linked,statTables}=session;
 const edited=editTables(session,request,wanted,core),{decoded,root,weaponClones,unitRestorations,settings}=edited;
 const store=weaponNames=>storeLinkedTsr(decoded,{weaponClones,weaponNames,glyphEntries,baseSha256:session.descriptor.baseTargetSha256},form,
  {file:statTables.bytes,base:statTables.base},{extended:edited.extended,storage:edited.unitStorage});
 const {stored,file:stat,room}=store(edited.weaponNames),back=readLinkedTsr(stored);
 // Reading the stored form again must give what was just edited. Some characters
 // have two codes, so names are compared by storing them once more.
 if(!same(back.decoded,decoded)||listed(back.cloneState.entries)!==listed(weaponClones)||listed(back.glyphState.entries)!==listed([...glyphEntries].sort((a,b)=>a.code.localeCompare(b.code)))
  ||!same(store(back.weaponNames).stored,stored)||!same(back.linkedForm.alice,form.alice))fail('편집한 데이터를 다시 읽은 결과가 다릅니다.','EDITOR_OUTPUT_INTERNAL');
 requireSingleByteFontPreserved(session.decoded,decoded,{gameId,baseSha256:session.descriptor.baseTargetSha256});
 core.requireEffectiveDataTopology(session,decoded);
 const tables=scenario.tables,pilots=buildEditorRows(root,decoded,gameId).pilots;
 const tsrChanged=!same(stored,session.storedDecoded);
 if(tsrChanged&&tables.pilotContext&&snapshotPilotObjectiveContext({gameId,scenarioLayout:'latest',unitCount:tables.unitCount,pilotCount:tables.pilotCount,pilots}).sha256!==tables.pilotContext.sha256)
  fail('파일럿 편집이 작전 조건의 파일럿 목록을 바꿨습니다.','EDITOR_OUTPUT_INTERNAL');
 let points=null;
 if(edited.newUnits||settings.pose!==session.linkedSettings.pose){
  const {file,bytes}=session.linkedSettings.points,{bytes:after,...room}=writePointLists(bytes,unitRestorations.filter(entry=>!isShippedUnit(entry)),settings.pose);
  points={file,before:bytes,after,room};
 }

 const {deploymentEdits,mapEdits,eventEdits,deadlineEdits,rosterLevelEdits}=edits;
 const wantsScenario=deploymentEdits.length||eventEdits.length||deadlineEdits.length||rosterLevelEdits.length;
 const [scenarioChange,mapChange]=await Promise.all([
  wantsScenario?repackScenarioDeployments(scenario.scenarioBytes,gameId,scenario.inspected.maps,tables,deploymentEdits,
   {signal,onProgress,scenarioLayout:'latest',eventEdits,deadlineEdits,rosterLevelEdits,glyphMap:session.glyphMap,sourceGlyphMap:session.glyphMap,allowScenarioRebase:false}):null,
  mapEdits.length?repackMapTiles(scenario.mapBytes,scenario.bankBytes,gameId,mapEdits,{signal,onProgress}):null,
 ]);
 const scenarioView=scenarioChange?.changedBodies.length?scenarioChange.bytes:scenario.scenarioBytes;
 const mapView=mapChange?.changedPlanes.length?mapChange.bytes:scenario.mapBytes;
 const body=scenarioView===scenario.scenarioBytes?{bytes:linked.scenario,rows:[]}:await storeLinkedScenario(linked.scenario,scenario.scenarioBytes,scenarioView,{signal,onProgress});
 const granted=await writeRosterGrant(body.bytes,settings.alice.crew.enabled,{signal,onProgress});
 const map=mapView===scenario.mapBytes?linked.map:storeLinkedMaps(linked.map,scenario.mapBytes,mapView);
 return {decoded,root,stored,weaponClones,room,points,pilots,tsrChanged,stat,settings,titleLogo,dictionaryPortraits,scenario:{bytes:granted.bytes,rows:[...body.rows,...granted.rows]},map,scenarioView,mapView,
  changed:Object.freeze({changedBodies:scenarioChange?.changedBodies??[],changedPlanes:mapChange?.changedPlanes??[]})};
}
const slotLabel=slots=>slots.length>3?`${slots[0]+1}~${slots.at(-1)+1}`:slots.map(slot=>slot+1).join('/');
function storageBudget(session,plan){
 const sourcePilots=buildEditorRows(session.root,session.decoded,gameId).pilots;
 const budget=editorStorageBudget({session,logical:plan.decoded,stored:plan.stored,root:plan.root,unitStorage:null,pilots:plan.pilots,sourcePilots,cloneCount:plan.weaponClones.length});
 const line=(id,label,{usedBytes,limitBytes})=>Object.freeze({id,label,usedBytes,limitBytes,remainingBytes:limitBytes-usedBytes,fixed:false});
 const rows=plan.scenario.rows.map(row=>line(`scenario-${row.slots[0]}`,`시나리오 슬롯 ${slotLabel(row.slots)} 압축`,row));
 if(plan.points?.room.usedBytes)rows.unshift(line('battle-handpoints','기체별 무기 부착 좌표',plan.points.room));
 if(plan.room)rows.unshift(line('stat-window','추가 무장·이름·기체 · F·완결편 공용',plan.room));
 return Object.freeze({...budget,rows:Object.freeze([...budget.rows,...rows]),scenarioBodies:plan.scenario.rows.length});
}

export async function preflightLinkedImage(session,request,options,core){
 const plan=await planLinkedExport(session,request,core,options);
 return (await core.writeEditedTsrImage(session,plan.stored,{...options,storageBudget:storageBudget(session,plan),preflightOnly:true})).budget;
}
export async function exportLinkedImage(session,request,options,core){
 const {signal}=options,plan=await planLinkedExport(session,request,core,options),{linked,statTables,scenario,descriptor}=session;
 const title=await planFinalTitleLogoImage(session.sourceBlob,{gameId,signal,nightly:'linked',enabled:plan.titleLogo});
 const writes=[
  [statTables.file,plan.stat,statTables.bytes],
  [scenario.files.scedata,plan.scenario.bytes,linked.scenario],
  [scenario.files.map_map,plan.map,linked.map],
  ...(plan.points?[[plan.points.file,plan.points.after,plan.points.before]]:[]),
  ...(title?[[title.file,title.after,title.before]]:[]),
 ].filter(([,after,before])=>!same(after,before));
 // A disc with the dictionary switch in its first form is brought up to date by any save that keeps it on.
 const switched=plan.dictionaryPortraits!==session.dictionaryPortraits.enabled||plan.dictionaryPortraits&&session.dictionaryPortraits.outdated===true,set=settingsKey(plan.settings)!==settingsKey(session.linkedSettings);
 if(!plan.tsrChanged&&!writes.length&&!switched&&!set)return Object.freeze({outputBlob:session.sourceBlob,size:session.sourceBlob.size,sha256:descriptor.targetSha256,
  bytesChanged:0,receipt:core.customOutputReceipt(descriptor.targetSha256,session)});
 let written=await core.writeEditedTsrImage(session,plan.stored,{...options,storageBudget:storageBudget(session,plan),preflightOnly:!plan.tsrChanged});
 if(!plan.tsrChanged)written={outputBlob:session.sourceBlob,bytesChanged:0};
 for(const [file,bytes] of writes){
  const result=await rewriteCdUserExtent(written.outputBlob,file,bytes,{signal});
  written={...written,outputBlob:result.outputBlob,bytesChanged:written.bytesChanged+result.changedSectors.length*2352};
 }
 if(set){
  const {outputBlob,changedSectors}=await writeLinkedSettings(written.outputBlob,plan.settings,{signal});
  written={...written,outputBlob,bytesChanged:written.bytesChanged+changedSectors.length*2352};
 }
 if(switched)written=await writeDictionaryOutputSwitch(written,{enabled:plan.dictionaryPortraits,gameId,signal,nightly:'linked'},{finish:next=>next});
 await verifyLinkedOutput(session,plan,written.outputBlob,signal,core);
 return core.finishEditedImage(session,{...written,scenario:plan.changed},options);
}
// Reads the written disc back the way the game does, file by file.
async function verifyLinkedOutput(session,plan,blob,signal,core){
 const wrong=name=>fail(`저장한 BIN에서 ${name}을(를) 다시 읽은 결과가 다릅니다. 새 BIN을 만들지 않았습니다.`,'EDITOR_OUTPUT_INTERNAL');
 const files=await locateIsoFiles(blob,signal,['TSR.BIN',STAT_FILE_NAME,'SCEDATA.BIN','MAP_MAP.BIN','MAP_BANK.BIN']);
 const read=file=>readCdUserExtent(blob,file.extentLba,file.byteLength,{signal}),{scenario,linked}=session,shipped=bytes=>linkedScenarioDigest(bytes,shippedGrantBodies(bytes));
 const [tsr,stat,scedata,map,bank]=await Promise.all([files.tsr,files.zzfstat,files.scedata,files.map_map,files.map_bank].map(read));
 const stored=core.decompressTsr(tsr),{decoded,alice}=readLinkedTsr(stored);
 if(!same(stored,plan.stored)||!same(decoded,plan.decoded))wrong('기체·파일럿·무장 데이터');
 if(!same(stat,plan.stat)||!inspectLinkedStatFile(stat,stored,session.statTables.base).synced)wrong('F·완결편 능력치 표');
 if(!same(scedata,plan.scenario.bytes)||shipped(scedata)!==shipped(linked.scenario))wrong('시나리오');
 if(!same(map,plan.map)||linkedMapDigest(map)!==linkedMapDigest(linked.map)||!same(projectLinkedMaps(map),plan.mapView))wrong('지도');
 const settings=await readLinkedSettings(blob,{alice,tables:decoded,scenario:scedata},signal);
 if(settingsKey(settings)!==settingsKey(plan.settings))wrong('설정');
 if(!same(settings.points.bytes,plan.points?.after??session.linkedSettings.points.bytes))wrong('무기 부착 좌표');
 const switches=await inspectFinalOutputSwitches(blob,{gameId,signal,nightly:'linked'});
 if(switches.titleLogo.enabled!==plan.titleLogo)wrong('타이틀 로고');
 if(switches.dictionaryPortraits.enabled!==plan.dictionaryPortraits)wrong('인물사전');
 const view=await projectLinkedScenario(scedata,{signal});
 const roster=scenario.srw4StartRoster&&{...scenario.srw4StartRoster,aliceEnabled:plan.settings.alice.crew.enabled};
 if(JSON.stringify(view.config??null)!==JSON.stringify(roster??null))wrong('제4차 초기 편성');
 const checked=inspectScenarioScopes({gameId,scenarioBytes:view.bytes,mapBytes:plan.mapView,bankBytes:scenario.bankBytes,tables:scenario.tables,
  sectorMode:scenario.inspected.scope.scenario.sectorMode,scenarioLayout:'latest',glyphMap:session.glyphMap});
 if(core.stableScopeJson(checked.scope)!==core.stableScopeJson(scenario.inspected.scope)||bank.length!==files.map_bank.byteLength)wrong('시나리오·지도');
}
