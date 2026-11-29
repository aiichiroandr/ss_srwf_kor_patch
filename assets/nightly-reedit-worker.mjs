import {openNightlyEditor} from './nightly-reedit.mjs?v=20261113-alicecopies1&reedit=20261129-1&linked=20261130-1';
let session=null,busy=false;
self.onmessage=async({data})=>{
 if(busy)return;
 busy=true;
 try{
  if(data.type==='open'){
   session=null;
   session=await openNightlyEditor(data.base,data.custom??null);
   postMessage({type:'ready',rows:session.rows});
  }else if(data.type==='save'&&session){
   const result=await session.save(data.edits);
   const name=session.stem+'-custom-'+result.targetSha256.slice(0,8);
   const entries=['  TRACK 01 MODE1/2352','    INDEX 01 00:00:00','  TRACK 02 MODE2/2352','    INDEX 00 17:03:64','    INDEX 01 17:06:64','  TRACK 03 AUDIO','    INDEX 00 56:59:20','    INDEX 01 57:01:20','  TRACK 04 MODE1/2352','    INDEX 01 57:21:20'];
   const cue=new Blob([['FILE "'+name+'.bin" BINARY',...entries,''].join('\r\n')],{type:'application/x-cue'});
   postMessage({type:'done',blob:result.outputBlob,cue,name,sha:result.targetSha256});
  }
 }catch(error){postMessage({type:'error',message:error.message});}
 finally{busy=false;}
};
