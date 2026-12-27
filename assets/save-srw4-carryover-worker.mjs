import {WITH_F_CREDITS_SIZE} from './nightly-ending-layout.mjs?v=20261113-alicecopies1&h=a80d5868';
import {inspectPatchedImage,isLatestEditorBase,PRODUCTION_TRUST} from './editor-core.mjs?v=20261113-alicecopies1&h=7c93f4f5';
import {openSave} from './save-core.mjs?v=20261113-alicecopies1&h=adc1bca1';

const looksLikeFile=(value,max)=>value instanceof Blob&&value.size>0&&value.size<=max;
const DEFAULT_RELEASE=Object.freeze({'srwf-f':'srwf-f-20260928-v0-5-a','srwf-final':'srwf-final-20261005-v0-3-c'});

function descriptorFor(blob,gameId){
  // Bind to the existing production trust, never to caller-supplied digests or
  // an editor tab's unsaved view. Prefer the canonical family default.
  const candidates=Object.entries(PRODUCTION_TRUST.targets).filter(([hash,d])=>d.gameId===gameId&&d.size===blob.size&&isLatestEditorBase(gameId,hash)&&d.kind!=='stock');
  const chosen=candidates.find(([,d])=>d.releaseId===DEFAULT_RELEASE[gameId])??candidates[0];
  if(!chosen)throw Error('지원하는 최신 공개 패치에서 내보낸 BIN이 아닙니다.');
  return {gameId,targetSize:blob.size,targetSha256:chosen[0],imageKind:'local'};
}
// The readers say what is wrong in English and in their own terms. The player
// gets one plain sentence about the file; a file that cannot be read says so.
const korean=error=>/[가-힣]/.test(error?.message??'');
const unreadable=error=>['NotReadableError','NotFoundError','NotAllowedError'].includes(error?.name)||error?.code==='EDITOR_IMAGE_READ_FAILED';
const stopped=error=>error?.name==='AbortError'||unreadable(error);
function refusal(error,message){
  if(error?.name==='AbortError'||korean(error))return error;
  return Error(unreadable(error)?'파일을 끝까지 읽지 못했습니다. 저장 장치 연결을 확인하고 파일을 다시 골라 주세요.':message,{cause:error});
}
async function readCatalog(blob,gameId){
  let view;
  try{({view}=await inspectPatchedImage(blob,descriptorFor(blob,gameId)));}
  catch(error){throw refusal(error,gameId==='srwf-f'
    ?'F BIN을 확인하지 못했습니다. 최신 F v0.5에 제4차 기체를 넣어 이 사이트에서 저장한 BIN을 골라 주세요. 원본 파일은 바뀌지 않았습니다.'
    :'완결편 BIN을 확인하지 못했습니다. 이 사이트에서 저장한 v0.3 또는 v0.4 BIN을 골라 주세요. 원본 파일은 바뀌지 않았습니다.');}
  if(typeof view.srw4Installed?.aliceEnabled!=='boolean')throw Error('두 게임 모두 제4차 연동을 적용해 저장한 BIN이어야 합니다.');
  const {targetHash,srw4Installed,units,weapons,partNames}=view;
  // No original disc/blob, glyph buffers, or unrelated views retained here.
  return {gameId,targetHash,srw4Installed,units,weapons,partNames};
}
// A v0.4 image proves itself through the same opener as the editor, edited or
// not. The F-linked images of older builds hold other tables, and the opener
// can stop at any of them: whatever it says of such an image, the reader of all
// linked builds decides.
const NIGHTLY_SIZES=Object.freeze({linked:644650272,solo:522435648});
export async function readReceivingCatalog(blob){
 if(blob.size===WITH_F_CREDITS_SIZE){
  const {splitEnding}=await import('./nightly-credits.mjs?v=20261113-alicecopies1&h=7b2e144b');
  blob=(await splitEnding(blob)).core;
 }
 if(!Object.values(NIGHTLY_SIZES).includes(blob.size))return readCatalog(blob,'srwf-final');
 const [{inspectNightlyEditorImage},{hashNightlyBlob}]=await Promise.all([
  import('./nightly-editor-trust.mjs?v=20261113-alicecopies1&h=9a93914f'),import('./nightly-linked-trust.mjs?v=20261113-alicecopies1&h=da48faae')]);
 let view;
 try{({view}=await inspectNightlyEditorImage(blob,{sha256:await hashNightlyBlob(blob)}));}
 catch(error){
  if(stopped(error))throw refusal(error);
  if(blob.size!==NIGHTLY_SIZES.linked)throw Error('최신 v0.4에서 저장한 완결편 BIN이 아닙니다. 롬 에디터에서 최신 v0.4로 옮겨 저장한 뒤 다시 선택하세요.',{cause:error});
  const {readNightlyCarryoverCatalog}=await import('./nightly-carryover-catalog.mjs?v=20261113-alicecopies1&h=9525325f');
  try{return await readNightlyCarryoverCatalog(blob);}
  catch(reason){throw stopped(reason)?refusal(reason):Error('완결편 BIN을 확인하지 못했습니다. 이 사이트에서 만들거나 저장한 v0.4 F 연동 BIN을 그대로 골라 주세요. 원본 파일은 바뀌지 않았습니다.',{cause:reason});}
 }
 // The F-linked disc holds the units with or without their own stages.
 const srw4Installed=view.linkedDisc?{aliceEnabled:view.alice.enabled&&view.alice.crew.enabled}:view.srw4Installed;
 if(typeof srw4Installed?.aliceEnabled!=='boolean')throw Error('완결편 BIN에 제4차 기체가 없습니다. 롬 에디터 → 기타에서 제4차 ROM을 연결해 저장한 BIN을 선택하세요.');
 const {targetHash,units,weapons,partNames}=view;
 return {gameId:'srwf-final',targetHash,srw4Installed,units,weapons,partNames};
}
// Shared with the private end-to-end runner, without relaxing the browser's
// production disc verification or accepting an externally prepared catalog.
export async function prepareSrw4Carryover({fDisc,finalDisc,save:saveFile},{onProgress=()=>{}}={}){
  if(!looksLikeFile(fDisc,900*1024*1024)||!looksLikeFile(finalDisc,900*1024*1024)
    ||!looksLikeFile(saveFile,0x800000))throw Error('F BIN, 완결편 BIN, F 클리어 일반 저장 파일을 모두 선택하세요.');
  const save=await openSave(new Uint8Array(await saveFile.arrayBuffer()));
  const slots=Object.freeze(save.list().filter(r=>r.gameId==='srwf-f'&&r.editable&&r.completedEpisode===34&&r.nextScenarioIndex===73)
    .map(r=>Object.freeze({key:r.key,name:r.name,totalTurns:r.totalTurns,dateMinutes:r.dateMinutes})));
  if(!slots.length)throw Error('이 파일에는 승계할 수 있는 F 34화 완료 일반 저장이 없습니다.');
  onProgress('F의 제4차 연동 BIN 검증 중…');
  const source=await readCatalog(fDisc,'srwf-f');
  onProgress('완결편의 제4차 연동 BIN 검증 중…');
  const target=await readReceivingCatalog(finalDisc);
  const keys=new Set(slots.map(r=>r.key));
  return Object.freeze({slots,async build(key){
    if(!keys.has(key))throw Error('확인한 F 클리어 슬롯을 다시 선택하세요.');
    return {...await save.exportSrw4CarryoverCopy(key,source,target),format:save.format};
  }});
}


// Optional save companion for the existing BIN/CUE output, not a rewrite
// of the selected save. General saves and unrelated slots are not exported.
export async function prepareAutomaticCarryover({fDisc,finalDisc,save:saveFile},{onProgress=()=>{}}={}){
 if(!looksLikeFile(saveFile,0x800000)||!looksLikeFile(fDisc,900*1024*1024)||!looksLikeFile(finalDisc,900*1024*1024))
  throw Error('4차 연동된 F BIN과 F 클리어 세이브를 확인해 주세요.');
 const model=await openSave(new Uint8Array(await saveFile.arrayBuffer()));
 const clear=model.list().filter(r=>r.gameId==='srwf-f'&&r.editable&&r.completedEpisode===34&&r.nextScenarioIndex===73);
 if(!clear.length)return Object.freeze({slots:[],build:null});
 onProgress('F의 4차 연동 BIN 확인 중…');
 const source=await readCatalog(fDisc,'srwf-f');
 const linkedIds=new Set(source.units.filter(r=>r.srw4Native===true).map(r=>r.recordIndex));
 const linked=clear.filter(r=>r.units.some(unit=>linkedIds.has(unit.id)));
 if(!linked.length)return Object.freeze({slots:[],build:null});
 onProgress('저장할 완결편 BIN에서 4차 기체 확인 중…');
 const target=await readReceivingCatalog(finalDisc);
 const slots=Object.freeze(linked.map(({key,name,totalTurns})=>Object.freeze({key,name,totalTurns})));
 const keys=new Set(slots.map(row=>row.key));
 return Object.freeze({slots,async build(key){
  if(!keys.has(key))throw Error('확인한 4차 연동 클리어 슬롯만 옮길 수 있습니다.');
  return {...await model.exportSrw4CarryoverCopy(key,source,target),format:model.format};
 }});
}

let ready=null,busy=false;
if(typeof self!=='undefined')self.addEventListener('message',async({data})=>{
  if(busy||!data||!['PREPARE','EXPORT','AUTO'].includes(data.type))return;
  busy=true;
  try{
    if(data.type==='PREPARE'){
      ready=null;
      ready=await prepareSrw4Carryover(data,{onProgress:message=>self.postMessage({type:'PROGRESS',message})});
      self.postMessage({type:'READY',slots:ready.slots});
    }else if(data.type==='AUTO'){
      ready=null;
      ready=await prepareAutomaticCarryover(data,{onProgress:message=>self.postMessage({type:'PROGRESS',message})});
      if(!ready.slots.length)self.postMessage({type:'NO_LINKED_SAVE'});
      else if(ready.slots.length===1){
        const result=await ready.build(ready.slots[0].key);
        self.postMessage({type:'COMPLETE',...result},[result.bytes.buffer]);
      }else self.postMessage({type:'READY',slots:ready.slots});
    }else{
      if(!ready)throw Error('두 BIN과 F 클리어 저장을 다시 확인하세요.');
      const result=await ready.build(data.key);
      self.postMessage({type:'COMPLETE',...result},[result.bytes.buffer]);
    }
  }catch(error){
    self.postMessage({type:'ERROR',scope:data.type,message:refusal(error,'승계용 복사본을 만들지 못했습니다. 원본 파일은 바뀌지 않았습니다. 고른 파일을 확인한 뒤 다시 시도해 주세요.').message});
  }finally{busy=false;}
});
