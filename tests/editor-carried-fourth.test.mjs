// A v0.3 image with the Fourth units moves to a clean v0.4 disc, which can only
// hold them once the cartridge is connected. What was edited on them is listed,
// kept, and goes on after connecting. Everything here is generated data.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import test from 'node:test';
import {installFakeDom,loadHtml} from './helpers/fake-dom.mjs';
import {SOLO} from '../assets/nightly-solo-build.mjs';
import {carrySession} from '../assets/editor-carry.mjs';
import {planLinkedCarry} from '../assets/nightly-linked-carry.mjs';
import {applyPreset,buildPreset,parsePreset,serializePreset} from '../assets/editor-preset.mjs';
import {createEditorInspector} from '../assets/editor-core.mjs';
import {createWeaponCloneRow} from '../assets/editor-weapon-clone.mjs';
import {planSrw4UnusedImport} from '../assets/editor-srw4-unused.mjs';
import {aliceSeats,isAliceUnit} from '../assets/editor-alice-targets.mjs';
import {ALICE_CREW_DEFAULTS} from '../assets/editor-alice-crew-data.mjs';
import {descriptorFor,trustFor} from './helpers/synthetic-game.mjs';
import {buildDisc,packGreedy} from './helpers/synthetic-iso.mjs';
import {constructionGame} from './helpers/synthetic-construction.mjs';

const document=installFakeDom();
loadHtml(document,await readFile(new URL('../index.html',import.meta.url),'utf8'));
globalThis.Worker=class{addEventListener(){}removeEventListener(){}terminate(){}postMessage(){}};
const quiet=console.error;console.error=()=>{};
const {__testHooks:hooks}=await import('../assets/app.mjs');
await new Promise(resolve=>setTimeout(resolve,0));console.error=quiet;
const {state,editorChanges}=hooks,byId=id=>document.getElementById(id),find=(rows,id)=>rows.find(row=>row.recordIndex===id);
const until=async done=>{for(let i=0;i<1000&&!done();i++)await new Promise(resolve=>setTimeout(resolve,5));};
const answer=(type,extra)=>hooks.handleEditorWorkerMessage({data:{type,jobId:state.editorJobId,...extra}});

const disc=buildDisc({slot:packGreedy(constructionGame('srwf-final',{clones:true})),product:'20612G'});
const {view:plain}=await createEditorInspector(trustFor(disc,[],'srwf-final')).inspectPatchedImage(disc.blob,descriptorFor(disc,{gameId:'srwf-final'}));
const crew=(enabled,extra={})=>({available:true,enabled,version:enabled?2:1,crew:{...ALICE_CREW_DEFAULTS,enabled,...extra}});
// The clean disc, with the seven free places a real one has.
const units=plain.units.map(row=>row.recordIndex>=50&&row.recordIndex<=56?{...row,recordKind:'unused-filler',construction:null}:row);
const clean={...plain,units,unitCount:units.length,unitRestorationSlots:[50,51,52,53,54,55,56],sessionToken:'clean',nightlyFull:true,provenanceMode:'nightly-linked',acceptedReleaseMatch:false,targetHash:'2'.repeat(64),baseTargetSha256:SOLO.target.sha256,baseReleaseId:SOLO.id,
 alice:crew(false),exsBeamPose:{supported:true,available:false},exsBeamPoses:[{recordIndex:1,name:'Ex-S 빔포 연출 보정',identity:`beam:1:${'b'.repeat(64)}`,enabled:0,editable:false,original:{enabled:0}}]};
// The v0.3 image: these rows, saved and opened again. What a record holds is its
// own value then, and a copy is measured from the weapon as the image has it.
function saved(change,extra={}){
 const s=carrySession(clean);change(s);
 const now=(row,fields)=>Object.fromEntries(Object.keys(fields).map(field=>[field,row[field]])),reopened=({pendingConstruction:_,pendingWeaponClone:__,...row})=>({...row,original:now(row,row.original??{})});
 return {...clean,baseReleaseId:'srwf-final-20261005-v0-3-c',units:s.units.map(reopened),
  weapons:s.weapons.map(reopened).map(row=>row.weaponClone?{...row,clonedSourceBaseline:now(find(s.weapons,row.weaponClone.sourceRecordIndex),row.clonedSourceBaseline)}:row),...extra};
}
const place=(rows,next)=>{rows[rows.findIndex(row=>row.recordIndex===next.recordIndex)]=next;};
function withFourth(s){const plan=planSrw4UnusedImport(s.units,s.weapons,'srwf-final');plan.units.forEach(row=>place(s.units,row));plan.weapons.forEach(row=>place(s.weapons,row));}
const sirbine=rows=>rows.find(row=>row.construction?.preset==='sirbine');
const editedFourth=(alice=crew(true,{spBase:33}))=>saved(s=>{withFourth(s);sirbine(s.units).hp=5555;find(s.units,2).hp+=11;},{alice,exsBeamPoses:[{...clean.exsBeamPoses[0],enabled:1,editable:true,original:{enabled:1}}]});

async function move(old){
 editorChanges.reset();Object.assign(state,{mode:'editor',release:SOLO,editorJobId:'inspect',editorOperation:'INSPECT',editorBusy:true,workflowStage:'editor',
  editorInspectContext:{origin:'patched',localImage:true,inputSize:SOLO.target.size,release:SOLO,carry:{view:old},plan:{}}});
 answer('INSPECT_COMPLETE',{view:structuredClone(clean)});await until(()=>dialog().open||state.workflowStage==='save'||state.editorOperation==='PREFLIGHT');
}
const fits=()=>answer('PREFLIGHT_COMPLETE',{budget:{schema:'srwf.editor-storage-budget.v1',canExport:true,rows:[]},safetyWarnings:[]});
async function connect(){
 if(state.editorOperation==='PREFLIGHT')fits();await until(()=>!state.editorBusy);
 const connecting=hooks.connectEditorSrw4Source(new Blob(['cartridge']));
 answer('SRW4_SOURCE_COMPLETE',{catalog:{importReady:true,targetMapIcons:null}});await connecting;await until(()=>state.editorOperation==='PREFLIGHT');fits();await until(()=>!state.editorBusy);
}
const dialog=()=>byId('editorChangesDialog'),press=id=>byId(id).click();
const listed=()=>byId('editorPresetDetails').querySelectorAll('li').map(item=>item.textContent);
const alice=()=>['enabled','crewEnabled','spBase'].map(field=>state.editorAliceRows[0][field]);

test('what was edited on the Fourth units and ALICE is named, waits, and follows once the cartridge is connected',async()=>{
 await move(editedFourth());const base=find(clean.units,2).hp;
 const {plan}=editorChanges.pending();assert.deepEqual(plan.skipReasons,{cartridge:plan.counts.skip});
 assert.ok(listed().some(line=>line.includes('5555')),'the list says what was changed on it');
 for(const line of listed())assert.equal(line.split('Ex-S 빔포 연출 보정').length<=2,true,line);
 press('editorPresetApplyAll');editorChanges.close();
 // ALICE waits for a unit to ride: on board alone she could not be saved.
 assert.deepEqual([find(state.editorUnits,2).hp,alice(),byId('editorError').hidden],[base+11,[0,0,25],true]);
 await connect();
 assert.deepEqual([sirbine(state.editorUnits).hp,alice(),dialog().open],[5555,[1,1,33],false]);
 assert.equal(state.editorChangeCount,hooks.countEditorChanges());
});
test('a list that still waits when the cartridge is connected takes the units in',async()=>{
 await move(editedFourth());dialog().close();await until(()=>editorChanges.waiting());
 await connect();assert.equal(sirbine(state.editorUnits).hp,3500);
 press('editorChangesButton');const {counts}=editorChanges.pending().plan;assert.equal(counts.skip,0);
 press('editorPresetApplyAll');assert.deepEqual([sirbine(state.editorUnits).hp,alice()],[5555,[1,1,33]]);
 assert.ok(byId('editorChangesMessage').textContent.includes(String(counts.apply)),'one number in the list and after it');editorChanges.close();
});
test('edits that were left out on purpose are not offered again',async()=>{
 await move(editedFourth());press('editorChangesClose');press('editorPresetDrop');
 await connect();assert.deepEqual([sirbine(state.editorUnits).hp,editorChanges.pending()],[3500,null]);
});
test('ALICE that was left out of the older image stays out when its units come back',async()=>{
 await move(editedFourth(crew(false)));press('editorPresetApplyAll');editorChanges.close();
 await connect();assert.deepEqual([state.editorUnits.some(isAliceUnit),alice(),sirbine(state.editorUnits).hp],[true,[0,0,25],5555]);
 assert.deepEqual(aliceSeats(state.editorUnits).length,4);
});
test('the save screen and the word after a move give one number, also for a copy of an edited weapon',async()=>{
 const old=saved(s=>{
  const source=find(s.weapons,467);Object.assign(source,{attack:source.attack+100,hit:7});
  const free=s.weapons.find(row=>row.cloneEligible&&!row.weaponClone);place(s.weapons,createWeaponCloneRow(free,source,'srwf-final'));
 });
 await move(old);if(state.editorOperation==='PREFLIGHT')fits();await until(()=>state.workflowStage==='save');await new Promise(resolve=>setTimeout(resolve,20));
 assert.ok(state.editorWeapons.some(row=>row.pendingWeaponClone));
 const count=hooks.countEditorChanges(),numbers=text=>text.match(/\d+(?=건)/g).map(Number);
 assert.deepEqual([numbers(byId('liveRegion').textContent),numbers(byId('workflowSaveSummary').textContent).at(-1)],[[count],count]);
});
test('whether ALICE rides is what the page showed, by the F link and in a file',()=>{
 // The linked disc comes with her on.
 const linked=saved(withFourth,{alice:crew(true)}),ride=(view)=>{const {request}=planLinkedCarry(view,linked,[]);return [request.alicePilot,request.aliceCrew?.enabled];};
 const off=saved(withFourth);assert.equal(off.units.some(isAliceUnit),true);
 assert.deepEqual([ride(off),ride(saved(withFourth,{alice:crew(true)}))],[[false,false],[true,true]]);
 assert.deepEqual(ride(clean),ride(linked),'without her units off says nothing');
 const file=aliceDeclined=>{const s=carrySession(off);return parsePreset(serializePreset(buildPreset({gameId:'srwf-final'},{alice:s.aiPilots},{aliceDeclined})));};
 for(const [declined,wanted] of [[true,[0,0]],[false,[1,1]]]){
  const target=carrySession(linked);applyPreset(file(declined),target,'all');const [row]=target.aiPilots;assert.deepEqual([row.enabled,row.crewEnabled],wanted);
 }
});
