// Things the v0.3 editor could do that a v0.4 disc must be able to do as well.
import assert from 'node:assert/strict';
import test from 'node:test';
import {createHash} from 'node:crypto';
import {DISCS,addUnit,asset,core,find,have,openDisc,reopen,requestFor,sessionOf} from './helpers/nightly-golden.mjs';

const {LINKED_BODIES,V04_BODIES,pinnedLabelScope}=await asset('nightly-scenario-labels.mjs'),{scenarioIdentityAliases}=await asset('editor-scenario-identities.mjs'),
 preset=await asset('editor-preset.mjs');
const KINDS=['deployment','event','objective'];
const identity=(kind,digest,row)=>`${kind}:1:${createHash('sha256').update(JSON.stringify([digest,row.scenarioSlots,row.recordIndex])).digest('hex')}`;
const scopeOf=pins=>{const bodies=Array.from({length:60},(_,i)=>({decodedLength:i,immutableDecodedSha256:String(i).padStart(64,'0')}));
 for(const [index,digest] of pins)bodies[index]={decodedLength:7,immutableDecodedSha256:digest};return {scenario:{bodies}};};
const EVERY=Object.entries({...V04_BODIES,...LINKED_BODIES}).map(([index,pin])=>[Number(index),...pin]);

test('a body v0.4 changed is labelled through its v0.3 pin, any other body keeps its own',()=>{
 const scope=scopeOf(EVERY.map(([index,digest])=>[index,digest])),labels=pinnedLabelScope(pinnedLabelScope(scope,V04_BODIES),LINKED_BODIES);
 for(const [index,,length,digest] of EVERY)assert.deepEqual(labels.scenario.bodies[index],{decodedLength:length,immutableDecodedSha256:digest});
 assert.equal(labels.scenario.bodies[0],scope.scenario.bodies[0]);
 const foreign=scopeOf(EVERY.map(([index,digest])=>[index,digest.replace(/^./,first=>first==='0'?'1':'0')]));
 assert.deepEqual(pinnedLabelScope(foreign,V04_BODIES),foreign);
});
test('rows saved on a v0.4 disc are recognised on the disc whose body they came from',()=>{
 for(const [index,newer,,digest] of EVERY){
  const row={physicalIndex:index,scenarioSlots:[index],recordIndex:`${index}:40`};
  for(const kind of KINDS)assert.ok(scenarioIdentityAliases({scenarioScopes:scopeOf([[index,digest]])},kind,row).includes(identity(kind,newer,row)),`${kind} ${index}`);
  // Another body in that place never takes the name.
  assert.deepEqual([...scenarioIdentityAliases({scenarioScopes:scopeOf([])},'event',row)],[]);
  assert.deepEqual([...scenarioIdentityAliases({scenarioScopes:scopeOf([[index===20?21:20,digest]])},'event',row)],[]);
 }
});

for(const name of DISCS)test(`${name}: every scenario has its chapter and title, as on v0.3`,{skip:!have(name,'v03')},async()=>{
 const [{view},old]=[await openDisc(name),(await openDisc('v03')).view];
 assert.equal(old.scenarios.filter(row=>row.chapter).length,83);
 for(const [i,row] of old.scenarios.entries())assert.equal(view.scenarios[i].chapter?.label,row.chapter?.label,`scenario ${i}`);
 assert.deepEqual(view.saveTitles.filter(row=>row.status==='unknown-glyph'),[]);
});
for(const name of ['solo4','linked'])test(`${name}: the picture of a weapon is found although the disc holds the Ex-S beam copy`,{skip:!have(name)},async()=>{
 const {view,session}=await openDisc(name),{previewEditorBattle}=await asset('editor-battle-disc-preview.mjs');
 for(const id of [6,1331]){
  const weapon=view.weapons.find(row=>row.recordIndex===id),shown=await previewEditorBattle(session,{weaponIndex:id,unitIndex:weapon.ownerUnits[0],mode:'attack'});
  assert.equal(shown.status,'ready');assert.ok(shown.assets.length>0);
 }
});
test('solo: a new attack value for every weapon still fits and comes back exactly',{skip:!have('solo')},async()=>{
 const {view,session}=await openDisc('solo'),s=sessionOf(view);let seed=7;
 for(const row of s.weapons)if(row.editable&&row.statsValid!==false){seed=(seed*1103515245+12345)&0x7fffffff;row.attack=500+seed%6000;}
 const out=await core.exportEditedImage(session,requestFor(s),{}),again=await reopen(out);
 assert.deepEqual(again.view.weapons.map(row=>row.attack),s.weapons.map(row=>row.attack));
 assert.equal(again.session.statTables.synced,true);
});
test('linked: an edit of a Fourth weapon survives the JSON file of the same disc',{skip:!have('linked')},async()=>{
 const {view}=await openDisc('linked'),edited=sessionOf(view),clean=sessionOf(view);
 edited.weapons.find(row=>row.recordIndex===1331).attack+=10;
 const file=preset.buildPreset({gameId:'srwf-final',releaseId:edited.releaseId,createdAt:new Date()},{unit:edited.units,pilot:edited.pilots,weapon:edited.weapons});
 const read=preset.parsePreset(preset.serializePreset(file),{gameId:'srwf-final'});
 preset.applyPreset(read,clean,'all');
 assert.deepEqual(clean.weapons.map(row=>row.attack),edited.weapons.map(row=>row.attack));
 assert.equal(clean.weapons.find(row=>row.recordIndex===1331).name,view.weapons.find(row=>row.recordIndex===1331).name);
});
test('solo4: a second S Gundam can be added; the new game still grants the first seven',{skip:!have('solo4')},async()=>{
 const {view,session}=await openDisc('solo4'),s=sessionOf(view),added=addUnit(s,'s-gundam');
 const again=await reopen(await core.exportEditedImage(session,requestFor(s),{}));
 assert.equal(find(again.view.units,added).construction?.preset,'s-gundam');
 assert.deepEqual(again.session.scenario.srw4StartRoster,session.scenario.srw4StartRoster);
});
// Nothing but units: they need the same room as names and copies do.
test('solo: twelve units alone fit and come back',{skip:!have('solo')},async()=>{
 const {view,session}=await openDisc('solo'),s=sessionOf(view),presets=Array.from({length:12},(_,i)=>['sirbine','zwauss','blood-temple'][i%3]);
 for(const preset of presets)addUnit(s,preset);
 const again=await reopen(await core.exportEditedImage(session,requestFor(s),{}));
 assert.deepEqual(again.view.units.filter(row=>row.construction).map(row=>row.construction.preset),presets);
 assert.equal((await core.exportEditedImage(again.session,requestFor(sessionOf(again.view)),{})).bytesChanged,0);
});
