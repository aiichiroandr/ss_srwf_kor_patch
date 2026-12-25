// The SHA-256 of an edited BIN is taken by a worker when its user asks for it, and a folder save compares the pieces
// it wrote with the pieces it reads back.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import test from 'node:test';
import {assetUrl} from './helpers/asset-url.mjs';

const {holdsDigested,writeDigested}=await import(assetUrl('folder-write.mjs'));
function bytesOf(length){const data=new Uint8Array(length);let x=length;for(let i=0;i<length;i++){x=(Math.imul(x,1664525)+1013904223)>>>0;data[i]=x>>>24;}return data;}
async function hashWorker(){
 const previous=globalThis.self,messages=[],scope={postMessage:message=>messages.push(message)};
 const within=async run=>{globalThis.self=scope;try{return await run();}finally{if(previous===undefined)delete globalThis.self;else globalThis.self=previous;}};
 await within(()=>import(assetUrl('hash-worker.mjs')+`&run=${Math.random()}`));
 return {messages,ask:blob=>within(()=>scope.onmessage({data:{blob}}))};
}
test('the worker gives the hash of the whole file and says how far it is',async()=>{
 const data=bytesOf(9*1024*1024+123),worker=await hashWorker();
 await worker.ask(new Blob([data.subarray(0,5_000_000),data.subarray(5_000_000)]));
 const last=worker.messages.pop(),steps=worker.messages.map(message=>message.processed);
 assert.equal(last.sha256,createHash('sha256').update(data).digest('hex'));
 assert.deepEqual(steps,[4194304,8388608,data.length]);assert.ok(worker.messages.every(message=>message.total===data.length));
});
test('a file that cannot be read to its end gives no hash',async()=>{
 const worker=await hashWorker(),cut=new Blob([bytesOf(1000)]);
 Object.defineProperty(cut,'size',{value:2000});
 await worker.ask(cut);
 assert.deepEqual(worker.messages.at(-1),{failed:true});assert.ok(worker.messages.every(message=>!message.sha256));
});
// A folder as the browser gives it: what is written arrives in pieces and is one file after closing.
function folderFile(spoil=parts=>parts){
 const parts=[];let saved=new Blob();
 return {writable:{async write(part){parts.push(part.slice());}},close(){saved=new Blob(spoil(parts));},file:()=>saved,parts};
}
for(const subtle of [true,false])test(`a folder save finds one wrong byte (${subtle?'browser digest':'without crypto.subtle'})`,async()=>{
 const own=Object.getOwnPropertyDescriptor(globalThis,'crypto');
 if(!subtle)Object.defineProperty(globalThis,'crypto',{value:{},configurable:true});
 try{
  const data=bytesOf(300_000),blob=new Blob([data]),options={pieceBytes:65536};
  const good=folderFile(),digests=await writeDigested(good.writable,blob,options);good.close();
  assert.equal(good.parts.length,5);assert.equal(digests.length,5);
  assert.equal(digests[0],createHash('sha256').update(data.subarray(0,65536)).digest('hex'));
  assert.equal(await holdsDigested(good.file(),blob.size,digests,options),true);
  // One byte in the middle, one in the short last piece, a file that is shorter, longer, or in another order.
  for(const [name,spoil] of [['middle',parts=>{parts[2][100]^=1;return parts;}],['end',parts=>{parts[4][parts[4].length-1]^=0x80;return parts;}],
   ['short',parts=>parts.slice(0,4)],['long',parts=>[...parts,new Uint8Array(1)]],['order',parts=>[parts[1],parts[0],...parts.slice(2)]]]){
   const bad=folderFile(spoil),written=await writeDigested(bad.writable,blob,options);bad.close();
   assert.deepEqual(written,digests);assert.equal(await holdsDigested(bad.file(),blob.size,written,options),false,name);
  }
  assert.equal(await holdsDigested(good.file(),blob.size,digests.slice(1),options),false);
  // A write that fails is the caller's to report.
  await assert.rejects(writeDigested({async write(){throw Error('disk full');}},blob,options),/disk full/);
 }finally{if(own)Object.defineProperty(globalThis,'crypto',own);}
});
