// Moves a proven older v0.4 disc up to the newest build of its own kind, from
// that disc alone.
//
// Every build of a kind has the same size and file layout, so one small patch
// per kind serves all of them: an ordinary v1 file with the newest byte at each
// position where any older build differs. It works on a view of the disc:
//
//   the whole image, then the unpacked data of the packed files that changed
//
// Packed files are compared unpacked, because one changed value moves every
// byte behind it. The newest packed form is rebuilt from that data and a list
// of token lengths and distances, which holds no data itself. Bytes that also
// stand elsewhere in the older disc are copied from there, and sector checksums
// are computed. With the listed positions inverted, this view is the same for
// every older build, so the source hash of the patch proves the input and its
// target hash proves the result.
import {compressTsr,createMode1Sector,createMode2Form1Sector,decodeFramedLz,decompressTsr,readCdUserExtent,repackTsr,rewriteCdUserExtent} from './editor-core.mjs?v=20261113-alicecopies1&h=4787a898';
import {packedTokenWriter,readPackedTokens} from './editor-kom-recovery.mjs?v=20261113-alicecopies1&h=0dba6e27';
import {base64ToBytes,bytesEqual as same} from './editor-bytes.mjs?v=20261113-alicecopies1&h=5af34060';
import {sha256Hex} from './sha256.mjs?v=20261113-alicecopies1&h=0962fecf';
import {isReadFailure} from './nightly-migration.mjs?v=20261113-alicecopies1&h=ae3cd2e6';
import {PATCH_HEADER_SIZE,buildVerifiedPatchedBlob,inflateZlib,parsePatch,readSafeU64} from './patch-core.mjs?v=20261113-alicecopies1&h=92042dcd';

export const SECTOR=2352,DATA=2048;
const HEAD=16,MAX_UNPACKED=1024*1024;
// The one file edited images also change. It comes first in every entry and
// stays outside the hashed view in its packed form.
export const TSR=Object.freeze({extentLba:886,byteLength:215040,recordLba:20,recordOffset:1528});
export const nightlyKind=(solo,srw4)=>(solo?'solo':'linked')+(srw4?'4':'');
const unfit=cause=>Object.assign(Error('이 BIN에 맞는 업데이트가 아닙니다.',cause?{cause}:{}),{code:'NIGHTLY_UPDATE_UNFIT'});
const need=ok=>{if(!ok)throw unfit();};
// Only the six F movie headers have captions in XA Form 1 sectors. Restrict
// writes to the reviewed portion of their AVI JUNK padding. The two copies
// of the subheader, audio/video payloads, EDC and ECC are never patch data.
const movieHeaders=new Set([222490,229852,232910,236004,241904,249629]);
const standard=Object.freeze({head:HEAD,from:0,to:DATA});
const captions=Object.freeze({head:24,from:0x160,to:0x400});
export const upgradeSectorLayout=lba=>movieHeaders.has(lba)?captions:standard;
export function rebuildUpgradeSector(lba,sector){
 const layout=upgradeSectorLayout(lba),xa=layout===captions;
 need(sector.length===SECTOR&&sector[15]===(xa?2:1));
 return (xa?createMode2Form1Sector:createMode1Sector)(lba,sector.subarray(layout.head,layout.head+DATA));
}

// One kind in nightly-upgrades.mjs, with its recipes in place.
export function upgradeEntry({kinds,recipes},kind){
 const entry=Object.hasOwn(kinds,kind)?kinds[kind]:null;
 return entry&&{...entry,files:entry.files.map(file=>({...file,recipe:recipes[file.recipe]}))};
}
// `at` counts the data bytes of MODE1 sectors, 2048 to a sector.
export async function readDiscData(disc,at,length,signal){
 const first=Math.floor(at/DATA),skip=at-first*DATA;
 return (await readCdUserExtent(disc,first,Math.ceil((skip+length)/DATA)*DATA,{signal})).slice(skip,skip+length);
}
export async function openPacked(disc,file,signal){
 const packed=await readDiscData(disc,file.at,file.bytes,signal),{output,streamEnd}=decodeFramedLz(packed,MAX_UNPACKED);
 return {output,...readPackedTokens(packed.subarray(0,streamEnd),output)};
}
// The newest packed stream of `data`: the older tokens, except where the
// recipe lists others. Null when the older stream does not line up with it.
export function repackByRecipe(tokens,recipe,data){
 const out=packedTokenWriter();let at=0,old=0,pos=0;
 const get=()=>{for(let value=0,shift=0;;shift+=7){const byte=recipe[pos++];if(byte===undefined||shift>21)throw unfit();value|=(byte&127)<<shift;if(byte<128)return value;}};
 const put=(kind,length,distance)=>{
  if(at+length>data.length||kind&&(distance<1||distance>at))return false;
  for(let i=0;kind&&i<length;i++)if(data[at-distance+i]!==data[at+i])return false;
  out.token({kind,length,distance},data,at);at+=length;return true;
 };
 const keep=to=>{
  while(tokens[old]?.at<at)old++;
  while(at<to){const token=tokens[old++];if(token?.at!==at||!put(token.kind,token.length,token.distance))return false;}
  return at===to;
 };
 while(pos<recipe.length-1){
  if(!keep(at+get()))return null;
  for(let count=get();count>0;count--){
   const code=get(),kind=code&3,length=code>>>2,distance=kind?get():0;
   if(kind){if(!put(kind,length,distance))return null;}
   else for(let i=0;i<length;i++)if(!put(0,1,0))return null;
  }
 }
 return keep(data.length)?out.finish(recipe.at(-1)):null;
}
// The older disc as the patch sees it. `sectors` holds the ones that change.
async function openView(disc,files,offsets,signal){
 const sectors=new Map(),unpacked=[];let size=disc.size;
 for(const file of files){
  const {output,tokens}=await openPacked(disc,file,signal),data=new Uint8Array(file.unpacked);
  data.set(output.subarray(0,data.length));
  unpacked.push({file,tokens,data,start:size});size+=data.length;
 }
 const lbas=new Set(offsets.filter(offset=>offset<disc.size).map(offset=>Math.floor(offset/SECTOR)));
 for(const {at,bytes} of files.slice(1))for(let lba=Math.floor(at/DATA);lba*DATA<at+bytes;lba++)lbas.add(lba);
 for(const lba of [...lbas].sort((a,b)=>a-b)){
  signal?.throwIfAborted();
  const sector=new Uint8Array(await disc.slice(lba*SECTOR,(lba+1)*SECTOR).arrayBuffer());
  need(sector.length===SECTOR&&(lba<TSR.extentLba||lba>=TSR.extentLba+TSR.byteLength/DATA));
  if(movieHeaders.has(lba))need(same(sector,rebuildUpgradeSector(lba,sector)));
  else need(sector[15]===1);
  sectors.set(lba,sector);
 }
 // A listed stretch lies in the data of one sector or in one unpacked file.
 const place=(offset,length)=>{
  if(offset>=disc.size){
   const part=unpacked.find(({start,data})=>offset>=start&&offset+length<=start+data.length);
   need(part);return part.data.subarray(offset-part.start,offset-part.start+length);
  }
  const lba=Math.floor(offset/SECTOR),inside=offset-lba*SECTOR;
  const {head,from,to}=upgradeSectorLayout(lba);
  need(sectors.has(lba)&&inside>=head+from&&inside+length<=head+to);
  return sectors.get(lba).subarray(inside,inside+length);
 };
 return {sectors,unpacked,place};
}
// The view of the newest disc with the positions in `records` inverted, made
// from an older disc. `records` lists [offset, newest bytes].
export async function upgradeSource(disc,{files,copies},records,signal){
 need(files[0].at===TSR.extentLba*DATA&&files[0].bytes===TSR.byteLength);
 const {sectors,unpacked,place}=await openView(disc,files,[...copies.flatMap(([to,from])=>[to,from]),...records.map(([offset])=>offset)],signal);
 for(const [to,from,length] of copies)place(to,length).set(place(from,length).slice());
 for(const [offset,bytes] of records)place(offset,bytes.length).set(bytes);
 for(const {file,tokens,data} of unpacked.slice(1)){
  const stream=repackByRecipe(tokens,base64ToBytes(file.recipe),data);
  need(stream&&stream.length<=file.bytes);
  const packed=new Uint8Array(file.bytes);packed.set(stream);
  need(sha256Hex(packed)===file.sha256);
  for(let done=0;done<packed.length;){
   const inside=(file.at+done)%DATA,take=Math.min(DATA-inside,packed.length-done);
   sectors.get(Math.floor((file.at+done)/DATA)).set(packed.subarray(done,done+take),HEAD+inside);done+=take;
  }
 }
 for(const [lba,sector] of sectors)sector.set(rebuildUpgradeSector(lba,sector));
 for(const [offset,bytes] of records)place(offset,bytes.length).set(bytes.map(byte=>byte^255));
 const parts=[],blank=new Uint8Array(SECTOR-HEAD);let at=0;
 const put=(start,bytes)=>{if(start>at)parts.push(disc.slice(at,start));parts.push(bytes);at=start+bytes.length;};
 for(let i=0;i<TSR.byteLength/DATA;i++)sectors.set(TSR.extentLba+i,null);
 for(const [lba,sector] of [...sectors].sort(([a],[b])=>a-b))if(sector)put(lba*SECTOR,sector);else put(lba*SECTOR+HEAD,blank);
 if(at<disc.size)parts.push(disc.slice(at));
 return new Blob([...parts,...unpacked.map(({data})=>data)]);
}
async function recordsOf(bytes,{bodyUncompressedSize}){
 const body=await inflateZlib(bytes.subarray(PATCH_HEADER_SIZE),bodyUncompressedSize),view=new DataView(body.buffer,body.byteOffset,body.byteLength),out=[];
 for(let at=0;at<body.length;){const length=view.getUint32(at+8);out.push([readSafeU64(view,at,'offset'),body.subarray(at+44,at+44+length)]);at+=44+length;}
 return out;
}
// The pinned patch of one kind, from this site only. Anything but the listed
// file counts as not received.
export async function fetchUpgradePatch({url,size,sha256},{signal}={}){
 const address=new URL('../'+url,import.meta.url),bytes=new Uint8Array(size);let at=0;
 address.searchParams.set('build',sha256);
 try{
  const response=await fetch(address,{signal,redirect:'error',credentials:'same-origin',referrerPolicy:'no-referrer'});
  if(!response.ok||!response.body)throw Error(`status ${response.status}`);
  const reader=response.body.getReader();
  try{
   for(;;){
    const {done,value}=await reader.read();
    if(done)break;
    if(value.length>size-at)throw Error('longer than listed');
    bytes.set(value,at);at+=value.length;
   }
  }finally{await reader.cancel().catch(()=>{});}
  if(at!==size||sha256Hex(bytes)!==sha256)throw Error('not the listed file');
 }catch(cause){
  signal?.throwIfAborted();
  throw Object.assign(Error('v0.4 업데이트 파일을 내려받지 못했습니다.',{cause}),{code:'NIGHTLY_UPDATE_UNAVAILABLE'});
 }
 return bytes;
}
// `base` is the unedited stand-in made by proveNightlyBase(), `patch` the bytes
// of the patch for its kind and `entry` that kind in nightly-upgrades.mjs.
// An unedited older disc becomes the published newest one byte for byte; for
// an edited one only the packed form of TSR.BIN differs.
export async function upgradeNightlyDisc(base,patch,entry,{signal,onProgress}={}){
 let source,parsed,blob;
 try{
  parsed=await parsePatch(patch,entry.descriptor);
  source=await upgradeSource(base,entry,await recordsOf(patch,parsed),signal);
  ({blob}=await buildVerifiedPatchedBlob(source,parsed,{signal,onProgress}));
 }catch(error){
  signal?.throwIfAborted();
  // A file that cannot be read is a different matter from one that differs.
  throw error?.code==='NIGHTLY_UPDATE_UNFIT'||isReadFailure(error)?error:unfit(error);
 }
 const [file]=entry.files,start=TSR.extentLba*SECTOR,end=start+TSR.byteLength/DATA*SECTOR;
 const next=new Uint8Array(await blob.slice(base.size,base.size+file.unpacked).arrayBuffer());
 // Its sectors are the older ones again until the newest data is written.
 const disc=new Blob([blob.slice(0,start),base.slice(start,end),blob.slice(end,base.size)]);
 const packed=await readCdUserExtent(base,TSR.extentLba,TSR.byteLength,{signal}),payload=new Uint8Array(TSR.byteLength);
 const {output,tokens}=await openPacked(base,file,signal),exact=repackByRecipe(tokens,base64ToBytes(file.recipe),next);
 if(exact?.length<=payload.length)payload.set(exact);
 if(sha256Hex(payload)!==file.sha256){
  let bytes=same(output,next)?packed:(await repackTsr(packed,next,{signal}))?.bytes;
  if(!bytes||bytes.length>payload.length)bytes=await compressTsr(next,{signal,completeNearMatches:true});
  need(bytes.length<=payload.length&&same(decompressTsr(bytes),next));
  payload.fill(0).set(bytes);
 }
 return (await rewriteCdUserExtent(disc,TSR,payload,{signal})).outputBlob;
}
