// The resident code of a v0.4 disc, standalone or F-linked. C6B.BIN is loaded at
// boot, C6X.BIN repeats it at its start, and the boot code in the IP area compares
// the CRC-32 of the block. All three change together or not at all. Two features
// keep a setting in it: the battle settings (here) and ALICE's crew code
// (nightly-alice-native.mjs).
import {locateIsoFiles,readCdUserExtent,rewriteCdUserExtent} from './editor-core.mjs?v=20261113-alicecopies1&h=f7b379e5';
import {bytesEqual,dataView} from './editor-bytes.mjs?v=20261113-alicecopies1&h=5af34060';

const CHECK=0x1678,IP=Object.freeze({extentLba:0,byteLength:0x1800});
export const RESIDENT_BLOCK=Object.freeze({byteLength:0xa000,address:0x060db980});
// The boot code compares the CRC register before its final inversion.
function crcRegister(bytes){let crc=0xffffffff;for(const value of bytes){crc^=value;for(let bit=0;bit<8;bit++)crc=crc>>>1^(crc&1?0xedb88320:0);}return crc>>>0;}
// The block and everything needed to store it again, or null when the three
// copies do not agree.
export async function readResidentBlock(blob,{signal}={}){
 const {c6x,c6b}=await locateIsoFiles(blob,signal,['C6X.BIN','C6B.BIN']);
 if(c6b.byteLength!==RESIDENT_BLOCK.byteLength||c6x.byteLength<=c6b.byteLength)return null;
 const [mirror,bytes,ip]=await Promise.all([{...c6x,byteLength:c6b.byteLength},c6b,IP].map(file=>readCdUserExtent(blob,file.extentLba,file.byteLength,{signal})));
 return bytesEqual(mirror,bytes)&&dataView(ip).getUint32(CHECK)===crcRegister(bytes)?Object.freeze({bytes,ip,files:Object.freeze({c6x,c6b})}):null;
}
// The value the battle settings screen (Y+START) starts with for the critical
// correction; null when the word is neither on nor off.
const CRITICAL=0x8b8c;
export function residentCritical(bytes){const flag=dataView(bytes).getUint32(CRITICAL);return flag<2?flag===1:null;}
export function setResidentCritical(bytes,enabled){dataView(bytes).setUint32(CRITICAL,Number(enabled));return bytes;}
export async function writeResidentBlock(blob,{ip,files},bytes,{signal}={}){
 if(bytes.length!==RESIDENT_BLOCK.byteLength)throw RangeError('resident block length');
 const nextIp=ip.slice();dataView(nextIp).setUint32(CHECK,crcRegister(bytes));
 let outputBlob=blob;const changedSectors=[];
 for(const [file,next] of [[{...files.c6x,byteLength:bytes.length},bytes],[files.c6b,bytes],[IP,nextIp]]){
  const written=await rewriteCdUserExtent(outputBlob,file,next,{signal});
  outputBlob=written.outputBlob;changedSectors.push(...written.changedSectors);
 }
 return {outputBlob,changedSectors};
}
