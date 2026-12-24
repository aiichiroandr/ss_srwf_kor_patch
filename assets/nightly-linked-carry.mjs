// Moves the edits of a standalone v0.4 disc into the F-linked one.
//
// The two discs hold the same rows except for a handful: the linked disc ships
// the seven Fourth units and their three weapons in place, and a few terrain
// rows serve F's maps. Those are matched here by what they are, not by number.
// Further units and weapons get a free number of the linked disc; what finds
// none is listed instead of being lost without a word. Both discs leave the same
// font cells blank: added glyphs keep their cells, and with them the names in a
// save.
import {carryPreset,carryRequest,carrySession} from './editor-carry.mjs?v=20261113-alicecopies1&h=dfdd8e52';
import {outputSwitchKey} from './editor-session-rows.mjs?v=20261113-alicecopies1&h=5d5c8e16';
import {isAliceUnit} from './editor-alice-targets.mjs?v=20261113-alicecopies1&h=d8cbd27c';
import {UNIT_WEAPON_FIELDS} from './editor-loadout.mjs?v=20261113-alicecopies1&h=c6f7809f';
import {freeCopyNumbers,freeUnitNumbers,matchCopies,matchUnits,moveRules,placeAdditions,ruleUnits,sessionAdditions,unitGroups} from './editor-renumber.mjs?v=20261113-alicecopies1&h=5efb606a';
import {CRITERIA_FIELDS} from './editor-scenario-criteria.mjs?v=20261113-alicecopies1&h=12cfcbb3';
import {unitConstructionPreset} from './editor-unit-construction.mjs?v=20261113-alicecopies1&h=1dcf3c30';

const ABILITIES=Object.freeze(['ability1','ability2','ability3','ability4']),CHANGE_FORM=17;
const byIndex=rows=>new Map(rows.map(row=>[row.recordIndex,row]));
// With its number: several units or weapons may have one name.
const nameOf=(kind,row)=>`${row.name||unitConstructionPreset(row.construction?.preset)?.name||kind} #${row.recordIndex}`;
const plain=(row,key)=>{const {[key]:_,...rest}=row;return rest;};

// Both sides with the same rows under the same numbers, and what has no place.
export function alignLinkedSessions(source,target,terrainBase=[]){
 const left=[],leave=(name,detail)=>left.push(Object.freeze({name,detail}));
 const cleanWeapons=byIndex(target.weapons),cleanUnits=byIndex(target.units),cleanTerrains=byIndex(target.terrains);
 // The loadout version says how a unit was made, not which unit it is.
 const additions=session=>{const {units,copies}=sessionAdditions(session);return {units:units.map(unit=>({...unit,version:0})),copies};};
 const own=additions(source),shipped=additions(target),sourceWeapons=byIndex(source.weapons),sourceUnits=byIndex(source.units);
 const clones=matchCopies(own,shipped),shippedClones=new Set(clones.keys());
 for(const {id} of placeAdditions(own.copies.map(copy=>[copy]),freeCopyNumbers(target.weapons),clones))leave(nameOf('무기',sourceWeapons.get(id)),'새로 만든 무기');
 const takenWeapons=new Set(clones.values()),weapons=source.weapons.flatMap(row=>{
  const to=row.weaponClone?clones.get(row.recordIndex):row.recordIndex,clean=cleanWeapons.get(to);
  // An empty number here that is already taken there holds nothing to carry.
  if(!clean||!row.weaponClone&&(clean.weaponClone||takenWeapons.has(to)))return [];
  if(!row.weaponClone||shippedClones.has(row.recordIndex))return [{...plain(row,'weaponClone'),recordIndex:to}];
  return [{...row,recordIndex:to,weaponClone:Object.freeze({...row.weaponClone,recordIndex:to})}];
 });
 const numbers=matchUnits(own,shipped),shippedUnits=new Set(numbers.keys());
 for(const {id} of placeAdditions(unitGroups(own.units),freeUnitNumbers(target.units),numbers))leave(nameOf('기체',sourceUnits.get(id)),'추가한 기체');
 const takenUnits=new Set(numbers.values()),units=source.units.flatMap(row=>{
  const to=row.construction?numbers.get(row.recordIndex):row.recordIndex,clean=cleanUnits.get(to);
  if(!clean||!row.construction&&(clean.construction||takenUnits.has(to)))return [];
  const shipped=shippedUnits.has(row.recordIndex),fresh=row.construction&&!shipped;
  const next=fresh?{...row,recordIndex:to,construction:Object.freeze({...row.construction,recordIndex:to})}:{...plain(row,'construction'),recordIndex:to,name:clean.name};
  UNIT_WEAPON_FIELDS.forEach(field=>{
   const weapon=sourceWeapons.get(next[field]);
   if(!weapon?.weaponClone)return;
   if(clones.has(weapon.recordIndex)){next[field]=clones.get(weapon.recordIndex);return;}
   leave(nameOf('기체',{...fresh?row:clean,recordIndex:row.recordIndex}),`새로 만든 무기 ‘${nameOf('무기',weapon)}’의 장착`);
   // The weapon the copy was made from takes its place on a new unit.
   if(fresh)next[field]=weapon.weaponClone.sourceRecordIndex;else if(Number.isInteger(clean[field]))next[field]=clean[field];else delete next[field];
  });
  // Without its cruiser a Gundam has no form to change into. The linked disc
  // ships both, so that empty ability slot is not an edit.
  if(shipped)for(const field of ABILITIES)if(!next[field]&&clean[field]===CHANGE_FORM)next[field]=clean[field];
  return [next];
 });
 const base=new Map(terrainBase),terrains=source.terrains.flatMap(row=>{
  const clean=cleanTerrains.get(row.recordIndex),own=base.get(row.recordIndex);
  if(!clean)return [];
  if(!own||row.name===clean.name)return [row];
  if(Object.entries(own).some(([field,value])=>row[field]!==value))leave(row.name,'F 연동판에서 다른 지형으로 쓰이는 칸의 지형 효과');
  return [];
 });
 // A win or loss condition on an added unit asks for its number.
 const lost=id=>sourceUnits.get(id)?.construction&&!numbers.has(id),objectives=source.scenario?.rows('objective').flatMap(row=>{
  const rules=Object.fromEntries(CRITERIA_FIELDS.map(field=>[field,row[field]]));
  if(!ruleUnits(rules).length)return [row];
  if(!ruleUnits(rules).some(lost))return [{...row,...moveRules(rules,numbers)}];
  leave(row.name||'작전 목적','추가한 기체를 묻는 승패 조건');return [];
 });
 // The linked disc starts with every setting on. The beam pose is on here too, so
 // off is a choice. The collections and the critical correction start off here,
 // and off says nothing. The title logo and the dictionary start alike on both.
 const choices=(rows=[])=>rows.filter(row=>outputSwitchKey(row.recordIndex));
 return {left,
  source:{...source,...(objectives?{scenario:{...source.scenario,rows:kind=>kind==='objective'?objectives:source.scenario.rows(kind)}}:{}),weapons,units,terrains,collections:choices(source.collections),exsBeamPoses:source.exsBeamPoses.filter(row=>row.editable&&row.enabled===0)},
  // The edits are measured from the standalone disc's own values.
  target:{...target,weapons:target.weapons.map(row=>plain(row,'weaponClone')),units:target.units.map(row=>plain(row,'construction')),
   terrains:target.terrains.map(row=>base.has(row.recordIndex)?{...row,original:{...row.original,...base.get(row.recordIndex)}}:row),
   collections:choices(target.collections),criticalFixes:[]}};
}
// The linked disc ships ALICE with her crew. A standalone disc with one of her
// units shows whether she rides, and that is what the linked disc gets. Without
// them only her record on the disc is a choice, and her crew, which cannot be on
// there, follows the linked disc.
function aliceChoice({alice},source,target){
 const [shipped]=target.aiPilots,crewed=source.units.some(isAliceUnit);
 if(!crewed&&!alice?.enabled&&!(alice?.version>=4))return [];
 return source.aiPilots.map(row=>row.enabled===1&&!crewed?{...row,crewEnabled:shipped.crewEnabled}:row);
}
// `view` is the edited standalone disc as inspected, `linked` the clean linked
// one. Returns the save request for `linked` and every edit left behind: one
// this disc cannot take has a `detail`, one the editor refused names its field and the reason.
export function planLinkedCarry(view,linked,terrainBase){
 const own=carrySession(view),target=carrySession(linked),aligned=alignLinkedSessions({...own,aiPilots:aliceChoice(view,own,target)},target,terrainBase);
 const {request,applied,skipped}=carryRequest(carryPreset(aligned.source,aligned.target),target,{glyphEntries:view.glyphEntries??[]});
 const left=[...aligned.left];
 for(const item of skipped)left.push(Object.freeze({name:item.name||`#${item.recordIndex}`,kind:item.kind,field:item.field,reason:item.reason,...(item.detail?{detail:item.detail}:{})}));
 return {request,applied,left:Object.freeze(left)};
}
