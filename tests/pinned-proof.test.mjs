// Proving a disc by its blocks, and the CRC-32 of a file from the CRC-32 of its pieces.
import assert from 'node:assert/strict';
import test from 'node:test';
import {createHash} from 'node:crypto';
import {readFileSync,readdirSync} from 'node:fs';
import {crc32} from 'node:zlib';
import {joinCrc32} from '../assets/crc32-join.mjs';
import {Crc32} from '../assets/crc32.mjs';
import {PINNED_BLOCK_BYTES as BLOCK,PINNED_IMAGES} from '../assets/pinned-images.mjs';
import {looksLikePinned,noteProven,pinnedBlockCrcs,pinnedImage,pinnedImagesOfSize,provePinned,provenAs} from '../assets/pinned-proof.mjs';
import {SOLO_INTEGRITY} from '../assets/nightly-solo-integrity.mjs';
import {publishedBinCrc32} from '../assets/save-zip.mjs';

const noise=(length,seed=7)=>{const bytes=new Uint8Array(length);let x=seed;for(let i=0;i<length;i++){x=(Math.imul(x,1103515245)+12345)>>>0;bytes[i]=x>>>16;}return bytes;};
// A small stand-in with the shape of a table row.
function row(bytes){
 const hashes=[],crcs=[];for(let at=0;at<bytes.length;at+=BLOCK){const part=bytes.subarray(at,at+BLOCK);hashes.push(createHash('sha256').update(part).digest());const sum=Buffer.alloc(4);sum.writeUInt32BE(crc32(part));crcs.push(sum);}
 return {name:'test',size:bytes.length,sha256:createHash('sha256').update(bytes).digest('hex'),hashes:Buffer.concat(hashes).toString('base64url'),crcs:Buffer.concat(crcs).toString('base64url')};
}
test('the CRC of a file follows from its pieces, whatever their lengths',()=>{
 const bytes=noise(300007);
 for(const cuts of [[],[1],[2352,4704],[1,2,3,4,5],[65536,131072,300000],[300006]]){
  const edges=[0,...cuts,bytes.length],pieces=edges.slice(1).map((end,i)=>[crc32(bytes.subarray(edges[i],end)),end-edges[i]]);
  assert.equal(joinCrc32(pieces),crc32(bytes));
 }
 assert.equal(joinCrc32([]),0);assert.equal(joinCrc32([[crc32(bytes),bytes.length],[0,0]]),crc32(bytes));
});
test('the table names the originals and every published BIN, with the published checksums',()=>{
 const releases=readdirSync(new URL('../releases/',import.meta.url)).map(n=>JSON.parse(readFileSync(new URL('../releases/'+n,import.meta.url))));
 for(const {source,target} of releases)for(const {sha256,size} of [source,target])assert.equal(pinnedImage(sha256)?.size,size);
 assert.deepEqual(Object.keys(PINNED_IMAGES).length,16);
 for(const image of PINNED_IMAGES){
  const count=Math.ceil(image.size/BLOCK),crcs=pinnedBlockCrcs(image);
  assert.equal(crcs.length,count);assert.equal(Buffer.from(image.hashes,'base64url').length,count*32);
  assert.ok(pinnedImagesOfSize(image.size).some(row=>row.sha256===image.sha256));
  const whole=joinCrc32([...crcs].map((crc,i)=>[crc,Math.min(BLOCK,image.size-i*BLOCK)])),published=publishedBinCrc32(image.sha256);
  if(published!==undefined)assert.equal(whole,published,image.name);
 }
 const stock=pinnedImage(SOLO_INTEGRITY.image.sourceSha256);
 assert.deepEqual(Buffer.from(stock.hashes,'base64url').toString('hex').match(/.{64}/g),[...SOLO_INTEGRITY.source],'the same blocks as the patch checks');
});
test('a file is proven block by block, in order, and one wrong byte anywhere refuses it',async()=>{
 const bytes=noise(BLOCK*3+12345),image=row(bytes),blob=new Blob([bytes]),seen=[],progress=[];
 assert.equal(await looksLikePinned(blob,image),true);assert.equal(provenAs(blob),undefined,'a glance proves nothing');
 assert.equal(await provePinned(blob,image,{onBlock:(i,part)=>{seen.push(i);assert.equal(crc32(part),pinnedBlockCrcs(image)[i]);},onProgress:p=>progress.push(p.processed)}),true);
 assert.deepEqual(seen,[0,1,2,3]);assert.equal(progress.at(-1),blob.size);assert.equal(provenAs(blob),image.sha256);
 for(const at of [0,BLOCK,BLOCK*2+5,bytes.length-1]){
  const wrong=bytes.slice();wrong[at]^=1;const other=new Blob([wrong]),handed=[];
  assert.equal(await provePinned(other,image,{onBlock:i=>handed.push(i)}),false);assert.equal(provenAs(other),undefined);
  assert.ok(handed.every(i=>i<Math.floor(at/BLOCK)),'a wrong block is never handed on');
 }
 assert.equal(await provePinned(new Blob([bytes.subarray(1)]),image),false);assert.equal(await looksLikePinned(new Blob([bytes,'x']),image),false);
});
test('a proven file is not read again, a stop is heard and a read failure is reported as one',async()=>{
 const bytes=noise(BLOCK*2+9),image=row(bytes),blob=new Blob([bytes]);let reads=0;
 const own=Blob.prototype.arrayBuffer;Blob.prototype.arrayBuffer=function(){reads++;return own.call(this);};
 try{
  await provePinned(blob,image);assert.equal(reads,3);await provePinned(blob,image);assert.equal(reads,3);
  await provePinned(blob,image,{onBlock(){}});assert.equal(reads,6,'whoever needs the bytes gets them');
  const known=new Blob([bytes]);noteProven(known,image.sha256);assert.equal(await provePinned(known,image),true);assert.equal(reads,6);
  const stop=new AbortController();
  await assert.rejects(provePinned(new Blob([bytes]),image,{signal:stop.signal,onBlock:()=>stop.abort()}),{name:'AbortError'});
  Blob.prototype.arrayBuffer=function(){return Promise.reject(new DOMException('gone','NotReadableError'));};
  await assert.rejects(provePinned(new Blob([bytes]),image),{name:'NotReadableError'});
 }finally{Blob.prototype.arrayBuffer=own;}
});
test('the piecewise and the running checksum agree',()=>{const bytes=noise(100000);assert.equal(new Crc32().update(bytes).value(),crc32(bytes));});
