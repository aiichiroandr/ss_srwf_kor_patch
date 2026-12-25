// A personal image proven block by block against pinned hashes says what the hash of the whole image under its
// editable ranges says, with the browser's own SHA-256 and without it.
import assert from 'node:assert/strict';
import test from 'node:test';
import {createHash} from 'node:crypto';
import {crc32} from 'node:zlib';
import {assetUrl} from './helpers/asset-url.mjs';

const {immutableImageHash,isBlockIdentity,matchesPinnedBlocks,noteImageOrigin}=await import(assetUrl('editor-provenance.mjs'));
const {blockCrcsOf}=await import(assetUrl('crc32-join.mjs'));
const {PINNED_IMAGES}=await import(assetUrl('pinned-images.mjs')),{PINNED_MASKED_BLOCKS}=await import(assetUrl('pinned-masked-blocks.mjs'));
const BLOCK=4*1024*1024,SECTOR=2352;
const noise=(length,seed=7)=>{const bytes=new Uint8Array(length);let x=seed;for(let i=0;i<length;i++){x=(Math.imul(x,1103515245)+12345)>>>0;bytes[i]=x>>>16;}return bytes;};
const sha=(bytes,encoding='hex')=>createHash('sha256').update(bytes).digest(encoding);
const cleared=(bytes,ranges)=>{const copy=bytes.slice();for(const [at,length,mask] of ranges)for(let i=at;i<at+length;i++)copy[i]&=~mask;return copy;};
// What scripts/build-pinned-images.mjs writes for a published image, here for a small stand-in.
function pinsOf(bytes,ranges){
 const hashes=[],crcs=[],blocks=[],whole=cleared(bytes,ranges);
 for(let at=0;at<bytes.length;at+=BLOCK){
  const part=bytes.subarray(at,at+BLOCK),sum=Buffer.alloc(4);sum.writeUInt32BE(crc32(part));hashes.push(sha(part,null));crcs.push(sum);
  if(ranges.some(([start,length])=>start<at+part.length&&start+length>at))blocks.push([at/BLOCK,sha(whole.subarray(at,at+BLOCK),'base64url')]);
 }
 return {image:{size:bytes.length,sha256:sha(bytes),hashes:Buffer.concat(hashes).toString('base64url'),crcs:Buffer.concat(crcs).toString('base64url')},entry:{hash:sha(whole),blocks}};
}
// Ranges in the first and third block, one of them across the boundary of the third and fourth, and a partial mask.
const base=noise(BLOCK*4+SECTOR*5+77),ranges=[[SECTOR*3+16,2336,255],[SECTOR*9+40,1,0x0f],[BLOCK*3-900,1800,255]],{image,entry}=pinsOf(base,ranges);
const edit=(change)=>{const bytes=base.slice();change(bytes);return bytes;};
const cases=[
 ['the published image itself',base,true],
 ['every editable byte changed',edit(b=>{for(const [at,length,mask] of ranges)for(let i=at;i<at+length;i++)b[i]^=mask;}),true],
 ['one byte before a range, in a block with ranges',edit(b=>{b[SECTOR*3+15]^=1;}),false],
 ['one byte behind a range, in a block with ranges',edit(b=>{b[SECTOR*4]^=0x80;}),false],
 ['a bit the partial mask does not cover',edit(b=>{b[SECTOR*9+40]^=0x10;}),false],
 ['one byte behind the range that crosses into the fourth block',edit(b=>{b[BLOCK*3+900]^=1;}),false],
 ['the first byte of a block without ranges',edit(b=>{b[BLOCK]^=1;}),false],
 ['the last byte of the image',edit(b=>{b[b.length-1]^=1;}),false],
 ['an edit and one byte elsewhere',edit(b=>{b[SECTOR*3+100]=0;b[BLOCK*2+5]^=1;}),false],
];
async function withoutSubtle(run){
 const own=Object.getOwnPropertyDescriptor(globalThis,'crypto');
 Object.defineProperty(globalThis,'crypto',{value:{},configurable:true});
 try{return await run();}finally{if(own)Object.defineProperty(globalThis,'crypto',own);else delete globalThis.crypto;}
}
for(const [how,wrap] of [["the browser's own SHA-256",run=>run()],['no crypto.subtle',withoutSubtle]])
test(`blocks accept exactly what the hash of the whole image under the ranges accepts, with ${how}`,async()=>{
 await wrap(async()=>{
  for(const [name,bytes,accepted] of cases){
   const blob=new Blob([bytes]),named={sha256:null};
   assert.equal(await immutableImageHash(new Blob([bytes]),ranges)===entry.hash,accepted,`the whole hash: ${name}`);
   assert.equal(await matchesPinnedBlocks(blob,ranges,image,entry,{named}),accepted,name);
   if(!accepted){assert.equal(named.sha256,null);assert.equal(blockCrcsOf(blob),undefined);continue;}
   // What it is called is not the hash of the file, and the checksums are those of the file as it is.
   assert.match(named.sha256,/^[0-9a-f]{64}$/);assert.notEqual(named.sha256,sha(bytes));assert.equal(isBlockIdentity(named.sha256),true);assert.equal(isBlockIdentity(sha(bytes)),false);
   assert.deepEqual([...blockCrcsOf(blob)],Array.from({length:5},(_,i)=>crc32(bytes.subarray(i*BLOCK,(i+1)*BLOCK))));
  }
  // The same bytes get the same name, other bytes another.
  const names=await Promise.all([cases[0][1],cases[0][1],cases[1][1]].map(async bytes=>{const named={sha256:null};await matchesPinnedBlocks(new Blob([bytes]),ranges,image,entry,{named});return named.sha256;}));
  assert.equal(names[0],names[1]);assert.notEqual(names[0],names[2]);
 });
});
test('another size, a file that ends early and pins for other ranges are no match',async()=>{
 assert.equal(await matchesPinnedBlocks(new Blob([base.subarray(1)]),ranges,image,entry),false);
 const short=new Blob([base]);Object.defineProperty(short,'slice',{value:(start,end)=>Blob.prototype.slice.call(short,start,Math.min(end,BLOCK*2+9))});
 assert.equal(await matchesPinnedBlocks(short,ranges,image,entry),false);
 assert.equal(await matchesPinnedBlocks(new Blob([base]),ranges.slice(0,2),image,entry),undefined,'a block the ranges do not touch has a pin');
 assert.equal(await matchesPinnedBlocks(new Blob([base]),[ranges[0],ranges[1],[BLOCK+5,1,255],ranges[2]],image,entry),undefined,'a block the ranges touch has none');
});
test('sectors laid over the image count as the image, a stop is heard and a failed read is reported as one',async()=>{
 // Sector 2 lies in a block with ranges, sector 3000 in one without: both are as published once the overlay is on.
 const bytes=edit(b=>{b[SECTOR*2+7]^=1;b[SECTOR*3000+9]^=1;}),root=new Blob([bytes]);
 const runs=[2,3000].map(lba=>({start:lba*SECTOR,bytes:base.slice(lba*SECTOR,(lba+1)*SECTOR)}));
 assert.equal(await matchesPinnedBlocks(root,ranges,image,entry),false);
 assert.equal(await matchesPinnedBlocks(root,ranges,image,entry,{runs}),true);
 assert.deepEqual([...blockCrcsOf(root)],Array.from({length:5},(_,i)=>crc32(bytes.subarray(i*BLOCK,(i+1)*BLOCK))),'the checksums are of the file, not of the overlay');
 const stop=new AbortController();
 await assert.rejects(matchesPinnedBlocks(new Blob([base]),ranges,image,entry,{signal:stop.signal,onProgress:()=>stop.abort()}),{name:'AbortError'});
 const gone=new Blob([base]);Object.defineProperty(gone,'slice',{value:()=>({arrayBuffer:()=>Promise.reject(new DOMException('gone','NotReadableError'))})});
 await assert.rejects(matchesPinnedBlocks(gone,ranges,image,entry),{name:'NotReadableError'});
});
test('of a file whose blocks are known from an earlier reading only those that ranges touch are read',async()=>{
 // What the first reading keeps: the SHA-256 and CRC-32 of each block of the file as it is.
 const blocks=bytes=>{const parts=Array.from({length:5},(_,i)=>bytes.subarray(i*BLOCK,(i+1)*BLOCK));return {hashes:new Uint8Array(Buffer.concat(parts.map(part=>sha(part,null)))),crcs:Uint32Array.from(parts,part=>crc32(part))};};
 // One that differs from the published image inside the ranges only, one that differs elsewhere too, and the image itself.
 for(const [bytes,accepted] of [[cases[1][1],true],[cases[8][1],false],[base,true]]){
  const blob=new Blob([bytes]),slices=[],named={sha256:null},fresh={sha256:null};Object.defineProperty(blob,'slice',{value:(start,end)=>{slices.push(start/BLOCK);return Blob.prototype.slice.call(blob,start,end);}});
  assert.equal(await matchesPinnedBlocks(blob,ranges,image,entry,{known:blocks(bytes),named}),accepted);
  if(!accepted){assert.ok(slices.length<=3&&!slices.includes(1)&&!slices.includes(4));continue;}
  assert.deepEqual(slices,[0,2,3]);assert.deepEqual([...blockCrcsOf(blob)],[...blocks(bytes).crcs]);
  // It has the name a whole reading gives it, and its real SHA-256 still takes a whole reading.
  await matchesPinnedBlocks(new Blob([bytes]),ranges,image,entry,{named:fresh});assert.equal(named.sha256,fresh.sha256);
  const real={sha256:null,wholeHash:true};slices.length=0;
  assert.equal(await matchesPinnedBlocks(blob,ranges,image,entry,{known:blocks(bytes),named:real}),true);assert.equal(real.sha256,sha(bytes));assert.deepEqual(slices,[0,1,2,3,4]);
 }
});
test('a reading that refused an image spares the next one what it has learnt, and gives the hash of the file where that was asked for',async()=>{
 const hashes=bytes=>new Uint8Array(Buffer.concat(Array.from({length:5},(_,i)=>sha(bytes.subarray(i*BLOCK,(i+1)*BLOCK),null))));
 const watched=bytes=>{const blob=new Blob([bytes]),slices=[];Object.defineProperty(blob,'slice',{value:(start,end)=>{slices.push(start/BLOCK);return Blob.prototype.slice.call(blob,start,end);}});return {blob,slices};};
 // The first two blocks are known. A wrong one among them that no range touches says no without a read.
 const second=watched(cases[6][1]);
 assert.equal(await matchesPinnedBlocks(second.blob,ranges,image,entry,{known:{hashes:hashes(cases[6][1]),upto:2}}),false);assert.deepEqual(second.slices,[]);
 // A wrong one behind them is found by reading on from there, and the blocks with ranges.
 const last=watched(cases[7][1]);
 assert.equal(await matchesPinnedBlocks(last.blob,ranges,image,entry,{known:{hashes:hashes(cases[7][1]),upto:2}}),false);assert.deepEqual(last.slices,[0,2,3,4]);
 // What was known of an image that is right does not change its name or its checksums.
 const right=watched(cases[1][1]),named={sha256:null},fresh={sha256:null};
 assert.equal(await matchesPinnedBlocks(right.blob,ranges,image,entry,{known:{hashes:hashes(cases[1][1]),upto:2},named}),true);assert.deepEqual(right.slices,[0,2,3,4]);
 await matchesPinnedBlocks(new Blob([cases[1][1]]),ranges,image,entry,{named:fresh});assert.equal(named.sha256,fresh.sha256);
 assert.deepEqual([...blockCrcsOf(right.blob)],Array.from({length:5},(_,i)=>crc32(cases[1][1].subarray(i*BLOCK,(i+1)*BLOCK))));
 // Known blocks never stand in for a block that ranges touch: this one differs outside its range.
 const inside=watched(cases[2][1]);
 assert.equal(await matchesPinnedBlocks(inside.blob,ranges,image,entry,{known:{hashes:hashes(cases[2][1])}}),false);assert.deepEqual(inside.slices,[0,2,3].slice(0,inside.slices.length));
 // Asked for the SHA-256 of the file, a refused image is read to its end once, wherever it is wrong, and has it.
 for(const index of [2,6,7]){
  const {blob,slices}=watched(cases[index][1]),real={sha256:null,wholeHash:true};
  assert.equal(await matchesPinnedBlocks(blob,ranges,image,entry,{named:real}),false,cases[index][0]);
  assert.equal(real.sha256,sha(cases[index][1]));assert.equal(isBlockIdentity(real.sha256),false);assert.deepEqual(slices,[0,1,2,3,4]);assert.equal(blockCrcsOf(blob),undefined);
 }
 // One that ends early has no hash.
 const short=new Blob([cases[6][1]]),none={sha256:null,wholeHash:true};Object.defineProperty(short,'slice',{value:(start,end)=>Blob.prototype.slice.call(short,start,Math.min(end,BLOCK*2+9))});
 assert.equal(await matchesPinnedBlocks(short,ranges,image,entry,{named:none}),false);assert.equal(none.sha256,null);
});
test('the hash under ranges goes by blocks only where the pins stand for the expected hash',async()=>{
 // Nothing is pinned for this stand-in, so the whole is hashed as before and a picked file gets its real SHA-256.
 const edited=cases[1][1],file={blob:new Blob([edited]),sha256:null};
 assert.equal(await immutableImageHash(file.blob,ranges,{file,shipped:{sha256:image.sha256,hash:entry.hash}}),entry.hash);
 assert.equal(file.sha256,sha(edited));assert.equal(isBlockIdentity(file.sha256),false);
 const origin=new Blob([edited]),derived=new Blob([edited]);noteImageOrigin(derived,origin,[]);
 assert.equal(await immutableImageHash(derived,ranges,{shipped:{sha256:image.sha256,hash:entry.hash}}),entry.hash);
});
test('the name of a block-proven image is marked, and no published image or accepted base has that mark',async()=>{
 const named={sha256:null};await matchesPinnedBlocks(new Blob([base]),ranges,image,entry,{named});
 assert.match(named.sha256,/^b10cb10c[0-9a-f]{56}$/);
 const {PRODUCTION_TRUST}=await import(assetUrl('editor-core.mjs')),{LINKED_NIGHTLY_TARGETS}=await import(assetUrl('nightly-linked-trust.mjs')),
  {NIGHTLY_EDITOR_TARGETS}=await import(assetUrl('nightly-editor-trust.mjs')),{SOLO_SRW4_HASH}=await import(assetUrl('nightly-srw4-profile.mjs'));
 const published=[...PINNED_IMAGES.map(row=>row.sha256),...Object.keys(PRODUCTION_TRUST.targets),...Object.keys(LINKED_NIGHTLY_TARGETS),...Object.keys(NIGHTLY_EDITOR_TARGETS),SOLO_SRW4_HASH];
 assert.ok(published.length>40);
 for(const sha256 of published){assert.match(sha256,/^[0-9a-f]{64}$/);assert.doesNotMatch(sha256,/^b10cb10c/);assert.equal(isBlockIdentity(sha256),false,sha256);}
 // The SHA-256 of a file may begin with the mark. Only a name that was given to an image is one.
 for(const other of [null,undefined,'','b10cb10c','B10CB10C'+'0'.repeat(56),'b10cb10c'+'g'.repeat(56),'b10cb10c'+'5'.repeat(56),named.sha256.slice(0,63)+(named.sha256.endsWith('0')?'1':'0')])assert.equal(isBlockIdentity(other),false);
 assert.equal(isBlockIdentity(named.sha256),true);
});
test('every pinned set of ranges belongs to a pinned image and names blocks inside it',()=>{
 const images=new Map(PINNED_IMAGES.map(row=>[row.sha256,row]));
 assert.ok(Object.keys(PINNED_MASKED_BLOCKS).length>=3);
 for(const [sha256,sets] of Object.entries(PINNED_MASKED_BLOCKS)){
  const row=images.get(sha256);assert.ok(row,sha256);
  for(const [key,{hash,blocks}] of Object.entries(sets)){
   assert.match(key,/^[0-9a-f]{64}$/);assert.match(hash,/^[0-9a-f]{64}$/);assert.ok(blocks.length>0);
   for(const [index,text] of blocks){assert.ok(Number.isInteger(index)&&index>=0&&index<Math.ceil(row.size/BLOCK));assert.equal(Buffer.from(text,'base64url').length,32);}
   assert.deepEqual(blocks.map(([index])=>index),[...new Set(blocks.map(([index])=>index))].sort((a,b)=>a-b));
  }
 }
});
