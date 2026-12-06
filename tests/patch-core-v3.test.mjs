import test from 'node:test';
import assert from 'node:assert/strict';
import {sha256Hex} from '../assets/sha256.mjs';
import {PATCH_FORMAT_V3,parsePatchV3,buildV3Download,applyV3ToWritable,isVerifiedBuiltV3Blob,slabReader} from '../assets/patch-core-v3.mjs';
const RAW=2352;
const vi=n=>{const b=[n&127];while(n>=128){n=Math.floor(n/128);b.unshift((n&127)|128);}return b;};
const fixture=({alter,bodyAlter,standalone=false}={})=>{
 const sourceBytes=new Uint8Array(RAW).fill(3);
 const donorBytes=new Uint8Array(RAW).fill(77);
 const bytes=new Uint8Array(3*RAW).fill(18);
 const expected=bytes.slice();
 bytes.fill(0,RAW+24,RAW+24+2048);
 expected.set((standalone?sourceBytes:donorBytes).subarray(16,16+2048),RAW+24);
 const source=new Blob([sourceBytes]),donor=new Blob([donorBytes]);
 const ins=[1,...vi(bytes.length)];
 const header=[...vi(bytes.length),0,...vi(bytes.length),...vi(ins.length),0];
 let vcd=Uint8Array.from([214,195,196,0,0,0,...vi(bytes.length+header.length+ins.length),...header,...bytes,...ins]);
 if(bodyAlter)vcd=bodyAlter(vcd);
 const meta={sourceSize:source.size,sourceSha256:sha256Hex(sourceBytes),donorSize:donor.size,donorSha256:sha256Hex(standalone?sourceBytes:donorBytes),
 targetSize:expected.length,targetSha256:sha256Hex(expected),format:PATCH_FORMAT_V3,windowCount:1,maskedSha256:sha256Hex(bytes),refs:[{disc:standalone?'final':'f',targetLba:1,originLba:0,sectors:1,bytesInSector:2048,targetInSector:24,originInSector:16}]};
 if(alter)alter(meta);
 const h=new TextEncoder().encode(JSON.stringify(meta)),patch=new Uint8Array(12+h.length+vcd.length);
 patch.set(new TextEncoder().encode('SRWFKP3\0'));new DataView(patch.buffer).setUint32(8,h.length);patch.set(h,12);patch.set(vcd,12+h.length);
 const {format,sourceSize,sourceSha256,donorSize,donorSha256,targetSize,targetSha256}=meta;
 const descriptor={format,sourceSize,sourceSha256,donorSize,donorSha256,targetSize,targetSha256,patchSize:patch.length,patchSha256:sha256Hex(patch),...(standalone?{standalone:true}:{})};
 return {patch,descriptor,source,donor,expected};
};
test('v3 verifies independently chosen originals and reconstructs expected download',async()=>{
 const f=fixture();const p=parsePatchV3(f.patch,f.descriptor);
 const r=await buildV3Download(f.source,f.donor,p);
 assert.deepEqual(new Uint8Array(await r.blob.arrayBuffer()),f.expected);
});
test('tampered patch and unexpected catalog hash are rejected before execution',()=>{
 const f=fixture();f.patch[f.patch.length-1]^=1;
 assert.throws(()=>parsePatchV3(f.patch,f.descriptor),/Invalid Nightly/);
 const g=fixture();
 assert.throws(()=>parsePatchV3(g.patch,{...g.descriptor,targetSha256:'0'.repeat(64)}),/Invalid Nightly/);
});
test('truncation, unknown compression and out of bounds/overlapping refs rejected',()=>{
 for(const f of [
  fixture({bodyAlter:x=>x.subarray(0,x.length-1)}),
  fixture({bodyAlter:x=>{x[4]=1;return x;}}),
  fixture({alter:x=>{x.refs[0].originLba=1;}}),
  fixture({alter:x=>{x.refs.push({...x.refs[0]});}}),
  fixture({alter:x=>{x.refs[0].targetInSector=500;}}),
 ])assert.throws(()=>parsePatchV3(f.patch,f.descriptor),/Invalid Nightly/);
});
test('wrong same-size donor cannot create or close a written output',async()=>{
 const f=fixture();const plan=parsePatchV3(f.patch,f.descriptor);
 const events=[];const writer=new WritableStream({write:()=>events.push('write'),close:()=>events.push('close'),abort:()=>events.push('abort')});
 await assert.rejects(applyV3ToWritable(f.source,new Blob([new Uint8Array(RAW)]),writer,plan),{code:'DONOR_HASH_MISMATCH'});
 assert.deepEqual(events,['abort']);
});
test('wrong result hash cannot be returned or close a stream',async()=>{
 const f=fixture({alter:m=>{m.targetSha256='0'.repeat(64);}});
 const p=parsePatchV3(f.patch,f.descriptor);
 const events=[];const writer=new WritableStream({write:()=>events.push('write'),close:()=>events.push('close'),abort:()=>events.push('abort')});
 await assert.rejects(applyV3ToWritable(f.source,f.donor,writer,p),{code:'TARGET_HASH_MISMATCH'});
 assert.deepEqual(events,['write','abort']);
});
test('pre-cancelled apply writes no bytes',async()=>{
 const f=fixture();const p=parsePatchV3(f.patch,f.descriptor);
 const controller=new AbortController();controller.abort();
 await assert.rejects(buildV3Download(f.source,f.donor,p,{signal:controller.signal}),{name:'AbortError'});
});
test('parser retains an immutable private recipe even when caller changes its input',async()=>{
 const f=fixture();const p=parsePatchV3(f.patch,f.descriptor);
 f.patch.fill(0);
 const r=await buildV3Download(f.source,f.donor,p);
 assert.deepEqual(new Uint8Array(await r.blob.arrayBuffer()),f.expected);
});
test('masked pre-reference intermediate hash and private extent map are enforced',async()=>{
 const f=fixture({alter:m=>{m.maskedSha256='0'.repeat(64);}});
 const p=parsePatchV3(f.patch,f.descriptor);
 assert.throws(()=>{p.refs[0].disc='invalid';},TypeError);
 await assert.rejects(buildV3Download(f.source,f.donor,p),{code:'TARGET_HASH_MISMATCH'});
});

test('linked Nightly reports original and donor checks separately before applying', async()=>{
 const f=fixture(),plan=parsePatchV3(f.patch,f.descriptor),events=[];
 await buildV3Download(f.source,f.donor,plan,{onPhase:p=>events.push(p),onProgress:p=>events.push(p.processed)});
 assert.deepEqual(events,['source-verify',RAW,'donor-verify',RAW,'source-apply',3*RAW]);
});


test('standalone uses only authenticated Final stock and rejects any selected F donor', async()=>{
 const f=fixture({standalone:true}),p=parsePatchV3(f.patch,f.descriptor);
 const stages=[];
 const r=await buildV3Download(f.source,null,p,{onPhase:phase=>stages.push(phase)});
 assert.deepEqual(new Uint8Array(await r.blob.arrayBuffer()),f.expected);
 assert.deepEqual(stages,['source-verify','source-apply']);
 await assert.rejects(buildV3Download(f.source,f.donor,p),{code:'PATCH_PARSE_FAILED'});
 const {standalone,...linked}=f.descriptor;
 assert.throws(()=>parsePatchV3(f.patch,linked),/Invalid Nightly/);
});

test('standalone descriptor cannot smuggle a donor reference from F',()=>{
 const f=fixture({standalone:true,alter:m=>{m.refs[0].disc='f';}});
 assert.throws(()=>parsePatchV3(f.patch,f.descriptor),/Invalid Nightly/);
});

test('standalone batches nearby COPY reads and keeps the exact output and source checks',async()=>{
 const src=new Uint8Array(RAW*250).map((_,i)=>(i%2351+i/251|0)&255);
 // Five separate non-adjacent slabs in decode order, but within one bounded read.
 const offsets=[6,0,2,8,4].map(x=>x*65536+7);
 const masked=new Uint8Array(251*RAW);
 const op=[],addr=[];
 let at=0;
 for(const n of offsets){op.push(19,...vi(32));addr.push(...vi(n));masked.set(src.subarray(n,n+32),at);at+=32;}
 op.push(0,...vi(masked.length-at));
 const data=[0],header=[...vi(masked.length),0,...vi(data.length),...vi(op.length),...vi(addr.length)];
 const vcd=Uint8Array.from([214,195,196,0,0,1,...vi(src.length),0,...vi(header.length+data.length+op.length+addr.length),...header,...data,...op,...addr]);
 const expected=masked.slice();expected.set(src.subarray(16,80),RAW+24);
 const meta={sourceSize:src.length,sourceSha256:sha256Hex(src),donorSize:src.length,donorSha256:sha256Hex(src),
  targetSize:expected.length,targetSha256:sha256Hex(expected),format:PATCH_FORMAT_V3,windowCount:1,maskedSha256:sha256Hex(masked),
  refs:[{disc:'final',targetLba:1,originLba:0,sectors:1,bytesInSector:64,targetInSector:24,originInSector:16}]};
 const h=new TextEncoder().encode(JSON.stringify(meta)),patch=new Uint8Array(12+h.length+vcd.length);
 patch.set(new TextEncoder().encode('SRWFKP3\0'));new DataView(patch.buffer).setUint32(8,h.length);patch.set(h,12);patch.set(vcd,12+h.length);
 const {format,sourceSize,sourceSha256,donorSize,donorSha256,targetSize,targetSha256}=meta;
 const descriptor={format,sourceSize,sourceSha256,donorSize,donorSha256,targetSize,targetSha256,patchSize:patch.length,patchSha256:sha256Hex(patch),standalone:true};
 const reads=[];
 class CountedSource extends Blob{
  slice(begin,end){const b=super.slice(begin,end);const read=b.arrayBuffer.bind(b);b.arrayBuffer=()=>{reads.push([begin,end]);return read();};return b;}
 }
 const controller=new AbortController(),plan=parsePatchV3(patch,descriptor);
 const result=await buildV3Download(new CountedSource([src]),null,plan);
 assert.deepEqual(new Uint8Array(await result.blob.arrayBuffer()),expected);
 assert.deepEqual(reads,[[0,7*65536],[8*65536,9*65536]]);
 await assert.rejects(buildV3Download(new CountedSource([src]),null,plan,{signal:controller.signal,
  onPhase:phase=>{if(phase==='source-apply')controller.abort();}}),{name:'AbortError'});
});

test('published native verification pins cover every ordered block of the reviewed solo disc',async()=>{
 const {SOLO}=await import('../assets/nightly-solo-build.mjs');
 const {SOLO_INTEGRITY:p}=await import('../assets/nightly-solo-integrity.mjs');
 const {createHash}=await import('node:crypto');
 const {readFile}=await import('node:fs/promises');
 const patch=await readFile(new URL('../'+SOLO.patch.url,import.meta.url));
 const patchSha256=createHash('sha256').update(patch).digest('hex');
 const meta=JSON.parse(patch.subarray(12,12+patch.readUInt32BE(8)));
 for(const k of ['sourceSize','targetSize','sourceSha256','targetSha256','maskedSha256'])assert.equal(p.image[k],meta[k]);
 assert.equal(p.image.patchSha256,patchSha256);
 assert.equal(p.image.patchSha256,SOLO.descriptor.patchSha256);
 assert.equal(p.sourceBlockBytes,4*1024*1024);
 assert.equal(p.targetBlockBytes,2*1024*1024);
 assert.equal(p.source.length,Math.ceil(p.image.sourceSize/p.sourceBlockBytes));
 assert.equal(p.target.length,meta.windowCount);
 assert.ok(Object.isFrozen(p.image)&&Object.isFrozen(p.source)&&Object.isFrozen(p.target)&&Object.isFrozen(p.maskedDifferences));
 for(const v of [...p.source,...p.target,...Object.values(p.maskedDifferences)])assert.match(v,/^[a-f0-9]{64}$/);
 for(const [k,v] of Object.entries(p.maskedDifferences)){
  assert.match(k,/^\d+$/);assert.ok(+k<p.target.length);assert.notEqual(v,p.target[k]);
 }
});


test('linked acceleration fingerprints match the reviewed original, donor and result recipe',async()=>{
 const {NIGHTLY}=await import('../assets/nightly-build.mjs');
 const {SOLO_INTEGRITY:solo}=await import('../assets/nightly-solo-integrity.mjs');
 const {LINKED_INTEGRITY:p}=await import('../assets/nightly-linked-integrity.mjs');
 const {createHash}=await import('node:crypto');
 const {readFile}=await import('node:fs/promises');
 const patch=await readFile(new URL('../'+NIGHTLY.patch.url,import.meta.url));
 const meta=JSON.parse(patch.subarray(12,12+patch.readUInt32BE(8)));
 for(const k of ['sourceSize','donorSize','targetSize','sourceSha256','donorSha256','targetSha256','maskedSha256'])
  assert.equal(p.image[k],meta[k]);
 for(const k of ['sourceSize','sourceSha256'])assert.equal(p.image[k],solo.image[k]);
 assert.equal(p.image.patchSha256,createHash('sha256').update(patch).digest('hex'));
 assert.equal(p.image.patchSha256,NIGHTLY.descriptor.patchSha256);
 assert.equal(p.donorBlockBytes,4*1024*1024);
 assert.equal(p.targetBlockBytes,2*1024*1024);
 assert.equal(p.donor.length,Math.ceil(p.image.donorSize/p.donorBlockBytes));
 assert.equal(p.target.length,meta.windowCount);
 assert.ok(Object.isFrozen(p.image)&&Object.isFrozen(p.donor)&&Object.isFrozen(p.target)&&Object.isFrozen(p.maskedDifferences));
 for(const v of [...p.donor,...p.target,...Object.values(p.maskedDifferences)])assert.match(v,/^[a-f0-9]{64}$/);
 assert.ok(Object.keys(p.maskedDifferences).length>0);
 for(const [k,v] of Object.entries(p.maskedDifferences)){
  assert.match(k,/^\d+$/);assert.ok(+k<p.target.length);assert.notEqual(v,p.target[k]);
 }
});

test('a fresh build proof is bound to the exact immutable Blob and target digest',async()=>{
 const {source,donor,patch,descriptor}=fixture();
 const result=await buildV3Download(source,donor,parsePatchV3(patch,descriptor));
 assert.equal(isVerifiedBuiltV3Blob(result.blob,descriptor.targetSha256),true);
 assert.equal(isVerifiedBuiltV3Blob(result.blob,descriptor.donorSha256),false);
 assert.equal(isVerifiedBuiltV3Blob(result.blob.slice(),descriptor.targetSha256),false);
 assert.equal(isVerifiedBuiltV3Blob(new Blob([result.blob]),descriptor.targetSha256),false);
 assert.equal(isVerifiedBuiltV3Blob(undefined,descriptor.targetSha256),false);
});

// Construction reads: a source that counts slice reads and returns deterministic bytes.
const SLAB=64*1024;
const countingSource=size=>{
 const bytes=new Uint8Array(size);for(let i=0;i<size;i++)bytes[i]=(i*2654435761)>>>24;
 const reads=[];
 return {bytes,reads,source:{size,slice(a,b){return {arrayBuffer:async()=>{reads.push([a,Math.min(b,size)]);return bytes.slice(a,Math.min(b,size)).buffer;}};}}};
};
const copyAll=async(copy,requests,out)=>{for(const [offset,n,pos] of requests){const wait=copy(offset,n,out,pos);if(wait)await wait;}};

test('sequential sector reads are coalesced into bounded runs without changing a byte',async()=>{
 const size=40*SLAB+1000,{bytes,reads,source}=countingSource(size);
 const copy=slabReader(source);
 const sectors=Math.floor((size-16)/RAW),requests=[],out=new Uint8Array(sectors*2048);
 for(let i=0;i<sectors;i++)requests.push([i*RAW+16,2048,i*2048]);
 await copyAll(copy,requests,out);
 for(let i=0;i<sectors;i++)assert.deepEqual(out.subarray(i*2048,i*2048+2048),bytes.subarray(i*RAW+16,i*RAW+16+2048));
 // 41 slabs (the last one partial): one single read, then runs of at most 16 slabs.
 assert.ok(reads.length<=5,`expected coalesced reads, got ${reads.length}`);
 assert.ok(reads.every(([a,b])=>b-a<=16*SLAB));
 assert.equal(reads.at(-1)[1],size,'the run is clamped to the end of the source');
});

test('scattered misses still read exactly one slab each and cached slabs end a run',async()=>{
 const {bytes,reads,source}=countingSource(64*SLAB);
 const copy=slabReader(source),out=new Uint8Array(100);
 const scattered=[50,3,31,9,60,17];
 await copyAll(copy,scattered.map(slab=>[slab*SLAB+7,100,0]),out);
 assert.deepEqual(reads.map(([a,b])=>[a/SLAB,(b-a)/SLAB]),scattered.map(slab=>[slab,1]));
 assert.deepEqual(out,bytes.subarray(17*SLAB+7,17*SLAB+107));
 reads.length=0;
 // 18 continues 17 and runs ahead until the slab already cached at 31.
 await copyAll(copy,[[18*SLAB,10,0]],out);
 assert.deepEqual(reads.map(([a,b])=>[a/SLAB,b/SLAB]),[[18,31]]);
});
