// The authenticated BINs are private test inputs. Test the loader pointers
// and the two copies of the motion index directly, without playing a movie.
import assert from 'node:assert/strict';
import test from 'node:test';
import {asset,core,discBlob,DISCS,have,find,inspectBlob,requestFor,sessionOf} from './helpers/nightly-golden.mjs';

const {readResidentBlock}=await asset('nightly-resident-block.mjs');
const {openMotionCaptions,setNightlyIndicator,writeCaptionLayout}=await asset('nightly-motion-captions.mjs');
const read=(blob,lba,size=2048)=>core.readCdUserExtent(blob,lba,size);
const word=(a,at)=>new DataView(a.buffer,a.byteOffset,a.byteLength).getUint32(at);

for(const name of DISCS)test(name+': fast title, START hooks and reset index match the reviewed build',{skip:!have(name)},async()=>{
 const b=await discBlob(name),linked=name.startsWith('linked'),fourth=name.endsWith('4');
 const exe=await read(b,24,0xb9600-0x4000);
 for(const [address,value] of [
  [0x421c,0x06010200],[0x4b08,0x260dd440],[0x5120,0x2024bb78],
  [0x889dc,0x2024bf98],[0x87620,0x2024bff2],[0xb8724,0x2024bebc],
  [0xb8bb8,0x2024c4ba],[0xbe2c,0x06013768],
 ])assert.equal(word(exe,address-0x4000),value,address.toString(16));
 const boot=await read(b,39),flag=1+(linked?4:0)+(fourth?8:0);
 assert.equal(boot[0x5f9],flag);
 const mark=await setNightlyIndicator(b,{linked,edited:true});
 assert.deepEqual(mark.changedSectors,[39]);
 assert.equal((await read(mark.outputBlob,39))[0x5f9],flag|2);
 const clean=await setNightlyIndicator(mark.outputBlob,{linked,edited:false});
 assert.deepEqual(await read(clean.outputBlob,39),boot);
 await assert.rejects(setNightlyIndicator(b,{linked:!linked,fourth}),{code:'EDITOR_BATTLE_COMPONENT_INVALID'});
 const index=0x13768-0x4000,length=(name==='solo'?21:19)*16;
 const resident=await readResidentBlock(b);
 assert.equal(word(exe,index),0x202406f0);
 assert.equal(word(exe,index+length),0);
 assert.deepEqual(exe.subarray(index,index+length+4),resident.bytes.subarray(0x1b88,0x1b88+length+4));
});

test('solo: the Fourth import moves the caption table and restores it exactly',{skip:!have('solo','solo4')},async()=>{
 const [solo,withFourth]=await Promise.all(['solo','solo4'].map(discBlob));
 for(const [input,target,packed] of [[solo,withFourth,true],[withFourth,solo,false]]){
  const archive=await read(input,6477,1599308),opened=openMotionCaptions(archive);
  assert.equal(opened.packed,!packed);
  assert.equal(opened.bodies.length,19);
  const out=await writeCaptionLayout(input,opened,packed,packed);
  for(const lba of [2,39,54,55,2838,221806])assert.deepEqual(await read(out.outputBlob,lba),await read(target,lba),'sector '+lba);
 }
});

for(const name of ['solo','linked4'])test(name+': custom export marks the boot panel and reopens with synchronized stats',{skip:!have(name)},async()=>{
 const {inspectNightlyMainEditor,exportNightlyMainEditor}=await asset('nightly-main-editor.mjs');
 const {hashNightlyBlob}=await asset('nightly-linked-trust.mjs');
 const blob=await discBlob(name),targetSha256=await hashNightlyBlob(blob);
 const {session,view}=await inspectNightlyMainEditor(blob,{gameId:'srwf-final',imageKind:'local',targetSize:blob.size,targetSha256});
 const edit=sessionOf(view),before=find(edit.units,2).hp;
 find(edit.units,2).hp=before+100;
 const {outputBlob}=await exportNightlyMainEditor(session,requestFor(edit),{unhashed:true});
 const original=await read(blob,39),expected=original.slice();
 expected[0x5f9]|=2;
 assert.deepEqual(await read(outputBlob,39),expected);
 const reopened=await inspectBlob(outputBlob);
 assert.equal(find(reopened.view.units,2).hp,before+100);
 assert.ok(reopened.session.statTables.synced);
});

test('solo4: opening the Fourth update under the standalone release keeps its own ZIP checksum and edit flag',{skip:!have('solo4')},async()=>{
 const {inspectNightlyMainEditor,exportNightlyMainEditor}=await asset('nightly-main-editor.mjs');
 const {SOLO}=await asset('nightly-solo-build.mjs');
 const {SOLO_SRW4_HASH}=await asset('nightly-srw4-profile.mjs');
 const {outputCrc32}=await asset('output-crc.mjs');
 const {publishedBinCrc32}=await asset('save-zip.mjs');
 const {Crc32}=await asset('crc32.mjs');
 const blob=await discBlob('solo4');
 const {session,view}=await inspectNightlyMainEditor(blob,{gameId:'srwf-final',imageKind:'local',targetSize:blob.size,targetSha256:SOLO.target.sha256});
 assert.equal(view.targetHash,SOLO_SRW4_HASH);
 assert.equal(await outputCrc32(blob),publishedBinCrc32(SOLO_SRW4_HASH));
 const {outputBlob}=await exportNightlyMainEditor(session,requestFor(sessionOf(view)),{unhashed:true});
 assert.equal((await read(outputBlob,39))[0x5f9],9);
 const actual=new Crc32();
 for await(const chunk of outputBlob.stream())actual.update(chunk);
 assert.equal(await outputCrc32(outputBlob),actual.value());
 assert.notEqual(actual.value(),publishedBinCrc32(SOLO.target.sha256));
 const reopened=await inspectBlob(outputBlob);
 assert.ok(reopened.session.statTables.synced);
 assert.deepEqual(reopened.session.storedDecoded,session.storedDecoded);
});
