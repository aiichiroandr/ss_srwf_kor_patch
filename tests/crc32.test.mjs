import assert from 'node:assert/strict';
import test from 'node:test';
import {assetUrl} from './helpers/asset-url.mjs';

// The instances the site itself shares: what one module notes about a file another one reads.
const [{Crc32,blobCrc32},{hashNightlyBlob},{buildGameZip,buildSaveZip}]=await Promise.all(['crc32.mjs','nightly-linked-trust.mjs','save-zip.mjs'].map(name=>import(assetUrl(name))));

// Bit by bit, as the ZIP specification writes it.
function reference(bytes){let c=0xffffffff;for(const byte of bytes){c^=byte;for(let bit=0;bit<8;bit++)c=(c>>>1)^((c&1)?0xedb88320:0);}return (c^0xffffffff)>>>0;}
let seed=7;const next=()=>seed=(seed*1103515245+12345)&0x7fffffff;
const sample=length=>Uint8Array.from({length},()=>next()>>>16);

test('the running checksum does not depend on the pieces, their length or where they lie in memory',()=>{
 assert.equal(new Crc32().update(new TextEncoder().encode('123456789')).value(),0xcbf43926);assert.equal(new Crc32().value(),0);
 for(const length of [1,15,16,17,63,64,65,79,4097])for(const shift of [0,1,2,3]){
  const bytes=sample(length+shift).subarray(shift),whole=reference(bytes),pieces=new Crc32();
  assert.equal(new Crc32().update(bytes).value(),whole);
  for(let at=0;at<length;){const step=1+next()%200;pieces.update(bytes.subarray(at,at+step));at+=step;}
  assert.equal(pieces.value(),whole);
 }
});
test('a finished image gives its hash and its checksum in one reading, also when the stream breaks off',async()=>{
 const bytes=sample(300000),blob=new Blob([bytes]);
 assert.equal(blobCrc32(blob),undefined);await hashNightlyBlob(blob);assert.equal(blobCrc32(blob),undefined);
 const sha=await hashNightlyBlob(blob,undefined,{withCrc:true});assert.equal(blobCrc32(blob),reference(bytes));
 const cut=new Blob([bytes]);cut.stream=()=>new Blob([bytes.subarray(0,1000)]).stream();
 assert.equal(await hashNightlyBlob(cut,undefined,{withCrc:true}),sha);assert.equal(blobCrc32(cut),reference(bytes));
});
test('a known checksum gives the same ZIP without reading the image again',async()=>{
 const image=new Blob([sample(5000)]),names=[{name:'game.bin',blob:image},{name:'game.cue',blob:new Blob(['cue'])}],save={name:'game.bkr',blob:new Blob(['save'])};
 await hashNightlyBlob(image,undefined,{withCrc:true});const verifiedBinCrc32=blobCrc32(image),bytes=async blob=>new Uint8Array(await blob.arrayBuffer());
 for(const [build,files] of [[buildGameZip,names],[buildSaveZip,[...names,save]]]){
  const read=await bytes(await build(files));let reads=0;const slice=image.slice;image.slice=function(...at){reads++;return slice.apply(this,at);};
  try{assert.deepEqual(await bytes(await build(files,{verifiedBinCrc32})),read);assert.equal(reads,0);}finally{delete image.slice;}
 }
});
