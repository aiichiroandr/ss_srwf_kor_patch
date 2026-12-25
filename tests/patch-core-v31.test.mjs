import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,openAsBlob} from 'node:fs';
import {spawn} from 'node:child_process';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {join} from 'node:path';
import {sha256Hex} from '../assets/sha256.mjs';
import {PATCH_FORMAT_V3,PATCH_FORMAT_V3_1,V31_DONOR,F_ALL_TRACKS_SIZE,VIDEO_ONLY_DONOR_FORMATS,DONOR_TRACK1_REQUIRED_MESSAGE,
 parsePatchV3,buildV3Download,applyV3ToWritable,linkedDonorInput} from '../assets/patch-core-v3.mjs';

// v3.1: the VCDIFF source is Final stock || F Track 1, so bytes found on the F
// disc are COPYs (never patch data). Refs and output checks are unchanged.
const RAW=2352;
const vi=n=>{const b=[n&127];while(n>=128){n=Math.floor(n/128);b.unshift((n&127)|128);}return b;};
const pattern=(n,a,b)=>Uint8Array.from({length:n},(_,i)=>(i*a+b)&255);
// One window: COPY ops use VCD_SELF addresses inside the source segment.
function vcdiff({size,base,baseSize,ops}){
 const data=[],inst=[],addr=[];
 for(const op of ops){
  if(op.add){inst.push(1,...vi(op.add.length));for(const x of op.add)data.push(x);}
  else{inst.push(19,...vi(op.n));addr.push(...vi(op.from));}
 }
 const delta=[...vi(size),0,...vi(data.length),...vi(inst.length),...vi(addr.length),...data,...inst,...addr];
 return Uint8Array.from([214,195,196,0,0,1,...vi(baseSize),...vi(base),...vi(delta.length),...delta]);
}
function pack(meta,body,{standalone=false,descriptorAlter}={}){
 const h=new TextEncoder().encode(JSON.stringify(meta)),patch=new Uint8Array(12+h.length+body.length);
 patch.set(new TextEncoder().encode('SRWFKP3\0'));new DataView(patch.buffer).setUint32(8,h.length);patch.set(h,12);patch.set(body,12+h.length);
 const {format,sourceSize,sourceSha256,donorSize,donorSha256,targetSize,targetSha256}=meta;
 const descriptor={format,sourceSize,sourceSha256,donorSize,donorSha256,targetSize,targetSha256,patchSize:patch.length,patchSha256:sha256Hex(patch),...(standalone?{standalone:true}:{})};
 descriptorAlter?.(descriptor);
 return {patch,descriptor};
}
// Final 2 sectors, F 2 sectors, result 3 sectors:
//  [0,600)    one COPY across the Final|F boundary (300 B Final tail + 300 B F head)
//  [600,1100) one COPY from inside F only
//  rest       ADD data, with a zero-masked F movie-style ref in sector 2.
function fixture({format=PATCH_FORMAT_V3_1,alter,window,standalone=false,descriptorAlter}={}){
 const sourceBytes=pattern(2*RAW,7,3),donorBytes=pattern(2*RAW,13,101);
 const S=sourceBytes.length,size=3*RAW;
 const masked=new Uint8Array(size);
 masked.set(sourceBytes.subarray(S-300),0);masked.set(donorBytes.subarray(0,300),300);
 masked.set(donorBytes.subarray(1000,1500),600);
 const tail=pattern(size-1100,5,9);tail.fill(0,2*RAW+16-1100,2*RAW+16+2048-1100);
 masked.set(tail,1100);
 const expected=masked.slice();expected.set(donorBytes.subarray(RAW+16,RAW+16+2048),2*RAW+16);
 const body=vcdiff({size,base:0,baseSize:S+donorBytes.length,
  ops:[{from:S-300,n:600},{from:S+1000,n:500},{add:tail}],...window});
 const meta={format,sourceSize:S,sourceSha256:sha256Hex(sourceBytes),donorSize:donorBytes.length,donorSha256:sha256Hex(donorBytes),
  targetSize:size,targetSha256:sha256Hex(expected),maskedSha256:sha256Hex(masked),windowCount:1,
  refs:[{disc:'f',targetLba:2,originLba:1,sectors:1,bytesInSector:2048,targetInSector:16,originInSector:16}]};
 alter?.(meta);
 return {...pack(meta,body,{standalone,descriptorAlter}),source:new Blob([sourceBytes]),donor:new Blob([donorBytes]),sourceBytes,donorBytes,expected};
}
const events=()=>{const list=[];return {list,writer:new WritableStream({write:()=>list.push('write'),close:()=>list.push('close'),abort:()=>list.push('abort')})};};

test('v3.1 COPYs across the Final|F boundary and from F only, then applies refs',async()=>{
 const f=fixture(),plan=parsePatchV3(f.patch,f.descriptor),phases=[];
 const r=await buildV3Download(f.source,f.donor,plan,{onPhase:p=>phases.push(p)});
 assert.deepEqual(new Uint8Array(await r.blob.arrayBuffer()),f.expected);
 assert.equal(r.targetSha256,f.descriptor.targetSha256);
 assert.deepEqual(phases,['source-verify','donor-verify','source-apply']);
 // The same bytes through the streaming writer.
 const chunks=[];
 await applyV3ToWritable(f.source,f.donor,new WritableStream({write:c=>chunks.push(c)}),plan);
 assert.deepEqual(new Uint8Array(await new Blob(chunks).arrayBuffer()),f.expected);
});

test('v3.1 fails closed on a same-size wrong F donor before closing any output',async()=>{
 const f=fixture(),plan=parsePatchV3(f.patch,f.descriptor),{list,writer}=events();
 const wrong=new Blob([f.donorBytes.map(b=>b^1)]);
 await assert.rejects(applyV3ToWritable(f.source,wrong,writer,plan),{code:'DONOR_HASH_MISMATCH'});
 assert.deepEqual(list,['abort']);
 await assert.rejects(buildV3Download(f.source,null,plan),{code:'DONOR_SIZE_MISMATCH'});
});

test('v3.1 rejects a video-only F-linked BIN donor with a Korean message, even with movie pins',async()=>{
 assert.deepEqual([...VIDEO_ONLY_DONOR_FORMATS],[PATCH_FORMAT_V3]);
 const f=fixture(),plan=parsePatchV3(f.patch,f.descriptor);
 const linkedBin=new Blob([new Uint8Array(5*RAW)]);
 const pins=Array.from({length:6},(_,id)=>({id,bytes:2048,originLba:17+id,sha256:'0'.repeat(64)}));
 const {list,writer}=events(),phases=[];
 await assert.rejects(applyV3ToWritable(f.source,linkedBin,writer,plan,{moviePins:pins,onPhase:p=>phases.push(p)}),
  e=>e.code==='DONOR_SIZE_MISMATCH'&&e.message===DONOR_TRACK1_REQUIRED_MESSAGE&&/Track 1/.test(e.message)&&/기존 F 연동 BIN/.test(e.message));
 assert.deepEqual(list,['abort']);
 assert.deepEqual(phases,[],'fails before reading either disc');
});

test('v3.1 is linked only: a standalone descriptor or Final-as-donor header is rejected',()=>{
 const f=fixture({standalone:true});
 assert.throws(()=>parsePatchV3(f.patch,f.descriptor),/Invalid Nightly/);
 const g=fixture({alter:m=>{m.donorSize=m.sourceSize;m.donorSha256=m.sourceSha256;}});
 assert.throws(()=>parsePatchV3(g.patch,g.descriptor),/Invalid Nightly/);
 const s=fixture({standalone:true,alter:m=>{m.donorSize=m.sourceSize;m.donorSha256=m.sourceSha256;m.refs[0].disc='final';}});
 assert.throws(()=>parsePatchV3(s.patch,s.descriptor),/Invalid Nightly/);
});

test('format id must match the descriptor; a v3 header cannot read the F part',()=>{
 const f=fixture();
 assert.throws(()=>parsePatchV3(f.patch,{...f.descriptor,format:PATCH_FORMAT_V3}),/Invalid Nightly/);
 // The same body labelled v3 addresses past the Final source and is rejected.
 const v3=fixture({format:PATCH_FORMAT_V3});
 assert.throws(()=>parsePatchV3(v3.patch,v3.descriptor),/Invalid Nightly/);
 const other=fixture({format:'srwf.sparse-byte-delta.v3.2',descriptorAlter:d=>{d.format='srwf.sparse-byte-delta.v3.2';}});
 assert.throws(()=>parsePatchV3(other.patch,other.descriptor),/Invalid Nightly/);
});

test('v3.1 source window and joined source size limits',()=>{
 const S=2*RAW,D=2*RAW;
 // Segment one byte past Final || F.
 const over=fixture({window:{baseSize:S+D+1}});
 assert.throws(()=>parsePatchV3(over.patch,over.descriptor),/Invalid Nightly/);
 const shifted=fixture({window:{base:1}});
 assert.throws(()=>parsePatchV3(shifted.patch,shifted.descriptor),/Invalid Nightly/);
 // Final + F must fit the 333,000-sector bound (each alone is in range).
 const big=fixture({alter:m=>{m.sourceSize=200000*RAW;m.donorSize=140000*RAW;m.targetSize=200001*RAW;m.windowCount=Math.ceil(m.targetSize/(2*1024*1024));}});
 assert.throws(()=>parsePatchV3(big.patch,big.descriptor),/Invalid Nightly/);
});

test('v3 linked patches keep working with the same core (backward compatible)',async()=>{
 const sourceBytes=new Uint8Array(RAW).fill(3),donorBytes=new Uint8Array(RAW).fill(77);
 const masked=new Uint8Array(3*RAW).fill(18);masked.fill(0,RAW+24,RAW+24+2048);
 const expected=masked.slice();expected.set(donorBytes.subarray(16,16+2048),RAW+24);
 const body=vcdiff({size:masked.length,base:0,baseSize:RAW,ops:[{add:masked}]});
 const meta={format:PATCH_FORMAT_V3,sourceSize:RAW,sourceSha256:sha256Hex(sourceBytes),donorSize:RAW,donorSha256:sha256Hex(donorBytes),
  targetSize:expected.length,targetSha256:sha256Hex(expected),maskedSha256:sha256Hex(masked),windowCount:1,
  refs:[{disc:'f',targetLba:1,originLba:0,sectors:1,bytesInSector:2048,targetInSector:24,originInSector:16}]};
 const {patch,descriptor}=pack(meta,body);
 const r=await buildV3Download(new Blob([sourceBytes]),new Blob([donorBytes]),parsePatchV3(patch,descriptor));
 assert.deepEqual(new Uint8Array(await r.blob.arrayBuffer()),expected);
});

test('the F all-tracks image is cut to Track 1 only for a v3.1 plan of the pinned size',()=>{
 class Sized extends Blob{
  constructor(size){super([]);this.n=size;this.cuts=[];}
  get size(){return this.n;}
  slice(a,b){this.cuts.push([a,b]);return new Sized(b-a);}
 }
 const all=new Sized(F_ALL_TRACKS_SIZE);
 const cut=linkedDonorInput({combined:true,donorSize:V31_DONOR.size},all);
 assert.equal(cut.size,V31_DONOR.size);assert.deepEqual(all.cuts,[[0,V31_DONOR.size]]);
 for(const plan of [{combined:false,donorSize:V31_DONOR.size},{combined:true,donorSize:2*RAW},{standalone:true}]){
  const other=new Sized(F_ALL_TRACKS_SIZE);
  assert.equal(linkedDonorInput(plan,other),other);
 }
 const track1=new Sized(V31_DONOR.size);
 assert.equal(linkedDonorInput({combined:true,donorSize:V31_DONOR.size},track1),track1);
 assert.equal(V31_DONOR.size+335919696+3880800,F_ALL_TRACKS_SIZE,'F Rev B Track 1 + 2 + 3');
});

test('v3.1 joined Final+F source: exactly 333,000 sectors parses, one sector more is rejected',()=>{
 // Only the joined bound can reject this: Final is one sector, F alone is
 // within the per-disc bound, and the window/sizes/refs are all valid.
 const MAX=333000*RAW;
 const make=donorSize=>{
  const masked=new Uint8Array(2*RAW).fill(9);masked.fill(0,RAW+16,RAW+16+2048);
  const body=vcdiff({size:masked.length,base:0,baseSize:RAW,ops:[{add:masked}]});
  const meta={format:PATCH_FORMAT_V3_1,sourceSize:RAW,sourceSha256:'1'.repeat(64),donorSize,donorSha256:'2'.repeat(64),
   targetSize:masked.length,targetSha256:'3'.repeat(64),maskedSha256:sha256Hex(masked),windowCount:1,
   refs:[{disc:'f',targetLba:1,originLba:0,sectors:1,bytesInSector:2048,targetInSector:16,originInSector:16}]};
  return pack(meta,body);
 };
 const fits=make(MAX-RAW);
 assert.equal(parsePatchV3(fits.patch,fits.descriptor).vcdiffSourceSize,MAX);
 const over=make(MAX);
 assert.throws(()=>parsePatchV3(over.patch,over.descriptor),/Invalid Nightly/);
});

test('every apply path cuts the F all-tracks image to Track 1 before the donor gate',async()=>{
 // A 578,512,032-byte stand-in: only size and slice are real. After the cut
 // it reaches the donor hash check (empty body, so DONOR_HASH_MISMATCH);
 // without the cut it would stop at DONOR_SIZE_MISMATCH.
 class Lazy extends Blob{
  constructor(size){super([]);this.n=size;this.cuts=[];}
  get size(){return this.n;}
  slice(a,b){this.cuts.push([a,b]);return new Lazy(b-a);}
 }
 const f=fixture({alter:m=>{m.donorSize=V31_DONOR.size;m.donorSha256=V31_DONOR.sha256;}});
 const plan=parsePatchV3(f.patch,f.descriptor);
 const runs=[(donor,o)=>buildV3Download(f.source,donor,plan,o),(donor,o)=>applyV3ToWritable(f.source,donor,events().writer,plan,o)];
 for(const run of runs){
  const all=new Lazy(F_ALL_TRACKS_SIZE),phases=[];
  await assert.rejects(run(all,{onPhase:p=>phases.push(p)}),{code:'DONOR_HASH_MISMATCH'});
  assert.deepEqual(all.cuts,[[0,V31_DONOR.size]]);
  assert.deepEqual(phases,['source-verify','donor-verify']);
  const odd=new Lazy(F_ALL_TRACKS_SIZE+RAW),none=[];
  await assert.rejects(run(odd,{onPhase:p=>none.push(p)}),{code:'DONOR_SIZE_MISMATCH',message:DONOR_TRACK1_REQUIRED_MESSAGE});
  assert.deepEqual(odd.cuts,[]);assert.deepEqual(none,[]);
 }
});

// The native pinned path (packed reads over the F part) needs integrity pins
// that match the patch. A child process swaps the two integrity modules for
// pins of this synthetic fixture, so no disc or published pin is needed.
async function packedChild(){
 const {register}=await import('node:module');
 const {createHash}=await import('node:crypto');
 let text='';for await(const c of process.stdin)text+=c;
 const p=JSON.parse(text);
 const mod=(name,value)=>'data:text/javascript,'+encodeURIComponent(`export const ${name}=${JSON.stringify(value)};`);
 const urls={linked:mod('LINKED_INTEGRITY',p.linked),solo:mod('SOLO_INTEGRITY',p.solo)};
 register('data:text/javascript,'+encodeURIComponent(`const u=${JSON.stringify(urls)};export async function resolve(s,c,n){
  if(/nightly-linked-integrity\\.mjs(\\?|$)/.test(s))return {url:u.linked,shortCircuit:true};
  if(/nightly-solo-integrity\\.mjs(\\?|$)/.test(s))return {url:u.solo,shortCircuit:true};
  return n(s,c);}`));
 const core=await import(p.core);
 const bytes=s=>Uint8Array.from(Buffer.from(s,'base64'));
 const patch=bytes(p.patch),source=new Blob([bytes(p.source)]),donor=new Blob([bytes(p.donor)]),out={};
 for(const [name,opts] of [['packed',{packLinkedSourceReads:true}],['worker',{}]]){
  const progress=[];
  try{
   const r=await core.buildV3Download(source,donor,core.parsePatchV3(patch,p.descriptor),{...opts,onProgress:e=>progress.push(e.processed)});
   out[name]={sha:createHash('sha256').update(new Uint8Array(await r.blob.arrayBuffer())).digest('hex'),reported:r.targetSha256,progress:progress.length};
  }catch(e){out[name]={code:e.code??String(e)};}
 }
 process.stdout.write(JSON.stringify(out));
}
const sha=b=>createHash('sha256').update(b).digest('hex');
function noise(seed){let x=seed>>>0;return n=>Uint8Array.from({length:n},()=>{x^=x<<13;x>>>=0;x^=x>>>17;x^=x<<5;x>>>=0;return x&255;});}

test('v3.1 packed reads fill COPY ranges in the F part from the pinned F blocks (no discs)',async()=>{
 // Final 448 sectors, F 448 sectors, one 449-sector window that COPYs 257 B
 // from every 64 KiB of both parts (33 slabs, so the window is packed), then
 // ADD data with a zero-masked F ref. Block sizes differ per disc and do not
 // divide the disc, so the F offsets (sourceSize + i * donorBlockBytes) matter.
 const S=448*RAW,D=448*RAW,T=449*RAW,gen=noise(0x5eed1234);
 const sourceBytes=gen(S),donorBytes=gen(D),ops=[],pieces=[];
 for(let k=0;k*65536+101+257<=S;k++){ops.push({from:k*65536+101,n:257});pieces.push(sourceBytes.subarray(k*65536+101,k*65536+358));}
 for(let k=0;k*65536+33+257<=D;k++){ops.push({from:S+k*65536+33,n:257});pieces.push(donorBytes.subarray(k*65536+33,k*65536+290));}
 const masked=new Uint8Array(T);let at=0;
 for(const piece of pieces){masked.set(piece,at);at+=piece.length;}
 masked.set(gen(T-at),at);masked.fill(0,448*RAW+16,448*RAW+16+2048);
 ops.push({add:masked.subarray(at)});
 const expected=masked.slice();expected.set(donorBytes.subarray(300*RAW+16,300*RAW+16+2048),448*RAW+16);
 const meta={format:PATCH_FORMAT_V3_1,sourceSize:S,sourceSha256:sha(sourceBytes),donorSize:D,donorSha256:sha(donorBytes),
  targetSize:T,targetSha256:sha(expected),maskedSha256:sha(masked),windowCount:1,
  refs:[{disc:'f',targetLba:448,originLba:300,sectors:1,bytesInSector:2048,targetInSector:16,originInSector:16}]};
 const {patch,descriptor}=pack(meta,vcdiff({size:T,base:0,baseSize:S+D,ops}));
 const blocks=(b,step)=>Array.from({length:Math.ceil(b.length/step)},(_,i)=>sha(b.subarray(i*step,(i+1)*step)));
 const image={sourceSize:S,donorSize:D,targetSize:T,sourceSha256:meta.sourceSha256,donorSha256:meta.donorSha256,
  maskedSha256:meta.maskedSha256,targetSha256:meta.targetSha256,patchSha256:descriptor.patchSha256};
 const SB=196608,DB=262144;
 const input=JSON.stringify({core:new URL('../assets/patch-core-v3.mjs',import.meta.url).href,descriptor,
  patch:Buffer.from(patch).toString('base64'),source:Buffer.from(sourceBytes).toString('base64'),donor:Buffer.from(donorBytes).toString('base64'),
  linked:{donorBlockBytes:DB,targetBlockBytes:2*1024*1024,image,donor:blocks(donorBytes,DB),target:[sha(expected)],maskedDifferences:{0:sha(masked)}},
  solo:{sourceBlockBytes:SB,targetBlockBytes:2*1024*1024,image:{...image,patchSha256:'0'.repeat(64)},source:blocks(sourceBytes,SB),target:[],maskedDifferences:{}}});
 const flags=Number(process.versions.node.split('.')[0])===23?['--no-maglev']:[];
 const result=await new Promise((resolve,reject)=>{
  const child=spawn(process.execPath,[...flags,'--input-type=module','-e',`(${packedChild})()`],{stdio:['pipe','pipe','pipe']});
  let out='',errText='';
  child.stdout.on('data',c=>out+=c);child.stderr.on('data',c=>errText+=c);
  child.on('error',reject);
  child.on('close',code=>code===0?resolve(JSON.parse(out)):reject(new Error(`child exit ${code}: ${errText}`)));
  child.stdin.end(input);
 });
 // Native pinned path: one progress event per Final block, per F block and the end.
 const nativeEvents=Math.ceil(S/SB)+Math.ceil(D/DB)+1;
 assert.deepEqual(result.packed,{sha:meta.targetSha256,reported:meta.targetSha256,progress:nativeEvents});
 // The second build has the same two files, proven by the first: the Final one is not read again (one event), the F one
 // is read for the sectors and ranges the disc takes from it.
 assert.deepEqual(result.worker,{sha:meta.targetSha256,reported:meta.targetSha256,progress:1+Math.ceil(D/DB)+1});
});

test('a published v3.1 linked descriptor pins F Rev B Track 1 exactly',async()=>{
 const {NIGHTLY}=await import('../assets/nightly-build.mjs');
 const {SOLO}=await import('../assets/nightly-solo-build.mjs');
 assert.equal(SOLO.descriptor.format,PATCH_FORMAT_V3,'solo stays v3');
 assert.ok([PATCH_FORMAT_V3,PATCH_FORMAT_V3_1].includes(NIGHTLY.descriptor.format));
 assert.equal(NIGHTLY.patch.format,NIGHTLY.descriptor.format);
 if(NIGHTLY.descriptor.format===PATCH_FORMAT_V3_1){
  assert.equal(NIGHTLY.descriptor.donorSize,V31_DONOR.size);
  assert.equal(NIGHTLY.descriptor.donorSha256,V31_DONOR.sha256);
 }
 const patch=await readFile(new URL('../'+NIGHTLY.patch.url,import.meta.url));
 const meta=JSON.parse(patch.subarray(12,12+patch.readUInt32BE(8)));
 assert.equal(meta.format,NIGHTLY.descriptor.format);
});

// Optional real-disc check (no images in the repository): set
// SRWF_GOLDEN_STOCK_DIR to the folder holding the two stock dumps
// "Super Robot Taisen F - Kanketsu-hen (Japan) (Rev A) (11M)/" and
// "Super Robot Taisen F (Japan) (Rev B) (21M)/". It applies the published
// linked package on every donor path (Track 1, all-tracks image, packed reads).
const stockDir=process.env.SRWF_GOLDEN_STOCK_DIR;
const FIN='Super Robot Taisen F - Kanketsu-hen (Japan) (Rev A) (11M)',FREV='Super Robot Taisen F (Japan) (Rev B) (21M)';
const track=(name,n)=>stockDir&&join(stockDir,name,`${name} (Track ${n}).bin`);
for(const [label,opts,allTracks] of [['Track 1',{},false],['all tracks',{},true],['packed reads',{packLinkedSourceReads:true},false]]){
 test(`golden linked Nightly from stock discs (${label})`,{skip:!stockDir||!existsSync(track(FIN,1))||!existsSync(track(FREV,1))},async()=>{
  const {NIGHTLY}=await import('../assets/nightly-build.mjs');
  const patch=new Uint8Array(await readFile(new URL('../'+NIGHTLY.patch.url,import.meta.url)));
  const source=new Blob(await Promise.all([1,2,3].map(n=>openAsBlob(track(FIN,n)))));
  const donor=allTracks?new Blob(await Promise.all([1,2,3].map(n=>openAsBlob(track(FREV,n))))):await openAsBlob(track(FREV,1));
  const r=await buildV3Download(source,donor,parsePatchV3(patch,NIGHTLY.descriptor),{...opts,moviePins:NIGHTLY.movies});
  const h=createHash('sha256');for await(const c of r.blob.stream())h.update(c);
  assert.equal(r.targetSha256,NIGHTLY.target.sha256);assert.equal(h.digest('hex'),NIGHTLY.target.sha256);
 });
}
