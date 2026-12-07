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
  const reopened=await openNightlyEditor(clean.outputBlob,requested.outputBlob);
  assert.equal(reopened.rows.find(r=>r.kind==='unit'&&r.id===1).values.hp,2999);
  assert.equal(reopened.rows.filter(r=>r.kind==='unit'&&r.id>=430&&r.id<=436).length,7);
  assert.equal((await reopened.save([])).targetSha256,requested.sha256);
 });
}
