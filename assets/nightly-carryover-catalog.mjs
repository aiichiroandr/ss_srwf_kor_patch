import {LINKED_SRW4_HASH,PARRY_SRW4_HASH,SETTINGS_SRW4_HASH,PARRYSOUND_SRW4_HASH,QUICKSTART_SRW4_HASH,HITFIX_SRW4_HASH,BADGEFIX_SRW4_HASH,LSONGFIX_SRW4_HASH,BATTLEFIX_SRW4_HASH,MOVIES_SRW4_HASH,CALVARY_SRW4_HASH,PREVIOUS_LINKED_SRW4_TARGETS,nightlySrw4HasColorSlots,nightlySrw4HasUnitColors} from './nightly-srw4-profile.mjs?v=20261113-alicecopies1&h=798deb2b';
import {NIGHTLY_SRW4_COLOR_RAW_SHA256} from './nightly-srw4-color.mjs?v=20261113-alicecopies1&h=33335977';
import {Sha256,sha256Hex} from './sha256.mjs?v=20261113-alicecopies1&h=0962fecf';
import {locateIsoFiles,readCdUserExtent,decompressTsr,decodeFramedLz,splitRootSegments,buildEditorRows}
  from './editor-core.mjs?v=20261113-alicecopies1&h=7c93f4f5';
import {readAlicePilot} from './editor-alice.mjs?v=20261113-alicecopies1&h=5e09df47';
import {expandFinalInlineAuxiliary} from './editor-final-inline-aux.mjs?v=20261113-alicecopies1&h=274c3cde';
import {readWeaponNames} from './editor-weapon-names.mjs?v=20261113-alicecopies1&h=7d1d11ba';
import {readWeaponCloneManifest} from './editor-weapon-clone.mjs?v=20261113-alicecopies1&h=59839e3a';
import {expandCompactUnitStorage} from './editor-unit-compact.mjs?v=20261113-alicecopies1&h=7bb3ffb4';
// Dedicated receiving catalog. It never registers an editor base,
// returns a session, opens changed/derived Nightly media, or writes any disc.
const mediaStartF='d393875ea331258837ca338ef02a0ce43a830f7ee1a5a2b578270d278f9fd86d';
const quickstartF='190b764bfc963ff7c628c41abde76dd778bb70c61e733b45ae239033c8b86524';
const parrysoundF='1f9fb6bf51eec2bbf65f6a9b138d7ca8bc4057d1d80fcb658fff327f95dcf0fa';
const settingsF='876304efaa1bb882f99ac31c3abb5e289fa6a5bcea0c7ec121f310bb252f8d9e';
const parryF='2b93ba27b16cbbb23c8ee9bbe9aaea6a94170f35bd7945bade08b4f3237af004';
const hitfixF='96d839d27af1fda6ab231ede49eb0afe2d83b5590ef3f9846aeec6208e0c3f03';
const badgefixF='15ff1502a421068d57e3eda22070d8527c972811ee3b5963239b71f3766d8007';
const lsongfixF='ff6fe71275d4f9f409250d9a8ddf133dac380738627c83b7fd4263d20e2af4e2';
const battlefixF='68ad7df3c75c3d4deafa0ca3d4003db2801563f1aaa1bb18150c95d548dffb82';
const moviesF='69d7e4df98d227f078637f911c26d8425408a0a459b53fb92ecf455beff16d25';
const calvaryF='dbc384f1215a63b679fb55f4a9b5f4c08b04d2db6dcf2864ca70ee9eca6d533a';
const colorByUnitF=new Set(['82dbed5f2244ffac6eb709bcf9b64512968a2be93b49f0a81383b1c10dbacbdf','a1451827423b8f55a458a9e6f93bc1ff67ede25b0c6fe3f60e03adda43a636ac']);
const NIGHTLY_HASHES=new Set([mediaStartF,quickstartF,parrysoundF,settingsF,parryF,hitfixF,badgefixF,lsongfixF,battlefixF,moviesF,calvaryF,...colorByUnitF,LINKED_SRW4_HASH,...Object.keys(PREVIOUS_LINKED_SRW4_TARGETS),'4df9ab12c1bded4d07ceae37a13fa45b8644e00bae75df9a56f277087061c39a','77b1ca260481a4516a1dc63a3ef3723b901d2fa93f3fceafae106e3a44b1a991','2531c8a199854b84b6974dd91ad13c2be8b095550634d7d309a8d84c2f3f9d61','fec7d8ffa8cf4e419571616c64c201bb201085f4419d64feda02d80ba9acc544','528b12f5e1794890e97ae95812068cd223d4b423fe1deb323bb01b5901a92658','f418774bd4f15122e0ba331f4a891813bfe051960e572c641a9779084852a70e','73530fe8ff596e6ec6e8ef9b3241f080f57008996cd7ecff2a29fb21d43a92d1','a2dd0d9269d33dd25f5ba2312bda48e337c71002c30d60a0157b73026e00815b','e5880ae588e663361ca170ef29d8be0a8ea92ce96f095a56bf181dbbe538191b','7a0b5147e2909d60a95f3cd1baa00205fcd6d3ae5cc6ba767d87ce66e879832a','93b75d2eefb9eb8befe1a0d3ffc0100548b2e3e31eae32ecc650027468eeda89','241b10df510cdba922abd262a72ff0299a159de8b70a210cb5b52b4084e58e35','fdd7accff5ded18e2682d2bd660bc839ea6499555d198016a0de188016981fbc','3d1497ce8525e60fc472435b6fefadb36652ae62f618113b23edddf70b6459d5','2f137766bd7d6c75d72bd82887e6a7250876c9e8e602d7296e1b3be110f253a1','04b88f833e91f91de4c4e2efd6fc8c45f251329f80ca545a96ab70113eff785c','630a3ee233f3590cedf5dd06e7d97c266e537e59df17bb236c8d37da102d4fba']);
const families=[
 [430,'s-gundam','S건담',1,0,'s-cruiser',430,498],
 [431,'s-g-cruiser','S건담G크루저',1,1,'s-cruiser',430,502],
 [432,'ex-s-gundam','Ex-S건담',1,0,'ex-s-cruiser',432,499],
 [433,'g-cruiser','G크루저',1,1,'ex-s-cruiser',432,503],
 [434,'sirbine','서바인',0,0,null,null,500],
 [435,'zwauss','즈와우스',0,0,null,null,501],
 [436,'blood-temple','블러드템플',0,0,null,null,62],
];
const digest=sha256Hex;
const assert=Object.assign((condition,message)=>{if(!condition)throw Error(message??"Nightly 승계용 기체 데이터를 확인하지 못했습니다.");},{
 equal:(a,b,message)=>{if(a!==b)throw Error(message??"Nightly 승계 데이터가 다릅니다.");},
 deepEqual:(a,b)=>{if(a.length!==b.length||a.some((v,i)=>v!==b[i]))throw Error("Nightly ALICE 연결이 다릅니다.");}
});
async function shaBlob(blob,signal){
 const h=new Sha256();
 for(let p=0;p<blob.size;p+=1048576){
  signal?.throwIfAborted();
  h.update(new Uint8Array(await blob.slice(p,p+1048576).arrayBuffer()));
 }
 signal?.throwIfAborted();
 return h.hex();
}
export async function readNightlyCarryoverCatalog(blob,{signal,expectSha256,verifyBuiltBase}={}) {
 const gameId='srwf-final';
 signal?.throwIfAborted();
 assert.equal(blob.size,644650272,'Nightly size mismatch');
 // Only a same-worker proof on this exact Blob may avoid the full hash.
 const targetHash=NIGHTLY_HASHES.has(expectSha256)&&verifyBuiltBase?.(blob,expectSha256)===true
  ? expectSha256 : await shaBlob(blob,signal);
 let baseHash=targetHash;
 if(!NIGHTLY_HASHES.has(targetHash)){
  // Any other build, and an edited image of any, proves which one it is.
  const {isReadFailure,proveNightlyBase}=await import('./nightly-migration.mjs?v=20261113-alicecopies1&h=df4a28fa');
  baseHash=await proveNightlyBase(blob,{signal}).then(({profile})=>profile.sha256,reason=>{
   signal?.throwIfAborted();
   if(isReadFailure(reason))throw reason;
   throw Error('공개된 v0.4 F 연동 빌드에서 수치만 바꾼 BIN으로 확인되지 않습니다.',{cause:reason});
  });
 }
 const header=new TextDecoder('latin1').decode(await blob.slice(16,112).arrayBuffer());
 assert(header.startsWith('SEGA SEGASATURN')&&header.includes('T-20612G'),'Unexpected Final header');
 const files=await locateIsoFiles(blob,signal,['TSR.BIN','FACE.BIN','KOM.PAC']);
 const read=n=>readCdUserExtent(blob,files[n].extentLba,files[n].byteLength,{signal});
 const kom=decodeFramedLz(await read('kom.pac'),131072).output;
 // Reopening an older linked disc must check the color sheet of that exact generation.
 const expectedKom = (baseHash===LINKED_SRW4_HASH||baseHash===QUICKSTART_SRW4_HASH||baseHash===PARRYSOUND_SRW4_HASH||baseHash===SETTINGS_SRW4_HASH||baseHash===PARRY_SRW4_HASH||baseHash===HITFIX_SRW4_HASH||baseHash===BADGEFIX_SRW4_HASH||baseHash===LSONGFIX_SRW4_HASH||baseHash===BATTLEFIX_SRW4_HASH||baseHash===MOVIES_SRW4_HASH||baseHash===CALVARY_SRW4_HASH) ? NIGHTLY_SRW4_COLOR_RAW_SHA256
  : (baseHash===mediaStartF||baseHash===quickstartF||baseHash===parrysoundF||baseHash===settingsF||baseHash===parryF||baseHash===hitfixF||baseHash===badgefixF||baseHash===lsongfixF||baseHash===battlefixF||baseHash===moviesF||baseHash===calvaryF) ? '5d3d3693ae63a513848db3ba2ae041681cca047efdc3eb1141e1424b11a67eec'
  : nightlySrw4HasUnitColors(baseHash) ? 'b2a495ad3c3c5232ba702bd4020aaa1bb5ce6af7a8258ff4a386fbd41a93d72f'
  : colorByUnitF.has(baseHash) ? '27e77d4e58f20d628b4e6defb489819b4c7875771ef8cbb1b610152a9bdf2be7'
  : nightlySrw4HasColorSlots(baseHash) ? 'bd12e00c33f74af30ba84538bc596bd9c3449c8a75580b5e8f2d8fcd2392b56a'
  : '326624e28afb16bec434b3381d5cae94c531b72c521d570615ae0b27a89b9abe';
 assert.equal(digest(kom),expectedKom);
 // This exact private ALICE carrier is compact (flag 4); public editor rejection
 // is deliberate. Check the newly reviewed immutable physical body and recover
 // the four documented table-pointer words into a read-only parse scratch copy.
 const e=expandFinalInlineAuxiliary(decompressTsr(await read('tsr')),gameId);
 const v=new DataView(e.buffer,e.byteOffset,e.length),t=e.length-16,n=v.getUint32(t+8),flags=v.getUint32(t+12);
 const face=await read('face');
 assert.equal(new TextDecoder('latin1').decode(e.slice(t,t+8)),'SRWALC04');
 assert.equal(n,458936);
 assert.equal(flags,7);
 assert.equal(v.getUint32(n+16),flags);
 assert.equal(e[n+22],4);
 assert.deepEqual(Array.from({length:4},(_,i)=>v.getUint16(n+24+i*2)),[430,431,432,433]);
 assert(face.length>0);
 const a=e.slice(0,n),aView=new DataView(a.buffer);
 const cellTarget=p=>p+aView.getInt32(p);
 const pointers=[[cellTarget(48)+399*4,n],[cellTarget(52)+399*4,n+4],[8,n+8],[cellTarget(112)+399*4,n+12]];
 for(const [p,q] of pointers){
  const target=p+v.getInt32(q);assert(p>=0&&p+4<=a.length&&target>=144&&target<a.length);
  aView.setInt32(p,v.getInt32(q));
 }
 const expanded=expandFinalInlineAuxiliary(a,gameId);
 const names=readWeaponNames(expanded,gameId), clones=readWeaponCloneManifest(names.decoded,gameId,{staging:true});
 const decoded=clones.decoded;
 const c=buildEditorRows(splitRootSegments(decoded),decoded,gameId,null,[]);
 for(const [id,preset,name,kind,form,group,root,icon] of families){
  const row=c.units.find(x=>x.recordIndex===id);
  assert(row&&row.name.normalize('NFKC').replace(/\s+/gu,'')===name&&row.saveUnitKind===kind&&row.saveUnitForm===form&&row.mapIcon===icon, JSON.stringify({id,row:row&&{name:row.name,kind:row.saveUnitKind,form:row.saveUnitForm,icon:row.mapIcon}}));
  row.srw4Native=true;
  row.construction={preset};
  if(group){row.constructionGroup=group;row.constructionGroupRoot=root;}
 }
 return {gameId,targetHash,srw4Installed:{aliceEnabled:true},units:c.units,pilots:c.pilots,weapons:c.weapons,partNames:c.partNames};
}
