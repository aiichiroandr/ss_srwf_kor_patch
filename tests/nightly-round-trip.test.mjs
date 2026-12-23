// Everything the editor offers, changed in one sitting on each v0.4 disc: it
// opens alone, saves again without a change, goes back to the shipped disc and
// moves from v0.3 to the standalone and from there to the F-linked discs.
import assert from 'node:assert/strict';
import test from 'node:test';
import {existsSync,openAsBlob} from 'node:fs';
import {addUnit,addWeapon,asset,core,DISCS,find,have,newLetters,openDisc,reopen,requestFor,sessionOf} from './helpers/nightly-golden.mjs';

const {carryLeftovers,carryPreset,carryRequest,carrySession}=await asset('editor-carry.mjs'),{planLinkedCarry}=await asset('nightly-linked-carry.mjs'),
 {hashNightlyBlob}=await asset('nightly-linked-trust.mjs'),{PRESET_TABLE_KEYS}=await asset('editor-preset.mjs'),{SOLO_TERRAIN_BASE}=await asset('nightly-editor-profiles.mjs'),{REWARD_FIELDS}=await asset('editor-rewards.mjs'),{isAliceUnit}=await asset('editor-alice-targets.mjs'),{planSrw4UnusedImport}=await asset('editor-srw4-unused.mjs');
const LINKED=DISCS.filter(name=>name.startsWith('linked')),SOLO=DISCS.filter(name=>name.startsWith('solo'));
const save=(opened,s,extra)=>core.exportEditedImage(opened.session,requestFor(s,{criticalFix:s.criticalFixes[0].enabled===1,glyphEntries:s.glyphEntries,...extra}),{});
const flip=row=>{row.enabled=row.enabled===1?0:1;};
const NAMES=Array.from({length:60},(_,i)=>`${'가나다라마바사아자차'[i%10]}${'파하타카자차'[Math.floor(i/10)]} 초월뷁포`);
// Every table, list and switch gets another value. Numbers that may have been
// added before are not taken away again by any editor, so they are separate.
function edit(s,names=NAMES){
 find(s.units,2).hp+=100;find(s.units,1).armor+=50;find(s.pilots,10).agi=199;find(s.weapons,6).requiredMorale=110;find(s.weapons,20).attack+=10;
 s.upgradeCosts[0].cost+=100;s.terrains[3].defenseBonus=25;
 const reward=s.rewards.find(row=>row.editable&&row.capacity>1);[reward[REWARD_FIELDS[0]],reward[REWARD_FIELDS[2]]]=[reward[REWARD_FIELDS[2]],reward[REWARD_FIELDS[0]]];
 const row=(kind,fits=()=>true)=>s.scenario.rows(kind).find(item=>item.editable&&fits(item));
 row('deployment').x+=1;row('event').turn+=1;row('objective').deadline=30;row('roster',item=>item.initialLevel<90).initialLevel+=1;
 const map=s.scenario.maps.find(item=>item.planes[0]),tiles=map.planes[0].tiles,cell=s.scenario.cell(map.mapIndex,0,0,0);cell.tileId=tiles.find(id=>id!==cell.tileId);
 const named=s.weapons.filter(item=>item.nameEditable&&item.name.length>1&&!item.weaponClone&&!item.cloneEligible);names.forEach((name,i)=>{named[i*7].name=name;});
 for(const rows of [s.collections,s.debugEntries,s.criticalFixes])rows.forEach(flip);
 Object.assign(s.aiPilots[0],{enabled:1,crewEnabled:Number(s.units.some(row=>isAliceUnit(row))),spBase:44,spirit1:3,spiritLevel1:7});
}
function build(s,units){
 for(const preset of units)addUnit(s,preset);
 const own=[addWeapon(s,467,'새 라이플'),addWeapon(s,470,'새 바주카')];find(s.units,5).weaponAdditions=[470,own[0]];find(s.units,9).weaponAdditions=[own[1]];
 for(const row of s.exsBeamPoses)if(row.editable)flip(row);
 s.aiPilots[0].crewEnabled=1;
}
// What differs from the untouched disc, as one line per value.
const edits=(s,clean)=>{
 const preset=carryPreset(s,clean),wanted=item=>item&&typeof item==='object'&&'to' in item?item.to:Object.fromEntries(Object.entries(item??{}).map(([key,value])=>[key,value.to]));
 return Object.entries(PRESET_TABLE_KEYS).flatMap(([kind,key])=>(preset[key]??[]).flatMap(({recordIndex,name,identity,...parts})=>Object.entries(parts)
  .flatMap(([part,item])=>part==='fields'?Object.entries(wanted(item)):[[part,wanted(item)]]).map(([field,to])=>`${kind}:${recordIndex}:${field}=${JSON.stringify(to)}`))).sort();
};
const letters=opened=>opened.view.glyphEntries.map(entry=>entry.unicode).join(''),switches=({view})=>[view.titleLogo.enabled,view.dictionaryPortraits.enabled];
const KINDS=['unit','pilot','weapon','upgrade','terrain','reward','deployment','event','objective','roster','map','collection','debug','critical','alice'];
const openV03=async out=>core.inspectPatchedImage(out.outputBlob,{gameId:'srwf-final',imageKind:'local',targetSize:out.outputBlob.size,targetSha256:out.sha256??await hashNightlyBlob(out.outputBlob)},{});
const UNITS={solo:['s-gundam','ex-s-gundam','sirbine','zwauss','blood-temple'],solo4:['sirbine','blood-temple'],linked:['s-gundam','ex-s-gundam','sirbine'],linked4:['s-gundam','ex-s-gundam','sirbine'],v03:['s-gundam','ex-s-gundam','sirbine']};

for(const name of DISCS)test(`${name}: everything at once, then back to the shipped disc`,{skip:!have(name),timeout:900000},async()=>{
 const opened=await openDisc(name),clean=()=>sessionOf(opened.view),s=clean(),extra={titleLogo:false,dictionaryPortraits:true,glyphEntries:newLetters(opened.view,['뷁'])};
 edit(s);const plain=edits(s,clean());for(const kind of KINDS)assert.ok(plain.some(line=>line.startsWith(`${kind}:`)),kind);
 const first=await reopen(await save(opened,s,extra));
 assert.deepEqual(edits(sessionOf(first.view),clean()),plain);assert.deepEqual([letters(first),...switches(first)],['뷁',false,true]);
 assert.equal((await save(first,sessionOf(first.view))).bytesChanged,0);
 // Units and weapons join the file that was already saved.
 const more=sessionOf(first.view);build(more,UNITS[name]);
 // The first Ex-S of a disc brings the pose of her beam along.
 const wanted=[...edits(more,clean()),...(name==='solo'?['beam:1:enabled=1']:[])].sort();
 const full=await reopen(await save(first,more));assert.deepEqual(edits(sessionOf(full.view),clean()),wanted);assert.ok(full.session.statTables.synced);
 assert.equal((await save(full,sessionOf(full.view))).bytesChanged,0);
 // Every value of the first file set back by hand.
 const target=sessionOf(first.view),back=carryRequest(carryPreset(clean(),target),target);assert.deepEqual(back.skipped,[]);
 const undone=await reopen(await core.exportEditedImage(first.session,{...back.request,glyphEntries:[],titleLogo:true,dictionaryPortraits:false},{}));
 assert.deepEqual(edits(sessionOf(undone.view),clean()),edits(clean(),clean()));assert.deepEqual([letters(undone),...switches(undone)],['',...switches(opened)]);
 // The tables may lie elsewhere than on the shipped disc; the game reads the same rows from them.
 for(const key of ['units','pilots','weapons','terrains','rewards','upgradeCosts','deployments','events','objectives'])assert.deepEqual(undone.view[key],opened.view[key],key);
 assert.ok(undone.session.statTables.synced);
});

// Units and weapons may get other numbers on the next disc, and the pose comes with an Ex-S.
const NEW=['unit','weapon','beam'],numbers=lines=>lines.filter(line=>!NEW.some(kind=>line.startsWith(`${kind}:`)));
// A disc with the Fourth units takes the edits of a v0.3 disc that has them too.
const CARTRIDGE=process.env.SRWF_GOLDEN_SRW4_ROM,fourth=name=>name==='solo4';
for(const name of SOLO)test(`v0.3 to ${name} to the F-linked discs`,{skip:!have('v03',name,...LINKED)||fourth(name)&&(!CARTRIDGE||!existsSync(CARTRIDGE)),timeout:1800000},async()=>{
 const old=await openDisc('v03'),s=sessionOf(old.view),own=NAMES.slice(0,6); // v0.3 has less room for names
 if(fourth(name)){
  await core.attachSrw4EditorSource(old.session,await core.prepareSrw4EditorSource(await openAsBlob(CARTRIDGE)));
  Object.assign(s,planSrw4UnusedImport(s.units,s.weapons,'srwf-final'));
 }
 edit(s,own);build(s,fourth(name)?['sirbine']:UNITS.v03);
 const edited=await openV03(await save(old,s,{titleLogo:true,dictionaryPortraits:true,glyphEntries:newLetters(old.view,['뷁'])}));
 const solo=await openDisc(name),target=sessionOf(solo.view),glyphEntries=newLetters(solo.view,[...letters(edited)]),{request,skipped}=carryRequest(carryPreset(carrySession(edited.view),target),target,{glyphEntries});
 assert.deepEqual(skipped,[]);assert.deepEqual(carryLeftovers(edited.view),[]);
 const moved=await reopen(await core.exportEditedImage(solo.session,{...request,dictionaryPortraits:true,titleLogo:false},{}));
 const names=view=>view.weapons.map(row=>row.name).filter(text=>text?.startsWith('새 ')||own.includes(text)).sort(),built=view=>view.units.flatMap(row=>row.construction&&!['g-cruiser','s-g-cruiser'].includes(row.construction.preset)?[row.construction.preset]:[]).sort();
 assert.equal(names(moved.view).length,own.length+2);assert.deepEqual(names(moved.view),names(edited.view));assert.equal(letters(moved),'뷁');
 const plain=numbers(edits(sessionOf(moved.view),sessionOf(solo.view)));assert.deepEqual(plain.map(line=>line.split(':')[0]).filter((kind,i,all)=>all.indexOf(kind)===i).sort(),KINDS.filter(kind=>!NEW.includes(kind)).sort());
 for(const linkedName of LINKED){
  const linked=await openDisc(linkedName),plan=planLinkedCarry(moved.view,linked.view,SOLO_TERRAIN_BASE);assert.deepEqual(plan.left,[],linkedName);
  const last=await reopen(await core.exportEditedImage(linked.session,plan.request,{}));
  assert.deepEqual(names(last.view),names(edited.view));assert.deepEqual([letters(last),...switches(last)],['뷁',false,true]);assert.ok(last.session.statTables.synced);
  // The linked discs ship these two on, as this file has them.
  const kept=numbers(edits(sessionOf(last.view),sessionOf(linked.view))),shared=line=>!/^(critical|collection|alice):/.test(line);
  assert.deepEqual(kept.filter(shared),plain.filter(shared));assert.deepEqual([last.view.criticalFix.enabled,last.view.collectionUnlock,last.view.alice.crew.spBase],[true,true,44]);
  assert.ok(built(last.view).filter(preset=>preset==='sirbine').length>=built(moved.view).filter(preset=>preset==='sirbine').length);
  assert.equal((await save(last,sessionOf(last.view))).bytesChanged,0);
 }
});
