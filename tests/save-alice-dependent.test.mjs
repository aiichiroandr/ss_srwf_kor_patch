import assert from 'node:assert/strict';
import test from 'node:test';
import {openSave,saveChecksum} from '../assets/save-core.mjs';
const {createSavePilotAuthority} = await import(assetUrl('save-pilot-support.mjs'));
import {syntheticSave} from './helpers/synthetic-save.mjs';
import {assetUrl} from './helpers/asset-url.mjs';
const hash='d'.repeat(64),growth={supported:true,experience:Array.from({length:100},(_,i)=>700+i),spCurves:Array.from({length:16},()=>Array(99).fill(2))};
const units=[{recordIndex:23,name:'ordinary',hp:2000,en:80},{recordIndex:300,name:'S',srw4Native:true,construction:{preset:'s-gundam'},constructionGroup:'s-cruiser',constructionGroupRoot:300,saveUnitKind:1,saveUnitForm:0,hp:4000,en:180},{recordIndex:301,name:'S cruiser',srw4Native:true,construction:{preset:'s-g-cruiser'},constructionGroup:'s-cruiser',constructionGroupRoot:300,saveUnitKind:1,saveUnitForm:1,hp:4000,en:180},{recordIndex:310,name:'Ex-S',srw4Native:true,construction:{preset:'ex-s-gundam'},constructionGroup:'ex-s-cruiser',constructionGroupRoot:310,saveUnitKind:1,saveUnitForm:0,hp:4300,en:220},{recordIndex:311,name:'G cruiser',srw4Native:true,construction:{preset:'g-cruiser'},constructionGroup:'ex-s-cruiser',constructionGroupRoot:310,saveUnitKind:1,saveUnitForm:1,hp:4300,en:220}];
function catalog(gameId='srwf-final'){return Object.freeze({version:1,gameId,growth,pilots:[{id:399,name:'ALICE',identity:`alice:${gameId}`,mp:300,mindGrowth:0,subpilot:true}],aliceDependent:{pilotId:399,targetIds:[300,301,310,311],roots:[300,310],families:[{root:300,members:[300,301]},{root:310,members:[310,311]}]}});}
async function authenticated(t,gameId='srwf-final',saveCatalog=catalog(gameId)){const {port1,port2}=new MessageChannel();port1.addEventListener('message',event=>Object.defineProperties(event,{isTrusted:{value:true},currentTarget:{value:port1}}));const authority=createSavePilotAuthority(port1);t.after(()=>{authority.dispose();port1.close();port2.close();});const source=`${hash}:${gameId}:source`,token=`${hash}:${gameId}:save`,proof=await new Promise(resolve=>{port1.addEventListener('message',event=>resolve(authority.accept(event,{gameId,sessionToken:token,sourceSessionToken:source,targetHash:hash,baseTargetSha256:hash})),{once:true});port2.postMessage({type:'INSPECT_COMPLETE',view:{gameId,sessionToken:source,targetHash:hash,baseTargetSha256:hash,baseImageKind:'korean',provenanceMode:'accepted',savePilotCatalog:saveCatalog}});});return {proof,token,saveCatalog};}
const context=(auth,gameId='srwf-final')=>({gameId,sessionToken:auth.token,savePilotSupport:auth.proof,savePilotCatalog:auth.saveCatalog,units,pilots:[{recordIndex:74,name:'human'}]});
const put16=(b,p,v)=>{b[p]=v>>>8;b[p+1]=v&255;};const commit=file=>{new DataView(file.payload.buffer).setUint32(0,saveChecksum(file.payload));file.payloadPositions.forEach((at,i)=>file.raw[at]=file.payload[i]);};
function unit(file,slot,id,pilot=255){const at=0x100+slot*30;file.payload.fill(0,at,at+30);put16(file.payload,at,id);file.payload[at+2]=64;file.payload[at+15]=pilot;file.payload[at+16]=255;}
function alice(file,slot,{level=55,sp=0x123,next=255}={}){const at=0x1000+slot*12;file.payload.fill(0,at,at+12);put16(file.payload,at,399);file.payload[at+2]=level;file.payload[at+3]=24;file.payload[at+8]=next;put16(file.payload,at+10,sp);}
const aliceRows=record=>record.pilots.filter(row=>row.id===399);
for(const gameId of ['srwf-f','srwf-final'])test(`${gameId}: dependent add exports, reopens, and resets`,async t=>{const auth=await authenticated(t,gameId),fixture=syntheticSave({name:gameId==='srwf-f'?'SROBOT_F_01':'SROBOTFC_01'}),save=await openSave(fixture.raw,context(auth,gameId)),added=save.addUnit(2,300);assert.deepEqual([added.added,added.aliceRequired,added.alicePrepared,added.aliceTotal],[1,1,1,1]);assert.equal(added.freePilotSlots,126);const out=await save.exportFile();assert.equal(aliceRows((await openSave(out,context(auth,gameId))).list()[0]).length,1);save.reset();assert.deepEqual(await save.exportFile(),fixture.raw);});
test('base/cruiser and duplicate rows are separate only with distinct human heads',async t=>{const auth=await authenticated(t),fixture=syntheticSave();unit(fixture,1,300,0);unit(fixture,2,301,1);fixture.payload[0x1008]=255;put16(fixture.payload,0x100c,74);fixture.payload[0x100e]=35;fixture.payload[0x1014]=255;commit(fixture);const save=await openSave(fixture.raw,context(auth)),added=save.addUnit(2,310);assert.deepEqual([added.aliceRequired,added.alicePrepared,added.aliceTotal],[3,3,3]);const shared=syntheticSave();unit(shared,1,300,0);unit(shared,2,301,0);shared.payload[0x1008]=255;commit(shared);const blocked=await openSave(shared.raw,context(auth));assert.throws(()=>blocked.addUnit(2,310),/같은 인간/);assert.deepEqual(await blocked.exportFile(),shared.raw);});
test('two S and two Ex-S distinct humans preserve independent SP and prepare only shortage',async t=>{const auth=await authenticated(t),fixture=syntheticSave();for(const [slot,id,pilot] of [[1,300,0],[2,300,1],[3,310,2],[4,310,3]])unit(fixture,slot,id,pilot);for(const [slot,level] of [[0,30],[1,31],[2,32],[3,33]]){const at=0x1000+slot*12;put16(fixture.payload,at,74);fixture.payload[at+2]=level;fixture.payload[at+8]=255;}alice(fixture,4,{sp:0x101});alice(fixture,5,{sp:0x202});fixture.payload[0x1000+8]=4;fixture.payload[0x100c+8]=5;alice(fixture,6,{sp:0x777});commit(fixture);const before=fixture.payload.slice(0x1030,0x1054),save=await openSave(fixture.raw,context(auth)),added=save.addUnit(2,300);assert.deepEqual([added.aliceRequired,added.alicePrepared,added.aliceTotal],[5,2,5]);const out=await save.exportFile(),bytes=Uint8Array.from(fixture.payloadPositions,p=>out[p]);assert.deepEqual(bytes.slice(0x1030,0x1054),before);assert.equal(aliceRows((await openSave(out,context(auth))).list()[0]).length,5);});
test('shared chain, ALICE main, invalid metadata, full unit/pilot slots reject atomically',async t=>{const auth=await authenticated(t);for(const mode of ['alice-main','shared-chain','bad-metadata','pilot-full','unit-full']){const fixture=syntheticSave();if(mode==='alice-main'){alice(fixture,1);unit(fixture,1,300,1);}if(mode==='shared-chain'){unit(fixture,1,300,0);unit(fixture,2,310,0);alice(fixture,1);fixture.payload[0x1000+8]=1;}if(mode==='bad-metadata'){alice(fixture,1);fixture.payload[0x1000+12+3]=0;}if(mode==='pilot-full')for(let slot=1;slot<128;slot++){const at=0x1000+slot*12;put16(fixture.payload,at,74);fixture.payload[at+2]=20;}if(mode==='unit-full')for(let slot=1;slot<128;slot++)unit(fixture,slot,23);commit(fixture);const save=await openSave(fixture.raw,context(auth));assert.throws(()=>save.addUnit(2,300),/ALICE|빈 칸/);assert.deepEqual(await save.exportFile(),fixture.raw,mode);}});
test('no capability and stale dependent binding fail closed',async t=>{const fixture=syntheticSave(),plain=await openSave(fixture.raw,{gameId:'srwf-final',units,pilots:[{recordIndex:74}]});assert.throws(()=>plain.addUnit(2,300),/동승 패치/);const auth=await authenticated(t),save=await openSave(fixture.raw,context(auth));save.addUnit(2,300);save.updateCatalog({gameId:'srwf-final',units,pilots:[{recordIndex:74}]});await assert.rejects(save.exportFile(),/ROM 정보|지원 기체/);save.reset();assert.deepEqual(await save.exportFile(),fixture.raw);});
test('authenticated ALICE rows may be multiple orphan or attached subpilots without duplicate-ID noise',async t=>{const auth=await authenticated(t),fixture=syntheticSave();put16(fixture.payload,0x1000,74);fixture.payload[0x1000+2]=30;unit(fixture,1,300,0);fixture.payload[0x1000+8]=1;alice(fixture,1);alice(fixture,2);put16(fixture.payload,0x1000+3*12,74);fixture.payload[0x1000+3*12+2]=30;fixture.payload[0x100+15]=fixture.payload[0x100+16]=255;commit(fixture);const save=await openSave(fixture.raw,context(auth));const issues=save.check(2);assert.equal(issues.some(issue=>issue.id===399&&/같은 파일럿/.test(issue.message)),false);assert.ok(issues.some(issue=>issue.id===74&&/같은 파일럿/.test(issue.message)));assert.equal(issues.some(issue=>issue.level==='error'),false);});
test('pairing requires only grants missing from the exact input ROM bindings',async t=>{
 const auth=await authenticated(t),fixture=syntheticSave(),target=context(auth);
 const save=await openSave(fixture.raw,target);
 const missing={gameId:target.gameId,units:[]};
 assert.equal(save.requiresGameBundle(missing),false);
 save.addUnit(2,300);
 assert.equal(save.requiresGameBundle(missing),true);
 assert.equal(save.requiresGameBundle(target),false);
 assert.equal(save.requiresGameBundle({...target,units:units.filter(u=>u.recordIndex!==301)}),true);
 assert.equal(save.requiresGameBundle({...target,savePilotCatalog:{...target.savePilotCatalog,aliceDependent:undefined}}),true);
 const exported=await save.exportFile();
 const legacy=await openSave(exported,target);
 legacy.edit(2,'money',12345);
 assert.equal(legacy.requiresGameBundle(missing),false);
 save.reset();
 assert.equal(save.requiresGameBundle(missing),false);
 save.addPilot(2,399);
 assert.equal(save.requiresGameBundle(missing),true);
 assert.equal(save.requiresGameBundle(target),false);
});
test('a disc proven to have no ALICE adds the S/Ex-S hull alone; the claim cannot stand next to ALICE data',async t=>{
 const {createSavePilotAuthority:make}=await import(assetUrl('save-pilot-support.mjs'));
 const prove=async saveCatalog=>{const {port1,port2}=new MessageChannel();t.after(()=>{port1.close();port2.close();});
  port1.addEventListener('message',event=>Object.defineProperties(event,{isTrusted:{value:true},currentTarget:{value:port1}}));const authority=make(port1);
  const event=new Promise(resolve=>port1.addEventListener('message',resolve,{once:true}));port1.start();
  const view={gameId:'srwf-final',sessionToken:hash+':solo',targetHash:hash,baseTargetSha256:hash,baseImageKind:'korean',provenanceMode:'nightly-linked',nightlyFull:true,savePilotCatalog:saveCatalog};
  port2.postMessage({type:'INSPECT_COMPLETE',view});
  return authority.accept(await event,{gameId:'srwf-final',sessionToken:view.sessionToken,sourceSessionToken:view.sessionToken,targetHash:hash,baseTargetSha256:hash});};
 const plain={version:1,gameId:'srwf-final',growth,pilots:[{id:74,name:'human',identity:'pilot:74',mp:50,mindGrowth:0,subpilot:false}],aliceAbsent:true};
 const proof=await prove(plain);assert.ok(proof);
 const fixture=syntheticSave(),save=await openSave(fixture.raw,{gameId:'srwf-final',sessionToken:hash+':solo',savePilotSupport:proof,savePilotCatalog:plain,units,pilots:[{recordIndex:74,name:'human'}]});
 const before=save.list()[0].pilots.length,added=save.addUnit(2,300);
 assert.equal(added.aliceAbsent,true);assert.equal(added.alicePrepared,null);
 const record=(await openSave(await save.exportFile(),{gameId:'srwf-final',units})).list()[0];
 assert.equal(record.pilots.length,before);assert.ok(record.units.some(row=>row.id===300));
 assert.equal(await prove({...catalog(),aliceAbsent:true}),null);
 assert.equal(await prove({...plain,aliceAbsent:'yes'}),null);
});
test('a further pair that her crew leaves alone is added as a plain unit',async t=>{
 const pair=units.filter(row=>row.constructionGroupRoot===310).map(row=>({...row,recordIndex:row.recordIndex+10,constructionGroupRoot:320})),all=[...units,...pair];
 const auth=await authenticated(t,'srwf-final',{...catalog(),alicePlain:[320]});assert.ok(auth.proof);
 const fixture=syntheticSave(),save=await openSave(fixture.raw,{...context(auth),units:all}),before=save.list()[0].pilots.length,added=save.addUnit(2,320);
 assert.equal(added.alicePlain,true);assert.equal(added.alicePrepared,null);assert.equal(save.list()[0].pilots.length,before);
 assert.equal(save.addUnit(2,310).alicePrepared,1);
 // Without that knowledge it is refused, and the shipped pairs can never be named plain.
 const unknown=await authenticated(t),refused=await openSave(fixture.raw,{...context(unknown),units:all});assert.throws(()=>refused.addUnit(2,320),/동승 설정/);
 for(const alicePlain of [[310],[],[320,320],'all'])assert.equal((await authenticated(t,'srwf-final',{...catalog(),alicePlain})).proof,null);
});
