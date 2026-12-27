// The standalone Nightly keeps an ordinary motion table in TSR.BIN. At boot
// and at soft reset, a short list replaces entries with captioned versions.
// The Fourth equipment packs duplicate motions, moving the caption storage.
// Only offsets, lengths and hashes live here. All scripts and captions come
// from the input disc.
import {outputCrc32,writtenImageId} from './output-crc.mjs?v=20261113-alicecopies1&h=f47f45f9';
import {hashNightlyBlob} from './nightly-linked-trust.mjs?v=20261113-alicecopies1&h=4c7eee53';
import {publishedBinCrc32} from './save-zip.mjs?v=20261113-alicecopies1&h=7cfb6afd';
import {LINKED_SRW4_HASH,SOLO_SRW4_HASH} from './nightly-srw4-profile.mjs?v=20261113-alicecopies1&h=d47ed971';
import {SOLO} from './nightly-solo-build.mjs?v=20261113-alicecopies1&h=1dddc610';
import {NIGHTLY} from './nightly-build.mjs?v=20261113-alicecopies1&h=f98c05e2';
import {sha256Hex as hash} from './sha256.mjs?v=20261113-alicecopies1&h=0962fecf';
import {bytesEqual as same,dataView as view} from './editor-bytes.mjs?v=20261113-alicecopies1&h=5af34060';
import {readCdUserExtent,rewriteCdUserExtent} from './editor-core.mjs?v=20261113-alicecopies1&h=4787a898';
import {readResidentBlock,writeResidentBlock} from './nightly-resident-block.mjs?v=20261113-alicecopies1&h=588dd103';

const plainCaptionHash='5979a297388094f7e0943460e370af90c940cd26c5bcaf418165f1de985548c6';
const indexHashes=['923b6bc807b8f9e3ce051af91835191da393b129a109712c0b27fb6a9869ed24',
 '79d9e38f06767b768eec627bcba73ca0764945c7684d203980a84479c792add9'];
// Entry, original length, start of the preserved script in the packed archive.
const slots=[
 [112,3091,251067],[113,2827,254158],[114,3120,256985],[115,3921,260105],
 [116,2612,264026],[117,6551,266638],[118,1366,273189],[119,1424,274555],
 [120,2293,275979],[121,1813,278272],[122,8269,280085],[124,2296,288662],
 [306,6764,688359],[307,5618,695123],[308,5744,700741],[309,5744,706485],
 [576,2879,936167],[577,3073,939046],[578,3426,942119],
];
const header=0x1818,caption=0x2050,step=0x2800;
const cell=i=>24+8*i;
const start=(packed,i)=>packed?0x105000+step*i:i<13?0xe9800+step*i:0x16a000+step*(i-13);
const aliases=[[424,88],[693,75]];
function need(ok){
 if(!ok)throw Object.assign(Error('이벤트 자막과 전투 연출의 주소표를 확인하지 못했습니다.'),{code:'EDITOR_BATTLE_COMPONENT_INVALID'});
}
function rows(bodies,packed){
 const result=slots.map(([id],i)=>{const at=start(packed,i);return [id,1,at,at+bodies[i].length];});
 if(!packed)for(const [id,n] of aliases)result.push([id,n,0x56d9,0x5d03]);
 return result.sort((a,b)=>a[0]-b[0]);
}
function indexTable(bodies,packed){
 const entries=rows(bodies,packed),bytes=new Uint8Array(16*entries.length+4),d=view(bytes);
 entries.forEach(([id,n,a,b],i)=>{
  [0x20240358+cell(id),n,a,b].forEach((v,j)=>d.setUint32(i*16+4*j,v));
 });
 need(hash(bytes)===indexHashes[Number(packed)]);
 return bytes;
}
function overlay(plain,bodies,packed){
 const bytes=plain.slice(),d=view(bytes);
 for(const [id,n,a,b] of rows(bodies,packed)){
  for(let j=id;j<id+n;j++){d.setUint32(cell(j),a);d.setUint32(cell(j)+4,b);}
 }
 const ranges=bodies.map((body,i)=>[start(packed,i),start(packed,i)+body.length]);
 // No retained motion can be overwritten. This includes the Ex-S beam pose.
 for(let id=0;id<768;id++){
  const a=d.getUint32(cell(id)),b=d.getUint32(cell(id)+4);
  if(!slots.some(row=>row[0]===id))need(!ranges.some(([lo,hi])=>lo<b&&hi>a));
 }
 for(const [i,body] of bodies.entries()){
  const at=ranges[i][0];
  if(packed)need(!bytes.subarray(at,at+body.length).some(Boolean));
  bytes.set(body,at);
 }
 return bytes;
}
// Recreate all 768 original records before asking the ordinary motion codec
// to check the archive. A packed archive also has its own length ledger.
export function openMotionCaptions(bytes){
 if(bytes.length!==1599308)return null;
 const d=view(bytes),first=d.getUint32(cell(slots[0][0]));
 if(first!==start(false,0)&&first!==start(true,0))return null;
 const packed=first===start(true,0);
 const bodies=slots.map(([id,length],i)=>{
  const a=d.getUint32(cell(id)),b=d.getUint32(cell(id)+4);
  need(a===start(packed,i)&&a+caption+8<=b&&b<=Math.min(bytes.length,a+step));
  need(d.getUint32(a+caption)===0x4b534631&&d.getUint16(a+caption+4)===b-a-caption);
  need(!bytes.subarray(a+length,a+caption).some(Boolean));
  return bytes.subarray(a,b);
 });
 const plain=bytes.slice(),p=view(plain);
 if(packed){
  slots.forEach(([id,length,at],i)=>{
   plain.fill(0,start(true,i),start(true,i)+bodies[i].length);
   p.setUint32(cell(id),at);p.setUint32(cell(id)+4,at+length);
  });
 }else{
  need(hash(bytes)===plainCaptionHash);
  let at=header;
  for(let i=0;i<768;i++){
   const a=d.getUint32(cell(i)),length=slots.find(row=>row[0]===i)?.[1]??(d.getUint32(cell(i)+4)-a);
   need(length>0&&a+length<=bytes.length&&at+length<=bytes.length);
   plain.set(bytes.subarray(a,a+length),at);
   p.setUint32(cell(i),at);at+=length;p.setUint32(cell(i)+4,at);
  }
  need(at===bytes.length);
 }
 need(same(overlay(plain,bodies,packed),bytes));
 return {plain,packed,bodies};
}
export function captionedMotion(captions,plain,packed){
 const result=overlay(plain,captions.bodies,packed);
 if(!packed)need(hash(result)===plainCaptionHash);
 return result;
}

const bootHashes=[
 '2ec957e3c8c7fd4fb1b139648c1b4505dcc090a327dd4f912ee6c750e0b4817c',
 '1d4bce72ebb18933b165914c0d1194b76dd9cc14af8ecbf300186a310fb59d1b',
];
// The linked path and the standalone path both write the Fourth indicator.
// The rest of this page must be a reviewed loading screen.
export async function setNightlyIndicator(blob,{linked,fourth,edited,signal}){
 const file={extentLba:39,byteLength:2048},at=0x5f9;
 const page=await readCdUserExtent(blob,file.extentLba,file.byteLength,{signal});
 const flags=page[at];
 page[at]&=~10;
 need(hash(page)===bootHashes[Number(linked)]);
 page[at]|=(fourth===undefined?flags&8:fourth?8:0)|(edited===undefined?flags&2:edited?2:0);
 return page[at]===flags?{outputBlob:blob,changedSectors:[]}:rewriteCdUserExtent(blob,file,page,{signal});
}

export async function writeCaptionLayout(blob,captions,packed,fourth,{signal}={}){
 const setup=await setNightlyIndicator(blob,{linked:false,fourth,signal});
 if(captions.packed===packed)return setup;
 const from=indexTable(captions.bodies,captions.packed),to=indexTable(captions.bodies,packed);
 const code={extentLba:54,byteLength:4096},at=0x768,reset=0x1b88;
 const [exe,resident,map]=await Promise.all([
  readCdUserExtent(setup.outputBlob,code.extentLba,code.byteLength,{signal}),
  readResidentBlock(setup.outputBlob,{signal}),
  readCdUserExtent(setup.outputBlob,991,2048,{signal}),
 ]);
 need(resident&&same(exe.subarray(at,at+from.length),from)
  &&same(resident.bytes.subarray(reset,reset+from.length),from));
 // The shorter table exposes the original SH-2 padding and 32 map bytes.
 const nop=new Uint8Array(32);for(let i=1;i<32;i+=2)nop[i]=9;
 const tail=map.subarray(0x580,0x5a0);
 if(packed){
  exe.set(nop,at+to.length);resident.bytes.set(tail,reset+to.length);
 }else{
  need(same(exe.subarray(at+from.length,at+to.length),nop)
   &&same(resident.bytes.subarray(reset+from.length,reset+to.length),tail));
 }
 exe.set(to,at);resident.bytes.set(to,reset);
 const boot=await rewriteCdUserExtent(setup.outputBlob,code,exe,{signal});
 const stored=await writeResidentBlock(boot.outputBlob,resident,resident.bytes,{signal});
 return {outputBlob:stored.outputBlob,changedSectors:[...setup.changedSectors,...boot.changedSectors,...stored.changedSectors]};
}

// Clean standalone Fourth exports in the full editor, in order: automatic
// ALICE, ALICE declined, and the numbers-only Fourth build after copying
// its unchanged stats to both tables. These ZIP checksums control only the
// boot label. They never grant provenance, select a patch or supply a hash.
const CLEAN_SOLO_FOURTH_EXPORTS=[0x7c8e501e,0x32d4b60a,0x146209d3];
export async function markNightlyExport(result,linked,{signal,onProgress,unhashed=false}={}){
 if(!result.bytesChanged||publishedBinCrc32(result.sha256)!==undefined)return result;
 const blank=await setNightlyIndicator(result.outputBlob,{linked,edited:false,signal});
 const crc=await outputCrc32(blank.outputBlob,{signal,onProgress});
 const stock=linked?[publishedBinCrc32(NIGHTLY.target.sha256),publishedBinCrc32(LINKED_SRW4_HASH)]
  :[publishedBinCrc32(SOLO.target.sha256),publishedBinCrc32(SOLO_SRW4_HASH),...CLEAN_SOLO_FOURTH_EXPORTS];
 const edited=!stock.includes(crc);
 if(edited===Boolean(blank.changedSectors.length))return result;
 const {outputBlob}=edited?await setNightlyIndicator(result.outputBlob,{linked,edited,signal}):blank;
 const sha256=unhashed?await writtenImageId(outputBlob,{signal}):await hashNightlyBlob(outputBlob,signal,{onProgress,withCrc:true});
 return {...result,outputBlob,sha256,bytesChanged:result.bytesChanged+2352,receipt:{...result.receipt,sha256}};
}
