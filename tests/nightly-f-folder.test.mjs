import assert from 'node:assert/strict';
import {test} from 'node:test';
import {directDiscFiles,selectFolderDisc} from '../assets/mixed-game-folder.mjs';

function file(name, values, folder = 'F') {
 const f=new File([Uint8Array.from(values)],name);
 Object.defineProperty(f,'webkitRelativePath',{value:folder+'/'+name});
 return f;
}
const track=file('F (Track 1).bin',[1,2,3]);
const audio=file('F (Track 2).bin',[4,5]);
const cue=file('F.cue',[6,7,8]);
const nested=file('unused.BIN',[8,8,8],'F/backup');
const full=file('F.img',[1,2,3,4,5,6]);
const linked=file('Linked.BIN',[1,2,3,4,5,6,7]);
const opts={trackSize:3,fullSize:6,isAlternate:async f=>f===linked};

test('mobile uses direct images only and favors data track over another representation',async()=>{
 const files=await directDiscFiles([track,audio,cue,nested,full,linked]);
 assert.deepEqual(files,[track,audio,full,linked]);
 assert.equal(await selectFolderDisc(files,opts),track);
});
test('native uses file handles without opening subdirectories or ancillary files',async()=>{
 const bad=async()=>assert.fail('not a direct disc image');
 const folder={kind:'directory',async *values(){
  yield {kind:'file',name:cue.name,getFile:bad};
  yield {kind:'directory',name:'backup.bin',getFile:bad};
  yield {kind:'file',name:track.name,getFile:async()=>track};
 }};
 assert.deepEqual(await directDiscFiles(folder),[track]);
});
test('full IMG is sliced, alternate selected only after probe, empty folders fail closed',async()=>{
 let calls=0;
 const stock=await selectFolderDisc([full,linked],{...opts,isAlternate:()=>{calls++;return true}});
 assert.equal(calls,0);
 assert.deepEqual([...new Uint8Array(await stock.arrayBuffer())],[1,2,3]);
 assert.equal(await selectFolderDisc([audio,linked],opts),linked);
 assert.equal(await selectFolderDisc([audio,cue].filter(f=>!f.name.endsWith('.cue')),opts),null);
});
test('ambiguity asks for manual selection instead of guessing, and scans are bounded',async()=>{
 await assert.rejects(selectFolderDisc([track,file('copy.bin',[3,4,5])],opts),e=>/후보가 여러/.test(e.message)&&e.code==='FOLDER_AMBIGUOUS');
 await assert.rejects(selectFolderDisc([linked,file('linked copy.bin',[0])],{...opts,isAlternate:()=>true}),/후보가 여러/);
 await assert.rejects(directDiscFiles(Array(33).fill(track)),/너무 많/);
});
