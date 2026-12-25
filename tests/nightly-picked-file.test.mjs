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
// How many bytes a run reads from discs, and how many of them it hashes in JavaScript.
const {Sha256}=await asset('sha256.mjs'),{provenAs}=await asset('proven-files.mjs'),{blockCrcsOf,joinCrc32}=await asset('crc32-join.mjs'),
 {isBlockIdentity}=await asset('editor-provenance.mjs'),{nightlyBuildStem}=await asset('nightly-linked-trust.mjs'),{publishedBinCrc32}=await asset('save-zip.mjs');
const BLOCK=4*1024*1024;
async function counted(run){
 const own={},update=Sha256.prototype.update;let read=0,hashed=0;
 for(const how of ['stream','arrayBuffer']){own[how]=Blob.prototype[how];Blob.prototype[how]=function(){read+=this.size;return own[how].call(this);};}
 Sha256.prototype.update=function(bytes){hashed+=bytes.length;return update.call(this,bytes);};
 try{return {result:await run(),read,hashed};}finally{Object.assign(Blob.prototype,own);Sha256.prototype.update=update;}
}
const fileCrc=blob=>joinCrc32([...blockCrcsOf(blob)].map((crc,i)=>[crc,Math.min(BLOCK,blob.size-i*BLOCK)]));
async function crcOf(blob){let crc=0;for await(const bytes of blob.stream())crc=zlib.crc32(bytes,crc);return crc;}
const flipped=async(blob,at)=>{const byte=new Uint8Array(await blob.slice(at,at+1).arrayBuffer());byte[0]^=1;return new Blob([blob.slice(0,at),byte,blob.slice(at+1)]);};
const refused=error=>/^(?:EDITOR|NIGHTLY)_/.test(error.code);
const plain=({sessionToken,targetHash,targetHashKind,...view})=>view;
for(const [kind,edit] of [['solo',s=>{find(s.units,20).hp+=100;find(s.weapons,30).power+=50;}],['linked',s=>{find(s.units,20).hp+=100;}]])
test(`an edited ${kind} disc is read once, proven by its blocks and opens as it does with its hash known`,{skip:!have(kind),timeout},async()=>{
 const opened=await inspectBlob(await discBlob(kind)),s=sessionOf(opened.view);edit(s);
 const written=await core.exportEditedImage(opened.session,requestFor(s)),{size}=written.outputBlob,file=picked(written.outputBlob);
 const {result,read,hashed}=await counted(()=>open(file));
 assert.ok(read>=size&&read<size+48e6,`${read} bytes read`);assert.ok(hashed<48e6,`${hashed} bytes hashed in JavaScript`);
 // It is named by its blocks: the name of no build, not the SHA-256 of the file, and said to be so.
 const {targetHash}=result.view;
 assert.match(targetHash,/^[0-9a-f]{64}$/);assert.notEqual(targetHash,written.sha256);assert.equal(isBlockIdentity(targetHash),true);assert.equal(result.view.targetHashKind,'blocks');
 assert.equal(nightlyBuildStem(targetHash),null);assert.ok(result.view.sessionToken.startsWith(targetHash+':'));
 assert.equal(result.view.acceptedReleaseMatch,false);assert.equal(result.view.baseTargetSha256,opened.view.baseTargetSha256);
 assert.equal(provenAs(file),undefined,'only a published image is noted as one');assert.equal(fileCrc(file),await crcOf(file));
 assert.equal((await open(picked(written.outputBlob))).view.targetHash,targetHash,'the same bytes, the same name');
 const known=await inspectBlob(picked(written.outputBlob),written.sha256);
 assert.equal(known.view.targetHash,written.sha256);assert.equal(known.view.targetHashKind,undefined);
 const {provenanceMode,nightlyFull,baseReleaseId,acceptedReleaseMatch,...rest}=plain(result.view);
 for(const [key,value] of Object.entries(rest))assert.deepEqual(value,plain(known.view)[key],key);
 // One byte that no edit writes: in a block without editable ranges deep in the disc, and in the first block, which has
 // them. Refused whichever way it is read, with what the whole hash said before.
 for(const at of [Math.floor(size*0.7),2352*12+100]){
  const wrong=await flipped(written.outputBlob,at);let first,second;
  // Refusing it takes no more reading than it did when both hashes were taken whole: the blocks, and the look for an earlier build.
  const {read}=await counted(()=>assert.rejects(open(wrong),error=>{first=error;return refused(error);}));
  assert.ok(read<size*2+48e6,`byte ${at}: ${read} bytes read to refuse it`);
  await assert.rejects(inspectBlob(wrong,'1'.repeat(64)),error=>{second=error;return refused(error);});
  assert.equal(second.code,'EDITOR_CUSTOM_PROVENANCE',`byte ${at}`);assert.ok(refused(first));
 }
 // Saved again without a change, it goes out under the SHA-256 of the file.
 const again=await main.exportNightlyMainEditor(result.session,requestFor(sessionOf(result.view)));
 assert.equal(again.outputBlob,file);assert.equal(again.sha256,targetHash);
 const named=await main.fileNamedNightlyOutput(result.session,again);
 assert.equal(named.sha256,written.sha256);assert.equal(named.receipt.sha256,written.sha256);assert.equal(named.outputBlob,file);
 assert.ok(named.cueText.includes('-custom-'+written.sha256.slice(0,8)+'.bin'));assert.ok(!named.cueText.includes(targetHash.slice(0,8)));
 assert.equal(await main.fileNamedNightlyOutput(opened.session,written),null,'an image with its own hash keeps it');
});
test('the published discs are read once and hashed by the browser, and one just built on the page not at all',{skip:!have('solo'),timeout},async()=>{
 const {SOLO}=await asset('nightly-solo-build.mjs');
 for(const kind of ['solo','solo4','linked','linked4'])if(have(kind)){
  const blob=picked(await discBlob(kind)),fresh=await counted(()=>open(blob));
  assert.ok(fresh.read>=blob.size&&fresh.read<blob.size+96e6,`${kind}: ${fresh.read} bytes read`);assert.ok(fresh.hashed<48e6,`${kind}: ${fresh.hashed} bytes hashed in JavaScript`);
  const {targetHash}=fresh.result.view;
  assert.notEqual(nightlyBuildStem(targetHash),null,kind);assert.equal(fresh.result.view.targetHashKind,undefined);assert.equal(isBlockIdentity(targetHash),false);
  assert.equal(provenAs(blob),targetHash,'read whole and proven');assert.equal(fileCrc(blob),publishedBinCrc32(targetHash),kind);
  // One byte off in the last block: not that build, and nothing says it is. The blocks that were right are not read
  // again to find that it is no edited disc either.
  if(kind!=='solo')continue;
  const wrong=await flipped(blob,blob.size-9),no=await counted(()=>assert.rejects(open(wrong),refused));
  assert.equal(provenAs(wrong),undefined);assert.ok(no.read<blob.size*2+96e6,`${no.read} bytes read to refuse it`);
 }
 const blob=await discBlob('solo'),targetSha256=SOLO.target.sha256,built=await counted(()=>open(picked(blob),{targetSha256,builtTargetSha256:targetSha256}));
 assert.ok(built.read<48e6);assert.equal(built.result.view.targetHash,targetSha256);
});
test('a damaged v0.3 disc is refused as before, after two readings and not one for every profile',{skip:!have('v03'),timeout:1800000},async()=>{
 const blob=await discBlob('v03'),{size}=blob,v03=(file,targetSha256)=>core.inspectPatchedImage(file,{gameId:'srwf-final',imageKind:'local',targetSize:size,targetSha256},{});
 const {hashNightlyBlob}=await asset('nightly-linked-trust.mjs'),published=await hashNightlyBlob(blob);
 // The last byte and one deep in the disc, in blocks no profile may change.
 for(const at of [size-1,Math.floor(size*0.7)]){
  const wrong=await flipped(blob,at);let error;
  const {read,hashed}=await counted(()=>assert.rejects(v03(wrong,published),reason=>{error=reason;return true;}));
  assert.equal(error.code,'EDITOR_CUSTOM_PROVENANCE',`byte ${at}`);
  assert.equal(error.message,'The BIN is neither a registered editor export nor a bounded modification of an accepted image.');
  assert.ok(read<size*2+size/2,`byte ${at}: ${read} bytes read to refuse it`);assert.ok(hashed<size+size/2,`byte ${at}: ${hashed} bytes hashed in JavaScript`);
  assert.equal(provenAs(wrong),undefined);assert.equal(blockCrcsOf(wrong),undefined);
 }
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
