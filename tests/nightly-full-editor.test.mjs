import assert from 'node:assert/strict';
import {existsSync,openAsBlob,readFileSync} from 'node:fs';
import {join} from 'node:path';
import test from 'node:test';
import {assetUrl} from './helpers/asset-url.mjs';

// Some modules load their own data files; the site serves them over HTTP.
const nativeFetch=globalThis.fetch;
globalThis.fetch=async(url,options)=>{const file=new URL(url);if(file.protocol!=='file:')return nativeFetch(url,options);file.search='';return new Response(readFileSync(file));};
const {scenarioIdentityAliases,NIGHTLY_BODIES_SHARED_WITH_V03}=await import(assetUrl('editor-scenario-identities.mjs'));
const trust=await import(assetUrl('nightly-editor-trust.mjs')),{NIGHTLY_EDITOR_PROFILES,SOLO_TERRAIN_BASE}=await import(assetUrl('nightly-editor-profiles.mjs'));

const hash=n=>n.toString(16).padStart(64,'0');
const profile=(count,seed,extra={})=>({scenarioScopes:{scenario:{bodies:Array.from({length:count},(_,i)=>({decodedLength:100+i,immutableDecodedSha256:hash(seed+i)}))}},...extra});
test('a v0.4 row answers to its v0.3 identity only where the commands did not move',()=>{
 const [shared]=NIGHTLY_BODIES_SHARED_WITH_V03,moved=[...Array(60).keys()].find(i=>!NIGHTLY_BODIES_SHARED_WITH_V03.includes(i));
 const now=profile(60,1000),older=profile(60,5000),row=index=>({physicalIndex:index,scenarioSlots:[index],recordIndex:`${index}:40`});
 for(const kind of ['deployment','event','objective'])assert.equal(scenarioIdentityAliases(now,kind,row(shared),older).length,1,kind);
 assert.deepEqual([...scenarioIdentityAliases(now,'deployment',row(moved),older)],[]);
 assert.deepEqual([...scenarioIdentityAliases(now,'dialogue',row(shared),older)],[]);
 // Without v0.3's own profile nothing is invented, and another row never matches.
 assert.deepEqual([...scenarioIdentityAliases(now,'deployment',row(shared))],[]);
 assert.notDeepEqual(scenarioIdentityAliases(now,'event',row(shared),older),scenarioIdentityAliases(now,'event',{...row(shared),recordIndex:`${shared}:44`},older));
});
test('each current v0.4 disc has one generated profile of the same size',()=>{
 const targets=trust.NIGHTLY_EDITOR_TARGETS;
 assert.deepEqual(NIGHTLY_EDITOR_PROFILES.map(p=>p.baseTargetSha256).sort(),Object.keys(targets).sort());
 for(const p of NIGHTLY_EDITOR_PROFILES)assert.equal(p.size,targets[p.baseTargetSha256].size);
 assert.ok(SOLO_TERRAIN_BASE.length>0);
 const [solo]=Object.keys(targets).filter(sha=>targets[sha].nightly==='solo'),linked=Object.keys(targets).filter(sha=>targets[sha].nightly==='linked');
 assert.equal(trust.nightlyEditorTargetFor({size:targets[solo].size}),solo);
 for(const sha of linked)assert.equal(trust.nightlyEditorTargetFor({size:targets[sha].size},sha),sha);
 assert.equal(trust.nightlyEditorTargetFor({size:1}),null);
});
test('an image of another size is refused before anything is read',async()=>{
 await assert.rejects(trust.inspectNightlyEditorImage({size:12345},{sha256:hash(1)}),{code:'EDITOR_REVISION_OUTDATED'});
});

// SRWF_GOLDEN_NIGHTLY_DIR holds the user's own solo.bin, linked.bin and
// linked4.bin; SRWF_GOLDEN_IMAGE_DIR holds final-v0.3-c.bin.
const DIR=process.env.SRWF_GOLDEN_NIGHTLY_DIR,V03=process.env.SRWF_GOLDEN_IMAGE_DIR&&join(process.env.SRWF_GOLDEN_IMAGE_DIR,'final-v0.3-c.bin');
const have=(...names)=>Boolean(DIR)&&names.every(name=>existsSync(join(DIR,name+'.bin')));
const [soloSha]=Object.keys(trust.NIGHTLY_EDITOR_TARGETS).filter(sha=>trust.NIGHTLY_EDITOR_TARGETS[sha].nightly==='solo');
const linkedSha=Object.keys(trust.NIGHTLY_EDITOR_TARGETS).find(sha=>trust.NIGHTLY_EDITOR_TARGETS[sha].file==='linked.bin');
const V03_SHA='0fb10cbf4332f94c865c0e8d0a0c7234f8f6083bdbbb5a06198cebff871d195d';
const golden=async()=>({core:await import(assetUrl('editor-core.mjs')),carry:await import(assetUrl('editor-carry.mjs')),rows:await import(assetUrl('editor-session-rows.mjs'))});
const inspect=(blob,sha256)=>trust.inspectNightlyEditorImage(blob,{sha256});
const request=({rows},s,extra={})=>({...rows.buildSessionRequest({sessionToken:s.sessionToken,scenario:s.scenario,units:s.units,pilots:s.pilots,weapons:s.weapons,upgradeCosts:s.upgradeCosts,
 terrains:s.terrains,rewards:s.rewards,collections:s.collections,debugRows:s.debugEntries,beamRows:s.exsBeamPoses,aliceRows:s.aiPilots}),...extra});
function edit(s){
 s.units.find(row=>row.recordIndex===2).hp+=100;s.pilots.find(row=>row.recordIndex===10).agi=199;s.weapons.find(row=>row.recordIndex===6).requiredMorale=110;
 s.upgradeCosts[0].cost+=100;s.terrains[3].defenseBonus=25;s.scenario.rows('deployment').find(row=>row.editable).x+=1;s.scenario.rows('event').find(row=>row.editable).turn+=1;
 return s;
}
const entries=preset=>Object.entries(preset).filter(([,list])=>Array.isArray(list)).flatMap(([kind,list])=>list.flatMap(entry=>Object.entries(entry.fields??{}).map(([field,value])=>`${kind}:${entry.recordIndex}:${field}=${value.to}`))).sort();

for(const [name,sha] of [['solo',soloSha],['linked',linkedSha]])test(`${name}: every edit is still there after reopening, in all copies of the stat tables`,{skip:!have(name)},async()=>{
 const g=await golden(),blob=await openAsBlob(join(DIR,name+'.bin')),clean=await inspect(blob,sha);
 const s=edit(g.carry.carrySession(clean.view)),wanted=entries(g.carry.carryPreset(s,g.carry.carrySession(clean.view)));
 const out=await g.core.exportEditedImage(clean.session,request(g,s),{}),again=await inspect(out.outputBlob,out.sha256);
 assert.ok(wanted.length>=7);assert.deepEqual(entries(g.carry.carryPreset(g.carry.carrySession(again.view),g.carry.carrySession(clean.view))),wanted);
 assert.equal(again.session.statTables.synced,true);assert.equal(again.view.baseTargetSha256,sha);
});
test('solo: the critical setting is written to all four places and comes back out',{skip:!have('solo')},async()=>{
 const g=await golden(),blob=await openAsBlob(join(DIR,'solo.bin')),clean=await inspect(blob,soloSha);
 const on=await g.core.exportEditedImage(clean.session,request(g,g.carry.carrySession(clean.view),{criticalFix:true}),{}),opened=await inspect(on.outputBlob,on.sha256);
 assert.equal(opened.view.criticalFix.enabled,true);
 const off=await g.core.exportEditedImage(opened.session,request(g,g.carry.carrySession(opened.view),{criticalFix:false}),{});
 assert.equal(off.sha256,soloSha);
});
test('standalone edits arrive on the F-linked disc',{skip:!have('solo','linked')},async()=>{
 const g=await golden(),{planLinkedCarry}=await import(assetUrl('nightly-linked-carry.mjs'));
 const solo=await inspect(await openAsBlob(join(DIR,'solo.bin')),soloSha),linked=await inspect(await openAsBlob(join(DIR,'linked.bin')),linkedSha);
 const none=planLinkedCarry(solo.view,linked.view,SOLO_TERRAIN_BASE);assert.equal(none.applied,0);assert.deepEqual(none.left,[]);
 const out=await g.core.exportEditedImage(solo.session,request(g,edit(g.carry.carrySession(solo.view))),{}),plan=planLinkedCarry((await inspect(out.outputBlob,out.sha256)).view,linked.view,SOLO_TERRAIN_BASE);
 assert.ok(plan.applied>=7);assert.deepEqual(plan.left,[]);
 const moved=await g.core.exportEditedImage(linked.session,plan.request,{}),again=await inspect(moved.outputBlob,moved.sha256);
 assert.equal(again.session.statTables.synced,true);assert.equal(again.view.units.find(row=>row.recordIndex===2).hp,linked.view.units.find(row=>row.recordIndex===2).hp+100);
});
test('v0.3 deployments, events and objectives are all recognised on v0.4',{skip:!have('solo','linked')||!V03||!existsSync(V03)},async()=>{
 const g=await golden(),blob=await openAsBlob(V03),old=(await g.core.inspectPatchedImage(blob,{gameId:'srwf-final',imageKind:'local',targetSize:blob.size,targetSha256:V03_SHA},{})).view;
 for(const [name,sha] of [['solo',soloSha],['linked',linkedSha]]){
  const view=(await inspect(await openAsBlob(join(DIR,name+'.bin')),sha)).view;
  for(const kind of ['deployments','events','objectives']){
   const now=new Map(view[kind].map(row=>[row.recordIndex,row]));
   for(const row of old[kind]){const found=now.get(row.recordIndex);
    assert.ok(found&&(found.identity===row.identity||found.identityAliases.includes(row.identity)),`${name} ${kind} ${row.recordIndex}`);
    // An alias may only join rows that say the same thing.
    for(const field of ['unitId','pilotId','x','y','turn','deadline'])assert.equal(found[field],row[field],`${name} ${kind} ${row.recordIndex} ${field}`);}
  }
 }
});
