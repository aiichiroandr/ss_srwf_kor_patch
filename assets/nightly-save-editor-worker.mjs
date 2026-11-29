import {openNightlySaveEditor} from './nightly-save-editor.mjs?v=20261113-alicecopies1&nightlyedit=20261130-linked1';
let session=null,busy=false;
self.onmessage=async({data})=>{
 if(busy)return;busy=true;
 try{
  if(data.type==='open'){session=await openNightlySaveEditor(data.base,data.save);postMessage({type:'ready',slots:session.slots});}
  else if(data.type==='save'&&session){const {bytes,count}=await session.save(data.edits);postMessage({type:'done',blob:new Blob([bytes],{type:'application/octet-stream'}),count});}
 }catch(e){postMessage({type:'error',message:e.message});}
 finally{busy=false;}
};
