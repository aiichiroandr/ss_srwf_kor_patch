// v0.4 ships with the title logo correction in: purple on the standalone disc,
// red on the F-linked ones. The switch takes it out and puts it back.
import assert from 'node:assert/strict';
import test from 'node:test';
import {asset,core,have,inspectBlob,openDisc,reopen,requestFor,sessionOf} from './helpers/nightly-golden.mjs';

const logo=await asset('editor-title-logo.mjs'),{planLinkedCarry}=await asset('nightly-linked-carry.mjs'),{SOLO_TERRAIN_BASE}=await asset('nightly-editor-profiles.mjs');
const effectOf=async blob=>{const {effect}=await core.locateIsoFiles(blob,undefined,['EFFECT.BIN']);return {effect,bytes:await core.readCdUserExtent(blob,effect.extentLba,effect.byteLength)};};
const save=(disc,extra)=>core.exportEditedImage(disc.session,requestFor(sessionOf(disc.view),extra),{});

for(const [name,color,other] of [['solo','purple','red'],['solo4','purple','red'],['linked','red','purple'],['linked4','red','purple']]){
 test(`${name}: ships with the corrected title logo and switches it both ways`,{skip:!have(name)},async()=>{
  const disc=await openDisc(name);
  assert.deepEqual(disc.view.titleLogo,{available:true,enabled:true,color});
  // Saving a standalone disc with the Fourth units rewrites a few sectors of its own.
  const plain=await save(disc,{}),off=await save(disc,{titleLogo:false}),{effect,bytes}=await effectOf(off.outputBlob);
  assert.equal(logo.inspectFinalTitleLogo(bytes).state,'original');
  const again=await reopen(off);
  assert.equal(again.view.titleLogo.enabled,false);
  assert.equal((await save(again,{})).sha256,off.sha256,'a request without the switch keeps it off');
  assert.equal((await save(again,{titleLogo:true})).sha256,plain.sha256,'on gives the shipped logo back');
  // Neither the other disc's colour nor a stray byte is a known state.
  for(const change of [data=>logo.setFinalTitleLogo(data,other),data=>{const out=data.slice();out[out.length-9]^=1;return out;}]){
   const {outputBlob}=await core.rewriteCdUserExtent(off.outputBlob,effect,change(bytes));
   await assert.rejects(inspectBlob(outputBlob),{code:'EDITOR_CUSTOM_PROVENANCE'});
  }
 });
}
test('a title logo switched off on the standalone disc stays off when F is linked',{skip:!have('solo','linked')},async()=>{
 const solo=await openDisc('solo'),linked=await openDisc('linked');
 assert.equal(Object.hasOwn(planLinkedCarry(solo.view,linked.view,SOLO_TERRAIN_BASE).request,'titleLogo'),false);
 const plan=planLinkedCarry((await reopen(await save(solo,{titleLogo:false}))).view,linked.view,SOLO_TERRAIN_BASE);
 assert.deepEqual(plan.left,[]);
 assert.equal((await reopen(await core.exportEditedImage(linked.session,plan.request,{}))).view.titleLogo.enabled,false);
});
