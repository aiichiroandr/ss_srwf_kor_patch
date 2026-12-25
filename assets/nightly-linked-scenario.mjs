// The F-linked v0.4 disc carries both campaigns in one scenario archive and one
// map archive. The editor's verified Final tables (labels, roster, event and
// objective pins) are keyed by the position of a body in the standalone
// archive, so the Final half is presented in exactly that shape and the edited
// result is carried back body by body. F bodies and F maps are never exposed.
import {compressTsr,decodeFramedLz,repackTsr} from './editor-core.mjs?v=20261113-alicecopies1&h=749798b6';
import {readScenarioArchive} from './editor-scenario-archive.mjs?v=20261113-alicecopies1&h=c45d5709';
import {normalizeSrw4StartScenario} from './editor-srw4-start-image.mjs?v=20261113-alicecopies1&h=d8164527';
import {LINKED_BODIES,pinnedLabelScope} from './nightly-scenario-labels.mjs?v=20261113-alicecopies1&h=8e0ce8ff';
import {bytesEqual as same,dataView} from './editor-bytes.mjs?v=20261113-alicecopies1&h=5af34060';
import {sha256Hex} from './sha256.mjs?v=20261113-alicecopies1&h=0962fecf';

const gameId='srwf-final',SLOTS=200,DIRECTORY=SLOTS*8,FIRST_FINAL=74,PLACEHOLDER=1;
// One fixed span per projected body: the projection depends on the decoded
// contents only, never on where a personal image happens to store a body.
const SPAN=0x8000;
const MAPS=Object.freeze({all:238,final:127}),BANKS=Object.freeze({all:45,final:24});
function fail(message,code='EDITOR_SCENARIO_INVALID',details){throw Object.assign(Error(message),{code,...(details?{details}:{})});}
const align=value=>(value+3)&~3;
const read=bytes=>readScenarioArchive(bytes,gameId);

// Slots 1-73 share one body on the standalone disc. Here it is a script whose
// fourteen entry points all stop at once.
let placeholder=null;
function placeholderStream(){
 placeholder??=(async()=>{
  const decoded=new Uint8Array(108).fill(0xe9,104),view=dataView(decoded);
  for(let i=0;i<14;i++)view.setInt32(i*4,104-i*4);
  return compressTsr(decoded);
 })();
 return placeholder;
}
// Position in the standalone archive -> body of the linked archive.
export function linkedFinalBodies(archive){
 const order=[archive.bodies[archive.slots[0]],null];
 for(const body of archive.bodies){
  const final=body.slots.filter(slot=>slot>=FIRST_FINAL).length;
  if(final&&final!==body.slots.length||body.slots.includes(0)&&body.slots.length!==1)fail('F·완결편 시나리오가 한 본문을 함께 씁니다.');
  if(final)order.push(body);
 }
 return order;
}
export async function projectLinkedScenario(bytes,{signal}={}){
 // Adding the Fourth units extends four Final scripts; the editor reads them
 // without that extension and never writes over it.
 const start=await normalizeSrw4StartScenario(bytes,{gameId,signal});
 const archive=read(start.bytes),order=linkedFinalBodies(archive),empty=await placeholderStream();
 const output=new Uint8Array(DIRECTORY+order.length*SPAN),view=dataView(output);
 order.forEach((body,index)=>{
  const at=DIRECTORY+index*SPAN,stream=body?body.compressed.subarray(0,body.streamEnd):empty;
  if(stream.length>SPAN)fail('시나리오 본문이 확인된 크기보다 큽니다.');
  output.set(stream,at);
  const slots=body?body.slots:Array.from({length:FIRST_FINAL-1},(_,i)=>i+1);
  for(const slot of slots){view.setUint32(slot*8,at-slot*8);view.setUint32(slot*8+4,at+SPAN-slot*8);}
 });
 return {bytes:output,config:start.config};
}
// What must never change: which slot owns which body, and every F body. `shipped`
// holds the shipped form of the bodies that the ALICE setting changes.
export function linkedScenarioDigest(bytes,shipped=new Map()){
 const archive=read(bytes);
 return sha256Hex(new TextEncoder().encode(JSON.stringify([archive.slots,
  archive.bodies.filter(body=>body.slots.every(slot=>slot>0&&slot<FIRST_FINAL)).map(body=>[body.physicalIndex,sha256Hex(shipped.get(body.physicalIndex)??body.decoded)])])));
}

const smaller=(a,b)=>!a||b.length<a.length?b:a;
async function pack(decoded,stored,limit,signal){
 let packed=(await repackTsr(stored,decoded,{signal}))?.bytes??null;
 for(const maxMatchCandidates of [64,1024]){
  if(packed&&packed.length<=limit)break;
  packed=smaller(packed,await compressTsr(decoded,{signal,completeNearMatches:true,maxMatchCandidates}));
 }
 if(!same(decodeFramedLz(packed,SPAN*8).output,decoded))fail('시나리오 압축을 다시 읽은 결과가 다릅니다.');
 return packed;
}
// Stores new contents for some bodies. A stream that outgrows its span by a few
// bytes moves the start of the bodies behind it until their own spare bytes, or
// a tighter compression of them, absorb the growth. The file keeps its length.
export async function storeScenarioBodies(source,changes,{signal,onProgress}={}){
 const archive=read(source),output=source.slice(),view=dataView(output),rows=[];
 let cursor=DIRECTORY,done=0;
 for(const body of archive.bodies){
  signal?.throwIfAborted();
  const wanted=changes.get(body.physicalIndex),start=Math.max(body.start,align(cursor)),room=body.end-start;
  if(!wanted&&start===body.start){cursor=body.end;continue;}
  let stream=wanted?await pack(wanted,body.compressed,room,signal):body.compressed.subarray(0,body.streamEnd);
  if(!wanted&&stream.length>room)stream=smaller(stream,await pack(body.decoded,body.compressed,room,signal));
  const end=Math.max(body.end,start+stream.length);
  if(end>source.length)fail('바꾼 시나리오가 F 연동판의 시나리오 저장 공간을 넘습니다. 배치나 조건 변경 수를 줄여 주세요.',
   'EDITOR_SCENARIO_GROWTH_UNSUPPORTED',{physicalIndex:body.physicalIndex,packedBytes:stream.length,slotBytes:room});
  output.fill(0,Math.min(cursor,start),end);output.set(stream,start);
  for(const slot of body.slots){view.setUint32(slot*8,start-slot*8);view.setUint32(slot*8+4,end-slot*8);}
  if(wanted){
   rows.push({slots:body.slots,usedBytes:stream.length,limitBytes:end-start});
   onProgress?.({phase:'scenario-compress',processed:++done,total:changes.size});
  }
  cursor=end;
 }
 const checked=read(output);
 if(checked.bodies.length!==archive.bodies.length||!same(checked.slots,archive.slots))fail('저장한 시나리오 목록이 원래 목록과 다릅니다.');
 for(const [i,body] of archive.bodies.entries())if(!same(checked.bodies[i].decoded,changes.get(i)??body.decoded))fail('저장한 시나리오를 다시 읽은 결과가 다릅니다.');
 return {bytes:output,rows};
}
// Carries the edited projection back onto the stored archive.
export async function storeLinkedScenario(stored,before,after,options={}){
 const archive=read(stored),order=linkedFinalBodies(archive),old=read(before),next=read(after),changes=new Map();
 if(old.bodies.length!==order.length||next.bodies.length!==order.length)fail('F 연동 시나리오의 본문 수가 다릅니다.');
 order.forEach((body,index)=>{
  const from=old.bodies[index].decoded,to=next.bodies[index].decoded;
  if(same(from,to))return;
  if(!body||index===PLACEHOLDER)fail('F 시나리오는 편집할 수 없습니다.');
  if(same(body.decoded,from)){changes.set(body.physicalIndex,to);return;}
  // A script that also grants the Fourth units: only in-place values can change.
  if(from.length!==to.length)fail('제4차 기체를 편성하는 시나리오에는 이 조건 변경을 저장할 수 없습니다.','NIGHTLY_LINKED_SCENARIO_UNSUPPORTED',{physicalIndex:index});
  const wanted=body.decoded.slice();
  for(let at=0;at<from.length;at++)if(from[at]!==to[at]){
   if(body.decoded[at]!==from[at])fail('제4차 기체를 편성하는 부분과 겹치는 변경은 저장할 수 없습니다.','NIGHTLY_LINKED_SCENARIO_UNSUPPORTED',{physicalIndex:index});
   wanted[at]=to[at];
  }
  changes.set(body.physicalIndex,wanted);
 });
 return storeScenarioBodies(stored,changes,options);
}

// The Final members come first and keep the standalone order and bytes; only
// the directory in front of them is longer.
function finalPart(bytes,{all,final}){
 const input=dataView(bytes),shift=(all-final)*8;
 let end=0;
 for(let i=0;i<final*2;i++)end=Math.max(end,(i>>1)*8+(i&1)*4+input.getUint32(i*4));
 if(bytes.length<=all*8||end<=all*8||end>bytes.length)fail('F 연동 지도 묶음의 구성이 다릅니다.','EDITOR_MAP_INVALID');
 return {shift,end};
}
export function projectLinkedMembers(bytes,counts){
 const {shift,end}=finalPart(bytes,counts),output=new Uint8Array(end-shift),input=dataView(bytes),view=dataView(output);
 for(let i=0;i<counts.final*2;i++)view.setUint32(i*4,input.getUint32(i*4)-shift);
 output.set(bytes.subarray(counts.all*8,end),counts.final*8);
 return output;
}
export const projectLinkedMaps=bytes=>projectLinkedMembers(bytes,MAPS);
export const projectLinkedBanks=bytes=>projectLinkedMembers(bytes,BANKS);
export function storeLinkedMaps(stored,before,after,counts=MAPS){
 const {end}=finalPart(stored,counts),head=counts.final*8;
 if(!same(projectLinkedMembers(stored,counts),before)||after.length!==before.length||!same(after.subarray(0,head),before.subarray(0,head)))
  fail('F 연동 지도 묶음이 열었을 때와 다릅니다.','EDITOR_MAP_INVALID');
 const output=stored.slice();
 output.set(after.subarray(head),counts.all*8);
 if(!same(projectLinkedMembers(output,counts),after)||!same(output.subarray(end),stored.subarray(end)))fail('저장한 지도를 다시 읽은 결과가 다릅니다.','EDITOR_MAP_INVALID');
 return output;
}
export function linkedMapDigest(bytes){
 const {end}=finalPart(bytes,MAPS),pinned=new Uint8Array(MAPS.all*8+bytes.length-end);
 pinned.set(bytes.subarray(0,MAPS.all*8));pinned.set(bytes.subarray(end),MAPS.all*8);
 return sha256Hex(pinned);
}
// Two Final stages carry a small v0.4 correction, so their pins differ from the
// standalone disc. Chapter names and the row identities stored in presets keep
// working through the standalone pins.
export function linkedLabelProfile(scope){
 const scenarioLabelScopes=pinnedLabelScope(scope,LINKED_BODIES),bodies=scenarioLabelScopes.scenario.bodies;
 const legacyDeploymentBodies=Object.fromEntries(Object.keys(LINKED_BODIES).filter(index=>bodies[index]!==scope.scenario.bodies[index])
  .map(index=>[index,bodies[index].immutableDecodedSha256]));
 return Object.freeze({scenarioScopes:scope,scenarioLabelScopes,legacyDeploymentBodies});
}
