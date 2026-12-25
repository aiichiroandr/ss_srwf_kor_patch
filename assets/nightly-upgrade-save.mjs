// v0.3 Final -> v0.4 Final standalone only. Both ROMs were already
// authenticated by the editor, including the actual output Blob from EXPORT.
import {locateIsoFiles,readCdUserExtent,decompressTsr,splitRootSegments,buildEditorRows} from './editor-core.mjs?v=20261113-alicecopies1&h=ec4667f1';
import {expandFinalInlineAuxiliary} from './editor-final-inline-aux.mjs?v=20261113-alicecopies1&h=274c3cde';
import {readWeaponNames} from './editor-weapon-names.mjs?v=20261113-alicecopies1&h=7d1d11ba';
import {readWeaponCloneManifest} from './editor-weapon-clone.mjs?v=20261113-alicecopies1&h=8e0907eb';
import {openSave} from './save-core.mjs?v=20261113-alicecopies1&h=ff0fa108';
import {checkSaveCompatibility} from './save-compatibility.mjs?v=20261113-alicecopies1&h=4de2016a';
import {SOLO} from './nightly-solo-build.mjs?v=20261113-alicecopies1&h=9a7b48bd';

const gameId='srwf-final';
export function upgradeSaveName(input){
 const name=String(input).replace(/[\/\\:\u0000-\u001f\u007f]/gu,'_').trim();
 const match=name.match(/^(.*?)(\.(?:bkr|bcr|sav|srm|brm|ram|bin|dat)(?:\.gz)?|\.gz)$/iu);
 const stem=(match?.[1]??name).replace(/[. ]+$/u,'').slice(0,50)||'SRWFIN';
 return stem+'-v0.4'+(match?.[2]??'.bkr');
}
export async function checkUpgradeSaveCatalog(file,source,target){
 if(!(file instanceof Blob)||!file.size||file.size>8*1024*1024)throw Error('8MB 이하의 백업 RAM 세이브 파일을 골라 주세요.');
 const input=new Uint8Array(await file.arrayBuffer());
 const card=await openSave(input,source);
 const final=card.list().filter(record=>record.gameId===gameId);
 const ordinary=final.filter(record=>record.editable);
 if(final.some(record=>!record.editable&&record.size===0x1600))throw Error('손상된 완결편 일반 저장이 있어 사본을 만들지 않았습니다. 다른 파일을 골라 주세요.');
 if(!ordinary.length)throw Error('이 파일에는 확인할 수 있는 F 완결편 일반 저장이 없습니다. 게임 내 인터미션에서 저장한 파일을 골라 주세요.');
 const result=checkSaveCompatibility(ordinary,source,target);
 if(!result.compatible)throw Error('이 세이브를 넣지 않았습니다. '+result.issues[0].message);
 // The Nightly numeric editor does not authorize glyph/name rewrites.
 if(result.names.some(name=>name.changed))throw Error('두 버전의 이름 문자표가 달라 안전한 이전을 확인하지 못했습니다. 세이브는 바꾸지 않았습니다.');
 const opaque=final.length-ordinary.length;
 return {
  name:upgradeSaveName(file.name),blob:new Blob([input]),
  note:'일반 저장 '+ordinary.length+'개 호환 확인 · 원본과 같은 세이브 사본을 ZIP에 담았습니다. 사본을 에뮬레이터의 저장 폴더에 넣고, 필요한 경우 새 게임 파일과 같은 이름으로 맞춰 주세요.'+
    (opaque?' 중단 저장은 변경하지 않았으며 호환을 보장하지 않습니다. 게임에서 일반 저장을 불러오세요.':''),
 };
}
// The public Nightly editor uses a deliberately reduced numeric view. Read
// full unit/pilot/weapon identities and saved upgrade-slot bindings from TSR.
export async function checkUpgradeSave(file,source,bin,{signal}={}){
 if(source?.gameId!==gameId||!/^srwf-final-20261005-v0-3-[abc]$/.test(source.baseReleaseId??'')||!(bin instanceof Blob)||bin.size!==SOLO.target.size)
  throw Error('v0.3과 v0.4 완결편 단독판에서만 세이브 사본을 확인할 수 있습니다.');
 const {tsr}=await locateIsoFiles(bin,signal,['TSR.BIN']);
 const packed=await readCdUserExtent(bin,tsr.extentLba,tsr.byteLength,{signal});
 const expanded=expandFinalInlineAuxiliary(decompressTsr(packed),gameId);
 const {decoded}=readWeaponCloneManifest(readWeaponNames(expanded,gameId).decoded,gameId,{staging:true});
 const target={...buildEditorRows(splitRootSegments(decoded),decoded,gameId),gameId};
 return checkUpgradeSaveCatalog(file,source,target);
}
