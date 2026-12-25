// The current v0.4 discs, opened with the same editor core as v0.3.
//
// The core refuses every image that is not listed in the trust it was given.
// This one lists only the current v0.4 builds; the v0.3 trust stays untouched
// and never learns about them. A personal image is accepted when everything
// outside the editable ranges still matches the generated profile of its base.
import {PRODUCTION_TRUST,createEditorInspector} from './editor-core.mjs?v=20261113-alicecopies1&h=cc2c1f32';
import {UNHASHED_IMAGE} from './editor-provenance.mjs?v=20261113-alicecopies1&h=917f4d29';
import {NIGHTLY} from './nightly-build.mjs?v=20261113-alicecopies1&h=b1507baa';
import {LINKED_SRW4_HASH} from './nightly-srw4-profile.mjs?v=20261113-alicecopies1&h=1f4ff5b8';
import {SOLO} from './nightly-solo-build.mjs?v=20261113-alicecopies1&h=9a7b48bd';

const gameId='srwf-final';
export const NIGHTLY_EDITOR_TARGETS=Object.freeze({
 [SOLO.target.sha256]:Object.freeze({gameId,size:SOLO.target.size,releaseId:NIGHTLY.id,nightly:'solo'}),
 [NIGHTLY.target.sha256]:Object.freeze({gameId,size:NIGHTLY.target.size,releaseId:NIGHTLY.id,nightly:'linked',file:'linked.bin'}),
 [LINKED_SRW4_HASH]:Object.freeze({gameId,size:NIGHTLY.target.size,releaseId:NIGHTLY.id,nightly:'linked',file:'linked4.bin'}),
});
export function nightlyEditorTrust(profiles=[]){
 return {targets:NIGHTLY_EDITOR_TARGETS,profiles,latestGroups:{[gameId]:NIGHTLY.id},
  lockLayouts:PRODUCTION_TRUST.lockLayouts,scenarioEditing:true};
}
// The current build whose disc has this size, or null. The two linked builds
// share one size; a known hash tells them apart.
export function nightlyEditorTargetFor(blob,sha256=null){
 if(sha256&&Object.hasOwn(NIGHTLY_EDITOR_TARGETS,sha256)&&NIGHTLY_EDITOR_TARGETS[sha256].size===blob?.size)return sha256;
 return Object.keys(NIGHTLY_EDITOR_TARGETS).find(sha256=>NIGHTLY_EDITOR_TARGETS[sha256].size===blob?.size)??null;
}
const OTHER_BUILD=new Set(['EDITOR_ALICE_INVALID','EDITOR_SCENARIO_INVALID','EDITOR_MAP_INVALID','EDITOR_STAT_TABLES_INVALID','EDITOR_SRW4_START_INVALID',
 'EDITOR_WEAPON_CLONE_INVALID','EDITOR_WEAPON_NAME_INVALID','EDITOR_STORAGE_INVALID','EDITOR_TSR_STRUCTURE_UNSUPPORTED','EDITOR_MEDIA_NOT_FOUND']);
let loaded=null;
async function profilesFor(sha256){
 // A clean build needs no profile, so opening it never downloads them.
 if(Object.hasOwn(NIGHTLY_EDITOR_TARGETS,sha256))return [];
 loaded??=import('./nightly-editor-profiles.mjs?v=20261113-alicecopies1&h=8b1bdd2b').then(module=>module.NIGHTLY_EDITOR_PROFILES);
 return loaded;
}
// `sha256` is the hash the caller has just computed over this exact Blob. Without one, `file` is `{blob,sha256:null}` and
// gets it from the reading that proves the image.
export async function inspectNightlyEditorImage(blob,{sha256,signal,onProgress,readInSlices,file=null}={}){
 if(!nightlyEditorTargetFor(blob))throw Object.assign(Error('지원하는 최신 v0.4 BIN 크기가 아닙니다.'),{code:'EDITOR_REVISION_OUTDATED'});
 sha256??=UNHASHED_IMAGE;
 const trust=nightlyEditorTrust(await profilesFor(sha256));
 const descriptor={gameId,imageKind:'local',targetSize:blob.size,targetSha256:sha256,verifiedPatchTargetSha256:sha256};
 try{return await createEditorInspector(trust).inspectPatchedImage(blob,descriptor,{signal,onProgress,readInSlices,pickedFile:sha256===UNHASHED_IMAGE?file:null});}
 catch(error){
  // Older linked builds have the same size and other tables. That they cannot
  // be read here only means that this is not an image of the current build.
  if(Object.hasOwn(NIGHTLY_EDITOR_TARGETS,sha256)||blob.size!==NIGHTLY.target.size||!OTHER_BUILD.has(error?.code))throw error;
  throw Object.assign(Error('이 BIN은 최신 v0.4 연동판을 편집한 파일로 확인되지 않습니다.',{cause:error}),{code:'EDITOR_CUSTOM_PROVENANCE'});
 }
}
