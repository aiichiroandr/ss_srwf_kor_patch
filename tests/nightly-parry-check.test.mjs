// The map effects for a parried attack (battle scenes off: the missile cut in two and the two crossing blades) are shown
// only while the hash in the effect module fits their script. On the first build of 26 December other code stood inside
// the hashed range, so neither effect came up although every disc check of the site passed. The length and the hash are
// read from the disc and the hash is made again, on every kind of disc.
import assert from 'node:assert/strict';
import test from 'node:test';
import {core,discBlob,DISCS,have} from './helpers/nightly-golden.mjs';

const SCRIPT=0x17640,LENGTH=0x147c2,HASH=0x14804,POINTER=0x14800;
for(const name of DISCS)test(`${name}: the hash of the map effects for a parried attack fits their script`,{skip:!have(name)},async()=>{
 const image=await discBlob(name),{c6x:file}=await core.locateIsoFiles(image,undefined,['C6X.BIN']);
 const bytes=await core.readCdUserExtent(image,file.extentLba,file.byteLength,{}),view=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
 assert.equal(view.getUint32(POINTER),0x25c68640,'the script the module hashes');
 const length=view.getUint16(LENGTH);assert.ok(length>=0x1c0&&length<=0x3a4,'length of the script');
 let hash=0x811c9dc5;for(const byte of bytes.subarray(SCRIPT,SCRIPT+length))hash=Math.imul(hash^byte,0x01000193)>>>0;
 assert.equal(hash,view.getUint32(HASH),'a script that does not fit its hash is never shown');
});
