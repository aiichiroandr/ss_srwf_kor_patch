// v0.4 keeps the unit, pilot and weapon tables twice more, in ZZFSTAT.BIN. Both
// copies follow from TSR.BIN: whatever the editor changes, in whatever order, a
// disc has the copies that belong to it, opens again, and gets F's own numbers
// back together with the shipped ones. No other byte is accepted there.
import assert from 'node:assert/strict';
import test from 'node:test';
import {existsSync,openAsBlob} from 'node:fs';
import {addUnit,addWeapon,asset,core,DISCS,find,have,inspectBlob,openDisc,reopen,requestFor,sessionOf} from './helpers/nightly-golden.mjs';

const stat=await asset('nightly-stat-tables.mjs'),{STAT_BASE}=await asset('nightly-stat-base.mjs'),{planLinkedCarry}=await asset('nightly-linked-carry.mjs'),{SOLO_TERRAIN_BASE}=await asset('nightly-editor-profiles.mjs'),
 {findUnsavedEdit}=await asset('editor-reopen-check.mjs'),{EDITOR_FIELD_BOUNDS,EDITOR_SCREEN_FIELD_LIMITS}=await asset('editor-fields.mjs'),{WEAPON_REQUIRED_SKILL_EDIT_IDS}=await asset('editor-facts.mjs'),
 {planSrw4UnusedImport}=await asset('editor-srw4-unused.mjs'),{nightlySrw4IconId}=await asset('editor-srw4-nightly-map.mjs');
const LINKED=DISCS.filter(name=>name.startsWith('linked')),{TABLE_BYTES}=stat,view=bytes=>new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
const same=(a,b,label)=>assert.ok(Buffer.from(a).equals(Buffer.from(b)),label);

// Small tables of the same form. F has its own hp, weapon list, ammunition count,
// skills and protagonist lists; `f` and `final` are the records of both copies.
const START=200,rowAt=(table,id)=>id*4+view(table).getInt32(id*4);
function lay(rows,length=rows.length*4+rows.reduce((n,row)=>n+row.length,0)){const out=new Uint8Array(length);let at=rows.length*4;rows.forEach((row,id)=>{view(out).setInt32(id*4,at-id*4);out.set(row,at);at+=row.length;});return out;}
const unitRow=(id,hp,weapons,counters=0)=>{const row=new Uint8Array(50+weapons.length*4);row[0]=id;view(row).setUint16(36,hp);row.set([weapons.length,counters],46);weapons.forEach((weapon,i)=>row.set([i<<3,weapon,0,0],48+i*4));return row;};
const pilotRow=(id,pairs,room=8)=>{const head=id>=308?0:23,row=new Uint8Array(head+room*2);if(head)row[0]=id&255;pairs.forEach((pair,i)=>row.set(pair,head+i*2));return row;};
function tables(){
 const units=[unitRow(0,10,[1]),unitRow(1,1000,[3,4]),unitRow(2,1000,[5,6,7]),unitRow(3,900,[8])],weapons=Array.from({length:12},(_,id)=>{const row=new Uint8Array(17);row[0]=id;row[6]=50+id;return row;});
 const pilots=Array.from({length:312},(_,id)=>pilotRow(id,id>=308?[[4,1],[5,9]]:[[3,1],[40,10]]));
 const f={units:[...units],pilots:[...pilots],weapons:[...weapons]};
 // The count of ammunition is wrong for the list, as on the shipped disc.
 f.units[1]=unitRow(1,777,[3,4]);f.units[2]=unitRow(2,1000,[5,6],2);f.pilots[7]=pilotRow(7,[[3,1],[41,12]]);f.pilots[309]=pilotRow(309,[[9,1],[4,3]]);f.weapons[5]=weapons[5].slice();f.weapons[5][6]=99;
 const kinds=['units','pilots','weapons'],parts=kinds.map(kind=>lay({units,pilots,weapons}[kind])),tsr=new Uint8Array(START+TABLE_BYTES+16),file=new Uint8Array(stat.STAT_FILE_BYTES);let at=START;
 parts.forEach((part,i)=>{view(tsr).setInt32((27+i)*4,at-(27+i)*4);tsr.set(part,at);at+=part.length;});view(tsr).setInt32(120,at-120);
 for(const [cell,value] of [[0,0x53525831],[4,96],[16,1],[20,4096],[24,4096+TABLE_BYTES],[28,TABLE_BYTES],[52,302],[56,303]])view(file).setUint32(cell,value);
 const window=tsr.subarray(START,START+TABLE_BYTES);stat.tableF(file).set(window);stat.tableFinal(file).set(window);
 let to=0;kinds.forEach((kind,i)=>{stat.tableF(file).set(lay(f[kind],parts[i].length),to);to+=parts[i].length;});
 stat.writeHeader(file,stat.geometry(tsr),tsr);
 return {tsr,file,spans:stat.geometry(tsr).spans};
}
// The bytes of a record in one of the three tables, from TSR.BIN or from a copy.
const recordOf=(window,span,id)=>{const table=window.subarray(...span);return table.subarray(rowAt(table,id));};

test('the F copy follows from TSR.BIN: its own values where Final has the shipped ones, the edited ones elsewhere',()=>{
 const {tsr,file,spans}=tables(),base=stat.createStatBase(file,tsr);
 assert.ok(stat.inspectStatFile(file,tsr,base).synced);
 const edited=change=>{const next=tsr.slice(),window=next.subarray(START);change((kind,id)=>recordOf(window,spans[kind],id));return next;};
 const sync=(from,to)=>{const next=stat.syncStatFile(from,to,base);assert.ok(stat.inspectStatFile(next,to,base).synced);return next;},copy=(next,kind,id)=>recordOf(stat.tableF(next),spans[kind],id);
 // Numbers: each on its own. The unit's hp is F's again as soon as Final's is.
 const numbers=edited(row=>{view(row('units',1)).setUint16(36,1100);view(row('units',1)).setUint16(28,60);row('weapons',5)[7]=1;}),one=sync(file,numbers);
 assert.equal(view(copy(one,'units',1)).getUint16(36),1100);assert.equal(copy(one,'weapons',5)[6],99);assert.equal(copy(one,'weapons',5)[7],1);
 const half=sync(one,edited(row=>view(row('units',1)).setUint16(28,60)));
 assert.deepEqual([view(copy(half,'units',1)).getUint16(36),view(copy(half,'units',1)).getUint16(28)],[777,60]);
 // Lists: a changed one replaces F's, as a whole.
 const lists=edited(row=>{row('units',2)[49]=9;row('pilots',7)[25]=42;row('pilots',309)[0]=6;}),two=sync(file,lists);
 assert.deepEqual([...copy(two,'units',2).subarray(46,62)],[3,0,0,9,0,0,8,6,0,0,16,7,0,0,0,0]);
 assert.deepEqual([...copy(two,'pilots',7).subarray(23,28)],[3,1,42,10,0]);assert.deepEqual([...copy(two,'pilots',309).subarray(0,5)],[6,1,5,9,0]);
 // The order of the edits leaves no trace, and the shipped values bring the shipped file back.
 same(sync(one,lists),two);same(sync(two,numbers),one);same(sync(two,tsr),file);same(sync(half,tsr),file);
 // Nothing else is accepted: neither a used byte nor a free one.
 for(const next of [file,one,two])for(const at of [4096+rowAt(stat.tableF(next),1)+36,4096+rowAt(stat.tableF(next),2)+47,4096+spans.pilots[0]+rowAt(stat.tableF(next).subarray(spans.pilots[0]),309),4096+TABLE_BYTES-1,4096+TABLE_BYTES+500,stat.STAT_FILE_BYTES-1]){
  const wrong=next.slice();wrong[at]^=1;assert.equal(stat.inspectStatFile(wrong,next===file?tsr:next===one?numbers:lists,base).synced,false,`byte ${at}`);
 }
});
test('a difference that the table cannot name is not turned into one',()=>{
 const {tsr,file,spans}=tables();recordOf(stat.tableF(file),spans.units,1)[3]^=1;
 assert.throws(()=>stat.createStatBase(file,tsr),{code:'EDITOR_STAT_TABLES_INVALID'});
});

// Every value the editor may write, from the ranges of its fields: each pass gives
// all fields of a record another allowed value, and together they touch every bit.
const GRADES=Object.fromEntries(['ground','sea','air','space'].map(field=>[field,[0,4]])),LIMITS={unit:{...EDITOR_SCREEN_FIELD_LIMITS.unit,...GRADES},pilot:GRADES,weapon:{...EDITOR_SCREEN_FIELD_LIMITS.weapon,ammo:[1,255],requiredMorale:[0,150]}};
const SKILLS=WEAPON_REQUIRED_SKILL_EDIT_IDS['srwf-final'],PASSES=18;
function everyEdit(shown,request,readOnly,kind,pass){
 const rows=new Map(shown[kind+'s'].map(row=>[row.recordIndex,row])),plain=shown.weapons.filter(row=>!row.ammo&&row.recordIndex>1&&row.recordIndex<1300).map(row=>row.recordIndex),spread=Array.from({length:11},(_,bit)=>plain.find(id=>id>>bit===1)??plain[bit]);
 const value=(row,field,old)=>{
  const bounds=EDITOR_FIELD_BOUNDS[kind][field],[low,high]=LIMITS[kind][field]??bounds,locked=shown.lockedUnitAbilityIds;
  if(bounds==='boolean')return pass%2?!old:old;
  if(/^weapon\d/.test(field))return row.weaponList.placeholder?old:spread[(pass+Number(field.slice(6)))%spread.length];
  if(field==='requiredSkill')return SKILLS[pass%SKILLS.length];
  if(field==='ammo'&&!old)return old;
  const next=pass===0?low:pass===1?high:old^1<<pass-2;
  if(/^ability/.test(field)&&(locked.includes(next)||[1,2,3,4].some(i=>locked.includes(row['ability'+i]))))return old;
  return next<low||next>high?old:next;
 };
 const levels=old=>old.map(item=>({...item,level:pass?99:1})),spirits=old=>{const other=Array.from({length:core.SPIRIT_EDIT_RANGE.max},(_,i)=>i+1).filter(id=>!old.some(item=>item.id===id));return pass<2?levels(old):old.map((item,i)=>({...item,id:other[pass*7+i]??item.id}));};
 return request[kind+'Edits'].map(edit=>{
  const {recordIndex,fields,...lists}=edit,row=rows.get(recordIndex);
  if(readOnly[kind].has(recordIndex))return edit;
  return {recordIndex,fields:row.statsValid===false?fields:Object.fromEntries(Object.entries(fields).map(([field,old])=>[field,value(row,field,old)])),
   ...(lists.spirits?{spirits:spirits(lists.spirits)}:{}),...(lists.specialAbilities?{specialAbilities:pass<2?levels(lists.specialAbilities):lists.specialAbilities.slice(pass%2)}:{})};
 });
}
for(const name of DISCS)test(`${name}: what the editor may write is what the identity of a disc leaves out`,{skip:!have(name),timeout:600000},async()=>{
 const {session,view:shown}=await openDisc(name),{decoded,root,readOnly,storedDecoded,statTables}=session,request=requestFor(sessionOf(shown)),written=new Uint8Array(decoded.length),mask=new Uint8Array(decoded.length);
 if(name!=='solo4')assert.deepEqual(stat.createStatBase(statTables.bytes,storedDecoded),STAT_BASE);
 const write={unit:[27,(bytes,edits)=>core.updateUnitRecords(bytes,edits,readOnly.unit,root[29].bytes)],pilot:[28,(bytes,edits)=>core.updatePilotRecords(bytes,edits,readOnly.pilot,'srwf-final')],weapon:[29,(bytes,edits)=>core.updateWeaponRecords(bytes,edits,readOnly.weapon,'srwf-final')]};
 // Only here do the tables of the file lie as the writers see them.
 const own=stat.syncStatFile(statTables.bytes,storedDecoded,STAT_BASE),plain=name==='solo';let file=own;
 for(let pass=0;pass<PASSES;pass++){
  const next=storedDecoded.slice();
  for(const [kind,[segment,update]] of Object.entries(write)){
   const {start,bytes}=root[segment],changed=bytes.slice();update(changed,everyEdit(shown,request,readOnly,kind,pass));
   for(let i=0;i<bytes.length;i++)written[start+i]|=changed[i]^bytes[i];
   if(plain)next.set(changed,start);
  }
  file=stat.syncStatFile(file,next,STAT_BASE);
 }
 // The F copy has no loose byte at all: with the shipped tables it is the shipped file again.
 same(stat.syncStatFile(file,storedDecoded,STAT_BASE),own);
 for(const [start,length,bits] of core.editorDecodedMasks(root,'srwf-final',{weaponPostMove:true}))for(let i=0;i<length;i++)mask[start+i]|=bits;
 const count={unit:0,pilot:0,weapon:0};
 for(const [kind,[segment]] of Object.entries(write))for(const {recordIndex,start,end} of core.dataRecordOffsets(root[segment].bytes,1).records)for(let i=start;i<end;i++){
  const at=root[segment].start+i;assert.equal(written[at]&~mask[at],0,`${kind} #${recordIndex} +${i-start} can be written, but is part of the identity`);
  if(written[at])count[kind]++;
 }
 assert.ok(count.unit>12000&&count.pilot>9000&&count.weapon>14000,JSON.stringify(count));
 for(const {recordIndex,start} of core.dataRecordOffsets(root[28].bytes,1).records)if(recordIndex>=308&&recordIndex<=311)for(let i=0;i<12;i++)assert.ok(written[root[28].start+start+i],`protagonist list #${recordIndex} +${i}`);
});

// Real files. `edit` changes a row in place and says whether it did.
const known=row=>row.editable&&row.weaponList?.status==='known'&&!row.weaponList.placeholder;
const JOBS=[
 ...Array.from({length:8},(_,i)=>['units',`weapon slots ${i+1} and ${i+9}`,(row,s)=>known(row)&&[i+1,i+9].filter(slot=>{
  const id=row['weapon'+slot],fits=item=>item.recordIndex>1&&item.recordIndex<1300&&item.editable&&!item.ammo&&!item.mapType,other=Number.isInteger(id)&&(s.weapons.find(item=>item.recordIndex>id&&fits(item))??s.weapons.find(fits));
  if(other)row['weapon'+slot]=other.recordIndex;
  return Boolean(other);
 }).length>0]),
 ['pilots','spirit commands',row=>row.editable&&row.spirits?.length>0&&row.spirits.map(item=>{
  const id=Array.from({length:core.SPIRIT_EDIT_RANGE.max},(_,i)=>i+1).find(value=>!row.spirits.some(other=>other.id===value)),free=item.eventFlag==null&&item.level>=1&&item.level<=99;
  if(free)item.id=id;
  return free;
 }).some(Boolean)],
 ...['spirits','specialAbilities'].map(list=>['pilots',`levels of ${list}`,row=>row.editable&&row[list]?.length>0&&row[list].map(item=>{const free=item.eventFlag==null&&item.level>=1&&item.level<=99;if(free)item.level+=item.level>50?-1:1;return free;}).some(Boolean)]),
 // The screen keeps the skills that come with an event.
 ['pilots','skills taken away',row=>{const kept=row.specialAbilities?.filter(item=>item.eventFlag!=null);return row.editable&&kept?.length<row.specialAbilities?.length&&(row.specialAbilities=kept,true);}],
];
// Many rows go into one disc; only when they do not fit together are they halved.
async function sweep(opened,open,[rows,label,change],numbers=null){
 const s=sessionOf(opened.view),ids=s[rows].filter(row=>(!numbers||numbers.includes(row.recordIndex))&&change(row,s)).map(row=>row.recordIndex);
 if(!ids.length)return [];
 const request=requestFor(s);let out;
 try{out=await core.exportEditedImage(opened.session,request,{});}
 catch(error){
  if(ids.length<2||!['EDITOR_TSR_GROWTH_UNSUPPORTED','EDITOR_STAT_TABLES_FULL','EDITOR_STORAGE_INVALID'].includes(error.code))throw error;
  const half=ids.length>>1;return [...await sweep(opened,open,[rows,label,change],ids.slice(0,half)),...await sweep(opened,open,[rows,label,change],ids.slice(half))];
 }
 await open(out,request,label);
 return ids;
}
const check=async(out,request,label)=>{const {session,view:shown}=await reopen(out);assert.ok(session.statTables.synced,label);assert.equal(findUnsavedEdit(request,shown),null,label);return shown;};
for(const name of LINKED)test(`${name}: every weapon list, spirit command and skill list can be changed and the disc opens again`,{skip:!have(name),timeout:1800000},async()=>{
 const opened=await openDisc(name),seen={units:new Set(),pilots:new Set()};
 for(const job of JOBS)for(const id of await sweep(opened,check,job))seen[job[0]].add(id);
 const all=(rows,has)=>rows.filter(has).map(row=>row.recordIndex),{units,pilots}=sessionOf(opened.view);
 assert.deepEqual(all(units,row=>known(row)&&row.weaponList.entries.length).filter(id=>!seen.units.has(id)),[]);
 assert.deepEqual(all(pilots,row=>row.editable&&(row.spirits?.length||row.specialAbilities?.length)).filter(id=>!seen.pilots.has(id)),[]);
 for(const id of [308,309,310,311])assert.ok(seen.pilots.has(id));assert.ok(seen.units.has(126));
});
test('the same edits made on the standalone disc open on the F-linked discs',{skip:!have('solo',...LINKED),timeout:3600000},async()=>{
 const opened=await openDisc('solo'),linked=await Promise.all(LINKED.map(openDisc));let discs=0;
 for(const job of JOBS)await sweep(opened,async(out,request,label)=>{
  const shown=await check(out,request,label);
  for(const target of linked){
   const plan=planLinkedCarry(shown,target.view,SOLO_TERRAIN_BASE);assert.deepEqual(plan.left,[],label);
   await check(await core.exportEditedImage(target.session,plan.request,{}),plan.request,label);discs++;
  }
 },job);
 assert.ok(discs>=JOBS.length*LINKED.length);
});
for(const name of DISCS)test(`${name}: values and lists set back by hand bring F's own ones back`,{skip:!have(name),timeout:600000},async()=>{
 const opened=await openDisc(name),{spans}=stat.geometry(opened.session.storedDecoded),shipped=stat.syncStatFile(opened.session.statTables.bytes,opened.session.storedDecoded,STAT_BASE);
 // The first units, pilots and weapon that F ships with other values or lists.
 const own=(kind,has)=>[...new Set(STAT_BASE[kind].values.flatMap(list=>list.filter((_,i)=>i%3===0)))].filter(id=>has(find(opened.view[kind],id))).slice(0,3),lists=(kind,has)=>STAT_BASE[kind].lists.map(([id])=>id).filter(id=>has(find(opened.view[kind],id))).slice(0,3);
 const units=own('units',row=>row?.editable),pilots=own('pilots',row=>row?.editable&&row.statsValid),weapons=own('weapons',row=>row?.editable),armed=[126,...lists('units',row=>row&&known(row))],listed=[308,309,...lists('pilots',row=>row?.editable&&row.spirits?.length)];
 assert.ok(units.length&&pilots.length&&weapons.length&&armed.length>1&&listed.length>2);
 const s=sessionOf(opened.view),weapon=s.weapons.filter(row=>row.editable&&!row.ammo&&!row.mapType&&row.recordIndex>1)[3].recordIndex;
 for(const id of units)Object.assign(find(s.units,id),{hp:find(s.units,id).hp+100,armor:find(s.units,id).armor+50,move:find(s.units,id).move+1,killMoney:find(s.units,id).killMoney+10});
 for(const id of pilots)Object.assign(find(s.pilots,id),{atk:find(s.pilots,id).atk+1,mp:find(s.pilots,id).mp+1});
 for(const id of weapons)find(s.weapons,id).attack+=10;
 for(const id of armed)find(s.units,id).weapon1=weapon;for(const id of listed)find(s.pilots,id).spirits[0].level+=1;
 const request=requestFor(s),edited=await core.exportEditedImage(opened.session,request,{}),shown=await check(edited,request,name),{session:held}=await reopen(edited),f=stat.tableF(held.statTables.bytes);
 assert.equal(view(recordOf(f,spans.units,units[0])).getUint16(36),find(shown.units,units[0]).hp);assert.notDeepEqual([...f],[...stat.tableF(shipped)]);
 const back=requestFor({...sessionOf(opened.view),sessionToken:held.sessionToken}),{session:again}=await reopen(await core.exportEditedImage(held,back,{}));
 same(again.storedDecoded,opened.session.storedDecoded);same(again.statTables.bytes,shipped);
});
// Every kind of standalone disc: as published, saved, and with Fourth's units from the editor.
const cartridge=process.env.SRWF_GOLDEN_SRW4_ROM;
for(const [label,name,fourth] of [['solo','solo'],['solo4','solo4'],['solo with an own Fourth import','solo',true]])test(`${label}: a foreign byte in either copy of the tables is refused`,{skip:!have(name)||fourth&&(!cartridge||!existsSync(cartridge)),timeout:900000},async()=>{
 const opened=await openDisc(name),s=sessionOf(opened.view);
 if(fourth){await core.attachSrw4EditorSource(opened.session,await core.prepareSrw4EditorSource(await openAsBlob(cartridge)));Object.assign(s,planSrw4UnusedImport(s.units,s.weapons,'srwf-final',{iconId:nightlySrw4IconId}));}
 else{addUnit(s,'sirbine');find(s.units,5).weaponAdditions=[addWeapon(s,467,'새 무기')];}
 find(s.units,33).hp+=100;
 const discs=[opened.session.sourceBlob,(await core.exportEditedImage(opened.session,requestFor(s),{})).outputBlob];
 for(const [i,blob] of (fourth?discs.slice(1):discs).entries()){
  const {session:{storedDecoded,statTables:{file,bytes}}}=await inspectBlob(blob),{spans}=stat.geometry(storedDecoded),f=stat.tableF(bytes),at=(kind,id)=>4096+spans[kind][0]+rowAt(f.subarray(...spans[kind]),id);
  for(const [what,byte] of [['picture number of a unit',at('units',5)+3],['hp of a unit',at('units',5)+36],['number of weapons of a unit',at('units',126)+46],['picture of a weapon',at('weapons',20)+3],['protagonist list',at('pilots',309)+1],
   ['a pointer',4096+3],['free room behind the F copy',4096+TABLE_BYTES-3],['the Final copy',4096+TABLE_BYTES+at('units',5)-4096+3],['module code',0x200]]){
   const wrong=bytes.slice();wrong[byte]^=1;const {outputBlob}=await core.rewriteCdUserExtent(blob,file,wrong,{});
   await assert.rejects(inspectBlob(outputBlob,'0'.repeat(64)),error=>/^EDITOR_/.test(error.code),`${i} ${what}`);
  }
 }
});
