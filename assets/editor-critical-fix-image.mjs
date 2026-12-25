// A fixed EXEC literal connects critical calculation to its existing display
// table. Exact normalization precedes ordinary disc authentication; no writable
// provenance masks or file allocation limits are changed.
import {locateIsoFiles,readCdUserExtent,rewriteCdUserExtent} from './editor-core.mjs?v=20261113-alicecopies1&h=e0d0e9e3';
import {CRITICAL_FIX_PROFILES,inspectCriticalFix,setCriticalFix} from './editor-critical-fix.mjs?v=20261113-alicecopies1&h=7f799995';
import {readResidentBlock,residentCritical,setResidentCritical,writeResidentBlock} from './nightly-resident-block.mjs?v=20261113-alicecopies1&h=89efd81f';

const unavailable=()=>Object.freeze({available:false,enabled:false,identity:null});
function unsupported(){const error=new Error('크리티컬 보정 코드가 확인된 F·완결편 실행 파일과 일치하지 않습니다.');error.code='EDITOR_CRITICAL_FIX_UNSUPPORTED';throw error;}

async function readImage(blob,gameId,signal){
 const p=Object.hasOwn(CRITICAL_FIX_PROFILES,gameId)?CRITICAL_FIX_PROFILES[gameId]:null;
 if(!p)return {state:unavailable()};
 // Discovery only. Small synthetic/older images need not contain EXEC0. A
 // foreign pointer never grants normalization, and must still pass the core's
 // original whole-disc immutable hash.
 const raw=(24+Math.floor(p.offset/2048))*2352+16+p.offset%2048;
 if(blob.size<raw+4)return {state:unavailable()};
 signal?.throwIfAborted();
 const pointerBytes=await blob.slice(raw,raw+4).arrayBuffer();
 const pointer=new DataView(pointerBytes).getUint32(0);
 if(pointer!==p.loadBase+p.calc.offset&&pointer!==p.loadBase+p.display.offset)return {state:unavailable()};
 const file=(await locateIsoFiles(blob,signal,['0']))['0'];
 if(file.extentLba!==24||file.byteLength!==p.byteLength)return {state:unavailable()};
 const bytes=await readCdUserExtent(blob,file.extentLba,file.byteLength,{signal});
 return {file,bytes,state:inspectCriticalFix(bytes,gameId)};
}

// The standalone v0.4 disc offers the same switch in its battle-map settings
// (Y+START). That screen starts from a word of its own and writes the pointer
// when it closes, so both have to say the same. The word is in the resident block.
async function readIngameDefault(blob,signal){
 const resident=await readResidentBlock(blob,{signal}),enabled=resident&&residentCritical(resident.bytes);
 return enabled===null?null:{enabled,resident};
}

export async function inspectCriticalFixImage(blob,{gameId,signal,nightly=null}={}){
 const {state}=await readImage(blob,gameId,signal);
 if(nightly!=='solo'||!state.available)return state;
 const ingame=await readIngameDefault(blob,signal);
 return ingame?.enabled===state.enabled?state:unavailable();
}

export async function criticalFixImage(blob,{gameId,enabled,signal,nightly=null}={}){
 if(typeof enabled!=='boolean')unsupported();
 const {file,bytes,state}=await readImage(blob,gameId,signal);
 if(!state.available)unsupported();
 const ingame=nightly==='solo'?await readIngameDefault(blob,signal):null;
 if(nightly==='solo'&&ingame?.enabled!==state.enabled)unsupported();
 if(enabled===state.enabled)return Object.freeze({outputBlob:blob,changedSectors:Object.freeze([]),previouslyEnabled:state.enabled,enabled});
 const after=setCriticalFix(bytes,gameId,enabled);
 let written=await rewriteCdUserExtent(blob,file,after,{signal});
 if(ingame){
  const settings=await writeResidentBlock(written.outputBlob,ingame.resident,setResidentCritical(ingame.resident.bytes.slice(),enabled),{signal});
  written={...written,outputBlob:settings.outputBlob,changedSectors:Object.freeze([...written.changedSectors,...settings.changedSectors])};
 }
 // The shared sector writer validates checksums and exact payload read-back;
 // also require the resulting option state through the same narrow parser.
 const checked=await inspectCriticalFixImage(written.outputBlob,{gameId,signal,nightly});
 if(!checked.available||checked.enabled!==enabled||checked.identity!==state.identity)unsupported();
 return Object.freeze({...written,previouslyEnabled:state.enabled,enabled});
}
