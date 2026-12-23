import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import test from 'node:test';
import {asset,have,openDisc,sessionOf,requestFor,core,addUnit,addWeapon} from './helpers/nightly-golden.mjs';
const {NIGHTLY_ROOM,nightlyRoomText}=await asset('nightly-limits.mjs');

test('the panel states the room that is measured below',()=>{
 for(const linked of [false,true])for(const room of linked?[NIGHTLY_ROOM.linked]:[NIGHTLY_ROOM.solo,NIGHTLY_ROOM.solo4])
  for(const number of [room.units['ex-s-gundam'],room.units.sirbine,room.weapon,room.name,room.glyph])assert.match(nightlyRoomText(linked),new RegExp(`(^|\\D)${number}(대|개|자)`));
});
test('the table of the README holds the same numbers',async()=>{
 const table=(await readFile(new URL('../README.md',import.meta.url),'utf8')).split('\n\n').map(part=>part.split('\n').map(line=>line.split('|').slice(1,-1))).find(lines=>lines.every(cells=>cells.length===5));
 const column=index=>table.slice(2).map(cells=>Number(cells[index].match(/\d+/)[0])).sort((a,b)=>a-b);
 for(const [index,{units:{zwauss,...units},weapon,name,glyph}] of [NIGHTLY_ROOM.solo,NIGHTLY_ROOM.solo4,NIGHTLY_ROOM.linked].entries())
  assert.deepEqual(column(index+1),[...Object.values(units),weapon,name,glyph].sort((a,b)=>a-b));
});

// Names of eight letters from the words of the disc's own weapon names, spread
// over the whole table; the same ones on every run.
function rename(s,count){
 let seed=0x9e3779b9;const pick=n=>{seed=(Math.imul(seed^seed>>>15,2246822507)+0x9e3779b9)>>>0;return ((seed^seed>>>13)>>>0)%n;};
 const rows=s.weapons.filter(row=>row.nameEditable&&!row.weaponClone&&!row.cloneEligible&&row.name?.length>1);
 const words=[...new Set(rows.flatMap(row=>row.name.match(/[가-힣]{2,}/g)??[]))].filter(word=>word.length<=5),names=new Set();
 while(names.size<count){let name='';while(name.length<8)name+=words[pick(words.length)];names.add(name.slice(0,8));}
 for(const name of names)rows.splice(pick(rows.length),1)[0].name=name;
}
// Of the two linked discs the one with the Fourth events has less room.
const discs={solo:NIGHTLY_ROOM.solo,solo4:NIGHTLY_ROOM.solo4,linked4:NIGHTLY_ROOM.linked};
for(const [disc,room] of Object.entries(discs))test(`${disc}: each number the panel states can be saved, and one more unit or weapon cannot`,{skip:!have(disc),timeout:600000},async()=>{
 const opened=await openDisc(disc),save=async(count,change)=>{const s=sessionOf(opened.view);change(s,count);await core.exportEditedImage(opened.session,requestFor(s),{});};
 const units=preset=>(s,count)=>{for(let i=0;i<count;i++)addUnit(s,preset);},weapons=(s,count)=>{
  const from=s.weapons.filter(row=>row.editable&&!row.weaponClone&&row.recordIndex>5&&row.name?.length>3).map(row=>row.recordIndex);
  for(let i=0;i<count;i++)addWeapon(s,from[i*37%from.length],'추가 무기');
 };
 for(const [label,count,change] of [...Object.entries(room.units).map(([preset,count])=>[preset,count,units(preset)]),['weapons',room.weapon,weapons]]){
  await assert.doesNotReject(save(count,change),`${disc}: ${count} ${label}`);
  // No number is left for it, or the writer has no room.
  await assert.rejects(save(count+1,change),({code})=>/^EDITOR_/.test(code),`${disc}: ${count+1} ${label}`);
 }
 await assert.doesNotReject(save(room.name,rename),`${disc}: ${room.name} names`);
});
