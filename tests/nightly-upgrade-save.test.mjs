import test from 'node:test';
import assert from 'node:assert/strict';
import {File} from 'node:buffer';
import {checkUpgradeSaveCatalog,upgradeSaveName} from '../assets/nightly-upgrade-save.mjs';
import {encodeEditorText} from '../assets/editor-text-codec.mjs';
import {saveChecksum} from '../assets/save-core.mjs';
import {syntheticSave} from './helpers/synthetic-save.mjs';
const gameId='srwf-final';
const catalog={gameId,pilots:[{recordIndex:74,identity:'pilot-74'}],units:[{recordIndex:23,identity:'unit-23'}]};
const fixture=opts=>{
 const f=syntheticSave(opts);
 for(const [p,text] of [[0x3c,'패트리샤'],[0x50,'헥토르']])f.payload.set(encodeEditorText(text,{gameId,kind:'save',maxBytes:14}),p);
 new DataView(f.payload.buffer).setUint32(0,saveChecksum(f.payload));
 f.payloadPositions.forEach((p,i)=>f.raw[p]=f.payload[i]);
 return f;
};
test('ordinary Final save is copied byte for byte, with a distinct filename',async()=>{
 const {raw}=fixture();
 const result=await checkUpgradeSaveCatalog(new File([raw],'play.BKR'),catalog,catalog);
 assert.equal(result.name,'play-v0.4.BKR');
 assert.deepEqual(new Uint8Array(await result.blob.arrayBuffer()),raw);
 assert.match(result.note,/일반 저장 1개 호환 확인/);
 assert.equal(upgradeSaveName('../m.sav.gz'),'.._m-v0.4.sav.gz');
});
test('unsupported suspend slot stays opaque; ordinary save is still usable',async()=>{
 const {raw}=fixture();
 raw.set(new TextEncoder().encode('SROBOTFC_00'),3*512+4);
 const result=await checkUpgradeSaveCatalog(new File([raw],'play.bkr'),catalog,catalog);
 assert.deepEqual(new Uint8Array(await result.blob.arrayBuffer()),raw);
 assert.match(result.note,/중단 저장은 변경하지 않았으며 호환을 보장하지 않습니다/);
});
test('reject wrong game, malformed data, corrupt ordinary save or mismatch',async()=>{
 await assert.rejects(checkUpgradeSaveCatalog(new File([fixture({name:'SROBOT_F_01'}).raw],'wrong.bkr'),catalog,catalog),/완결편 일반 저장이 없습니다/);
 await assert.rejects(checkUpgradeSaveCatalog(new File(['invalid'],'bad.bkr'),catalog,catalog),/백업 RAM/);
 const {raw,payloadPositions}=fixture();
 await assert.rejects(checkUpgradeSaveCatalog(new File([raw],'valid.bkr'),catalog,{...catalog,pilots:[]}),/파일럿 #74/);
 raw[payloadPositions[10]]^=1;
 await assert.rejects(checkUpgradeSaveCatalog(new File([raw],'corrupt.bkr'),catalog,catalog),/손상된/);
});
test('equipped parts are compared by the part names of both ROMs',async()=>{
 const f=fixture();f.payload.set([0,23,0x40],0x100);f.payload[0x100+15]=255;f.payload[0x100+16]=255;f.payload[0x100+17]=2;
 new DataView(f.payload.buffer).setUint32(0,saveChecksum(f.payload));f.payloadPositions.forEach((p,i)=>f.raw[p]=f.payload[i]);
 const names=['','','부스터'],from={...catalog,partNames:names};
 const {openSave}=await import('../assets/save-core.mjs');
 const worn=(await openSave(f.raw,from)).list().flatMap(record=>record.units.flatMap(unit=>unit.parts??[])).filter(Boolean);
 assert.deepEqual(worn,[2]);
 assert.ok(await checkUpgradeSaveCatalog(new File([f.raw],'parts.bkr'),from,{...catalog,partNames:names}));
 await assert.rejects(checkUpgradeSaveCatalog(new File([f.raw],'parts.bkr'),from,catalog),/장착 파츠 #2/);
});
