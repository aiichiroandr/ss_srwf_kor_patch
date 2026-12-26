import assert from 'node:assert/strict';
import test from 'node:test';
import {fourthSaveReference} from '../assets/save-ui.mjs';
import {checkSaveBytes,repairSaveBytes} from '../assets/save-check.mjs';
import {syntheticSave} from './helpers/synthetic-save.mjs';

const gameId='srwf-final',base=[430,432,434,435,436];
const filler=()=>Array.from({length:7},(_,i)=>({recordIndex:430+i,name:'',recordKind:'unused-filler',partSlots:1}));
const slot=ids=>({gameId,units:ids.map(id=>({id}))});

test('a matching five-unit Fourth roster identifies either form without promoting any filler to an editable unit',()=>{
  const c={gameId,units:filler()},before=structuredClone(c);
  const ids=[431,433,434,435,436];
  assert.deepEqual(base.map(id=>fourthSaveReference(c,slot(base),id)?.name),['S건담','Ex-S건담','서바인','즈와우스','블러드 템플']);
  assert.deepEqual(ids.map(id=>fourthSaveReference(c,slot(ids),id)?.id),
    ['s-g-cruiser','g-cruiser','sirbine','zwauss','blood-temple']);
  assert.equal(fourthSaveReference(c,slot(ids),432),null);
  assert.equal(fourthSaveReference(c,slot([432]),432),null);
  assert.equal(fourthSaveReference({...c,gameId:'srwf-f'},slot(base),432),null);
  assert.equal(fourthSaveReference(c,{...slot(base),gameId:'srwf-f'},432),null);
  assert.deepEqual(c,before);
});

test('the actual ROM and custom slot assignments take precedence over the reference roster',()=>{
  const c={gameId,units:filler()};
  c.units[2]={recordIndex:432,recordKind:'constructed-unit',name:'사용자 기체',construction:{preset:'ex-s-gundam'}};
  assert.equal(fourthSaveReference(c,slot(base),432),null);
  assert.equal(fourthSaveReference(c,slot(base),434).name,'서바인');
  c.units[2].construction.preset='s-gundam';
  assert.equal(fourthSaveReference(c,slot(base),434),null);
  c.units[2]={recordIndex:432,recordKind:'regular',name:'개인판'};
  assert.equal(fourthSaveReference(c,slot(base),434),null);
});

test('repair with a truncated catalog leaves Fourth units, pilots and both parts intact and still repairs unrelated errors',()=>{
  const {payload:b}=syntheticSave({foreign:false}),data=new DataView(b.buffer);
  const catalog={gameId,units:[{recordIndex:23}],pilots:[{recordIndex:74}]};
  const start=0x100;
  for(const [slot,id] of [...base,65535].entries()){
    const at=start+slot*30;data.setUint16(at,id);
    b[at+15]=id===432?0:255;b[at+16]=255;
    if(id===432)b.set([14,3],at+17);
  }
  const kept=b.slice(start,start+150);
  assert.deepEqual(checkSaveBytes(b,{gameId},catalog).filter(i=>i.fix?.kind==='clearUnit').map(i=>i.id),[65535]);
  assert.ok(repairSaveBytes(b,{gameId},catalog)>0);
  assert.deepEqual(b.slice(start,start+150),kept);
  assert.equal(data.getUint16(start+150),0);
  assert.ok(!catalog.units.some(unit=>unit.recordIndex===432));
});
