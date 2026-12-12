import assert from 'node:assert/strict';
import {existsSync,openAsBlob} from 'node:fs';
import {join} from 'node:path';
import test from 'node:test';
import {attachNightlyMainSrw4,exportNightlyMainEditor,inspectNightlyMainEditor} from '../assets/nightly-main-editor.mjs';
import {openNightlyEditor} from '../assets/nightly-reedit.mjs';
import {SOLO_SRW4_HASH,LINKED_SRW4_HASH} from '../assets/nightly-srw4-profile.mjs';
import {SOLO} from '../assets/nightly-solo-build.mjs';
import {NIGHTLY} from '../assets/nightly-build.mjs';

const dir=process.env.SRWF_GOLDEN_NIGHTLY_DIR;
const cartridge=process.env.SRWF_GOLDEN_SRW4_ROM;
test('Nightly carryover rejects custom media without a clean base or with a forged one',async()=>{
 const {readNightlyCarryoverCatalog}=await import('../assets/nightly-carryover-catalog.mjs');
 class InvalidDisc extends Blob{
  get size(){return NIGHTLY.target.size;}
  stream(){return new Blob(['invalid base']).stream();}
  slice(){return new Blob(['invalid output']);}
 }
 const output=new InvalidDisc(),baseBlob=new InvalidDisc();
 await assert.rejects(readNightlyCarryoverCatalog(output),/미편집 F 연동 BIN/);
 await assert.rejects(readNightlyCarryoverCatalog(output,{baseBlob,expectSha256:LINKED_SRW4_HASH}),/검증된 미편집 Nightly BIN/);
});

for(const [lane,release,expected] of [['solo',SOLO,SOLO_SRW4_HASH],['linked',NIGHTLY,LINKED_SRW4_HASH]]){
 const image=dir&&join(dir,lane+'.bin');
 test(`golden Nightly ${lane}: Rev 1 import, exact save and numeric reopen`,{
  timeout:180000,skip:!image||!cartridge||!existsSync(image)||!existsSync(cartridge),
 },async()=>{
  const base=await openAsBlob(image);
  const {session,view}=await inspectNightlyMainEditor(base,{gameId:'srwf-final',targetSize:base.size,
    targetSha256:release.target.sha256,imageKind:'local'});
  assert.equal(view.srw4Installed,null);
  const before={sessionToken:session.sessionToken,nightlyEdits:[]};
  const connected=await attachNightlyMainSrw4(session,await openAsBlob(cartridge));
  assert.equal(connected.importReady,true);
  const clean=await exportNightlyMainEditor(session,before);
  assert.equal(clean.sha256,expected);
  assert.equal(clean.size,release.target.size);
  assert.match(clean.cueText,/TRACK 04 MODE1\/2352/);
  const requested=await exportNightlyMainEditor(session,{...before,nightlyEdits:[{kind:'unit',id:1,field:'hp',value:2999}]});
  assert.equal(clean.linkedBaseBlob,lane==='linked'?clean.outputBlob:undefined);
  assert.equal(requested.linkedBaseBlob,lane==='linked'?clean.outputBlob:undefined);
  const stream=clean.outputBlob.stream.bind(clean.outputBlob);
  let baseReads=0;
  clean.outputBlob.stream=()=>{baseReads++;return stream();};
  const reopened=await openNightlyEditor(clean.outputBlob,requested.outputBlob);
  assert.equal(baseReads,1,'replay must hash this base exactly once');
  assert.equal(reopened.rows.find(r=>r.kind==='unit'&&r.id===1).values.hp,2999);
  assert.equal(reopened.rows.filter(r=>r.kind==='unit'&&r.id>=430&&r.id<=436).length,7);
  assert.equal((await reopened.save([])).targetSha256,requested.sha256);
  assert.equal(baseReads,1,'same worker reuses only its own verified base');
  const single=await inspectNightlyMainEditor(requested.outputBlob,{gameId:'srwf-final',imageKind:'local',
   targetSize:requested.size,targetSha256:release.target.sha256});
  assert.equal(single.view.baseTargetSha256,expected);
  assert.equal(single.view.targetHash,requested.sha256);
  assert.equal(single.view.units.find(row=>row.recordIndex===1).hp,2999);
  assert.equal(single.view.srw4Installed.aliceEnabled,lane==='linked');
  if(lane==='linked'){
   const more=await exportNightlyMainEditor(single.session,{sessionToken:single.session.sessionToken,
    nightlyEdits:[{kind:'unit',id:1,field:'en',value:81}]});
   assert.ok(more.receipt.nightlyReferences.length>0);
   const descriptor={gameId:'srwf-final',imageKind:'local',targetSize:more.size,targetSha256:release.target.sha256};
   const inspect=receipt=>inspectNightlyMainEditor(more.outputBlob,{...descriptor,customOutputReceipts:[receipt]});
   const restored=await inspect(JSON.parse(JSON.stringify(more.receipt)));
   assert.equal(restored.view.baseTargetSha256,expected);
   assert.equal(restored.view.targetHash,more.sha256);
   const unit=restored.view.units.find(row=>row.recordIndex===1);
   assert.deepEqual([unit.hp,unit.en],[2999,81]);
   await assert.rejects(inspect({...more.receipt,sha256:requested.sha256}),{code:'NIGHTLY_RECONSTRUCTION_MISMATCH'});
  }
 });
}
