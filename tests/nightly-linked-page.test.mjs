// The editor page itself on the user's own F-linked disc.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import test from 'node:test';
import {installFakeDom,loadHtml} from './helpers/fake-dom.mjs';
import {core,have,openDisc,reopen} from './helpers/nightly-golden.mjs';

const document=installFakeDom();loadHtml(document,await readFile(new URL('../index.html',import.meta.url),'utf8'));
globalThis.ImageData??=class{constructor(data,width,height){Object.assign(this,{data,width,height});}};
const log=console.error;console.error=()=>{};
const {__testHooks:h}=await import('../assets/app.mjs');await new Promise(resolve=>setTimeout(resolve,0));console.error=log;

async function install(name){
 const opened=await openDisc(name),{view,session}=opened;
 Object.assign(h.state,{editorGameId:view.gameId,editorSessionToken:session.sessionToken,editorWorker:null,editorProvenance:'nightly-linked',editorNightlyFull:true,editorLinkedDisc:view.linkedDisc===true});
 h.installEditorRows({...view,nightlyFull:true,provenanceMode:'nightly-linked'});
 return opened;
}
const select=document.getElementById('unitConstructionChoice');
function choose(value){h.renderUnitConstructionChoice();select.value=value;h.changeUnitConstruction();}
const added=()=>h.state.editorUnits.filter(row=>row.pendingConstruction).map(row=>row.construction.preset);

test('units can be added until the free numbers are used, and each one can be taken back',{skip:!have('linked'),timeout:600000},async()=>{
 const opened=await install('linked');assert.equal(h.countEditorChanges(),0);
 choose('s-g-cruiser');assert.deepEqual(added(),['s-gundam','s-g-cruiser']);
 choose('cancel');assert.deepEqual(added(),[]);assert.equal(h.countEditorChanges(),0);
 for(const preset of ['g-cruiser','s-g-cruiser','s-gundam','sirbine','zwauss','blood-temple','sirbine'])choose(preset);
 assert.equal(added().length,9);
 // One number is left: enough for one unit, not for a pair.
 choose('g-cruiser');assert.equal(added().length,9);choose('zwauss');assert.equal(added().length,10);
 choose('sirbine');assert.equal(added().length,10);
 h.renderUnitConstructionChoice();assert.ok(select.children.find(option=>option.value==='sirbine').disabled);
 const {view}=await reopen(await core.exportEditedImage(opened.session,h.buildEditorExportRequest(),{}));
 assert.deepEqual(view.units.filter(row=>row.construction).map(row=>row.construction.preset).slice(7),['ex-s-gundam','g-cruiser','s-gundam','s-g-cruiser','s-gundam','sirbine','zwauss','blood-temple','sirbine','zwauss']);
});
test('the settings the disc ships switched on can be switched off, and stay off when a unit is added',{skip:!have('linked'),timeout:600000},async()=>{
 const opened=await install('linked'),switches=['criticalFixToggle','collectionUnlock','exsBeamPoseToggle'].map(id=>document.getElementById(id));
 assert.deepEqual(switches.map(input=>[input.checked,input.disabled]),switches.map(()=>[true,false]));
 for(const input of switches.slice(0,2)){input.checked=false;input.dispatchEvent({type:'change',target:input});}
 h.state.editorAliceRows[0].enabled=0;h.state.editorAliceRows[0].crewEnabled=0;
 choose('g-cruiser');assert.equal(h.state.editorAliceRows[0].enabled,0,'her crew is the shipped one, whatever is added');
 const {view}=await reopen(await core.exportEditedImage(opened.session,h.buildEditorExportRequest(),{}));
 assert.deepEqual([view.criticalFix.enabled,view.collectionUnlock,view.exsBeamPose.enabled,view.alice.enabled],[false,false,true,false]);
 assert.equal(view.units.filter(row=>row.construction).length,9);
});
