// The F worker's handover protocol, with tiny stand-ins for the disc readers
// and writers. The real file comparisons live in nightly-link-handover.test.mjs.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import test from 'node:test';
import {NIGHTLY} from '../assets/nightly-build.mjs';
import {SOLO} from '../assets/nightly-solo-build.mjs';
import {SOLO_SRW4_HASH,LINKED_SRW4_HASH} from '../assets/nightly-srw4-profile.mjs';

const standIns={
 // This test isolates the handover. The extent and its checksum are exercised
 // with the real original in nightly-credits.test.mjs.
 'nightly-credits':`export const collectFEnding=()=>{},
   verifyEnding=blob=>{if(blob!==self.ending)throw Error('missing ending');return blob;},
   attachEnding=(result,ending)=>{if(ending!==self.ending)throw Error('lost ending');return {...result,size:result.outputBlob.size};}`,
 'nightly-reedit':'export const openNightlyEditor=async(blob,custom,{expectSha256})=>({baseSha256:expectSha256});',
 'nightly-srw4-editor':'export const prepareLinkedSrw4Roster=()=>({}),writeNightlySrw4Image=({outputBlob})=>({outputBlob,targetSha256:self.fourth});',
 'pinned-proof':'export const pinnedImage=()=>null,provePinned=()=>false;',
 'editor-provenance':'export const pinnedFileHash=()=>self.checkBlocks();',
 'nightly-editor-trust':'export const inspectNightlyEditorImage=(blob,opts)=>self.inspect(blob,opts);',
 'nightly-migration':'export const hashNightlyBlob=()=>self.hashWhole(),isReadFailure=()=>false;',
 'nightly-editor-profiles':'export const SOLO_TERRAIN_BASE=[];',
 'nightly-linked-carry':'export const planLinkedCarry=()=>({left:[],request:{},applied:self.changed?1:0});',
 'editor-core':'export const exportEditedImage=session=>self.write(session);',
 'editor-reopen-check':'export const findUnsavedEdit=()=>self.compare();',
};
const js=body=>'data:text/javascript;base64,'+Buffer.from(body).toString('base64');
const file=new URL('../assets/nightly-f-choice-worker.mjs',import.meta.url);
const worker=js((await readFile(file,'utf8')).replace(/(['"])(\.\/([\w-]+)\.mjs[^'"]*)\1/g,
 (_,quote,path,name)=>JSON.stringify(standIns[name]?js(standIns[name]):new URL(path,file).href)));

class Disc extends Blob{
 constructor(size){super([]);this.discSize=size;}
 get size(){return this.discSize;}
}

test('the F worker distinguishes a confirmed difference from an unavailable proof and only reopens a new Blob',async t=>{
 const previous=globalThis.self;
 t.after(()=>{if(previous===undefined)delete globalThis.self;else globalThis.self=previous;});
 const messages=[],recoverBase=new Disc(NIGHTLY.target.size),blob=new Disc(SOLO.target.size);
 const scope=globalThis.self={
  ending:new Blob(["ending"]),fourth:LINKED_SRW4_HASH,postMessage:message=>messages.push(message),
  checkBlocks(){
   this.calls.push('block');
   if(this.pin==='abort')this.onmessage({data:{type:'cancel'}});
   return this.pin;
  },
  hashWhole(){this.calls.push('whole');return this.whole;},
  inspect(sourceBlob,{sha256}){
   this.calls.push('open');
   return {session:{sourceBlob,sha256},view:{targetHash:sha256}};
  },
  write({sourceBlob,sha256}){
   this.calls.push('write');
   return {outputBlob:this.changed?new Disc(sourceBlob.size):sourceBlob,sha256};
  },
  compare(){this.calls.push('compare');return this.missing;},
 };
 await import(worker);
 async function send(options,expected){
  messages.length=0;
  Object.assign(scope,{calls:[],pin:false,changed:false,whole:null,missing:null},options);
  const edited={blob,sha256:options.sha256??null,view:{srw4Installed:Boolean(options.srw4)}};
  await scope.onmessage({data:{type:'export',job:'test',recoverBase,recoverEnding:scope.ending,edited}});
  assert.deepEqual(scope.calls,expected);
  return messages.at(-1);
 }
 for(const [srw4,sha256,target] of [[false,SOLO.target.sha256,NIGHTLY.target.sha256],[true,SOLO_SRW4_HASH,LINKED_SRW4_HASH]]){
  assert.equal((await send({srw4,sha256},[])).result.sha256,target);
  assert.equal((await send({srw4,pin:sha256},['open','block'])).result.sha256,target);
 }
 assert.equal((await send({sha256:SOLO_SRW4_HASH},[])).type,'error');
 assert.equal((await send({pin:null,whole:SOLO.target.sha256},['open','block','whole'])).result.sha256,NIGHTLY.target.sha256);
 assert.equal((await send({pin:'abort'},['open','block'])).type,'cancelled');
 const same=['open','block','write','compare'];
 assert.equal((await send({srw4:true},same)).result.sha256,LINKED_SRW4_HASH);
 assert.equal((await send({missing:{reason:'missing'}},same)).code,'EDITOR_OUTPUT_CHECK_FAILED');
 assert.equal((await send({changed:true},['open','write','open','compare'])).type,'exported');
});
