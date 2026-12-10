import assert from 'node:assert/strict';
import {existsSync,openAsBlob} from 'node:fs';
import {join} from 'node:path';
import test from 'node:test';
import {NIGHTLY_SRW4_INTERMISSION_LAYOUT as layout} from '../assets/nightly-srw4-intermission.mjs';

const be32=(bytes,at)=>((bytes[at]<<24)|(bytes[at+1]<<16)|(bytes[at+2]<<8)|bytes[at+3])>>>0;
// The former dispatch site: zero on disc, but runtime data in RAM (the game
// writes fixed-point values there). The dispatch was overwritten and sub-op 0 hung.
const runtimeData=[0x060b6d90,0x060b6dc0];

test('srw4 intermission dispatch stays inside the zero-filled Nightly gap',()=>{
 const {execBase,gapAddress,gapBytes,dispatchAddress,hookAddress,dispatch,stockHook}=layout;
 assert.equal(dispatch.length,40);
 assert.equal(dispatchAddress%4,0);
 assert.ok(dispatchAddress>=gapAddress&&dispatchAddress+dispatch.length<=gapAddress+gapBytes);
 const gapOffset=gapAddress-execBase;
 assert.equal(Math.floor(gapOffset/2048),Math.floor((gapOffset+gapBytes-1)/2048));
 assert.ok(dispatchAddress+dispatch.length<=runtimeData[0]||dispatchAddress>=runtimeData[1]);
 assert.equal(hookAddress,0x060b8c64);
 assert.equal(be32(stockHook,0),0x0601b07c);
});

test('srw4 intermission dispatch literals and branch resolve at its address',()=>{
 const {dispatchAddress:base,dispatch}=layout;
 const loads=[];
 let elseAt=null;
 for(let at=0;at<0x18;at+=2){
  const op=(dispatch[at]<<8)|dispatch[at+1];
  if((op&0xff00)===0x8b00)elseAt=at+4+(op&0xff)*2;
  if((op&0xf000)!==0xd000)continue;
  const target=((base+at+4)&~3)+(op&0xff)*4-base;
  assert.ok(target>=0x18&&target+4<=dispatch.length);
  loads.push([at,be32(dispatch,target)]);
 }
 // cursor global, grant cursor, resident grant, stock sub-op 0 handler
 assert.deepEqual(loads.map(([,value])=>value),[0x060c6d70,0x20223da6,0x2024b640,0x0601b07c]);
 assert.equal(elseAt,loads[3][0]);
});

const dir=process.env.SRWF_GOLDEN_NIGHTLY_DIR;
const linkedImage=dir&&join(dir,'linked.bin');
test('golden Nightly linked: 4th SRW export writes the dispatch into the gap',{
 timeout:180000,skip:!linkedImage||!existsSync(linkedImage),
},async()=>{
 const {NIGHTLY}=await import('../assets/nightly-build.mjs');
 const {LINKED_SRW4_HASH}=await import('../assets/nightly-srw4-profile.mjs');
 const {prepareLinkedSrw4Roster,writeNightlySrw4Image}=await import('../assets/nightly-srw4-editor.mjs');
 const signal=new AbortController().signal;
 const base=await openAsBlob(linkedImage);
 const roster=await prepareLinkedSrw4Roster(base,{signal,expectSha256:NIGHTLY.target.sha256});
 const out=await writeNightlySrw4Image({outputBlob:base,targetSha256:NIGHTLY.target.sha256},{roster},{signal});
 assert.equal(out.targetSha256,LINKED_SRW4_HASH);
 const exec=async(address,length)=>{
  const offset=address-layout.execBase,lba=24+Math.floor(offset/2048),at=offset%2048;
  const sector=new Uint8Array(await out.outputBlob.slice(lba*2352+16,lba*2352+2064).arrayBuffer());
  return sector.subarray(at,at+length);
 };
 const gap=await exec(layout.gapAddress,layout.gapBytes);
 const expected=new Uint8Array(layout.gapBytes);
 expected.set(layout.dispatch,layout.dispatchAddress-layout.gapAddress);
 assert.deepEqual([...gap],[...expected]);
 assert.ok((await exec(runtimeData[0],runtimeData[1]-runtimeData[0])).every(byte=>byte===0));
 assert.equal(be32(await exec(layout.hookAddress,4),0),layout.dispatchAddress);
});
