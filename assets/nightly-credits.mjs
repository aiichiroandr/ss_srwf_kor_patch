// F and Final use the same movie number for different endings. Keep Final's
// index intact and add a new extent, sourced only from the user's F track.
// The reversible layout lets the ordinary editor prove ALL the original
// sectors, including the four changed here, against its existing profiles.
import {F_CREDITS_LBA,F_CREDITS_BYTES,F_CREDITS_SECTORS,WITH_F_CREDITS_SIZE,F_CREDITS_HASH,F_CREDITS_FOURTH_HASH} from './nightly-ending-layout.mjs?v=20261113-alicecopies1&h=0a0313d8';
import {createMode1Sector} from './editor-core.mjs?v=20261113-alicecopies1&h=7fa24241';
import {Sha256} from './sha256.mjs?v=20261113-alicecopies1&h=0962fecf';
import {Crc32,noteBlobCrc32} from './crc32.mjs?v=20261113-alicecopies1&h=dbb17890';
import {joinCrc32} from './crc32-join.mjs?v=20261113-alicecopies1&h=211325ac';
import {outputCrc32} from './output-crc.mjs?v=20261113-alicecopies1&h=4682206e';
import {localImageId} from './editor-provenance.mjs?v=20261113-alicecopies1&h=8afbe811';
import {hashNightlyBlob} from './nightly-linked-trust.mjs?v=20261113-alicecopies1&h=55afdc72';

const SECTOR=2352,USER=2048,CORE=F_CREDITS_LBA*SECTOR,LENGTH=F_CREDITS_SECTORS*SECTOR;
const START=78646*SECTOR,END=START+LENGTH,CHUNK=512*SECTOR;
const tailSha='8255f8abf3284013c9056800641cbea664f58bb88dad5e239570a1cac7d8c27e',tailCrc=0x72d3aa0f;
const verified=new WeakSet(),crcOf=bytes=>new Crc32().update(bytes).value();
const published=new Map([
 ['d393875ea331258837ca338ef02a0ce43a830f7ee1a5a2b578270d278f9fd86d',{sha:F_CREDITS_HASH,base:0x1c33f674,full:0x78ff7049}],
 ['055fea85f338703aea660aa3d1fdce8fa8b16bbd73ec89a8b956d9bab32fd1b7',{sha:F_CREDITS_FOURTH_HASH,base:0x168aa4a9,full:0x5a6e9142}],
]);
export const withCreditsHash=hash=>published.get(hash)?.sha;
const requireMatch=ok=>{
 if(!ok)throw Object.assign(Error('F 엔딩 영상 또는 디스크의 영상 목록을 확인하지 못했습니다. F 원본과 완결편 원본으로 다시 만들어 주세요.'),{code:'EDITOR_IMAGE_F_CREDITS_INVALID'});
};
async function read(blob,start,end,signal){
 signal?.throwIfAborted();
 const bytes=new Uint8Array(await blob.slice(start,end).arrayBuffer());
 signal?.throwIfAborted();
 requireMatch(bytes.length===end-start);
 return bytes;
}
function prove(blob,hash){
 requireMatch(blob.size===LENGTH&&hash.hex()===tailSha);
 verified.add(blob);
 return blob;
}
// A replacement worker and a freshly picked disc do not inherit the first
// worker's proof. Check the complete new extent again in bounded reads.
export async function verifyEnding(blob,signal){
 requireMatch(blob instanceof Blob&&blob.size===LENGTH);
 if(verified.has(blob))return blob;
 const hash=new Sha256();
 for(let pos=0;pos<LENGTH;pos+=CHUNK)hash.update(await read(blob,pos,Math.min(pos+CHUNK,LENGTH),signal));
 return prove(blob,hash);
}
// Capture only the overlapping bytes of each proven donor block. 2352 does
// not divide the verifier's block size. Carry partial sectors across blocks,
// and never retain unneeded bytes or read the F track a second time.
export function collectFEnding(){
 const parts=[],hash=new Sha256();
 let pos=START,sector=0,used=0;
 const buffer=new Uint8Array(CHUNK);
 function flush(){
  const count=used/SECTOR,raw=new Uint8Array(used);
  requireMatch(Number.isInteger(count));
  for(let n=0;n<count;n++,sector++){
   const user=n*SECTOR+16,length=Math.min(USER,F_CREDITS_BYTES-sector*USER);
   raw.set(createMode1Sector(F_CREDITS_LBA+sector,buffer.subarray(user,user+length)),n*SECTOR);
  }
  hash.update(raw);parts.push(new Blob([raw]));used=0;
 }
 function take(start,bytes){
  const end=Math.min(END,start+bytes.length);
  if(end<=pos||start>=END)return;
  requireMatch(start<=pos);
  while(pos<end){
   const n=Math.min(end-pos,buffer.length-used);
   buffer.set(bytes.subarray(pos-start,pos-start+n),used);
   pos+=n;used+=n;
   if(used===buffer.length||pos===END)flush();
  }
 }
 return {
  start:START,end:END,take,
  async finish(donor,signal){
   // The whole-file verifier, used without native block checks, has no callback.
   if(pos===START)while(pos<END)take(pos,await read(donor,pos,Math.min(pos+CHUNK,END),signal));
   signal?.throwIfAborted();
   requireMatch(pos===END&&sector===F_CREDITS_SECTORS&&!used);
   return prove(new Blob(parts),hash);
  }
 };
}
const hex=s=>Uint8Array.from(s.match(/../g),n=>parseInt(n,16));
const fields=[
 [16,80,'a62e040000042ea6','8668040000046886'], // ISO volume sectors, both byte orders
 [20,1126,'dcd43f1e1e3fd4dc','025e612222615e02'], // MOVIE.BIN length
 [392,56,'202122ffff','20212223ff'], // expose the F row only with its data
 [7258,128,'ffffffffffffffff','2092600022615e02'], // new movie offsets
];
async function layout(blob,reverse,signal){
 const parts=[];
 let pos=0,delta=0;
 for(const [lba,offset,oldValue,newValue] of fields){
  const at=lba*SECTOR,end=at+SECTOR,raw=await read(blob,at,end,signal),data=raw.slice(16,16+USER);
  const before=hex(reverse?newValue:oldValue),after=hex(reverse?oldValue:newValue);
  requireMatch(before.every((b,i)=>b===data[offset+i])&&createMode1Sector(lba,data).every((b,i)=>b===raw[i]));
  data.set(after,offset);
  const replacement=createMode1Sector(lba,data);
  parts.push(blob.slice(pos,at),replacement);
  // CRC of an equal-length replacement advances by the exact unchanged suffix.
  delta^=joinCrc32([[crcOf(raw)^crcOf(replacement),SECTOR],[0,CORE-end]]);
  pos=end;
 }
 parts.push(blob.slice(pos,CORE));
 return {parts,delta};
}
export async function splitEnding(blob,{signal}={}){
 requireMatch(blob instanceof Blob&&blob.size===WITH_F_CREDITS_SIZE);
 const {parts}=await layout(blob,true,signal);
 const ending=await verifyEnding(blob.slice(CORE),signal);
 return {core:new Blob(parts,{type:'application/octet-stream'}),ending};
}
export async function attachEnding(result,ending,{signal,onProgress,unhashed=false}={}){
 const core=result.outputBlob,pin=published.get(result.sha256);
 requireMatch(core instanceof Blob&&core.size===CORE);
 await verifyEnding(ending,signal);
 const {parts,delta}=await layout(core,false,signal);
 const outputBlob=new Blob([...parts,ending],{type:'application/octet-stream'});
 const crc=pin?.base??await outputCrc32(core,{signal,onProgress});
 const verifiedBinCrc32=joinCrc32([[(crc^delta)>>>0,CORE],[tailCrc,LENGTH]]);
 requireMatch(outputBlob.size===WITH_F_CREDITS_SIZE&&(!pin||verifiedBinCrc32===pin.full));
 noteBlobCrc32(outputBlob,verifiedBinCrc32);
 const sha256=pin?.sha??(unhashed?localImageId():await hashNightlyBlob(outputBlob,signal,{onProgress}));
 const size=outputBlob.size;
 signal?.throwIfAborted();
 return {...result,outputBlob,sha256,size,verifiedBinCrc32,...(result.receipt?{receipt:{...result.receipt,sha256,size}}:{})};
}
