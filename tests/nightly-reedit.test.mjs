import test from 'node:test';
import assert from 'node:assert/strict';
import {isNightlyFieldEditAllowed as allowed} from '../assets/nightly-migration.mjs';

test('Nightly numeric edits respect both storage width and on-screen width',()=>{
 assert.equal(allowed('unit','hp',65535,3000),true);
 assert.equal(allowed('unit','hp',65536,3000),false);
 assert.equal(allowed('unit','hp',-1,3000),false);
 assert.equal(allowed('unit','en',1000,80),false);
 assert.equal(allowed('pilot','atk',256,100),false);
 assert.equal(allowed('weapon','attack',10000,1100),false);
 assert.equal(allowed('weapon','hit',-100,0),false);
 assert.equal(allowed('weapon','ammo',0,4),false);
 assert.equal(allowed('weapon','postMove',0,true),false);
 assert.equal(allowed('weapon','postMove',false,true),true);
 assert.equal(allowed('unit','ability1',0,0),false);
});

import {LINKED_NIGHTLY_TARGETS,chooseNightlyEditorFiles} from '../assets/nightly-linked-trust.mjs';
import {LINKED_SRW4_HASH} from '../assets/nightly-srw4-profile.mjs';
import {SOLO} from '../assets/nightly-solo-build.mjs';
test('the edited BIN of a folder is opened, unedited copies are set aside',async()=>{
 const [oldSha,newSha]=Object.keys(LINKED_NIGHTLY_TARGETS).filter(sha=>sha!==LINKED_SRW4_HASH).slice(-2);
 const old={sha:oldSha},latest={sha:newSha},fourth={sha:LINKED_SRW4_HASH},edit={},other={};
 const hash=async file=>file.sha??'unknown',open=async(...files)=>(await chooseNightlyEditorFiles(files,{hash,prefer:[newSha]})).file;
 assert.equal(await open(edit),edit);
 assert.equal(await open(old,edit),edit);
 assert.equal(await open(latest,edit,old),edit);
 assert.equal(await open({sha:SOLO.target.sha256},edit),edit);
 // Without an edited one the newest is opened.
 assert.equal(await open(old,latest),latest);
 assert.equal(await open(latest,fourth),fourth);
 assert.equal(await open({sha:oldSha},{sha:oldSha}).then(file=>file.sha),oldSha);
 await assert.rejects(open(edit,old,other));
 await assert.rejects(open(old,latest,fourth,edit));
});

test('Nightly image preview rejects a nonexistent or forged editor session',async()=>{
 const {previewNightlyMainRecord}=await import('../assets/nightly-main-editor.mjs');
 assert.throws(()=>previewNightlyMainRecord({},'unit',1),{code:'EDITOR_SESSION_MISSING'});
 assert.throws(()=>previewNightlyMainRecord({sessionToken:'verified-nightly-preview'},'pilot',2),{code:'EDITOR_SESSION_MISSING'});
});

test('unreadable media is not classified as an unrecognized Nightly base',async()=>{
 const {writeNightlyPreset}=await import('../assets/nightly-migration.mjs');
 const {NIGHTLY}=await import('../assets/nightly-build.mjs');
 class UnreadableDisc extends Blob {
  get size(){return NIGHTLY.target.size;}
  stream(){throw new DOMException('unavailable','NotReadableError');}
 }
 await assert.rejects(writeNightlyPreset(new UnreadableDisc(),{}),{name:'NotReadableError'});
});

test('a file that is no Final disc is refused without trusting receipts',async()=>{
 const {inspectNightlyMainEditor}=await import('../assets/nightly-main-editor.mjs');
 const {NIGHTLY}=await import('../assets/nightly-build.mjs');
 const {SOLO}=await import('../assets/nightly-solo-build.mjs');
 for(const {target} of [NIGHTLY,SOLO]){
  class MalformedDisc extends Blob{
   get size(){return target.size;}
   stream(){return new Blob(['not a trusted disc']).stream();}
  }
  const blob=new MalformedDisc();
  const descriptor={gameId:'srwf-final',imageKind:'local',targetSize:blob.size,targetSha256:target.sha256,
   verifiedPatchTargetSha256:target.sha256,customOutputReceipts:[{sha256:target.sha256,size:blob.size}]};
  await assert.rejects(inspectNightlyMainEditor(blob,descriptor),{code:'EDITOR_GAME_MISMATCH'});
  const controller=new AbortController();
  controller.abort();
  await assert.rejects(inspectNightlyMainEditor(blob,descriptor,{signal:controller.signal}),{name:'AbortError'});
 }
});
