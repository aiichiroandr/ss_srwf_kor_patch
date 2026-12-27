// The four patches that move an older v0.4 disc to the newest build of its own
// kind: their index, their generator and the code that applies them.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {existsSync,openAsBlob,readFileSync,readdirSync} from 'node:fs';
import nodeModule,{createRequire} from 'node:module';
import {join} from 'node:path';
import test from 'node:test';
import {assetUrl} from './helpers/asset-url.mjs';

const root=new URL('../',import.meta.url),read=name=>readFileSync(new URL(name,root));
// The site serves its own files over HTTP; here they are read from the disk.
const nativeFetch=globalThis.fetch,served=[];
globalThis.fetch=async(url,options)=>{const file=new URL(url);if(file.protocol!=='file:')return nativeFetch(url,options);served.push([file.href.slice(root.href.length),options]);file.search='';return new Response(readFileSync(file));};
const asset=name=>import(assetUrl(name)),sha=bytes=>createHash('sha256').update(bytes).digest('hex');
const {NIGHTLY_UPGRADES}=await asset('nightly-upgrades.mjs'),upgrade=await asset('nightly-old-upgrade.mjs'),core=await asset('editor-core.mjs');
const {parsePatch}=await asset('patch-core.mjs'),{NIGHTLY_BUILDS}=await asset('nightly-build-digests.mjs');
const {SOLO}=await asset('nightly-solo-build.mjs'),{NIGHTLY}=await asset('nightly-build.mjs'),{LINKED_SRW4_HASH,SOLO_SRW4_HASH,nightlySrw4Installed}=await asset('nightly-srw4-profile.mjs');
const {BUILDS_WITHOUT_UPDATE,LINKED_NIGHTLY_TARGETS,hashNightlyBlob}=await asset('nightly-linked-trust.mjs'),{blobChunks}=await asset('patch-core.mjs');
const main=await asset('nightly-main-editor.mjs'),{carryNightlyNumbers,carryRequest,carrySession}=await asset('editor-carry.mjs'),{createEditorWorker}=await asset('editor-worker.mjs'),{buildSessionRequest}=await asset('editor-session-rows.mjs');
const generator=createRequire(import.meta.url)('../scripts/build-nightly-upgrades.cjs');
const {SECTOR,DATA,TSR}=upgrade,NEWEST={solo:SOLO.target,solo4:{...SOLO.target,sha256:SOLO_SRW4_HASH},linked:NIGHTLY.target,linked4:{...NIGHTLY.target,sha256:LINKED_SRW4_HASH}};
const entryOf=kind=>upgrade.upgradeEntry(NIGHTLY_UPGRADES,kind),patchOf=kind=>new Uint8Array(read(entryOf(kind).patch.url));
const kindOf=({sha256,solo})=>upgrade.nightlyKind(solo,Boolean(nightlySrw4Installed(sha256)));

test('every kind of disc has one patch, and it leads to the newest build',()=>{
 // A new build in the pins without a new patch fails here.
 assert.deepEqual(Object.fromEntries(Object.entries(NIGHTLY_UPGRADES.kinds).map(([kind,{target}])=>[kind,target])),
  Object.fromEntries(Object.entries(NEWEST).map(([kind,{sha256}])=>[kind,sha256])));
 assert.deepEqual([...new Set(NIGHTLY_BUILDS.map(kindOf))].sort(),Object.keys(NEWEST).sort());
 for(const [kind,{sha256}] of Object.entries(NEWEST))assert.equal(kindOf(NIGHTLY_BUILDS.find(build=>build.sha256===sha256)),kind);
 assert.deepEqual(readdirSync(new URL('patches/',root)).filter(name=>name.includes('-up-')).sort().map(name=>'patches/'+name),
  Object.keys(NEWEST).map(generator.patchUrl).sort());
 assert.equal(upgrade.upgradeEntry(NIGHTLY_UPGRADES,'solo5'),null);
 assert.equal(upgrade.upgradeEntry(NIGHTLY_UPGRADES,'constructor'),null);
});
test('the index is what the generator writes, holds no data and is the accepted one',()=>{
 assert.equal(generator.render(Object.fromEntries(Object.keys(NEWEST).map(kind=>[kind,entryOf(kind)]))),read('assets/nightly-upgrades.mjs').toString());
 for(const recipe of NIGHTLY_UPGRADES.recipes)assert.ok(generator.recipeRanges(Buffer.from(recipe,'base64')));
 const bytes=read('assets/nightly-upgrades.mjs'),{index}=JSON.parse(read('receipts/srwf-final-v0-4-nightly-up.acceptance.json'));
 assert.deepEqual(index,{path:'assets/nightly-upgrades.mjs',size:bytes.length,sha256:sha(bytes)});
});
test('only the first three F-linked builds are not covered',()=>{
 assert.deepEqual([BUILDS_WITHOUT_UPDATE.length,...BUILDS_WITHOUT_UPDATE.map(sha256=>kindOf(NIGHTLY_BUILDS.find(build=>build.sha256===sha256)))],[3,'linked','linked','linked']);
 for(const sha256 of BUILDS_WITHOUT_UPDATE)assert.ok(Object.hasOwn(LINKED_NIGHTLY_TARGETS,sha256)&&read('docs/RELEASE_POLICY.md').includes(`\`${sha256.slice(0,8)}\``));
});
test('the generator asks for every disc its patches must start from',()=>{
 const builds=['a','b','c','new'].map(sha256=>({sha256,kind:'solo'})).concat({sha256:'x',kind:'linked'}),missing=(given,target,from)=>generator.missingOlder('solo',{target,previous:from?{entry:{target:from}}:null,given,builds});
 // A release: the build the patches in the repository lead to, unless it is still the newest.
 assert.deepEqual(missing([],'new','c'),['c']);
 assert.deepEqual(missing(['b'],'new','c'),['c']);
 assert.deepEqual([missing(['c'],'new','c'),missing([],'new','new')],[[],[]]);
 // From scratch: every older build of the kind.
 assert.deepEqual(missing(['b'],'new',null),['a','c']);
 assert.deepEqual(missing(['c','b','a'],'new',null),[]);
});
for(const [kind,{size}] of Object.entries(NEWEST))test(`${kind}: the patch file fits its entry and lists only newest bytes`,async()=>{
 const entry=entryOf(kind),{patch,descriptor,files,copies}=entry,bytes=patchOf(kind);
 assert.deepEqual([patch.url,patch.size,patch.sha256,patch.format],[generator.patchUrl(kind),bytes.length,sha(bytes),'srwf.sparse-byte-delta.v1']);
 const {records}=await parsePatch(bytes,descriptor);
 assert.equal(descriptor.sourceSize,size+files.reduce((sum,file)=>sum+file.unpacked,0));
 assert.deepEqual([files[0].at,files[0].bytes],[TSR.extentLba*DATA,TSR.byteLength]);
 // Records and copies lie apart, inside sector data or unpacked files, never in the packed TSR.BIN.
 const spans=[...records.map(({offset,length})=>[offset,length]),...copies.map(([to,,length])=>[to,length])].sort((a,b)=>a[0]-b[0]);
 spans.forEach(([offset,length],i)=>{
  assert.ok(!i||offset>=spans[i-1][0]+spans[i-1][1]);
  if(offset>=size)return;
  const lba=Math.floor(offset/SECTOR),inside=offset%SECTOR;
  const {head,from,to}=upgrade.upgradeSectorLayout(lba);
  assert.ok(inside>=head+from&&inside+length<=head+to&&(lba<TSR.extentLba||lba>=TSR.extentLba+TSR.byteLength/DATA));
 });
 // The source holds the inverted bytes, so no hash in the file describes an older disc.
 const raw=(await import('node:zlib')).inflateSync(bytes.subarray(100));
 for(let at=0;at<raw.length;){const length=raw.readUInt32BE(at+8);assert.equal(raw.subarray(at+12,at+44).toString('hex'),sha(raw.subarray(at+44,at+44+length).map(byte=>byte^255)));at+=44+length;}
});

// ---- a small made-up disc -------------------------------------------------
const SECTORS=1100,EXTRA={extentLba:1000,byteLength:3*DATA},PLAIN=1010,SPARE=1040;
let seed=7;const random=limit=>{seed=(seed*1103515245+12345)%2147483648;return Math.floor(seed/2147483648*limit);};
const text=length=>{const words=Array.from({length:40},()=>Uint8Array.from({length:3+random(12)},()=>random(256))),out=[];while(out.length<length)out.push(...words[random(words.length)]);return Uint8Array.from(out.slice(0,length));};
const baseTsr=text(60000),baseExtra=text(9000),plain=text(DATA*4),spare=text(DATA);
const change=(bytes,list)=>{const out=bytes.slice();for(const [at,...values] of list)out.set(values,at);return out;};
async function madeDisc({tsr=baseTsr,extra=baseExtra,data=plain,other=spare,packing={}}){
 const sectors=new Map(),put=(lba,bytes)=>{for(let at=0;at<bytes.length;at+=DATA)sectors.set(lba+at/DATA,bytes.slice(at,at+DATA));};
 const packed=(bytes,length)=>{assert.ok(bytes.length<=length);const out=new Uint8Array(length);out.set(bytes);return out;};
 put(TSR.extentLba,packed(await core.compressTsr(tsr,packing),TSR.byteLength));
 put(EXTRA.extentLba,packed(await core.compressTsr(extra,packing),EXTRA.byteLength));
 put(PLAIN,data);put(SPARE,other);
 return new Blob(Array.from({length:SECTORS},(_,lba)=>core.createMode1Sector(lba,sectors.get(lba)??new Uint8Array(DATA))));
}
const tools={...await generator.loadTools(),locateIsoFiles:async()=>({tsr:TSR,'kom.pac':EXTRA,scedata:{extentLba:PLAIN+8,byteLength:DATA}}),readScenarioArchive:()=>({bodies:[]})};
const text2=text(300);
const oldest=await madeDisc({tsr:change(baseTsr,[[100,1,2,3],[40000,9]]),extra:change(baseExtra,[[50,7,7,7,7]]),data:change(plain,[[10,1,2],[DATA+5,...new Uint8Array(200)]]),packing:{completeNearMatches:true}});
const older=await madeDisc({tsr:change(baseTsr,[[100,4,5,6]]),data:change(plain,[[3000,255]])});
const newest=await madeDisc({data:change(plain,[[DATA+20,...spare.subarray(300,380)]]),extra:change(baseExtra,[[8000,...text2]])});
const hashOf=async blob=>sha(new Uint8Array(await blob.arrayBuffer()));
const discs=[{name:'oldest',blob:oldest},{name:'older',blob:older}],built=await generator.build('made',newest,discs,null,tools);
const full={...built.entry,descriptor:built.descriptor},fresh=()=>new Uint8Array(built.patch);
test('upgrades: only the six canonical F XA headers allow edits inside the subtitle padding',async()=>{
 const files=[built.entry.files[0]],copies=[],invalid={code:'NIGHTLY_UPDATE_UNFIT'};
 for(const lba of [222490,229852,232910,236004,241904,249629]){
  const start=lba*SECTOR;
  assert.deepEqual(upgrade.upgradeSectorLayout(lba),{head:24,from:0x160,to:0x400});
  assert.deepEqual(upgrade.upgradeSectorLayout(lba+1),{head:16,from:0,to:DATA});
  const sector=core.createMode2Form1Sector(lba,new Uint8Array(DATA));
  assert.deepEqual(upgrade.rebuildUpgradeSector(lba,sector),sector);
  assert.throws(()=>upgrade.rebuildUpgradeSector(lba+1,sector),invalid);
  assert.throws(()=>upgrade.rebuildUpgradeSector(lba,core.createMode1Sector(lba,new Uint8Array(DATA))),invalid);
  // A sparse two-region fixture exposes a valid packed TSR and one XA sector.
  const source=raw=>new class extends Blob{
   get size(){return start+SECTOR;}
   slice(a,z){return a===start?new Blob([raw]):newest.slice(a,z);}
  }();
  const changeAt=(at,size=1,raw=sector)=>upgrade.upgradeSource(source(raw),{files,copies},[[start+24+at,new Uint8Array(size)]]);
  await changeAt(0x160);await changeAt(0x3ff);
  await assert.rejects(changeAt(0x15f),invalid);
  await assert.rejects(changeAt(0x3ff,2),invalid);
  const bad=sector.slice();bad[20]^=1;
  await assert.rejects(changeAt(0x160,1,bad),invalid);
 }
});

test('one patch takes every older disc to the same newest one, byte for byte',async()=>{
 const want=await hashOf(newest);
 for(const {name,blob} of [...discs,{name:'newest',blob:newest}])assert.equal(await hashOf(await upgrade.upgradeNightlyDisc(blob,fresh(),full)),want,name);
 assert.deepEqual(built.entry.files.map(({name})=>name),['TSR.BIN','KOM.PAC']);
});
test('bytes that the older disc has elsewhere are copied from it, not listed',async()=>{
 const {records}=await parsePatch(fresh(),built.descriptor),at=(PLAIN+1)*SECTOR+16+20;
 assert.ok(built.entry.copies.some(([to,from,length])=>to<=at&&to+length>=at+80&&from===SPARE*SECTOR+16+300-(at-to)));
 assert.ok(!records.some(({offset,length})=>offset<at+80&&offset+length>at));
 // Sector checksums and the packed data of both files are computed, so no record covers them.
 for(const {offset} of records)assert.ok(offset>=newest.size||offset%SECTOR>=16&&offset%SECTOR<16+DATA);
});
test('a release needs only the outgoing disc, the new one and the patch before it',async()=>{
 const first=await generator.build('made',older,[discs[0]],null,tools);
 const previous=await generator.readPatch({...first.entry,descriptor:first.descriptor},first.patch,tools);
 const next=await generator.build('made',newest,[discs[1]],previous,tools);
 for(const {name,blob} of discs)assert.equal(await hashOf(await upgrade.upgradeNightlyDisc(blob,new Uint8Array(next.patch),{...next.entry,descriptor:next.descriptor})),await hashOf(newest),name);
 assert.deepEqual(next,await generator.build('made',newest,[discs[1]],previous,tools));
});
test('a stand-in with TSR.BIN packed anew reaches the newest data',async()=>{
 const packed=await core.compressTsr(core.decompressTsr(await core.readCdUserExtent(older,TSR.extentLba,TSR.byteLength)),{maxMatchCandidates:128,completeNearMatches:true}),payload=new Uint8Array(TSR.byteLength);
 payload.set(packed);
 const moved=await upgrade.upgradeNightlyDisc((await core.rewriteCdUserExtent(older,TSR,payload)).outputBlob,fresh(),full);
 const parts=async disc=>[core.decompressTsr(await core.readCdUserExtent(disc,TSR.extentLba,TSR.byteLength)),await hashOf(new Blob([disc.slice(0,TSR.extentLba*SECTOR),disc.slice((TSR.extentLba+105)*SECTOR)]))];
 assert.deepEqual(await parts(moved),await parts(newest));
});
test('any other disc or patch is refused',async()=>{
 const unfit={code:'NIGHTLY_UPDATE_UNFIT'},flip=async(blob,at)=>{const byte=new Uint8Array(await blob.slice(at,at+1).arrayBuffer())[0];return new Blob([blob.slice(0,at),Uint8Array.of(byte^1),blob.slice(at+1)]);};
 // An unlisted byte, in a sector of its own or in one the patch also changes, and the packed file.
 for(const at of [500*SECTOR+100,PLAIN*SECTOR+16+1900,EXTRA.extentLba*SECTOR+16+700])await assert.rejects(upgrade.upgradeNightlyDisc(await flip(older,at),fresh(),full),unfit,String(at));
 await assert.rejects(upgrade.upgradeNightlyDisc(older.slice(0,older.size-SECTOR),fresh(),full),unfit);
 const other=fresh();other[other.length-1]^=1;
 await assert.rejects(upgrade.upgradeNightlyDisc(older,other,full),unfit);
 await assert.rejects(upgrade.upgradeNightlyDisc(older,patchOf('solo4'),full),unfit);
 await assert.rejects(upgrade.upgradeNightlyDisc(older,fresh(),{...full,copies:[[PLAIN*SECTOR,0,16]]}),unfit);
 await assert.rejects(upgrade.upgradeNightlyDisc(older,fresh(),{...full,files:full.files.map((file,i)=>i?{...file,recipe:'AAAA'}:file)}),unfit);
});
test('a disc that cannot be read and a stopped job are no misfit',async()=>{
 const broken=Object.assign(Error('gone'),{name:'NotReadableError'});
 class Gone extends Blob{slice(from,to){if(from>=PLAIN*SECTOR)return {size:to-from,arrayBuffer:()=>Promise.reject(broken),stream:()=>new ReadableStream({start:control=>control.error(broken)})};return super.slice(from,to);}}
 await assert.rejects(upgrade.upgradeNightlyDisc(new Gone([older]),fresh(),full),error=>[error,error.cause].includes(broken)&&error.code!=='NIGHTLY_UPDATE_UNFIT');
 const stopped=new AbortController();stopped.abort();
 await assert.rejects(upgrade.upgradeNightlyDisc(older,fresh(),full,{signal:stopped.signal}),{name:'AbortError'});
});
test('the token list of a packed file ends where the tokens agree again',()=>{
 const token=(at,length,kind=1,distance=4)=>({at,length,kind,distance}),left=[token(0,4),token(4,6),token(10,2),token(12,8)],right=[token(0,4),token(4,3),token(7,5),token(12,8)];
 assert.deepEqual(generator.tokenRanges(left,right),[[4,12]]);
 assert.deepEqual(generator.tokenRanges(left,left),[]);
 assert.deepEqual(generator.tokenRanges(left,right.slice(0,3)),[[4,Infinity]]);
 assert.deepEqual(generator.recipeRanges(generator.makeRecipe({tokens:right,lastFlag:1},[[4,12]])),[[4,12]]);
});

// ---- download, worker and page data ----------------------------------------
test('only the listed file of this site is accepted',async()=>{
 const entry=entryOf('solo4').patch,bytes=patchOf('solo4');served.length=0;
 assert.deepEqual(await upgrade.fetchUpgradePatch(entry),bytes);
 assert.deepEqual([served[0][0],served[0][1].redirect,served[0][1].credentials],[`${entry.url}?build=${entry.sha256}`,'error','same-origin']);
 const saved=globalThis.fetch,lost={code:'NIGHTLY_UPDATE_UNAVAILABLE'};
 try{
  let cancelled=false;
  const endless=new Response(new ReadableStream({pull:control=>control.enqueue(new Uint8Array(4096)),cancel(){cancelled=true;}}));
  for(const response of [new Response(bytes.slice(1)),new Response(Uint8Array.of(...bytes,0)),new Response(change(bytes,[[200,bytes[200]^1]])),new Response('',{status:404}),new Response(null),endless]){
   globalThis.fetch=async()=>response;
   await assert.rejects(upgrade.fetchUpgradePatch(entry),lost);
  }
  assert.ok(cancelled);
  globalThis.fetch=async()=>{throw new TypeError('offline');};
  await assert.rejects(upgrade.fetchUpgradePatch(entry),lost);
  const stopped=new AbortController();stopped.abort();
  await assert.rejects(upgrade.fetchUpgradePatch(entry,{signal:stopped.signal}),{name:'AbortError'});
 }finally{globalThis.fetch=saved;}
});
function workerWith(api){
 const posts=[],scope={addEventListener:(_,handler)=>{scope.send=async data=>{handler({data});await new Promise(done=>setTimeout(done,5));};},postMessage:message=>posts.push(message)};
 createEditorWorker(scope,{inspectPatchedImage:async()=>({session:{sessionToken:'old'},view:{}}),exportEditedImage:async session=>({from:session.sessionToken}),...api});
 return {posts,send:scope.send,last:()=>posts.at(-1)};
}
const job=(type,extra={})=>({type,jobId:'job-number-1',...extra});
test('the worker makes the newest disc and keeps the older one open',async()=>{
 const disc=new Blob(['newest']),run=workerWith({upgradeNightlyDisc:async(session,{onProgress})=>{assert.equal(session.sessionToken,'old');onProgress({phase:'upgrade-apply',processed:1,total:2});return {outputBlob:disc};}});
 await run.send(job('UPGRADE_DISC',{sessionToken:'old'}));
 assert.equal(run.last().error.code,'EDITOR_SESSION_MISSING');
 await run.send(job('INSPECT'));
 await run.send(job('UPGRADE_DISC',{sessionToken:'other'}));
 assert.equal(run.last().error.code,'EDITOR_SESSION_MISSING');
 await run.send(job('UPGRADE_DISC',{sessionToken:'old'}));
 assert.deepEqual([run.posts.at(-2).phase,run.last().type,run.last().outputBlob],['upgrade-apply','UPGRADE_DISC_COMPLETE',disc]);
 await run.send(job('EXPORT',{request:{}}));
 assert.deepEqual(run.last().result,{from:'old'});
});
test('a refused or stopped move reports why and leaves the session',async()=>{
 const run=workerWith({upgradeNightlyDisc:(_,{signal})=>new Promise((_,reject)=>{
  if(run.refuse)reject(Object.assign(Error('x'),{code:'NIGHTLY_UPDATE_UNFIT'}));else signal.addEventListener('abort',()=>reject(signal.reason));})});
 await run.send(job('INSPECT'));
 run.refuse=true;await run.send(job('UPGRADE_DISC',{sessionToken:'old'}));
 assert.equal(run.last().error.code,'NIGHTLY_UPDATE_UNFIT');
 run.refuse=false;await run.send(job('UPGRADE_DISC',{sessionToken:'old'}));await run.send({type:'CANCEL',jobId:'job-number-1'});
 assert.equal(run.last().type,'CANCELLED');
 await run.send(job('EXPORT',{request:{}}));
 assert.equal(run.last().type,'EXPORT_COMPLETE');
});
test('without a connection the missing modules count as an update not received',{skip:!nodeModule.registerHooks},async()=>{
 for(const lost of ['nightly-old-upgrade.mjs','nightly-upgrades.mjs']){
  const hook=nodeModule.registerHooks({resolve(name,context,next){if(name.includes(lost)&&context.parentURL?.includes('nightly-main-editor'))throw new TypeError('offline');return next(name,context);}});
  try{
   await assert.rejects(main.loadNightlyUpdate(),{code:'NIGHTLY_UPDATE_UNAVAILABLE'},lost);
   const stopped=new AbortController();stopped.abort();
   await assert.rejects(main.loadNightlyUpdate(stopped.signal),{name:'AbortError'});
  }finally{hook.deregister();}
 }
 const {NIGHTLY_UPGRADES:index,upgradeNightlyDisc}=await main.loadNightlyUpdate();
 assert.deepEqual([index,typeof upgradeNightlyDisc],[NIGHTLY_UPGRADES,'function']);
});
test('a request to stop is heard while a disc is being hashed',async()=>{
 // Its chunks are always there already, as with a disc the browser has cached.
 let reads=0;const chunk=new Uint8Array(65536),total=6000;
 const disc={size:total*chunk.length,stream:()=>({getReader:()=>({read:async()=>++reads>total?{done:true}:{done:false,value:chunk},cancel:async()=>{},releaseLock(){}})})};
 const drain=async(_,signal)=>{for await(const bytes of blobChunks(disc,signal))sha(bytes);};
 for(const run of [drain,(blob,signal)=>hashNightlyBlob(blob,signal)]){
  reads=0;const stop=new AbortController(),timer=setTimeout(()=>stop.abort(),20);
  await assert.rejects(run(disc,stop.signal),{name:'AbortError'});
  clearTimeout(timer);assert.ok(reads<total);
 }
});
test('only an image that opened for its numbers can be moved',async()=>{
 await assert.rejects(main.upgradeNightlyMainEditor({sessionToken:'x'}),{code:'EDITOR_SESSION_MISSING'});
});
test('a disc that keeps its Fourth units needs no cartridge afterwards',()=>{
 const unit={recordIndex:434,name:'S',identity:'old:434',hp:3600,nightlyEditableFields:['hp'],nightlyStock:{hp:3500}};
 const old={gameId:'srwf-final',srw4Installed:{aliceEnabled:true},units:[unit],pilots:[],weapons:[]};
 const target={gameId:'srwf-final',units:[{recordIndex:434,identity:'new:434',construction:{preset:'sirbine'}}],pilots:[],weapons:[]};
 const kept=carryNightlyNumbers(old,{...target,srw4Installed:true}),apart=carryNightlyNumbers(old,target);
 assert.deepEqual([kept.left.length,kept.waiting,apart.left.length,apart.waiting],[0,null,1,null]);
 assert.deepEqual(kept.preset.units[0].fields,{hp:{from:3500,to:3600}});
});

// ---- the user's own discs ---------------------------------------------------
// SRWF_GOLDEN_NIGHTLY_DIR holds solo.bin, solo4.bin, linked.bin and linked4.bin
// of the current build, SRWF_GOLDEN_NIGHTLY_OLD_DIR unedited BINs of earlier ones.
const DIR=process.env.SRWF_GOLDEN_NIGHTLY_DIR,OLD=process.env.SRWF_GOLDEN_NIGHTLY_OLD_DIR;
const golden=kind=>join(DIR??'',`${kind}.bin`),have=kind=>Boolean(DIR)&&existsSync(golden(kind));
const fileHash=async blob=>{const hash=createHash('sha256');for(let at=0;at<blob.size;at+=8<<20)hash.update(new Uint8Array(await blob.slice(at,at+(8<<20)).arrayBuffer()));return hash.digest('hex');};
for(const kind of Object.keys(NEWEST))test(`${kind}: the patch leaves the newest disc as it is`,{skip:!have(kind)},async()=>{
 assert.equal(await fileHash(await upgrade.upgradeNightlyDisc(await openAsBlob(golden(kind)),patchOf(kind),entryOf(kind))),NEWEST[kind].sha256);
});
const TABLE={unit:'units',pilot:'pilots',weapon:'weapons'},valueIn=(view,{kind,id,field})=>view[TABLE[kind]].find(row=>row.recordIndex===id)?.[field];
const EDITS=[['unit',2,'hp',100],['unit',40,'move',1],['pilot',10,'atk',5],['weapon',6,'attack',100],['weapon',6,'maxRange',1]],FOURTH=[['unit',434,'hp',100],['weapon',1331,'attack',-100],['weapon',1333,'ammo',3]];
const open=blob=>main.inspectNightlyMainEditor(blob,{gameId:'srwf-final',imageKind:'local',targetSize:blob.size,targetSha256:SOLO.target.sha256});
for(const kind of Object.keys(NEWEST))test(`${kind}: a disc the full editor saved is no older build`,{skip:!have(kind)},async()=>{
 const {session,view}=await open(await openAsBlob(golden(kind))),s=carrySession(view),named=s.weapons.find(row=>row.nameEditable&&row.name.length>1&&!row.weaponClone);
 s.units.find(row=>row.recordIndex===2).hp+=100;named.name='초월검';s.scenario.rows('deployment').find(row=>row.editable).x+=1;
 const request=buildSessionRequest({sessionToken:s.sessionToken,scenario:s.scenario,units:s.units,pilots:s.pilots,weapons:s.weapons,upgradeCosts:s.upgradeCosts,terrains:s.terrains,rewards:s.rewards,
  collections:s.collections,debugRows:s.debugEntries,beamRows:s.exsBeamPoses,aliceRows:s.aiPilots}),out=await main.exportNightlyMainEditor(session,request),again=await open(out.outputBlob);
 // It opens for everything, so the page offers no move, and the worker makes none.
 assert.deepEqual([again.view.nightlyFull,again.view.baseTargetSha256,again.view.targetHash,Boolean(again.view.srw4Installed)],[true,view.baseTargetSha256,out.sha256,kind.endsWith('4')]);
 assert.deepEqual([again.view.units.find(row=>row.recordIndex===2).hp,again.view.weapons.find(row=>row.recordIndex===named.recordIndex).name],[s.units.find(row=>row.recordIndex===2).hp,'초월검']);
 await assert.rejects(main.upgradeNightlyMainEditor(again.session),{code:'EDITOR_SESSION_MISSING'});
});
const oldBins=OLD&&existsSync(OLD)?readdirSync(OLD).filter(name=>/\.bin$/i.test(name)).sort():[];
for(const file of oldBins)test(`${file}: moves alone to the newest disc of its kind, edits included`,{skip:!Object.keys(NEWEST).every(have)},async()=>{
 const clean=await openAsBlob(join(OLD,file)),first=await open(clean),kind=upgrade.nightlyKind(clean.size===SOLO.target.size,Boolean(first.view.srw4Installed));
 // Without edits it becomes the published disc.
 served.length=0;
 const plainMove=await main.upgradeNightlyMainEditor(first.session);
 assert.deepEqual(served.map(([url])=>url),[`${entryOf(kind).patch.url}?build=${entryOf(kind).patch.sha256}`]);
 assert.equal(await fileHash(plainMove.outputBlob),NEWEST[kind].sha256);
 const nightlyEdits=[...EDITS,...kind==='solo'?[]:FOURTH].map(([row,id,field,by])=>({kind:row,id,field,value:valueIn(first.view,{kind:row,id,field})+by}));
 const edited=await main.exportNightlyMainEditor(first.session,{sessionToken:first.session.sessionToken,nightlyEdits}),{session,view}=await open(edited.outputBlob);
 const {outputBlob}=await main.upgradeNightlyMainEditor(session);
 // The same edits put on the moved and on the published disc give the same data.
 const saved=await Promise.all([outputBlob,await openAsBlob(golden(kind))].map(async disc=>{
  const target=await open(disc),{preset,left,waiting}=carryNightlyNumbers(view,carrySession(target.view)),{request,skipped}=carryRequest(preset,carrySession(target.view));
  assert.deepEqual([target.view.nightlyFull,left.length,waiting,skipped.length],[true,0,null,0]);
  assert.equal(Boolean(target.view.srw4Installed),kind.endsWith('4'));
  const out=await main.exportNightlyMainEditor(target.session,request),raw=core.decompressTsr(await core.readCdUserExtent(out.outputBlob,TSR.extentLba,TSR.byteLength));
  const done=(await open(out.outputBlob)).view;
  for(const edit of nightlyEdits)assert.equal(valueIn(done,edit),edit.value);
  return {data:sha(raw),around:await fileHash(new Blob([out.outputBlob.slice(0,TSR.extentLba*SECTOR),out.outputBlob.slice((TSR.extentLba+TSR.byteLength/DATA)*SECTOR)]))};
 }));
 assert.deepEqual(saved[0],saved[1]);
 // The outgoing disc and the patch in the repository are enough to build it again.
 const real=await generator.loadTools(),previous=await generator.readPatch(entryOf(kind),patchOf(kind),real);
 const again=await generator.build(kind,await openAsBlob(golden(kind)),[{name:file,blob:clean}],previous,real);
 assert.deepEqual([sha(again.patch),again.entry.copies],[entryOf(kind).patch.sha256,entryOf(kind).copies]);
});
