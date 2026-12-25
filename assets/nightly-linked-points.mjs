// The hand and muzzle points of the F-linked v0.4 disc: those of added units, and
// those of the Ex-S for either pose of its beam.
//
// BTSR.BIN holds 32 lists of [unit number, x, y] in front of a packed sprite
// bank. Both readers in the game (06038FFC, 0603910C) take the first entry with
// the unit's number, or else the x, y behind the FFFF that closes the list. An
// entry that repeats the closing values, or a second entry for one unit, is
// therefore never needed, and a list may run on into another one with the same
// closing values and no unit of its own. The game loads the file by its exact
// length, so the lists cannot grow past the bank. That makes the room for the
// new units; the rest of the file is not touched. Behind the lists' own length the
// editor's format is named (SRWBAP0n): 7 with the beam pose, 5 without.
import {locateIsoFiles,readCdUserExtent} from './editor-core.mjs?v=20261113-alicecopies1&h=f7b379e5';
import {BATTLE_HAND_POINTS,BATTLE_MUZZLE_POINTS_V5,BATTLE_MUZZLE_POINTS_V7} from './editor-battle-handpoints.mjs?v=20261113-alicecopies1&h=6566079f';
import {dataView as view} from './editor-bytes.mjs?v=20261113-alicecopies1&h=5af34060';
import {sha256Hex} from './sha256.mjs?v=20261113-alicecopies1&h=0962fecf';

const LISTS=32,BASE=75409,SIZE=80807,ALLOCATED=81920,BANK=80,HAND=9,END=65535,FIRST_ADDED=437;
const EXS='ex-s-gundam',SHIPPED_EXS=432,POSE_LISTS=[25,26,27,28],DIGIT=SIZE+7,DIGITS={true:0x37,false:0x35};
function fail(message='F 연동판의 무기 부착 좌표를 확인하지 못했습니다.',details){throw Object.assign(Error(message),{code:'EDITOR_BATTLE_COMPONENT_INVALID',details:{component:'hand-points',...details}});}
const key=([id,x,y])=>`${id},${x},${y}`;

const muzzle=pose=>pose?BATTLE_MUZZLE_POINTS_V7:BATTLE_MUZZLE_POINTS_V5;
export function readPointPose(file){
 const pose=[true,false].find(pose=>file[DIGIT]===DIGITS[pose]);if(pose===undefined)fail();
 return pose;
}
// BTSR.BIN of a disc, by whole sectors.
export async function linkedPointFile(blob,signal){
 const {btsr}=await locateIsoFiles(blob,signal,['BTSR.BIN']),file={...btsr,byteLength:ALLOCATED};
 if(btsr.byteLength!==SIZE)fail();
 return {file,bytes:await readCdUserExtent(blob,file.extentLba,file.byteLength,{signal})};
}

// Every list as the game sees it: first entry per unit, closing values left out.
export function readPointLists(file){
 if(file.length!==ALLOCATED)fail();
 const v=view(file),bankAt=BANK+v.getUint32(BANK);
 if(bankAt<=BASE+LISTS*2||bankAt>=SIZE)fail();
 const lists=Array.from({length:LISTS},(_,i)=>{
  const cell=BASE+i*2,entries=[],seen=new Set();let at=cell+v.getUint16(cell);
  for(;at+4<=bankAt;at+=4){
   const id=v.getUint16(at),x=v.getInt8(at+2),y=v.getInt8(at+3);
   if(id===END)return {entries:entries.filter(e=>e[1]!==x||e[2]!==y),end:[END,x,y]};
   if(!seen.has(id)){seen.add(id);entries.push([id,x,y]);}
  }
  fail();
 });
 return {lists,bankAt};
}
const pack=entries=>{const out=new Uint8Array(entries.length*4),v=view(out);entries.forEach(([id,x,y],i)=>{v.setUint16(i*4,id);v.setInt8(i*4+2,x);v.setInt8(i*4+3,y);});return out;};
// The points a preset needs, list by list.
const pointsOf=(preset,pose)=>[[HAND,BATTLE_HAND_POINTS[preset]],...Object.entries(muzzle(pose)).map(([list,points])=>[Number(list),points[preset]])].filter(([,xy])=>xy);
function withUnits(lists,units,pose){
 const out=lists.map((list,index)=>({end:list.end,entries:list.entries.filter(([id])=>id<FIRST_ADDED&&!(id===SHIPPED_EXS&&POSE_LISTS.includes(index)))}));
 const add=(id,list,[x,y])=>{if(x!==out[list].end[1]||y!==out[list].end[2])out[list].entries.push([id,x,y]);};
 for(const list of POSE_LISTS)add(SHIPPED_EXS,list,muzzle(pose)[list][EXS]);
 for(const {recordIndex,preset} of units)for(const [list,xy] of pointsOf(preset,pose))add(recordIndex,list,xy);
 return out;
}
// The shipped lists with the other pose: four entries and the digit.
function withPose(file,pose){
 const out=file.slice(),v=view(out);out[DIGIT]=DIGITS[pose];
 for(const list of POSE_LISTS){
  let at=BASE+list*2+v.getUint16(BASE+list*2);
  while(v.getUint16(at)!==SHIPPED_EXS){if(v.getUint16(at)===END||at+8>SIZE)fail();at+=4;}
  muzzle(pose)[list][EXS].forEach((value,i)=>v.setInt8(at+2+i,value));
 }
 return out;
}
// Chains of lists, each running on into the next: a list keeps only the entries
// the next one does not have. The pair that saves most is joined first.
function chains(lists){
 const items=lists.map((list,index)=>({index,list,values:new Map(list.entries.map(entry=>[entry[0],key(entry)])),next:null,led:false})),pairs=[];
 for(const a of items)for(const b of items){
  if(a===b||key(a.list.end)!==key(b.list.end)||a.values.size<b.values.size||a.values.size===b.values.size&&a.index>b.index)continue;
  let equal=0,within=true;for(const [id,value] of b.values){if(!a.values.has(id)){within=false;break;}if(a.values.get(id)===value)equal++;}
  if(within)pairs.push({a,b,equal});
 }
 for(const {a,b} of pairs.sort((p,q)=>q.equal-p.equal||q.b.values.size-p.b.values.size||p.a.values.size-q.a.values.size||p.a.index-q.a.index||p.b.index-q.b.index))if(!a.next&&!b.led){a.next=b;b.led=true;}
 return items.filter(item=>!item.led).map(head=>{
  const entries=[],starts=[];let item=head;
  for(;;item=item.next){
   starts.push([item.index,entries.length*4]);
   entries.push(...item.list.entries.filter(entry=>item.next?.values.get(entry[0])!==key(entry)).sort((a,b)=>a[0]-b[0]));
   if(!item.next)return {starts,bytes:pack([...entries,item.list.end])};
  }
 });
}
// `units`: the added ones only, in number order; without any the lists keep their
// shipped places. A chain may begin with the byte the one before it ends with: the
// game reads these lists byte by byte.
export function writePointLists(file,units,pose=true){
 const {lists,bankAt}=readPointLists(file),out=file.slice(),v=view(out);let at=BASE+LISTS*2,last=-1;
 if(!units.length)return {bytes:withPose(file,pose)};
 out[DIGIT]=DIGITS[pose];
 for(const {starts,bytes} of chains(withUnits(lists,units,pose)).sort((a,b)=>Number(a.bytes.at(-1)!==0)-Number(b.bytes.at(-1)!==0)||a.starts[0][0]-b.starts[0][0])){
  const start=bytes[0]===last?at-1:at;at=start+bytes.length;last=bytes.at(-1);
  if(at<=bankAt){out.set(bytes,start);for(const [index,offset] of starts)v.setUint16(BASE+index*2,start+offset-BASE-index*2);}
 }
 const usedBytes=at-BASE,limitBytes=bankAt-BASE;
 if(at>bankAt)fail('추가한 기체의 무기 부착 좌표를 넣을 자리가 부족합니다. 추가한 기체를 줄여 주세요.',{reason:'capacity',usedBytes,limitBytes});
 out.fill(0,at,bankAt);
 return {bytes:out,usedBytes,limitBytes};
}
// What the shipped file says, whatever units were added and whichever pose is
// set: everything outside the lists byte for byte, and each list by its meaning.
export function pointListDigest(file){
 const {lists,bankAt}=readPointLists(file),rest=file.slice();rest.fill(0,BASE,bankAt);rest[DIGIT]=0;
 const meaning=lists=>JSON.stringify(lists.map(list=>[key(list.end),...list.entries.filter(([id])=>id<FIRST_ADDED).sort((a,b)=>a[0]-b[0]).map(key)]));
 if(meaning(lists)!==meaning(withUnits(lists,[],readPointPose(file))))fail();
 return sha256Hex(new TextEncoder().encode(JSON.stringify([bankAt,sha256Hex(rest),meaning(withUnits(lists,[],true))])));
}
