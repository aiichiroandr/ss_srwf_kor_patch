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

import {chooseNightlyEditorFiles,SHARED_NIGHTLY_REOPEN_HASHES} from '../assets/nightly-linked-trust.mjs';
test('Nightly opener pairs by full hash, retaining the previous authentic base',async()=>{
 const [oldSha,newSha]=SHARED_NIGHTLY_REOPEN_HASHES;
 const old={name:'renamed.bin',sha:oldSha},latest={name:'SRWFIN-KOR-v0.4-nightly-20261130.bin',sha:newSha};
 const oldEdit={name:'SRWFIN-KOR-v0.4-nightly-20261130-custom-00112233.bin'};
 const newEdit={name:'SRWFIN-KOR-v0.4-nightly-20261130-r2-custom-44556677.bin'};
 const hash=async f=>f.sha??'unknown';
 assert.equal((await chooseNightlyEditorFiles([oldEdit,old],{hash})).nightlyBaseBlob,old);
 assert.equal((await chooseNightlyEditorFiles([latest,oldEdit,old],{hash})).nightlyBaseBlob,old);
 assert.equal((await chooseNightlyEditorFiles([old,newEdit,latest],{hash})).nightlyBaseBlob,latest);
 assert.equal((await chooseNightlyEditorFiles([old,latest],{hash,currentSha:newSha})).file,latest);
 await assert.rejects(chooseNightlyEditorFiles([oldEdit,{name:latest.name}],{hash}),/미편집 BIN/);
 const generic=await chooseNightlyEditorFiles([old,latest,{name:'SRWFIN-KOR-CUSTOM-20261130-123456.bin'}],{hash,currentSha:newSha});
 assert.equal(generic.nightlyBaseBlob,latest);
 assert.equal(generic.nightlyAlternateBaseBlob,old);
});

test('Nightly image preview rejects a nonexistent or forged editor session',async()=>{
 const {previewNightlyMainRecord}=await import('../assets/nightly-main-editor.mjs');
 assert.throws(()=>previewNightlyMainRecord({},'unit',1),{code:'EDITOR_REQUEST_INVALID'});
 assert.throws(()=>previewNightlyMainRecord({sessionToken:'verified-nightly-preview'},'pilot',2),{code:'EDITOR_REQUEST_INVALID'});
});
