import assert from 'node:assert/strict';
import test from 'node:test';
import {addUnit,addWeapon,asset,core,discBlob,DISCS,find,have,inspectBlob,openDisc,reopen,requestFor,sessionOf} from './helpers/nightly-golden.mjs';

const stat=await asset('nightly-stat-tables.mjs'),win=await asset('nightly-stat-window.mjs'),points=await asset('nightly-linked-points.mjs'),
 {alignLinkedSessions,planLinkedCarry}=await asset('nightly-linked-carry.mjs'),{carryPreset,carryRequest}=await asset('editor-carry.mjs'),{diffEditorRows}=await asset('editor-preset.mjs'),
 {SOLO_TERRAIN_BASE}=await asset('nightly-editor-profiles.mjs'),{BATTLE_MUZZLE_POINTS_V5,BATTLE_MUZZLE_POINTS_V7}=await asset('editor-battle-handpoints.mjs');
const view=bytes=>new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength),same=(a,b)=>assert.ok(Buffer.from(a).equals(Buffer.from(b)));
const LINKED=DISCS.filter(name=>name.startsWith('linked'));

// A TSR of the shipped form with four units, 304 pilots and forty weapons, half
// of them equal, and the stat file that belongs to it. F's unit #2 has its own hp.
function tables(){
 const START=200,units=[1,2,3,2].map((weapons,id)=>{const row=new Uint8Array(50+weapons*4);row.fill(id+1,10,19);row[46]=weapons;for(let i=0;i<weapons;i++)row.set([i<<3,i+1,0,0],48+i*4);return row;});
 const pilots=Array.from({length:304},(_,id)=>{const row=new Uint8Array(25);row[0]=id&255;row[4]=id&127;return row;}),weapons=Array.from({length:40},(_,id)=>{const row=new Uint8Array(17);row[0]=id<20?id:99;row[6]=7;return row;});
 const table=(rows,length)=>{const out=new Uint8Array(length??rows.length*4+rows.reduce((n,row)=>n+row.length,0));let at=rows.length*4;rows.forEach((row,id)=>{view(out).setInt32(id*4,at-id*4);out.set(row,at);at+=row.length;});return out;};
 const parts=[table(units,300),table(pilots),table(weapons,2000)],tsr=new Uint8Array(START+stat.TABLE_BYTES+16);let at=START;
 parts.forEach((part,i)=>{view(tsr).setInt32((27+i)*4,at-(27+i)*4);tsr.set(part,at);at+=part.length;});view(tsr).setInt32(120,at-120);
 const file=new Uint8Array(stat.STAT_FILE_BYTES),v=view(file);for(const [cell,value] of [[0,0x53525831],[4,96],[16,1],[20,4096],[24,4096+stat.TABLE_BYTES],[28,stat.TABLE_BYTES],[52,302],[56,303]])v.setUint32(cell,value);
 const window=tsr.subarray(START,START+stat.TABLE_BYTES);stat.tableF(file).set(window);stat.tableFinal(file).set(window);
 view(stat.tableF(file)).setUint16(view(window).getInt32(8)+8+36,777);stat.writeHeader(file,stat.geometry(tsr),tsr);
 return {START,tsr,file,units,weapons};
}
test('the window form holds more than the tables, keeps F its own numbers and can be read back',()=>{
 const {START,tsr,file,units,weapons}=tables(),{spans}=stat.geometry(tsr),base=stat.createStatBase(file,tsr);
 assert.ok(win.inspectLinkedStatFile(file,tsr,base).synced);
 // Both unit records that grow leave their table, and one weapon gets a new value.
 const grown=units.map((row,id)=>{if(id<2)return row;const more=new Uint8Array(50+14*4);more.set(row.subarray(0,46));more[46]=14;for(let i=0;i<14;i++)more.set([i<<3,i+1,0,0],48+i*4);return more;});
 const edited=weapons.map((row,id)=>{const next=row.slice();if(id===3)next[6]=9;return next;}),payload=Uint8Array.from({length:301},(_,i)=>i&255),cell=184;
 const carrier=new Uint8Array(tsr.length+payload.length);carrier.set(tsr);carrier.set(payload,tsr.length);view(carrier).setInt32(cell,tsr.length+5-cell);
 const pack=extra=>win.packWindow({carrier,records:{units:grown,weapons:edited},payload,payloadBase:tsr.length,cells:[cell],stat:{file,base},...extra});
 const {stored,file:next,room}=pack();
 assert.equal(stored.length,tsr.length);assert.ok(win.inspectLinkedStatFile(next,stored,base).synced);assert.ok(room.remainingBytes>0);
 const back=win.unpackWindow(stored,[cell]);
 back.records.units.forEach((row,id)=>same(row,grown[id]));back.records.weapons.forEach((row,id)=>same(row,edited[id]));
 same(back.carrier.subarray(tsr.length),payload);assert.equal(cell+view(back.carrier).getInt32(cell),tsr.length+5);
 const f=win.windowRecords(stat.tableF(next),spans),final=win.windowRecords(stat.tableFinal(next),spans);
 assert.equal(view(f.units[2]).getUint16(36),777);assert.equal(f.units[2][46],14);assert.equal(f.weapons[3][6],9);
 assert.equal(f.info.payloadStart,final.info.payloadStart);assert.equal(weapons.length-new Set(final.weapons.map(row=>row.byteOffset)).size,19);
 // Any byte of either copy counts, used or not.
 for(const copy of [stat.tableF,stat.tableFinal])for(const at of [f.info.payloadStart-1,f.info.payloadStart+7,f.info.payloadStart+payload.length+3,spans.weapons[1]-1,spans.units[0]+4*4+3]){
  const wrong=next.slice();copy(wrong)[at]^=1;
  let refused=false;try{refused=!win.inspectLinkedStatFile(wrong,stored,base).synced;}catch(error){assert.equal(error.code,'EDITOR_STAT_TABLES_INVALID');refused=true;}
  assert.ok(refused,`byte ${at}`);
 }
 assert.throws(()=>pack({payload:new Uint8Array(3000)}),{code:'EDITOR_STORAGE_INVALID'});
 same(tsr.subarray(START,START+stat.TABLE_BYTES),stat.tableFinal(file));
});
test('an added unit gets its hand and muzzle points, and the shipped points stay the same',()=>{
 const BASE=75409,file=new Uint8Array(81920),v=view(file);
 v.setUint32(80,78372-80);let at=BASE+64;const put=(id,x,y)=>{v.setUint16(at,id);v.setInt8(at+2,x);v.setInt8(at+3,y);at+=4;};
 for(let i=0;i<32;i++){v.setUint16(BASE+i*2,at-BASE-i*2);if(i===9){put(5,1,2);put(6,0,80);put(5,9,9);put(65535,0,80);}else{put(7,0,0);put(300+i,3,4);if(i>24&&i<29)put(432,...BATTLE_MUZZLE_POINTS_V7[i]['ex-s-gundam']);put(65535,0,0);}}
 file.set(new TextEncoder().encode('SRWBAP07'),80807);
 const digest=points.pointListDigest(file),units=[{recordIndex:437,preset:'s-gundam'},{recordIndex:438,preset:'sirbine'}],{bytes}=points.writePointLists(file,units),{lists}=points.readPointLists(bytes);
 // First entry per unit, closing values left out: what the game would find.
 assert.deepEqual(lists[9].entries,[[5,1,2],[437,-25,-20],[438,-24,-11]]);assert.deepEqual(lists[3].entries,[[303,3,4]]);assert.deepEqual(lists[11].entries.at(-1),[437,-74,-9]);
 assert.equal(points.pointListDigest(bytes),digest);assert.deepEqual(points.writePointLists(bytes,units).bytes,bytes);
 // What the game's reader finds for every unit of every list.
 const found=(file,list,id)=>{const v=view(file);for(let at=BASE+list*2+v.getUint16(BASE+list*2);;at+=4)if([id,65535].includes(v.getUint16(at)))return [v.getInt8(at+2),v.getInt8(at+3)];};
 for(let list=0;list<32;list++)for(let id=0;id<437;id++)assert.deepEqual(found(bytes,list,id),found(file,list,id),`${list}/${id}`);
 // The other pose is four points of the Ex-S and the name of the format, with or without additions.
 assert.equal(points.readPointPose(file),true);const plain=points.writePointLists(file,[],false).bytes,changed=[...plain.keys()].filter(i=>plain[i]!==file[i]);
 assert.equal(points.readPointPose(plain),false);assert.ok(changed.length<=9&&changed.at(-1)===80814);assert.equal(points.pointListDigest(plain),digest);
 for(const list of [25,26,27,28])assert.deepEqual(found(plain,list,432),BATTLE_MUZZLE_POINTS_V5[list]['ex-s-gundam']);
 assert.deepEqual(points.writePointLists(plain,[],true).bytes,file);assert.equal(points.pointListDigest(points.writePointLists(plain,units,false).bytes),digest);
 const mixed=file.slice();mixed[80814]=0x35;assert.throws(()=>points.pointListDigest(mixed),{code:'EDITOR_BATTLE_COMPONENT_INVALID'});
 const moved=bytes.slice();moved[79000]^=1;assert.notEqual(points.pointListDigest(moved),digest);
 assert.throws(()=>points.writePointLists(file,Array.from({length:600},(_,i)=>({recordIndex:437+i,preset:'ex-s-gundam'}))),{code:'EDITOR_BATTLE_COMPONENT_INVALID'});
});
test('a carried copy that no unit uses is not lost',()=>{
 const fields={attack:3000,hit:10},row={recordIndex:1334,name:'새 무기',...fields,editable:true,original:{name:'새 무기',...fields},clonedSourceBaseline:{name:'빔라이플',...fields},weaponClone:{recordIndex:1334,sourceRecordIndex:475}};
 assert.deepEqual(diffEditorRows('weapon',[row]),[]);
 const [change]=diffEditorRows('weapon',[{...row,carryConstruction:true}],{includeConstructions:true});
 assert.equal(change.construction.to,475);assert.deepEqual(change.fields.map(item=>[item.field,item.to]),[['name','새 무기']]);
});
// Rows as an opened disc shows them, with only what the matching looks at.
const unit=(recordIndex,preset,extra={})=>({recordIndex,name:preset??'',recordKind:preset?'unit':'unused-filler',restorationEligible:true,...(preset?{construction:{preset,recordIndex}}:{}),...extra});
const session=(units,weapons=[])=>({units,weapons,terrains:[],exsBeamPoses:[],aiPilots:[]});
test('further units and weapons of a standalone disc get free numbers of the linked one',()=>{
 const shipped=['s-gundam','s-g-cruiser','ex-s-gundam','g-cruiser'].map((preset,i)=>unit(430+i,preset)),target=session([...shipped,...Array.from({length:6},(_,i)=>unit(434+i))],
  [{recordIndex:475,name:'빔'},{recordIndex:1331,name:'가',weaponClone:{sourceRecordIndex:475}},...[1332,1333].map(recordIndex=>({recordIndex,cloneEligible:true,name:''}))]);
 const pair=root=>({constructionGroup:'ex-s-cruiser',constructionGroupRoot:root}),clone=(recordIndex,name)=>({recordIndex,name,weaponClone:{sourceRecordIndex:475,recordIndex}});
 // A lone Ex-S stands before two pairs: the first pair is the one the disc ships.
 const source=session([unit(430,'ex-s-gundam'),unit(431,'ex-s-gundam',pair(431)),unit(432,'g-cruiser',pair(431)),unit(433,'ex-s-gundam',{...pair(433),weapon1:1331,weapon2:1335}),unit(434,'g-cruiser',pair(433)),unit(435,'s-gundam'),unit(436,'s-gundam'),unit(437,'s-gundam'),unit(438,'s-gundam')],
  [{recordIndex:475,name:'빔'},clone(1331,'나'),clone(1332,'가'),clone(1333,'다'),clone(1335,'라')]),{left,source:moved}=alignLinkedSessions(source,target);
 const numbers=Object.fromEntries(moved.units.filter(row=>row.construction||row.recordIndex<434).map(row=>[row.recordIndex,row.construction?.preset??'shipped']));
 // The other pair gets two numbers in a row, and a unit keeps its own where it can.
 assert.deepEqual(numbers,{430:'shipped',432:'shipped',433:'shipped',434:'ex-s-gundam',435:'g-cruiser',436:'s-gundam',437:'s-gundam',438:'s-gundam'});
 // One number stays free, and what found none is named.
 // By number too, for several may have one name: the ones they have on the standalone disc.
 assert.equal(left.length,3);assert.deepEqual(left.slice(0,2).map(item=>item.name.match(/#(\d+)$/)?.[1]),['1335','430']);assert.match(left[2].detail,/라 #1335/);
 assert.deepEqual(moved.weapons.map(row=>[row.recordIndex,row.name,Boolean(row.weaponClone)]),[[475,'빔',false],[1332,'나',true],[1331,'가',false],[1333,'다',true]]);
 const carried=moved.units.find(row=>row.recordIndex===434);assert.deepEqual([carried.weapon1,carried.weapon2],[1332,475]);
});

const PRESETS=['s-gundam','ex-s-gundam','sirbine','zwauss','blood-temple'];
const save=(opened,s,extra)=>core.exportEditedImage(opened.session,requestFor(s,extra),{});

for(const name of LINKED){
 test(`${name}: ten units, ten weapons, names and longer weapon lists in one file`,{skip:!have(name),timeout:600000},async()=>{
  const opened=await openDisc(name),s=sessionOf(opened.view);
  for(const preset of [...PRESETS,...PRESETS])addUnit(s,preset);
  const names=[...'가나다라마바사아자차'].map(letter=>`새 무기 ${letter}`),own=names.map((text,i)=>addWeapon(s,467+i%2*3,text));
  find(s.units,1).weaponAdditions=[470,own[0]];find(s.units,440).weaponAdditions=[own[1]];find(s.units,440).hp=5550;
  find(s.weapons,6).name='새 사벨';find(s.weapons,own[1]).attack=4440;find(s.units,2).hp+=100;
  const first=await reopen(await save(opened,s)),{session:held,view:shown}=first;
  assert.equal(shown.provenanceMode,'bounded-editor-profile');assert.ok(held.statTables.synced);
  assert.deepEqual(shown.units.filter(row=>row.construction).map(row=>row.construction.preset).slice(7),[...PRESETS,...PRESETS]);
  assert.deepEqual(shown.weapons.filter(row=>row.weaponClone).slice(3).map(row=>row.name),names);
  assert.deepEqual(find(shown.units,1).weaponList.entries.slice(-2).map(entry=>entry.weaponIndex),[470,own[0]]);
  assert.equal(find(shown.units,440).hp,5550);assert.equal(find(shown.units,440).weaponList.entries.at(-1).weaponIndex,own[1]);
  assert.equal(find(shown.weapons,own[1]).attack,4440);assert.equal(find(shown.weapons,6).name,'새 사벨');
  // Both copies have the new records; F keeps the numbers that are its own.
  const {spans}=stat.geometry(held.storedDecoded),f=win.windowRecords(stat.tableF(held.statTables.bytes),spans),final=win.windowRecords(stat.tableFinal(held.statTables.bytes),spans);
  for(let id=437;id<447;id++)same(f.units[id],final.units[id]);
  for(const id of own)same(f.weapons[id],final.weapons[id]);
  const differ=(a,b)=>a.filter((row,i)=>!Buffer.from(row).equals(Buffer.from(b[i]))).length,shippedF=win.windowRecords(stat.tableF(opened.session.statTables.bytes),spans),shippedFinal=win.windowRecords(stat.tableFinal(opened.session.statTables.bytes),spans);
  assert.equal(differ(f.weapons,final.weapons),differ(shippedF.weapons,shippedFinal.weapons));assert.ok(differ(f.units,final.units)>=differ(shippedF.units,shippedFinal.units)-1);
  assert.equal((await save(first,sessionOf(shown))).bytesChanged,0);
  // No further number is left; the other direction still works.
  addUnit(s,'sirbine');await assert.rejects(save(opened,s),{code:'EDITOR_UNIT_RESTORATION_INVALID'});
  const again=sessionOf(shown);assert.equal(again.weapons.filter(row=>row.cloneEligible&&!row.weaponClone).length,0);
  find(again.weapons,6).name=find(opened.view.weapons,6).name;find(again.weapons,own[1]).name='바꾼 이름';find(again.units,441).armor=1234;
  const second=await reopen(await save(first,again));
  assert.equal(find(second.view.weapons,6).name,find(opened.view.weapons,6).name);assert.equal(find(second.view.weapons,own[1]).name,'바꾼 이름');assert.equal(find(second.view.units,441).armor,1234);
 });
 test(`${name}: 190 typical weapon names fit`,{skip:!have(name),timeout:600000},async()=>{
  const opened=await openDisc(name),s=sessionOf(opened.view),rows=s.weapons.filter(row=>row.nameEditable&&row.name?.length>1&&!row.weaponClone),words=[...new Set(rows.flatMap(row=>row.name.split(/\s+/)))].filter(word=>word.length>1);
  const picked=[...new Map(rows.map(row=>[row.name,row])).values()];let seed=7;const next=()=>words[(seed=seed*1103515245+12345&0x7fffffff,seed>>8)%words.length];
  const wanted=new Map();for(let i=0;i<190;i++){const row=picked[Math.floor(i*picked.length/190)];let text='';while(text.replaceAll(' ','').length<7)text+=(text?' ':'')+next();row.name=text.slice(0,9).trim();wanted.set(row.recordIndex,row.name);}
  const again=await reopen(await save(opened,s));
  for(const [id,text] of wanted)assert.equal(find(again.view.weapons,id).name,text);
  assert.equal((await save(again,sessionOf(again.view))).bytesChanged,0);
 });
}
test('foreign bytes on a linked disc with additions are refused',{skip:!have('linked'),timeout:600000},async()=>{
 const opened=await openDisc('linked'),s=sessionOf(opened.view);addUnit(s,'s-gundam');addWeapon(s,467,'새 무기');
 const {outputBlob:blob}=await save(opened,s),files=await core.locateIsoFiles(blob,undefined,['ZZFSTAT.BIN','BTSR.BIN']);
 const {session:held}=await inspectBlob(blob),{start,spans}=stat.geometry(held.storedDecoded),where=(copy,record)=>4096+copy*stat.TABLE_BYTES+record.byteOffset-copyOf(copy).byteOffset;
 function copyOf(copy){return copy?stat.tableFinal(held.statTables.bytes):stat.tableF(held.statTables.bytes);}
 const f=win.windowRecords(copyOf(0),spans);assert.ok(start>0);
 const changed=async(file,change)=>{const bytes=(await core.readCdUserExtent(blob,file.extentLba,Math.ceil(file.byteLength/2048)*2048,{})).slice();change(bytes);return (await core.rewriteCdUserExtent(blob,{...file,byteLength:bytes.length},bytes,{})).outputBlob;};
 for(const [label,file,change] of [
  ['picture number of an added unit in the F copy',files.zzfstat,bytes=>{bytes[where(0,f.units[437])+3]^=1;}],
  ['picture number of a shipped unit in the F copy',files.zzfstat,bytes=>{bytes[where(0,f.units[5])+3]^=1;}],
  ['kind of the added weapon in the F copy',files.zzfstat,bytes=>{bytes[where(0,f.weapons[1334])+3]^=1;}],
  ['free room of the F copy',files.zzfstat,bytes=>{bytes[4096+f.info.payloadStart+f.info.payloadLength+40]=1;}],
  ['module code',files.zzfstat,bytes=>{bytes[0x200]^=1;}],
  ['a hand point',files.btsr,bytes=>{bytes[75409+66]^=1;}],
  ['the sprite bank',files.btsr,bytes=>{bytes[79000]^=1;}],
 ])await assert.rejects(inspectBlob(await changed(file,change)),error=>/^EDITOR_/.test(error.code),label);
});
test('names, weapons and units of a standalone disc follow to the linked one',{skip:!have('solo','linked'),timeout:600000},async()=>{
 const solo=await openDisc('solo'),linked=await openDisc('linked'),s=sessionOf(solo.view);
 for(const preset of [...PRESETS,'sirbine'])addUnit(s,preset);
 const used=addWeapon(s,467,'쓰는 무기'),unused=addWeapon(s,470,'안 쓰는 무기');find(s.units,5).weaponAdditions=[used];find(s.weapons,6).name='새 사벨';
 const edited=await reopen(await save(solo,s)),plan=planLinkedCarry(edited.view,linked.view,SOLO_TERRAIN_BASE);assert.deepEqual(plan.left,[]);
 const {view:shown}=await reopen(await core.exportEditedImage(linked.session,plan.request,{})),names=rows=>rows.filter(row=>row.weaponClone).map(row=>row.name).sort();
 assert.deepEqual(names(shown.weapons),names(edited.view.weapons));assert.ok(find(edited.view.weapons,unused).name);
 assert.equal(find(shown.weapons,6).name,'새 사벨');assert.deepEqual(shown.units.filter(row=>row.construction&&row.recordIndex>436).map(row=>row.construction.preset),['sirbine']);
 const list=(opened,id)=>find(opened.units,id).weaponList.entries.map(entry=>find(opened.weapons,entry.weaponIndex).name);
 assert.deepEqual(list(shown,5),list(edited.view,5));
});
test('a weapon copy that no unit uses follows from v0.3 to v0.4',{skip:!have('v03','solo'),timeout:600000},async()=>{
 const old=await openDisc('v03'),s=sessionOf(old.view),id=addWeapon(s,467,'안 쓰는 무기');
 const out=await core.exportEditedImage(old.session,requestFor(s),{}),edited=await core.inspectPatchedImage(out.outputBlob,{gameId:'srwf-final',imageKind:'local',targetSize:out.outputBlob.size,targetSha256:out.sha256},{});
 assert.equal(find(edited.view.weapons,id).name,'안 쓰는 무기');
 const solo=await openDisc('solo'),target=sessionOf(solo.view),{request}=carryRequest(carryPreset(sessionOf(edited.view),target),target);
 assert.equal(find((await reopen(await core.exportEditedImage(solo.session,request,{}))).view.weapons,id).name,'안 쓰는 무기');
});
