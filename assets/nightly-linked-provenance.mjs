// Bounded trust for personal F-linked v0.4 discs. Five files may differ from
// the shipped disc, and every switch the editor offers may be set the other way;
// everything else is compared byte by byte, and inside those files everything but
// the editable values is compared after decoding. Switches are set back and units,
// weapons and names that were added are undone first.
import {dataRecordOffsets,editorDecodedMasks,readCdUserExtent,splitRootSegments} from './editor-core.mjs?v=20261113-alicecopies1&h=9a82c804';
import {normalizeDebugEntry} from './editor-debug-entry.mjs?v=20261113-alicecopies1&h=ddbe58f0';
import {immutableBytesHash,immutableImageHash} from './editor-provenance.mjs?v=20261113-alicecopies1&h=05c290f7';
import {normalizePilotLayout} from './editor-pilot-layout.mjs?v=20261113-alicecopies1&h=88dbc8a1';
import {normalizeUnitRestorations} from './editor-unit-restoration.mjs?v=20261113-alicecopies1&h=42873878';
import {normalizeUnitStorage} from './editor-unit-storage.mjs?v=20261113-alicecopies1&h=25cd9dd6';
import {normalizeWeaponClones} from './editor-weapon-clone.mjs?v=20261113-alicecopies1&h=f7e642a5';
import {nightlySrw4IconId} from './editor-srw4-nightly-map.mjs?v=20261113-alicecopies1&h=635f74e8';
import {shippedDictionaryImage} from './editor-dictionary-options.mjs?v=20261113-alicecopies1&h=e33a1700';
import {shippedFinalTitleLogoImage} from './editor-title-logo-image.mjs?v=20261113-alicecopies1&h=42f9a755';
import {statModuleBytes} from './nightly-stat-tables.mjs?v=20261113-alicecopies1&h=3ac35100';
import {pointListDigest,writePointLists} from './nightly-linked-points.mjs?v=20261113-alicecopies1&h=fe081ccb';
import {setIntermissionGrant,shippedGrantBodies,shippedSettingsImage} from './nightly-linked-settings.mjs?v=20261113-alicecopies1&h=4e75333a';
import {linkedMapDigest,linkedScenarioDigest} from './nightly-linked-scenario.mjs?v=20261113-alicecopies1&h=7c361748';
import {LINKED_TSR_BYTES,LINKED_FIXED_UNITS,aliceDigest,isShippedClone,isShippedUnit,linkedUnitStorage,storeLinkedTsr} from './nightly-linked-tsr.mjs?v=20261113-alicecopies1&h=c6257ffc';
import {bytesEqual as same} from './editor-bytes.mjs?v=20261113-alicecopies1&h=5af34060';
import {sha256Hex} from './sha256.mjs?v=20261113-alicecopies1&h=0962fecf';

const gameId='srwf-final',SECTOR=2048;
const json=value=>JSON.stringify(value,(key,item)=>item&&typeof item==='object'&&!Array.isArray(item)
 ?Object.fromEntries(Object.keys(item).sort().map(name=>[name,item[name]])):item);
const digest=value=>sha256Hex(new TextEncoder().encode(json(value)));
function fail(code,message){throw Object.assign(Error(message),{code});}

const identity=file=>[file.extentLba,file.byteLength,file.recordLba,file.recordOffset];
const carriers=session=>[session.file,session.scenario.files.scedata,session.scenario.files.map_map,session.statTables.file];
// `files` as a profile lists them: where each starts and how long it is.
export function linkedRawMasks(files){
 const ranges=[];
 for(const [extentLba,byteLength] of files)for(let i=0;i<Math.ceil(byteLength/SECTOR);i++)ranges.push([(extentLba+i)*2352+16,2352-16,255]);
 return ranges.sort((a,b)=>a[0]-b[0]);
}
const rawMasks=session=>linkedRawMasks([...carriers(session),session.linkedSettings.points.file].map(identity));
// The base tables again: additions undone, every record in its own old place.
function canonicalTables(session,rows,profile){
 const refuse=what=>fail('EDITOR_CUSTOM_PROVENANCE',`F 연동판의 ${what}을 확인하지 못했습니다.`),{decoded,root}=session;
 const pilots=normalizePilotLayout(normalizeDebugEntry(decoded,gameId),root[28].start,root[28].end,gameId,rows.pilots);
 if(!pilots)refuse('파일럿 표 배치');
 const built=normalizeUnitRestorations(pilots,root,dataRecordOffsets(root[27].bytes,48),rows.weapons,profile,gameId,{nativeMap:true,iconId:nightlySrw4IconId});
 if(!built)refuse('추가 기체 구성');
 const inner=splitRootSegments(built.decoded),units=normalizeUnitStorage(built.decoded,inner,dataRecordOffsets(inner[27].bytes,48),rows.weapons,profile);
 if(!units)refuse('기체 무장 구성');
 const canonical=normalizeWeaponClones(units,root,dataRecordOffsets(root[29].bytes,17),rows.weapons,session.weaponClones,gameId,{exsBeamPose:true});
 if(canonical.length!==profile.decodedLength)refuse('추가 무기 구성');
 setIntermissionGrant(canonical,true);
 return {canonical,restorations:built.restorations,masks:editorDecodedMasks(splitRootSegments(canonical),gameId,{weaponPostMove:true})};
}
async function requireZeroPadding(blob,session,signal){
 for(const file of carriers(session)){
  const used=file.byteLength%SECTOR;
  if(!used)continue;
  const last=await readCdUserExtent(blob,file.extentLba+Math.floor(file.byteLength/SECTOR),SECTOR,{signal});
  if(last.subarray(used).some(Boolean))fail('EDITOR_CUSTOM_PROVENANCE','파일 뒤의 빈 공간에 확인되지 않은 값이 있습니다.');
 }
}
async function requireCleanTsr(blob,session,streamEnd,signal){
 // This read checks every sector's checksums as well.
 const stored=await readCdUserExtent(blob,session.file.extentLba,session.file.byteLength,{signal});
 if(stored.subarray(streamEnd).some(Boolean))fail('EDITOR_TSR_TAIL_FOREIGN','TSR.BIN의 압축 자료 뒤에 확인되지 않은 값이 있습니다.');
}
// BTSR.BIN: the lists by what they say, everything else byte for byte. The file
// has to be exactly what writing the added units and the pose gives.
function pointsOf({linkedSettings:{points:{file,bytes},pose}},extra){
 if(!same(writePointLists(bytes,extra,pose).bytes,bytes))fail('EDITOR_BATTLE_COMPONENT_INVALID','추가한 기체와 무기 부착 좌표 기록이 일치하지 않습니다.');
 return {file:identity(file),lists:pointListDigest(bytes),...(extra.length?{}:{sha256:sha256Hex(writePointLists(bytes,[],true).bytes)})};
}
// The tables above are read by their meaning. Storing them once more has to give
// every byte of the file, or something in it was not understood.
function requireOwnForm(session,{unitStorage,baseTargetSha256}){
 const {decoded,storedDecoded,linkedForm,weaponClones,weaponNames,glyphEntries,statTables}=session;
 const {stored}=storeLinkedTsr(decoded,{weaponClones,weaponNames,glyphEntries,baseSha256:baseTargetSha256},linkedForm,{file:statTables.bytes,base:statTables.base},{storage:unitStorage});
 if(!same(stored,storedDecoded))fail('EDITOR_CUSTOM_PROVENANCE','F 연동판의 저장 형식에 확인되지 않은 값이 있습니다.');
}
function contents(session,rows,profile){
 requireOwnForm(session,profile);
 const {canonical,masks,restorations}=canonicalTables(session,rows,profile),{linked,weaponClones,linkedForm}=session,{srw4StartRoster}=session.scenario;
 const extra=restorations.filter(entry=>!isShippedUnit(entry));
 // The units and weapons the disc ships with have to be there still.
 const shipped=json(restorations.filter(isShippedUnit))===json(LINKED_FIXED_UNITS)&&weaponClones.filter(isShippedClone).length===3;
 return {restorations,points:pointsOf(session,extra),facts:{files:carriers(session).map(identity),decodedLength:canonical.length,aliceSha256:aliceDigest(linkedForm),...(linkedForm.window?{}:{ledgerSha256:sha256Hex(new TextEncoder().encode(linkedForm.ledger))}),shipped,decodedMasksSha256:digest(masks),
  immutableTsrSha256:immutableBytesHash(canonical,masks),scenarioScopesSha256:digest(session.scenario.inspected.scope),
  startRoster:srw4StartRoster?{...srw4StartRoster,aliceEnabled:true}:null,scenarioSha256:linkedScenarioDigest(linked.scenario,shippedGrantBodies(linked.scenario)),mapSha256:linkedMapDigest(linked.map),
  statModuleSha256:sha256Hex(statModuleBytes(session.statTables.bytes))}};
}
export async function createLinkedProfile(session,rows,{signal,onProgress}={}){
 const unitStorage=linkedUnitStorage(session.decoded,session.root,rows.units);
 const found=contents(session,rows,{unitStorage,decodedLength:LINKED_TSR_BYTES,baseTargetSha256:session.descriptor.baseTargetSha256});
 await requireZeroPadding(session.sourceBlob,session,signal);
 return Object.freeze({schema:'srwf.editor-linked-provenance.v4',gameId,nightly:'linked',baseTargetSha256:session.descriptor.baseTargetSha256,
  size:session.sourceBlob.size,unitStorage,...found.facts,points:found.points,statSha256:sha256Hex(session.statTables.bytes),
  immutableDiscSha256:await immutableImageHash(session.sourceBlob,rawMasks(session),{signal,onProgress})});
}
// `candidate` carries the parsed parts of the image under test; nothing in it is
// trusted until every comparison below has passed.
export async function matchLinkedProfile(profiles,candidate,rows,streamEnd,{signal,onProgress,readInSlices,file=null}={}){
 const known=profiles.filter(profile=>profile.nightly==='linked'&&profile.size===candidate.sourceBlob.size);
 // Undoing the additions needs the shipped unit table, which both discs share.
 if(!known.length||known.some(profile=>json(profile.unitStorage)!==json(known[0].unitStorage)))return null;
 const {facts,restorations,points}=contents(candidate,rows,known[0]),keys=Object.keys(facts);
 const near=known.filter(profile=>keys.every(key=>json(profile[key])===json(facts[key]))&&Object.keys(points).every(key=>json(profile.points[key])===json(points[key])));
 if(!near.length)return null;
 await requireCleanTsr(candidate.sourceBlob,candidate,streamEnd,signal);
 await requireZeroPadding(candidate.sourceBlob,candidate,signal);
 const {synced,bytes}=candidate.statTables,stat=synced?null:sha256Hex(bytes);
 const options={gameId,signal,nightly:'linked'},{outputBlob:titled}=await shippedFinalTitleLogoImage(candidate.sourceBlob,options);
 const {outputBlob:listed}=await shippedDictionaryImage(titled,options),{outputBlob:settings}=await shippedSettingsImage(listed,{signal});
 const {setNightlyIndicator}=await import('./nightly-motion-captions.mjs?v=20261113-alicecopies1&h=85ff4db1');
 const {outputBlob}=await setNightlyIndicator(settings,{linked:true,edited:false,signal});
 // Older v0.4 editors saved the edits to TSR.BIN alone. Such an image still has
 // the shipped copies; the next export brings them up to date.
 for(const profile of near)if((synced||profile.statSha256===stat)&&await immutableImageHash(outputBlob,rawMasks(candidate),
  {signal,onProgress,readInSlices,file,shipped:{sha256:profile.baseTargetSha256,hash:profile.immutableDiscSha256}})===profile.immutableDiscSha256)return {profile,restorations};
 return null;
}
