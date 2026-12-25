// The checksum of a written image is joined from the blocks of the image it was made from and the blocks that hold a
// written sector. A wrong value would make a ZIP that does not unpack, so every way to it is compared with a reading
// of the whole file.
import assert from 'node:assert/strict';
import test from 'node:test';
import {assetUrl} from './helpers/asset-url.mjs';

const [{Crc32,blobCrc32},{joinCrc32,blockCrcsOf,noteBlockCrcs},{noteImageOrigin,noteImageDigest,isLocalImageId,localImageId,UNHASHED_IMAGE},{blockCrcs,outputCrc32,writtenImageId}]=
 await Promise.all(['crc32.mjs','crc32-join.mjs','editor-provenance.mjs','output-crc.mjs'].map(name=>import(assetUrl(name))));
const BLOCK=4*1024*1024,SECTOR=2352;
const full=async blob=>new Crc32().update(new Uint8Array(await blob.arrayBuffer())).value();
function image(bytes,seed=1){
 const data=new Uint8Array(bytes);let x=seed;
 for(let i=0;i<data.length;i+=97){x=(Math.imul(x,1103515245)+12345)>>>0;data[i]=x>>>16;}
 return new Blob([data]);
}
// What every writer of the editor does: the source with some sectors replaced, and a note of which.
function write(source,sectors,value){
 const parts=[];let at=0;
 for(const sector of [...sectors].sort((a,b)=>a-b)){parts.push(source.slice(at,sector*SECTOR),new Uint8Array(SECTOR).fill(value));at=(sector+1)*SECTOR;}
 const output=new Blob([...parts,source.slice(at)]);
 noteImageOrigin(output,source,sectors);
 return output;
}
// The bytes each reading asked for.
function watch(){
 const own=Blob.prototype.arrayBuffer,reads=[];
 Blob.prototype.arrayBuffer=function(){reads.push(this.size);return own.call(this);};
 return {reads,total:()=>reads.reduce((sum,size)=>sum+size,0),stop(){Blob.prototype.arrayBuffer=own;}};
}
const SIZE=3*BLOCK+5*SECTOR+7,LAST=Math.floor((SIZE-SECTOR)/SECTOR);

test('pieces of any length join to the checksum of the whole',async()=>{
 const blob=image(1_000_003),bytes=new Uint8Array(await blob.arrayBuffer());
 for(const cuts of [[0],[1],[1,2,3],[4096,500_000],[999_999,1_000_002]]){
  const edges=[0,...cuts,bytes.length],pieces=edges.slice(1).map((end,i)=>[new Crc32().update(bytes.subarray(edges[i],end)).value(),end-edges[i]]);
  assert.equal(joinCrc32(pieces),await full(blob),String(cuts));
 }
});
test('a chain of writers reads only the blocks with a written sector',async()=>{
 const root=image(SIZE);
 // One writer in the first block, one across the border of the second and third, one in the short last block.
 const border=Math.floor(2*BLOCK/SECTOR),first=write(root,[3,4],0x11),second=write(first,[border,3],0x22),last=write(second,[LAST],0x33);
 const expected=await full(last);
 const reading=watch();
 let value;try{value=await outputCrc32(last);}finally{reading.stop();}
 assert.equal(value,expected);assert.equal(blobCrc32(last),expected);
 // Nobody had taken the blocks of the opened image: it is read once, and then the four blocks that were written.
 assert.equal(reading.total(),SIZE+3*BLOCK+(SIZE-3*BLOCK));
 // From then on the opened image is not read again, whatever is made from it.
 const again=write(first,[9],0x44),wanted=await full(again),second2=watch();
 try{assert.equal(await outputCrc32(again),wanted);}finally{second2.stop();}
 assert.deepEqual(second2.reads,[BLOCK]);
});
test('the blocks taken when the image was opened are used as they are',async()=>{
 const root=image(SIZE,7),crcs=await blockCrcs(root),other=image(SIZE,7);
 assert.equal(crcs.length,4);assert.equal(blockCrcsOf(root),crcs);
 noteBlockCrcs(other,crcs);
 const output=write(other,[5],0x55),expected=await full(output),reading=watch();
 try{assert.equal(await outputCrc32(output),expected);}finally{reading.stop();}
 assert.deepEqual(reading.reads,[BLOCK]);
 // Without a change the opened image is the output.
 const same=write(other,[],0),untouched=watch();
 try{assert.equal(await outputCrc32(same),await outputCrc32(other));}finally{untouched.stop();}
 assert.deepEqual(untouched.reads,[]);assert.equal(await outputCrc32(other),await full(other));
});
test('an image of unknown descent is read whole, never guessed',async()=>{
 const root=image(SIZE,3);noteBlockCrcs(root,await blockCrcs(image(SIZE,3)));
 const written=write(root,[2],0x66);
 // A step that says nothing about where its image comes from: another Blob, changed outside every noted sector.
 const broken=new Blob([written.slice(0,BLOCK+10),new Uint8Array(5).fill(0x77),written.slice(BLOCK+15)]),after=write(broken,[LAST],0x88);
 const reading=watch();
 let value;try{value=await outputCrc32(after);}finally{reading.stop();}
 assert.equal(value,await full(after));assert.ok(reading.total()>=SIZE);
 // A list that does not fit the image is not used either.
 const short=image(SIZE,4);noteBlockCrcs(short,new Uint32Array(3));
 assert.equal(await outputCrc32(write(short,[1],0x99)),await full(write(short,[1],0x99)));
 // A sector that lies outside the image stops it.
 const outside=write(image(BLOCK,5),[0],1);noteImageOrigin(outside,image(BLOCK,5),[1e6]);
 await assert.rejects(outputCrc32(outside));
});
test('a stop ends the reading',async()=>{
 const stop=new AbortController();stop.abort();
 await assert.rejects(outputCrc32(write(image(SIZE,9),[1],1),{signal:stop.signal}),{name:'AbortError'});
});
test('a written image is called by a name of its own, or by the hash of the image it still is',async()=>{
 const a=localImageId(),b=localImageId();
 assert.ok(isLocalImageId(a)&&isLocalImageId(b)&&a!==b&&/^[0-9a-f]{64}$/.test(a));
 // The stand-in for an image that was not read is no hash either.
 assert.ok(isLocalImageId(UNHASHED_IMAGE));
 for(const other of ['a'.repeat(64),'0'.repeat(31)+'1'+'0'.repeat(32),null,undefined,7])assert.equal(isLocalImageId(other),false,String(other));
 const root=image(SIZE,11),sha256='ab'.repeat(32);noteImageDigest(root,sha256);
 const changed=write(root,[4],0xee);
 assert.ok(isLocalImageId(await writtenImageId(changed)));
 // Written again with what it held: the same file, and the same hash.
 const bytes=new Uint8Array(await root.slice(4*SECTOR,5*SECTOR).arrayBuffer()),same=new Blob([root.slice(0,4*SECTOR),bytes,root.slice(5*SECTOR)]);
 noteImageOrigin(same,root,[4]);
 assert.equal(await writtenImageId(same),sha256);
 // An image nobody has hashed gives its copies no hash, and an unread one is not a name.
 const unknown=image(SIZE,12);assert.ok(isLocalImageId(await writtenImageId(write(unknown,[],0))));
 noteImageDigest(unknown,UNHASHED_IMAGE);assert.ok(isLocalImageId(await writtenImageId(write(unknown,[],0))));
 assert.ok(isLocalImageId(await writtenImageId(unknown)));
});
