// The last check before a finished image is offered.
//
// Every writer verifies its own part, but whether the whole file opens again is
// decided by the reader, and by the profiles it compares the file with. So the
// worker opens what it has just written the way a later visit does and looks up
// every requested value in it. An image that fails is never handed to the page.
import {carrySession} from './editor-carry.mjs?v=20261113-alicecopies1&h=dfdd8e52';
import {buildSessionRequest} from './editor-session-rows.mjs?v=20261113-alicecopies1&h=5d5c8e16';
import {CRITERIA_FIELDS} from './editor-scenario-criteria.mjs?v=20261113-alicecopies1&h=12cfcbb3';
import {EVENT_PHASE_FIELDS} from './editor-scenario-event-phase.mjs?v=20261113-alicecopies1&h=4203a1da';
import {ALLY_REINFORCEMENT_FIELDS} from './editor-scenario-reinforcement-data.mjs?v=20261113-alicecopies1&h=a81e39dd';
import {REWARD_FIELDS} from './editor-rewards.mjs?v=20261113-alicecopies1&h=2d9efdf8';
import {TERRAIN_FIELDS} from './editor-terrain.mjs?v=20261113-alicecopies1&h=debf0f56';
import {decodeEditorText,encodeEditorText} from './editor-text-codec.mjs?v=20261113-alicecopies1&h=24be7377';

const same=(a,b)=>Object.is(a,b)||a===undefined&&b===null||JSON.stringify(a)===JSON.stringify(b);
const byRecord=rows=>new Map((rows??[]).map(row=>[row.recordIndex,row]));
// Ladder skills are stored in ascending rank, whatever order they were given in.
const inOrder=list=>[...list].sort((a,b)=>a.id-b.id||a.level-b.level);

// What is on the screen of these tables; the request names only the rows that changed.
const SHOWN=Object.freeze({upgrade:['cost'],terrain:TERRAIN_FIELDS,reward:REWARD_FIELDS,deployment:['x','y','rewardSelector','unitId','pilotId','level','groupSelector'],
 event:['turn',...EVENT_PHASE_FIELDS],objective:['deadline',...CRITERIA_FIELDS],roster:['initialLevel','unitId','pilotId'],reinforcement:ALLY_REINFORCEMENT_FIELDS,dialogue:['text','speakerId']});
const flat=edits=>edits?.map(({recordIndex,fields})=>({recordIndex,...fields}));

// The first requested value that `view`, the reopened image, does not show, as
// {kind,recordIndex,field}, or null when it shows them all. `before` is the
// opened image the edits were made on: whatever the request does not name has to
// be as it was there, and is reported with `reason:'unasked'` when it is not.
export function findUnsavedEdit(request,view,before=null){
 const session=carrySession(view),{units,weapons}=session,again=buildSessionRequest({...session,upgradeCosts:session.upgradeCosts});
 const miss=(kind,recordIndex,field)=>Object.freeze({kind,...(recordIndex===undefined?{}:{recordIndex}),field});
 const unasked=(...at)=>Object.freeze({...miss(...at),reason:'unasked'});
 // The tables: a request names every row, changed or not. A list of a protagonist
 // has no numbers of its own; what stands there are the bytes of the list.
 const listOnly=new Set(session.pilots.filter(row=>row.statsValid===false).map(row=>row.recordIndex)),added=byRecord(request.unitWeaponAdditions);
 for(const [kind,key] of [['unit','unitEdits'],['pilot','pilotEdits'],['weapon','weaponEdits']]){
  const held=byRecord(again[key]);
  for(const {recordIndex,fields,...lists} of request[key]??[]){
   const row=held.get(recordIndex);
   for(const field of kind==='pilot'&&listOnly.has(recordIndex)?[]:Object.keys(fields))if(!same(fields[field],row?.fields[field]))return miss(kind,recordIndex,field);
   if(lists.specialAbilities&&!same(inOrder(lists.specialAbilities),inOrder(row.specialAbilities)))return miss(kind,recordIndex,'specialAbilities');
   if(lists.spirits&&!same(lists.spirits,row.spirits))return miss(kind,recordIndex,'spirits');
   // A unit carries its own weapons and the ones added now, and no other.
   if(kind==='unit'&&Object.keys(row.fields).length!==Object.keys(fields).length+(added.get(recordIndex)?.weapons.length??0))return unasked(kind,recordIndex,'weaponAdditions');
  }
 }
 const changed=[['upgrade',flat(request.upgradeCostEdits),'upgradeCosts'],['terrain',flat(request.terrainEdits),'terrains'],['reward',flat(request.rewardEdits),'rewards'],
  ['deployment',request.deploymentEdits,'deployments'],['event',request.eventEdits,'events'],['objective',request.deadlineEdits,'objectives'],
  ['reinforcement',request.reinforcementEdits,'reinforcements'],['roster',request.rosterLevelEdits,'rosterLevels'],['dialogue',[],'dialogues']];
 for(const [kind,edits,key] of changed){
  const held=byRecord(view[key]),asked=byRecord(edits);
  for(const edit of edits??[])for(const field of Object.keys(edit))if(!same(edit[field],held.get(edit.recordIndex)?.[field]))return miss(kind,edit.recordIndex,field);
  for(const row of before?.[key]??[]){
   // The turn of an event and its first condition are one value on the disc, and so are the parts of an objective.
   const edit=asked.get(row.recordIndex);if(edit&&(kind==='event'||kind==='objective'))continue;
   const field=SHOWN[kind].find(field=>!(edit&&field in edit)&&!same(row[field],held.get(row.recordIndex)?.[field]));
   if(field)return unasked(kind,row.recordIndex,field);
  }
 }
 const tiles=(maps,at)=>maps?.find(map=>map.mapIndex===at.mapIndex)?.planes[at.plane],painted=new Set();
 for(const {mapIndex,plane,x,y,tileId} of request.mapEdits??[]){
  const held=tiles(view.maps,{mapIndex,plane}),at=y*held?.width+x;
  if(held?.tiles[at]!==tileId)return miss('map',mapIndex,'tileId');
  painted.add(`${mapIndex}:${plane}:${at}`);
 }
 for(const {mapIndex,planes} of before?.maps??[])for(const [plane,{tiles:was}] of planes.entries()){
  const now=tiles(view.maps,{mapIndex,plane})?.tiles;
  if(now?.length!==was.length||was.some((tile,at)=>tile!==now[at]&&!painted.has(`${mapIndex}:${plane}:${at}`)))return unasked('map',mapIndex,'tileId');
 }
 // Added records and names. Some characters have two codes and are read back as one of them.
 const unitOf=byRecord(units),weaponOf=byRecord(weapons),glyphMap=new Map([...view.glyphMap??[],...(request.glyphEntries??[]).map(entry=>[entry.code,entry.unicode])]);
 const spelled=text=>{try{return decodeEditorText(encodeEditorText(text,{gameId:view.gameId,glyphMap}),{gameId:view.gameId,glyphMap});}catch{return text;}};
 const renamed=(name,text)=>name!==text&&spelled(name)!==spelled(text);
 for(const {recordIndex,preset} of request.unitRestorations??[])if(unitOf.get(recordIndex)?.construction?.preset!==preset)return miss('unit',recordIndex,'construction');
 for(const {recordIndex,weapons:list} of request.unitWeaponAdditions??[])
  if(!same(list,unitOf.get(recordIndex)?.weaponList?.entries.slice(-list.length).map(entry=>entry.weaponIndex)))return miss('unit',recordIndex,'weaponAdditions');
 for(const {recordIndex,sourceRecordIndex} of request.weaponClones??[])if(weaponOf.get(recordIndex)?.weaponClone?.sourceRecordIndex!==sourceRecordIndex)return miss('weapon',recordIndex,'weaponClone');
 for(const {recordIndex,text} of request.weaponNameEdits??[])if(renamed(weaponOf.get(recordIndex)?.name,text))return miss('weapon',recordIndex,'name');
 for(const {code,unicode} of request.glyphEntries??[])if(!view.glyphEntries?.some(entry=>entry.code===code&&entry.unicode===unicode))return miss('glyph',undefined,'characters');
 if(before){
  const built=new Set((request.unitRestorations??[]).map(edit=>edit.recordIndex)),named=new Set([...request.weaponClones??[],...request.weaponNameEdits??[]].map(edit=>edit.recordIndex));
  for(const row of before.units)if(!built.has(row.recordIndex)&&renamed(row.name,unitOf.get(row.recordIndex)?.name))return unasked('unit',row.recordIndex,'name');
  for(const row of before.weapons)if(!named.has(row.recordIndex)&&renamed(row.name,weaponOf.get(row.recordIndex)?.name))return unasked('weapon',row.recordIndex,'name');
  // #399 is called ALICE as long as she is registered.
  const pilotOf=byRecord(session.pilots);for(const row of before.pilots)if(row.recordIndex!==399&&renamed(row.name,pilotOf.get(row.recordIndex)?.name))return unasked('pilot',row.recordIndex,'name');
  if((view.glyphEntries?.length??0)!==(request.glyphEntries??before.glyphEntries??[]).length)return unasked('glyph',undefined,'characters');
 }
 // The switches.
 for(const [field,held] of [['collectionUnlock',view=>view.collectionUnlock],['criticalFix',view=>view.criticalFix?.enabled],['debugEntry',view=>view.debugEntry?.enabled],['titleLogo',view=>view.titleLogo?.enabled],
  ['dictionaryPortraits',view=>view.dictionaryPortraits?.enabled],['alicePilot',view=>view.alice?.enabled]]){
  if(Object.hasOwn(request,field)){if(request[field]!==(held(view)===true))return miss('switch',undefined,field);}
  else if(before&&(held(before)===true)!==(held(view)===true))return unasked('switch',undefined,field);
 }
 // The pose is that of a beam only the Ex-S carries; without the beam it goes.
 if(Object.hasOwn(request,'exsBeamPose')&&view.exsBeamPose?.enabled!==(request.exsBeamPose&&view.exsBeamPose?.available===true))return miss('switch',undefined,'exsBeamPose');
 if(request.srw4Native===true&&!units.some(row=>row.srw4Native===true))return miss('switch',undefined,'srw4Native');
 if(request.alicePilot===true&&request.aliceCrew){
  const crew=view.alice.crew;
  if(crew?.enabled!==request.aliceCrew.enabled||crew.enabled&&(crew.spBase!==request.aliceCrew.spBase||!same(crew.spirits,request.aliceCrew.spirits)))return miss('switch',undefined,'aliceCrew');
 }
 return null;
}
