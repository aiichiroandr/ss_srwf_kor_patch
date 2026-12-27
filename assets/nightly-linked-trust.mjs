import {F_CREDITS_HASH,F_CREDITS_FOURTH_HASH,MENU_ONLY_HASH,MENU_ONLY_FOURTH_HASH} from './nightly-ending-layout.mjs?v=20261113-alicecopies1&h=a80d5868';
import {Crc32,noteBlobCrc32} from './crc32.mjs?v=20261113-alicecopies1&h=dbb17890';
import {LINKED_SRW4_HASH,PREVIOUS_LINKED_SRW4_TARGETS,SOLO_SRW4_HASH} from './nightly-srw4-profile.mjs?v=20261113-alicecopies1&h=798deb2b';
import {soloTargetStem} from './nightly-solo-cue.mjs?v=20261113-alicecopies1&h=73bf9804';
import {Sha256,pauseForMessages} from './sha256.mjs?v=20261113-alicecopies1&h=0962fecf';
import {pinnedFileHash} from './editor-provenance.mjs?v=20261113-alicecopies1&h=8afbe811';
export const LINKED_NIGHTLY_SIZE=644650272;

// Each supported linked base is identified by its full BIN hash.
export const LINKED_NIGHTLY_TARGETS=Object.freeze({
 [LINKED_SRW4_HASH]:'SRWFIN-KOR-v0.4-nightly-20261228-r12-media-start-srw4',
 ...PREVIOUS_LINKED_SRW4_TARGETS,
 'd410df9bc9f268b671d83af54bc0cb1ccbd2bfea21172d6c1a3109f876f6b69c':'SRWFIN-KOR-v0.4-nightly-20261128',
 '4df9ab12c1bded4d07ceae37a13fa45b8644e00bae75df9a56f277087061c39a':'SRWFIN-KOR-v0.4-nightly-20261128',
 '77b1ca260481a4516a1dc63a3ef3723b901d2fa93f3fceafae106e3a44b1a991':'SRWFIN-KOR-v0.4-nightly-20261129',
 '2531c8a199854b84b6974dd91ad13c2be8b095550634d7d309a8d84c2f3f9d61':'SRWFIN-KOR-v0.4-nightly-20261130',
 'fec7d8ffa8cf4e419571616c64c201bb201085f4419d64feda02d80ba9acc544':'SRWFIN-KOR-v0.4-nightly-20261130-r2',
 '528b12f5e1794890e97ae95812068cd223d4b423fe1deb323bb01b5901a92658':'SRWFIN-KOR-v0.4-nightly-20261207-r3',
 'f418774bd4f15122e0ba331f4a891813bfe051960e572c641a9779084852a70e':'SRWFIN-KOR-v0.4-nightly-20261207-r4',
 '73530fe8ff596e6ec6e8ef9b3241f080f57008996cd7ecff2a29fb21d43a92d1':'SRWFIN-KOR-v0.4-nightly-20261207-r4-integrated',
 'a2dd0d9269d33dd25f5ba2312bda48e337c71002c30d60a0157b73026e00815b':'SRWFIN-KOR-v0.4-nightly-20261207-r4-super3',
 'e5880ae588e663361ca170ef29d8be0a8ea92ce96f095a56bf181dbbe538191b':'SRWFIN-KOR-v0.4-nightly-20261208-r4-skip-hp',
 '7a0b5147e2909d60a95f3cd1baa00205fcd6d3ae5cc6ba767d87ce66e879832a':'SRWFIN-KOR-v0.4-nightly-20261208-r4-phase-hud',
 '4efaa79f2f50802df9f2c0c4cd0a3422eb1aa7305640693d072f76671608b1de':'SRWFIN-KOR-v0.4-nightly-20261208-r4-faction-markers',
 '93b75d2eefb9eb8befe1a0d3ffc0100548b2e3e31eae32ecc650027468eeda89':'SRWFIN-KOR-v0.4-nightly-20261208-r4-faction-markers',
 '241b10df510cdba922abd262a72ff0299a159de8b70a210cb5b52b4084e58e35':'SRWFIN-KOR-v0.4-nightly-20261209-r4-faction-markers',
 'fdd7accff5ded18e2682d2bd660bc839ea6499555d198016a0de188016981fbc':'SRWFIN-KOR-v0.4-nightly-20261211-r4-spirit-effect',
 '3d1497ce8525e60fc472435b6fefadb36652ae62f618113b23edddf70b6459d5':'SRWFIN-KOR-v0.4-nightly-20261211-r4-popup-cycle',
 '2f137766bd7d6c75d72bd82887e6a7250876c9e8e602d7296e1b3be110f253a1':'SRWFIN-KOR-v0.4-nightly-20261217-r4-reflector',
 '04b88f833e91f91de4c4e2efd6fc8c45f251329f80ca545a96ab70113eff785c':'SRWFIN-KOR-v0.4-nightly-20261217-r4-voice',
 '630a3ee233f3590cedf5dd06e7d97c266e537e59df17bb236c8d37da102d4fba':'SRWFIN-KOR-v0.4-nightly-20261217-r4-bgm',
 '82dbed5f2244ffac6eb709bcf9b64512968a2be93b49f0a81383b1c10dbacbdf':'SRWFIN-KOR-v0.4-nightly-20261217-r4-kom',
 'a1451827423b8f55a458a9e6f93bc1ff67ede25b0c6fe3f60e03adda43a636ac':'SRWFIN-KOR-v0.4-nightly-20261218-r4-controls',
 'dbc384f1215a63b679fb55f4a9b5f4c08b04d2db6dcf2864ca70ee9eca6d533a':'SRWFIN-KOR-v0.4-nightly-20261218-r4-calvary',
 '69d7e4df98d227f078637f911c26d8425408a0a459b53fb92ecf455beff16d25':'SRWFIN-KOR-v0.4-nightly-20261218-r4-movies',
 '68ad7df3c75c3d4deafa0ca3d4003db2801563f1aaa1bb18150c95d548dffb82':'SRWFIN-KOR-v0.4-nightly-20261220-r4-battlefix',
 'ff6fe71275d4f9f409250d9a8ddf133dac380738627c83b7fd4263d20e2af4e2':'SRWFIN-KOR-v0.4-nightly-20261222-r4-lsong-clonefix',
 '15ff1502a421068d57e3eda22070d8527c972811ee3b5963239b71f3766d8007':'SRWFIN-KOR-v0.4-nightly-20261222-r5-lsong-badgefix',
 '96d839d27af1fda6ab231ede49eb0afe2d83b5590ef3f9846aeec6208e0c3f03':'SRWFIN-KOR-v0.4-nightly-20261222-r6-lsong-hitfix',
 '2b93ba27b16cbbb23c8ee9bbe9aaea6a94170f35bd7945bade08b4f3237af004':'SRWFIN-KOR-v0.4-nightly-20261223-r7-parry-gfx',
 '876304efaa1bb882f99ac31c3abb5e289fa6a5bcea0c7ec121f310bb252f8d9e':'SRWFIN-KOR-v0.4-nightly-20261226-r9-save-settings',
 '1f9fb6bf51eec2bbf65f6a9b138d7ca8bc4057d1d80fcb658fff327f95dcf0fa':'SRWFIN-KOR-v0.4-nightly-20261226-r10-parry-sound',
 '190b764bfc963ff7c628c41abde76dd778bb70c61e733b45ae239033c8b86524':'SRWFIN-KOR-v0.4-nightly-20261227-r11-quick-start',
 'd393875ea331258837ca338ef02a0ce43a830f7ee1a5a2b578270d278f9fd86d':'SRWFIN-KOR-v0.4-nightly-20261228-r12-media-start',
});
// The first three builds, from before v0.4 had an editor. The update patches do
// not cover them: they move to the newest build from the original discs only.
export const BUILDS_WITHOUT_UPDATE=Object.freeze([
 'd410df9bc9f268b671d83af54bc0cb1ccbd2bfea21172d6c1a3109f876f6b69c',
 '4df9ab12c1bded4d07ceae37a13fa45b8644e00bae75df9a56f277087061c39a',
 '77b1ca260481a4516a1dc63a3ef3723b901d2fa93f3fceafae106e3a44b1a991',
]);
// File name stem of a published build, standalone or F-linked; null otherwise.
export function nightlyBuildStem(sha){
 return Object.hasOwn(LINKED_NIGHTLY_TARGETS,sha)?LINKED_NIGHTLY_TARGETS[sha]:soloTargetStem(sha);
}
// Which of several picked v0.4 BINs to open. An edited image names its own
// build, so unedited copies beside it are only set aside.
export async function chooseNightlyEditorFiles(files,{signal,hash=hashPickedNightly,prefer=[]}={}){
 if(files.length===1)return {file:files[0],tracks:null};
 if(files.length>3)throw Error('v0.4 BIN이 너무 많습니다. 열고 싶은 BIN만 둔 폴더를 골라 주세요.');
 const bases=[];
 let custom=null;
 for(const file of files){
  const sha=await hash(file,signal);
  if([F_CREDITS_HASH,F_CREDITS_FOURTH_HASH,MENU_ONLY_HASH,MENU_ONLY_FOURTH_HASH].includes(sha)||nightlyBuildStem(sha))bases.push({file,sha});
  else if(custom)throw Error('편집한 BIN이 두 개 이상입니다. 열고 싶은 BIN만 둔 폴더를 골라 주세요.');
  else custom=file;
 }
 const newest=[F_CREDITS_FOURTH_HASH,MENU_ONLY_FOURTH_HASH,LINKED_SRW4_HASH,SOLO_SRW4_HASH,F_CREDITS_HASH,MENU_ONLY_HASH,...prefer].map(sha=>bases.find(base=>base.sha===sha)).find(Boolean);
 return {file:custom??(newest??bases[0]).file,tracks:null};
}
// The SHA-256 of a picked file. A published BIN is known by its blocks, which the browser hashes itself; any other
// file is hashed whole.
export async function hashPickedNightly(blob,signal,options={}){
 return await pinnedFileHash(blob,{signal,onProgress:options.onProgress})||hashNightlyBlob(blob,signal,options);
}
const HASH_SLICE_BYTES=8*1024*1024;
// `withCrc` also takes the checksum the ZIP needs, so that a finished image is read once and not twice.
export async function hashNightlyBlob(blob,signal,{onProgress,readInSlices=false,withCrc=false}={}){
 const h=new Sha256(),crc=withCrc?new Crc32():null,total=blob.size;let processed=0;
 const take=bytes=>{h.update(bytes);crc?.update(bytes);processed+=bytes.length;onProgress?.({phase:'target-hash',processed,total});};
 // Some Android document providers cut a long stream short or stop it; bounded slices do not. Whatever the stream
 // did not deliver is read in slices from the last hashed byte.
 if(!readInSlices&&typeof blob.stream==="function"){
  const reader=blob.stream().getReader();
  try{while(true){await pauseForMessages();signal?.throwIfAborted();const {done,value}=await reader.read();if(done)break;if(value.length>total-processed)throw Error('BIN을 읽는 중 크기가 달라졌습니다.');take(value);}}
  catch(error){signal?.throwIfAborted();if(!['NotReadableError','NotFoundError','InvalidStateError','SecurityError'].includes(error?.name))throw error;}
  finally{await reader.cancel().catch(()=>{});reader.releaseLock();}
 }
 while(processed<total){
  signal?.throwIfAborted();
  const end=Math.min(processed+HASH_SLICE_BYTES,total),bytes=new Uint8Array(await blob.slice(processed,end).arrayBuffer());
  take(bytes);
  // A file that has no more bytes than this gets the hash of what it has, which matches no build.
  if(bytes.length!==end-processed)break;
 }
 signal?.throwIfAborted();if(crc&&processed===total)noteBlobCrc32(blob,crc.value());return h.hex();
}
export async function inspectLinkedNightlyBase(blob,{signal,expectSha256=null,verifyBuiltBase}={}){
 if(!(blob instanceof Blob)||blob.size!==LINKED_NIGHTLY_SIZE)throw Error('지원하는 F 연동 Nightly BIN 크기가 아닙니다.');
 // The caller may provide same-worker proof tied to an exact just-built
 // Blob. Uploaded/reopened bases still always pass through the full hash.
 const sha256=typeof verifyBuiltBase==='function'&&expectSha256!==null&&Object.hasOwn(LINKED_NIGHTLY_TARGETS,expectSha256)
  &&verifyBuiltBase(blob,expectSha256)===true ? expectSha256 : await hashPickedNightly(blob,signal);
 if(!Object.hasOwn(LINKED_NIGHTLY_TARGETS,sha256)||(expectSha256!==null&&expectSha256!==sha256))
  throw Object.assign(Error('검증된 미편집 Nightly BIN이 아닙니다. 이전판·단독판·편집본을 기준 BIN으로 사용할 수 없습니다.'),
   expectSha256===null?{code:'NIGHTLY_BASE_UNKNOWN',sha256}:{});
 const {locateIsoFiles}=await import('./editor-core.mjs?v=20261113-alicecopies1&h=7c93f4f5');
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
