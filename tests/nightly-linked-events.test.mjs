import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {existsSync,openAsBlob} from 'node:fs';
import {join} from 'node:path';
import {NIGHTLY} from '../assets/nightly-build.mjs';
import {LINKED_NIGHTLY_TARGETS} from '../assets/nightly-linked-trust.mjs';
import {CALVARY_SRW4_HASH,MOVIES_SRW4_HASH,BATTLEFIX_SRW4_HASH,LSONGFIX_SRW4_HASH,BADGEFIX_SRW4_HASH,HITFIX_SRW4_HASH,SETTINGS_SRW4_HASH,PARRYSOUND_SRW4_HASH,QUICKSTART_SRW4_HASH,PARRY_SRW4_HASH,LINKED_SRW4_HASH,nightlySrw4HasUnitColors,nightlySrw4GrantsOnLoad} from '../assets/nightly-srw4-profile.mjs';
import {decompressTsr,locateIsoFiles,readCdUserExtent} from '../assets/editor-core.mjs';
import {readScenarioArchive} from '../assets/editor-scenario-archive.mjs';

const priorF='dbc384f1215a63b679fb55f4a9b5f4c08b04d2db6dcf2864ca70ee9eca6d533a';
const moviesF='69d7e4df98d227f078637f911c26d8425408a0a459b53fb92ecf455beff16d25';
const battlefixF='68ad7df3c75c3d4deafa0ca3d4003db2801563f1aaa1bb18150c95d548dffb82';
const lsongfixF='ff6fe71275d4f9f409250d9a8ddf133dac380738627c83b7fd4263d20e2af4e2';
const badgefixF='15ff1502a421068d57e3eda22070d8527c972811ee3b5963239b71f3766d8007';
const hitfixF='96d839d27af1fda6ab231ede49eb0afe2d83b5590ef3f9846aeec6208e0c3f03';
const parryF='2b93ba27b16cbbb23c8ee9bbe9aaea6a94170f35bd7945bade08b4f3237af004';
const settingsF='876304efaa1bb882f99ac31c3abb5e289fa6a5bcea0c7ec121f310bb252f8d9e';
const parrysoundF='1f9fb6bf51eec2bbf65f6a9b138d7ca8bc4057d1d80fcb658fff327f95dcf0fa';
const quickstartF='190b764bfc963ff7c628c41abde76dd778bb70c61e733b45ae239033c8b86524';
const hash=b=>createHash('sha256').update(b).digest('hex');
test('Nightly keeps previous clean F and Fourth-linked discs distinct and eligible for carryover',()=>{
 const paired=[priorF,CALVARY_SRW4_HASH,moviesF,MOVIES_SRW4_HASH,battlefixF,BATTLEFIX_SRW4_HASH,lsongfixF,LSONGFIX_SRW4_HASH,badgefixF,BADGEFIX_SRW4_HASH,hitfixF,HITFIX_SRW4_HASH,parryF,PARRY_SRW4_HASH,settingsF,SETTINGS_SRW4_HASH,parrysoundF,PARRYSOUND_SRW4_HASH,quickstartF,QUICKSTART_SRW4_HASH,NIGHTLY.target.sha256,LINKED_SRW4_HASH];
 assert.equal(new Set(paired).size,22);
 assert.equal(new Set(paired.map(h=>LINKED_NIGHTLY_TARGETS[h])).size,22);
 for(const h of paired)assert.ok(Object.hasOwn(LINKED_NIGHTLY_TARGETS,h));
 for(const h of [CALVARY_SRW4_HASH,MOVIES_SRW4_HASH,BATTLEFIX_SRW4_HASH,LSONGFIX_SRW4_HASH,BADGEFIX_SRW4_HASH,HITFIX_SRW4_HASH,PARRY_SRW4_HASH,SETTINGS_SRW4_HASH,PARRYSOUND_SRW4_HASH,QUICKSTART_SRW4_HASH,LINKED_SRW4_HASH]){
  assert.equal(nightlySrw4HasUnitColors(h),true);
  assert.equal(nightlySrw4GrantsOnLoad(h),true);
 }
});

const dir=process.env.SRWF_GOLDEN_NIGHTLY_DIR;
for(const lane of ['linked','linked4']){
 const path=dir&&join(dir,lane+'.bin');
 test('golden Nightly '+lane+': movies, replay list, map and reinforcement guards',{skip:!path||!existsSync(path)},async()=>{
  const disc=await openAsBlob(path);
  const files=await locateIsoFiles(disc,undefined,['0','TSR.BIN','SCEDATA.BIN','MAP_MAP.BIN']);
  const read=async name=>Buffer.from(await readCdUserExtent(disc,files[name].extentLba,files[name].byteLength));
  const exe=await read('0'),tsr=Buffer.from(decompressTsr(await read('tsr')));
  // The gallery-only movie lookup and caption exit each chain to the
  // original routine. Restore just these two pointers for the stock hash.
  assert.equal(exe.readUInt32BE(0x83620),0x2024bff2);
  assert.equal(exe.readUInt32BE(0xf0b4),0x060043b8);
  const player=Buffer.from(exe.subarray(0x83318,0x84018));
  assert.equal(exe.readUInt32BE(0x8357c),0x260dd84a);
  player.writeUInt32BE(0x06004cc8,0x8357c-0x83318);
  player.writeUInt32BE(0x060043b8,0x83620-0x83318);
  assert.equal(hash(player),'42915422fd7203e24c1931555ce523bfb0258f8eff3196646d7775927048b89a');
  const menu=exe.subarray(0xb8018,0xb803d);
  assert.deepEqual([...menu],[...Array.from({length:35},(_,i)=>i),255,255]);
  for(let id=0;id<13;id++){
   const entry=0x627d+id*2, start=entry+tsr.readInt16BE(entry);
   assert.equal(tsr.readUInt16BE(start+5),0x6828);
   assert.equal(tsr[start+7],0x80+id);
  }
  assert.equal((await read('map_map'))[435253],0x1c);
  const archive=readScenarioArchive(await read('scedata'),'srwf-final');
  const chapter=id=>archive.bodies[archive.slots[id]].decoded;
  for(const [id,offset,levels] of [[55,1644,[1,0,1,0,0]],[9,1755,[2,0,2,0,4]]]){
   const [a,b,c]=chapter(id).subarray(offset+9,offset+12);
   assert.deepEqual([a>>4,a&15,b>>4,b&15,c&15],levels);
  }
  assert.equal(exe.readUInt32BE(0xb4f64),0x2021d000+0x2e880);
  assert.equal(hash(tsr.subarray(0x2e880,0x2e880+304)),'9557e241030952362d3aa5685e7d962ce23bab91738eb94e7df1c473a8774c4e');
  assert.equal(hash(chapter(129)),'a39a9f16b6cf88c83f0bc6f14e380b04c1aac45edd6f59f47a062797a8cfc225');
 });
}
