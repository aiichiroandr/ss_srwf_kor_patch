// ALICE's crew code on the v0.4 discs. v0.4's boot loader occupies the IP slot
// that v0.3 uses, so the code sits in the unused part of the resident block and
// the 67 calls in EXEC point there. The F-linked disc ships it; on the standalone
// disc it is installed exactly there. The code itself is ours
// (scripts/build_alice_crew_nightly_code.py); only four unit numbers vary.
import {locateIsoFiles,readCdUserExtent,rewriteCdUserExtent} from './editor-core.mjs?v=20261113-alicecopies1&h=f7b379e5';
import {ALICE_CREW_NATIVE} from './editor-alice-crew-native.mjs?v=20261113-alicecopies1&h=dcad1c99';
import {NIGHTLY_ALICE_CREW as CREW} from './nightly-alice-crew-code.mjs?v=20261113-alicecopies1&h=abcc47b9';
import {RESIDENT_BLOCK,readResidentBlock,writeResidentBlock} from './nightly-resident-block.mjs?v=20261113-alicecopies1&h=1f31e932';
import {bytesEqual,dataView} from './editor-bytes.mjs?v=20261113-alicecopies1&h=5af34060';

const START=CREW.base-RESIDENT_BLOCK.address,CODE_END=START+CREW.words.length*2,END=CREW.scratchEnd-RESIDENT_BLOCK.address;
function invalid(message='v0.4 단독판의 ALICE 동승 코드가 확인된 형식과 다릅니다.'){throw Object.assign(Error(message),{code:'EDITOR_ALICE_INVALID'});}
const validIds=ids=>Array.isArray(ids)&&ids.length<=4&&new Set(ids).size===ids.length&&ids.every(id=>Number.isInteger(id)&&id>=1&&id<=511);
// Without unit numbers it runs and attaches nobody.
export function nightlyCrewCode(unitIds){
 if(!validIds(unitIds))invalid();
 const out=new Uint8Array(CODE_END-START),view=dataView(out);
 CREW.words.forEach((word,index)=>view.setUint16(index*2,word));
 CREW.unitLiterals.forEach((at,index)=>view.setUint32(at,unitIds[index]??0));
 return out;
}
// The unit numbers in the crew code of a resident block, null without that code.
export function residentCrewUnits(block){
 const code=block.subarray(START,CODE_END),unitIds=CREW.unitLiterals.map(at=>dataView(code).getUint32(at)).filter(Boolean);
 return validIds(unitIds)&&bytesEqual(code,nightlyCrewCode(unitIds))?unitIds:null;
}
export function setResidentCrewUnits(block,unitIds){block.set(nightlyCrewCode(unitIds),START);return block;}
const sites=ALICE_CREW_NATIVE.callSites.map(({offset,old})=>({offset,old,next:old===0x06053560?CREW.base:CREW.entryPilot}));
// The unit numbers installed on a standalone disc, [] for one without the code,
// null for anything in between. There the space behind the code, which it uses and
// clears itself, is zero as well.
function installed(block,exec){
 const calls=dataView(exec),all=key=>sites.every(site=>calls.getUint32(site.offset)===site[key]);
 if(!block.subarray(START,END).some(Boolean))return all('old')?[]:null;
 const unitIds=residentCrewUnits(block);
 return unitIds?.length&&!block.subarray(CODE_END,END).some(Boolean)&&all('next')?unitIds:null;
}
// null when the disc does not hold one complete known state.
export async function inspectNightlyAliceCrew(blob,{signal}={}){
 const [resident,files]=await Promise.all([readResidentBlock(blob,{signal}),locateIsoFiles(blob,signal,['0'])]),file=files['0'];
 if(!resident||file.extentLba!==24||file.byteLength!==ALICE_CREW_NATIVE.execBytes)return null;
 const exec=await readCdUserExtent(blob,file.extentLba,file.byteLength,{signal}),unitIds=installed(resident.bytes,exec);
 return unitIds&&{resident,file,exec,unitIds};
}
// No unit numbers: the code is removed and every byte is as the disc shipped it.
export async function changeNightlyAliceCrew(blob,unitIds,{signal,state}={}){
 const now=state??await inspectNightlyAliceCrew(blob,{signal});
 if(!now)invalid();
 if(String(now.unitIds)===String(unitIds))return {outputBlob:blob,changedSectors:[]};
 const block=now.resident.bytes.slice(),exec=now.exec.slice(),view=dataView(exec);
 if(unitIds.length)setResidentCrewUnits(block,unitIds);else block.fill(0,START,END);
 for(const site of sites)view.setUint32(site.offset,unitIds.length?site.next:site.old);
 const first=await writeResidentBlock(blob,now.resident,block,{signal}),second=await rewriteCdUserExtent(first.outputBlob,now.file,exec,{signal});
 const checked=await inspectNightlyAliceCrew(second.outputBlob,{signal});
 if(String(checked?.unitIds)!==String(unitIds))invalid('저장한 ALICE 동승 코드를 다시 읽은 결과가 다릅니다.');
 return {outputBlob:second.outputBlob,changedSectors:[...first.changedSectors,...second.changedSectors]};
}
