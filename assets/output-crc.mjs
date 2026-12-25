// What the page needs to know of an image the editor has written, without reading the image again: the CRC-32 for its
// ZIP, and what to call it. Such an image is the one that was opened except in the sectors each writer replaced, so only
// the 4 MB blocks with such a sector are read; the others keep what they have in the opened image: taken when that was
// opened, or pinned for a published one. An image of unknown descent, or one whose opened image has no such list yet,
// is read once for its CRC-32, as before.
import {Crc32,blobCrc32,noteBlobCrc32} from './crc32.mjs?v=20261113-alicecopies1&h=dbb17890';
import {blockCrcsOf,joinCrc32,noteBlockCrcs} from './crc32-join.mjs?v=20261113-alicecopies1&h=211325ac';
import {UNHASHED_IMAGE,imageDigestOf,lineOf,localImageId,sameInSectors} from './editor-provenance.mjs?v=20261113-alicecopies1&h=a17fa58d';
import {noteProven,provenAs} from './proven-files.mjs?v=20261113-alicecopies1&h=b4d3f786';
import {Sha256} from './sha256.mjs?v=20261113-alicecopies1&h=0962fecf';

const BLOCK=4*1024*1024,SECTOR=2352;
const blockCount=size=>Math.ceil(size/BLOCK);
async function readBlock(blob,index,signal){
 signal?.throwIfAborted();
 const start=index*BLOCK,end=Math.min(start+BLOCK,blob.size),bytes=new Uint8Array(await blob.slice(start,end).arrayBuffer());
 if(bytes.length!==end-start)throw new DOMException('The file ended before its declared size.','NotReadableError');
 return bytes;
}
const crcOf=bytes=>new Crc32().update(bytes).value();
// The blocks that hold one of these sectors.
function blocksOf(sectors,count){
 const blocks=new Set();
 for(const sector of sectors)for(const byte of [sector*SECTOR,sector*SECTOR+SECTOR-1]){
  const index=Math.floor(byte/BLOCK);
  if(!Number.isInteger(index)||index<0||index>=count)throw Error('The written image names a sector outside itself.');
  blocks.add(index);
 }
 return blocks;
}
// The table is large and only a finished image needs it.
let table=null;
function pinned(){
 return table??=Promise.all([import('./pinned-proof.mjs?v=20261113-alicecopies1&h=c3db4b64'),import('./pinned-images.mjs?v=20261113-alicecopies1&h=97c0c601')])
  .then(([proof,{PINNED_BLOCK_BYTES}])=>({...proof,PINNED_BLOCK_BYTES}));
}
// The published image or original this exact file has been found to be, if any.
async function pinnedAs(blob){
 const sha256=provenAs(blob)??imageDigestOf(blob);
 if(typeof sha256!=='string')return null;
 const {PINNED_BLOCK_BYTES,pinnedImage}=await pinned(),image=pinnedImage(sha256);
 return image&&image.size===blob.size&&PINNED_BLOCK_BYTES===BLOCK?image:null;
}
// The CRC-32 of every block of `blob`, in order.
export async function blockCrcs(blob,{signal,onProgress}={}){
 const held=blockCrcsOf(blob),count=blockCount(blob.size);
 if(held?.length===count)return held;
 const {root,sectors}=lineOf(blob);
 let crcs;
 if(root!==blob&&root.size===blob.size){
  crcs=Uint32Array.from(await blockCrcs(root,{signal,onProgress}));
  for(const index of blocksOf(sectors,count))crcs[index]=crcOf(await readBlock(blob,index,signal));
 }else{
  const image=await pinnedAs(blob);
  crcs=image?(await pinned()).pinnedBlockCrcs(image):null;
  if(crcs?.length!==count){
   crcs=new Uint32Array(count);
   for(let index=0;index<count;index++){
    crcs[index]=crcOf(await readBlock(blob,index,signal));
    onProgress?.({phase:'output-crc',processed:Math.min((index+1)*BLOCK,blob.size),total:blob.size});
   }
  }
 }
 noteBlockCrcs(blob,crcs);
 return crcs;
}
export async function outputCrc32(blob,options){
 const known=blobCrc32(blob);
 if(known!==undefined)return known;
 const crcs=await blockCrcs(blob,options),last=crcs.length-1;
 const value=joinCrc32(Array.from(crcs,(crc,index)=>[crc,index===last?blob.size-last*BLOCK:BLOCK]));
 noteBlobCrc32(blob,value);
 return value;
}

const unpack=text=>Uint8Array.from(atob(text.replaceAll('-','+').replaceAll('_','/')),character=>character.charCodeAt(0));
async function sha256Of(bytes){
 const subtle=globalThis.crypto?.subtle;
 return subtle?new Uint8Array(await subtle.digest('SHA-256',bytes)):new Sha256().update(bytes).digest();
}
const sameHash=(left,right,index)=>{for(let i=index*32;i<index*32+32;i++)if(left[i]!==right[i])return false;return true;};
// What a written image is called while nobody has asked for its SHA-256. An image that holds exactly a published image
// or an original has that one's hash, as a hash of the whole file would find: the blocks without a written sector are
// those of the opened image, whose pinned SHA-256 values say whether they are also those of the other one, and the
// written blocks are hashed here. An image that holds what the opened one holds is called what that one is called.
// Every other image gets a name of its own.
export async function writtenImageId(blob,{signal}={}){
 const {root,sectors}=lineOf(blob),known=provenAs(root)??imageDigestOf(root);
 if(root===blob||root.size!==blob.size||typeof known!=='string'||known===UNHASHED_IMAGE)return localImageId();
 const opened=await pinnedAs(root);
 if(!opened)return await sameInSectors(blob,root,sectors,signal)?known:localImageId();
 const {pinnedBlockCrcs,pinnedImagesOfSize}=await pinned(),count=blockCount(blob.size),crcs=pinnedBlockCrcs(opened),own=unpack(opened.hashes);
 if(crcs.length!==count||own.length!==count*32)return localImageId();
 const written=new Map();
 for(const index of blocksOf(sectors,count)){
  const bytes=await readBlock(blob,index,signal);
  crcs[index]=crcOf(bytes);written.set(index,await sha256Of(bytes));
 }
 signal?.throwIfAborted();
 noteBlockCrcs(blob,crcs);
 for(const image of pinnedImagesOfSize(blob.size)){
  const theirs=unpack(image.hashes);
  if(theirs.length!==own.length)continue;
  let same=true;
  for(let index=0;same&&index<count;index++)same=written.has(index)?sameHash(written.get(index),theirs.subarray(index*32),0):sameHash(own,theirs,index);
  if(same){noteProven(blob,image.sha256);return image.sha256;}
 }
 return localImageId();
}
