import {Crc32} from './crc32.mjs?v=20261113-alicecopies1&h=dbb17890';
// ZIP32 STORE: calculate a missing CRC in fixed-size slices, then assemble
// Blob references without copying the disc into RAM or recompressing it.
const ZIP32_LIMIT=0xffffffff,CHUNK=2*1024*1024,UTF8=0x0800;
function zipError(){return Error('ZIP에 담을 파일 이름 또는 크기를 확인하지 못했습니다.');}
// The checksums of the published v0.4 BINs, by their SHA-256. A result that has
// just been proven to be one of them need not be read again for its ZIP.
const PUBLISHED_BIN_CRC32=new Map([
 ['c481e8ecab57981affd0926003dc599edd25b3b5453c2b5955eb67c5e1cc1b3e',0x2bf24d05],
 ['857a5b99b0b1503927ad2afb42b23df26a97223c63d6d5c1b21c2160bd2c69d7',0x35ddf6d7],
 ['876304efaa1bb882f99ac31c3abb5e289fa6a5bcea0c7ec121f310bb252f8d9e',0x45291662],
 ['aaac6dc621a474a817fb7ab96c861c8144a6c57aa36c5a8b112cfda6060ec686',0xc6159038],
]);
export const publishedBinCrc32=sha256=>PUBLISHED_BIN_CRC32.get(sha256);
const bytes=(length)=>{const a=new Uint8Array(length);return [a,new DataView(a.buffer)];};
const put16=(v,o,n)=>v.setUint16(o,n,true),put32=(v,o,n)=>v.setUint32(o,n,true);
async function crc32(blob,{signal,onRead}){
 const crc=new Crc32();
 for(let p=0;p<blob.size;p+=CHUNK){
  signal?.throwIfAborted();
  const data=new Uint8Array(await blob.slice(p,p+CHUNK).arrayBuffer());
  crc.update(data);
  onRead?.(data.length);
 }
 signal?.throwIfAborted();
 return crc.value();
}
// A caller may supply the CRC of the first member, the BIN, taken when it was
// hashed. An output without a known CRC is read here in bounded slices.
export function buildSaveZip(files,{verifiedBinCrc32,...options}={}){
 return buildStoreZip(files,3,options,verifiedBinCrc32);
}
export function buildGameZip(files,{verifiedBinCrc32,...options}={}){
 return buildStoreZip(files,2,options,verifiedBinCrc32);
}
async function buildStoreZip(files,count,{signal,onProgress},verifiedBinCrc32){
 if(!Array.isArray(files)||files.length!==count)throw zipError();
 const encoder=new TextEncoder(),seen=new Set();
 let payload=0,overhead=22;
 const entries=files.map(({name,blob})=>{
  if(typeof name!=='string'||!name||name==='.'||name==='..'||name.endsWith('.')||name.endsWith(' ')||/[\/\\:\u0000-\u001f\u007f]/u.test(name)
    ||!(blob instanceof Blob)||!Number.isSafeInteger(blob.size)||blob.size<=0||blob.size>=ZIP32_LIMIT)throw zipError();
  const key=name.normalize('NFC').toLowerCase(),nameBytes=encoder.encode(name);
  if(seen.has(key)||nameBytes.length>255)throw zipError();
  seen.add(key);payload+=blob.size;overhead+=76+2*nameBytes.length;
  return {nameBytes,blob};
 });
 if(verifiedBinCrc32!==undefined&&(!Number.isInteger(verifiedBinCrc32)||verifiedBinCrc32<0
   ||verifiedBinCrc32>ZIP32_LIMIT||!/\.bin$/i.test(files[0].name)))throw zipError();
 if(payload+overhead>=ZIP32_LIMIT)throw zipError();
 const parts=[],central=[];let offset=0,processed=0;
 const onRead=n=>{processed+=n;onProgress?.(processed,payload);};
 for(const [index,{nameBytes,blob}] of entries.entries()){
  signal?.throwIfAborted();
  let crc;
  if(index===0&&verifiedBinCrc32!==undefined){crc=verifiedBinCrc32;onRead(blob.size);}
  else crc=await crc32(blob,{signal,onRead});
  const size=blob.size,length=nameBytes.length,[local,lh]=bytes(30),[record,ch]=bytes(46);
  put32(lh,0,0x04034b50);put16(lh,4,20);put16(lh,6,UTF8);put16(lh,12,0x21);
  put32(lh,14,crc);put32(lh,18,size);put32(lh,22,size);put16(lh,26,length);
  put32(ch,0,0x02014b50);put16(ch,4,20);put16(ch,6,20);put16(ch,8,UTF8);put16(ch,14,0x21);
  put32(ch,16,crc);put32(ch,20,size);put32(ch,24,size);put16(ch,28,length);put32(ch,42,offset);
  parts.push(local,nameBytes,blob);central.push(record,nameBytes);offset+=local.length+length+size;
 }
 const [end,eh]=bytes(22);
 put32(eh,0,0x06054b50);put16(eh,8,entries.length);put16(eh,10,entries.length);
 put32(eh,12,central.reduce((n,b)=>n+b.length,0));put32(eh,16,offset);
 signal?.throwIfAborted();
 const archive=new Blob([...parts,...central,end],{type:'application/zip'});
 if(archive.size!==payload+overhead)throw zipError();
 return archive;
}
