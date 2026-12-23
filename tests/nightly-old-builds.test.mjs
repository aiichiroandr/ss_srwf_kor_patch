import assert from 'node:assert/strict';
import {existsSync,openAsBlob,readFileSync,readdirSync} from 'node:fs';
import {createRequire} from 'node:module';
import {join} from 'node:path';
import test from 'node:test';
import {assetUrl} from './helpers/asset-url.mjs';

// Some modules load their own data files; the site serves them over HTTP.
const nativeFetch=globalThis.fetch;
globalThis.fetch=async(url,options)=>{const file=new URL(url);if(file.protocol!=='file:')return nativeFetch(url,options);file.search='';return new Response(readFileSync(file));};
const asset=name=>import(assetUrl(name));
const {NIGHTLY_BUILDS,NIGHTLY_BUILD_DATA}=await asset('nightly-build-digests.mjs'),{LINKED_NIGHTLY_TARGETS,hashNightlyBlob,nightlyBuildStem}=await asset('nightly-linked-trust.mjs');
const {LINKED_SRW4_HASH,SOLO_SRW4_HASH,PREVIOUS_SOLO_SRW4_TARGETS,BROKEN_SRW4_HASH,REPAIRED_SRW4_HASH,nightlySrw4Installed}=await asset('nightly-srw4-profile.mjs');
const {NIGHTLY_EDITOR_TARGETS,inspectNightlyEditorImage}=await asset('nightly-editor-trust.mjs');
const {SOLO}=await asset('nightly-solo-build.mjs'),{NIGHTLY}=await asset('nightly-build.mjs');
const {proveNightlyBase}=await asset('nightly-migration.mjs'),{openNightlyEditor}=await asset('nightly-reedit.mjs');
const main=await asset('nightly-main-editor.mjs'),{carryNightlyNumbers,carryRequest,carrySession}=await asset('editor-carry.mjs');

test('every published v0.4 build can be told from an image edited with it',()=>{
 const known=NIGHTLY_BUILDS.map(build=>build.sha256);
 // A new release belongs in the table too: its edited images outlive it.
 for(const sha of [...Object.keys(LINKED_NIGHTLY_TARGETS),...Object.keys(PREVIOUS_SOLO_SRW4_TARGETS),...Object.keys(NIGHTLY_EDITOR_TARGETS),
  SOLO.target.sha256,SOLO_SRW4_HASH,NIGHTLY.target.sha256,LINKED_SRW4_HASH])assert.ok(known.includes(sha),sha);
 assert.equal(new Set(known).size,known.length);
 assert.equal(new Set(NIGHTLY_BUILDS.map(build=>`${build.data} ${build.disc}`)).size,known.length);
 for(const build of NIGHTLY_BUILDS){
  assert.ok(nightlyBuildStem(build.sha256),build.sha256);
  assert.equal(build.solo,!Object.hasOwn(LINKED_NIGHTLY_TARGETS,build.sha256));
  assert.match(build.sha256+NIGHTLY_BUILD_DATA[build.data]+build.disc,/^[0-9a-f]{192}$/);
 }
});
test('the generator writes the table as it is stored',()=>{
 const {render}=createRequire(import.meta.url)('../scripts/build-nightly-build-digests.cjs');
 assert.equal(render([...NIGHTLY_BUILD_DATA],[...NIGHTLY_BUILDS]),readFileSync(new URL('../assets/nightly-build-digests.mjs',import.meta.url),'utf8'));
});
test('only the image a stand-in was made from opens on it',async()=>{
 await assert.rejects(proveNightlyBase(new Blob(['x'])));
 class Disc extends Blob{get size(){return NIGHTLY.target.size;}stream(){return new Blob(['x']).stream();}}
 await assert.rejects(proveNightlyBase(new Disc()));
 await assert.rejects(openNightlyEditor(new Disc(),new Disc()));
});

const numbers=(recordIndex,stock,values={},extra={})=>({recordIndex,name:`row ${recordIndex}`,identity:`old:${recordIndex}`,...stock,...values,
 nightlyEditableFields:Object.keys(stock),nightlyStock:stock,...extra});
const view=(rows,extra={})=>({gameId:'srwf-final',baseReleaseId:null,units:[],pilots:[],weapons:[],...rows,...extra});
const target=(rows={})=>({gameId:'srwf-final',units:[],pilots:[],weapons:[],...rows});
test('numbers of an earlier build go to the record of the same number',()=>{
 const {preset,left,waiting}=carryNightlyNumbers(view({units:[numbers(2,{hp:3000,en:80},{hp:3300}),numbers(3,{hp:3000})],pilots:[numbers(10,{atk:100},{atk:120})],
  weapons:[numbers(6,{attack:1000,postMove:false},{postMove:true})]}),target());
 assert.deepEqual(preset.units.map(({recordIndex,identity,fields})=>({recordIndex,identity,fields})),[{recordIndex:2,identity:'old:2',fields:{hp:{from:3000,to:3300}}}]);
 assert.deepEqual(preset.pilots[0].fields,{atk:{from:100,to:120}});
 assert.deepEqual(preset.weapons[0].fields,{postMove:{from:false,to:true}});
 assert.deepEqual([left.length,waiting],[0,null]);
});
test('a number too wide for the screen is fitted and named',()=>{
 const {preset,left}=carryNightlyNumbers(view({weapons:[numbers(6,{attack:1000,maxRange:99},{attack:12000,maxRange:200})]}),target());
 assert.deepEqual(preset.weapons[0].fields,{attack:{from:1000,to:9999}});
 assert.deepEqual(left.map(({kind,recordIndex,field})=>[kind,recordIndex,field]),[['weapon',6,'attack'],['weapon',6,'maxRange']]);
});
test('Fourth numbers wait for the cartridge and then find their own rows',()=>{
 const old=view({units:[numbers(434,{hp:3500},{hp:3600}),numbers(2,{hp:3000},{hp:3100})],weapons:[numbers(1332,{attack:2800},{attack:2900},{name:'cannon'})]},{srw4Installed:{aliceEnabled:false}});
 const before=carryNightlyNumbers(old,target({units:[{recordIndex:434,identity:'filler'}],weapons:[{recordIndex:1332,identity:'filler'}]}));
 assert.deepEqual(before.preset.units.map(row=>row.recordIndex),[2]);
 assert.equal(before.preset.weapons.length,0);
 assert.equal(before.left.length,1);
 assert.deepEqual([before.waiting.units.length,before.waiting.weapons.length],[1,1]);
 // The importer took other free places on this disc.
 const connected=target({units:[{recordIndex:440,identity:'new:s',construction:{preset:'sirbine'}}],
  weapons:[{recordIndex:1340,name:'mine',identity:'a',weaponClone:{sourceRecordIndex:511}},{recordIndex:1341,name:'cannon',identity:'b',weaponClone:{sourceRecordIndex:511}}]});
 const after=carryNightlyNumbers(before.waiting,connected);
 assert.deepEqual(after.preset.units.map(({recordIndex,identity,fields})=>({recordIndex,identity,fields})),[{recordIndex:440,identity:'new:s',fields:{hp:{from:3500,to:3600}}}]);
 assert.deepEqual(after.preset.weapons.map(({recordIndex,identity})=>[recordIndex,identity]),[[1341,'b']]);
 assert.deepEqual([after.left.length,after.waiting],[0,null]);
});

// SRWF_GOLDEN_NIGHTLY_DIR holds the user's own solo.bin, solo4.bin, linked.bin
// and linked4.bin of the current build; SRWF_GOLDEN_NIGHTLY_OLD_DIR any
// unedited BINs of earlier builds; SRWF_GOLDEN_SRW4_ROM the Fourth cartridge.
const DIR=process.env.SRWF_GOLDEN_NIGHTLY_DIR,OLD=process.env.SRWF_GOLDEN_NIGHTLY_OLD_DIR,ROM=process.env.SRWF_GOLDEN_SRW4_ROM;
const have=(...names)=>Boolean(DIR)&&names.every(name=>existsSync(join(DIR,`${name}.bin`)));
const disc=name=>openAsBlob(join(DIR,`${name}.bin`));
const EDITS=[['unit',2,'hp',100],['unit',40,'move',1],['pilot',10,'atk',5],['weapon',6,'attack',100],['weapon',6,'maxRange',1]];
const FOURTH=[['unit',434,'hp',100],['weapon',1331,'attack',-100],['weapon',1333,'ammo',3]];
const rowIn=(rows,{kind,id})=>rows.find(row=>row.kind===kind&&row.id===id);
const editsOf=(rows,list)=>list.map(([kind,id,field,by])=>({kind,id,field,value:rowIn(rows,{kind,id}).values[field]+by}));
const undo=(rows,edits)=>edits.map(edit=>({...edit,value:rowIn(rows,edit).stock[edit.field]}));
const TABLE={unit:'units',pilot:'pilots',weapon:'weapons'};
const valueIn=(view,{kind,id,field})=>view[TABLE[kind]].find(row=>row.recordIndex===id)[field];
async function flip(blob,at){const byte=new Uint8Array(await blob.slice(at,at+1).arrayBuffer())[0];return new Blob([blob.slice(0,at),Uint8Array.of(byte^1),blob.slice(at+1)]);}

for(const name of ['solo','solo4','linked','linked4'])test(`${name}: an image with changed numbers proves its own base`,{skip:!have(name)},async()=>{
 const clean=await disc(name),opened=await openNightlyEditor(clean,null),edits=editsOf(opened.rows,[...EDITS,...name==='solo'?[]:FOURTH]);
 const saved=await opened.save(edits),{base,profile}=await proveNightlyBase(saved.outputBlob);
 assert.equal(profile.sha256,opened.baseSha256);
 const again=await openNightlyEditor(base,saved.outputBlob,{customSha256:saved.targetSha256});
 for(const edit of edits)assert.equal(rowIn(again.rows,edit).values[edit.field],edit.value);
 // Saved as it is or with every edit undone, it stays an image of that build.
 const kept=(await again.save([])).outputBlob,same=await openNightlyEditor((await proveNightlyBase(kept)).base,kept);
 for(const edit of edits)assert.equal(rowIn(same.rows,edit).values[edit.field],edit.value);
 const undone=(await again.save(undo(again.rows,edits))).outputBlob,{base:own,profile:found}=await proveNightlyBase(undone);
 assert.deepEqual([own===undone,found.sha256],[true,opened.baseSha256]);
 // A stand-in belongs to the image it was made from, and nothing else may differ.
 await assert.rejects(openNightlyEditor(base,clean),{code:'NIGHTLY_RECONSTRUCTION_MISMATCH'});
 for(const at of [100,886*2352+16+2048,saved.outputBlob.size-1])await assert.rejects(proveNightlyBase(await flip(saved.outputBlob,at)),`byte ${at}`);
});

test('solo: a disc that no build claims is refused as such, not with the words for a failed save',{skip:!have('solo')},async()=>{
 const {locateIsoFiles,readCdUserExtent,rewriteCdUserExtent}=await asset('editor-core.mjs'),clean=await disc('solo');
 const [file]=Object.values(await locateIsoFiles(clean,undefined,['FACE.BIN'])),bytes=await readCdUserExtent(clean,file.extentLba,file.byteLength,{});bytes[bytes.length>>1]^=1;
 const {outputBlob}=await rewriteCdUserExtent(clean,file,bytes);
 await assert.rejects(main.inspectNightlyMainEditor(outputBlob,{gameId:'srwf-final',imageKind:'local',targetSize:outputBlob.size,targetSha256:SOLO.target.sha256}),{code:'NIGHTLY_RECONSTRUCTION_MISMATCH'});
});

async function carryOnto(session,view,inspected){
 const target=carrySession(inspected.view),carried=carryNightlyNumbers(view,target),{exportEditedImage}=await asset('editor-core.mjs');
 const {request,skipped}=carryRequest(carried.preset,target);
 assert.deepEqual(skipped,[]);
 const out=await exportEditedImage(inspected.session,request,{});
 return {...carried,out,view:(await inspectNightlyEditorImage(out.outputBlob,{sha256:out.sha256})).view};
}
const oldBins=OLD&&existsSync(OLD)?readdirSync(OLD).filter(name=>/\.bin$/i.test(name)).sort():[];
test('there are earlier builds to test with',{skip:!OLD},()=>assert.ok(oldBins.length));
for(const file of oldBins)test(`${file}: opens alone after an edit, saves again and moves to the newest build`,{skip:!have('solo','linked')},async()=>{
 const clean=await openAsBlob(join(OLD,file)),{baseSha256:sha,rows,save}=await openNightlyEditor(clean,null),fourth=Boolean(nightlySrw4Installed(sha));
 const baseSha256=sha===BROKEN_SRW4_HASH?REPAIRED_SRW4_HASH:sha; // saving fixes it
 const edits=editsOf(rows,[...EDITS,...fourth||clean.size===NIGHTLY.target.size?FOURTH:[]]),edited=await save(edits);
 const descriptor=blob=>({gameId:'srwf-final',imageKind:'local',targetSize:blob.size,targetSha256:SOLO.target.sha256});
 const open=async out=>main.inspectNightlyMainEditor(out.outputBlob,descriptor(out.outputBlob));
 const {session,view}=await open(edited);
 assert.deepEqual([view.nightlyFull,view.baseTargetSha256,view.targetHash,view.acceptedReleaseMatch],[undefined,baseSha256,edited.targetSha256,false]);
 for(const edit of edits)assert.equal(valueIn(view,edit),edit.value);
 // A second round: one edit taken back, one added, the others left alone.
 const back=undo(rows,edits.filter(edit=>edit.field==='move')),more=[...back,{kind:'unit',id:3,field:'hp',value:4321}];
 const saved=await main.exportNightlyMainEditor(session,{sessionToken:session.sessionToken,nightlyEdits:more}),reopened=await open(saved);
 assert.equal(reopened.view.baseTargetSha256,baseSha256);
 for(const edit of [...more,...edits.filter(edit=>edit.field!=='move')])assert.equal(valueIn(reopened.view,edit),edit.value);
 // The Fourth carryover takes such a linked image, edited or not, as the disc
 // that receives the units, whatever the opener of the newest disc says of it.
 if(clean.size===NIGHTLY.target.size){
  const {readReceivingCatalog}=await asset('save-srw4-carryover-worker.mjs'),catalog=await readReceivingCatalog(edited.outputBlob);
  assert.deepEqual([catalog.targetHash,(await readReceivingCatalog(clean)).targetHash],[edited.targetSha256,sha]);
  for(const edit of edits.filter(({kind,id})=>kind==='unit'&&id>=430))assert.equal(valueIn(catalog,edit),edit.value);
 }
 const solo=clean.size===SOLO.target.size,name=solo?'solo':'linked',newest=solo?SOLO.target.sha256:NIGHTLY.target.sha256;
 const moved=await carryOnto(session,view,await inspectNightlyEditorImage(await disc(name),{sha256:newest}));
 assert.equal(moved.view.baseTargetSha256,newest);
 const native=({kind,id})=>kind==='unit'&&id>=430||kind==='weapon'&&id>=1331;
 for(const edit of edits.filter(edit=>!solo||!native(edit)))assert.equal(valueIn(moved.view,edit),edit.value);
 assert.equal(Boolean(moved.waiting),solo&&fourth);
 assert.equal(moved.left.length,fourth?1:0);
});

test('solo: waiting Fourth numbers are saved with the imported units',{skip:!have('solo','solo4')||!ROM||!existsSync(ROM)},async()=>{
 const {planSrw4UnusedImport}=await asset('editor-srw4-unused.mjs'),{nightlySrw4IconId}=await asset('editor-srw4-nightly-map.mjs');
 const opened=await openNightlyEditor(await disc('solo4'),null),edits=editsOf(opened.rows,FOURTH),saved=await opened.save(edits);
 // The numbers view of an earlier standalone build that held the Fourth units.
 const again=await openNightlyEditor((await proveNightlyBase(saved.outputBlob)).base,saved.outputBlob),old=view({},{srw4Installed:{aliceEnabled:false}});
 for(const {kind,id,name,identity,stock,values} of again.rows)old[TABLE[kind]].push({recordIndex:id,name,identity,...values,nightlyEditableFields:Object.keys(stock),nightlyStock:stock});
 const blob=await disc('solo'),descriptor={gameId:'srwf-final',imageKind:'local',targetSize:blob.size,targetSha256:SOLO.target.sha256};
 const {session,view:clean}=await main.inspectNightlyMainEditor(blob,descriptor),target=carrySession(clean,{nativeIconId:nightlySrw4IconId});
 const {waiting}=carryNightlyNumbers(old,target);
 const plan=planSrw4UnusedImport(target.units,target.weapons,'srwf-final',{iconId:nightlySrw4IconId});
 Object.assign(target,{units:plan.units,weapons:plan.weapons});
 const handle=await main.prepareNightlyMainSrw4(await openAsBlob(ROM),{session});
 assert.equal((await main.attachNightlyMainSrw4(session,handle)).importReady,true);
 const {preset}=carryNightlyNumbers(waiting,target),{request,skipped,applied}=carryRequest(preset,target);
 assert.deepEqual([skipped.length,applied],[0,edits.length]);
 const out=await main.exportNightlyMainEditor(session,{...request,exsBeamPose:true}),{view:done}=await inspectNightlyEditorImage(out.outputBlob,{sha256:out.sha256});
 assert.ok(done.srw4Installed);
 for(const {kind,id,field,value} of edits)assert.equal(valueIn(done,{kind,id,field}),value);
 assert.equal(await hashNightlyBlob(out.outputBlob),out.sha256);
});
