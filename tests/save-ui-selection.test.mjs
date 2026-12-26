import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import test from 'node:test';
import {FakeElement,installFakeDom,loadHtml} from './helpers/fake-dom.mjs';
import {syntheticSave} from './helpers/synthetic-save.mjs';
import {saveChecksum} from '../assets/save-core.mjs';
import {createSaveEditor} from '../assets/save-ui.mjs';

const flush=()=>new Promise(resolve=>setImmediate(resolve));
const image={image:{width:1,height:1,pixels:new Uint8ClampedArray([4,8,12,255])}};

async function openUnits(t,preview,{fourth=false}={}){
  const doc=installFakeDom();
  loadHtml(doc,await readFile(new URL('../index.html',import.meta.url),'utf8'));
  Object.defineProperty(FakeElement.prototype,'parentElement',{configurable:true,get(){return this.parentNode;}});
  globalThis.requestAnimationFrame=fn=>{queueMicrotask(fn);return 1;};
  const before=globalThis.ImageData;
  globalThis.ImageData=class {constructor(data,width,height){Object.assign(this,{data,width,height});}};
  t.after(()=>{globalThis.ImageData=before;});
  const $=id=>doc.getElementById(id);
  $('saveRecordList').clientHeight=250;
  $('saveUnitFields').clientHeight=380;
  const c={verified:true,gameId:'srwf-final',sessionToken:'one',revision:1,
    pilots:[{recordIndex:74,name:'아무로'}],
    units:[{recordIndex:47,name:'단바인'},{recordIndex:432,name:'Ex-S건담'}]
      .map(row=>({...row,hp:3000,en:100,partSlots:2,recordKind:'regular',saveUnitKind:0,saveUnitForm:0})),
    preview:(kind,id,options)=>kind==='unit'?preview(id,options):null};
  if(fourth)c.units=[c.units[0],...Array.from({length:7},(_,i)=>({
    recordIndex:430+i,name:'',recordKind:'unused-filler',partSlots:1,
  }))];
  const fixture=syntheticSave({completedCounter:36}),bytes=new DataView(fixture.payload.buffer);
  // A ridden unit and a second copy with another upgrade level. Only the save
  // slot, not the type number or pilot ID, identifies the editable copy.
  const ids=fourth?[47,432,430,434,435,436]:[47,432,432];
  for(const [slot,id] of ids.entries()){
    const start=0x100+30*slot;
    bytes.setUint16(start,id);
    bytes.setUint16(start+3,slot<<7);
    bytes.setUint8(start+15,slot===1?0:255);
    bytes.setUint8(start+16,255);
    if(fourth&&id===432)fixture.payload.set([14,3],start+17);
  }
  bytes.setUint32(0,saveChecksum(fixture.payload));
  fixture.payloadPositions.forEach((pos,index)=>fixture.raw[pos]=fixture.payload[index]);
  const editor=createSaveEditor(()=>c);
  await editor.load({name:'save.bcr',size:fixture.raw.length,arrayBuffer:async()=>fixture.raw.buffer});
  $('saveUnitTab').click();
  await flush();
  return {$,c,editor,select:i=>$('saveRecordList').children[i].click(),
    hp:()=>$('saveUnitFields').querySelector('output').textContent,
    plus:()=>$('saveUnitFields').querySelectorAll('button')[1]};
}

test('selecting a unit updates its slot, title and controls immediately, before the image arrives',async t=>{
  let late;
  const {$,select,hp}=await openUnits(t,id=>id===432?new Promise(resolve=>{late=resolve;}):image);
  const canvas=$('saveUnitImage'),first=$('saveRecordList').children[0];
  assert.equal($('saveRecordTitle').textContent,'단바인');
  assert.equal(canvas.hidden,false);
  const option=$('saveAddUnitSelect').children[0];
  assert.ok(option);
  select(1);
  assert.equal($('saveRecordList').children[0],first);
  assert.equal($('saveAddUnitSelect').children[0],option);
  assert.equal(first.getAttribute('aria-pressed'),'false');
  assert.equal($('saveRecordList').children[1].getAttribute('aria-pressed'),'true');
  assert.equal($('saveRecordTitle').textContent,'Ex-S건담');
  assert.equal($('saveSelectedSlot').textContent,'저장 칸 1 · ID 432');
  assert.equal(hp(),'1 / 5단');
  assert.equal(canvas.hidden,true);
  assert.equal(canvas.getAttribute('aria-label'),null);
  await flush();
  select(0);
  await flush();
  late(null);
  await flush();
  assert.equal(canvas.hidden,false);
  assert.equal($('saveUnitImageNote').textContent,'단바인');
  assert.equal($('saveSelectedSlot').textContent,'저장 칸 0 · ID 47');
});

test('detached upgrades and parts cannot change a previously selected copy or a new session',async t=>{
  const {$,select,editor,plus,hp,c}=await openUnits(t,()=>null);
  select(1);
  const oldButton=plus();
  select(2);
  assert.equal(hp(),'2 / 5단');
  oldButton.click();
  assert.equal(editor.hasUnsavedEdits(),false);
  plus().click();
  assert.equal(hp(),'3 / 5단');
  assert.match($('saveChanges').textContent,/칸 2.*HP 개조 2 → 3/);
  select(1);
  assert.equal(hp(),'1 / 5단');
  $('saveUnitPartsTab').click();
  const oldPart=$('saveUnitFields').querySelector('select');
  select(2);
  oldPart.value='4';oldPart.dispatchEvent({type:'change'});
  assert.doesNotMatch($('saveChanges').textContent,/장착 파츠/);
  const current=$('saveUnitFields').querySelector('select');
  current.value='2';current.dispatchEvent({type:'change'});
  assert.match($('saveChanges').textContent,/칸 2.*장착 파츠 1칸 0 → 2/);
  c.sessionToken='two';
  current.value='3';current.dispatchEvent({type:'change'});
  assert.doesNotMatch($('saveChanges').textContent,/장착 파츠 1칸 0 → 3/);
});

test('a missing canvas context cannot leave the previous unit active or block the second preview',async t=>{
  const {$,select,hp}=await openUnits(t,()=>image);
  const canvas=$('saveUnitImage');
  canvas.getContext=()=>null;
  select(1);
  await flush();
  assert.equal(canvas.hidden,true);
  assert.equal($('saveUnitImageNote').textContent,'그림을 읽지 못했습니다');
  assert.equal($('saveSelectedSlot').textContent,'저장 칸 1 · ID 432');
  assert.equal(hp(),'1 / 5단');
  assert.equal($('savePilotImageNote').textContent,'지정된 그림 없음');
});

test('a pre-link save shows the correct preview and both saved parts, without writing against the empty slot',async t=>{
  const requests=[];
  const {$,select,editor,plus}=await openUnits(t,(id,options)=>{requests.push([id,options]);return image;},{fourth:true});
  select(1);
  await flush();
  assert.equal($('saveRecordTitle').textContent,'Ex-S건담');
  assert.deepEqual(requests.at(-1),[432,{unitPreset:'ex-s-gundam'}]);
  assert.equal($('saveUnitImage').hidden,false);
  assert.match($('saveSelectedSlot').textContent,/읽기 전용/);
  assert.equal(plus().disabled,true);
  $('saveUnitPartsTab').click();
  const parts=Array.from($('saveUnitFields').querySelectorAll('select'));
  assert.deepEqual(parts.map(p=>[p.value,p.disabled]),[['14',true],['3',true]]);
  parts[0].value='1';
  parts[0].dispatchEvent({type:'change'});
  assert.equal(editor.hasUnsavedEdits(),false);
});
