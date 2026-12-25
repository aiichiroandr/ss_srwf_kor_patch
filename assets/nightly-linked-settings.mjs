// Settings of the F-linked v0.4 disc outside its data tables. It ships with all
// of them on. Each is a value the disc already has: nothing is added or moved, and
// switching it back gives the shipped bytes again.
//
//   critical    the start-up word of the battle settings, in the resident block
//   collection  one opcode of the main program, the same edit as on v0.3
//   crew        the four unit numbers the resident crew routine compares with and,
//               on the disc with the Fourth roster, the places that hand ALICE out:
//               the new game, F's two first victories and the intermission
//
// ALICE's own record is in nightly-linked-tsr.mjs, the pose of the Ex-S beam in
// nightly-linked-points.mjs. Every value has to agree with the others that say the
// same, and the code around it with the shipped disc.
import {decompressTsr,locateIsoFiles,readCdUserExtent,rewriteCdUserExtent} from './editor-core.mjs?v=20261113-alicecopies1&h=cc2c1f32';
import {collectionImage} from './editor-collection-unlock.mjs?v=20261113-alicecopies1&h=ff33628e';
import {matchesByteWindow} from './editor-byte-window.mjs?v=20261113-alicecopies1&h=3b553e75';
import {buildAliceFFirstClearProgram} from './editor-alice-f-first-clear.mjs?v=20261113-alicecopies1&h=2da535be';
import {applySrw4StartRosterBody,isLinkedSrw4RosterBody,normalizeSrw4StartRosterBody} from './editor-srw4-start-roster.mjs?v=20261113-alicecopies1&h=6bb4f8f8';
import {readScenarioArchive} from './editor-scenario-archive.mjs?v=20261113-alicecopies1&h=fec9e081';
import {residentCrewUnits,setResidentCrewUnits} from './nightly-alice-native.mjs?v=20261113-alicecopies1&h=a222f889';
import {readResidentBlock,residentCritical,setResidentCritical,writeResidentBlock} from './nightly-resident-block.mjs?v=20261113-alicecopies1&h=96845df5';
import {linkedPointFile,readPointPose} from './nightly-linked-points.mjs?v=20261113-alicecopies1&h=3c474b55';
import {storeScenarioBodies} from './nightly-linked-scenario.mjs?v=20261113-alicecopies1&h=4f679e70';
import {LINKED_SHIPPED_ALICE,readLinkedTsr} from './nightly-linked-tsr.mjs?v=20261113-alicecopies1&h=e26409b8';
import {packIntoSlot} from './nightly-srw4-intermission.mjs?v=20261113-alicecopies1&h=998dbebf';
import {bytesEqual as same,dataView} from './editor-bytes.mjs?v=20261113-alicecopies1&h=5af34060';

const gameId='srwf-final',CREW_UNITS=LINKED_SHIPPED_ALICE.crew.unitIds;
// The routine that hands the Fourth units out in the intermission of an older
// save. Its two ALICE literals lead to nothing when they are zero.
const GRANT=Object.freeze({at:0x2e640,bytes:0x224,cells:0x2e6e0,values:Object.freeze([0x2024b854,0x2024b85c]),
 sha256:'cf403730287abede49856a03f32851ad2f7b13c60dcee76139a14522ecdd46c0'});
const FIRST_CLEAR=Object.freeze([{slot:1,hook:2972},{slot:51,hook:2823}]),OPENING=74;
export const LINKED_SHIPPED_SETTINGS=Object.freeze({critical:true,collection:true,pose:true,alice:LINKED_SHIPPED_ALICE});

function fail(message,cause){throw Object.assign(Error(message,{cause}),{code:'EDITOR_CUSTOM_PROVENANCE'});}
const need=(ok,label)=>{if(!ok)fail(`F 연동판의 ${label} 설정이 확인된 형식과 다릅니다.`);};

// ---- The resident block -----------------------------------------------------
function readBoot(resident){
 need(resident,'상주 프로그램');
 const critical=residentCritical(resident.bytes),units=residentCrewUnits(resident.bytes);
 need(critical!==null,'크리티컬 보정');need(units&&(!units.length||same(units,CREW_UNITS)),'ALICE 동승');
 return {critical,crew:units.length>0};
}
async function writeBoot(blob,{critical,crew},signal){
 const resident=await readResidentBlock(blob,{signal}),now=readBoot(resident);
 if(now.critical===critical&&now.crew===crew)return {outputBlob:blob,changedSectors:[]};
 const bytes=setResidentCrewUnits(setResidentCritical(resident.bytes.slice(),critical),crew?[...CREW_UNITS]:[]);
 return writeResidentBlock(blob,resident,bytes,{signal});
}
// Runs a writer that pins the shipped boot page and resident block, and puts the
// two values back into what it wrote.
export async function aroundShippedBoot(blob,write,{signal}={}){
 const state=readBoot(await readResidentBlock(blob,{signal})),result=await write((await writeBoot(blob,{critical:true,crew:true},signal)).outputBlob);
 return {...result,...await writeBoot(result.outputBlob,state,signal)};
}

// ---- The intermission routine in TSR.BIN ------------------------------------
// null: this disc has no such routine. What is there instead is filler, or fails
// the comparison with the shipped tables.
export function readIntermissionGrant(tables){
 if(!matchesByteWindow(tables,GRANT.at,GRANT.bytes,GRANT.sha256,{offset:GRANT.cells,length:8}))return null;
 const cells=GRANT.values.map((_,i)=>dataView(tables).getUint32(GRANT.cells+i*4));
 need(same(cells,GRANT.values)||cells.every(value=>value===0),'인터미션 ALICE 지급');
 return cells[0]!==0;
}
// In place; nothing to do where the routine is not installed.
export function setIntermissionGrant(tables,enabled){
 if(readIntermissionGrant(tables)!==null)GRANT.values.forEach((value,i)=>dataView(tables).setUint32(GRANT.cells+i*4,enabled?value:0));
 return tables;
}

// ---- The scripts that hand ALICE out ----------------------------------------
function grantBodies(bytes){
 const archive=readScenarioArchive(bytes,gameId),opening=archive.bodies[archive.slots[OPENING]];
 if(!isLinkedSrw4RosterBody(opening))return null;
 const {body,config}=normalizeSrw4StartRosterBody(opening,{gameId});
 if(!config)return null;
 const program=(base,slot,aliceEnabled)=>buildAliceFFirstClearProgram(base,{...config,aliceEnabled,aliceLevel:1},slot);
 const victories=FIRST_CLEAR.map(({slot,hook})=>{
  const {decoded,physicalIndex}=archive.bodies[archive.slots[slot]],base=hook+1+dataView(decoded).getInt16(hook+1);
  need(decoded[hook]===1&&base>hook+3&&base<decoded.length&&same(decoded.subarray(base),program(base,slot,config.aliceEnabled)),'1화 클리어 ALICE 지급');
  return [physicalIndex,enabled=>{const code=program(base,slot,enabled),out=new Uint8Array(base+code.length);out.set(decoded.subarray(0,base));out.set(code,base);return out;}];
 });
 const all=[[opening.physicalIndex,enabled=>applySrw4StartRosterBody(body,{...config,aliceEnabled:enabled},{gameId}).decoded],...victories];
 return {enabled:config.aliceEnabled,bodies:enabled=>new Map(all.map(([index,make])=>[index,make(enabled)]))};
}
// The bodies this setting changed, as shipped: what provenance compares.
export function shippedGrantBodies(scenario){const grant=grantBodies(scenario);return grant&&!grant.enabled?grant.bodies(true):new Map();}
export async function writeRosterGrant(scenario,enabled,options){
 const grant=grantBodies(scenario);
 return !grant||grant.enabled===enabled?{bytes:scenario,rows:[]}:storeScenarioBodies(scenario,grant.bodies(enabled),options);
}

// ---- All of them ------------------------------------------------------------
const FOREIGN=new Set(['EDITOR_BATTLE_COMPONENT_INVALID','EDITOR_COLLECTION_UNSUPPORTED','EDITOR_SRW4_START_ROSTER_INVALID','EDITOR_ALICE_F_FIRST_CLEAR_INVALID']);
// `alice` and `tables`: what readLinkedTsr found; `scenario`: SCEDATA.BIN.
export async function readLinkedSettings(blob,{alice,tables,scenario},signal){
 try{
  const [resident,{enabled:collection},points]=await Promise.all([readResidentBlock(blob,{signal}),collectionImage(blob,gameId,{signal}),linkedPointFile(blob,signal)]);
  const {critical,crew}=readBoot(resident),intermission=readIntermissionGrant(tables),roster=grantBodies(scenario)?.enabled??null;
  need(crew===alice.crew.enabled,'ALICE 동승');need(intermission===roster&&(roster===null||roster===crew),'제4차 ALICE 편성');
  return Object.freeze({critical,collection,pose:readPointPose(points.bytes),alice:Object.freeze({enabled:alice.enabled,crew:alice.crew}),points:Object.freeze(points)});
 }catch(error){
  // Not a state this editor writes. The caller may still know the image as an older build.
  if(FOREIGN.has(error?.code))fail('이 BIN은 최신 v0.4 연동판을 편집한 파일로 확인되지 않습니다.',error);
  throw error;
 }
}
// The values outside the tables and the scenario.
export async function writeLinkedSettings(blob,{critical,collection,alice},{signal}={}){
 const boot=await writeBoot(blob,{critical,crew:alice.crew.enabled},signal),exec=await collectionImage(boot.outputBlob,gameId,{enabled:collection,signal});
 return {outputBlob:exec.outputBlob,changedSectors:[...boot.changedSectors,...exec.changedSectors]};
}
export const shippedSettingsImage=(blob,options)=>writeLinkedSettings(blob,LINKED_SHIPPED_SETTINGS,options);
// Connecting the Fourth cartridge writes its stages with ALICE in them. On a disc
// whose crew is off she is taken out of them again.
export async function matchRosterGrant(blob,{signal}={}){
 const files=await locateIsoFiles(blob,signal,['TSR.BIN','SCEDATA.BIN']),read=file=>readCdUserExtent(blob,file.extentLba,file.byteLength,{signal});
 const [packed,scenario]=await Promise.all([files.tsr,files.scedata].map(read)),tables=decompressTsr(packed),{enabled}=readLinkedTsr(tables).alice.crew;
 const {bytes}=await writeRosterGrant(scenario,enabled,{signal});
 if(bytes===scenario)return {outputBlob:blob,changedSectors:[]};
 const tsr=await rewriteCdUserExtent(blob,files.tsr,await packIntoSlot(packed,setIntermissionGrant(tables,enabled),signal),{signal});
 const scripts=await rewriteCdUserExtent(tsr.outputBlob,files.scedata,bytes,{signal});
 return {outputBlob:scripts.outputBlob,changedSectors:[...tsr.changedSectors,...scripts.changedSectors]};
}
