// Edits that move between the discs. Every session gets one edit in each kind
// of field the editor has, and moves to each other disc by the ways the page
// has for it: a JSON file, the move of a v0.3 image and the F link. Whatever an
// edit is, it arrives with its value or the list names it; nothing is lost
// without a word, and the numbers of the list add up.
import test from 'node:test';import assert from 'node:assert/strict';
import {addUnit,addWeapon,asset,core,discBlob,find,have,inspectBlob,openDisc,replaceRow,requestFor,sessionOf} from './helpers/nightly-golden.mjs';
const {applyPreset,buildPreset,parsePreset,serializePreset}=await asset('editor-preset.mjs'),{carryPreset}=await asset('editor-carry.mjs'),{planLinkedCarry}=await asset('nightly-linked-carry.mjs'),
 {SOLO_TERRAIN_BASE}=await asset('nightly-editor-profiles.mjs'),{NIGHTLY_TERRAIN_ROWS}=await asset('nightly-terrain-rows.mjs'),{NIGHTLY_SRW4_ROWS}=await asset('nightly-srw4-profile.mjs'),
 {outputSwitchRows,sessionFieldsFor}=await asset('editor-session-rows.mjs'),{encodeEditorText}=await asset('editor-text-codec.mjs'),{encodeObjectiveRule}=await asset('editor-scenario-criteria.mjs'),
 {planSrw4UnusedImport}=await asset('editor-srw4-unused.mjs'),{nightlySrw4IconId}=await asset('editor-srw4-nightly-map.mjs'),{leaveUnidentified}=await asset('editor-migration.mjs'),{isAliceUnit}=await asset('editor-alice-targets.mjs');

const TABLE={unit:'units',pilot:'pilots',weapon:'weapons',upgrade:'upgradeCosts',reward:'rewards',terrain:'terrains',collection:'collections',debug:'debugEntries',critical:'criticalFixes',beam:'exsBeamPoses',alice:'aiPilots'},
 SCENARIO={deployment:'deployments',event:'events',objective:'objectives',roster:'rosterLevels',dialogue:'dialogues',map:'mapCells'},KINDS=[...Object.keys(TABLE),...Object.keys(SCENARIO)];
const rowsOf=(s,kind)=>TABLE[kind]?s[TABLE[kind]]:s.scenario.rows(kind);
const SPIRITS=[3,5,7,9,10,11,12,13];
// Another value the field takes.
function other(s,kind,field,row){
 const value=row[field];
 if(typeof value==='boolean')return !value;
 if(['enabled','crewEnabled','objectivePriority'].includes(field)||field.endsWith('Join'))return 1-value;
 if(field==='name')return '새 이름';
 if(kind==='weapon'&&field==='terrain')return value===255?239:255;
 if(field==='requiredSkill')return s.weapons.find(item=>item.requiredSkill&&item.requiredSkill!==value).requiredSkill;
 if(/^ability[1-4]$/.test(field))return value===2?3:2;
 if(/^spirit[1-6]$/.test(field))return SPIRITS.find(id=>![1,2,3,4,5,6].some(slot=>row[`spirit${slot}`]===id));
 if(/Rule[1-3]$/.test(field))return encodeObjectiveRule('turn','ge',40+Number(field.at(-1)));
 if(field==='rewardSelector')return value===255?1:255;
 return value>1?value-1:value+1;
}
const levels=list=>list.map(({id,level})=>[id,level]),earlier=list=>list.map((item,i)=>i?item:{...item,level:item.level>1?item.level-1:item.level+1});
// Edits the session and returns what has to arrive: { kind, id, name, field, value }.
function editEverything(s){
 const edits=[],note=(kind,row,field,value=row[field])=>edits.push({kind,id:row.recordIndex,name:row.name,field,value});
 for(const kind of KINDS){
  const used=new Set(),rows=rowsOf(s,kind).filter(row=>row.editable!==false&&row.statsValid!==false&&!row.construction&&!row.weaponClone&&!(kind==='terrain'&&NIGHTLY_TERRAIN_ROWS.includes(row.recordIndex)));
  // An event at the player's phase has one turn condition only: a test of its own.
  if(kind!=='dialogue')for(const field of sessionFieldsFor(kind).filter(name=>name!=='eventPhase')){
   const known=rows.filter(row=>Number.isInteger(row.original?.[field])||['string','boolean'].includes(typeof row.original?.[field]));
   const row=known.find(item=>!used.has(item.recordIndex)&&!(item.recordIndex<20&&['unit','weapon'].includes(kind))&&!item.abilityLocks?.slots.length)??known[0];
   if(!row)continue;
   used.add(row.recordIndex);row[field]=other(s,kind,field,row);note(kind,row,field);
  }
 }
 for(const id of NIGHTLY_TERRAIN_ROWS){const row=find(s.terrains,id);row.hpRecovery=33;note('terrain',row,'hpRecovery');}
 // The title logo and the dictionary are switches in the same table as the collections.
 for(const row of s.collections.slice(1)){row.enabled=1-row.enabled;note('collection',row,'enabled');}
 const skilled=s.pilots.find(row=>row.skillEditable&&row.specialAbilities.length&&!edits.some(edit=>edit.kind==='pilot'&&edit.id===row.recordIndex));
 skilled.specialAbilities=earlier(skilled.specialAbilities);note('pilot',skilled,'specialAbilities',levels(skilled.specialAbilities));
 const spirited=s.pilots.find(row=>row.spirits?.length&&row.editable&&row!==skilled&&!edits.some(edit=>edit.kind==='pilot'&&edit.id===row.recordIndex));
 spirited.spirits=earlier(spirited.spirits);note('pilot',spirited,'spirits',levels(spirited.spirits));
 const map=s.scenario.maps[0],cell=s.scenario.cell(map.mapIndex,0,1,1);cell.tileId=map.planes[0].tiles.find(tile=>tile!==cell.tileId);note('map',cell,'tileId');
 // An added unit and a copy of a weapon, and the rows that name them by number.
 const copy=find(s.weapons,addWeapon(s,467,'새 무기 가'));copy.attack=4321;note('weapon',copy,'attack');
 const unit=find(s.units,addUnit(s,'sirbine'));unit.hp=5555;note('unit',unit,'hp');
 find(s.units,2).weaponAdditions=[copy.recordIndex];note('unit',find(s.units,2),'weaponAdditions');
 const objective=s.scenario.rows('objective').find(row=>row.criteriaEditable&&!edits.some(edit=>edit.id===row.recordIndex));
 objective.defeatRule3=encodeObjectiveRule('unitKind','present',unit.recordIndex,{gameId:'srwf-final',unitCount:s.units.length});note('objective',objective,'defeatRule3');
 return edits;
}
const added=(s,kind)=>kind==='unit'?s.units.find(row=>row.construction?.preset==='sirbine'&&row.hp===5555):s.weapons.find(row=>row.weaponClone&&row.attack===4321);
// Every edit, by where it went: 'moved', 'listed', or the edit itself when it is nowhere.
function lost(edits,s,list){
 return edits.filter(({kind,id,name,field,value})=>{
  const own=kind==='unit'&&value===5555||kind==='weapon'&&value===4321,row=own?added(s,kind):rowsOf(s,kind).find(item=>item.recordIndex===id);
  // A saved disc has the added weapon in the unit's own list and the tile in its map.
  const now=kind==='map'?s.scenario.tile(...id.split(':').map(Number)):field==='weaponAdditions'?row.weaponAdditions?.length?row.weaponAdditions:[row.weaponList.entries.at(-1).weaponIndex]
   :Array.isArray(row?.[field])?levels(row[field]):row?.[field];
  const wanted=field==='weaponAdditions'?[added(s,'weapon')?.recordIndex]:kind==='objective'&&value>0x7fff?value&1|0x8000|added(s,'unit')?.recordIndex<<1:value;
  const moved=JSON.stringify(now)===JSON.stringify(wanted),listed=list.some(item=>item.kind===kind&&item.recordIndex===id&&(!own||item.name===name)&&(own||item.field===field||item.field==='skills'&&field==='specialAbilities'));
  return moved===listed;
 }).map(({kind,name,field})=>`${kind} ${name} ${field}`);
}
// As the page hands its rows to the preset module.
const planned=(s,v03)=>({...s,...Object.fromEntries(Object.entries(SCENARIO).map(([kind,key])=>[key,s.scenario.rows(kind)])),nativeReady:v03||s.units.some(row=>row.srw4Native),
 validateText:(kind,row,text)=>({valid:kind==='weapon'&&row.nameEditable===true&&encodeEditorText(text,{gameId:'srwf-final',maxBytes:32,glyphMap:new Map(s.glyphMap??[])}).length>0})});
const fileOf=(s,view)=>parsePreset(serializePreset(buildPreset({gameId:'srwf-final',releaseId:s.releaseId},Object.fromEntries(KINDS.map(kind=>[kind,rowsOf(s,kind)])),view.linkedDisc?{shippedUnits:NIGHTLY_SRW4_ROWS.unit}:{})),{gameId:'srwf-final'});
// A file of another version has to say what each entry is, both switches included.
function load(file,s,v03=false){
 file=leaveUnidentified(file,s.releaseId);
 s.scenario.preparePreset(file);
 const {plan,applied}=applyPreset(file,planned(s,v03),'all'),{counts}=plan;
 assert.equal(counts.apply+counts.conflict+counts.same+counts.skip,plan.items.length);assert.equal(applied,counts.apply+counts.conflict);
 return plan.items.filter(item=>item.status==='skip');
}
// `+4`: with the Fourth units added in this session, as after connecting the cartridge.
const opened=new Map();
async function fresh(name){
 const disc=name.replace('+4','');if(!opened.has(disc))opened.set(disc,await openDisc(disc));
 const {view}=opened.get(disc),s=sessionOf(view);
 // The page shows both switches on every disc; a moved v0.3 disc leaves its plain title logo out.
 s.collections=[s.collections[0],...outputSwitchRows(Object.fromEntries(['titleLogo','dictionaryPortraits'].map(key=>[key,{enabled:view[key].enabled,original:view[key].enabled}])))];
 if(name.endsWith('+4')){
  const plan=planSrw4UnusedImport(s.units,s.weapons,'srwf-final',disc==='v03'?{}:{iconId:nightlySrw4IconId});
  for(const row of plan.units)replaceRow(find(s.units,row.recordIndex),row);for(const row of plan.weapons)replaceRow(find(s.weapons,row.recordIndex),row);
 }
 return {s,view,session:opened.get(disc).session};
}
const ALL=['solo','solo4','linked','linked4','v03'],SIDES=[...ALL,'solo+4','v03+4'],F=name=>name.startsWith('linked'),FOURTH=name=>F(name)||name.endsWith('4'),PRESETS=Object.values(NIGHTLY_SRW4_ROWS.unit),COPIES=Object.keys(NIGHTLY_SRW4_ROWS.weapon);
for(const from of SIDES)test(`${from}: a JSON file loses nothing on any other disc`,{skip:!have(...ALL)},async()=>{
 const {s,view}=await fresh(from),edits=editEverything(s),file=fileOf(s,view);
 assert.ok(edits.length>120,'an edit in every kind of field');
 for(const to of SIDES.filter(name=>name!==from)){
  const {s:target}=await fresh(to),list=load(file,target,to==='v03'),label=`${from} to ${to}`;
  assert.deepEqual(lost(edits,target,list),[],label);
  // The terrain cells that F uses for something else cannot follow, and v0.4
  // without the cartridge cannot draw the units that came from it.
  // Of the F-linked disc's own ones only the unit of the added one's kind is in the file.
  const native=FOURTH(from)&&to==='solo'?F(from)?1:PRESETS.length+COPIES.length:0;
  // ALICE goes on board where one of her units is, or comes with the file.
  const alone=target.units.some(isAliceUnit)||F(from)?0:edits.filter(edit=>edit.kind==='alice').length;
  assert.deepEqual(list.map(item=>item.reason).sort(),[...Array(to==='v03'?alone:0).fill('alice-alone'),...Array(native+(to==='v03'?0:alone)).fill('cartridge'),...Array(F(from)===F(to)?0:NIGHTLY_TERRAIN_ROWS.length-1).fill('terrain-use')],label);
  // Alone it is the one of its kind the other disc has; next to that one it stays a second.
  assert.equal(target.units.filter(row=>row.construction?.preset==='sirbine').length,FOURTH(from)&&to!=='solo'?2:1,label);
 }
});
test('the phase of an event follows with its condition',{skip:!have('solo','linked')},async()=>{
 const {s,view}=await fresh('solo'),{s:target}=await fresh('linked'),wanted={eventPhase:1,eventJoin:0,eventRule1:encodeObjectiveRule('turn','eq',5),eventRule2:0,eventRule3:0},event=s.scenario.rows('event').find(row=>row.eventPhaseEditable);
 Object.assign(event,wanted);assert.deepEqual(load(fileOf(s,view),target),[]);
 const moved=target.scenario.rows('event').find(row=>row.recordIndex===event.recordIndex);assert.deepEqual(Object.fromEntries(Object.keys(wanted).map(key=>[key,moved[key]])),wanted);
});
test('a JSON file saves on another disc under its new numbers',{skip:!have(...ALL),timeout:300000},async()=>{
 const {s,view}=await fresh('solo');editEverything(s);const file=fileOf(s,view);
 for(const to of ['solo4','linked4']){const {s:target,session}=await fresh(to);load(file,target);await core.preflightEditedImage(session,requestFor(target),{});}
});
test('too few places: the list names what stays behind by its own name, with the number of places',{skip:!have('solo','linked')},async()=>{
 const {s,view}=await fresh('solo'),{s:target}=await fresh('linked');
 for(let i=0;i<13;i++)addUnit(s,'zwauss');
 const copies=[...'가나다라마바사아자차카타'].map(letter=>`새 무기 ${letter}`);const numbers=copies.map(name=>addWeapon(s,467,name));
 find(s.units,2).weaponAdditions=[numbers[1]];
 const list=load(fileOf(s,view),target),of=reason=>list.filter(item=>item.reason===reason);
 // One of the thirteen is the unit the disc ships, and ten numbers are free there.
 assert.deepEqual(of('no-unit-place').map(item=>[item.name,item.places.free,item.places.wanted]),Array(2).fill([find(s.units,430).name,10,12]));
 // Nine copies keep their numbers, the first of the others takes the last free one.
 assert.deepEqual(of('no-weapon-place').map(item=>[item.name,item.places.free,item.places.wanted]),copies.slice(1,3).map(name=>[name,10,12]));
 assert.deepEqual(of('weapon-lost').map(item=>[item.recordIndex,item.about]),[[2,copies[1]]]);
 assert.equal(list.length,5);assert.equal(target.units.filter(row=>row.construction).length,17);
});
test('without the cartridge no Fourth unit comes from a JSON file, and none is asked for',{skip:!have('solo','linked')},async()=>{
 const {s,view}=await fresh('linked'),{s:target}=await fresh('solo');
 find(s.units,1).hp+=100;assert.deepEqual(load(fileOf(s,view),target),[]);assert.equal(target.units.filter(row=>row.construction).length,0);
 find(s.units,434).hp=5555;const list=load(fileOf(s,view),target);
 assert.deepEqual(list.map(item=>[item.name,item.reason]),[[find(s.units,434).name,'cartridge']]);assert.equal(target.units.filter(row=>row.construction).length,0);
});
for(const [from,to] of [['v03','solo'],['solo','linked']])test(`${from}: the saved disc moves to ${to} without a loss`,{skip:!have(...ALL),timeout:600000},async()=>{
 const {s,session}=await fresh(from),edits=editEverything(s);
 addUnit(s,'s-gundam'); // ALICE is on now and rides one.
 const written=await core.exportEditedImage(session,requestFor(s,{criticalFix:s.criticalFixes[0].enabled===1}),{});
 const {view}=from==='v03'?await core.inspectPatchedImage(written.outputBlob,{gameId:'srwf-final',imageKind:'local',targetSize:written.outputBlob.size,targetSha256:written.sha256},{}):await inspectBlob(written.outputBlob,written.sha256);
 if(to==='solo'){
  const {s:target}=await fresh(to),list=load(parsePreset(serializePreset(carryPreset(sessionOf(view),target)),{gameId:'srwf-final'}),target);
  assert.deepEqual([lost(edits,target,list),list],[[],[]]);return;
 }
 const {view:clean,session:linked}=await fresh(to),{request,left}=planLinkedCarry(view,clean,SOLO_TERRAIN_BASE),moved=await core.exportEditedImage(linked,request,{});
 const again=sessionOf((await inspectBlob(moved.outputBlob,moved.sha256)).view);
 const list=left.map(item=>({...item,...NIGHTLY_TERRAIN_ROWS.map(id=>find(s.terrains,id)).filter(row=>row.name===item.name&&!item.kind).map(row=>({kind:'terrain',recordIndex:row.recordIndex,field:'hpRecovery'}))[0]}));
 assert.deepEqual(lost(edits,again,list),[]);
});
