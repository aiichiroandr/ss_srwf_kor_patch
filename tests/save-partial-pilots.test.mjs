import assert from 'node:assert/strict';
import test from 'node:test';
import {openSave,saveChecksum} from '../assets/save-core.mjs';
import {syntheticSave} from './helpers/synthetic-save.mjs';

const gameId='srwf-final';
function boardedSave({level=30,aliceFlags=24}={}){
  const {raw,payload:b,payloadPositions}=syntheticSave({foreign:false});
  const view=new DataView(b.buffer);
  b[0x100+15]=0;
  b[0x100+16]=255;
  b[0x1002]=level;
  b[0x1008]=1; // ordinary pilot #74 has ALICE in the next slot
  view.setUint16(0x100c,399);
  b[0x100e]=34;
  b[0x100f]=aliceFlags;
  b[0x1014]=255;
  view.setUint32(0,saveChecksum(b));
  payloadPositions.forEach((offset,i)=>raw[offset]=b[i]);
  return raw;
}

for(const [label,catalog] of [
  ['no pilot list',{gameId}],
  ['empty pilot list',{gameId,pilots:[]}],
  ['only ALICE',{gameId,pilots:[{recordIndex:399}]}],
]){
  test(label+' cannot mark the crew missing or erase it during repair',async()=>{
    const raw=boardedSave(),save=await openSave(raw,catalog);
    assert.deepEqual(save.check(2),[]);
    assert.equal(save.repair(2),0);
    assert.deepEqual(save.diff(),[]);
    assert.deepEqual(await save.exportFile(),raw);
  });
}

test('a ROM pilot list still rejects unknown humans, and losing it disables that check',async()=>{
  const raw=boardedSave(),save=await openSave(raw,{gameId,pilots:[{recordIndex:73}]});
  assert.deepEqual(save.check(2).filter(issue=>issue.fix?.kind==='clearPilot').map(issue=>issue.id),[74]);
  save.updateCatalog({gameId});
  assert.deepEqual(save.check(2),[]);
  assert.equal(save.repair(2),0);
  save.updateCatalog({gameId,pilots:[{recordIndex:74}]});
  assert.deepEqual(save.check(2),[]);
  assert.deepEqual(await save.exportFile(),raw);
});

test('missing pilot list still permits range repair without losing pilot or boarding links',async()=>{
  const save=await openSave(boardedSave({level:0}),{gameId});
  assert.deepEqual(save.check(2).map(issue=>issue.fix?.kind),['level']);
  assert.equal(save.repair(2),1);
  assert.deepEqual(save.diff().map(({field,id,after})=>[field,id,after]),[['level',74,1]]);
  assert.deepEqual(await save.exportFile(),boardedSave({level:1}));
});

test('missing pilot list never bypasses ALICE chain validation',async()=>{
  const raw=boardedSave({aliceFlags:0}),save=await openSave(raw,{gameId});
  assert.throws(()=>save.check(2),/ALICE/);
  assert.throws(()=>save.repair(2),/ALICE/);
  assert.deepEqual(await save.exportFile(),raw);
});
