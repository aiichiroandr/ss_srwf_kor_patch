// The part of TSR.BIN that v0.4 keeps twice, laid out so that there is room.
//
// ZZFSTAT.BIN holds one F and one Final copy of a fixed window of TSR.BIN: the
// unit, pilot and weapon tables. The game and v0.4's own code reach every record
// through the pointer of its cell, so equal records may share one place, and a
// record may lie anywhere in the window. The weapon table repeats several
// hundred records byte for byte. Stored once each, they leave a room behind the
// table that holds what no other table has space for: unit records that no
// longer fit their own table, new names, and the editor's own notes.
//
//   unit table    pointers, records in cell order, as many as fit
//   pilot table   unchanged
//   weapon table  pointers, records | unit records | payload | 32-byte footer
//
// Both copies use the same rule. Each has its own records, and the payload has
// to be at one address in both, so it starts behind the longer of the two.
import {bytesEqual as same,dataView as view} from './editor-bytes.mjs?v=20261113-alicecopies1&h=5af34060';
import {TABLE_BYTES,geometry,inspectStatFile,need,ownRecord,readHeader,rebuildF,recordsEnd,tableF,tableFinal,writeHeader} from './nightly-stat-tables.mjs?v=20261113-alicecopies1&h=3ac35100';

const MAGIC='SRWWIN01',FOOT=32,WEAPON_BYTES=17,GUARD=2;
const even=n=>(n+1)&~1;
function full(details){throw Object.assign(Error('늘린 무장·이름·기체가 v0.4의 저장 공간을 넘습니다. 추가한 항목을 줄여 주세요.'),{code:'EDITOR_STORAGE_INVALID',details:{reason:'stat-window-capacity',...details}});}
const table=(window,[start,end])=>window.subarray(start,end);

// A unit record is its 48-byte head and its weapon list with the closing entry.
export function unitRecordLength(bytes,at=0){
 for(let i=0,p=at+48;i<=16&&p+2<=bytes.length;i++,p+=4)if(!bytes[p]&&!bytes[p+1])return p+2-at;
 return -1;
}
const cell=(segment,id)=>id*4+view(segment).getInt32(id*4);

// The footer of the window form, or null for tables in the form the disc ships.
export function windowFooter(window,spans){
 const at=spans.weapons[1]-FOOT;
 if([...MAGIC].some((c,i)=>window[at+i]!==c.charCodeAt(0)))return null;
 const [payloadStart,payloadLength,unitEnd,spillStart,spillEnd,weaponEnd]=Array.from({length:6},(_,i)=>view(window).getUint32(at+8+i*4));
 const base=spans.weapons[0];
 need(unitEnd<=spans.units[1]&&weaponEnd>base&&spillStart>=weaponEnd&&spillEnd>=spillStart&&payloadStart>=spillEnd+GUARD&&payloadStart+payloadLength<=at,'확장 배치');
 return {payloadStart,payloadLength,unitEnd,spillStart,spillEnd,weaponEnd};
}
// Every unit and weapon record by its number, from either form of the window.
export function windowRecords(window,spans){
 const info=windowFooter(window,spans),units=table(window,spans.units),weapons=table(window,spans.weapons);
 const weaponCount=view(weapons).getUint32(0)/4,unitCount=view(units).getUint32(0)/4;
 need(Number.isInteger(weaponCount)&&weaponCount>1&&Number.isInteger(unitCount)&&unitCount>1,'기록 수');
 const stop=info?info.weaponEnd-spans.weapons[0]:recordsEnd(weapons,'weapons');
 const weaponRows=Array.from({length:weaponCount},(_,id)=>{const at=cell(weapons,id);need(at>=weaponCount*4&&at+WEAPON_BYTES<=stop,'무기 주소');return weapons.subarray(at,at+WEAPON_BYTES);});
 const unitRows=Array.from({length:unitCount},(_,id)=>{
  const at=cell(units,id),inside=at>=unitCount*4&&at<(info?.unitEnd??units.length);
  need(inside||info&&at>=info.spillStart&&at<info.spillEnd,'기체 주소');
  const length=unitRecordLength(window,at);need(length>0&&at+length<=(inside?info?.unitEnd??units.length:info.spillEnd),'기체 기록');
  return window.subarray(at,at+length);
 });
 return {units:unitRows,weapons:weaponRows,info};
}
// Writes both tables into `window`, whose other bytes stay as they are.
function place(window,spans,records){
 const units=table(window,spans.units),weapons=table(window,spans.weapons),limit=spans.weapons[1]-FOOT;
 units.fill(0);weapons.fill(0);
 const at=new Map(),key=(kind,bytes)=>kind+String.fromCharCode(...bytes);
 let weaponEnd=spans.weapons[0]+records.weapons.length*4,unitEnd=records.units.length*4;
 records.weapons.forEach((bytes,id)=>{
  const name=key('w',bytes);
  if(!at.has(name)){if(weaponEnd+WEAPON_BYTES>limit)full({table:'weapons'});window.set(bytes,weaponEnd);at.set(name,weaponEnd);weaponEnd+=WEAPON_BYTES;}
  view(weapons).setInt32(id*4,at.get(name)-spans.weapons[0]-id*4);
 });
 const spillStart=even(weaponEnd);let spillEnd=spillStart;
 records.units.forEach((bytes,id)=>{
  const name=key('u',bytes);
  if(!at.has(name)){
   need(unitRecordLength(bytes)===bytes.length&&bytes.length%2===0,'기체 기록');
   if(unitEnd+bytes.length<=spans.units[1]){window.set(bytes,unitEnd);at.set(name,unitEnd);unitEnd+=bytes.length;}
   else{if(spillEnd+bytes.length>limit)full({table:'units'});window.set(bytes,spillEnd);at.set(name,spillEnd);spillEnd+=bytes.length;}
  }
  view(units).setInt32(id*4,at.get(name)-id*4);
 });
 // 06031E0C tests bit 7 of the byte behind a unit's closed weapon list.
 for(const [name,start] of at)if(name[0]==='u'&&window[start+name.length-1]&128)full({table:'units',reason:'post-record-flag'});
 return {unitEnd,weaponEnd,spillStart,spillEnd};
}
function writeFooter(window,spans,info){
 const at=spans.weapons[1]-FOOT;
 window.set(new TextEncoder().encode(MAGIC),at);
 [info.payloadStart,info.payloadLength,info.unitEnd,info.spillStart,info.spillEnd,info.weaponEnd].forEach((value,i)=>view(window).setUint32(at+8+i*4,value));
}
// F's window beside a finished Final one, all but the payload and the footer.
function placeF(stored,geo,base,records){
 const window=rebuildF(stored,geo,base,['pilots']),own=kind=>records[kind].map((record,id)=>ownRecord(kind,id,record,base));
 return {window,info:place(window,geo.spans,{units:own('units'),weapons:own('weapons')})};
}
const payloadBehind=(...infos)=>even(Math.max(...infos.map(info=>info.spillEnd))+GUARD);
function finish(window,spans,info,payload,payloadStart){window.set(payload,payloadStart);writeFooter(window,spans,{...info,payloadStart,payloadLength:payload.length});}
// `carrier` is TSR.BIN up to the window's owner tables: everything outside the
// unit and weapon tables is taken from it. `payload` follows it logically at
// `payloadBase`; `cells` are the pointer cells that may lead into the payload.
// `stat` is the ZZFSTAT.BIN to renew and the table of F's own values.
export function packWindow({carrier,records,payload,payloadBase,cells,stat}){
 const geo=geometry(carrier),{start,spans}=geo,stored=carrier.slice(0,payloadBase);
 const final=stored.subarray(start,start+TABLE_BYTES),infoFinal=place(final,spans,records),{window:f,info:infoF}=placeF(stored,geo,stat.base,records);
 const payloadStart=payloadBehind(infoFinal,infoF),limit=spans.weapons[1]-FOOT;
 if(payloadStart+payload.length>limit)full({usedBytes:payloadStart+payload.length-spans.weapons[0],limitBytes:limit-spans.weapons[0],excessBytes:payloadStart+payload.length-limit});
 for(const at of cells){
  const target=at+view(stored).getInt32(at);
  if(target<payloadBase||target>=payloadBase+payload.length)continue;
  const moved=start+payloadStart+target-payloadBase-at;view(stored).setInt32(at,moved);
  if(at>=start&&at<start+TABLE_BYTES)view(f).setInt32(at-start,moved);
 }
 finish(final,spans,infoFinal,payload,payloadStart);finish(f,spans,infoF,payload,payloadStart);
 const file=stat.file.slice();tableF(file).set(f);tableFinal(file).set(final);writeHeader(file,geo,stored);
 return {stored,file,room:{usedBytes:payloadStart-spans.weapons[0]+payload.length+FOOT,limitBytes:spans.weapons[1]-spans.weapons[0],remainingBytes:limit-payloadStart-payload.length}};
}
// The logical form again: payload behind `payloadBase`, both tables empty.
export function unpackWindow(stored,cells){
 const {start,spans}=geometry(stored),window=stored.subarray(start,start+TABLE_BYTES),records=windowRecords(window,spans);
 if(!records.info)return null;
 const {payloadStart,payloadLength}=records.info,base=stored.length,from=start+payloadStart,carrier=new Uint8Array(base+payloadLength);
 carrier.set(stored);carrier.set(stored.subarray(from,from+payloadLength),base);
 for(const at of cells){
  const target=at+view(stored).getInt32(at);
  if(target>=from&&target<from+payloadLength)view(carrier).setInt32(at,base+target-from-at);
 }
 carrier.fill(0,start+spans.units[0],start+spans.units[1]);carrier.fill(0,start+spans.weapons[0],start+spans.weapons[1]);
 return {carrier,records:{units:records.units.map(row=>row.slice()),weapons:records.weapons.map(row=>row.slice())}};
}
// Whether the file is the one that belongs to this TSR, in whichever form the
// TSR has. The TSR itself is checked by storing its contents once more.
export function inspectLinkedStatFile(file,stored,base){
 const geo=geometry(stored),{start,spans}=geo,final=stored.subarray(start,start+TABLE_BYTES),info=windowFooter(final,spans);
 if(!info)return inspectStatFile(file,stored,base);
 if(readHeader(file).start!==start||!same(tableFinal(file),final))return {synced:false};
 const {window,info:infoF}=placeF(stored,geo,base,windowRecords(final,spans)),{payloadStart,payloadLength}=info;
 if(payloadStart!==payloadBehind(info,infoF))return {synced:false};
 finish(window,spans,infoF,final.subarray(payloadStart,payloadStart+payloadLength),payloadStart);
 const out=file.slice();tableF(out).set(window);writeHeader(out,geo,stored);
 return {synced:same(out,file)};
}
