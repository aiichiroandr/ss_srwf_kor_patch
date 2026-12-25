// Numbers for added units and weapon copies whose edits move to another disc.
//
// The other disc may keep its own records under the same numbers: the F-linked
// one ships the seven Fourth units with their three weapons. What is the same
// thing there is matched, the rest gets a free number, and what finds none is
// reported. JSON files, the move of a v0.3 image and the F link share this.
import {CONSTRUCTION_WEAPON_ROLES} from './editor-unit-construction.mjs?v=20261113-alicecopies1&h=11931cbf';
import {UNIT_WEAPON_FIELDS,isUnitWeaponField} from './editor-loadout.mjs?v=20261113-alicecopies1&h=c6f7809f';
import {NIGHTLY_SRW4_ROWS} from './nightly-srw4-profile.mjs?v=20261113-alicecopies1&h=1f4ff5b8';

// The form a Gundam changes into always has the number after its own.
const FORMS=Object.freeze({'s-gundam':'s-g-cruiser','ex-s-gundam':'g-cruiser'});
const RULE_FIELD=/^(?:victory|defeat)Rule[1-3]$/;

// What decides whether two records are the same: { units, copies }, from the
// rows of a session or from the entries of a file.
const heldBy=row=>[...UNIT_WEAPON_FIELDS.map(field=>row[field]).filter(Number.isInteger),...row.weaponAdditions??[]];
export const sessionAdditions=({units,weapons})=>({
 units:units.filter(row=>row.construction).map(row=>({id:row.recordIndex,preset:row.construction.preset,version:row.construction.loadoutVersion??0,native:row.srw4Native===true,weapons:heldBy(row)})),
 copies:weapons.filter(row=>row.weaponClone).map(row=>({id:row.recordIndex,source:row.weaponClone.sourceRecordIndex,name:row.name}))});
const heldInFile=({fields,weaponAdditions})=>[...fields.filter(item=>isUnitWeaponField(item.field)).map(item=>item.to),...weaponAdditions?.to??[]];
const fileAdditions=({unit=[],weapon=[]})=>({
 units:unit.filter(entry=>entry.construction).map(({recordIndex:id,name,fields,weaponAdditions,construction:made})=>({id,name,preset:made.to,version:made.loadoutVersion??0,previous:made.previousVersion,native:made.source==='srw4-rev1',
  weapons:heldInFile({fields,weaponAdditions})})),
 copies:weapon.filter(entry=>entry.construction).map(({recordIndex:id,name,construction:made})=>({id,source:made.to,name:made.seed.name??name}))});

// The copies that came with a Fourth unit. One the player made of the same
// weapon is another weapon, whatever number it has.
export const shippedCopies=({units,copies})=>new Set(copies.filter(copy=>CONSTRUCTION_WEAPON_ROLES.some(({source,slots})=>source===copy.source
 &&units.some(unit=>Object.hasOwn(slots,unit.preset)&&unit.weapons.includes(copy.id)))).map(copy=>copy.id));
export function matchCopies(from,to){
 const numbers=new Map(),taken=new Set(),ours=shippedCopies(from),theirs=shippedCopies(to),held=new Set(from.units.flatMap(unit=>unit.weapons));
 const alike=(a,b)=>ours.has(a.id)===theirs.has(b.id);
 for(const same of [
  (a,b)=>a.id===b.id&&a.name===b.name&&(alike(a,b)||!held.has(a.id)),
  (a,b)=>a.name===b.name&&alike(a,b),
  (a,b)=>a.id===b.id&&alike(a,b),
  (a,b)=>ours.has(a.id)&&theirs.has(b.id),
 ])for(const copy of to.copies){
  if(taken.has(copy.id))continue;
  const match=from.copies.find(item=>!numbers.has(item.id)&&item.source===copy.source&&same(item,copy));
  if(match){numbers.set(match.id,copy.id);taken.add(copy.id);}
 }
 return numbers;
}
// A Gundam with its cruiser is one group of two numbers in a row.
export function unitGroups(units){
 const second=unit=>units.find(item=>item.id===unit.id+1&&item.preset===FORMS[unit.preset]),forms=new Set(units.map(second).filter(Boolean));
 return units.filter(unit=>!forms.has(unit)).map(unit=>[unit,second(unit)].filter(Boolean));
}
// The first unit of a kind is the one the other disc holds. There a Gundam has
// its cruiser, so one that has it here too goes first.
export function matchUnits(from,to,isFree=()=>false){
 const numbers=new Map(),taken=new Set(),groups=unitGroups(from.units),targets=unitGroups(to.units);
 const fits=(a,b)=>a.id===b.id||a.version===b.version||a.previous===b.version;
 const put=(group,target)=>group.forEach((unit,i)=>{const id=target[i]?.id??target[0].id+i;numbers.set(unit.id,id);taken.add(id);});
 for(const same of [
  (a,b)=>a[0].id===b[0].id&&a.length===b.length,
  (a,b)=>a.length===b.length,
  // A pair joins a single Gundam only where its cruiser has the next number.
  (a,b)=>a.length<b.length||a[0].id===b[0].id&&isFree(b[0].id+1),
 ])for(const group of groups){
  if(numbers.has(group[0].id))continue;
  const target=targets.find(item=>item[0].preset===group[0].preset&&!taken.has(item[0].id)&&fits(group[0],item[0])&&same(group,item));
  if(target)put(group,target);
 }
 // A cruiser alone belongs to the pair of the other disc.
 for(const [unit] of groups)if(!numbers.has(unit.id)){
  const target=to.units.find(item=>item.preset===unit.preset&&!taken.has(item.id)&&fits(unit,item));
  if(target)put([unit],[target]);
 }
 return numbers;
}
// Gives out free numbers: the own one when that is free, else the lowest.
// `count` records that belong together get numbers in a row, and `spare`
// numbers stay empty.
function freeNumbers(rows,isFree,spare=0){
 const free=new Set(rows.filter(isFree).map(row=>row.recordIndex).sort((a,b)=>a-b));
 return {get places(){return Math.max(0,free.size-spare);},drop:id=>free.delete(id),take(wanted,count=1,{own=false}={}){
  const run=from=>Array.from({length:count},(_,i)=>from+i),fits=from=>run(from).every(id=>free.has(id));
  const to=free.size-spare<count?undefined:fits(wanted)?wanted:own?undefined:[...free].find(fits);
  if(to!==undefined)run(to).forEach(id=>free.delete(id));
  return to;
 }};
}
const isFreeUnit=row=>Boolean(row?.restorationEligible)&&!row.construction&&row.recordKind==='unused-filler';
export const freeCopyNumbers=rows=>freeNumbers(rows,row=>row.cloneEligible===true&&!row.weaponClone);
// One of the empty units has to stay empty: a save restores the others from it.
export const freeUnitNumbers=rows=>freeNumbers(rows,isFreeUnit,1);
// Places `groups` of ids: pairs before single ones, which could leave them no
// two numbers in a row, and first those that can keep their numbers. What
// finds no place is returned.
export function placeAdditions(groups,free,numbers){
 for(const id of numbers.values())free.drop(id);
 let left=groups.filter(group=>!numbers.has(group[0].id)).sort((a,b)=>b.length-a.length);
 for(const own of [true,false])left=left.filter(group=>{
  const to=free.take(group[0].id,group.length,{own});
  if(to===undefined)return true;
  group.forEach((unit,i)=>numbers.set(unit.id,to+i));return false;
 });
 return left.flat();
}

// A condition on a unit (editor-scenario-criteria.mjs, unitKind) holds its number.
const ruleUnit=rule=>Number.isInteger(rule)&&rule<=0xffff&&(rule&0xfc00)===0x8000?rule>>>1&511:null;
export const ruleUnits=fields=>Object.keys(fields).filter(field=>RULE_FIELD.test(field)).map(field=>ruleUnit(fields[field])).filter(id=>id!==null);
export function moveRules(fields,numbers){
 return Object.fromEntries(Object.entries(fields).map(([field,rule])=>{
  const id=RULE_FIELD.test(field)?ruleUnit(rule):null;
  return [field,id!==null&&numbers.has(id)?rule&~(511<<1)|numbers.get(id)<<1:rule];
 }));
}

// A file of an earlier v0.4 build names the Fourth units and their weapons by
// number alone. The same record may stand elsewhere here; null: not at all.
function shippedNumber(kind,entry,row,to){
 const key=NIGHTLY_SRW4_ROWS[kind][entry.recordIndex],own=shippedCopies(to);
 if(key===undefined)return entry.recordIndex;
 const made=kind==='unit'?to.units.filter(unit=>unit.preset===key):to.copies.filter(copy=>copy.source===key&&own.has(copy.id));
 if(made.length)return (made.find(item=>item.id===entry.recordIndex)??made[0]).id;
 return row&&row.editable!==false&&!row.construction&&!row.weaponClone?entry.recordIndex:null;
}
// The entries of a file under the numbers they get in `session`, and in `lost`
// one skipped item for each record or reference that has no place there.
// `waiting` are the units that only the cartridge can add.
// session.nativeReady===false: the Fourth cartridge is not connected, and no
// unit can be drawn from it.
export function renumberPreset(preset,session){
 const entries={unit:[],weapon:[],objective:[],reinforcement:[],...preset.entries},units=new Map((session.units??[]).map(row=>[row.recordIndex,row])),weapons=new Map((session.weapons??[]).map(row=>[row.recordIndex,row]));
 const file=fileAdditions(entries),to=sessionAdditions({units:[...units.values()],weapons:[...weapons.values()]}),lost=[],gone={unit:new Set(),weapon:new Set()};
 const skip=(kind,{id,name,file=id},field,reason,extra)=>lost.push({kind,recordIndex:id,name,field,from:null,to:null,current:null,status:'skip',reason,...(file!==id?{movedFrom:file}:{}),...extra});
 // The list says what was changed on a record that stays behind as a whole. `made` is what it was built from.
 const edited=(kind,id)=>{
  const entry=entries[kind].find(item=>item.recordIndex===id),changes=(entry?.fields??[]).filter(item=>!isUnitWeaponField(item.field));
  return changes.length?{made:entry.construction?.to??NIGHTLY_SRW4_ROWS[kind][id],changes:Object.freeze(changes)}:{};
 };
 const lose=(kind,items,reason,places)=>items.forEach(item=>{gone[kind].add(item.id);skip(kind,item,'addition',reason,{...(places?{places}:{}),...edited(kind,item.id)});});

 const unitNumbers=matchUnits(file,to,id=>isFreeUnit(units.get(id))),noArt=session.nativeReady===false?file.units.filter(unit=>unit.native&&!unitNumbers.has(unit.id)):[];
 lose('unit',noArt,'cartridge');
 const groups=unitGroups(file.units.filter(unit=>!gone.unit.has(unit.id))).filter(([unit])=>!unitNumbers.has(unit.id)),freeUnits=freeUnitNumbers([...units.values()]);
 // While every number is free the file goes in as it is: the check of the disc's
 // limits tells what is too much.
 if(groups.flat().every(unit=>isFreeUnit(units.get(unit.id))))groups.flat().forEach(unit=>unitNumbers.set(unit.id,unit.id));
 else{
  for(const id of unitNumbers.values())freeUnits.drop(id);
  const places=Object.freeze({free:freeUnits.places,wanted:groups.flat().length});
  lose('unit',placeAdditions(groups,freeUnits,unitNumbers),'no-unit-place',places);
 }
 const copyNumbers=matchCopies(file,to),art=new Set(noArt.map(unit=>unit.id));
 lose('weapon',file.copies.filter(copy=>{
  const users=copyNumbers.has(copy.id)?[]:entries.unit.filter(entry=>heldInFile(entry).includes(copy.id));
  return users.length>0&&users.every(entry=>art.has(entry.recordIndex));
 }),'cartridge');
 const fresh=file.copies.filter(copy=>!gone.weapon.has(copy.id)&&!copyNumbers.has(copy.id)),freeCopies=freeCopyNumbers([...weapons.values()]),places=Object.freeze({free:freeCopies.places,wanted:fresh.length});
 lose('weapon',placeAdditions(fresh.map(copy=>[copy]),freeCopies,copyNumbers),'no-weapon-place',places);

 // A record without `construction` is one the other disc holds as well.
 // `fileIndex` is its number in the file.
 const moved=(kind,entry,row)=>{
  if(gone[kind].has(entry.recordIndex)&&entry.construction)return null;
  const numbers=kind==='unit'?unitNumbers:copyNumbers,id=entry.construction?numbers.get(entry.recordIndex):session.gameId==='srwf-final'?shippedNumber(kind,entry,row,to):entry.recordIndex;
  if(id===null){skip(kind,{id:entry.recordIndex,name:entry.name},'addition','cartridge',edited(kind,entry.recordIndex));return null;}
  if(id===entry.recordIndex)return entry;
  const {identity:_,...rest}=entry;return {...rest,recordIndex:id,fileIndex:entry.recordIndex};
 };
 const copyId=id=>copyNumbers.get(id)??id,copyGone=id=>gone.weapon.has(id),copyName=id=>file.copies.find(copy=>copy.id===id)?.name??`#${id}`;
 const unit=entries.unit.flatMap(entry=>{
  const next=moved('unit',entry,units.get(entry.recordIndex));if(!next)return [];
  const at={id:next.recordIndex,name:next.name,file:entry.recordIndex},{weaponAdditions,construction,...rest}=next,result={...rest};
  result.fields=Object.freeze(next.fields.flatMap(item=>{
   if(!isUnitWeaponField(item.field))return [item];
   if(copyGone(item.to)){skip('unit',at,item.field,'weapon-lost',{from:item.from,to:item.to,about:copyName(item.to)});return [];}
   const change={...item,from:copyId(item.from),to:copyId(item.to)};return change.from===change.to?[]:[Object.freeze(change)];
  }));
  if(weaponAdditions){
   const left=weaponAdditions.to.filter(copyGone),from=weaponAdditions.from.map(copyId),wanted=weaponAdditions.to.filter(id=>!copyGone(id)).map(copyId);
   if(left.length)skip('unit',at,'weaponAdditions','weapon-lost',{from:Object.freeze([]),to:Object.freeze(left),about:left.map(copyName).join(', ')});
   if(wanted.length!==from.length||wanted.some((id,i)=>id!==from[i]))result.weaponAdditions=Object.freeze({...weaponAdditions,from:Object.freeze(from),to:Object.freeze(wanted)});
  }
  if(construction){
   // Without the cartridge a unit that stands here keeps the art it has.
   const {source,...own}=construction;result.construction=source&&(session.nativeReady!==false||units.get(at.id)?.srw4Native===true)?construction:Object.freeze(own);
  }
  return result.fields.length||result.skills||result.weaponAdditions||result.construction?[Object.freeze(result)]:[];
 });
 const weapon=entries.weapon.flatMap(entry=>{const next=moved('weapon',entry,weapons.get(entry.recordIndex));return next?[Object.freeze(next)]:[];});
 // A condition on a unit that stays behind would name whatever has its number here.
 const missing=id=>gone.unit.has(id)||!unitNumbers.has(id)&&units.get(id)?.recordKind==='unused-filler';
 // It comes later with units that only wait for the cartridge.
 const without=ids=>ids.every(id=>art.has(id))?'cartridge':'unit-lost';
 const objective=entries.objective.map(entry=>{
  const before=Object.fromEntries(entry.fields.map(item=>[item.field,item.from])),after=Object.fromEntries(entry.fields.map(item=>[item.field,item.to]));
  const old=moveRules(before,unitNumbers),wanted=moveRules(after,unitNumbers);
  const absent=ruleUnits(after).filter(missing);
  if(absent.length)return Object.freeze({...entry,blocked:without(absent)});
  return Object.freeze({...entry,fields:Object.freeze(entry.fields.map(item=>Object.freeze({...item,from:old[item.field],to:wanted[item.field]})))});
 });
 const reinforcement=entries.reinforcement.map(entry=>entry.fields.some(item=>item.field==='unitId'&&missing(item.to))?Object.freeze({...entry,blocked:without(entry.fields.filter(item=>item.field==='unitId').map(item=>item.to))})
  :Object.freeze({...entry,fields:Object.freeze(entry.fields.map(item=>item.field==='unitId'?Object.freeze({...item,from:unitNumbers.get(item.from)??item.from,to:unitNumbers.get(item.to)??item.to}):item))}));
 return {preset:{...preset,entries:{...preset.entries,unit,weapon,objective,reinforcement}},lost,waiting:noArt};
}
