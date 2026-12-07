// The linked game runs Final's VM with the F scripts in the same archive.
import {compressTsr,decodeFramedLz,locateIsoFiles,readCdUserExtent,rewriteCdUserExtent} from './editor-core.mjs?v=20261113-alicecopies1&savefast=20261114-6&f65fix=20261116-1&srw4fast=20261207-1';
import {readScenarioArchive} from './editor-scenario-archive.mjs?v=20261113-alicecopies1&savefast=20261114-6&f65fix=20261116-1';
import {buildAliceFFirstClearProgram} from './editor-alice-f-first-clear.mjs?v=20261113-alicecopies1';
import {bytesEqual,dataView} from './editor-bytes.mjs?v=20261113-alicecopies1';
import {sha256Hex} from './sha256.mjs?v=20261113-alicecopies1';

const rules=[
 {slot:1,physical:102,hook:2972,sha256:'f3c6ec9bd495bf7a05ae8ed7b9d18b5d3ca12717a4b261ae2a770df9f466482c'},
 {slot:51,physical:132,hook:2823,sha256:'5c57eae6609d0c8eaab5938d7a748be9c18f7a8ab28c7ae2255c2d80329e90cd'},
];
const gameId='srwf-final',terminal=Uint8Array.of(0xec,1,0xea),sectorBytes=2048;
const fail=()=>{throw Object.assign(Error('F 1화 클리어 뒤 제4차 기체를 등록할 시나리오를 확인하지 못했습니다.'),{code:'EDITOR_SRW4_START_INVALID'});};

export async function changeNightlyFFirstClearImage(blob,config,{signal}={}){
 const file=(await locateIsoFiles(blob,signal,['SCEDATA.BIN'])).scedata;
 if(file.extentLba!==273278||file.byteLength!==1482087||file.recordLba!==20||file.recordOffset!==1206)fail();
 const capacity=Math.ceil(file.byteLength/sectorBytes)*sectorBytes;
 const before=await readCdUserExtent(blob,file.extentLba,capacity,{signal});
 if(before.subarray(file.byteLength).some(Boolean))fail();
 const archive=readScenarioArchive(before.subarray(0,file.byteLength),gameId);
 const changes=new Map();
 for(const rule of rules){
  const body=archive.bodies[archive.slots[rule.slot]];
  if(body?.physicalIndex!==rule.physical||sha256Hex(body.decoded)!==rule.sha256||
     !bytesEqual(body.decoded.subarray(rule.hook,rule.hook+3),terminal))fail();
  // Keep the native first-victory terminal and the shared script's scenario
  // selector guard. Other slots that alias the real route skip the grant.
  const code=buildAliceFFirstClearProgram(body.decoded.length,{...config,aliceLevel:1},rule.slot);
  const decoded=new Uint8Array(body.decoded.length+code.length);
  decoded.set(body.decoded);
  decoded.set(code,body.decoded.length);
  decoded[rule.hook]=1;
  dataView(decoded).setInt16(rule.hook+1,body.decoded.length-rule.hook-1);
  const packed=await compressTsr(decoded,{signal,completeNearMatches:true});
  if(!bytesEqual(decodeFramedLz(packed,0x9000).output,decoded))fail();
  changes.set(body.physicalIndex,{decoded,packed});
 }

 // Both original bodies used their entire packed spans. Move later starts
 // inside the same on-disc extent and preserve every other compressed stream.
 const output=new Uint8Array(capacity),directory=dataView(output);
 let length=archive.directoryLength;
 for(const body of archive.bodies){
  const stream=changes.get(body.physicalIndex)?.packed??body.compressed;
  const start=(length+3)&~3;
  length=start+stream.length;
  if(length>capacity)fail();
  output.set(stream,start);
  for(const slot of body.slots){
   directory.setUint32(slot*8,start-slot*8);
   directory.setUint32(slot*8+4,length-slot*8);
  }
 }
 const written=await rewriteCdUserExtent(blob,{...file,byteLength:capacity},output,{signal});
 const record={extentLba:file.recordLba,byteLength:sectorBytes};
 const header=await readCdUserExtent(written.outputBlob,record.extentLba,record.byteLength,{signal});
 const iso=dataView(header),at=file.recordOffset;
 if(iso.getUint32(at+2,true)!==file.extentLba||iso.getUint32(at+6)!==file.extentLba||
    iso.getUint32(at+10,true)!==file.byteLength||iso.getUint32(at+14)!==file.byteLength)fail();
 iso.setUint32(at+10,length,true);
 iso.setUint32(at+14,length);
 const updated=await rewriteCdUserExtent(written.outputBlob,record,header,{signal});
 const saved=(await locateIsoFiles(updated.outputBlob,signal,['SCEDATA.BIN'])).scedata;
 if(saved.extentLba!==file.extentLba||saved.byteLength!==length)fail();
 const readback=readScenarioArchive(await readCdUserExtent(updated.outputBlob,saved.extentLba,saved.byteLength,{signal}),gameId);
 if(!bytesEqual(archive.slots,readback.slots)||archive.bodies.length!==readback.bodies.length||
    archive.bodies.some((body,i)=>changes.has(i)
     ?!bytesEqual(changes.get(i).decoded,readback.bodies[i].decoded)
     :!bytesEqual(body.compressed,readback.bodies[i].compressed)))fail();
 return {outputBlob:updated.outputBlob,changedSectors:[...written.changedSectors,...updated.changedSectors]};
}
