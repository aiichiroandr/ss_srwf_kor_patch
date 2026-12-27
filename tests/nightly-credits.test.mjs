// The optional originals stay outside the repository. With them, prove the
// physical image, its inverse, reopen after editing and rejection of bad data.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import test from 'node:test';
import {asset,discBlob,endingBlob,fEndingTrack,haveEnding,have,find,requestFor,sessionOf} from './helpers/nightly-golden.mjs';
const {F_CREDITS_LBA,F_CREDITS_BYTES,F_CREDITS_SECTORS,WITH_F_CREDITS_SIZE,F_CREDITS_HASH,F_CREDITS_FOURTH_HASH,MENU_ONLY_HASH,MENU_ONLY_FOURTH_HASH,isLinkedSize}=await asset('nightly-ending-layout.mjs');
const {splitEnding,attachEnding,collectFEnding,verifyEnding,withCreditsHash,endingFromTrack}=await asset('nightly-credits.mjs');
const {NIGHTLY}=await asset('nightly-build.mjs'),{LINKED_SRW4_HASH}=await asset('nightly-srw4-profile.mjs');
const {Crc32}=await asset('crc32.mjs');
const main=await asset('nightly-main-editor.mjs');
const {chooseNightlyEditorFiles}=await asset('nightly-linked-trust.mjs');
const invalid={code:'EDITOR_IMAGE_F_CREDITS_INVALID'};
const inspect=blob=>main.inspectNightlyMainEditor(blob,{gameId:'srwf-final',imageKind:'local',targetSize:blob.size,targetSha256:NIGHTLY.target.sha256});
async function checksums(blob){
 const sha=createHash('sha256'),crc=new Crc32();
 for await(const block of blob.stream()){sha.update(block);crc.update(block);}
 return {sha:sha.digest('hex'),crc:crc.value()};
}
test('the optional F ending starts at the last track boundary and occupies whole sectors',()=>{
 assert.equal(F_CREDITS_LBA*2352,NIGHTLY.target.size);
 assert.equal(F_CREDITS_BYTES,30342658);
 assert.equal(F_CREDITS_SECTORS,14816);
 assert.equal(WITH_F_CREDITS_SIZE,679497504);
 for(const n of [NIGHTLY.target.size,WITH_F_CREDITS_SIZE])assert.ok(isLinkedSize(n)&&!isLinkedSize(n-1));
 assert.equal(withCreditsHash(NIGHTLY.target.sha256),F_CREDITS_HASH);
 assert.equal(withCreditsHash(LINKED_SRW4_HASH),F_CREDITS_FOURTH_HASH);
 assert.equal(withCreditsHash('0'.repeat(64)),undefined);
});
test('menu-only discs remain recognized and the new release wins for the same configuration',async()=>{
 const pick=async(...files)=>(await chooseNightlyEditorFiles(files,{hash:async name=>name})).file;
 for(const [base,older,current] of [[NIGHTLY.target.sha256,MENU_ONLY_HASH,F_CREDITS_HASH],[LINKED_SRW4_HASH,MENU_ONLY_FOURTH_HASH,F_CREDITS_FOURTH_HASH]]){
  assert.notEqual(current,older);
  assert.equal(withCreditsHash(base,true),older);
  assert.equal(await pick(older,current),current);
  assert.equal(await pick(base,older),older);
  assert.equal(await pick(older,current,'edited'),'edited');
 }
});
test('missing, short or interrupted F reads cannot install an ending',async()=>{
 await assert.rejects(verifyEnding(null),invalid);
 await assert.rejects(verifyEnding(new Blob(['not a movie'])),invalid);
 await assert.rejects(splitEnding(new Blob()),invalid);
 const collector=collectFEnding();
 assert.equal(collector.end-collector.start,WITH_F_CREDITS_SIZE-NIGHTLY.target.size);
 assert.throws(()=>collector.take(collector.start+1,new Uint8Array(7)),invalid);
 collector.take(collector.start,new Uint8Array(1025));
 await assert.rejects(collector.finish(new Blob()),invalid);
 const cancelled=new AbortController();cancelled.abort();
 await assert.rejects(collectFEnding().finish(new Blob(),cancelled.signal),{name:'AbortError'});
});
test('adding credits requires a verified Track 1 including bytes outside the movie',{skip:!haveEnding},async()=>{
 const track=await fEndingTrack();
 const corrupt=new Blob([Uint8Array.of(0x73),track.slice(1)]);
 const bad={code:'EDITOR_F_ENDING_SOURCE_INVALID'};
 await assert.rejects(endingFromTrack(track.slice(1)),bad);
 await assert.rejects(endingFromTrack(corrupt),bad);
 const cancel=new AbortController();cancel.abort();
 await assert.rejects(endingFromTrack(track,{signal:cancel.signal}),{name:'AbortError'});
});
for(const [key,coreHash,hash,crc] of [
 ['linked',NIGHTLY.target.sha256,F_CREDITS_HASH,0xf8676895],
 ['linked4',LINKED_SRW4_HASH,F_CREDITS_FOURTH_HASH,0xdaf6899e],
])test(key+': F credits survive reopening, editing and a fresh file pick',{timeout:240000,skip:!have(key)||!haveEnding},async()=>{
 const core=await discBlob(key),ending=await endingBlob();
 const openedCore=await inspect(core),sourceRequest=requestFor(sessionOf(openedCore.view));
 const endingDonor=await fEndingTrack();
 const supplied=await main.exportNightlyMainEditor(openedCore.session,sourceRequest,{unhashed:true,endingDonor});
 assert.deepEqual(await checksums(supplied.outputBlob),{sha:hash,crc});
 const untouched=await main.exportNightlyMainEditor(openedCore.session,sourceRequest,{unhashed:true});
 assert.equal((await checksums(untouched.outputBlob)).sha,coreHash);
 const output=await attachEnding({outputBlob:core,sha256:coreHash},ending);
 const blob=output.outputBlob;
 assert.equal(output.sha256,hash);
 assert.equal(output.verifiedBinCrc32,crc);
 assert.deepEqual(await checksums(blob),{sha:hash,crc});
 // Rebuild the previous gallery-only release using whole, valid user
 // sectors. A partial install must fail even if every sector has good ECC.
 const restore=(image,lba)=>{
  const from=lba*2352,to=from+2352;
  return new Blob([image.slice(0,from),core.slice(from,to),image.slice(to)]);
 };
 let previous=blob;
 for(const lba of [2,286,385,2839,258099]){
  await assert.rejects(splitEnding(restore(blob,lba)),invalid);
  previous=restore(previous,lba);
 }
 const priorHash=withCreditsHash(coreHash,true);
 assert.equal((await checksums(previous)).sha,priorHash);
 const old=await inspect(previous);
 assert.equal(old.view.targetHash,priorHash);
 assert.ok(old.view.acceptedReleaseMatch&&old.view.menuOnlyCredits&&old.view.hasFCredits);
 const upgraded=await main.exportNightlyMainEditor(old.session,requestFor(sessionOf(old.view)),{unhashed:true});
 assert.deepEqual(await checksums(upgraded.outputBlob),{sha:hash,crc});
 const recovered=await splitEnding(blob);
 assert.equal(recovered.menuOnly,false);
 assert.equal((await checksums(recovered.core)).sha,coreHash);
 const {session,view}=await inspect(blob);
 assert.ok(view.hasFCredits&&view.linkedDisc&&view.acceptedReleaseMatch);
 assert.equal(view.menuOnlyCredits,false);
 await assert.rejects(main.exportNightlyMainEditor(session,requestFor(sessionOf(view)),{endingDonor}),{code:'EDITOR_F_ENDING_SOURCE_INVALID'});
 assert.equal(view.targetHash,hash);assert.equal(view.baseTargetSha256,coreHash);
 assert.equal(main.endingSource(session).blob,blob);
 const edit=sessionOf(view),hp=find(edit.units,2).hp+100;
 find(edit.units,2).hp=hp;
 const saved=await main.exportNightlyMainEditor(session,requestFor(edit),{unhashed:true});
 assert.equal(saved.size,WITH_F_CREDITS_SIZE);assert.equal(saved.receipt.size,saved.size);
 assert.equal(saved.receipt.sha256,saved.sha256);
 assert.equal((await checksums(saved.outputBlob)).crc,saved.verifiedBinCrc32);
 const reopened=await inspect(saved.outputBlob);
 assert.equal(reopened.view.targetHash,saved.sha256);
 const picked=await inspect(new Blob([saved.outputBlob]));
 assert.equal(find(picked.view.units,2).hp,hp);
 assert.ok(picked.view.hasFCredits&&!picked.view.acceptedReleaseMatch);
 for(const offset of [16*2352+96,20*2352+1142,392*2352+75,7258*2352+144,blob.size-1]){
  const value=new Uint8Array(await blob.slice(offset,offset+1).arrayBuffer())[0];
  const damaged=new Blob([blob.slice(0,offset),Uint8Array.of(value^1),blob.slice(offset+1)]);
  await assert.rejects(splitEnding(damaged),invalid);
 }
});
