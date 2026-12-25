// CRC-32 as ZIP stores it, taken piece by piece while a file is read for its SHA-256 anyway. Sixteen bytes a step:
// it adds little to the hash, and it saves a second reading of the whole disc when the ZIP is put together.
const TABLES=new Uint32Array(16*256);
for(let i=0;i<256;i++){let c=i;for(let bit=0;bit<8;bit++)c=(c>>>1)^((c&1)?0xedb88320:0);TABLES[i]=c>>>0;}
for(let i=256;i<TABLES.length;i++){const c=TABLES[i-256];TABLES[i]=(c>>>8)^TABLES[c&255];}
const LITTLE=new Uint8Array(Uint32Array.of(1).buffer)[0]===1;

export class Crc32{
 constructor(){this.state=0xffffffff;}
 update(bytes){
  const T=TABLES,end=bytes.length;let c=this.state,p=0;
  if(LITTLE&&end>=64){
   for(;(bytes.byteOffset+p)&3;p++)c=(c>>>8)^T[(c^bytes[p])&255];
   const blocks=(end-p)>>>4,words=new Uint32Array(bytes.buffer,bytes.byteOffset+p,blocks*4);
   for(let w=0;w<words.length;w+=4){
    const a=words[w]^c,b=words[w+1],d=words[w+2],e=words[w+3];
    c=T[3840+(a&255)]^T[3584+((a>>>8)&255)]^T[3328+((a>>>16)&255)]^T[3072+(a>>>24)]
     ^T[2816+(b&255)]^T[2560+((b>>>8)&255)]^T[2304+((b>>>16)&255)]^T[2048+(b>>>24)]
     ^T[1792+(d&255)]^T[1536+((d>>>8)&255)]^T[1280+((d>>>16)&255)]^T[1024+(d>>>24)]
     ^T[768+(e&255)]^T[512+((e>>>8)&255)]^T[256+((e>>>16)&255)]^T[e>>>24];
   }
   p+=blocks*16;
  }
  for(;p<end;p++)c=(c>>>8)^T[(c^bytes[p])&255];
  this.state=c;
  return this;
 }
 value(){return (this.state^0xffffffff)>>>0;}
}

// What was read of a finished image, kept for the exact Blob it was read from.
const known=new WeakMap();
export function noteBlobCrc32(blob,value){known.set(blob,value);}
export function blobCrc32(blob){return known.get(blob);}
