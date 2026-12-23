// v0.4 keeps two more copies of the unit, pilot and weapon tables.
//
// ZZFSTAT.BIN = a 4096-byte module, then the tables the game uses during the F
// chapters, then the tables it uses during the Final chapters. The module puts
// one of the two over the tables in memory whenever the campaign changes, on
// the standalone disc as well (an F save can be continued there). An edit that
// reaches TSR.BIN alone would therefore disappear at the next change.
//
// The Final copy is the same bytes as TSR.BIN. The F copy has its own numbers
// and its own layout. Both follow from TSR.BIN: nightly-stat-base.mjs names every
// value and list that F ships differently and what Final ships there, F has its
// own as long as Final's is the shipped one, and takes over whatever the editor
// changed. The copy is laid out by the rule it was built with: records in cell
// order, equal ones shared, everything behind the last record of a table left
// where TSR.BIN has it. So a copy is right or wrong by itself, without knowing
// what was edited before. (nightly-stat-window.mjs has the other layout, for an
// F-linked disc with more in it than this form can hold.)
import {bytesEqual as same,dataView as view} from './editor-bytes.mjs?v=20261113-alicecopies1&h=5af34060';
import {sha256Hex} from './sha256.mjs?v=20261113-alicecopies1&h=0962fecf';
const SECTOR=2048,MODULE_BYTES=2*SECTOR;
export const TABLE_BYTES=39*SECTOR;
export const STAT_FILE_NAME='ZZFSTAT.BIN';
export const STAT_FILE_BYTES=MODULE_BYTES+2*TABLE_BYTES;
const MAGIC=0x53525831,TSR_ADDRESS=0x2021d000,HEROES=[302,303];
const KINDS=[['units',27],['pilots',28],['weapons',29]];
function fail(message,code='EDITOR_STAT_TABLES_INVALID',details){throw Object.assign(Error(message),{code,...(details?{details}:{})});}
export const need=(ok,label)=>{if(!ok)fail(`v0.4 F·완결편 능력치 표의 ${label} 구성이 확인된 형식과 다릅니다.`);};

const rootStart=(tsr,index)=>index*4+view(tsr).getInt32(index*4);
export function geometry(tsr){
 const [start,pilots,weapons,end]=[27,28,29,30].map(index=>rootStart(tsr,index));
 need(start>0&&start<pilots&&pilots<weapons&&weapons<end&&end<=start+TABLE_BYTES&&start+TABLE_BYTES<=tsr.length,'위치');
 return {start,spans:{units:[0,pilots-start],pilots:[pilots-start,weapons-start],weapons:[weapons-start,end-start]}};
}
// [record start, record end] of every cell inside its own segment, or null for
// a cell that reaches into another one (the built-in ALICE record of cell 399).
function cells(segment,stop){
 const v=view(segment),out=[];
 let first=segment.length;
 for(let i=0;i*4<first;i++){
  const at=i*4+v.getInt32(i*4);
  if(at<4||at>segment.length){out.push(null);continue;}
  out.push(at);first=Math.min(first,at);
 }
 need(out.length>1&&out[1]!==null,'주소');
 const starts=[...new Set(out.filter(at=>at!==null))].sort((a,b)=>a-b),ends=new Map(starts.map((at,i)=>[at,starts[i+1]??stop]));
 return out.map(at=>at===null?null:[at,ends.get(at)]);
}
// Where the records end. Behind the last unit record lies the shared name and
// construction area; a unit's weapon list closes with an empty entry.
export function recordsEnd(segment,kind){
 const last=Math.max(...cells(segment,segment.length).map(cell=>cell?.[0]??0));
 if(kind==='weapons')return Math.min(segment.length,last+17);
 if(kind==='units')for(let i=0,at=last+48;i<=16&&at+2<=segment.length;i++,at+=4)if(!segment[at]&&!segment[at+1])return at+2;
 return segment.length;
}

// Where the two copies may hold different values: [offset, length, mask].
const byte=(at,mask=255)=>[at,1,mask],word=at=>[at,2,0xffff],nibbles=at=>[byte(at,0xf0),byte(at,0x0f)];
const FIELDS={
 units:[byte(9,0x30),byte(19),word(20),word(22),byte(24),byte(25,0x30),byte(25,0xcf),...nibbles(26),...nibbles(27),word(28),word(30),word(32),word(34),word(36),
  word(38),word(40),word(42),word(44)],
 pilots:[byte(4),...[5,6,7,8,9,10].flatMap(nibbles),byte(11),byte(12),word(13),word(15),word(17),word(19),word(21)],
 weapons:[word(5),byte(7),...nibbles(8),byte(9),byte(10),byte(11),byte(12),word(13),byte(15),byte(16)],
};
const read=(row,[at,length,mask])=>(length===2?row[at]<<8|row[at+1]:row[at])&mask;
function write(row,[at,length,mask],value){
 if(length===2){row[at]=value>>8;row[at+1]=value;}
 else row[at]=row[at]&~mask|value;
}
// Records 308..311 hold nothing but the list of a protagonist.
const isHeroList=(kind,id)=>kind==='pilots'&&id>=308&&id<=311;
// A unit's list starts with its number of weapons and of ammunition counters.
const listStart=(kind,id)=>kind==='units'?46:isHeroList(kind,id)?0:23;
const pairAt=(record,at)=>record[at]<<8|record[at+1];
// The weapons of a unit with their upgrade slots, whatever the counters say.
function entries(record){
 const out=[];
 for(let at=48;at+3<record.length&&(record[at]||record[at+1]);at+=4)out.push(pairAt(record,at)*0x10000+pairAt(record,at+2));
 return out;
}
// A pilot's tail: spirit commands (ids below 32), then skills, then zeros.
function pairs(record,start){
 const spirits=[],skills=[];
 for(let at=start;at+1<record.length&&record[at];at+=2)(record[at]<32&&!skills.length?spirits:skills).push(pairAt(record,at));
 return {spirits,skills};
}
const mark=list=>sha256Hex(new TextEncoder().encode(list.join())).slice(0,8);
const weaponsMark=record=>mark(entries(record).map(entry=>Math.floor(entry/0x10000)));
const indexes=new WeakMap();
function indexed(base){
 let index=indexes.get(base);
 if(!index)indexes.set(base,index=Object.fromEntries(KINDS.map(([kind])=>{
  const rows=new Map(),row=id=>rows.get(id)??rows.set(id,{values:[]}).get(id);
  base[kind].values.forEach((list,field)=>{for(let i=0;i<list.length;i+=3)row(list[i]).values.push([FIELDS[kind][field],list[i+1],list[i+2]]);});
  for(const [id,...list] of base[kind].lists??[])row(id).list=list;
  return [kind,rows];
 })));
 return index;
}
// F's version of a record of TSR.BIN.
export function ownRecord(kind,id,final,base){
 const own=indexed(base)[kind].get(id);
 if(!own)return final;
 let out=final.slice();
 for(const [field,shipped,value] of own.values)if(read(final,field)===shipped)write(out,field,value);
 if(!own.list)return out;
 const start=listStart(kind,id);
 if(kind==='units'){
  const [shipped,count,counters,...list]=own.list;
  if(weaponsMark(final)!==shipped)return out;
  const next=new Uint8Array(start+4+list.length*4);next.set(out.subarray(0,start));next.set([count,counters],start);
  list.forEach((entry,i)=>view(next).setUint32(start+2+i*4,entry));
  return next;
 }
 const [spiritsMark,skillsMark,length,count,...list]=own.list,theirs=pairs(final,start),spirits=mark(theirs.spirits)===spiritsMark,skills=mark(theirs.skills)===skillsMark;
 if(!spirits&&!skills)return out;
 // `list` is F's tail as it is; an empty one starts with an id of 0.
 const tail=spirits&&skills?list:[...(spirits?list.slice(0,count):theirs.spirits),...(skills?list.slice(count).filter(pair=>pair>255):theirs.skills)];
 const next=new Uint8Array(start+(spirits&&skills?length:tail.length*2+2));next.set(out.subarray(0,start));
 tail.forEach((pair,i)=>view(next).setUint16(start+i*2,pair));
 return next;
}
// The last record of a table owns the free bytes behind it; give them back.
function trimmed(kind,record,reference){
 if(record.length<=reference.length||!record.subarray(reference.length).some(Boolean))return record.subarray(0,Math.min(record.length,reference.length));
 let end=record.length;
 while(end>reference.length&&!record[end-1])end--;
 return record.subarray(0,kind==='pilots'?Math.min(record.length,end+2):end);
}
// The table for nightly-stat-base.mjs, from a disc as it ships. It has to give
// exactly F's records again, or F differs in something it cannot name.
export function createStatBase(file,decoded){
 const {start,spans}=geometry(decoded),base={};
 need(same(tableFinal(file),decoded.subarray(start,start+TABLE_BYTES)),'완결편 표');
 const rows=copy=>Object.fromEntries(KINDS.map(([kind])=>{const table=copy.subarray(...spans[kind]);return [kind,cells(table,recordsEnd(table,kind)).map(cell=>cell&&{at:cell[0],bytes:table.subarray(...cell)})];}));
 const f=rows(tableF(file)),final=rows(tableFinal(file)),own=new Map();
 for(const [kind] of KINDS){
  const values=FIELDS[kind].map(()=>[]),lists=[],last=Math.max(...f[kind].map(row=>row?.at??0));
  final[kind].forEach((theirs,id)=>{
   const row=f[kind][id];need(Boolean(row)===Boolean(theirs),'기록');
   if(!row)return;
   const mine=row.at===last?trimmed(kind,row.bytes,theirs.bytes):row.bytes,from=listStart(kind,id);
   own.set(kind+id,mine);
   if(!isHeroList(kind,id))FIELDS[kind].forEach((field,i)=>{const a=read(theirs.bytes,field),b=read(mine,field);if(a!==b)values[i].push(id,a,b);});
   if(kind==='weapons'||same(mine.subarray(from),theirs.bytes.subarray(from)))return;
   if(kind==='units'){lists.push([id,weaponsMark(theirs.bytes),mine[46],mine[47],...entries(mine)]);return;}
   const a=pairs(theirs.bytes,from),tail=[];
   for(let at=from;at+1<mine.length;at+=2)tail.push(pairAt(mine,at));
   while(tail.length&&!tail.at(-1))tail.pop();
   lists.push([id,mark(a.spirits),mark(a.skills),mine.length-from,pairs(mine,from).spirits.length,...tail]);
  });
  base[kind]={values,...(kind==='weapons'?{}:{lists})};
 }
 for(const [kind] of KINDS)final[kind].forEach((row,id)=>{if(row)need(same(ownRecord(kind,id,row.bytes,base),own.get(kind+id)),`F ${kind} #${id}`);});
 need(same(syncStatFile(file,decoded,base),file),'F 표');
 return base;
}
// F's window for a TSR; `kinds` names the tables to lay out, the others stay.
export function rebuildF(tsr,geo,base,kinds=KINDS.map(([kind])=>kind)){
 const window=tsr.subarray(geo.start,geo.start+TABLE_BYTES),out=window.slice();
 for(const kind of kinds){
  const [a,b]=geo.spans[kind],segment=window.subarray(a,b),stop=recordsEnd(segment,kind),starts=cells(segment,stop);
  const target=out.subarray(a,b),v=view(target),placed=new Map();
  target.fill(0,0,stop);
  let at=starts.length*4;
  starts.forEach((cell,id)=>{
   if(!cell){v.setInt32(id*4,view(segment).getInt32(id*4));return;}
   const final=segment.subarray(...cell),record=ownRecord(kind,id,final,base),key=same(record,final)?'c'+cell[0]:'f'+id;
   if(!placed.has(key)){
    if(at+record.length>stop)fail('F 시나리오용 능력치 표에 자리가 부족합니다. 늘린 무장·특수능력·정신기 수를 줄여 주세요.','EDITOR_STAT_TABLES_FULL',{kind:kind.slice(0,-1),recordIndex:id,availableBytes:stop,requiredBytes:at+record.length});
    target.set(record,at);placed.set(key,at);at+=record.length;
   }
   v.setInt32(id*4,placed.get(key)-id*4);
  });
 }
 return out;
}
function checksum(file){
 const v=view(file),end=v.getUint32(4);
 need(end>88&&end<=0x780,'코드 길이');
 let sum=0;for(let at=16;at<end;at+=4)sum=(sum+v.getUint32(at))>>>0;
 return sum;
}
export function readHeader(file){
 need(file instanceof Uint8Array&&file.length===STAT_FILE_BYTES,'파일 길이');
 const v=view(file);
 need(v.getUint32(0)===MAGIC&&v.getUint32(16)===1&&v.getUint32(20)===MODULE_BYTES&&v.getUint32(24)===MODULE_BYTES+TABLE_BYTES
  &&v.getUint32(28)===TABLE_BYTES&&v.getUint32(52)===HEROES[0]&&v.getUint32(56)===HEROES[1]&&checksum(file)===v.getUint32(8),'머리말');
 return {start:v.getUint32(32)-TSR_ADDRESS};
}
export const tableF=file=>file.subarray(MODULE_BYTES,MODULE_BYTES+TABLE_BYTES),tableFinal=file=>file.subarray(MODULE_BYTES+TABLE_BYTES);
// The runtime tells the two tables apart by the first word in which they differ
// and carries the hero records across by their length.
export function writeHeader(file,geo,tsr){
 const v=view(file),f=view(tableF(file)),final=view(tableFinal(file));
 let marker=-1;
 for(let at=0;at<TABLE_BYTES;at+=4)if(f.getUint32(at)!==final.getUint32(at)){marker=at;break;}
 need(marker>=0,'표식');
 v.setUint32(32,TSR_ADDRESS+geo.start);v.setUint32(36,TSR_ADDRESS+geo.start+marker);
 v.setUint32(40,f.getUint32(marker));v.setUint32(44,final.getUint32(marker));
 const [a,b]=geo.spans.pilots,segment=tsr.subarray(geo.start+a,geo.start+b),heroes=cells(segment,segment.length);
 const lengths=HEROES.map(id=>heroes[id][1]-heroes[id][0]);
 need(lengths[0]+lengths[1]<=160,'주인공 기록');
 lengths.forEach((length,i)=>v.setUint32(60+i*4,length));
 v.setUint32(8,checksum(file));
}
// The file for a TSR. Of `file` only the module stays.
export function syncStatFile(file,decoded,base){
 const {start}=readHeader(file),geo=geometry(decoded);
 need(geo.start===start,'시작 위치');
 const out=file.slice();
 tableFinal(out).set(decoded.subarray(geo.start,geo.start+TABLE_BYTES));
 tableF(out).set(rebuildF(decoded,geo,base));
 writeHeader(out,geo,decoded);
 return out;
}
// `synced`: the file is the one that belongs to this TSR, byte for byte. Any
// other one is reported, not refused; the caller decides whether it knows it.
export function inspectStatFile(file,decoded,base){
 const {start}=readHeader(file),geo=geometry(decoded);
 return {synced:start===geo.start&&same(tableFinal(file),decoded.subarray(geo.start,geo.start+TABLE_BYTES))&&same(syncStatFile(file,decoded,base),file)};
}
// The module code without the parameters this file writes, for pinning by hash.
export function statModuleBytes(file){
 readHeader(file);
 const out=file.slice(0,MODULE_BYTES);
 out.fill(0,8,12);out.fill(0,32,48);out.fill(0,60,68);
 return out;
}
