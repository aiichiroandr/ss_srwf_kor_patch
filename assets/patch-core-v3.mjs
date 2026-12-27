import {LINKED_INTEGRITY} from './nightly-linked-integrity.mjs?v=20261113-alicecopies1&h=2471d9c1';
import {SOLO_INTEGRITY} from './nightly-solo-integrity.mjs?v=20261113-alicecopies1&h=2dc399b5';
import {authenticateLinkedNightlyDonor} from './nightly-donor.mjs?v=20261113-alicecopies1&h=e42f3d11';
import {Sha256} from './sha256.mjs?v=20261113-alicecopies1&h=0962fecf';
import {noteProven,provenAs} from './proven-files.mjs?v=20261113-alicecopies1&h=b4d3f786';
export {noteProven,provenAs};

// Bounded subset of RFC 3284 VCDIFF: default table, no secondary codecs,
// no external/previous target windows. xdelta's optional window checksum is
// covered by immutable patch SHA-256 and mandatory final whole-image SHA-256.
export const PATCH_FORMAT_V3='srwf.sparse-byte-delta.v3';
// v3.1 (linked only): the VCDIFF source is the authenticated Final stock
// followed by the authenticated F Rev B Track 1, so bytes that exist on the
// F disc are COPYs and never ship as patch data. Refs and checks are as v3.
export const PATCH_FORMAT_V3_1='srwf.sparse-byte-delta.v3.1';
export const V3_PATCH_MAX=80*1024*1024;
// The published v3.1 descriptor pins this exact donor (scripts/nightly_gate.py
// and the native block pins); the parser itself also accepts small fixtures.
export const V31_DONOR=Object.freeze({size:238711536,sha256:'66fe113b6c0d99dc74c9f32e587466877719ecd67a59a7c1adea1b71f5e5707a'});
// The F stock profile (all tracks joined) starts with exactly Track 1.
export const F_ALL_TRACKS_SIZE=578512032;
// The single switch for the video-only donor ("existing F-linked BIN",
// authenticated by its six movie payloads only). It cannot supply the other F
// bytes a v3.1 window copies, so v3.1 fails closed (never list v3.1 here).
// To keep that path, publish the linked package as v3 (package_full.py
// --linked-format v3); the site then accepts it again without a code change.
export const VIDEO_ONLY_DONOR_FORMATS=Object.freeze([PATCH_FORMAT_V3]);
export const DONOR_TRACK1_REQUIRED_MESSAGE='이 Nightly 연동 패치는 F 본편 정품 Track 1(Rev B 21M) 또는 F 정품 전체 트랙 합본 BIN이 필요합니다. 기존 F 연동 BIN으로는 만들 수 없습니다.';
const WINDOW=2*1024*1024, MAX_DISC=333000*2352;
const err=(code,message)=>Object.assign(new Error(message),{code});
const live=s=>{if(s?.aborted)throw s.reason??new DOMException("취소됨","AbortError");};
const check=(ok)=>{if(!ok)throw err('PATCH_PARSE_FAILED','Invalid Nightly delta');};
function reader(bytes){
 let i=0;
 return {
  get remaining(){return bytes.length-i;},
  byte(){check(i<bytes.length);return bytes[i++];},
  take(n){check(n>=0&&n<=bytes.length-i);const r=bytes.subarray(i,i+n);i+=n;return r;},
  int(){let n=0;for(let k=0;k<5;k++){const b=this.byte();n=n*128+(b&127);check(n<=MAX_DISC+WINDOW);if(b<128)return n;}check(false);}
 };
}
const table=[[[0,0,0]]];
for(let i=0;i<=17;i++)table.push([[1,i,0]]);
for(let m=0;m<9;m++)for(let i=0;i<=15;i++)table.push([[2,i?i+3:0,m]]);
for(let m=0;m<9;m++)for(let a=1;a<=4;a++)for(let c=4;c<=(m<6?6:4);c++)table.push([[1,a,0],[2,c,m]]);
for(let m=0;m<9;m++)table.push([[2,4,m],[1,1,0]]);
const plans=new WeakMap();
const pinnedPlans=new WeakMap(), verifiedOutputBlobs=new WeakMap();
// Proof belongs to this exact immutable Blob instance and this module realm.
// Nothing selected or transferred by the caller can acquire it implicitly.
export function isVerifiedBuiltV3Blob(blob,sha256){
 return typeof sha256==='string'&&verifiedOutputBlobs.get(blob)===sha256;
}
function nativePinnedIntegrity(plan, enabled = true) {
 const subtle=globalThis.crypto?.subtle;
 const pins=pinnedPlans.get(plan);
 return enabled&&pins&&typeof subtle?.digest==='function'
   ? {pins,digest:subtle.digest.bind(subtle)} : null;
}
async function matchesBlock(digest,bytes,expected) {
 if(typeof expected!=='string')return false;
 const actual=new Uint8Array(await digest('SHA-256',bytes));
 return actual.length===32&&Array.from(actual,b=>b.toString(16).padStart(2,'0')).join('')===expected;
}
const until=(promise,signal)=>!signal?promise:new Promise((resolve,reject)=>{
 const stop=()=>reject(signal.reason??new DOMException("취소됨","AbortError"));
 if(signal.aborted){stop();return;}
 signal.addEventListener('abort',stop,{once:true});
 promise.then(resolve,reject).finally(()=>signal.removeEventListener('abort',stop));
});
// While one block is checked the next ones are already being read. A file that was read from front to back and found
// right before (`sha256`) is not checked again: it is only read, and only if `onBlock` takes bytes from it.
const READ_AHEAD=2;
async function authenticatePinnedDisc(blob,expectedSize,step,chunks,digest,signal,kind,onProgress,onBlock,sha256,needed) {
 if(!(blob instanceof Blob)||blob.size!==expectedSize)throw err(kind+'_SIZE_MISMATCH','Wrong original disc size');
 check(chunks.length===Math.ceil(blob.size/step));
 const proven=typeof sha256==='string'&&provenAs(blob)===sha256;
 if(proven&&!onBlock){live(signal);onProgress?.({processed:blob.size,total:blob.size});return;}
 // A read that fails is reported when its turn comes, as it was without reading ahead.
 // A previously verified, immutable file needs only the part used by this
 // patch. Keep at most one contiguous read per block on mobile providers.
 const reads=[],read=i=>{
  const start=i*step,end=Math.min(start+step,blob.size);
  const range={start,end};
  if(proven&&needed){
   range.start=end;range.end=start;
   needed(i,range,start,end);
   if(range.start>=range.end)return {start,length:0,bytes:Promise.resolve(new ArrayBuffer(0))};
   check(range.start>=start&&range.end<=end);
  }
  const bytes=blob.slice(range.start,range.end).arrayBuffer();
  bytes.catch(()=>{});
  return {start:range.start,length:range.end-range.start,bytes};
 };
 for(let i=0,next=0;i<chunks.length;i++){
  live(signal);
  while(next<chunks.length&&reads.length<=READ_AHEAD)reads.push(read(next++));
  const end=Math.min((i+1)*step,blob.size),item=reads.shift(),bytes=await until(item.bytes,signal);
  live(signal);
  if(bytes.byteLength!==item.length||!proven&&!await matchesBlock(digest,bytes,chunks[i]))
   throw err(kind+'_HASH_MISMATCH','Wrong original disc SHA-256 block');
  live(signal);
  if(onBlock)await onBlock(i,new Uint8Array(bytes),item.start);
  onProgress?.({processed:end,total:blob.size});
 }
 if(typeof sha256==='string')noteProven(blob,sha256);
}
// Add the missing movie to an already authenticated linked core. Use the
// same original-track proof as a fresh build. Neither a Final disc nor the
// multi-disc delta is needed here. Only the verified overlap is retained.
export async function verifyFEndingSource(track,extent,{signal,onProgress}={}){
 const {donor,donorBlockBytes,image}=LINKED_INTEGRITY;
 const {size,sha256}=V31_DONOR;
 check(image.donorSize===size&&image.donorSha256===sha256);
 const subtle=globalThis.crypto?.subtle;
 if(typeof subtle?.digest!=='function'){
  await authenticate(track,size,sha256,signal,'DONOR',onProgress);
  return;
 }
 await authenticatePinnedDisc(track,size,donorBlockBytes,donor,subtle.digest.bind(subtle),signal,'DONOR',onProgress,
  (_,bytes,start)=>extent.take(start,bytes),sha256);
}
function parseWindows(bytes,d){
 check(bytes.length===d.patchSize&&bytes.length<=V3_PATCH_MAX&&d.targetSize<=MAX_DISC);
 const r=reader(bytes);
 check(r.byte()===214&&r.byte()===195&&r.byte()===196&&r.byte()===0&&r.byte()===0);
 let total=0;
 const windows=[];
 while(r.remaining){
  const indicator=r.byte();
  check([0,1,4,5].includes(indicator));
  const baseSize=indicator&1?r.int():0;
  const base=indicator&1?r.int():0;
  check(base+baseSize<=d.vcdiffSourceSize);
  const x=reader(r.take(r.int()));
  const size=x.int();
  check(size>0&&size<=WINDOW&&total+size<=d.targetSize&&x.byte()===0);
  const dl=x.int(),il=x.int(),al=x.int();
  if(indicator&4)x.take(4);
  const data=x.take(dl),codes=x.take(il),addresses=x.take(al);
  check(x.remaining===0&&codes.length>0);
  check(windows.length<d.recordCount);
  windows.push({baseSize,base,size,data,codes,addresses});
  total+=size;
 }
 check(windows.length===d.recordCount&&total===d.bodyUncompressedSize&&total===d.targetSize);
 const plan=Object.freeze({...d});plans.set(plan,windows);return plan;
}
export function slabReader(source,{standalone=false}={}){
 // VCDIFF's small COPYs can jump across the entire original. A 1 MiB
 // FIFO read on every miss did hundreds of MiB of I/O for some 2 MiB windows.
 const cache=new Map(),S=64*1024,MAX_SLABS=standalone?192:128; // 12 MiB for standalone; 8 MiB per linked input.
 // A miss that continues the previous miss (sector refs, long COPYs) reads one
 // bounded run of up to 16 uncached slabs in a single slice instead of 16 slices.
 // Scattered misses still read exactly one slab, so random I/O is not inflated.
 const RUN=16,lastSlab=Math.ceil(source.size/S);
 let sequential=-1;
 function get(i){
  const bytes=cache.get(i);
  if(bytes){cache.delete(i);cache.set(i,bytes);}
  return bytes;
 }
 function put(i,b){
  if(cache.size===MAX_SLABS)cache.delete(cache.keys().next().value);
  cache.set(i,b);return b;
 }
 const read=i=>{
  let end=i+1;
  if(i===sequential)while(end<lastSlab&&end-i<RUN&&!cache.has(end))end++;
  sequential=end;
  return source.slice(i*S,end*S).arrayBuffer().then(a=>{
   const bytes=new Uint8Array(a);
   if(end===i+1)return put(i,bytes);
   // Copy each slab so one cached slab never pins the whole run buffer.
   let first;
   for(let k=i;k<end;k++){const b=bytes.slice((k-i)*S,(k-i+1)*S);if(k===i)first=b;put(k,b);}
   return first;
  });
 };
 const copy=(offset,n,out,pos)=>{
  const copy=(b,i,k)=>{if(i+k>b.length)throw err("SOURCE_READ_FAILED","Original read was short");out.set(b.subarray(i,i+k),pos);};
  let idx=Math.floor(offset/S), inside=offset%S;
  if(inside+n<=S){
   const b=get(idx);
   if(b){copy(b,inside,n);return;}
   return read(idx).then(b=>copy(b,inside,n));
  }
  return (async()=>{while(n){
   const b=get(idx)??await read(idx);
   const k=Math.min(n,S-inside);copy(b,inside,k);pos+=k;n-=k;idx++;inside=0;
  }})();
 };
 copy.prefetch=async(window,signal)=>{
  const wanted=new Set();
  await decode(window,source,(offset,n)=>{
   for(let i=Math.floor(offset/S),last=Math.floor((offset+n-1)/S);i<=last;i++)wanted.add(i);
  },signal,true);
  if(wanted.size<4||wanted.size>MAX_SLABS)return;
  // Protect the window's existing slabs from eviction by moving them to the LRU tail.
  const misses=[...wanted].sort((a,b)=>a-b).filter(i=>!get(i));
  // Bounded batches avoid awaiting every small read on the device.
  const groups=[];
  for(const i of misses){
   const prev=groups.at(-1);
   if(prev&&i<=prev.at(-1)+2&&i-prev[0]<8)prev.push(i);
   else groups.push([i]);
  }
  for(let first=0;first<groups.length;first+=4){
   live(signal);
   const results=await Promise.all(groups.slice(first,first+4).map(async g=>[g,new Uint8Array(await source.slice(g[0]*S,(g.at(-1)+1)*S).arrayBuffer())]));
   live(signal);
   for(const [g,b] of results)for(const i of g){
    const off=(i-g[0])*S;put(i,g.length===1?b:b.slice(off,off+S));
   }
  }
 };
 return copy;
}
async function decode(w,source,copy,signal,dry=false){
 const c=reader(w.codes),a=reader(w.addresses),d=reader(w.data);
 const near=new Int32Array(4),same=new Int32Array(768);
 let p=0,slot=0;
 // Most unchanged windows are single COPYs. Keep the stock Blob without
 // retaining a second copy of those bytes for browser-download output.
 let out=null;
 while(c.remaining){
  live(signal);
  const ops=table[c.byte()];
  for(const [op,fixed,mode] of ops){
   const n=fixed||c.int();check(n>0&&p+n<=w.size);
   if(op===2){
    const here=w.baseSize+p;
    const v=mode>=6?same[(mode-6)*256+a.byte()]:a.int();
    const from=mode===0||mode>=6?v:mode===1?here-v:near[mode-2]+v;
    check(from>=0&&from<here);
    near[slot]=from;slot=(slot+1)%4;same[from%768]=from;
    if(from<w.baseSize){
     check(from+n<=w.baseSize);
     if(!p&&n===w.size&&ops.length===1&&!c.remaining){
      check(!d.remaining&&!a.remaining);
      const offset=w.base+from;
      return dry?offset:source.slice(offset,offset+n);
     }
     if(!dry)out??=new Uint8Array(w.size);
     const wait=copy(w.base+from,n,out,p);if(wait)await wait;
    }else if(!dry){
     out??=new Uint8Array(w.size);
     const start=from-w.baseSize;
     if(start+n<=p)out.copyWithin(p,start,start+n);
     else {
      let done=Math.min(n,p-start);
      out.copyWithin(p,start,start+done);
      while(done<n){const k=Math.min(done,n-done);out.copyWithin(p+done,p,p+k);done+=k;}
     }
    }
   }else{
    const opData=op===1?d.take(n):d.byte();
    if(!dry){out??=new Uint8Array(w.size);if(op===1)out.set(opData,p);else out.fill(opData,p,p+n);}
   }
   p+=n;
  }
 }
 check(p===w.size&&!d.remaining&&!a.remaining&&(dry||out));
 return out;
}
// Some linked windows pull hundreds of tiny source fragments spread over
// the whole disc. Android document providers can be much slower at reopening
// scattered slices than reading the same bytes during the verification pass.
// Pack only the union of COPY ranges, not whole windows or a ROM copy.
// The largest address is below 2^30 and the length minus one fits in 21 bits.
// One exact number per range lets the native numeric sort order them by address
// without allocating an array and a comparator call for each pair of offsets.
async function planPackedReads(source, plan, signal, whole) {
 const LIMIT_BYTES=56*1024*1024, LIMIT_RANGES=350000, SLAB=65536;
 const candidates=[], windows=plans.get(plan);
 for(let index=0;index<windows.length;index++){
  live(signal);
  const ranges=[],slabs=new Set();
  let skipped=false;
  const single=await decode(windows[index],source,(offset,n)=>{
   if(skipped)return;
   if(ranges.length>=100000){skipped=true;return;}
   ranges.push(offset*WINDOW+n-1);
   const last=Math.floor((offset+n-1)/SLAB);
   for(let i=Math.floor(offset/SLAB);i<=last;i++)slabs.add(i);
  },signal,true);
  whole.set(windows[index],single);
  if(!skipped&&slabs.size>=(plan.standalone?4:24)&&ranges.length)candidates.push({index,ranges,slabs:slabs.size});
 }
 // Take the union: late windows request many of the same scattered bytes.
 // Increasing the cutoff lowers the footprint without dropping early windows.
 for(const cutoff of plan.standalone?[4,24,48,96,160,192,256,Infinity]:[24,48,96,160,192,256,Infinity]){
  live(signal);
  const chosen=candidates.filter(w=>w.index<12||w.slabs>=cutoff);
  const count=chosen.reduce((n,w)=>n+w.ranges.length,0);
  if(!count)return null;
  if(count>LIMIT_RANGES)continue;
  const ranges=new Float64Array(count);
  let next=0;
  for(const w of chosen){ranges.set(w.ranges,next);next+=w.ranges.length;}
  ranges.sort();
  const spans=[];
  let used=0;
  for(const range of ranges){
   const start=Math.floor(range/WINDOW),end=start+(range%WINDOW)+1;
   const last=spans[spans.length-1];
   if(last&&start<=last.end+8){
    if(end>last.end){used+=end-last.end;last.end=end;}
   }else{spans.push({start,end,at:used});used+=end-start;}
   if(used>LIMIT_BYTES)break;
  }
  if(used<=LIMIT_BYTES)return {selected:new Set(chosen.map(w=>windows[w.index])),...packSpans(spans,used)};
 }
 return null;
}
// Keep only the bytes needed by the delta. Index each 64 KiB of source
// addresses so that looking up a short COPY does not search the whole disc.
// The preceding interval might cross a page boundary.
function packSpans(spans,used){
 const packed=new Uint8Array(used),count=spans.length;
 const starts=new Uint32Array(count),ends=new Uint32Array(count),locations=new Uint32Array(count);
 for(let i=0;i<count;i++){
  const r=spans[i];starts[i]=r.start;ends[i]=r.end;locations[i]=r.at;
 }
 const pages=new Uint32Array((starts[count-1]>>>16)+2);
 for(let i=0,next=0;i<pages.length;i++){
  while(next<count&&starts[next]<i*65536)next++;
  pages[i]=next;
 }
 const at=offset=>{
  const page=offset>>>16;
  if(page>=pages.length-1)return count-1;
  let lo=pages[page],hi=pages[page+1];
  while(lo<hi){const mid=(lo+hi)>>>1;if(starts[mid]<=offset)lo=mid+1;else hi=mid;}
  return lo-1;
 };
 const take=(offset,n,out,pos)=>{
  const i=at(offset);
  if(i<0||offset+n>ends[i])return false;
  const from=locations[i]+offset-starts[i];
  out.set(packed.subarray(from,from+n),pos);
  return true;
 };
 return {include(range,start,end){
  let first=at(start);
  if(first<0||ends[first]<=start)first++;
  const last=at(end-1);
  if(first>last)return;
  range.start=Math.min(range.start,Math.max(start,starts[first]));
  range.end=Math.max(range.end,Math.min(end,ends[last]));
 },onBytes(start,bytes){
  const end=start+bytes.length;
  for(let i=Math.max(0,at(start));i<count&&starts[i]<end;i++){
   const lo=Math.max(start,starts[i]),hi=Math.min(end,ends[i]);
   if(hi>lo)packed.set(bytes.subarray(lo-start,hi-start),locations[i]+lo-starts[i]);
  }
 },take,copy(offset,n,out,pos){check(take(offset,n,out,pos));}};
}
// The sectors a linked disc takes from the F disc (its movies) were read once to prove that disc and a second time to
// copy them. They are kept from the first reading instead, up to what a phone can spare.
function planDonorRefs(refs){
 const LIMIT=72*1024*1024,spans=[];
 let used=0;
 for(const r of refs){
  if(r.disc!=='f')continue;
  for(let i=0;i<r.sectors;i++){
   const start=(r.originLba+i)*RAW+r.originInSector,end=start+r.bytesInSector,last=spans.at(-1);
   // Sorted by where they go, not by where they come from: only sectors that follow each other are kept.
   if(last&&start<last.end||used+r.bytesInSector>LIMIT)return spans.length?packSpans(spans,used):null;
   spans.push({start,end,at:used});used+=r.bytesInSector;
  }
 }
 return spans.length?packSpans(spans,used):null;
}
// The blocks of the original that the published disc has unchanged at the same place, by the digests of both. A window
// that is such a block's own bytes needs no digest of its own: the block was proven and the two digests are equal.
async function unchangedBlocks(plan,step){
 const same=new Set(),{PINNED_BLOCK_BYTES,PINNED_IMAGES}=await import('./pinned-images.mjs?v=20261113-alicecopies1&h=33fda58f');
 const image=PINNED_IMAGES.find(image=>image.sha256===plan.targetSha256&&image.size===plan.targetSize);
 if(!image||step!==PINNED_BLOCK_BYTES||typeof atob!=='function')return same;
 const raw=atob(image.hashes.replaceAll('-','+').replaceAll('_','/'));
 SOLO_INTEGRITY.source.forEach((pin,block)=>{
  if((block+1)*step>plan.sourceSize||(block+1)*32>raw.length)return;
  let hex='';
  for(let i=block*32;i<block*32+32;i++)hex+=raw.charCodeAt(i).toString(16).padStart(2,'0');
  if(hex===pin)same.add(block);
 });
 return same;
}
async function planVerifiedCopies(source,plan,refs,native,step,signal,whole){
 const copies=new Map(),bySourceBlock=new Map();
 const windows=plans.get(plan),unchanged=await unchangedBlocks(plan,step);
 live(signal);
 for(let i=0,written=0;i<windows.length;i++){
  live(signal);
  const window=windows[i],end=written+window.size;
  const hasRef=refs.some(ref=>ref.targetLba*RAW<end&&(ref.targetLba+ref.sectors)*RAW>written);
  if(!hasRef&&!Object.hasOwn(native.pins.maskedDifferences,i)){
   const offset=whole.get(window);
   // v3.1: a whole-window COPY from the F part (offset >= sourceSize) is
   // simply decoded and checked like any other window; only Final blocks
   // can stand in for output here.
   if(Number.isSafeInteger(offset)&&offset+window.size<=plan.sourceSize&&offset%step+window.size<=step){
    const block=Math.floor(offset/step);
    if(!bySourceBlock.has(block))bySourceBlock.set(block,[]);
    bySourceBlock.get(block).push({window,index:i,offset,same:offset===written&&unchanged.has(block)});
   }
  }
  written=end;
 }
 return {copies,include(index,range){
  // A different position must still match its target digest. At the same
  // position both digests already agree; the original Blob slice is sufficient.
  for(const {window,offset,same} of bySourceBlock.get(index)??[])if(!same){
   range.start=Math.min(range.start,offset);
   range.end=Math.max(range.end,offset+window.size);
  }
 },async onBlock(index,bytes,readStart){
  for(const {window,index:targetIndex,offset,same} of bySourceBlock.get(index)??[]){
   live(signal);
   const start=offset-readStart,end=start+window.size;
   if(!same&&(start<0||end>bytes.length||!await matchesBlock(native.digest,bytes.subarray(start,end),native.pins.target[targetIndex])))
    throw err('TARGET_HASH_MISMATCH','Nightly copied output block mismatch');
   live(signal);
   // Both the original block and its exact output slice passed the published
   // SHA-256 pins. Preserve the immutable File slice for the download.
   copies.set(window,source.slice(offset,offset+window.size));
  }
 }};
}
async function execute(source,plan,{writer,donor,donorMapper,refs=[],signal,onProgress,native,packed,verifiedCopies,donorRefs}={}){
 const windows=plans.get(plan);
 // v3.1: one VCDIFF source address space, Final first and F Track 1 after it.
 // Both parts were authenticated by checkedApply before this point.
 const vsource=plan.combined?new Blob([source,donor]):source;
 const maskedHash=native?null:new Sha256(),copy=slabReader(vsource,{standalone:plan.standalone||Boolean(native)}),parts=[];
 let targetHash=null;
 const firstRef=refs.length?refs[0].targetLba*2352+refs[0].targetInSector:Infinity;
 const donorSlab=donor?slabReader(donor):null;
 const copyDonor=donorMapper ? (p,n,b,i)=>donorMapper(p,n,b,i,donorSlab)
  : donorRefs ? (p,n,b,i)=>donorRefs.take(p,n,b,i)?undefined:donorSlab(p,n,b,i) : donorSlab;
 let written=0,capturedBytes=0,captureWindowCount=0,idx=0;
 try{
  check(windows&&source.size===plan.sourceSize&&(!plan.combined||donor?.size===plan.donorSize&&!donorMapper));
  if(native)check(native.pins.target.length===windows.length&&native.pins.targetBlockBytes===WINDOW);
  for(const window of windows){
   live(signal);
   const verifiedCopy=verifiedCopies?.get(window);
   if(verifiedCopy){
    check(!writer&&verifiedCopy.size===window.size&&window.size===Math.min(WINDOW,plan.targetSize-written));
    parts.push(verifiedCopy);
    written+=verifiedCopy.size;
    idx++;
    if(written<plan.targetSize)onProgress?.({processed:written,total:plan.targetSize});
    continue;
   }
   const cached=packed?.selected.has(window);
   if(!cached&&(plan.standalone||native))await copy.prefetch(window,signal);
   const item=await decode(window,vsource,cached?packed.copy:copy,signal);
   const bytes=item instanceof Blob?new Uint8Array(await item.arrayBuffer()):item;
   check(bytes.length===window.size);
   if(native){
    // Ordered per-block SHA-256 covers every byte of all three reviewed
    // images. Blocks unchanged by references need only one native digest.
    check(window.size===Math.min(WINDOW,plan.targetSize-written));
    const intermediate=native.pins.maskedDifferences[idx];
    if(intermediate&&!await matchesBlock(native.digest,bytes,intermediate))
     throw err('TARGET_HASH_MISMATCH','Nightly masked image block mismatch');
   }else{
    if(!targetHash&&written+bytes.length>firstRef)targetHash=maskedHash.fork();
    maskedHash.update(bytes);
   }
   live(signal);
   const applied=await applyRefs(bytes,written,refs,copy,copyDonor);
   if(native){
    if(!await matchesBlock(native.digest,bytes,native.pins.target[idx]))
     throw err('TARGET_HASH_MISMATCH','Nightly output block mismatch');
    idx++;
   }else targetHash?.update(bytes);
   written+=bytes.length;
   if(writer)await writer.write(bytes);
   else {
    if(applied||!(item instanceof Blob)){capturedBytes+=bytes.length;captureWindowCount++;if(capturedBytes>256*1024*1024)throw err("DOWNLOAD_CAPTURE_TOO_LARGE","Nightly download exceeds capture limit");}
    parts.push(item instanceof Blob&&!applied?item:new Blob([bytes]));
   }
   if(written<plan.targetSize)onProgress?.({processed:written,total:plan.targetSize});
  }
  live(signal);
  const maskedSha=maskedHash?.hex()??plan.maskedSha256;
  if(maskedSha!==plan.maskedSha256)throw err('TARGET_HASH_MISMATCH','Nightly masked image hash mismatch');
  const sha=native?native.pins.image.targetSha256:(targetHash?.hex()??maskedSha);
  if(sha!==plan.targetSha256||written!==plan.targetSize)throw err('TARGET_HASH_MISMATCH','Nightly output hash mismatch');
  if(native)check(idx===native.pins.target.length);
  if(writer)await writer.close();
  onProgress?.({processed:written,total:plan.targetSize});
  const blob=writer?null:new Blob(parts,{type:'application/octet-stream'});
  if(blob)verifiedOutputBlobs.set(blob,sha);
  return {bytesWritten:written,targetSha256:sha,sourceSha256:plan.sourceSha256,
    capturedBytes,captureWindowCount,...(blob?{blob}:{})};
 }catch(e){if(writer)await writer.abort(e).catch(()=>{});throw e;}
}
export function applyV3ToWritable(source,donor,writable,plan,opts){
 const writer=writable.getWriter?.()??writable;
 return checkedApply(source,donor,plan,{...opts,writer}).finally(()=>writer.releaseLock?.());
}
export const buildV3Download=(source,donor,plan,opts)=>checkedApply(source,donor,plan,{...opts,writer:undefined});

const RAW=2352, LIMIT_REFS=4096;
const trusted=new WeakMap();
export function parsePatchV3(bytes,descriptor){
 check(bytes instanceof Uint8Array&&bytes.length<=V3_PATCH_MAX&&bytes.length===descriptor.patchSize);
 // Retain private bytes only. Node Buffer.slice() would leave an alias.
 const owned=Uint8Array.from(bytes);
 check(new Sha256().update(owned).hex()===descriptor.patchSha256);
 return parseOwned(owned,descriptor);
}
// The same with the browser's own digest, which takes a fraction of the time for a 20 MB patch on a phone.
export async function parsePatchV3Native(bytes,descriptor){
 const subtle=globalThis.crypto?.subtle;
 if(typeof subtle?.digest!=='function')return parsePatchV3(bytes,descriptor);
 check(bytes instanceof Uint8Array&&bytes.length<=V3_PATCH_MAX&&bytes.length===descriptor.patchSize);
 const owned=Uint8Array.from(bytes),actual=new Uint8Array(await subtle.digest('SHA-256',owned));
 check(Array.from(actual,b=>b.toString(16).padStart(2,'0')).join('')===descriptor.patchSha256);
 return parseOwned(owned,descriptor);
}
function parseOwned(owned,descriptor){
 const b=reader(owned);
 check(new TextDecoder().decode(b.take(8))==='SRWFKP3\0');
 const hdr=b.take(4),length=new DataView(hdr.buffer,hdr.byteOffset,4).getUint32(0);
 check(length>0&&length<=131072);
 const m=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(b.take(length)));
 check(Object.keys(m).sort().join(',')==='donorSha256,donorSize,format,maskedSha256,refs,sourceSha256,sourceSize,targetSha256,targetSize,windowCount');
 const hash=v=>typeof v==='string'&&/^[0-9a-f]{64}$/.test(v);
 const size=v=>Number.isSafeInteger(v)&&v>0&&v<=MAX_DISC&&v%RAW===0;
 const combined=m.format===PATCH_FORMAT_V3_1;
 check((m.format===PATCH_FORMAT_V3||combined)&&m.format===descriptor.format);
 for(const key of ['sourceSha256','donorSha256','targetSha256'])check(hash(m[key])&&m[key]===descriptor[key]);
 for(const key of ['sourceSize','donorSize','targetSize'])check(size(m[key])&&m[key]===descriptor[key]);
 check(hash(m.maskedSha256)&&m.targetSize>m.sourceSize);
 check(Number.isInteger(m.windowCount)&&m.windowCount===Math.ceil(m.targetSize/WINDOW));
 check(Array.isArray(m.refs)&&m.refs.length>0&&m.refs.length<=LIMIT_REFS);
 const ordered=Object.freeze(m.refs.map(r=>Object.freeze({...r})).sort((a,b)=>a.targetLba-b.targetLba));
 let end=0;
 for(const r of ordered){
  check(Object.keys(r).sort().join(',')==='bytesInSector,disc,originInSector,originLba,sectors,targetInSector,targetLba');
  check(r.disc==='f'||r.disc==='final');
  for(const k of ['targetLba','originLba','sectors','bytesInSector','targetInSector','originInSector'])check(Number.isSafeInteger(r[k])&&r[k]>=0);
  check(r.sectors>0&&r.bytesInSector>0&&r.targetInSector+r.bytesInSector<=RAW&&r.originInSector+r.bytesInSector<=RAW);
  check(r.targetLba>=end&&(r.targetLba+r.sectors)*RAW<=m.targetSize&&(r.originLba+r.sectors)*RAW<=(r.disc==='f'?m.donorSize:m.sourceSize));
  end=r.targetLba+r.sectors;
 }
 const standalone=descriptor.standalone===true;
 if(standalone)check(m.donorSize===m.sourceSize&&m.donorSha256===m.sourceSha256&&ordered.every(r=>r.disc==='final'));
 else check(ordered.some(r=>r.disc==='f'));
 // v3.1 is linked only; the joined VCDIFF source must fit the disc bound.
 if(combined)check(!standalone&&m.donorSha256!==m.sourceSha256&&m.sourceSize+m.donorSize<=MAX_DISC);
 const vcdiffSourceSize=combined?m.sourceSize+m.donorSize:m.sourceSize;
 const body=b.take(b.remaining), plan=parseWindows(body,{...m,standalone,combined,vcdiffSourceSize,refs:ordered,patchSize:body.length,recordCount:m.windowCount,bodyUncompressedSize:m.targetSize});
 trusted.set(plan,ordered);
 const pins=standalone?SOLO_INTEGRITY:LINKED_INTEGRITY;
 if(descriptor.patchSha256===pins.image.patchSha256
   &&['sourceSize','targetSize','sourceSha256','maskedSha256','targetSha256'].every(k=>m[k]===pins.image[k])
   &&SOLO_INTEGRITY.image.sourceSize===m.sourceSize&&SOLO_INTEGRITY.image.sourceSha256===m.sourceSha256
   &&(standalone||m.donorSize===pins.image.donorSize&&m.donorSha256===pins.image.donorSha256))
  pinnedPlans.set(plan,pins);
 return plan;
}

function applyRefs(bytes,start,refs,copy,copyDonor){
 const end=start+bytes.length;
 const active=refs.filter(r=>r.targetLba*RAW<end&&(r.targetLba+r.sectors)*RAW>start);
 if(!active.length)return;
 return (async()=>{
  let didWrite=false;
  for(const r of active){
   const read=r.disc==='f'?copyDonor:copy;
   check(r.disc==='f'||r.disc==='final');
   const first=Math.max(0,Math.floor(start/RAW)-r.targetLba);
   const last=Math.min(r.sectors,Math.ceil(end/RAW)-r.targetLba);
   for(let i=first;i<last;i++){
    const a=(r.targetLba+i)*RAW+r.targetInSector;
    const lo=Math.max(start,a),hi=Math.min(end,a+r.bytesInSector);
    if(hi<=lo)continue;
    const p=lo-start,n=hi-lo;
    for(let j=p;j<p+n;j++)check(bytes[j]===0);
    const from=(r.originLba+i)*RAW+r.originInSector+(lo-a);
    const wait=read(from,n,bytes,p);if(wait)await wait;
    didWrite=true;
   }
  }
  return didWrite;
 })();
}
async function authenticate(blob,expectedSize,expectedHash,signal,kind="SOURCE",onProgress){
 if(!(blob instanceof Blob)||blob.size!==expectedSize)throw err(kind+'_SIZE_MISMATCH','Wrong original disc size');
 if(provenAs(blob)===expectedHash){live(signal);onProgress?.({processed:expectedSize,total:expectedSize});return;}
 const digest=new Sha256(),reader=blob.stream().getReader();
 let n=0,last=0,done=false;
 try{
  for(;;){
   live(signal);
   const item=await reader.read();
   if(item.done){done=true;break;}
   live(signal);
   digest.update(item.value);n+=item.value.byteLength;
   if(n-last>=4*1024*1024||n===expectedSize){last=n;onProgress?.({processed:n,total:expectedSize});}
  }
 }finally{
  if(!done)await reader.cancel().catch(()=>{});
  reader.releaseLock();
 }
 live(signal);
 if(n!==expectedSize||digest.hex()!==expectedHash)throw err(kind+'_HASH_MISMATCH','Wrong original disc SHA-256');
 noteProven(blob,expectedHash);
}
export function linkedDonorInput(plan,donor){
 // v3.1 reads every F Track 1 byte, so the 578,512,032-byte all-tracks F
 // stock image is cut to its first track on every path. Its hash is still
 // checked block by block (or whole) as the F donor below.
 if(plan?.combined&&plan.donorSize===V31_DONOR.size&&donor instanceof Blob&&donor.size===F_ALL_TRACKS_SIZE)
  return donor.slice(0,plan.donorSize);
 return donor;
}
// Everything the Final original is read for: its proof, the scattered bytes the patch copies from it and the windows
// that are its own unchanged blocks.
async function passSource(source,plan,refs,native,opts){
 const step=SOLO_INTEGRITY.sourceBlockBytes,packing=native&&(plan.standalone||opts.packLinkedSourceReads===true);
 const whole=new Map();
 const packed=packing?await planPackedReads(source,plan,opts.signal,whole):null;
 const verified=packing&&!opts.writer?await planVerifiedCopies(source,plan,refs,native,step,opts.signal,whole):null;
 const needed=(i,range,start,end)=>{
  packed?.include(range,start,end);
  verified?.include(i,range);
 };
 const onBlock=packed||verified?async(i,bytes,start)=>{
  packed?.onBytes(start,bytes);
  await verified?.onBlock(i,bytes,start);
 }:undefined;
 if(native)await authenticatePinnedDisc(source,plan.sourceSize,step,SOLO_INTEGRITY.source,native.digest,opts.signal,"SOURCE",opts.onProgress,onBlock,plan.sourceSha256,needed);
 else await authenticate(source,plan.sourceSize,plan.sourceSha256,opts.signal,"SOURCE",opts.onProgress);
 return {packed,verifiedCopies:verified?.copies};
}
// That pass needs no F file, so it can run while the F file is still being looked for. The disc is then built with
// `sourceAhead`; what went wrong here is reported there, with the same codes.
const sourcePasses=new WeakMap();
export function readV3SourceAhead(source,plan,opts={}){
 const refs=trusted.get(plan),native=nativePinnedIntegrity(plan,opts.useNativeIntegrity!==false),pass={source,plan,native,last:null,onProgress:null};
 pass.done=(async()=>{
  live(opts.signal);check(refs);
  return passSource(source,plan,refs,native,{signal:opts.signal,packLinkedSourceReads:opts.packLinkedSourceReads,
   onProgress:info=>{pass.last=info;pass.onProgress?.(info);}});
 })();
 pass.done.catch(()=>{});
 const ahead=Object.freeze({done:pass.done.then(()=>{})});
 ahead.done.catch(()=>{});
 sourcePasses.set(ahead,pass);
 return ahead;
}
async function checkedApply(source,donor,plan,opts={}){
 const refs=trusted.get(plan);
 let donorMapper,packedReads,verifiedCopies,donorRefs;
 const native=nativePinnedIntegrity(plan,opts.useNativeIntegrity!==false);
 try{
  live(opts.signal);
  check(refs);
  donor=linkedDonorInput(plan,donor);
  const videoOnly=VIDEO_ONLY_DONOR_FORMATS.includes(plan.format);
  if(!plan.standalone&&!videoOnly&&!(donor instanceof Blob&&donor.size===plan.donorSize))
   throw err('DONOR_SIZE_MISMATCH',DONOR_TRACK1_REQUIRED_MESSAGE);
  opts.onPhase?.('source-verify');
  const ahead=opts.writer?null:sourcePasses.get(opts.sourceAhead);
  let passed;
  if(ahead&&ahead.source===source&&ahead.plan===plan&&Boolean(ahead.native)===Boolean(native)){
   ahead.onProgress=opts.onProgress;
   if(ahead.last)opts.onProgress?.(ahead.last);
   try{passed=await until(ahead.done,opts.signal);}finally{ahead.onProgress=null;}
  }else passed=await passSource(source,plan,refs,native,opts);
  packedReads=passed.packed;verifiedCopies=passed.verifiedCopies;
  if(plan.standalone)check(!donor);
  else {
   opts.onPhase?.('donor-verify');
   if(videoOnly&&donor?.size!==plan.donorSize&&Array.isArray(opts.moviePins)&&opts.moviePins.length===6)
    donorMapper=await authenticateLinkedNightlyDonor(donor,opts.moviePins,{signal:opts.signal,onProgress:opts.onProgress});
   else if(native){
    const step=native.pins.donorBlockBytes;
    donorRefs=planDonorRefs(refs);
    // v3.1 packed COPY ranges in the F part are filled while the F blocks are
    // checked against their pins (offsets continue after the Final part).
    const fill=packedReads&&plan.combined,extra=plan.combined&&opts.donorExtent;
    const needed=(i,range,start,end)=>{
     if(fill){
      range.start+=plan.sourceSize;range.end+=plan.sourceSize;
      packedReads.include(range,start+plan.sourceSize,end+plan.sourceSize);
      range.start-=plan.sourceSize;range.end-=plan.sourceSize;
     }
     donorRefs?.include(range,start,end);
     if(extra&&extra.start<end&&extra.end>start){
      range.start=Math.min(range.start,Math.max(extra.start,start));
      range.end=Math.max(range.end,Math.min(extra.end,end));
     }
    };
    const onDonorBlock=fill||donorRefs||extra?(i,bytes,start)=>{
     if(fill)packedReads.onBytes(plan.sourceSize+start,bytes);
     donorRefs?.onBytes(start,bytes);
     // The auxiliary consumer never sees a writable view of a verified copy.
     if(extra&&start<extra.end&&start+bytes.length>extra.start){
      const from=Math.max(extra.start,start);
      extra.take(from,bytes.slice(from-start,extra.end-start));
     }
    }:undefined;
    await authenticatePinnedDisc(donor,plan.donorSize,step,native.pins.donor,native.digest,opts.signal,"DONOR",opts.onProgress,onDonorBlock,plan.donorSha256,needed);
   }
   else await authenticate(donor,plan.donorSize,plan.donorSha256,opts.signal,"DONOR",opts.onProgress);
  }
 }catch(e){if(opts.writer)await opts.writer.abort(e).catch(()=>{});throw e;}
 opts.onPhase?.('source-apply');
 return execute(source,plan,{...opts,donor,donorMapper,refs,native,packed:packedReads,verifiedCopies,donorRefs});
}
