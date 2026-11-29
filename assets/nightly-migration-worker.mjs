import { getNightlyPreset, writeNightlyPreset } from './nightly-migration.mjs?v=20261113-alicecopies1&nightlyedit=20261130-linked1';
import { inspectLinkedNightlyBase } from './nightly-linked-trust.mjs?v=20261113-alicecopies1&nightlyedit=20261130-linked1';
let busy=false;
self.onmessage=async({data})=>{
 if(busy||data?.type!=='migrate')return;
 busy=true;
 try{
  const profile=await inspectLinkedNightlyBase(data.base);
  const preset=await getNightlyPreset(data.source,data.stock);
  const result=await writeNightlyPreset(data.base,preset);
  const stem=profile.stem+'-custom-'+result.targetSha256.slice(0,8);
  const tracks=['  TRACK 01 MODE1/2352','    INDEX 01 00:00:00','  TRACK 02 MODE2/2352','    INDEX 00 17:03:64','    INDEX 01 17:06:64','  TRACK 03 AUDIO','    INDEX 00 56:59:20','    INDEX 01 57:01:20','  TRACK 04 MODE1/2352','    INDEX 01 57:21:20'];
  const cue=new Blob([['FILE "'+stem+'.bin" BINARY',...tracks,''].join('\r\n')],{type:'application/x-cue'});
  postMessage({type:'done',blob:result.outputBlob,cue,stem,applied:result.changeCount,already:result.alreadyCount});
 }catch(e){postMessage({type:'error',message:e.message});}
 finally{busy=false;}
};
