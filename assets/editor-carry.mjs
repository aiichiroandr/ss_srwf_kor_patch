// Carries the edits of one opened image to another build of the same game.
//
// Both sides are compared with the untouched tables of the TARGET build: the
// unedited rows of these builds hold the same values, so whatever differs is
// an edit. The result is an ordinary editor preset, judged and applied by the
// same rules as a JSON file, and every value that cannot follow is reported.
import {createScenarioModel} from './editor-scenario-model.mjs?v=20261113-alicecopies1&h=821a2ce0';
import {buildSessionRequest,outputSwitchRows,prepareSessionRows,sessionFieldsFor} from './editor-session-rows.mjs?v=20261113-alicecopies1&h=93b899a9';
import {applyPreset,buildPreset,parsePreset,serializePreset} from './editor-preset.mjs?v=20261113-alicecopies1&h=363d46b8';
import {screenFieldOverflows} from './editor-fields.mjs?v=20261113-alicecopies1&h=002b3fb5';
import {encodeEditorText} from './editor-text-codec.mjs?v=20261113-alicecopies1&h=24be7377';
import {isUnitWeaponField} from './editor-loadout.mjs?v=20261113-alicecopies1&h=c6f7809f';
import {isAliceUnit} from './editor-alice-targets.mjs?v=20261113-alicecopies1&h=d8cbd27c';
import {aliceEditorRow} from './editor-alice-crew-data.mjs?v=20261113-alicecopies1&h=2e432af7';
import {NIGHTLY_SRW4_ROWS} from './nightly-srw4-profile.mjs?v=20261113-alicecopies1&h=1f4ff5b8';

const TABLES=Object.freeze([['unit','units'],['pilot','pilots'],['weapon','weapons'],['upgrade','upgradeCosts'],['reward','rewards'],['terrain','terrains']]);
const SCENARIO=Object.freeze(['deployment','event','objective','roster']);
// v0.3 starts with the plain title logo, so only the corrected one is a choice
// there; every v0.4 disc starts with the corrected one.
const outputSwitches=view=>Object.fromEntries(['titleLogo','dictionaryPortraits'].filter(key=>view[key]?.available&&(key!=='titleLogo'||view[key].enabled||!view.baseReleaseId?.startsWith('srwf-final-20261005-v0-3-')))
 .map(key=>[key,{enabled:view[key].enabled===true,original:view[key].enabled===true}]));
const switchRows=(rows)=>(rows??[]).map(row=>({...row,original:{enabled:row.original?.enabled??row.enabled}}));

// The rows a freshly opened view shows, as the page prepares them.
export function carrySession(view,{nativeIconId=null}={}){
 const scenario=createScenarioModel(view),slots=new Set(view.unitRestorationSlots??[]);
 const tables=Object.fromEntries(TABLES.map(([kind,key])=>[key,prepareSessionRows(view[key]??[],kind)]));
 for(const row of tables.units)row.restorationEligible=slots.has(row.recordIndex);
 return {gameId:view.gameId,sessionToken:view.sessionToken,releaseId:view.baseReleaseId??null,srw4Installed:Boolean(view.srw4Installed),scenario,...(nativeIconId?{nativeIconId}:{}),
  ...tables,
  collections:[...switchRows(view.collections),...outputSwitchRows(outputSwitches(view))],debugEntries:view.debugEntry?.available===true?switchRows(view.debugEntries):[],
  criticalFixes:switchRows(view.criticalFixes),exsBeamPoses:switchRows(view.exsBeamPoses).map(row=>({...row,sourceAvailable:view.exsBeamPose?.supported===true})),aiPilots:view.alice?.available?[aliceEditorRow(view.alice)]:[],
  glyphMap:view.glyphMap??null,glyphEntries:view.glyphEntries??[],pilotAliases:view.pilotAliases??[],scenarioObjectiveContext:scenario.objectiveContext};
}
const rowsOf=(session,kind)=>{
 const table=TABLES.find(([name])=>name===kind)?.[1];
 if(table)return session[table]??[];
 return {collection:session.collections,debug:session.debugEntries,critical:session.criticalFixes,beam:session.exsBeamPoses,alice:session.aiPilots}[kind]
  ??(SCENARIO.includes(kind)||kind==='map'?session.scenario?.rows(kind):null)??[];
};

// A record is named by its place. Its stamp also covers bytes an edit may have
// changed (an attack line type, a scenario body that a later build touched),
// so the place and what stands there decide, never the stamp of the edited copy.
const PLACE=Object.freeze(['recordKind','scenarioSlots','physicalIndex','commandOffset','mapIndex','unitId','pilotId','opcode','command','comparison']);
const samePlace=(row,clean)=>PLACE.every(key=>JSON.stringify(row[key])===JSON.stringify(clean[key]));

function carriedRow(kind,row,clean){
 // A unit or weapon built in an unused slot has no untouched counterpart. Its
 // own construction data travels with it and the preset rebuilds it whole.
 if(kind==='unit'&&row.construction&&!clean.construction||kind==='weapon'&&row.weaponClone&&!clean.weaponClone)return {...row,carryConstruction:true};
 const original={...clean.original};
 const next={...row,original,identity:samePlace(row,clean)?clean.identity:row.identity};
 if(kind==='pilot')next.originalSkillEntries=clean.originalSkillEntries;
 if(kind==='unit'){
  // Weapons added to a unit are stored after its own; report them as added.
  const own=clean.weaponList?.entries?.length??0,extra=[];
  for(const field of sessionFieldsFor('unit').filter(isUnitWeaponField))
   if(Number(field.slice(6))>own&&Number.isInteger(row[field]))extra.push(row[field]);
  if(extra.length){next.weaponAdditions=[...extra,...(row.weaponAdditions??[])];next.weaponList=clean.weaponList;}
 }
 return next;
}
function mapEdits(source,target){
 const rows=[];
 for(const map of source.scenario?.maps??[]){
  const clean=target.scenario.maps.find(item=>item.mapIndex===map.mapIndex);
  map.planes.forEach((plane,index)=>{
   const base=clean?.planes[index];
   if(!base||base.width!==plane.width||base.height!==plane.height)return;
   const identity=JSON.stringify(map.mapSlots)===JSON.stringify(clean.mapSlots)&&map.bankIndex===clean.bankIndex?base.identity:plane.identity;
   for(let at=0;at<plane.tiles.length;at++){
    const x=at%plane.width,y=(at-x)/plane.width,tileId=source.scenario.tile(map.mapIndex,index,x,y);
    if(tileId!==base.tiles[at])rows.push({recordIndex:`${map.mapIndex}:${index}:${x}:${y}`,name:`맵 #${map.mapIndex} · 상태 ${index+1} · (${x}, ${y})`,
     mapIndex:map.mapIndex,plane:index,x,y,tileId,identity,editable:true,original:{tileId:base.tiles[at]}});
   }
  });
 }
 return rows;
}
const byNumber=rows=>new Map(rows.map(row=>[row.recordIndex,row]));
// `source` may be a live page session (its pending edits count) or carrySession().
export function carryPreset(source,target,{createdAt=new Date()}={}){
 const tables={};
 // Both builds hold the same editable lines, so a differing line is an edit.
 for(const [kind] of [...TABLES,...[...SCENARIO,'dialogue'].map(name=>[name])]){
  const clean=byNumber(rowsOf(target,kind));
  tables[kind]=rowsOf(source,kind).flatMap(row=>{const base=clean.get(row.recordIndex);return base?[carriedRow(kind,row,base)]:[];});
 }
 tables.map=mapEdits(source,target);
 // Added glyphs follow by what they show. The target gives them its own cells.
 const glyph=target.glyphs?.[0],added=[...new Set((source.glyphEntries??[]).map(entry=>entry.unicode))].sort().join('');
 if(glyph&&added)tables.glyph=[{...glyph,characters:added}];
 for(const kind of ['collection','debug','beam','critical']){
  const clean=byNumber(rowsOf(target,kind));
  // One that is on and unknown to the target is reported like any other row.
  tables[kind]=rowsOf(source,kind).map(row=>({...row,original:{enabled:clean.get(row.recordIndex)?.enabled??0}}));
 }
 const alice=rowsOf(source,'alice')[0],cleanAlice=rowsOf(target,'alice')[0];
 // Her units bring her along when the cartridge adds them. Left out before, she stays out.
 if(alice&&cleanAlice)tables.alice=[{...alice,original:{...cleanAlice.original},declined:rowsOf(source,'unit').some(isAliceUnit)}];
 return buildPreset({gameId:target.gameId,releaseId:source.releaseId??null,createdAt},tables,{includeConstructions:true});
}
// What a v0.3 image holds that a v0.4 disc is given in another way.
export function carryLeftovers(view){
 return view.fCampaign?[Object.freeze({name:'F 시나리오 연결',detail:'v0.4에서는 기타 탭의 F 연동으로 다시 연결합니다.'})]:[];
}
// Where the target holds a record that came with the Fourth cartridge: always
// on an F-linked disc and on one saved with the cartridge, on another
// standalone one once the cartridge is connected.
function fourthRow(kind,row,rows){
 const key=NIGHTLY_SRW4_ROWS[kind][row.recordIndex];
 if(kind==='unit')return rows.find(item=>item.construction?.preset===key)??null;
 const copies=rows.filter(item=>item.weaponClone?.sourceRecordIndex===key);
 return copies.find(item=>item.name===row.name)??copies.find(item=>item.recordIndex===row.recordIndex)??null;
}
// The numbers of an image of an earlier v0.4 build, which opens with those
// only. All builds keep a record under one number, and the view brings the
// shipped values its edits are measured from. Returns the preset, a line for
// everything that does not simply move, and in `waiting` the edited rows that
// have no place before the Fourth cartridge is connected: a view of its own.
export function carryNightlyNumbers(view,target,{createdAt=new Date()}={}){
 const left=[],waiting={units:[],pilots:[],weapons:[]};
 const preset=buildPreset({gameId:target.gameId,releaseId:view.baseReleaseId??null,createdAt},{});
 let held=0;
 for(const [kind,key] of TABLES.slice(0,3))for(const row of view[key]){
  const values=Object.fromEntries(row.nightlyEditableFields.filter(field=>row[field]!==row.nightlyStock[field]).map(field=>[field,row[field]]));
  if(!Object.keys(values).length)continue;
  const fourth=Object.hasOwn(NIGHTLY_SRW4_ROWS[kind]??{},row.recordIndex)?fourthRow(kind,row,target[key]):undefined;
  if(fourth===null){waiting[key].push(row);held+=Object.keys(values).length;continue;}
  // Earlier editors took numbers wider than their place on the screen.
  for(const {field,value,fitted} of screenFieldOverflows(kind,values)){
   values[field]=fitted;
   left.push({kind,recordIndex:row.recordIndex,name:row.name,field,detail:`${value} → ${fitted} · 화면에 표시할 수 있는 한도로 맞춥니다.`});
  }
  preset[key].push({recordIndex:fourth?.recordIndex??row.recordIndex,name:row.name,identity:fourth?.identity??row.identity,
   fields:Object.fromEntries(Object.entries(values).filter(([field,to])=>to!==row.nightlyStock[field]).map(([field,to])=>[field,{from:row.nightlyStock[field],to}]))});
 }
 // A disc of the same kind has these units and their stages already.
 if(view.srw4Installed&&!target.srw4Installed){
  const present=target.units.some(row=>row.construction?.preset===NIGHTLY_SRW4_ROWS.unit[430]);
  left.unshift({name:'제4차 기체',detail:present?'바꾼 수치는 그대로 옮깁니다. 게임에서 받으려면 기타 탭에서 제4차 카트리지 원본을 연결하세요.'
   :'기타 탭에서 제4차 카트리지 원본을 연결하면 '+(held?`바꿔 둔 수치 ${held}개와 함께 `:'')+'다시 들어갑니다.'});
 }
 return {preset,left:Object.freeze(left),waiting:held?Object.freeze({gameId:view.gameId,baseReleaseId:view.baseReleaseId??null,...waiting}):null};
}
// Applies the edits to a fresh session of the target build and returns the
// save request, plus every edit that could not follow. `glyphEntries` are the
// added glyphs the target will hold; names may use them. The numbers of added
// units and weapons are those of the target already (nightly-linked-carry.mjs).
export function carryRequest(preset,target,{glyphEntries=[]}={}){
 const checked=parsePreset(serializePreset(preset),{gameId:target.gameId});
 target.scenario.preparePreset(checked);
 const session={...target,...Object.fromEntries([...SCENARIO,'dialogue','map'].map(kind=>[{deployment:'deployments',event:'events',objective:'objectives',roster:'rosterLevels',dialogue:'dialogues',map:'mapCells'}[kind],target.scenario.rows(kind)]))};
 const glyphMap=new Map([...target.glyphMap??[],...glyphEntries.map(entry=>[entry.code,entry.unicode])]);
 session.validateText=(kind,row,text)=>({valid:kind==='weapon'&&row.nameEditable===true&&encodeEditorText(text,{gameId:target.gameId,maxBytes:32,glyphMap}).length>0});
 const {plan,applied}=applyPreset(checked,session,'all',{renumber:false});
 for(const row of target.exsBeamPoses)if(row.enabled!==row.original.enabled)row.editable=true;
 return {applied,plan,skipped:plan.items.filter(item=>item.status==='skip'),
  request:buildSessionRequest({glyphEntries,sessionToken:target.sessionToken,scenario:target.scenario,units:target.units,pilots:target.pilots,weapons:target.weapons,
   upgradeCosts:target.upgradeCosts,terrains:target.terrains,rewards:target.rewards,collections:target.collections,debugRows:target.debugEntries,criticalRows:target.criticalFixes,beamRows:target.exsBeamPoses,aliceRows:target.aiPilots})};
}
