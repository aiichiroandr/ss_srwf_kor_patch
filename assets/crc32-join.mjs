// The CRC-32 of a file from the CRC-32 of its pieces, without reading the file again.
// Appending n bytes to a message multiplies its CRC by x^(8n) modulo the CRC polynomial; the piece's own CRC is added.
const POLY=0xedb88320;
function multiply(a,b){
 let product=0;
 for(let bit=0x80000000;bit;bit>>>=1){
  if(a&bit)product^=b;
  b=b&1?(b>>>1)^POLY:b>>>1;
 }
 return product>>>0;
}
const shifts=new Map();
function shiftBy(bytes){
 if(!shifts.has(bytes)){
  let result=0x80000000,power=0x00800000; // 1 and x^8, with the bits reversed as in the CRC itself
  for(let n=bytes;n>0;n=Math.floor(n/2)){if(n%2)result=multiply(result,power);power=multiply(power,power);}
  if(shifts.size>64)shifts.clear();
  shifts.set(bytes,result);
 }
 return shifts.get(bytes);
}
// `pieces` are [crc32, byteLength] in the order of the file.
export function joinCrc32(pieces){
 let crc=0;
 for(const [value,length] of pieces)crc=(multiply(shiftBy(length),crc)^value)>>>0;
 return crc;
}
// The CRC-32 of each 4 MB block of a file, in order, kept for the exact Blob it was found for: from the pinned table for a
// block that is as published, from the bytes for any other.
const known=new WeakMap();
export function noteBlockCrcs(blob,crcs){known.set(blob,crcs);}
export const blockCrcsOf=blob=>known.get(blob);
