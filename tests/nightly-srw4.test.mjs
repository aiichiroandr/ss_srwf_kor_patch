import assert from 'node:assert/strict';
import {existsSync,openAsBlob} from 'node:fs';
import {join} from 'node:path';
import test from 'node:test';
import {attachNightlyMainSrw4,exportNightlyMainEditor,inspectNightlyMainEditor,prepareNightlyMainSrw4} from '../assets/nightly-main-editor.mjs';
import {carryPreset,carryRequest,carrySession} from '../assets/editor-carry.mjs';
import {LINKED_SRW4_HASH} from '../assets/nightly-srw4-profile.mjs';
import {NIGHTLY} from '../assets/nightly-build.mjs';

const dir=process.env.SRWF_GOLDEN_NIGHTLY_DIR;
const cartridge=process.env.SRWF_GOLDEN_SRW4_ROM;
class InvalidDisc extends Blob{
 get size(){return NIGHTLY.target.size;}
 stream(){return new Blob(['invalid']).stream();}
 slice(){return new Blob(['invalid output']);}
}
test('Nightly carryover rejects an image that no published build claims',async()=>{
 const {readNightlyCarryoverCatalog}=await import('../assets/nightly-carryover-catalog.mjs');
 await assert.rejects(readNightlyCarryoverCatalog(new InvalidDisc()),/공개된 v0.4 F 연동 빌드/);
 await assert.rejects(readNightlyCarryoverCatalog(new InvalidDisc(),{expectSha256:LINKED_SRW4_HASH}),/공개된 v0.4 F 연동 빌드/);
});

test('a linked image that no reader knows is refused in Korean, a file that stops being readable as such',async()=>{
 const {readReceivingCatalog}=await import('../assets/save-srw4-carryover-worker.mjs'),refusals=[];
 class LostDisc extends InvalidDisc{slice(){return {arrayBuffer:async()=>{throw new DOMException('gone','NotReadableError');}};}}
 for(const disc of [new InvalidDisc(),new LostDisc()])await assert.rejects(readReceivingCatalog(disc),error=>{refusals.push(error.message);return /[가-힣]/.test(error.message)&&!/[a-z]{4}/.test(error.message);});
 assert.notEqual(refusals[0],refusals[1]);
});

// The standalone import is covered by nightly-old-builds.test.mjs.
const image=dir&&join(dir,'linked.bin');
test('golden Nightly linked: Rev 1 import, exact save and reopen with an edit',{
 timeout:180000,skip:!image||!cartridge||!existsSync(image)||!existsSync(cartridge),
},async()=>{
 const blob=await openAsBlob(image);
 const {session,view}=await inspectNightlyMainEditor(blob,{gameId:'srwf-final',targetSize:blob.size,
  targetSha256:NIGHTLY.target.sha256,imageKind:'local'});
 assert.equal(view.srw4Installed,null);
 const request=(edits={})=>{
  const source=carrySession(view),target=carrySession(view);
  Object.assign(source.units.find(row=>row.recordIndex===1),edits);
  return carryRequest(carryPreset(source,target),target).request;
 };
 await attachNightlyMainSrw4(session,await prepareNightlyMainSrw4(await openAsBlob(cartridge),{session}));
 const clean=await exportNightlyMainEditor(session,request());
 assert.equal(clean.sha256,LINKED_SRW4_HASH);
 assert.equal(clean.size,NIGHTLY.target.size);
 assert.match(clean.cueText,/TRACK 04 MODE1\/2352/);
 const edited=await exportNightlyMainEditor(session,request({hp:2999}));
 const reopened=await inspectNightlyMainEditor(edited.outputBlob,{gameId:'srwf-final',imageKind:'local',
  targetSize:edited.size,targetSha256:NIGHTLY.target.sha256});
 assert.equal(reopened.view.baseTargetSha256,LINKED_SRW4_HASH);
 assert.equal(reopened.view.targetHash,edited.sha256);
 assert.equal(reopened.view.units.find(row=>row.recordIndex===1).hp,2999);
 assert.equal(reopened.view.srw4Installed.aliceEnabled,true);
});
