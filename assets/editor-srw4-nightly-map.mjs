// Nightly's map bank keeps the original 512 icons and additional runtime data.
import {bytesEqual, hexToBytes} from './editor-bytes.mjs?v=20261113-alicecopies1&h=5af34060';
import {sha256Hex} from './sha256.mjs?v=20261113-alicecopies1&h=0962fecf';
import {SRW4_NATIVE_ICON_HASHES, srw4NativeIconId} from './editor-srw4-native-map.mjs?v=20261113-alicecopies1&h=9a65de42';

const sourceHash='8064c8be9d41f6b632ac055dd5fcca028a177b9176188c6ca6a9062574d3e4a1';
const sourceDecodedHash='de6bec531322610a75b3eab261e555831ad845061a16266fb34f9451a42e54d0';
const rawBytes=108672, sectorBytes=2048, extentBytes=31*sectorBytes;
const fileLba=221865, oldLength=62001, newLength=62303;
const firstIcon=498;
const keys=Object.keys(SRW4_NATIVE_ICON_HASHES);
const fail=()=>{throw Object.assign(Error('나이틀리 제4차 지도 아이콘의 원본 또는 저장 공간을 확인하지 못했습니다.'),{code:'EDITOR_SRW4_MAP_INVALID'});};
const iconStart=id=>128+id*128;
const recovery=hexToBytes('53575246'+sourceHash);

export function nightlySrw4IconId(preset){
 const id=srw4NativeIconId(preset,'srwf-final');
 return id===null||id===62?id:id-336+firstIcon;
}

function verifyOrFill(raw,assets,installed){
 if(raw.length!==rawBytes)fail();
 const decoded=raw.slice();
 for(const [i,key] of keys.entries()){
  const pixels=assets.find(asset=>asset.key===key)?.icon?.indexed;
  if(!(pixels instanceof Uint8Array)||pixels.length!==256||sha256Hex(pixels)!==SRW4_NATIVE_ICON_HASHES[key])fail();
  const start=iconStart(firstIcon+i);
  for(let j=0;j<128;j++){
   const packed=pixels[2*j]<<4|pixels[2*j+1];
   if(raw[start+j] !== (installed?packed:0))fail();
   decoded[start+j]=packed;
  }
 }
 return decoded;
}

export function verifyNightlySrw4Map(raw,assets) {
 verifyOrFill(raw,assets,true);
 return raw.subarray(0,65664);
}

export function createNightlySrw4MapCodec({decode,encode,read,write,locate}){
 async function build(blob,file,original,assets,{signal}={}){
  if(file.extentLba!==fileLba||file.byteLength!==oldLength||file.recordLba!==20||file.recordOffset!==920||
     sha256Hex(original)!==sourceHash)fail();
  const raw=decode(original,rawBytes).output;
  if(sha256Hex(raw)!==sourceDecodedHash)fail();
  const decoded=verifyOrFill(raw,assets,false);
  const padded=await read(blob,file.extentLba,extentBytes,{signal});
  if(!bytesEqual(padded.subarray(0,oldLength),original)||padded.subarray(oldLength).some(Boolean))fail();
  const packed=await encode(decoded,{signal,completeNearMatches:true,maxMatchCandidates:1024});
  if(packed.length!==newLength||!bytesEqual(decode(packed,rawBytes).output,decoded))fail();
  const bytes=new Uint8Array(extentBytes);
  bytes.set(packed);
  return {bytes,decoded,recovery:recovery.slice(),nightly:true,file:{...file,byteLength:extentBytes}};
 }
 // Reopening needs no cartridge: the icon slots carry pinned pixels and every
 // other decoded byte must be the shipped one.
 async function inspect(blob,file,{signal}={}){
  if(file.extentLba!==fileLba||file.recordLba!==20||file.recordOffset!==920||![oldLength,newLength].includes(file.byteLength))fail();
  const padded=await read(blob,file.extentLba,extentBytes,{signal}),current=padded.slice(0,file.byteLength);
  if(padded.subarray(file.byteLength).some(Boolean))fail();
  if(file.byteLength===oldLength){
   if(sha256Hex(current)!==sourceHash)fail();
   return {nightly:true,installed:false,current,file};
  }
  const decoded=decode(current,rawBytes).output;
  if(decoded.length!==rawBytes)fail();
  const original=decoded.slice();
  for(const [i,key] of keys.entries()){
   const at=iconStart(firstIcon+i),pixels=new Uint8Array(256);
   for(let j=0;j<128;j++){pixels[2*j]=original[at+j]>>4;pixels[2*j+1]=original[at+j]&15;}
   if(sha256Hex(pixels)!==SRW4_NATIVE_ICON_HASHES[key])fail();
   original.fill(0,at,at+128);
  }
  if(sha256Hex(original)!==sourceDecodedHash)fail();
  return {nightly:true,installed:true,decoded,current,bytes:current,file};
 }
 async function exportMap(blob,plan,{signal}={}){
  const patched=await write(blob,plan.file,plan.bytes,{signal});
  const dir={extentLba:plan.file.recordLba,byteLength:sectorBytes};
  const header=await read(patched.outputBlob,dir.extentLba,dir.byteLength,{signal});
  const view=new DataView(header.buffer,header.byteOffset,header.byteLength),at=plan.file.recordOffset;
  if(view.getUint32(at+2,true)!==plan.file.extentLba||view.getUint32(at+6)!==plan.file.extentLba||
     view.getUint32(at+10,true)!==oldLength||view.getUint32(at+14)!==oldLength)fail();
  view.setUint32(at+10,newLength,true);
  view.setUint32(at+14,newLength);
  const updated=await write(patched.outputBlob,dir,header,{signal});
  const file=(await locate(updated.outputBlob,signal,['KOM.PAC']))['kom.pac'];
  if(file.extentLba!==plan.file.extentLba||file.byteLength!==newLength)fail();
  const stored=await read(updated.outputBlob,file.extentLba,file.byteLength,{signal});
  if(!bytesEqual(decode(stored,rawBytes).output,plan.decoded))fail();
  return {outputBlob:updated.outputBlob,changedSectors:[...patched.changedSectors,...updated.changedSectors]};
 }
 // The file's own sectors plus the length in its directory record; `inspect`
 // accepts exactly two contents and two lengths for them.
 const rawMasks=Object.freeze([[20*2352+16+920+10,8,255],
  ...Array.from({length:extentBytes/sectorBytes},(_,i)=>[(fileLba+i)*2352+16,2352-16,255])].map(Object.freeze));
 return Object.freeze({build,exportMap,inspect,rawMasks});
}
