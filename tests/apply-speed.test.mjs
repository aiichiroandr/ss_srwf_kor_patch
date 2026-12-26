// The faster ways of proving and patching must refuse what was refused before, with the same codes, give the same bytes,
// and not read a disc that is already proven a second time. No disc is needed here; apply-speed-discs.test.mjs has those.
import assert from 'node:assert/strict';
import test from 'node:test';
import {spawn} from 'node:child_process';
import {createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {deflateSync} from 'node:zlib';
import {applyPatchToWritable,buildVerifiedPatchedBlob,noteProven,parsePatch,provenAs} from '../assets/patch-core.mjs';
import {PATCH_FORMAT_V2,applyPatchV2ToWritable,buildVerifiedPatchedBlobV2,parsePatchV2} from '../assets/patch-core-v2.mjs';

const sha=bytes=>createHash('sha256').update(bytes).digest();
const hex=bytes=>createHash('sha256').update(bytes).digest('hex');
const noise=(length,seed)=>{const bytes=new Uint8Array(length);let x=seed>>>0;for(let i=0;i<length;i++){x^=x<<13;x>>>=0;x^=x>>>17;x^=x<<5;x>>>=0;bytes[i]=x;}return bytes;};
const join=parts=>{const out=new Uint8Array(parts.reduce((n,p)=>n+p.length,0));let at=0;for(const p of parts){out.set(p,at);at+=p.length;}return out;};
const u64=n=>{const b=new Uint8Array(8);new DataView(b.buffer).setBigUint64(0,BigInt(n));return b;};
const u32=n=>{const b=new Uint8Array(4);new DataView(b.buffer).setUint32(0,n);return b;};
const BLOCK=65536;
const pinsOf=(source,target)=>{
 const table=bytes=>join(Array.from({length:Math.ceil(bytes.length/BLOCK)},(_,i)=>sha(bytes.subarray(i*BLOCK,(i+1)*BLOCK))));
 return {blockBytes:BLOCK,source:table(source),target:table(target)};
};
// What is asked of a Blob: whole streams, and slices by their first block.
class Counted extends Blob{
 streams=0;slices=[];
 stream(){this.streams++;return super.stream();}
 slice(start,end,type){this.slices.push(Math.floor(start/BLOCK));return super.slice(start,end,type);}
}
const collecting=()=>{const chunks=[],state={closed:false,aborted:false};
 return {state,bytes:()=>join(chunks),writer:{async write(chunk){chunks.push(Uint8Array.from(chunk));},async close(){state.closed=true;},async abort(){state.aborted=true;}}};};
const codeOf=async run=>{try{await run();return 'accepted';}catch(error){return typeof error?.code==='string'?error.code:error?.name??String(error);}};

// Same size: six blocks, records in the second and the fifth, one of them across 1 MiB of nothing special.
function sameSize(){
 const source=noise(6*BLOCK-1000,11),target=source.slice(),records=[];
 for(const [offset,length] of [[BLOCK+17,300],[BLOCK+900,5],[4*BLOCK+65000,400]]){
  const bytes=Uint8Array.from(source.subarray(offset,offset+length),byte=>byte^0x5a);
  target.set(bytes,offset);
  records.push(join([u64(offset),u32(length),sha(source.subarray(offset,offset+length)),bytes]));
 }
 const body=join(records),header=new Uint8Array(100);
 header.set(new TextEncoder().encode('SRWFKP1'));header.set(u32(records.length),8);header.set(u64(source.length),12);header.set(u64(target.length),20);
 header.set(u64(body.length),28);header.set(sha(source),36);header.set(sha(target),68);
 const patch=join([header,deflateSync(body)]);
 const descriptor={patchSize:patch.length,patchSha256:hex(patch),sourceSize:source.length,sourceSha256:hex(source),targetSize:target.length,targetSha256:hex(target),
  recordCount:records.length,bodyUncompressedSize:body.length};
 return {source,target,patch,descriptor,parse:()=>parsePatch(patch,descriptor),build:buildVerifiedPatchedBlob,apply:applyPatchToWritable,changed:[1,4],
  // An unchanged byte, a replaced byte, and a replaced byte that already is what the patch writes.
  faults:[[3*BLOCK+5,0xff],[BLOCK+20,0xff],[BLOCK+18,target[BLOCK+18]]]};
}
// A grown disc: a replaced span, a range copied from elsewhere, and new bytes after the end.
function grown(){
 const source=noise(5*BLOCK,23),extra=noise(BLOCK+300,29),kept=source.subarray(3*BLOCK+100,3*BLOCK+900);
 const replaced=Uint8Array.from(source.subarray(2*BLOCK+50,2*BLOCK+250),byte=>byte^0x33);
 const target=join([source,kept,extra]);target.set(replaced,2*BLOCK+50);
 const records=[
  join([Uint8Array.of(1),u64(2*BLOCK+50),u32(replaced.length),sha(source.subarray(2*BLOCK+50,2*BLOCK+250)),replaced]),
  join([Uint8Array.of(2),u64(source.length),u32(kept.length),u64(3*BLOCK+100),sha(kept)]),
  join([Uint8Array.of(3),u64(source.length+kept.length),u32(extra.length),extra]),
 ];
 const body=join(records),header=new Uint8Array(128),view=new DataView(header.buffer);
 header.set(new TextEncoder().encode('SRWFKP2'));view.setUint32(8,3);header.set(u64(source.length),12);header.set(u64(target.length),20);
 header.set(u64(body.length),28);header.set(sha(source),36);header.set(sha(target),68);
 view.setUint32(100,1);view.setUint32(104,1);view.setUint32(108,1);header.set(u64(kept.length),112);header.set(u64(extra.length),120);
 const patch=join([header,deflateSync(body)]);
 const descriptor={patchSize:patch.length,patchSha256:hex(patch),sourceSize:source.length,sourceSha256:hex(source),targetSize:target.length,targetSha256:hex(target),
  recordCount:3,bodyUncompressedSize:body.length,format:PATCH_FORMAT_V2};
 return {source,target,patch,descriptor,parse:()=>parsePatchV2(patch,descriptor),build:buildVerifiedPatchedBlobV2,apply:applyPatchV2ToWritable,changed:[2,5,6],
  // An unchanged byte, a replaced byte, a replaced byte equal to the new one, and a byte of the copied range.
  faults:[[BLOCK+5,0xff],[2*BLOCK+60,0xff],[2*BLOCK+51,target[2*BLOCK+51]],[3*BLOCK+200,0xff]]};
}

for(const [name,fixture] of [['same-size (v1)',sameSize],['grown (v2)',grown]]){
 test(`${name}: pinned blocks give the same disc, and a proven original is read only where the patch changes it`,async()=>{
  const f=fixture(),parsed=await f.parse(),blockPins=pinsOf(f.source,f.target),blocks=Math.ceil(f.source.length/BLOCK);
  const source=new Counted([f.source]);
  const first=await f.build(source,parsed,{blockPins});
  assert.deepEqual(new Uint8Array(await first.blob.arrayBuffer()),f.target);
  assert.equal(first.targetSha256,f.descriptor.targetSha256);assert.equal(first.sourceSha256,f.descriptor.sourceSha256);
  assert.equal(source.streams,0);
  // One pass in order proves it; the copied range is the only thing read apart from that.
  assert.deepEqual(source.slices.slice(0,blocks),Array.from({length:blocks},(_,i)=>i));
  assert.equal(provenAs(source),f.descriptor.sourceSha256);
  const proofReads=source.slices.length;
  const second=await f.build(source,parsed,{blockPins});
  assert.deepEqual(new Uint8Array(await second.blob.arrayBuffer()),f.target);
  const again=source.slices.slice(proofReads);
  // Slices that are only handed on as parts of the download are counted too; none of them is an unchanged block read.
  assert.ok(f.changed.filter(block=>block<blocks).every(block=>again.includes(block)));
  assert.equal(source.streams,0);
  // The same with the old checks, for a file nobody has proven, reads it whole as it always did.
  const plain=new Counted([f.source]),old=await f.build(plain,parsed,{});
  assert.deepEqual(new Uint8Array(await old.blob.arrayBuffer()),f.target);
  assert.equal(plain.streams,1);
 });

 test(`${name}: writing to a folder proves both discs by their blocks and writes the same bytes`,async()=>{
  const f=fixture(),parsed=await f.parse(),blockPins=pinsOf(f.source,f.target),out=collecting();
  const digests=[],subtle=globalThis.crypto.subtle,own=subtle.digest;
  subtle.digest=function(algorithm,bytes){digests.push(bytes.byteLength);return own.call(this,algorithm,bytes);};
  try{
   const result=await f.apply(new Blob([f.source]),out.writer,parsed,{blockPins});
   assert.equal(result.targetSha256,f.descriptor.targetSha256);
  }finally{delete subtle.digest;}
  assert.deepEqual(out.bytes(),f.target);assert.deepEqual(out.state,{closed:true,aborted:false});
  assert.equal(digests.length,Math.ceil(f.source.length/BLOCK)+Math.ceil(f.target.length/BLOCK));
  // A file proven before is still read to be written out, but its blocks are not digested again.
  const proven=new Blob([f.source]),again=collecting();noteProven(proven,f.descriptor.sourceSha256);digests.length=0;
  subtle.digest=function(algorithm,bytes){digests.push(bytes.byteLength);return own.call(this,algorithm,bytes);};
  try{await f.apply(proven,again.writer,parsed,{blockPins});}finally{delete subtle.digest;}
  assert.deepEqual(again.bytes(),f.target);
  assert.equal(digests.length,Math.ceil(f.target.length/BLOCK));
 });

 test(`${name}: a wrong original is refused with the code it always got`,async()=>{
  const f=fixture(),parsed=await f.parse(),blockPins=pinsOf(f.source,f.target);
  for(const [at,value] of f.faults){
   const wrong=f.source.slice();wrong[at]=value===wrong[at]?value^1:value;
   const expected=await codeOf(()=>f.build(new Blob([wrong]),parsed,{}));
   assert.notEqual(expected,'accepted');
   assert.equal(await codeOf(()=>f.build(new Blob([wrong]),parsed,{blockPins})),expected,`download, byte ${at}`);
   const out=collecting();
   assert.equal(await codeOf(()=>f.apply(new Blob([wrong]),out.writer,parsed,{blockPins})),expected,`folder, byte ${at}`);
   assert.deepEqual(out.state,{closed:false,aborted:true});
  }
  assert.equal(await codeOf(()=>f.build(new Blob([f.source.subarray(1)]),parsed,{blockPins})),'SOURCE_SIZE_MISMATCH');
 });

 test(`${name}: a result that is not the published one is never handed out`,async()=>{
  const f=fixture(),parsed=await f.parse();
  for(const block of [f.changed[0],0]){
   const blockPins=pinsOf(f.source,f.target);blockPins.target[block*32]^=1;
   // Block 0 is the original's own: with its digest changed it counts as changed and is made, and refused, like one.
   assert.equal(await codeOf(()=>f.build(new Blob([f.source]),parsed,{blockPins})),'TARGET_HASH_MISMATCH');
   const out=collecting();
   assert.equal(await codeOf(()=>f.apply(new Blob([f.source]),out.writer,parsed,{blockPins})),'TARGET_HASH_MISMATCH');
   assert.deepEqual(out.state,{closed:false,aborted:true});
  }
  // Pins that do not fit the discs are not used at all.
  const short={...pinsOf(f.source,f.target)};short.target=short.target.subarray(32);
  assert.deepEqual(new Uint8Array(await (await f.build(new Blob([f.source]),parsed,{blockPins:short})).blob.arrayBuffer()),f.target);
 });

 test(`${name}: a stop ends the block-wise proof`,async()=>{
  const f=fixture(),parsed=await f.parse(),blockPins=pinsOf(f.source,f.target),stop=new AbortController();
  let events=0;
  const run=f.build(new Blob([f.source]),parsed,{blockPins,signal:stop.signal,onProgress:()=>{if(++events===3)stop.abort();}});
  await assert.rejects(run,{name:'AbortError'});
 });
}

// ---- v0.4 (patch-core-v3) with block pins of a small made-up pair of discs ---------------------------------------------
// Runs in a child process: the pins are a module, replaced there by the fixture's own.
async function v3Child(){
 const {register}=await import('node:module');
 const {createHash}=await import('node:crypto');
 let text='';for await(const chunk of process.stdin)text+=chunk;
 const p=JSON.parse(text);
 const mod=(name,value)=>'data:text/javascript,'+encodeURIComponent(`export const ${name}=${JSON.stringify(value)};`);
 const urls={linked:mod('LINKED_INTEGRITY',p.linked),solo:mod('SOLO_INTEGRITY',p.solo)};
 register('data:text/javascript,'+encodeURIComponent(`const u=${JSON.stringify(urls)};export async function resolve(s,c,n){
  if(/nightly-linked-integrity\\.mjs(\\?|$)/.test(s))return {url:u.linked,shortCircuit:true};
  if(/nightly-solo-integrity\\.mjs(\\?|$)/.test(s))return {url:u.solo,shortCircuit:true};
  return n(s,c);}`));
 const core=await import(p.core);
 const bytes=s=>Uint8Array.from(Buffer.from(s,'base64'));
 const patch=bytes(p.patch),sourceBytes=bytes(p.source),donorBytes=bytes(p.donor);
 // Reads of each disc by block, how many were under way at once, and digests.
 const seen={source:[],donor:[],sizes:[],digests:0,most:0};let open=0;
 class Disc extends Blob{
  constructor(parts,kind,step,fail){super(parts);this.kind=kind;this.step=step;this.fail=fail;}
  slice(start,end){
   const kind=this.kind,block=Math.floor(start/this.step),fail=this.fail,piece=super.slice(start,end),own=piece.arrayBuffer.bind(piece);
   piece.arrayBuffer=async()=>{
    seen[kind].push(block);seen.sizes.push(piece.size);open++;seen.most=Math.max(seen.most,open);
    try{if(fail?.(block))throw new DOMException('unreadable','NotReadableError');return await own();}finally{open--;}
   };
   return piece;
  }
 }
 const subtle=globalThis.crypto.subtle,digest=subtle.digest;
 subtle.digest=function(...args){seen.digests++;return digest.apply(this,args);};
 const disc=(kind,alter,fail)=>{const b=(kind==='source'?sourceBytes:donorBytes).slice();alter?.(b);return new Disc([b],kind,kind==='source'?p.SB:p.DB,fail);};
 const reset=()=>{seen.source=[];seen.donor=[];seen.sizes=[];seen.digests=0;seen.most=0;};
 const sha=async blob=>createHash('sha256').update(new Uint8Array(await blob.arrayBuffer())).digest('hex');
 const code=async run=>{try{await run();return 'accepted';}catch(e){return typeof e?.code==='string'?e.code:e?.name??String(e);}};
 const plan=()=>core.parsePatchV3(patch,p.descriptor),opts={packLinkedSourceReads:true};
 const out={};
 // 1. The right discs, read ahead, each block once and in order.
 {const s=disc('source'),d=disc('donor');reset();
  const r=await core.buildV3Download(s,d,plan(),opts);
  out.first={sha:await sha(r.blob),source:seen.source.slice(),donor:seen.donor.slice(),most:seen.most,proven:[core.provenAs(s),core.provenAs(d)]};
  // 2. The same two files again: read for their bytes, not digested as discs.
  const before=seen.digests;reset();
  const again=await core.buildV3Download(s,d,plan(),opts);
  out.again={sha:await sha(again.blob),sizes:seen.sizes.slice(),source:seen.source.length,donor:seen.donor.length,digests:seen.digests,firstDigests:before};
  // 3. Without packed reads a proven Final original is not read for its proof at all.
  reset();const unpacked=await core.buildV3Download(s,d,plan(),{});
  out.unpacked={sha:await sha(unpacked.blob),sizes:seen.sizes.slice(),sourceBlockReads:seen.source.filter((b,i,a)=>a.indexOf(b)===i).length,donor:seen.donor.slice()};}
 // 4. Wrong bytes, short files and unreadable blocks.
 out.wrongSource=await code(()=>core.buildV3Download(disc('source',b=>{b[3*p.SB+9]^=1;}),disc('donor'),plan(),opts));
 out.wrongDonor=await code(()=>core.buildV3Download(disc('source'),disc('donor',b=>{b[2*p.DB+9]^=1;}),plan(),opts));
 out.shortSource=await code(()=>core.buildV3Download(new Disc([sourceBytes.subarray(1)],'source',p.SB),disc('donor'),plan(),opts));
 out.shortDonor=await code(()=>core.buildV3Download(disc('source'),new Disc([donorBytes.subarray(1)],'donor',p.DB),plan(),opts));
 // A wrong block comes before an unreadable later one, although that one was already asked for.
 out.wrongBeforeUnreadable=await code(()=>core.buildV3Download(disc('source',b=>{b[p.SB+1]^=1;},block=>block===2),disc('donor'),plan(),opts));
 out.unreadable=await code(()=>core.buildV3Download(disc('source',null,block=>block===2),disc('donor'),plan(),opts));
 // A file that is said to be proven but is another one still cannot give a wrong disc.
 {const s=disc('source',b=>{b[101]^=1;});core.noteProven(s,p.descriptor.sourceSha256);
  out.falselyProven=await code(()=>core.buildV3Download(s,disc('donor'),plan(),opts));}
 // 5. The Final original read ahead of the F file; a wrong F file, then the right one, without a second reading.
 {const s=disc('source'),pl=plan();reset();
  const ahead=core.readV3SourceAhead(s,pl,opts);await ahead.done;
  const afterAhead=seen.source.length;
  out.aheadWrongDonor=await code(()=>core.buildV3Download(s,disc('donor',b=>{b[5]^=1;}),pl,{...opts,sourceAhead:ahead}));
  const phases=[],r=await core.buildV3Download(s,disc('donor'),pl,{...opts,sourceAhead:ahead,onPhase:x=>phases.push(x)});
  out.ahead={sha:await sha(r.blob),afterAhead,source:seen.source.length,phases};}
 // What goes wrong ahead is reported by the build, and a stop ends both.
 {const s=disc('source',b=>{b[2*p.SB]^=1;}),pl=plan(),ahead=core.readV3SourceAhead(s,pl,opts);
  out.aheadWrongSource=await code(()=>core.buildV3Download(s,disc('donor'),pl,{...opts,sourceAhead:ahead}));
  out.aheadDone=await code(()=>ahead.done);}
 {const s=disc('source'),pl=plan(),stop=new AbortController(),ahead=core.readV3SourceAhead(s,pl,{...opts,signal:stop.signal});
  const build=core.buildV3Download(s,disc('donor'),pl,{...opts,sourceAhead:ahead,signal:stop.signal});
  stop.abort();out.aheadStopped=await code(()=>build);}
 process.stdout.write(JSON.stringify(out));
}
test('v0.4: blocks are read ahead, wrong bytes get the same codes, proven discs are not proven twice',async()=>{
 const RAW=2352,S=448*RAW,D=448*RAW,T=449*RAW,gen=(()=>{let x=0x5eed1234;return n=>Uint8Array.from({length:n},()=>{x^=x<<13;x>>>=0;x^=x>>>17;x^=x<<5;x>>>=0;return x&255;});})();
 const vi=n=>{const b=[n&127];while(n>=128){n=Math.floor(n/128);b.unshift((n&127)|128);}return b;};
 const sourceBytes=gen(S),donorBytes=gen(D),inst=[],addr=[],pieces=[];
 const copy=(from,n,bytes)=>{inst.push(19,...vi(n));addr.push(...vi(from));pieces.push(bytes);};
 // 257 bytes from every 64 KiB of both discs, so that the window is one of those whose reads are packed.
 for(let k=0;k*65536+101+257<=S;k++)copy(k*65536+101,257,sourceBytes.subarray(k*65536+101,k*65536+358));
 for(let k=0;k*65536+33+257<=D;k++)copy(S+k*65536+33,257,donorBytes.subarray(k*65536+33,k*65536+290));
 const masked=new Uint8Array(T);let at=0;
 for(const piece of pieces){masked.set(piece,at);at+=piece.length;}
 masked.set(gen(T-at),at);masked.fill(0,448*RAW+16,448*RAW+16+2048);
 const add=masked.subarray(at);inst.push(1,...vi(add.length));
 const delta=[...vi(T),0,...vi(add.length),...vi(inst.length),...vi(addr.length),...add,...inst,...addr];
 const body=Uint8Array.from([214,195,196,0,0,1,...vi(S+D),...vi(0),...vi(delta.length),...delta]);
 const expected=masked.slice();expected.set(donorBytes.subarray(300*RAW+16,300*RAW+16+2048),448*RAW+16);
 const meta={format:'srwf.sparse-byte-delta.v3.1',sourceSize:S,sourceSha256:hex(sourceBytes),donorSize:D,donorSha256:hex(donorBytes),
  targetSize:T,targetSha256:hex(expected),maskedSha256:hex(masked),windowCount:1,
  refs:[{disc:'f',targetLba:448,originLba:300,sectors:1,bytesInSector:2048,targetInSector:16,originInSector:16}]};
 const head=new TextEncoder().encode(JSON.stringify(meta)),patch=new Uint8Array(12+head.length+body.length);
 patch.set(new TextEncoder().encode('SRWFKP3\0'));new DataView(patch.buffer).setUint32(8,head.length);patch.set(head,12);patch.set(body,12+head.length);
 const {format,sourceSha256,donorSha256,targetSha256}=meta;
 const descriptor={format,sourceSize:S,sourceSha256,donorSize:D,donorSha256,targetSize:T,targetSha256,patchSize:patch.length,patchSha256:hex(patch)};
 const blocks=(b,step)=>Array.from({length:Math.ceil(b.length/step)},(_,i)=>hex(b.subarray(i*step,(i+1)*step)));
 const image={sourceSize:S,donorSize:D,targetSize:T,sourceSha256,donorSha256,maskedSha256:meta.maskedSha256,targetSha256,patchSha256:descriptor.patchSha256};
 const SB=196608,DB=262144,sourceBlocks=Math.ceil(S/SB),donorBlocks=Math.ceil(D/DB);
 const input=JSON.stringify({core:new URL('../assets/patch-core-v3.mjs',import.meta.url).href,descriptor,SB,DB,
  patch:Buffer.from(patch).toString('base64'),source:Buffer.from(sourceBytes).toString('base64'),donor:Buffer.from(donorBytes).toString('base64'),
  linked:{donorBlockBytes:DB,targetBlockBytes:2*1024*1024,image,donor:blocks(donorBytes,DB),target:[hex(expected)],maskedDifferences:{0:hex(masked)}},
  solo:{sourceBlockBytes:SB,targetBlockBytes:2*1024*1024,image:{...image,patchSha256:'0'.repeat(64)},source:blocks(sourceBytes,SB),target:[],maskedDifferences:{}}});
 const flags=Number(process.versions.node.split('.')[0])===23?['--no-maglev']:[];
 const out=await new Promise((resolve,reject)=>{
  const child=spawn(process.execPath,[...flags,'--input-type=module','-e',`(${v3Child})()`],{stdio:['pipe','pipe','pipe']});
  let text='',errors='';
  child.stdout.on('data',chunk=>text+=chunk);child.stderr.on('data',chunk=>errors+=chunk);
  child.on('error',reject);
  child.on('close',code=>code===0?resolve(JSON.parse(text)):reject(new Error(`child exit ${code}: ${errors}`)));
  child.stdin.end(input);
 });
 const inOrder=count=>Array.from({length:count},(_,i)=>i);
 assert.equal(out.first.sha,targetSha256);
 assert.deepEqual(out.first.source,inOrder(sourceBlocks),'each block of the Final original once, in order');
 // The sector the disc takes from F was kept from the pass that proved it: nothing is read from F after that.
 assert.deepEqual(out.first.donor,inOrder(donorBlocks),'each block of the F disc once, in order');
 assert.ok(out.first.most>=2,'the next blocks are being read while one is checked');
 assert.deepEqual(out.first.proven,[sourceSha256,donorSha256]);
 assert.equal(out.again.sha,targetSha256);
 assert.deepEqual([out.again.source,out.again.donor],[sourceBlocks,donorBlocks]);
 // What is left to digest is the one window of the result, before and after its F sector.
 assert.equal(out.again.digests,2);
 assert.equal(out.again.firstDigests,sourceBlocks+donorBlocks+2);
 assert.ok(out.again.sizes.reduce((a,b)=>a+b,0)<S+D,'a second packed pass omits the unused ends of proven blocks');
 // Only one F sector is retained for a reference. Other VCDIFF reads use
 // the combined source and must still produce exactly the expected file.
 assert.equal(out.unpacked.sha,targetSha256);
 assert.deepEqual(out.unpacked.donor,[Math.floor((300*RAW+16)/DB)]);
 assert.deepEqual(out.unpacked.sizes,[2048]);
 assert.ok(out.unpacked.sourceBlockReads<sourceBlocks||sourceBlocks<=1);
 assert.deepEqual([out.wrongSource,out.wrongDonor,out.shortSource,out.shortDonor],
  ['SOURCE_HASH_MISMATCH','DONOR_HASH_MISMATCH','SOURCE_SIZE_MISMATCH','DONOR_SIZE_MISMATCH']);
 assert.equal(out.wrongBeforeUnreadable,'SOURCE_HASH_MISMATCH');
 assert.equal(out.unreadable,'NotReadableError');
 assert.equal(out.falselyProven,'TARGET_HASH_MISMATCH');
 assert.equal(out.aheadWrongDonor,'DONOR_HASH_MISMATCH');
 assert.equal(out.ahead.sha,targetSha256);
 assert.deepEqual([out.ahead.afterAhead,out.ahead.source],[sourceBlocks,sourceBlocks],'the Final original was read once for both attempts');
 assert.deepEqual(out.ahead.phases,['source-verify','donor-verify','source-apply']);
 assert.deepEqual([out.aheadWrongSource,out.aheadDone],['SOURCE_HASH_MISMATCH','SOURCE_HASH_MISMATCH']);
 assert.equal(out.aheadStopped,'AbortError');
});

// ---- The patch is fetched before the button is pressed ------------------------------------------------------------------
const tick=()=>new Promise(resolve=>setTimeout(resolve,0));
async function untilPosted(posted,find){for(let i=0;i<4000;i++){const hit=posted.find(find);if(hit)return hit;await tick();}throw Error('no message');}
function fakeWorkerScope(href){
 const posted=[],saved={self:globalThis.self,postMessage:globalThis.postMessage,fetch:globalThis.fetch};
 let handler=null;
 globalThis.self={location:new URL(href),addEventListener:(type,listener)=>{if(type==='message')handler=listener;}};
 globalThis.postMessage=message=>posted.push(message);
 return {posted,send:data=>handler({data}),restore(){for(const [key,value] of Object.entries(saved)){if(value===undefined)delete globalThis[key];else globalThis[key]=value;}}};
}
const bodyOf=(bytes,signal)=>{let sent=false;return {getReader:()=>({read:async()=>{signal?.throwIfAborted();if(sent)return {done:true};sent=true;return {done:false,value:bytes};},cancel:async()=>{},releaseLock(){}})};};

test('v0.4 worker: an early patch load is used, a failed one is silent and made up for, a stop ends the wait',async()=>{
 const {SOLO}=await import('../assets/nightly-solo-build.mjs');
 const d=SOLO.descriptor,releaseKey=SOLO.id+':'+SOLO.patch.sha256,patch=new Uint8Array(await readFile(new URL('../'+SOLO.patch.url,import.meta.url)));
 const scope=fakeWorkerScope('https://example.test/assets/patch-worker-v3.mjs'),{posted,send}=scope;
 try{
  await import(`../assets/patch-worker-v3.mjs?early=${Date.now()}`);
  const prepare=jobId=>send({type:'PREPARE_SOURCE',jobId,releaseKey,descriptor:{...d},sourceFile:{size:d.sourceSize}});
  // 1. The early load fails: nothing is said, and the build fetches the patch itself.
  let fetches=0;
  globalThis.fetch=async()=>{fetches++;throw new TypeError('Failed to fetch');};
  send({type:'LOAD_PATCH_AHEAD',releaseKey});
  for(let i=0;i<20;i++)await tick();
  assert.deepEqual(posted,[]);assert.equal(fetches,1);
  globalThis.fetch=async()=>{fetches++;return {ok:true,body:bodyOf(patch)};};
  prepare('after-failure');
  const made=await untilPosted(posted,m=>m.jobId==='after-failure'&&(m.type==='complete'||m.type==='error'));
  assert.equal(made.type,'complete');assert.equal(typeof made.preparationToken,'string');assert.equal(fetches,2);
  assert.deepEqual(posted.filter(m=>m.type==='phase').map(m=>m.phase),['patch-download','patch-parse']);
  // 2. A stop while the build waits for an early load ends the job and the load.
  posted.length=0;
  await import(`../assets/patch-worker-v3.mjs?early-stop=${Date.now()}`);
  let earlySignal=null;
  globalThis.fetch=(url,{signal})=>{earlySignal=signal;return new Promise((_,reject)=>signal.addEventListener('abort',()=>reject(signal.reason)));};
  send({type:'LOAD_PATCH_AHEAD',releaseKey});
  prepare('stopped');await tick();
  send({type:'CANCEL',jobId:'stopped'});
  assert.equal((await untilPosted(posted,m=>m.jobId==='stopped'&&m.type!=='phase'&&m.type!=='progress')).type,'cancelled');
  assert.equal(earlySignal.aborted,true);
  // 3. The early load succeeds: the build does not fetch again, and shows the download while it waits.
  posted.length=0;fetches=0;
  await import(`../assets/patch-worker-v3.mjs?early-ok=${Date.now()}`);
  let release;const held=new Promise(resolve=>{release=resolve;});
  globalThis.fetch=async()=>{fetches++;await held;return {ok:true,body:bodyOf(patch)};};
  send({type:'LOAD_PATCH_AHEAD',releaseKey});send({type:'LOAD_PATCH_AHEAD',releaseKey});
  prepare('with-early');await tick();
  assert.deepEqual(posted.map(m=>m.type+':'+(m.phase??'')),['phase:patch-download']);
  release();
  const ready=await untilPosted(posted,m=>m.jobId==='with-early'&&(m.type==='complete'||m.type==='error'));
  assert.equal(ready.type,'complete');assert.equal(fetches,1);
  assert.ok(posted.some(m=>m.type==='progress'&&m.processed===d.patchSize));
  // A key that is not a published build is not fetched.
  send({type:'LOAD_PATCH_AHEAD',releaseKey:'x:y'});await tick();assert.equal(fetches,1);
 }finally{scope.restore();}
});

test('old-release worker: an early patch load is used, a failed one is silent and made up for, a stop ends the wait',async()=>{
 const f=sameSize(),releaseKey='test-release',patchUrl='patches/test.srwfp';
 const scope=fakeWorkerScope('https://patcher.example/assets/patch-worker.mjs'),{posted,send}=scope;
 const terminal=jobId=>untilPosted(posted,m=>m.jobId===jobId&&['complete','error','cancelled'].includes(m.type));
 try{
  await import(`../assets/patch-worker.mjs?early=${Date.now()}`);
  const ahead=()=>send({type:'LOAD_PATCH_AHEAD',releaseKey,patchUrl,descriptor:{...f.descriptor}});
  const prepare=(jobId,more={})=>send({type:'PREPARE_SOURCE',jobId,releaseKey,patchUrl,descriptor:{...f.descriptor},sourceFile:new Blob([f.source]),...more});
  let fetches=0;
  globalThis.fetch=async()=>{fetches++;throw new TypeError('Failed to fetch');};
  ahead();for(let i=0;i<20;i++)await tick();
  assert.deepEqual(posted,[]);assert.equal(fetches,1);
  // A stop while the job waits for an early load.
  let earlySignal=null;
  globalThis.fetch=(url,{signal})=>{earlySignal=signal;return new Promise((_,reject)=>signal.addEventListener('abort',()=>reject(signal.reason)));};
  ahead();prepare('stopped');await tick();
  send({type:'CANCEL',jobId:'stopped'});
  assert.equal((await terminal('stopped')).type,'cancelled');
  send({type:'RESET'});await tick();
  assert.equal(earlySignal.aborted,true);
  // The early load succeeds; the job that comes while it runs waits for it and does not fetch again.
  posted.length=0;fetches=0;
  let release;const held=new Promise(resolve=>{release=resolve;});
  globalThis.fetch=async()=>{fetches++;await held;return {ok:true,body:bodyOf(f.patch)};};
  ahead();ahead();prepare('with-early',{verifySource:true});await tick();
  release();
  const ready=await terminal('with-early');
  assert.equal(ready.type,'complete');assert.equal(ready.sourceVerified,true);assert.equal(ready.proven.source,f.descriptor.sourceSha256);
  assert.equal(fetches,1);
  assert.deepEqual(posted.filter(m=>m.type==='phase').map(m=>m.phase),['patch-download','patch-parse','source-verify']);
  // The page says the file was proven before: it is not read again when its folder is picked.
  const proven=new Counted([f.source]);
  send({type:'PREPARE_SOURCE',jobId:'proven',releaseKey,patchUrl,descriptor:{...f.descriptor},sourceFile:proven,sourceProven:f.descriptor.sourceSha256,verifySource:true});
  assert.equal((await terminal('proven')).sourceVerified,true);
  assert.equal(proven.streams+proven.slices.length,0);
  // A claim about another disc counts for nothing.
  const other=new Counted([f.source]);
  send({type:'PREPARE_SOURCE',jobId:'claimed',releaseKey,patchUrl,descriptor:{...f.descriptor},sourceFile:other,sourceProven:f.descriptor.targetSha256,verifySource:true});
  await terminal('claimed');
  assert.equal(other.streams,1);
 }finally{scope.restore();}
});
