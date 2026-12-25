// Writing a large file into a folder and checking what the disk holds afterwards. The file is written piece by piece and
// the browser takes the SHA-256 of each piece while it is written; the same pieces read back must give the same values.
// One pass in and one back, and no hash of the whole file in JavaScript.
import {Sha256} from './sha256.mjs?v=20261113-alicecopies1&h=0962fecf';

const PIECE=8*1024*1024;
const hex=bytes=>Array.from(bytes,byte=>byte.toString(16).padStart(2,'0')).join('');
async function digest(bytes){
 const subtle=globalThis.crypto?.subtle;
 return subtle?hex(new Uint8Array(await subtle.digest('SHA-256',bytes))):new Sha256().update(bytes).hex();
}
async function piece(blob,start,pieceBytes){
 const end=Math.min(start+pieceBytes,blob.size),bytes=new Uint8Array(await blob.slice(start,end).arrayBuffer());
 if(bytes.length!==end-start)throw new DOMException('The file ended before its declared size.','NotReadableError');
 return bytes;
}
// The digests of the pieces of `blob`, in order, as they went into `writable`.
export async function writeDigested(writable,blob,{pieceBytes=PIECE}={}){
 const digests=[];
 for(let start=0;start<blob.size;start+=pieceBytes){
  const bytes=await piece(blob,start,pieceBytes),taken=digest(bytes);
  // Reported with the rest; a write that fails first must not leave it unhandled.
  taken.catch(()=>{});digests.push(taken);
  await writable.write(bytes);
 }
 return Promise.all(digests);
}
export async function holdsDigested(file,size,digests,{pieceBytes=PIECE}={}){
 if(file.size!==size||digests.length!==Math.ceil(size/pieceBytes))return false;
 for(let start=0,index=0;start<size;start+=pieceBytes,index++){
  if(await digest(await piece(file,start,pieceBytes))!==digests[index])return false;
 }
 return true;
}
