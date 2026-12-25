// One edit on a disc of every kind the editor writes, saved the way the page saves it: without a hash of the whole
// file. The checksum for the ZIP, joined from blocks, must be the checksum of the file, and the file must be the one a
// save with a hash gives. SRWF_GOLDEN_STOCK_DIR holds the folder of the original Final disc (see patch-core-v31).
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {existsSync,openAsBlob} from 'node:fs';
import {join} from 'node:path';
import test from 'node:test';
import {asset,core,discBlob,find,have,openDisc,reopen,requestFor,sessionOf} from './helpers/nightly-golden.mjs';

const [{Crc32},{outputCrc32},{isLocalImageId},{hashNightlyBlob},{publishedBinCrc32},{LINKED_SRW4_HASH}]=await Promise.all(['crc32.mjs','output-crc.mjs','editor-provenance.mjs','nightly-linked-trust.mjs','save-zip.mjs','nightly-srw4-profile.mjs'].map(asset));
const FINAL='Super Robot Taisen F - Kanketsu-hen (Japan) (Rev A) (11M)',stockDir=process.env.SRWF_GOLDEN_STOCK_DIR;
const track=n=>join(stockDir??'',FINAL,`${FINAL} (Track ${n}).bin`);
async function whole(blob){
 const sha=createHash('sha256'),crc=new Crc32();
 for(let at=0;at<blob.size;at+=4<<20){const bytes=new Uint8Array(await blob.slice(at,at+(4<<20)).arrayBuffer());sha.update(bytes);crc.update(bytes);}
 return {sha256:sha.digest('hex'),crc32:crc.value()};
}
// Every reading of more than 50 MB, by size.
function watchReads(){
 const reads=[],own={};for(const how of ['stream','arrayBuffer']){own[how]=Blob.prototype[how];Blob.prototype[how]=function(){if(this.size>50e6)reads.push(this.size);return own[how].call(this);};}
 return {reads,stop:()=>Object.assign(Blob.prototype,own)};
}
async function openStock(){
 // The three track files as one image, as the page hands them over.
 const blob=new Blob(await Promise.all([1,2,3].map(n=>openAsBlob(track(n)))));
 return core.inspectPatchedImage(blob,{gameId:'srwf-final',imageKind:'local',targetSize:blob.size,targetSha256:await hashNightlyBlob(blob,undefined,{readInSlices:true})},{readInSlices:true});
}
const KINDS=[...['solo','solo4','linked','linked4','v03'].map(name=>[name,have(name),()=>openDisc(name)]),['stock',Boolean(stockDir)&&existsSync(track(1)),openStock]];
for(const [name,there,open] of KINDS)test(`${name}: the joined checksum is the checksum of the saved file`,{skip:!there,timeout:900000},async()=>{
 const opened=await open(),s=sessionOf(opened.view);
 find(s.units,20).hp+=100;find(s.weapons,30).attack+=10;
 const request=requestFor(s),watch=watchReads();
 let saved,joined;
 try{saved=await core.exportEditedImage(opened.session,request,{unhashed:true});joined=await outputCrc32(saved.outputBlob);}finally{watch.stop();}
 // A published or original disc is not read again at all: its blocks are pinned.
 assert.deepEqual(watch.reads,[]);
 assert.ok(isLocalImageId(saved.sha256));assert.equal(saved.receipt.sha256,saved.sha256);assert.ok(saved.bytesChanged>0);
 const actual=await whole(saved.outputBlob);
 assert.equal(joined,actual.crc32);
 // The same bytes as a save that takes the hash.
 const hashed=await core.exportEditedImage(opened.session,request,{});
 assert.equal(hashed.sha256,actual.sha256);
 // A second save on top of the first: its blocks come from the first one.
 if(name.startsWith('solo')||name.startsWith('linked')){
  const again=await reopen(saved),next=sessionOf(again.view);find(next.units,21).hp+=100;
  const second=await core.exportEditedImage(again.session,requestFor(next),{unhashed:true}),more=watchReads();
  let crc;try{crc=await outputCrc32(second.outputBlob);}finally{more.stop();}
  assert.deepEqual(more.reads,[]);assert.notEqual(second.sha256,saved.sha256);
  assert.equal(crc,(await whole(second.outputBlob)).crc32);
  // Nothing asked for: the image is the one that was opened, by its own name.
  assert.equal((await core.exportEditedImage(again.session,requestFor(sessionOf(again.view)),{unhashed:true})).sha256,saved.sha256);
 }
});
test('a published disc saved without an edit keeps its hash',{skip:!have('solo'),timeout:900000},async()=>{
 const blob=await discBlob('solo'),opened=await openDisc('solo');
 const saved=await core.exportEditedImage(opened.session,requestFor(sessionOf(opened.view)),{unhashed:true});
 assert.equal(saved.sha256,opened.view.targetHash);assert.equal(isLocalImageId(saved.sha256),false);
 assert.equal(await outputCrc32(saved.outputBlob),(await whole(blob)).crc32);
});
// The way of the page's worker for an F-linked disc that gets Fourth's stages: several writers one after another.
const cartridge=process.env.SRWF_GOLDEN_SRW4_ROM;
test('linked with the cartridge: the published disc is known by its blocks, an edited one by its own name',{skip:!have('linked')||!cartridge||!existsSync(cartridge),timeout:900000},async()=>{
 const main=await asset('nightly-main-editor.mjs'),{carryPreset,carryRequest,carrySession}=await asset('editor-carry.mjs'),{NIGHTLY}=await asset('nightly-build.mjs');
 const blob=await discBlob('linked'),{session,view}=await main.inspectNightlyMainEditor(blob,{gameId:'srwf-final',targetSize:blob.size,targetSha256:NIGHTLY.target.sha256,imageKind:'local'});
 const request=(edits={})=>{const source=carrySession(view),target=carrySession(view);Object.assign(find(source.units,1),edits);return carryRequest(carryPreset(source,target),target).request;};
 await main.attachNightlyMainSrw4(session,await main.prepareNightlyMainSrw4(await openAsBlob(cartridge),{session}));
 const watch=watchReads();
 try{
  // Nothing but the stages: exactly the published disc, and called so without a hash of the whole.
  const clean=await main.exportNightlyMainEditor(session,request(),{unhashed:true});
  assert.equal(clean.sha256,LINKED_SRW4_HASH);assert.equal(await outputCrc32(clean.outputBlob),publishedBinCrc32(LINKED_SRW4_HASH));
  const edited=await main.exportNightlyMainEditor(session,request({hp:2999}),{unhashed:true}),joined=await outputCrc32(edited.outputBlob);
  assert.deepEqual(watch.reads,[]);assert.ok(isLocalImageId(edited.sha256));
  assert.equal(joined,(await whole(edited.outputBlob)).crc32);
 }finally{watch.stop();}
});
