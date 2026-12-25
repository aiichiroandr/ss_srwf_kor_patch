// How often a picked v0.4 disc is read before the editor opens it.
import assert from 'node:assert/strict';
import test from 'node:test';
import zlib from 'node:zlib';
import {asset,discBlob,have,inspectBlob,sessionOf,requestFor,find,core} from './helpers/nightly-golden.mjs';

const timeout=600000,main=await asset('nightly-main-editor.mjs');
const local=(blob,more={})=>({gameId:'srwf-final',imageKind:'local',targetSize:blob.size,targetSha256:'0'.repeat(64),...more});
const open=(blob,more)=>main.inspectNightlyMainEditor(blob,local(blob,more));
// The same bytes as a file nothing is known about.
const picked=blob=>new Blob([blob]);
async function counted(run){
 const reads=[],own={};for(const how of ['stream','arrayBuffer']){own[how]=Blob.prototype[how];Blob.prototype[how]=function(){if(this.size>50e6)reads.push(this.size);return own[how].call(this);};}
 try{return {result:await run(),reads};}finally{Object.assign(Blob.prototype,own);}
}
const plain=({sessionToken,...view})=>view;
for(const [kind,edit] of [['solo',s=>{find(s.units,20).hp+=100;find(s.weapons,30).power+=50;}],['linked',s=>{find(s.units,20).hp+=100;}]])
test(`an edited ${kind} disc is read once and opens as it does with its hash known`,{skip:!have(kind),timeout},async()=>{
 const opened=await inspectBlob(await discBlob(kind)),s=sessionOf(opened.view);edit(s);
 const written=await core.exportEditedImage(opened.session,requestFor(s)),{size}=written.outputBlob;
 const {result,reads}=await counted(()=>open(picked(written.outputBlob)));
 assert.deepEqual(reads,[size]);assert.equal(result.view.targetHash,written.sha256);assert.equal(result.view.acceptedReleaseMatch,false);
 const known=await inspectBlob(picked(written.outputBlob),written.sha256);
 const {provenanceMode,nightlyFull,baseReleaseId,acceptedReleaseMatch,...rest}=plain(result.view);
 for(const [key,value] of Object.entries(rest))assert.deepEqual(value,known.view[key],key);
 // One byte that no edit writes, deep in the disc: still refused, whichever way it is read.
 const at=Math.floor(size*0.7),byte=new Uint8Array(await written.outputBlob.slice(at,at+1).arrayBuffer());byte[0]^=1;
 await assert.rejects(open(new Blob([written.outputBlob.slice(0,at),byte,written.outputBlob.slice(at+1)])),error=>/^(?:EDITOR|NIGHTLY)_/.test(error.code));
});
test('the published discs are read once, and one just built on the page not at all',{skip:!have('solo'),timeout},async()=>{
 const blob=await discBlob('solo'),{SOLO}=await asset('nightly-solo-build.mjs');
 const fresh=await counted(()=>open(picked(blob)));assert.deepEqual(fresh.reads,[blob.size]);assert.equal(fresh.result.view.acceptedReleaseMatch,true);
 const targetSha256=SOLO.target.sha256,built=await counted(()=>open(picked(blob),{targetSha256,builtTargetSha256:targetSha256}));
 assert.deepEqual(built.reads,[]);assert.equal(built.result.view.targetHash,targetSha256);
});
test('the short look and the checksums belong to the published discs',{timeout},async()=>{
 const {NIGHTLY_UPGRADES}=await asset('nightly-upgrades.mjs'),{publishedBinCrc32}=await asset('save-zip.mjs');
 const kinds=Object.values(NIGHTLY_UPGRADES.kinds);assert.equal(kinds.length,4);
 assert.deepEqual(new Set(kinds.map(kind=>kind.files.find(file=>/TSR/i.test(file.name??file.path)).sha256)),main.PUBLISHED_TSR);
 for(const kind of kinds)assert.ok(Number.isInteger(publishedBinCrc32(kind.target)),kind.target);
 for(const kind of ['solo','solo4','linked','linked4'])if(have(kind)){
  let crc=0;for await(const bytes of (await discBlob(kind)).stream())crc=zlib.crc32(bytes,crc);
  assert.equal(publishedBinCrc32((await asset('nightly-upgrades.mjs')).NIGHTLY_UPGRADES.kinds[kind]?.target),crc,kind);
 }
});
