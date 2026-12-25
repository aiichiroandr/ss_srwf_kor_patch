// How the F-linked v0.4 disc stores its tables, and back.
//
// The disc ships ALICE, the seven Fourth units and three weapon clones in the
// editor's own v0.3 form (unit records packed behind their pointers, notes in
// the gap behind them) plus one more block: ALICE as a finished pilot record.
// That gap holds 64 more bytes. A disc with more in it is stored in the window
// form instead (nightly-stat-window.mjs). Both are read into the same logical
// tables the standalone disc is edited in, so nothing above this module has to
// know which one a disc uses. Of ALICE's block only her settings can change.
import {expandFinalInlineAuxiliary,packFinalInlineAuxiliary} from './editor-final-inline-aux.mjs?v=20261113-alicecopies1&h=274c3cde';
import {compactUnitStorage} from './editor-unit-compact.mjs?v=20261113-alicecopies1&h=584650da';
import {readWeaponNames,writeWeaponNames} from './editor-weapon-names.mjs?v=20261113-alicecopies1&h=7d1d11ba';
import {readWeaponCloneManifest,writeWeaponCloneManifest} from './editor-weapon-clone.mjs?v=20261113-alicecopies1&h=8e0907eb';
import {readGlyphAdditions,writeGlyphAdditions} from './editor-glyphs.mjs?v=20261113-alicecopies1&h=8023bba2';
import {ALICE_CREW_DEFAULTS,aliceCrewConfig} from './editor-alice-crew-data.mjs?v=20261113-alicecopies1&h=2e432af7';
import {bytesEqual as same,bytesToHex,dataView} from './editor-bytes.mjs?v=20261113-alicecopies1&h=5af34060';
import {sha256Hex} from './sha256.mjs?v=20261113-alicecopies1&h=0962fecf';
import {packWindow,unpackWindow,windowRecords} from './nightly-stat-window.mjs?v=20261113-alicecopies1&h=dcd27a5e';
import {TABLE_BYTES,geometry,syncStatFile} from './nightly-stat-tables.mjs?v=20261113-alicecopies1&h=3ac35100';

const gameId='srwf-final',HOME=233024,HOME_BYTES=30976,UNITS=448,PILOT=399,FACE=342,WEAPON_BYTES=17,NAMES=1344,FILLER=54;
// ALICE's block: the four cells she replaces, flags, SP, crew units, spirits, her
// name and her pilot record, which repeats SP and spirits.
const MAGIC='SRWALC04',FOOTER=16,ALICE=Object.freeze({bytes:85,flags:16,sp:20,count:22,ids:24,spirits:32,name:44,record:50,recordSp:67,recordSpirits:73});
export const LINKED_TSR_BYTES=458730;
// What both linked discs ship with, as the v0.3 editor would list them.
export const LINKED_FIXED_UNITS=Object.freeze(['s-gundam','s-g-cruiser','ex-s-gundam','g-cruiser','sirbine','zwauss','blood-temple']
 .map((preset,index)=>Object.freeze({recordIndex:430+index,preset,loadoutVersion:2})));
const FIXED=new Set(LINKED_FIXED_UNITS.map(entry=>entry.recordIndex)),FIXED_CLONES=new Set([1331,1332,1333]);
export const isShippedUnit=entry=>FIXED.has(entry.recordIndex),isShippedClone=entry=>FIXED_CLONES.has(entry.recordIndex);
function fail(){throw Object.assign(Error('F 연동판의 ALICE·추가 기체 저장 기록이 검증된 형식과 다릅니다.'),{code:'EDITOR_ALICE_INVALID'});}
const at=(bytes,cell)=>cell+dataView(bytes).getInt32(cell),point=(bytes,cell,target)=>dataView(bytes).setInt32(cell,target-cell),segmentStart=(bytes,index)=>at(bytes,index*4);

// The cells ALICE replaces: her two names, the face header, her pilot record.
const aliceCells=bytes=>[segmentStart(bytes,12)+PILOT*4,segmentStart(bytes,13)+PILOT*4,8,segmentStart(bytes,28)+PILOT*4];
// Every pointer that may lead to a string or a record behind the tables.
function payloadCells(bytes){
 const names=segmentStart(bytes,14),units=segmentStart(bytes,11);
 return [...Array.from({length:NAMES},(_,i)=>names+i*4),...Array.from({length:UNITS},(_,i)=>units+i*4),...aliceCells(bytes)];
}
// The weapon table's own layout: records in number order, #1 on the record of #0.
function weaponTable(rows){
 const head=rows.length*4,out=new Uint8Array(head+(rows.length-1)*WEAPON_BYTES);
 rows.forEach((row,id)=>{const to=head+Math.max(0,id-1)*WEAPON_BYTES;point(out,id*4,to);out.set(row,to);});
 if(!same(rows[0],rows[1]))fail();
 return out;
}
function unitTable(rows){
 const out=new Uint8Array(rows.length*4+rows.reduce((sum,row)=>sum+row.length,0));let to=rows.length*4;
 rows.forEach((row,id)=>{point(out,id*4,to);out.set(row,to);to+=row.length;});
 return out;
}
// Flags: 4 for this compact block, 1 for ALICE, 2 for her crew.
const flagsOf=({enabled,crew})=>4|Number(enabled)|Number(crew.enabled)<<1;
export const LINKED_SHIPPED_ALICE=Object.freeze({enabled:true,crew:aliceCrewConfig({...ALICE_CREW_DEFAULTS,enabled:true},{unitIds:[430,431,432,433]})});
function readAlice(block){
 const v=dataView(block),flags=v.getUint32(ALICE.flags),sp=v.getUint16(ALICE.sp),spirits=block.subarray(ALICE.spirits,ALICE.spirits+12);
 // The game reads the record; the block in front of it has to say the same.
 if(![4,5,7].includes(flags)||block[ALICE.count]!==4||block[ALICE.count+1]!==0||v.getUint16(ALICE.recordSp)!==sp||!same(spirits,block.subarray(ALICE.recordSpirits,ALICE.recordSpirits+12)))fail();
 return Object.freeze({enabled:flags!==4,crew:aliceCrewConfig({enabled:flags===7,spBase:sp,unitIds:Array.from({length:4},(_,i)=>v.getUint16(ALICE.ids+i*2)),
  spirits:Array.from({length:6},(_,i)=>({id:spirits[i*2],level:spirits[i*2+1]}))})});
}
export function withLinkedAlice(form,alice){
 const block=form.alice.slice(),v=dataView(block);v.setUint32(ALICE.flags,flagsOf(alice));
 for(const at of [ALICE.sp,ALICE.recordSp])v.setUint16(at,alice.crew.spBase);
 for(const at of [ALICE.spirits,ALICE.recordSpirits])block.set(alice.crew.spirits.flatMap(({id,level})=>[id,level]),at);
 return Object.freeze({...form,alice:block});
}
// Without her the pilot is the old one again. Her name stays: the dictionary of
// this disc has her entry either way.
const aliceTarget=(n,i,saved,enabled)=>i===2||i===3&&!enabled?saved:n+(i===3?ALICE.record:ALICE.name);
function takeAlice(expanded){
 const view=dataView(expanded),tail=expanded.length-FOOTER;
 if(tail<144||[...MAGIC].some((c,i)=>expanded[tail+i]!==c.charCodeAt(0)))fail();
 const n=view.getUint32(tail+8);
 if(n<144||n+ALICE.bytes>tail||expanded.subarray(n+ALICE.bytes,tail).some(Boolean))fail();
 const block=expanded.slice(n,n+ALICE.bytes),alice=readAlice(block),rest=expanded.slice(0,n);
 if(view.getUint32(tail+12)!==flagsOf(alice))fail();
 aliceCells(rest).forEach((cell,i)=>{
  if(cell<0||cell+4>n)fail();
  const saved=cell+view.getInt32(n+i*4);
  if(saved<144||saved>=n||at(rest,cell)!==aliceTarget(n,i,saved,alice.enabled))fail();
  point(rest,cell,saved);
 });
 return {rest,block,alice};
}
function putAlice(staged,block){
 const n=staged.length,tail=Math.ceil((n+ALICE.bytes)/4)*4,out=new Uint8Array(tail+FOOTER),view=dataView(out),alice=readAlice(block);
 out.set(staged);out.set(block,n);out.set(new TextEncoder().encode(MAGIC),tail);view.setUint32(tail+8,n);view.setUint32(tail+12,flagsOf(alice));
 aliceCells(out).forEach((cell,i)=>point(out,cell,aliceTarget(n,i,at(out,cell),alice.enabled)));
 return out;
}
// Added glyphs sit in blank cells of the font, which both forms leave in place;
// the logical tables are the ones without them.
export function readLinkedTsr(stored){
 if(stored?.length!==LINKED_TSR_BYTES)fail();
 const geo=geometry(stored),window=unpackWindow(stored,payloadCells(stored));
 const expanded=window?.carrier??expandFinalInlineAuxiliary(stored,gameId);
 const records=window?.records??windowRecords(stored.subarray(geo.start,geo.start+TABLE_BYTES),geo.spans);
 expanded.fill(0,geo.start,geo.start+geo.spans.units[1]);
 expanded.set(weaponTable(records.weapons),geo.start+geo.spans.weapons[0]);
 const {rest,block,alice}=takeAlice(expanded),glyphState=readGlyphAdditions(rest,{gameId});
 const names=readWeaponNames(glyphState.decoded,gameId,{glyphMap:glyphState.glyphMap,staging:true}),cloneState=readWeaponCloneManifest(names.decoded,gameId,{staging:true});
 const base=cloneState.decoded,active=unitTable(records.units);
 if(base.length%4)fail();
 const decoded=new Uint8Array(base.length+active.length);decoded.set(base);decoded.set(active,base.length);point(decoded,108,base.length);
 const footer=geo.start+geo.spans.units[1]-32,form=window?{window:true}:{window:false,ledger:bytesToHex(stored.subarray(footer-32,footer))};
 return {decoded,glyphState,weaponNames:names.entries,cloneState,linkedForm:Object.freeze({...form,alice:block}),
  alice:{decoded,enabled:alice.enabled,faceInstalled:true,crew:alice.crew,version:4,compact:true,faceId:FACE}};
}
// Her block with the settings it ships with: everything in it that is not one.
export const aliceDigest=form=>sha256Hex(withLinkedAlice(form,LINKED_SHIPPED_ALICE).alice);
// The unit table as it was before anything was added: where every record of the
// base stood, which numbers are free, and where a free number's name leads.
export function linkedUnitStorage(decoded,root,rows,nameMode='ko'){
 const units=root[27],free=new Set(rows.filter(row=>row.recordKind==='unused-filler').map(row=>row.recordIndex)),offsets=[];
 const starts=Array.from({length:UNITS},(_,id)=>at(units.bytes,id*4)),spare=[...free][0],cell=id=>root[11].start+id*4;let to=UNITS*4;
 starts.forEach((from,id)=>{offsets.push(to);to+=FIXED.has(id)?FILLER:(starts[id+1]??units.bytes.length)-from;});
 if(!free.size||to!==HOME_BYTES)fail();
 const target=at(decoded,cell(spare)),slots=[...FIXED,...free].sort((a,b)=>a-b).map(recordIndex=>({recordIndex,nameDelta:target-cell(recordIndex)}));
 return {start:HOME,length:HOME_BYTES,offsets,restoration:{nameStart:root[11].start,nameMode,slots},
  expandable:rows.filter(row=>!FIXED.has(row.recordIndex)&&row.editable&&row.weaponList?.status==='known'&&!row.weaponList.placeholder
   &&(row.weaponList.entries.length||row.weaponList.declaredAmmoSlots===0)).map(row=>row.recordIndex)};
}
// The tables with the editor's notes behind them: glyphs, clones, names, ALICE.
function withNotes(tables,{weaponClones,weaponNames,glyphEntries,baseSha256},alice){
 const {decoded,glyphMap}=writeGlyphAdditions(tables,glyphEntries,{gameId,baseSha256}),cloned=writeWeaponCloneManifest(decoded,weaponClones,gameId,{staging:true});
 return putAlice(writeWeaponNames(cloned,weaponNames,gameId,{glyphMap,staging:true}),alice);
}
// `decoded` is the edited logical form. `state` holds the clones, names and
// glyphs it has to carry, `form` what readLinkedTsr found, `stat` the ZZFSTAT.BIN
// of the opened disc and the table of F's own values.
export function storeLinkedTsr(decoded,state,form,stat,{extended=form.window,storage=null}={}){
 if(!extended){
  const compact=compactUnitStorage(decoded,{...storage,baseSha:form.ledger},gameId,{experimentalFinalReference:true});
  const stored=packFinalInlineAuxiliary(withNotes(compact,state,form.alice),gameId,LINKED_TSR_BYTES);
  return {stored,file:syncStatFile(stat.file,stored,stat.base),room:null};
 }
 const start=segmentStart(decoded,27),units=decoded.subarray(start),weapons=segmentStart(decoded,29),carrier=decoded.slice(0,start);point(carrier,108,HOME);
 const staged=withNotes(carrier,state,form.alice);
 const count=dataView(units).getUint32(0)/4,starts=Array.from({length:count},(_,id)=>at(units,id*4)),weaponCount=dataView(decoded).getUint32(weapons)/4;
 const ends=new Map([...new Set(starts)].sort((a,b)=>a-b).map((from,i,all)=>[from,all[i+1]??units.length]));
 const records={units:starts.map(from=>units.subarray(from,ends.get(from))),
  weapons:Array.from({length:weaponCount},(_,id)=>{const from=at(decoded,weapons+id*4);return decoded.subarray(from,from+WEAPON_BYTES);})};
 return packWindow({carrier:staged,records,payload:staged.slice(LINKED_TSR_BYTES),payloadBase:LINKED_TSR_BYTES,cells:payloadCells(decoded.subarray(0,LINKED_TSR_BYTES)),stat});
}
