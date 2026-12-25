// Proves that a file is one of the originals or published BINs, 4 MB at a time, against pinned SHA-256 values.
// The browser's own digest does this several times faster than a hash of the whole disc in JavaScript, and a file that
// is something else is known after its first blocks. All blocks together say exactly what the hash of the whole says.
import {PINNED_BLOCK_BYTES as BLOCK,PINNED_IMAGES} from './pinned-images.mjs?v=20261113-alicecopies1&h=6a8a68c3';
import {Sha256} from './patch-core.mjs?v=20261113-alicecopies1&h=cdad1628';
import {noteProven,provenAs} from './proven-files.mjs?v=20261113-alicecopies1&h=b4d3f786';
export {noteProven,provenAs};

const AHEAD=2,SAMPLES=8;
function unpack(text){
 const raw=atob(text.replaceAll('-','+').replaceAll('_','/')),bytes=new Uint8Array(raw.length);
 for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i);
 return bytes;
}
const unpacked=new Map();
function hashesOf(image){if(!unpacked.has(image))unpacked.set(image,unpack(image.hashes));return unpacked.get(image);}
export const pinnedImage=sha256=>PINNED_IMAGES.find(image=>image.sha256===sha256);
export const pinnedImagesOfSize=size=>PINNED_IMAGES.filter(image=>image.size===size);
// The CRC-32 of each block, in order.
export function pinnedBlockCrcs(image){
 const bytes=unpack(image.crcs),view=new DataView(bytes.buffer);
 return Uint32Array.from({length:bytes.length/4},(_,i)=>view.getUint32(i*4));
}
async function digest(bytes){
 const subtle=globalThis.crypto?.subtle;
 if(subtle)return new Uint8Array(await subtle.digest('SHA-256',bytes));
 const hex=new Sha256().update(bytes).hex();
 return Uint8Array.from({length:32},(_,i)=>parseInt(hex.slice(i*2,i*2+2),16));
}
async function readBlock(blob,index){
 const start=index*BLOCK,end=Math.min(start+BLOCK,blob.size),bytes=new Uint8Array(await blob.slice(start,end).arrayBuffer());
 if(bytes.length!==end-start)throw new DOMException('The file ended before its declared size.','NotReadableError');
 return bytes;
}
async function isBlock(image,index,bytes){
 const actual=await digest(bytes),pins=hashesOf(image);
 return actual.every((value,i)=>value===pins[index*32+i]);
}
// Eight blocks over the whole length. It tells which file this is, not that every byte of it is right.
export async function looksLikePinned(blob,image,{signal,onProgress}={}){
 if(!(blob instanceof Blob)||blob.size!==image.size)return false;
 const last=Math.ceil(blob.size/BLOCK)-1;
 for(let i=0;i<SAMPLES;i++){
  signal?.throwIfAborted();
  const index=Math.round(last*i/(SAMPLES-1));
  if(!await isBlock(image,index,await readBlock(blob,index)))return false;
  onProgress?.({processed:i+1,total:SAMPLES});
 }
 signal?.throwIfAborted();
 return true;
}
// Every byte. While a block is checked the next ones are already being read. `onBlock(index, bytes)` gets each block in
// order after it was found right. Returns false at the first block that differs.
export async function provePinned(blob,image,{signal,onProgress,onBlock}={}){
 if(!(blob instanceof Blob)||blob.size!==image.size)return false;
 if(!onBlock&&provenAs(blob)===image.sha256)return true;
 const count=Math.ceil(blob.size/BLOCK),reads=[];
 // A read that fails is reported when its turn comes, not as an unhandled rejection.
 const ahead=index=>{const read=readBlock(blob,index);read.catch(()=>{});return read;};
 for(let index=0,next=0;index<count;index++){
  while(next<count&&reads.length<=AHEAD)reads.push(ahead(next++));
  const bytes=await reads.shift();
  signal?.throwIfAborted();
  if(!await isBlock(image,index,bytes))return false;
  signal?.throwIfAborted();
  await onBlock?.(index,bytes);
  onProgress?.({processed:Math.min((index+1)*BLOCK,blob.size),total:blob.size});
 }
 noteProven(blob,image.sha256);
 return true;
}
