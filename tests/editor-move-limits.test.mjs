// What a disc has no room for is said right after a move, by kind and number,
// not when the file is written. The worker's answers are made up here; the
// real capacities have their own tests on the discs.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import test from 'node:test';
import {installFakeDom,loadHtml} from './helpers/fake-dom.mjs';
import {NIGHTLY_ROOM,additionTexts,bringsAdditions,countAdditions} from '../assets/nightly-limits.mjs';
import {NIGHTLY_SRW4_ROWS} from '../assets/nightly-srw4-profile.mjs';
import {NIGHTLY} from '../assets/nightly-build.mjs';
import {SOLO} from '../assets/nightly-solo-build.mjs';
import {buildPreset,serializePreset} from '../assets/editor-preset.mjs';
import {createEditorInspector} from '../assets/editor-core.mjs';
import {aliceEditorRow} from '../assets/editor-alice-crew-data.mjs';
import {planSrw4UnusedImport} from '../assets/editor-srw4-unused.mjs';
import {descriptorFor,trustFor} from './helpers/synthetic-game.mjs';
import {buildDisc,packGreedy} from './helpers/synthetic-iso.mjs';
import {constructionGame} from './helpers/synthetic-construction.mjs';

const document=installFakeDom();
loadHtml(document,await readFile(new URL('../index.html',import.meta.url),'utf8'));
const quiet=console.error;console.error=()=>{};
const {__testHooks:hooks}=await import('../assets/app.mjs');
await new Promise(resolve=>setTimeout(resolve,0));console.error=quiet;
const {state,editorChanges}=hooks,byId=id=>document.getElementById(id),settle=()=>new Promise(resolve=>setTimeout(resolve,5));

const unit=(recordIndex,preset,srw4Native=false)=>({recordIndex,construction:{preset},srw4Native}),copy=(recordIndex,sourceRecordIndex)=>({recordIndex,name:`무기 ${recordIndex}`,weaponClone:{sourceRecordIndex}});
const fourth=()=>({units:Object.entries(NIGHTLY_SRW4_ROWS.unit).map(([id,preset])=>unit(Number(id),preset,true)),weapons:Object.entries(NIGHTLY_SRW4_ROWS.weapon).map(([id,source])=>copy(Number(id),source))});
test('what came with the cartridge is no addition, and a second unit of its kind is one',()=>{
 const none={unit:0,units:{},weapon:0,loadout:0,name:0,glyph:0},rows=fourth();
 assert.deepEqual(countAdditions(rows),{linked:false,fourth:true,...none});assert.deepEqual(countAdditions(rows,{linked:true}),{linked:true,fourth:false,...none});
 rows.units.push(unit(437,'sirbine',true),unit(438,'zwauss'),{recordIndex:3,weaponAdditions:[7,8]});rows.weapons.push(copy(1334,475),copy(1335,467),{recordIndex:6,name:'새 이름',original:{name:'옛 이름'}});
 assert.deepEqual(countAdditions({...rows,glyphs:[{characters:'띃뷁'}]}),{linked:false,fourth:true,unit:2,units:{sirbine:1,zwauss:1},weapon:2,loadout:2,name:1,glyph:2});
 // Without the cartridge every unit was added; on the F-linked disc one of a kind takes the place of the shipped one.
 const own={units:[unit(430,'sirbine'),unit(431,'sirbine')],weapons:[]};
 assert.deepEqual([countAdditions(own).unit,countAdditions(own,{linked:true}).unit],[2,1]);
});
test('the text has the number of each kind, and what the disc takes only next to one that is over it',()=>{
 const {solo,solo4,linked}=NIGHTLY_ROOM,made=(preset,count)=>Array.from({length:count},(_,i)=>unit(430+i,preset)),numbers=texts=>texts.map(text=>text.match(/\d+/g).map(Number));
 const texts=(units,options,{linkedDisc=false,copies=0,characters=''}={})=>numbers(additionTexts(countAdditions({units,weapons:Array.from({length:copies},(_,i)=>copy(1331+i,9)),glyphs:[{characters}]},{linked:linkedDisc}),options));
 const most=solo.units.sirbine,full={copies:solo.weapon,characters:'가'.repeat(solo.glyph)};
 assert.deepEqual(texts(made('sirbine',most),{},full),[[most],[solo.weapon],[solo.glyph]]);assert.deepEqual(texts(made('sirbine',most),{over:true},full),[]);
 assert.deepEqual(texts(made('sirbine',most+3),{over:true},{copies:solo.weapon+1,characters:'가'.repeat(solo.glyph+1)}),[[most+3,most],[solo.weapon+1,solo.weapon],[solo.glyph+1,solo.glyph]]);
 // A kind that needs more room than the others has its own limit, on each disc.
 const ex=solo.units['ex-s-gundam'];assert.ok(ex+1<most);assert.deepEqual(texts(made('ex-s-gundam',ex+1),{kinds:['unit']}),[[ex+1,ex]]);
 const further=solo4.units['s-gundam']+1;assert.deepEqual(texts([...fourth().units,...made('s-gundam',further)],{kinds:['unit']}).at(-1),[further,further-1]);
 assert.deepEqual(texts(made('zwauss',linked.units.zwauss+2),{over:true,disc:'F 연동판'},{linkedDisc:true}),[[linked.units.zwauss+1,linked.units.zwauss]]);
 // A disc whose limits are not known still says what was added.
 assert.deepEqual(texts(made('sirbine',30),{measured:false}),[[30]]);assert.deepEqual(texts([]),[]);
});
test('only what this session brought is checked',()=>{
 const weapon={recordIndex:1,name:'가',original:{name:'가'}};
 assert.equal(bringsAdditions({units:[unit(430,'sirbine')],weapons:[weapon,{...copy(1331,467),original:{name:'무기 1331'}}],glyphs:[{characters:'띃',original:{characters:'띃'}}]}),false);
 for(const rows of [{units:[{pendingConstruction:'sirbine'}],weapons:[]},{units:[{weaponAdditions:[3]}],weapons:[]},{units:[],weapons:[{...weapon,pendingWeaponClone:3}]},{units:[],weapons:[{...weapon,name:'나'}]},{units:[],weapons:[],glyphs:[{characters:'띃',original:{characters:''}}]}])
  assert.equal(bringsAdditions(rows),true);
});

// ---- the page --------------------------------------------------------------
const sent=[];let linkWorker=null;
globalThis.Worker=class{
 constructor(url){this.listeners=[];if(/f-choice/.test(String(url)))linkWorker=this;}
 addEventListener(type,listener){if(type==='message')this.listeners.push(listener);} removeEventListener(){} terminate(){}
 postMessage(message){sent.push(message);}
 emit(data){for(const listener of this.listeners)listener({data});return settle();}
};
const base=(recordIndex,name)=>({recordIndex,name,nameStatus:'decoded',recordKind:'regular',editable:true,readOnlyReason:null,defaultVisible:true});
function openSession(units){
 state.mode='editor';state.editorSessionToken='token';state.editorGameId='srwf-final';state.editorBaseReleaseId='synthetic-final-9-c';state.editorBusy=false;state.release={id:'synthetic-final-9-c',gameId:'srwf-final'};
 state.editorNightlyFull=true;state.editorLinkedDisc=false;sent.length=0;byId('editorWorkspace').hidden=false;byId('editorError').hidden=true;
 hooks.installEditorRows({units:[1,2,3].map(id=>({...base(id,`기체${id}`),hp:1000,en:100,armor:500,speed:50,limit:100,move:5,ground:4,sea:2,air:0,space:4,weaponList:null})),
  pilots:[],weapons:[1,2,3].map(id=>({...base(id,`무기${id}`),nameEditable:true,attack:1000,hit:10,critical:4,minRange:1,maxRange:4,terrain:0xef,energy:10,owners:[],ownerUnits:[],ownerCount:0,ownerNames:[],ownership:'unowned',unverifiedOwnerUnits:[]})),
  pilotAliases:[],unitAbilityNames:[],pilotAbilityNames:[]});
 editorChanges.reset();
 // Units that were added before: only their number matters here.
 for(let i=0;i<units;i++)state.editorUnits.push({...base(430+i,'서바인'),construction:{preset:'sirbine'},original:{}});
}
const fileOf=tables=>serializePreset(buildPreset({gameId:'srwf-final',releaseId:'synthetic-final-9-c'},tables));
const renamed=()=>fileOf({weapon:[{recordIndex:2,name:'새 이름',original:{name:'무기2'}}]});
async function applyFile(){
 const text=renamed();assert.equal(await editorChanges.loadFile({name:'edits.json',size:Buffer.byteLength(text),text:async()=>text}),true);
 byId('editorPresetApplyAll').click();assert.equal(state.editorWeapons[1].name,'새 이름');await settle();
 return sent.filter(message=>message.type==='PREFLIGHT');
}
const answer=(type,extra)=>{hooks.handleEditorWorkerMessage({data:{type,jobId:state.editorJobId,...extra}});return settle();};
test('a loaded file that does not fit is reported at once, before a save',async()=>{
 const most=NIGHTLY_ROOM.solo.units.sirbine;openSession(most+3);
 assert.equal((await applyFile()).length,1,'the writer is asked right away');
 await answer('ERROR',{error:{code:'EDITOR_STORAGE_INVALID',message:'full',details:{decodedBytes:2,maximumBytes:1}}});
 for(const id of ['editorChangesMessage','editorError'])for(const number of [most+3,most])assert.ok(byId(id).textContent.includes(String(number)),`${id} ${number}`);
 // It names the panel with the limits as that panel is headed.
 assert.ok(byId('editorError').textContent.includes(byId('nightlyLimitsHeading').textContent));
 assert.equal(byId('editorChangesMessage').dataset.tone,'error');assert.equal(state.editorBusy,false);
 editorChanges.close();
});
test('a check that ends with a part over its limit is reported like a refusal',async()=>{
 const most=NIGHTLY_ROOM.solo.units.sirbine;
 for(const id of ['tsr-disk','weapon-names']){
  openSession(most+1);await applyFile();
  await answer('PREFLIGHT_COMPLETE',{budget:{schema:'srwf.editor-storage-budget.v1',canExport:false,rows:[{id,label:'자리',usedBytes:1010,limitBytes:1000,remainingBytes:-10,fixed:false}]},safetyWarnings:[]});
  for(const element of ['editorChangesMessage','editorError'])for(const number of [most+1,most,'1,010','1,000'])assert.ok(byId(element).textContent.includes(String(number)),`${id} ${element} ${number}`);
  assert.equal(byId('editorChangesMessage').dataset.tone,'error');editorChanges.close();
 }
});
test('a loaded file that fits says nothing of limits, and the button shows the changes again',async()=>{
 openSession(1);await applyFile();
 await answer('PREFLIGHT_COMPLETE',{budget:{schema:'srwf.editor-storage-budget.v1',canExport:true,rows:[]},safetyWarnings:[]});
 assert.equal(byId('editorError').hidden,true);assert.notEqual(byId('editorChangesMessage').dataset.tone,'error');
 assert.ok(byId('editorState').textContent.includes(String(state.editorChangeCount)));
 editorChanges.close();
});
test('edits that wait in their list are asked about before another disc takes their place',async()=>{
 openSession(0);const text=fileOf({unit:[{recordIndex:1,name:'기체1',hp:1500,original:{hp:1000}}]});
 assert.equal(hooks.sessionHasUnsavedEdits(),false);
 await editorChanges.loadFile({name:'edits.json',size:Buffer.byteLength(text),text:async()=>text});
 const ask=globalThis.confirm,asked=[];globalThis.confirm=prompt=>{asked.push(prompt);return false;};
 try{assert.equal(hooks.confirmReplaceEditorSession(),false);assert.ok(asked[0].includes(editorChanges.waiting()));}finally{globalThis.confirm=ask;}
 editorChanges.drop();assert.equal(hooks.sessionHasUnsavedEdits(),false);
});
test('plain numbers are applied without asking the writer',async()=>{
 openSession(1);const text=fileOf({unit:[{recordIndex:1,name:'기체1',hp:1500,original:{hp:1000}}]});
 await editorChanges.loadFile({name:'edits.json',size:Buffer.byteLength(text),text:async()=>text});byId('editorPresetApplyAll').click();await settle();
 assert.equal(state.editorUnits[0].hp,1500);assert.equal(sent.some(message=>message.type==='PREFLIGHT'),false);editorChanges.close();
});
test('the hint of the misc tab names the same limits',()=>{
 const view={gameId:'srwf-final',provenanceMode:'nightly-linked',nightlyFull:true,units:[],pilots:[],weapons:[],pilotAliases:[],unitAbilityNames:[],pilotAbilityNames:[]};
 const shown=linkedDisc=>{hooks.installEditorRows({...view,linkedDisc});return byId('nightlyLimitsText').textContent.match(/\d+/g).map(Number);};
 for(const [linked,kinds] of [[false,['solo','solo4']],[true,['linked']]]){
  const numbers=shown(linked);for(const kind of kinds)for(const number of [NIGHTLY_ROOM[kind].units.sirbine,NIGHTLY_ROOM[kind].weapon,NIGHTLY_ROOM[kind].glyph])assert.ok(numbers.includes(number),`${kind} ${number}`);
 }
});

// A new standalone session with that many added units, linked to F.
let links=0;
async function openLinked(units){
 openSession(units);
 Object.assign(state,{editorSessionToken:`linked ${++links}`,release:SOLO,editorBaseReleaseId:SOLO.id,editorBaseTargetHash:SOLO.target.sha256,editorProvenance:'nightly-linked',workflowStockSelection:{blob:new Blob(['stock'])}});
 const donor=new Blob(['F']);Object.defineProperty(donor,'size',{value:NIGHTLY.descriptor.donorSize});
 const input=byId('nightlyFChoiceFile');input.files=[donor];input.dispatchEvent({type:'change',target:input});
 await linkWorker.emit({type:'connected',job:sent.at(-1).job,sha256:NIGHTLY.target.sha256});
}
const numbers=()=>byId('editorError').hidden?[]:byId('editorError').textContent.match(/\d+/g)??[];
test('what is over the standalone limit too has to go before an F-linked save, and that is said',async()=>{
 const own=NIGHTLY_ROOM.solo.units.sirbine,linked=NIGHTLY_ROOM.linked.units.sirbine;
 try{
  await openLinked(own+4);assert.deepEqual(numbers(),[own+3,linked,own+4,own].map(String));
  // Within it, only the linked disc's own limit is spoken of.
  await openLinked(own);assert.deepEqual(numbers(),[own-1,linked].map(String));
 }finally{state.workflowStockSelection=null;state.editorProvenance='stock';}
});
test('the F link says at once what is too much, and names what stays out and what is full',async()=>{
 const most=NIGHTLY_ROOM.linked.units.sirbine;
 try{
  await openLinked(most+4);
  // One unit of a kind takes the place of the one the F-linked disc ships.
  assert.deepEqual(numbers().slice(0,2),[String(most+3),String(most)]);
  const link=async()=>{state.editorBusy=true;await answer('EXPORT_COMPLETE',{result:{outputBlob:new Blob(['solo']),sha256:'a'.repeat(64)}});return sent.at(-1).job;};
  await linkWorker.emit({type:'partial',job:await link(),left:[{kind:'terrain',recordIndex:136,name:'지형 #136',field:'defenseBonus',reason:'terrain-use'},{kind:'unit',recordIndex:440,name:'서바인 11호',field:'addition',reason:'no-unit-place',places:{wanted:3,free:1}}]});
  const text=byId('editorError').textContent;
  for(const name of ['지형 #136','서바인 11호'])assert.ok(text.includes(name),name);
  assert.doesNotMatch(text,/undefined|terrain-use|no-unit-place|addition|defenseBonus/);
  await linkWorker.emit({type:'error',job:await link(),code:'EDITOR_STORAGE_INVALID',message:'full',details:{decodedBytes:2,maximumBytes:1}});
  assert.ok(byId('editorError').textContent.includes(String(most+4)));assert.doesNotMatch(byId('editorError').textContent,/full/);
 }finally{state.workflowStockSelection=null;state.editorProvenance='stock';}
});

test('the changes number stays the same one after the Fourth import and after taking it back',async()=>{
 const disc=buildDisc({slot:packGreedy(constructionGame('srwf-final',{clones:true})),product:'20612G'});
 const {session,view}=await createEditorInspector(trustFor(disc,[],'srwf-final')).inspectPatchedImage(disc.blob,descriptorFor(disc,{gameId:'srwf-final'}));
 state.editorSessionToken=session.sessionToken;state.editorNightlyFull=false;state.editorBusy=false;
 hooks.installEditorRows(view);state.editorAliceRows=[aliceEditorRow({enabled:false})];
 // The seven free places, as the inspector reports them on a full session.
 for(const row of state.editorUnits)if(row.recordIndex>=50&&row.recordIndex<=56){row.restorationEligible=true;row.recordKind='unused-filler';row.construction=null;}
 hooks.commitSrw4UnusedImport(planSrw4UnusedImport(state.editorUnits,state.editorWeapons,'srwf-final'),{targetMapIcons:null});
 assert.equal(state.editorAliceRows[0].enabled,1);
 assert.equal(state.editorChangeCount,hooks.countEditorChanges(),'after the import');
 sent.length=0;const undo=byId('srw4SourcePanel').children[1].children[1];undo.disabled=false;undo.click();await settle();
 assert.equal(sent.at(-1)?.type,'SRW4_DISCONNECT');await answer('SRW4_SOURCE_COMPLETE',{catalog:null});
 assert.equal(state.editorAliceRows[0].enabled,0);assert.equal(state.editorUnits.some(row=>row.pendingConstruction),false);
 assert.equal(state.editorChangeCount,hooks.countEditorChanges(),'after taking it back');
 assert.ok(byId('editorState').textContent.length>0);
});
