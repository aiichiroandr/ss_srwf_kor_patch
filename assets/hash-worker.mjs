// The SHA-256 of one whole file, for the person who asks for it. The page stops it by ending the worker.
import {Sha256} from './sha256.mjs?v=20261113-alicecopies1&h=0962fecf';

const SLICE=4*1024*1024;
self.onmessage=async({data:{blob}})=>{
 try{
  const hash=new Sha256();
  for(let start=0;start<blob.size;start+=SLICE){
   const end=Math.min(start+SLICE,blob.size),bytes=new Uint8Array(await blob.slice(start,end).arrayBuffer());
   if(bytes.length!==end-start)throw Error('The file ended before its declared size.');
   hash.update(bytes);
   self.postMessage({processed:end,total:blob.size});
  }
  self.postMessage({sha256:hash.hex()});
 }catch{self.postMessage({failed:true});}
};
