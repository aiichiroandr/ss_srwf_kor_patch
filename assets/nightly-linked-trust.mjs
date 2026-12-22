import {LINKED_SRW4_HASH,PREVIOUS_LINKED_SRW4_TARGETS} from './nightly-srw4-profile.mjs?v=20261113-alicecopies1&h=49eff9f8';
import {locateIsoFiles} from './editor-core.mjs?v=20261113-alicecopies1&h=5ccfa046';
import {Sha256} from './sha256.mjs?v=20261113-alicecopies1&h=6557974a';
export const LINKED_NIGHTLY_SIZE=644650272;

// Each supported linked base is identified by its full BIN hash.
export const LINKED_NIGHTLY_TARGETS=Object.freeze({
 [LINKED_SRW4_HASH]:'SRWFIN-KOR-v0.4-nightly-20261222-r6-lsong-hitfix-srw4',
 ...PREVIOUS_LINKED_SRW4_TARGETS,
 '77b1ca260481a4516a1dc63a3ef3723b901d2fa93f3fceafae106e3a44b1a991':'SRWFIN-KOR-v0.4-nightly-20261129',
 '2531c8a199854b84b6974dd91ad13c2be8b095550634d7d309a8d84c2f3f9d61':'SRWFIN-KOR-v0.4-nightly-20261130',
 'fec7d8ffa8cf4e419571616c64c201bb201085f4419d64feda02d80ba9acc544':'SRWFIN-KOR-v0.4-nightly-20261130-r2',
 '528b12f5e1794890e97ae95812068cd223d4b423fe1deb323bb01b5901a92658':'SRWFIN-KOR-v0.4-nightly-20261207-r3',
 'f418774bd4f15122e0ba331f4a891813bfe051960e572c641a9779084852a70e':'SRWFIN-KOR-v0.4-nightly-20261207-r4',
 '73530fe8ff596e6ec6e8ef9b3241f080f57008996cd7ecff2a29fb21d43a92d1':'SRWFIN-KOR-v0.4-nightly-20261207-r4-integrated',
 'a2dd0d9269d33dd25f5ba2312bda48e337c71002c30d60a0157b73026e00815b':'SRWFIN-KOR-v0.4-nightly-20261207-r4-super3',
 'e5880ae588e663361ca170ef29d8be0a8ea92ce96f095a56bf181dbbe538191b':'SRWFIN-KOR-v0.4-nightly-20261208-r4-skip-hp',
 '7a0b5147e2909d60a95f3cd1baa00205fcd6d3ae5cc6ba767d87ce66e879832a':'SRWFIN-KOR-v0.4-nightly-20261208-r4-phase-hud',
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
});
// Keep exact previously supported linked bases available for reopening.
export const SHARED_NIGHTLY_REOPEN_HASHES=Object.freeze([
 '2531c8a199854b84b6974dd91ad13c2be8b095550634d7d309a8d84c2f3f9d61',
 'fec7d8ffa8cf4e419571616c64c201bb201085f4419d64feda02d80ba9acc544',
 '528b12f5e1794890e97ae95812068cd223d4b423fe1deb323bb01b5901a92658',
 'f418774bd4f15122e0ba331f4a891813bfe051960e572c641a9779084852a70e',
 '73530fe8ff596e6ec6e8ef9b3241f080f57008996cd7ecff2a29fb21d43a92d1',
 'a2dd0d9269d33dd25f5ba2312bda48e337c71002c30d60a0157b73026e00815b',
 'e5880ae588e663361ca170ef29d8be0a8ea92ce96f095a56bf181dbbe538191b',
 '7a0b5147e2909d60a95f3cd1baa00205fcd6d3ae5cc6ba767d87ce66e879832a',
 '93b75d2eefb9eb8befe1a0d3ffc0100548b2e3e31eae32ecc650027468eeda89',
 '241b10df510cdba922abd262a72ff0299a159de8b70a210cb5b52b4084e58e35',
 'fdd7accff5ded18e2682d2bd660bc839ea6499555d198016a0de188016981fbc',
 '3d1497ce8525e60fc472435b6fefadb36652ae62f618113b23edddf70b6459d5',
 '2f137766bd7d6c75d72bd82887e6a7250876c9e8e602d7296e1b3be110f253a1',
 '04b88f833e91f91de4c4e2efd6fc8c45f251329f80ca545a96ab70113eff785c',
 '630a3ee233f3590cedf5dd06e7d97c266e537e59df17bb236c8d37da102d4fba',
 '82dbed5f2244ffac6eb709bcf9b64512968a2be93b49f0a81383b1c10dbacbdf',
 'a1451827423b8f55a458a9e6f93bc1ff67ede25b0c6fe3f60e03adda43a636ac',
 'dbc384f1215a63b679fb55f4a9b5f4c08b04d2db6dcf2864ca70ee9eca6d533a',
 '69d7e4df98d227f078637f911c26d8425408a0a459b53fb92ecf455beff16d25',
 '68ad7df3c75c3d4deafa0ca3d4003db2801563f1aaa1bb18150c95d548dffb82',
 'ff6fe71275d4f9f409250d9a8ddf133dac380738627c83b7fd4263d20e2af4e2',
 '15ff1502a421068d57e3eda22070d8527c972811ee3b5963239b71f3766d8007',
 '96d839d27af1fda6ab231ede49eb0afe2d83b5590ef3f9846aeec6208e0c3f03',
 ...Object.keys(PREVIOUS_LINKED_SRW4_TARGETS),
 LINKED_SRW4_HASH,
]);
export async function chooseNightlyEditorFiles(files,{signal,hash=hashNightlyBlob,currentSha}={}){
 if(files.length===1)return {file:files[0],tracks:null};
 if(files.length>3)throw Error('열고 싶은 편집 BIN과 같은 빌드의 미편집 BIN만 골라 주세요.');
 const bases=[],custom=[];
 for(const file of files){
  const sha=await hash(file,signal);
  if(SHARED_NIGHTLY_REOPEN_HASHES.includes(sha)){
   if(!bases.some(base=>base.sha===sha))bases.push({file,sha});
  }else custom.push(file);
 }
 if(!custom.length&&bases.length){
  return {file:(bases.find(base=>base.sha===LINKED_SRW4_HASH)??bases.find(base=>base.sha===currentSha)??bases[0]).file,tracks:null};
 }
 if(custom.length===1&&bases.length){
  // The immutable content check in the worker resolves both candidates.
  const first=bases.find(({sha})=>custom[0].name.startsWith(LINKED_NIGHTLY_TARGETS[sha]+'-custom-'))
    ?? bases.find(({sha})=>sha===LINKED_SRW4_HASH) ?? bases.find(({sha})=>sha===currentSha) ?? bases[0];
  return {file:custom[0],tracks:null,nightlyBaseBlob:first.file,
    ...(bases.length===2?{nightlyAlternateBaseBlob:bases.find(b=>b!==first).file}:{})};
 }
 throw Error('편집할 BIN을 고르지 못했습니다. 편집 BIN 하나와 같은 날짜·차수의 미편집 BIN을 함께 선택해 주세요.');
}
export async function hashNightlyBlob(blob,signal){
 const reader=blob.stream().getReader(),h=new Sha256();
 try{while(true){signal?.throwIfAborted();const {done,value}=await reader.read();if(done)break;h.update(value);}return h.hex();}
 finally{await reader.cancel().catch(()=>{});reader.releaseLock();}
}
export async function inspectLinkedNightlyBase(blob,{signal,expectSha256=null,verifyBuiltBase}={}){
 if(!(blob instanceof Blob)||blob.size!==LINKED_NIGHTLY_SIZE)throw Error('지원하는 F 연동 Nightly BIN 크기가 아닙니다.');
 // The caller may provide same-worker proof tied to an exact just-built
 // Blob. Uploaded/reopened bases still always pass through the full hash.
 const sha256=typeof verifyBuiltBase==='function'&&expectSha256!==null&&Object.hasOwn(LINKED_NIGHTLY_TARGETS,expectSha256)
  &&verifyBuiltBase(blob,expectSha256)===true ? expectSha256 : await hashNightlyBlob(blob,signal);
 if(!Object.hasOwn(LINKED_NIGHTLY_TARGETS,sha256)||(expectSha256!==null&&expectSha256!==sha256))
  throw Object.assign(Error('검증된 미편집 Nightly BIN이 아닙니다. 이전판·단독판·편집본을 기준 BIN으로 사용할 수 없습니다.'),
   expectSha256===null?{code:'NIGHTLY_BASE_UNKNOWN',sha256}:{});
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
