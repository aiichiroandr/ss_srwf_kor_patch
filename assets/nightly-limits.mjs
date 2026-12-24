// How much a current v0.4 disc takes of what the editor adds, and the words for
// what a session has added. The panel, the check right after a move and every
// refusal for lack of room take their numbers from here; whether a mix of
// additions fits is decided by the writer itself, before a file is asked for.
import {NIGHTLY_SRW4_ROWS} from './nightly-srw4-profile.mjs?v=20261113-alicecopies1&h=1f4ff5b8';

// Measured with one kind of thing at a time, the names made of the game's own
// words. nightly-room.test.mjs saves each number and has one more unit or weapon
// refused. The seven Fourth units (solo4) use up most of the attack data of S
// and Ex-S.
const room=(aura,temple,s,ex,weapon,name)=>Object.freeze({units:Object.freeze({sirbine:aura,zwauss:aura,'blood-temple':temple,'s-gundam':s,'ex-s-gundam':ex}),weapon,name,glyph:34});
export const NIGHTLY_ROOM=Object.freeze({solo:room(13,11,8,3,13,190),solo4:room(6,4,2,1,10,190),linked:room(10,10,10,5,10,230)});
const UNIT_NAMES=Object.freeze({sirbine:'서바인',zwauss:'즈와우스','blood-temple':'블러드템플','s-gundam':'S건담','ex-s-gundam':'Ex-S건담'});
const mostUnits=({units})=>Math.max(...Object.values(units));
export function nightlyRoomText(linked){
 const {solo,solo4,linked:own}=NIGHTLY_ROOM,units=({units:u})=>`서바인·즈와우스 ${u.sirbine}대, 블러드템플 ${u['blood-temple']}대, S건담 ${u['s-gundam']}대, Ex-S건담 ${u['ex-s-gundam']}대`;
 return (linked
  ?`제4차 기체 7종과 ALICE는 이미 들어 있습니다. 기체는 ${mostUnits(own)}대까지 더 넣을 수 있고, Ex-S건담만 넣으면 ${own.units['ex-s-gundam']}대까지입니다. 독립 무기는 ${own.weapon}개까지, 무기 이름은 여덟 글자 기준으로 약 ${own.name}개까지 됩니다. 새로 넣은 기체는 게임을 시작할 때 자동으로 받지 않습니다.`
  :`넣을 수 있는 기체 수는 종류마다 다릅니다. ${units(solo)}까지입니다. 제4차 기체 7종을 넣은 뒤에는 ${units(solo4)}까지 더 넣을 수 있습니다. 독립 무기는 ${solo.weapon}개까지, 제4차 기체를 넣은 뒤에는 ${solo4.weapon}개까지입니다. 무기 이름은 여덟 글자 기준으로 약 ${solo.name}개까지 바꿀 수 있습니다.`)
  +` ALICE는 G크루저까지 합쳐 4형태에만 타고, 그보다 많은 S건담·Ex-S건담은 ALICE 없이 나옵니다. 글꼴에 없는 한글은 ${solo.glyph}자까지 추가됩니다. 모두 한 가지만 넣었을 때의 수라서 여러 가지를 함께 넣으면 줄어들고, 이름은 서로 다른 글자가 많이 섞이면 약 160개로 줄어듭니다. 한도를 넘으면 편집값을 옮긴 직후나 ‘롬 용량 확인’, 저장할 때 무엇이 많은지 알려 줍니다.`;
}

// What was added to a disc, without what comes with the Fourth cartridge: that
// is a set on a standalone disc (`fourth`), and the F-linked one ships it.
// `linked`: as that disc counts, where one unit of each kind and its weapons
// take the places of those it ships.
export function countAdditions({units,weapons,glyphs=[]},{linked=false}={}){
 const presets=new Set(Object.values(NIGHTLY_SRW4_ROWS.unit)),sources=new Set(Object.values(NIGHTLY_SRW4_ROWS.weapon)),all=presets.size;
 const added=units.filter(row=>row.construction&&!((linked||row.srw4Native===true)&&presets.delete(row.construction.preset))),shipped=presets.size<all,kinds={};
 for(const {construction:{preset}} of added)kinds[preset]=(kinds[preset]??0)+1;
 return Object.freeze({linked,fourth:!linked&&units.some(row=>row.construction&&row.srw4Native===true),unit:added.length,units:Object.freeze(kinds),
  weapon:weapons.filter(row=>row.weaponClone&&!(shipped&&sources.delete(row.weaponClone.sourceRecordIndex))).length,
  loadout:units.reduce((sum,row)=>sum+(row.weaponAdditions?.length??0),0),
  name:weapons.filter(row=>!row.weaponClone&&row.original&&row.name!==row.original.name).length,
  glyph:glyphs.reduce((sum,row)=>sum+[...row.characters??''].length,0)});
}
// Whether this session brought something that needs room; what the opened disc
// holds already has it.
export const bringsAdditions=({units,weapons,glyphs=[]})=>units.some(row=>row.pendingConstruction||row.weaponAdditions?.length>0)
 ||weapons.some(row=>row.pendingWeaponClone||row.name!==row.original?.name)||glyphs.some(row=>row.characters!==row.original?.characters);

const KINDS=Object.freeze({
 unit:({unit,linked,fourth})=>`${linked||fourth?'더 넣은':'추가한'} 기체 ${unit}대`,
 weapon:({weapon})=>`독립 무기 ${weapon}개`,
 loadout:({loadout})=>`추가한 무장 ${loadout}개`,
 name:({name})=>`이번에 바꾼 무기 이름 ${name}개`,
 glyph:({glyph})=>`새로 만든 글자 ${glyph}자`,
});
// The most this disc takes of a kind, where there is more of it. How many names
// fit depends on their length, so they are only counted.
function most(kind,counts){
 const limits=counts.linked?NIGHTLY_ROOM.linked:counts.fourth?NIGHTLY_ROOM.solo4:NIGHTLY_ROOM.solo;
 if(kind==='unit')return counts.unit>mostUnits(limits)?`${mostUnits(limits)}대`
  :Object.keys(limits.units).filter(preset=>counts.units[preset]>limits.units[preset]).map(preset=>`${UNIT_NAMES[preset]} ${limits.units[preset]}대`).join('·');
 return kind==='weapon'&&counts.weapon>limits.weapon?`${limits.weapon}개`:kind==='glyph'&&counts.glyph>limits.glyph?`${limits.glyph}자`:'';
}
// One text for each kind that was added, with its number and, next to one that
// is over it, what the disc takes. `measured`: a disc whose limits are known.
export function additionTexts(counts,{kinds=Object.keys(KINDS),measured=true,over=false,disc='이 판'}={}){
 const texts=counts.fourth&&!over&&kinds.includes('unit')?['제4차 기체 7종']:[];
 for(const kind of kinds)if(counts[kind]>0){
  const limit=measured?most(kind,counts):'';
  if(limit||!over)texts.push(`${KINDS[kind](counts)}${limit?`(${disc}은 ${limit}까지)`:''}`);
 }
 return texts;
}
