// The dictionary of the current v0.4 discs: DIC.BIN and the EXEC cells that use it.
//
// Both discs hold the same six streams in the same 0x19000-byte window, in front
// of the name-editor overlays. The F-linked disc ships the window with our
// helpers and texts for the added units and ALICE ("shipped"); the standalone
// disc has the window without them ("plain"). The switch installs a third form,
// "heroes": the shipped one plus the list wrapper that names the eight default
// protagonists. The game's own catalog never lists them, on any version.
//
// The list always starts with the player's own protagonist and partner, pilots
// 303 and 302. The game takes that page's portrait from the pilot record, and
// with the first of the eight as protagonist the record of 303 says portrait 0,
// which is another character. "heroes" therefore also carries a chooser that
// passes the portrait of the protagonist the page describes. The switch as
// first published had the list wrapper alone ("listed"); such a disc reads as
// switched on and the next save completes it.
//
// Every form is rebuilt from the disc's own streams and must have its pinned
// hash. File length, LBA, the overlays behind the window and TSR never change.
import {compressTsr,decodeFramedLz,locateIsoFiles,readCdUserExtent,rewriteCdUserExtent} from './editor-core.mjs?v=20261113-alicecopies1&h=bb4a95a6';
import {restoreCompressionRecipe} from './editor-compression-recipe.mjs?v=20261113-alicecopies1&h=e3910f0a';
import {base64UrlToBytes,bytesEqual,dataView} from './editor-bytes.mjs?v=20261113-alicecopies1&h=5af34060';
import {sha256Hex} from './sha256.mjs?v=20261113-alicecopies1&h=0962fecf';
import {NIGHTLY_DICTIONARY_DATA} from './nightly-dictionary-data.mjs?v=20261113-alicecopies1&h=5840853a';

const STREAMS=6,HEADER=48,ALICE_CELL=399*4,NEAR=256,NEAR_MATCH=5,EXEC_BYTES=758232,DIC_BYTES=198656;
export const NIGHTLY_DICTIONARY=Object.freeze({
 extents:Object.freeze({solo:221896,linked:273172}),
 // The v0.4 page queue; both cells must be present before anything is hooked.
 queue:Object.freeze([[0x828ec,0x2029f000],[0x82bd4,0x2029f000]]),
 cells:Object.freeze([
  [0x8278c,0x06004cc8,s=>s.alice?0x2029f600:0x2029f200],
  [0x82790,0x06015ff4,()=>0x2029f240],
  [0x82824,0x06015ff4,()=>0x2029f240],
  [0x8282c,0x06014860,s=>s.slots?0x2029fc80:0x2029f500],
  [0x825e0,0x06015ebc,()=>0x2029f980],
  [0x82b10,0x06004cc8,s=>s.units?0x2029f640:0x06004cc8],
  [0xb7fe0,0x06085b54,s=>s.heroes?(s.alice?0x2029fc18:0x2029fc10):s.alice?0x2029f8c0:0x06085b54],
  [0xb7fe4,0x06085c28,s=>s.units?0x2029f800:0x06085c28],
  [0x81f20,0x2028c0c8,s=>s.alice||s.units?0x2029f780:0x2028c0c8],
 ].map(Object.freeze)),
});
function invalid(message='v0.4 도감의 연결 코드나 데이터가 확인된 내용과 다릅니다.'){throw Object.assign(Error(message),{code:'EDITOR_DICTIONARY_PORTRAIT_INVALID'});}

// EXEC ----------------------------------------------------------------------
const value=(cell,state)=>state.enabled?cell[2](state):cell[1];
// heroes = the list wrapper, slots = the portrait chooser for pilots 303 and 302.
const STATES=[{enabled:false,heroes:false,slots:false,alice:false,units:false},
 ...[[false,false],[true,false],[true,true]].flatMap(([heroes,slots])=>[false,true].flatMap(alice=>[false,true].map(units=>({enabled:true,heroes,slots,alice,units}))))].map(Object.freeze);
const formOf=state=>!state.enabled?'plain':!state.heroes?'shipped':state.slots?'heroes':'listed';
export function nightlyDictionaryExecState(exec){
 if(!(exec instanceof Uint8Array)||exec.length!==EXEC_BYTES)return null;
 const v=dataView(exec);
 if(NIGHTLY_DICTIONARY.queue.some(([at,target])=>v.getUint32(at)!==target))return null;
 return STATES.find(state=>NIGHTLY_DICTIONARY.cells.every(cell=>v.getUint32(cell[0])===value(cell,state)))??null;
}
export function setNightlyDictionaryExec(exec,state){
 if(!nightlyDictionaryExecState(exec))invalid();
 const out=exec.slice(),v=dataView(out);
 for(const cell of NIGHTLY_DICTIONARY.cells)v.setUint32(cell[0],value(cell,state));
 return out;
}

// DIC.BIN -------------------------------------------------------------------
// Six stored streams behind a table of self-relative start and end cells.
function splitWindow(bytes){
 const v=dataView(bytes),streams=[];let end=HEADER;
 for(let i=0;i<STREAMS;i++){
  const start=v.getUint32(i*8)+i*8,stop=v.getUint32(i*8+4)+i*8+4;
  if(start!==end||stop<=start||stop>bytes.length)invalid();
  streams.push(bytes.subarray(start,stop));end=stop;
 }
 if(bytes.subarray(end).some(Boolean))invalid();
 return streams;
}
function joinWindow(streams,length){
 if(HEADER+streams.reduce((n,s)=>n+s.length,0)>length)invalid('v0.4 도감 데이터가 정해진 저장 공간을 넘습니다.');
 const out=new Uint8Array(length),v=dataView(out);let at=HEADER;
 streams.forEach((stream,i)=>{v.setUint32(i*8,at-i*8);out.set(stream,at);at+=stream.length;v.setUint32(i*8+4,at-i*8-4);});
 return out;
}
// The shipped streams are cost-optimal. compressTsr makes the same choices; it
// only names another equal copy for some short references. The shipped packer
// takes the nearest copy that is as long as a short reference can use.
async function pack(raw,signal){
 const out=(await compressTsr(raw,{signal,completeNearMatches:true,maxMatchCandidates:8192})).slice();
 let cursor=0,flag=0,bits=0,at=0;
 const bit=()=>{if(!bits){flag=out[cursor++];bits=8;}return flag>>--bits&1;};
 while(at<=raw.length){
  if(bit()){cursor++;at++;continue;}
  if(bit()){const code=out[cursor]<<8|out[cursor+1];cursor+=2;let length=(code&7)+2;
   if(length===2){const extra=out[cursor++];if(!extra)return out;length=extra+1;}
   at+=length;continue;}
  const length=(bit()<<1|bit())+2;let best=0,distance=0;
  for(let d=1;d<=NEAR&&d<=at&&best<NEAR_MATCH;d++){
   let n=0;while(n<NEAR_MATCH&&at+n<raw.length&&raw[at-d+n]===raw[at+n])n++;
   if(n>best){best=n;distance=d;}
  }
  if(best<length)invalid();
  out[cursor++]=NEAR-distance;at+=length;
 }
 invalid();
}
const decode=stream=>{const r=decodeFramedLz(stream,0x10000);if(r.streamEnd!==stream.length)invalid();return r.output;};
// Our bytes go only where the section is still zero.
function put(section,segments){
 for(const [at,text] of segments){
  const bytes=base64UrlToBytes(text);
  if(at+bytes.length>section.length||section.subarray(at,at+bytes.length).some(Boolean))invalid();
  section.set(bytes,at);
 }
 return section;
}
const withTail=(raw,segments,data)=>{if(raw.length!==data.tailStart)invalid();const out=new Uint8Array(data.sectionBytes);out.set(raw);return put(out,segments);};
// Pilot 399 reads its voice actor from cell 399 of the first section. The stock
// cell points at the first string, directly behind the table.
function withAliceVoice(raw,data){
 const text=base64UrlToBytes(data.aliceVoice),out=new Uint8Array(raw.length+text.length);out.set(raw);out.set(text,raw.length);
 dataView(out).setUint32(ALICE_CELL,raw.length-ALICE_CELL);return out;
}
function plainSections(sections,form,data){
 if(form==='plain')return sections;
 const [voice,persons,robots,lines]=sections,first=voice.slice(0,data.originalRaw[0]);dataView(first).setUint32(ALICE_CELL,4);
 return [first,persons.slice(0,data.originalRaw[1]),robots.slice(0,data.originalRaw[2]),lines];
}
// `bytes` may be in any of the forms. The caller checks the hash.
export async function composeNightlyDictionaryWindow(bytes,form,data=NIGHTLY_DICTIONARY_DATA,{signal,from='plain'}={}){
 const streams=splitWindow(bytes),plain=plainSections(streams.slice(0,4).map(decode),from,data);let next;
 if(form==='plain'){
  const stock=new Map(data.stockTokens.map(([i,recipe,last])=>[i,[base64UrlToBytes(recipe),last]]));
  next=[restoreCompressionRecipe(plain[0],...stock.get(0)),await pack(plain[1],signal),await pack(plain[2],signal),restoreCompressionRecipe(plain[3],...stock.get(3))];
 }else{
  const persons=withTail(plain[1],data.persons,data);if(form!=='shipped')put(persons,form==='heroes'?[data.heroList,data.slotPortrait]:[data.heroList]);
  next=await Promise.all([withAliceVoice(plain[0],data),persons,withTail(plain[2],data.robots,data),plain[3]].map(section=>pack(section,signal)));
 }
 return joinWindow([...next,...streams.slice(4)],data.windowBytes);
}
export function nightlyDictionaryWindowForm(bytes){
 const sha256=bytes instanceof Uint8Array&&bytes.length===NIGHTLY_DICTIONARY_DATA.windowBytes?sha256Hex(bytes):null;
 return Object.keys(NIGHTLY_DICTIONARY_DATA.windows).find(form=>NIGHTLY_DICTIONARY_DATA.windows[form]===sha256)??null;
}

// Image ---------------------------------------------------------------------
// off = what this disc ships with.
const OFF={solo:'plain',linked:'shipped'};
async function readImage(blob,{signal}={}){
 const files=await locateIsoFiles(blob,signal,['0','DIC.BIN']),exec=files['0'],dic=files.dic;
 const disc=Object.keys(NIGHTLY_DICTIONARY.extents).find(name=>NIGHTLY_DICTIONARY.extents[name]===dic?.extentLba);
 if(!disc||dic.byteLength!==DIC_BYTES||exec?.extentLba!==24||exec.byteLength!==EXEC_BYTES)return null;
 const window={...dic,byteLength:NIGHTLY_DICTIONARY_DATA.windowBytes};
 const [execBytes,slot]=await Promise.all([exec,window].map(file=>readCdUserExtent(blob,file.extentLba,file.byteLength,{signal})));
 const state=nightlyDictionaryExecState(execBytes),form=nightlyDictionaryWindowForm(slot);
 // A hook without the data it jumps into would run zeros; both must agree.
 if(!state||form!==formOf(state)||!state.heroes&&form!==OFF[disc]||disc==='linked'&&!(state.alice&&state.units))return null;
 return {disc,exec,execBytes,window,slot,state,form};
}
// `outdated` is present only on a disc that has the switch in its first form.
export async function inspectNightlyDictionaryImage(blob,options={}){
 const image=await readImage(blob,options);
 return image?Object.freeze({available:true,enabled:image.state.heroes,alice:image.state.alice,units:image.state.units,...(image.form==='listed'?{outdated:true}:{})})
  :Object.freeze({available:false,enabled:false});
}
// alice/units name what this very export really installs. The F-linked disc has
// both, whatever the caller says.
export async function changeNightlyDictionaryImage(blob,{enabled=false,alice=false,units=false,signal}={}){
 const image=await readImage(blob,{signal});
 if(!image){if(enabled)invalid();return {outputBlob:blob,changedSectors:[],previous:null};}
 const {disc,state}=image,previous=state,linked=disc==='linked';
 const want=enabled?{enabled:true,heroes:true,slots:true,alice:linked||alice,units:linked||units}
  :linked?{enabled:true,heroes:false,slots:false,alice:true,units:true}:STATES[0];
 const form=enabled?'heroes':OFF[disc],exec=setNightlyDictionaryExec(image.execBytes,want);
 let outputBlob=blob;const changedSectors=[];
 const write=async(file,bytes)=>{const r=await rewriteCdUserExtent(outputBlob,file,bytes,{signal});outputBlob=r.outputBlob;changedSectors.push(...r.changedSectors);};
 if(form!==image.form)await write(image.window,await composeNightlyDictionaryWindow(image.slot,form,undefined,{signal,from:image.form}));
 if(!bytesEqual(exec,image.execBytes))await write(image.exec,exec);
 if(changedSectors.length){
  const checked=await readImage(outputBlob,{signal});
  if(checked?.form!==form||outputBlob.size!==blob.size||Object.keys(want).some(key=>checked.state[key]!==want[key]))invalid();
 }
 return {outputBlob,changedSectors,previous};
}
