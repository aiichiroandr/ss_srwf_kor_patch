// Fixes from the 2026-12-12 review that have no disc-free end-to-end path.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import test from 'node:test';
import {carryoverSlotLabel} from '../assets/save-carryover-format.mjs';
import {isReadFailure} from '../assets/nightly-migration.mjs';

const source=name=>readFile(new URL(`../assets/${name}`,import.meta.url),'utf8');

test('a cut or failing Nightly patch download is reported as a network problem',async()=>{
 const {SOLO}=await import('../assets/nightly-solo-build.mjs');
 const d=SOLO.descriptor;
 const posted=[];let handler=null;
 const saved={self:globalThis.self,postMessage:globalThis.postMessage,fetch:globalThis.fetch};
 globalThis.self={location:{href:'https://example.test/assets/patch-worker-v3.mjs'},addEventListener:(type,fn)=>{if(type==='message')handler=fn;}};
 globalThis.postMessage=message=>posted.push(message);
 try{
  await import(`../assets/patch-worker-v3.mjs?review=${Date.now()}`);
  const run=async (jobId,read)=>{
   globalThis.fetch=async()=>({ok:true,body:{getReader:()=>({read,cancel:async()=>{},releaseLock(){}})}});
   await handler({data:{type:'PREPARE_SOURCE',jobId,releaseKey:SOLO.id+':'+SOLO.patch.sha256,descriptor:{...d},sourceFile:{size:d.sourceSize}}});
   return posted.filter(m=>m.jobId===jobId&&m.type==='error').at(-1)?.error;
  };
  let sent=false;
  const truncated=await run('cut',async()=>{if(sent)return {done:true};sent=true;return {done:false,value:new Uint8Array(10)};});
  assert.equal(truncated?.code,'PATCH_FETCH_FAILED');
  const dropped=await run('drop',async()=>{throw new TypeError('network error');});
  assert.equal(dropped?.code,'PATCH_FETCH_FAILED');
  const oversized=await run('big',async()=>({done:false,value:new Uint8Array(d.patchSize+1)}));
  assert.equal(oversized?.code,'PATCH_FETCH_FAILED');
  // fetch() itself rejecting (offline, DNS) is the most common network failure.
  globalThis.fetch=async()=>{throw new TypeError('Failed to fetch');};
  await handler({data:{type:'PREPARE_SOURCE',jobId:'offline',releaseKey:SOLO.id+':'+SOLO.patch.sha256,descriptor:{...d},sourceFile:{size:d.sourceSize}}});
  assert.equal(posted.filter(m=>m.jobId==='offline'&&m.type==='error').at(-1)?.error?.code,'PATCH_FETCH_FAILED');
 }finally{
  for(const [key,value] of Object.entries(saved)){if(value===undefined)delete globalThis[key];else globalThis[key]=value;}
 }
});

test('a linked Nightly build without an F file is an F-side failure',async()=>{
 const {NIGHTLY}=await import('../assets/nightly-build.mjs');
 const d=NIGHTLY.descriptor;
 const posted=[];let handler=null;
 const saved={self:globalThis.self,postMessage:globalThis.postMessage,fetch:globalThis.fetch};
 globalThis.self={location:{href:'https://example.test/assets/patch-worker-v3.mjs'},addEventListener:(type,fn)=>{if(type==='message')handler=fn;}};
 globalThis.postMessage=message=>posted.push(message);
 let fetched=0;
 globalThis.fetch=async()=>{fetched++;throw new TypeError('unexpected');};
 try{
  await import(`../assets/patch-worker-v3.mjs?review-donor=${Date.now()}`);
  const send=(jobId,extra)=>handler({data:{type:'PREPARE_SOURCE',jobId,releaseKey:NIGHTLY.id+':'+d.patchSha256,descriptor:{...d},...extra}});
  await send('no-f',{sourceFile:{size:d.sourceSize}});
  assert.equal(posted.find(m=>m.jobId==='no-f'&&m.type==='error')?.error?.code,'DONOR_SIZE_MISMATCH');
  await send('bad-final',{sourceFile:{size:d.sourceSize-1},donorFile:new Blob([])});
  assert.equal(posted.find(m=>m.jobId==='bad-final'&&m.type==='error')?.error?.code,'SOURCE_SIZE_MISMATCH');
  assert.equal(fetched,0,'nothing is downloaded before the inputs are accepted');
 }finally{
  for(const [key,value] of Object.entries(saved)){if(value===undefined)delete globalThis[key];else globalThis[key]=value;}
 }
});

test('carryover slots name the save and its time, not a list position',()=>{
 // The list keeps only F 34-clear saves, so a position would not be the
 // game's slot number (a lone third save would read as slot 1).
 const slot={key:7,name:'SROBOT_F_03',totalTurns:300,dateMinutes:24*60};
 assert.equal(carryoverSlotLabel(slot),'SROBOT_F_03 · 34화 완료 · 총 300턴 · 저장 1980-01-02 00:00');
 assert.equal(carryoverSlotLabel({...slot,dateMinutes:0}),'SROBOT_F_03 · 34화 완료 · 총 300턴');
 assert.doesNotMatch(carryoverSlotLabel(slot),/번 슬롯/);
});

test('the a-font replay tells a read failure apart from an unsupported edit',()=>{
 assert.equal(isReadFailure(new DOMException('gone','NotReadableError')),true);
 assert.equal(isReadFailure(Object.assign(Error('x'),{code:'EDITOR_IMAGE_READ_FAILED'})),true);
 assert.equal(isReadFailure(Object.assign(Error('x'),{code:'EDITOR_REQUEST_INVALID'})),false);
 assert.equal(isReadFailure(undefined),false);
});

test('BFCache restore resets the carryover dialog instead of keeping a dead worker',async()=>{
 const ui=await source('save-srw4-carryover-ui.mjs');
 assert.match(ui,/addEventListener\('pagehide',\(\)=>reset\(\)\)/);
 assert.match(ui,/carryoverSlotLabel\(slot\)/);
});

test('reopening a Nightly edit hashes each 644 MB image once',async()=>{
 const [reedit,main,catalog,srw4]=await Promise.all(['nightly-reedit.mjs','nightly-main-editor.mjs','nightly-carryover-catalog.mjs','nightly-srw4-editor.mjs'].map(source));
 // openNightlyEditor reports the custom image hash it already computed.
 assert.match(reedit,/customSha256:customHash/);
 assert.match(main,/bounded\.customSha256\?\?await hashNightlyBlob\(src,signal\)/);
 // The carryover catalog hands over its own full hash of the same Blob.
 assert.match(catalog,/openNightlyEditor\(baseBlob,blob,\{signal,customSha256:targetHash\}\)/);
 // Fourth SRW linking reuses the session's base proof and stops both reads on the first failure.
 assert.match(main,/connectNightlySrw4Source\([^)]*verifyBuiltBase:isHashedBase\}/);
 assert.match(srw4,/prepareLinkedSrw4Roster\(base\.outputBlob,\{signal:controller\.signal,expectSha256:base\.targetSha256,verifyBuiltBase\}\)/);
 assert.match(srw4,/promise\.catch\(error=>\{controller\.abort\(error\);throw error;\}\)/);
});
