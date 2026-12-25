// No file is offered before it has been opened again and every requested value
// was found in it: the comparison itself, and the worker step around it.
import assert from 'node:assert/strict';
import test from 'node:test';
import {createEditorInspector,exportEditedImage} from '../assets/editor-core.mjs';
import {createEditorWorker} from '../assets/editor-worker.mjs';
import {carrySession} from '../assets/editor-carry.mjs';
import {buildSessionRequest} from '../assets/editor-session-rows.mjs';
import {findUnsavedEdit} from '../assets/editor-reopen-check.mjs';
import {GAME,makeBase,trustFor} from './helpers/synthetic-game.mjs';
import {skillTable} from './helpers/synthetic-pilots.mjs';
import {asset,discBlob,DISCS,have,sessionOf} from './helpers/nightly-golden.mjs';

let cache=null;
const source=()=>cache??=makeBase({pilotTable:skillTable()});
const [{outputCrc32},{Crc32},{isLocalImageId}]=await Promise.all(['output-crc.mjs','crc32.mjs','editor-provenance.mjs'].map(asset));
const requestOf=(view,change=()=>{})=>{const session=carrySession(view);change(session);return buildSessionRequest({...session,upgradeCosts:session.upgradeCosts});};
const at=(rows,id)=>rows.find(row=>row.recordIndex===id);

test('every kind of requested value is looked for in the reopened image',async()=>{
 const {opened:{view}}=await source(),unit=view.units.find(row=>row.editable&&!row.abilityLocks?.slots?.length),pilot=view.pilots.find(row=>row.editable&&row.statsValid&&row.specialAbilities.length>1),weapon=view.weapons.find(row=>row.editable).recordIndex;
 assert.equal(findUnsavedEdit(requestOf(view),view),null);
 const found=change=>findUnsavedEdit(requestOf(view,change),view);
 assert.deepEqual(found(s=>{at(s.units,unit.recordIndex).hp+=1;}),{kind:'unit',recordIndex:unit.recordIndex,field:'hp'});
 assert.deepEqual(found(s=>{at(s.pilots,pilot.recordIndex).atk^=1;}),{kind:'pilot',recordIndex:pilot.recordIndex,field:'atk'});
 assert.deepEqual(found(s=>{at(s.pilots,pilot.recordIndex).specialAbilities=[];}),{kind:'pilot',recordIndex:pilot.recordIndex,field:'specialAbilities'});
 assert.deepEqual(found(s=>{at(s.pilots,pilot.recordIndex).spirits[0].level+=1;}),{kind:'pilot',recordIndex:pilot.recordIndex,field:'spirits'});
 assert.deepEqual(found(s=>{at(s.weapons,weapon).attack+=1;}),{kind:'weapon',recordIndex:weapon,field:'attack'});
 // The numbers of a protagonist's list are the list itself, read as numbers.
 const listOnly={...view,pilots:view.pilots.map(row=>row===pilot?{...row,statsValid:false}:row)},inList=change=>findUnsavedEdit(requestOf(view,s=>change(at(s.pilots,pilot.recordIndex))),listOnly);
 assert.equal(inList(row=>{row.atk^=1;}),null);assert.equal(inList(row=>{row.spirits[0].level+=1;}).field,'spirits');
 // Ladder skills may be given in any order, and what is not there is missing.
 const request=requestOf(view);at(request.pilotEdits,pilot.recordIndex).specialAbilities.reverse();assert.equal(findUnsavedEdit(request,view),null);
 assert.deepEqual(findUnsavedEdit({...request,criticalFix:true},{...view,criticalFix:{enabled:false}}),{kind:'switch',field:'criticalFix'});
 assert.deepEqual(findUnsavedEdit({...request,weaponNameEdits:[{recordIndex:weapon,text:'새 이름'}]},view),{kind:'weapon',recordIndex:weapon,field:'name'});
 assert.deepEqual(findUnsavedEdit({...request,unitRestorations:[{recordIndex:unit.recordIndex,preset:'sirbine'}]},view),{kind:'unit',recordIndex:unit.recordIndex,field:'construction'});
});

test('what the request does not name has to be as it was in the opened image',async()=>{
 const {opened:{view:base}}=await source(),weapon=base.weapons.find(row=>row.editable&&row.name),unit=base.units.find(row=>row.editable),list=count=>({status:'known',placeholder:false,entries:Array.from({length:count},(_,i)=>({weaponIndex:weapon.recordIndex,slot:i+1,ammoSlot:0,raw:[0,1,0,0]}))});
 // Two of each kind that a request names only when it changed, so that one can be edited and the other one not.
 const pair=(row,...fields)=>[{...row,...fields[0]},{...row,...fields[1]}],plane=tiles=>({width:2,height:2,tiles});
 const view={...base,units:base.units.map(row=>row===unit?{...row,weaponList:list(2)}:row),upgradeCosts:pair({cost:100},{recordIndex:3},{recordIndex:4}),titleLogo:{enabled:true},dictionaryPortraits:{enabled:false},criticalFix:{enabled:false},
  deployments:pair({editable:true,x:1,y:2,rewardSelector:255,unitId:3,pilotId:4,level:5},{recordIndex:'1:10'},{recordIndex:'1:22'}),
  events:pair({editable:true,turn:4,eventRule1:67},{recordIndex:'9:1'},{recordIndex:'9:2'}),objectives:pair({editable:true,deadline:9},{recordIndex:'1:1'},{recordIndex:'1:2'}),
  rosterLevels:pair({editable:true,initialLevel:7,unitId:1,pilotId:1},{recordIndex:'2:1'},{recordIndex:'2:2'}),maps:[{mapIndex:0,mapSlots:[0],bankIndex:0,planes:[plane([1,2,3,4]),plane([5,6,7,8])]}]};
 const request={...requestOf(view),deploymentEdits:[{recordIndex:'1:10',x:6,y:2,rewardSelector:255}],eventEdits:[{recordIndex:'9:1',turn:5}],mapEdits:[{mapIndex:0,plane:0,x:1,y:1,tileId:9}]};
 // A turn and the condition behind it are one value on the disc.
 const written={...view,deployments:[{...view.deployments[0],x:6},view.deployments[1]],events:[{...view.events[0],turn:5,eventRule1:83},view.events[1]],maps:[{...view.maps[0],planes:[plane([1,2,3,9]),view.maps[0].planes[1]]}]};
 assert.equal(findUnsavedEdit(request,written,view),null);
 const second=(key,at,change)=>({...written,[key]:written[key].map((row,i)=>i===at?{...row,...change}:row)}),rowAt=(key,id)=>written[key].findIndex(row=>row.recordIndex===id);
 
 for(const [change,kind,recordIndex,field] of [
  [second('deployments',1,{y:3}),'deployment','1:22','y'],[second('deployments',0,{x:6,unitId:8}),'deployment','1:10','unitId'],[second('events',1,{turn:6}),'event','9:2','turn'],
  [second('objectives',0,{deadline:8}),'objective','1:1','deadline'],[second('rosterLevels',1,{initialLevel:8}),'roster','2:2','initialLevel'],[second('upgradeCosts',1,{cost:110}),'upgrade',4,'cost'],
  [second('weapons',rowAt('weapons',weapon.recordIndex),{name:'다른 이름'}),'weapon',weapon.recordIndex,'name'],[second('units',rowAt('units',unit.recordIndex),{weaponList:list(3)}),'unit',unit.recordIndex,'weaponAdditions'],
  [{...written,maps:[{...written.maps[0],planes:[written.maps[0].planes[0],plane([5,6,7,0])]}]},'map',0,'tileId'],
 ])assert.deepEqual(findUnsavedEdit(request,change,view),{kind,recordIndex,field,reason:'unasked'});
 for(const field of ['titleLogo','dictionaryPortraits','criticalFix']){
  const silent={...request};delete silent[field];
  assert.deepEqual(findUnsavedEdit(silent,{...written,[field]:{enabled:!view[field].enabled}},view),{kind:'switch',field,reason:'unasked'});
 }
});

function workerOver(api){
 const posts=[],waiting=[];let handler;
 const scope={addEventListener:(type,listener)=>{handler=listener;},postMessage:message=>{posts.push(message);for(const wake of waiting.splice(0))wake();}};if(api)createEditorWorker(scope,api);
 const send=async(data,...ends)=>{const from=posts.length;handler({data});for(;;){const end=posts.slice(from).find(post=>ends.includes(post.type));if(end)return {end,posts:posts.slice(from)};await new Promise(resolve=>waiting.push(resolve));}};
 return {scope,send,cancel:jobId=>handler({data:{type:'CANCEL',jobId}}),posts};
}
const ENDS=['EXPORT_COMPLETE','ERROR','CANCELLED'],PROGRESS=result=>result.posts.filter(post=>post.type==='PROGRESS').map(post=>post.phase);
async function openWorker(extra={}){
 const {disc,profile}=await source(),{inspectPatchedImage}=createEditorInspector(trustFor(disc,[profile])),opens=[],base={inspectPatchedImage:(blob,...rest)=>{opens.push(rest);return inspectPatchedImage(blob,...rest);},exportEditedImage,findUnsavedEdit,outputCrc32};
 const worker=workerOver({...base,...extra}),{end}=await worker.send({type:'INSPECT',jobId:'inspect-01',imageBlob:disc.blob,descriptor:{gameId:GAME,targetSize:disc.image.length,targetSha256:disc.sha256,imageKind:'accepted'}},'INSPECT_COMPLETE','ERROR');
 assert.equal(end.type,'INSPECT_COMPLETE');const unit=end.view.units.find(row=>row.editable&&!row.abilityLocks?.slots?.length).recordIndex;
 return {...worker,opens,disc,unit,view:end.view,edit:(hp=1)=>requestOf(end.view,s=>{at(s.units,unit).hp+=hp;})};
}
let jobs=0;const exporting=request=>({type:'EXPORT',jobId:`export-${String(++jobs).padStart(3,'0')}`,request});

test('the worker opens what it wrote the way a later visit does, once per file',async()=>{
 const worker=await openWorker(),request=worker.edit(),first=await worker.send(exporting(request),...ENDS);
 assert.equal(first.end.type,'EXPORT_COMPLETE');assert.equal(PROGRESS(first).at(-1),'output-check');
 const [descriptor,options]=worker.opens.at(-1);assert.equal(worker.opens.length,2);
 assert.deepEqual(descriptor,{gameId:GAME,targetSize:worker.disc.image.length,targetSha256:worker.disc.sha256,imageKind:'local'});assert.equal(options.tailReferenceBlob,worker.disc.blob);
 // The same request again is the same file; an unchanged one is the open file.
 assert.equal((await worker.send(exporting(request),...ENDS)).end.result.outputBlob,first.end.result.outputBlob);
 assert.equal((await worker.send(exporting(requestOf(worker.view)),...ENDS)).end.result.outputBlob,worker.disc.blob);assert.equal(worker.opens.length,2);
});
// The linked disc takes the edits from what the reopened file shows; that file itself is only a step on the way.
test('a file is checked, never hashed, and one made for the linked disc is never mistaken for one to offer',async()=>{
 const worker=await openWorker(),request=worker.edit(),linked=await worker.send({...exporting(request),forLinkedDisc:true},...ENDS),{result}=linked.end;
 assert.equal(linked.end.type,'EXPORT_COMPLETE');assert.ok(!PROGRESS(linked).includes('output-hash'));assert.equal(PROGRESS(linked).at(-1),'output-check');
 assert.deepEqual([result.sha256,result.receipt,result.verifiedBinCrc32],[null,null,undefined]);
 assert.equal(at(result.view.units,worker.unit).hp,at(worker.view.units,worker.unit).hp+1);
 // The same edits without the F link: the same file serves both. It is offered by a name of its own, with the checksum
 // of its ZIP, and nobody has hashed it.
 const offered=await worker.send(exporting(request),...ENDS),plain=offered.end.result;assert.ok(!PROGRESS(offered).includes('output-hash'));
 assert.ok(isLocalImageId(plain.sha256));assert.equal(plain.receipt.sha256,plain.sha256);assert.equal(plain.view,undefined);assert.equal(plain.outputBlob,result.outputBlob);
 assert.equal(plain.verifiedBinCrc32,new Crc32().update(new Uint8Array(await plain.outputBlob.arrayBuffer())).value());
 const again=(await worker.send({...exporting(request),forLinkedDisc:true},...ENDS)).end.result;assert.equal(again.outputBlob,plain.outputBlob);assert.equal(again.sha256,null);assert.ok(again.view);
 // Without an edit it is the open file, with the hash it was opened by.
 const open=(await worker.send({...exporting(requestOf(worker.view)),forLinkedDisc:true},...ENDS)).end.result;assert.equal(open.outputBlob,worker.disc.blob);assert.equal(open.sha256,worker.disc.sha256);assert.equal(open.view.targetHash,worker.disc.sha256);
});
test('a file that does not hold the edits is never offered, and the session goes on',async()=>{
 let spoil=true;
 const worker=await openWorker({exportEditedImage:(session,request,options)=>exportEditedImage(session,spoil?{...request,unitEdits:request.unitEdits.map(edit=>edit.recordIndex===worker.unit?{...edit,fields:{...edit.fields,hp:edit.fields.hp+7}}:edit)}:request,options)});
 const refused=await worker.send(exporting(worker.edit()),...ENDS);
 assert.deepEqual(refused.end.error.details,{reason:'missing',kind:'unit',recordIndex:worker.unit,field:'hp'});assert.equal(refused.end.error.code,'EDITOR_OUTPUT_CHECK_FAILED');
 assert.ok(!refused.posts.some(post=>post.type==='EXPORT_COMPLETE'));
 spoil=false;assert.equal((await worker.send(exporting(worker.edit()),...ENDS)).end.type,'EXPORT_COMPLETE');
});
test('a file that goes with a save is checked like a download',async()=>{
 let spoil=true;const name=(request,recordIndex)=>({...request,weaponNameEdits:[{recordIndex,text:'가나'}]});
 const worker=await openWorker({exportEditedImage:(session,request,options)=>exportEditedImage(session,spoil?name(request,named):request,options)}),named=worker.view.weapons.find(row=>row.nameEditable).recordIndex;
 const asked=()=>({type:'ANIMATION_SOURCE',previewId:`animation-${++jobs}`,sessionToken:worker.view.sessionToken,request:worker.edit(),includeSaveCatalog:true}),ends=['ANIMATION_SOURCE_COMPLETE','ANIMATION_SOURCE_ERROR'];
 const refused=(await worker.send(asked(),...ends)).end,plain=(await worker.send(exporting(worker.edit()),...ENDS)).end;
 assert.deepEqual([refused.type,refused.errorCode,refused.details],['ANIMATION_SOURCE_ERROR','EDITOR_OUTPUT_CHECK_FAILED',{reason:'unasked',kind:'weapon',recordIndex:named,field:'name'}]);assert.deepEqual(plain.error.details,refused.details);
 // One reading of a good file serves the check, the save and the download.
 spoil=false;const opens=worker.opens.length,saved=(await worker.send(asked(),...ends)).end;assert.equal(saved.type,'ANIMATION_SOURCE_COMPLETE');assert.equal(saved.saveCatalog.targetHash,saved.saveOutput.sha256);
 assert.equal((await worker.send(exporting(worker.edit()),...ENDS)).end.result.outputBlob,saved.blob);assert.equal(worker.opens.length,opens+1);
});
test('a file that a later visit would refuse is never offered',async()=>{
 const worker=await openWorker({exportEditedImage:async(...args)=>{const result=await exportEditedImage(...args),bytes=new Uint8Array(await result.outputBlob.arrayBuffer());bytes[17*2352+100]^=1;return {...result,outputBlob:new Blob([bytes])};}});
 const {end}=await worker.send(exporting(worker.edit()),...ENDS);assert.equal(end.type,'ERROR');assert.deepEqual([end.error.code,end.error.details],['EDITOR_OUTPUT_CHECK_FAILED',{reason:'unreadable',cause:'EDITOR-CUSTOM-PROVENANCE'}]);
 // A disc that says the Fourth stages are in it has to show them.
 const cartridge=await openWorker({exportEditedImage:async(...args)=>({...await exportEditedImage(...args),srw4Installed:true})}),missing=await cartridge.send(exporting(cartridge.edit()),...ENDS);
 assert.equal(missing.end.error.details.field,'srw4Installed');
});
test('stopping, a lost file and a disc that needs its unedited image are not a failed check',async()=>{
 const {disc,profile}=await source(),{inspectPatchedImage}=createEditorInspector(trustFor(disc,[profile]));let second=async()=>{};
 const outcome=async(what,during)=>{
  let opens=0;second=what;const worker=await openWorker({inspectPatchedImage:async(blob,descriptor,options)=>{if(++opens>1)await second(options);return inspectPatchedImage(blob,descriptor,options);}});
  const request=exporting(worker.edit()),run=worker.send(request,...ENDS);await during?.(worker,request);return (await run).end;
 };
 const stopped=await outcome(({signal})=>new Promise((resolve,reject)=>signal.addEventListener('abort',()=>reject(signal.reason))),async(worker,{jobId})=>{while(!worker.posts.some(post=>post.phase==='output-check'))await new Promise(resolve=>setTimeout(resolve,2));worker.cancel(jobId);});
 assert.equal(stopped.type,'CANCELLED');
 assert.equal((await outcome(()=>{throw new DOMException('gone','NotReadableError');})).error.code,'EDITOR_IMAGE_READ_FAILED');
 assert.equal((await outcome(()=>{throw Object.assign(Error('reference'),{code:'EDITOR_TSR_REFERENCE_REQUIRED'});})).type,'EXPORT_COMPLETE');
});

// A phone can break off a long read of a file that is whole. That is not the edits' fault and not a reason to refuse it.
test('a reopening that could not read the file is tried once more in bounded slices',async()=>{
 const {disc,profile}=await source(),{inspectPatchedImage}=createEditorInspector(trustFor(disc,[profile]));
 const reads=[];let fail=1;
 const worker=await openWorker({inspectPatchedImage:async(blob,descriptor,options)=>{
  if(descriptor.imageKind==='local'){reads.push(options.readInSlices===true);if(fail-->0)throw Object.assign(Error('short'),{code:'EDITOR_IMAGE_READ_FAILED'});}
  return inspectPatchedImage(blob,descriptor,options);}});
 assert.equal((await worker.send(exporting(worker.edit()),...ENDS)).end.type,'EXPORT_COMPLETE');assert.deepEqual(reads,[false,true]);
 // Twice in a row it is reported as a reading problem, never as edits that did not hold.
 reads.length=0;fail=2;const {end}=await worker.send(exporting(worker.edit(2)),...ENDS);
 assert.equal(end.error.code,'EDITOR_IMAGE_READ_FAILED');assert.deepEqual(reads,[false,true]);
});
test('a stream that ends early is finished in slices, for both hashes',async()=>{
 const {hashNightlyBlob}=await asset('nightly-linked-trust.mjs'),{disc}=await source();
 // A blob whose stream stops after its first chunk without an error, as some Android document providers do.
 const short=blob=>({size:blob.size,type:'',slice:(...range)=>blob.slice(...range),arrayBuffer:()=>blob.arrayBuffer(),
  stream:()=>{const reader=blob.stream().getReader();let sent=false;return new ReadableStream({async pull(controller){if(sent){controller.close();reader.cancel().catch(()=>{});return;}const {done,value}=await reader.read();if(done){controller.close();return;}sent=true;controller.enqueue(value.subarray(0,Math.min(value.length,4096)));}});}});
 const bytes=new Uint8Array(3*1024*1024+17);for(let i=0;i<bytes.length;i++)bytes[i]=i*31+(i>>9)&255;
 const whole=new Blob([bytes]);
 assert.equal(await hashNightlyBlob(short(whole)),await hashNightlyBlob(whole));
 assert.equal(await hashNightlyBlob(short(whole)),await hashNightlyBlob(whole,undefined,{readInSlices:true}));
 // The editor's own hash, through the reader a later visit uses.
 const {profile}=await source(),{inspectPatchedImage}=createEditorInspector(trustFor(disc,[profile]));
 const proxy=new Proxy(disc.blob,{get:(target,key)=>key==='stream'?short(target).stream:typeof target[key]==='function'?target[key].bind(target):target[key]});
 const opened=await inspectPatchedImage(proxy,{gameId:GAME,targetSize:disc.image.length,targetSha256:disc.sha256,imageKind:'accepted'},{});
 assert.equal(opened.view.targetHash,disc.sha256);
});

// The worker of the page itself, with real discs.
const wanted=(name,view)=>{const s=name==='v03'?carrySession(view):sessionOf(view);at(s.units,32).hp+=100;at(s.pilots,309).spirits[0].level+=1;at(s.weapons,6).name='새 사벨';
 // One step of an enemy in the scenario body, and three tiles of a map, that ship without a spare byte.
 const enemy=s.scenario.rows('deployment').find(row=>row.editable&&row.scenarioSlots.includes(147)&&row.recordIndex.endsWith(':4098'));enemy.x-=1;
 const {tiles,width}=s.scenario.maps.find(map=>map.mapIndex===29).planes[0],spots=tiles.flatMap((tile,i)=>i%width>1&&i%width+2<width&&tile!==tiles[i-1]&&tiles[i-1]===tiles[i-2]&&tiles[i+1]===tiles[i-1]?[i]:[]).slice(0,3);
 assert.equal(spots.length,3);for(const i of spots)s.scenario.cell(29,0,i%width,Math.floor(i/width)).tileId=tiles[i-1];
 return buildSessionRequest({...s,upgradeCosts:s.upgradeCosts});};
const inspecting=(blob,sha256='0'.repeat(64))=>({type:'INSPECT',jobId:'inspect-01',imageBlob:blob,descriptor:{gameId:GAME,imageKind:'local',targetSize:blob.size,targetSha256:sha256}});
for(const name of [...DISCS,'v03'])test(`${name}: what the page's worker offers has been opened again`,{skip:!have(name),timeout:600000},async()=>{
 const blob=await discBlob(name),previous=globalThis.self,worker=workerOver();
 globalThis.self=worker.scope;
 try{await import(`../assets/editor-worker.mjs?disc-test=${name}`);}finally{if(previous===undefined)delete globalThis.self;else globalThis.self=previous;}
 const {end:{view}}=await worker.send(inspecting(blob,name==='v03'?await (await asset('nightly-linked-trust.mjs')).hashNightlyBlob(blob):undefined),'INSPECT_COMPLETE','ERROR');
 const saved=await worker.send(exporting(wanted(name,view)),...ENDS);assert.equal(saved.end.type,'EXPORT_COMPLETE');assert.equal(PROGRESS(saved).at(-1),'output-check');
});
test('linked: a file with a foreign byte in the F copy never reaches the page',{skip:!have('linked'),timeout:600000},async()=>{
 const main=await asset('nightly-main-editor.mjs'),{locateIsoFiles,readCdUserExtent,rewriteCdUserExtent}=await asset('editor-core.mjs');
 const worker=workerOver({findUnsavedEdit,inspectPatchedImage:main.inspectNightlyMainEditor,isNumbersOnly:session=>!main.isFullNightlySession(session),exportEditedImage:async(...args)=>{
  const result=await main.exportNightlyMainEditor(...args),{zzfstat}=await locateIsoFiles(result.outputBlob,undefined,['ZZFSTAT.BIN']),bytes=await readCdUserExtent(result.outputBlob,zzfstat.extentLba,zzfstat.byteLength,{});
  bytes[6000]^=1;return {...result,outputBlob:(await rewriteCdUserExtent(result.outputBlob,zzfstat,bytes,{})).outputBlob};
 }});
 const {end:{view}}=await worker.send(inspecting(await discBlob('linked')),'INSPECT_COMPLETE','ERROR'),{end}=await worker.send(exporting(wanted('linked',view)),...ENDS);
 assert.deepEqual([end.type,end.error?.code],['ERROR','EDITOR_OUTPUT_CHECK_FAILED']);
});
