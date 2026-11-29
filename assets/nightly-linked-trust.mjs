import {locateIsoFiles} from './editor-core.mjs?v=20261113-alicecopies1&linked=20261130-1';
import {Sha256} from './sha256.mjs?v=20261113-alicecopies1';
export const LINKED_NIGHTLY_SIZE=644650272;

// Full BIN hashes are the only entry point. Same-size media, older linked
// releases, standalone images and locally changed images are not bases.
export const LINKED_NIGHTLY_TARGETS=Object.freeze({
 '77b1ca260481a4516a1dc63a3ef3723b901d2fa93f3fceafae106e3a44b1a991':'SRWFIN-KOR-v0.4-nightly-20261129',
 '2531c8a199854b84b6974dd91ad13c2be8b095550634d7d309a8d84c2f3f9d61':'SRWFIN-KOR-v0.4-nightly-20261130',
 'fec7d8ffa8cf4e419571616c64c201bb201085f4419d64feda02d80ba9acc544':'SRWFIN-KOR-v0.4-nightly-20261130-r2',
});
export async function hashNightlyBlob(blob,signal){
 const reader=blob.stream().getReader(),h=new Sha256();
 try{while(true){signal?.throwIfAborted();const {done,value}=await reader.read();if(done)break;h.update(value);}return h.hex();}
 finally{await reader.cancel().catch(()=>{});reader.releaseLock();}
}
export async function inspectLinkedNightlyBase(blob,{signal,expectSha256=null}={}){
 if(!(blob instanceof Blob)||blob.size!==LINKED_NIGHTLY_SIZE)throw Error('지원하는 F 연동 Nightly BIN 크기가 아닙니다.');
 const sha256=await hashNightlyBlob(blob,signal);
 if(!Object.hasOwn(LINKED_NIGHTLY_TARGETS,sha256)||(expectSha256!==null&&expectSha256!==sha256))
  throw Error('검증된 미편집 Nightly BIN이 아닙니다. 이전판·단독판·편집본을 기준 BIN으로 사용할 수 없습니다.');
 const files=await locateIsoFiles(blob,signal,['TSR.BIN','FACE.BIN','KOM.PAC','ZZFCAMP.DAT']);
 const geometry=[['tsr',886,215040,20,1528,1],['zzfcamp.dat',255061,2831484,20,1616,2]];
 for(const [key,lba,length,recordLba,recordOffset,mode] of geometry){
  const r=files[key];
  if(r?.extentLba!==lba||r.recordedExtentLba!==lba||r.byteLength!==length||r.recordLba!==recordLba||
     r.recordOffset!==recordOffset||r.extendedAttributeLength!==0||r.multiExtent||r.directory)
   throw Error('현재 Nightly의 TSR/ZZFCAMP 디스크 배치와 다릅니다.');
  const sectorHeader=new Uint8Array(await blob.slice(lba*2352,lba*2352+24).arrayBuffer());
  if(sectorHeader[15]!==mode||(mode===2&&(sectorHeader[18]&0x20)))
   throw Error('현재 Nightly의 TSR/ZZFCAMP 섹터 형식과 다릅니다.');
 }
 return {sha256,stem:LINKED_NIGHTLY_TARGETS[sha256],files};
}
