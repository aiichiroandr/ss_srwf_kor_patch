// A disc whose scenario files, maps and table evidence equal those of an open disc gets that disc's inspection. What the
// inspection depends on has to be in the key, all of it: these tests watch what is read and change it piece by piece.
import test from 'node:test';
import assert from 'node:assert/strict';
import {SCENARIO_ARCHIVE_FORMATS} from '../assets/editor-scenario-archive.mjs';
import {derivedOnce,inspectScenarioScopes,inspectScenarioScopesOnce} from '../assets/editor-scenario-provenance.mjs';
import {readScenarioRosterCatalog} from '../assets/editor-scenario-roster-catalog.mjs';
import {supplementScenarioDisplay} from '../assets/editor-scenario-display.mjs';
import {encodeEditorText} from '../assets/editor-text-codec.mjs';
import {makeMapArchives,makeScenarioArchive} from './helpers/synthetic-scenario.mjs';
import {packGreedy} from './helpers/synthetic-iso.mjs';
import {pilotRecord,recordTable,unitRecordWithWeapons} from './helpers/synthetic-tsr.mjs';

const gameId='srwf-final';
const speakerOptions=[{pilotId:10,faceId:10,variantCount:4,identity:'pilot10-face10'},{pilotId:71,faceId:71,variantCount:4,identity:'pilot71-face71'}];
function makeRoot(){
 const root=[{bytes:new Uint8Array(64).fill(7)}],units=[0,1,2].map(()=>unitRecordWithWeapons({graphic:2,hp:3000,en:100,entries:[{slot:1,weapon:1}]}));
 root[27]={bytes:recordTable([0,1,2],units)};
 root[28]={bytes:recordTable([0,1,2],[0,1,2].map(id=>pilotRecord({header:[0x30,id,0,1]})))};
 root[29]={bytes:recordTable([0,1],[new Uint8Array(17),new Uint8Array(17)])};
 return root;
}
function makeInput(change={}){
 const raw=makeScenarioArchive(gameId,{withEvents:true,withDeadline:true}).raw,v=new DataView(raw.buffer);
 for(const p of[94,99]){raw[p]=0xb1;v.setInt16(p+1,240-p-1);v.setUint16(p+3,0x3800|(10<<2)|2);}
 raw[104]=0xea;raw.set(encodeEditorText('아무로',{gameId}),240);
 const packed=packGreedy(raw),format=SCENARIO_ARCHIVE_FORMATS[gameId],start=format.slots*8,scenarioBytes=new Uint8Array(start+packed.length+2048),av=new DataView(scenarioBytes.buffer);
 for(let slot=0;slot<format.slots;slot++){const cell=slot*8;av.setUint32(cell,start-cell);av.setUint32(cell+4,scenarioBytes.length-cell-format.endCellBias);}
 scenarioBytes.set(packed,start);
 const map=makeMapArchives(gameId);
 return {gameId,scenarioBytes,mapBytes:map.bytes,bankBytes:map.bankBytes,sectorMode:2,scenarioLayout:'latest',glyphMap:new Map(),
  tables:{unitCount:448,pilotCount:400,pilotContext:null,speakerOptions,reinforcementRoot:makeRoot()},...change};
}
const unitStart=(root,id)=>{const bytes=root[27].bytes;return id*4+new DataView(bytes.buffer,bytes.byteOffset).getInt32(id*4);};

test('the same content is read once, and what is made of it is made once',async()=>{
 const first=await inspectScenarioScopesOnce(makeInput());
 assert.deepEqual(first,inspectScenarioScopes(makeInput()));
 assert.equal(await inspectScenarioScopesOnce(makeInput()),first);
 // Numbers of a unit that no scenario reader looks at are not part of it: an edited disc is still the same here.
 const edited=makeInput(),root=edited.tables.reinforcementRoot;root[27].bytes[unitStart(root,1)+37]^=1;
 assert.equal(await inspectScenarioScopesOnce(edited),first);
 let made=0;const make=()=>({n:++made});
 assert.equal(derivedOnce(first,'a',make),derivedOnce(first,'a',make));assert.notEqual(derivedOnce(first,'b',make),derivedOnce(first,'a',make));assert.equal(made,2);
});

test('anything the inspection depends on, changed by itself, is read anew',async()=>{
 const first=await inspectScenarioScopesOnce(makeInput()),anew=[];
 const cases={
  scenario(i){i.scenarioBytes[i.scenarioBytes.length-1]^=1;},
  bank(i){i.bankBytes=i.bankBytes.slice();i.bankBytes[i.bankBytes.length-1]^=1;},
  map(i){i.mapBytes=i.mapBytes.slice();i.mapBytes[i.mapBytes.length-1]^=1;},
  sectorMode(i){i.sectorMode=1;},
  unitCount(i){i.tables.unitCount=447;},
  pilotCount(i){i.tables.pilotCount=399;},
  rewardCount(i){i.tables.rewardCount=5;},
  speakers(i){i.tables.speakerOptions=speakerOptions.slice(0,1);},
  glyphs(i){i.glyphMap=new Map([[300,'가']]);},
  common(i){i.tables.reinforcementRoot[0].bytes[3]^=1;},
  unitType(i){const root=i.tables.reinforcementRoot;root[27].bytes[unitStart(root,1)+7]=6<<3;},
  unitState(i){const root=i.tables.reinforcementRoot;root[27].bytes[unitStart(root,1)+8]|=0x10;},
  pilotHead(i){const root=i.tables.reinforcementRoot;root[28]={bytes:recordTable([0,1,2],[0,1,5].map(id=>pilotRecord({header:[0x30,id,0,1]})))};},
 };
 for(const [name,change] of Object.entries(cases)){
  const input=makeInput();change(input);
  let result;try{result=await inspectScenarioScopesOnce(input);}catch{result=null;}
  assert.notEqual(result,first,name);anew.push(name);
 }
 assert.deepEqual(anew,Object.keys(cases));
 assert.equal(await inspectScenarioScopesOnce(makeInput()),first);
});

test('without the tables there is no telling, and nothing is reused',async()=>{
 const bare=()=>{const input=makeInput();input.tables.reinforcementRoot=null;return input;};
 const first=await inspectScenarioScopesOnce(bare());
 assert.notEqual(await inspectScenarioScopesOnce(bare()),first);
});

test('the readers look at no record table that the key says nothing about',()=>{
 const input=makeInput(),read=new Set(),records=new Set(),plain=key=>typeof key==='string';
 const root=new Proxy(input.tables.reinforcementRoot,{get(target,key){if(plain(key))records.add(key);return Reflect.get(target,key);}});
 const tables=new Proxy({...input.tables,reinforcementRoot:root},{
  get(target,key){if(plain(key))read.add(key);return Reflect.get(target,key);},
  getOwnPropertyDescriptor(target,key){if(plain(key))read.add(key);return Reflect.getOwnPropertyDescriptor(target,key);}});
 const inspected=inspectScenarioScopes({...input,tables});
 assert.deepEqual([...records].filter(key=>!['0','27','28','29'].includes(key)),[]);
 // The two readings kept with an inspection do not look at them at all.
 read.clear();records.clear();
 readScenarioRosterCatalog(inspected.archive,tables);supplementScenarioDisplay(inspected.archive,inspected.maps,tables,inspected.deployments);
 assert.equal(read.has('reinforcementRoot'),false);assert.deepEqual([...records],[]);
});
