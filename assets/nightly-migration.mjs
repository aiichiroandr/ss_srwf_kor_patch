import {NIGHTLY_SRW4_ROWS,nightlySrw4Installed} from './nightly-srw4-profile.mjs?v=20261113-alicecopies1&h=bb6c25f5';
import {soloTargetStem} from './nightly-solo-cue.mjs?v=20261113-alicecopies1&h=ee63d0bc';
import {SOLO} from './nightly-solo-build.mjs?v=20261113-alicecopies1&h=75a3d58f';
import {SOLO_TABLES} from './nightly-solo-index.mjs?v=20261113-alicecopies1&h=2aef48d3';
export async function inspectSoloBase(blob,{signal}={}){
 if(!(blob instanceof Blob)||blob.size!==SOLO.target.size)throw Error('완결편 단독 검수본 크기가 맞지 않습니다.');
 const sha256=await hashPickedNightly(blob,signal);
 if(!soloTargetStem(sha256))throw Object.assign(Error('완결편 단독 검수본 해시가 맞지 않습니다.'),{code:'NIGHTLY_BASE_UNKNOWN',sha256});
 const files=await locateIsoFiles(blob,signal,['TSR.BIN']);
 if(files.tsr.extentLba!==886||files.tsr.byteLength!==215040||files.tsr.recordLba!==20||files.tsr.recordOffset!==1528)throw Error('완결편 단독 TSR 배치가 다릅니다.');
 return {files,sha256,stem:soloTargetStem(sha256),solo:true};
}
import {NIGHTLY} from './nightly-build.mjs?v=20261113-alicecopies1&h=1ee0514f';
import {inspectLinkedNightlyBase,hashNightlyBlob,hashPickedNightly,nightlyBuildStem} from './nightly-linked-trust.mjs?v=20261113-alicecopies1&h=a095a9c4';
export {hashNightlyBlob};
import {immutableImageHash} from './editor-provenance.mjs?v=20261113-alicecopies1&h=a17fa58d';
import {writtenImageId} from './output-crc.mjs?v=20261113-alicecopies1&h=15067ce1';
import {sha256Hex} from './sha256.mjs?v=20261113-alicecopies1&h=0962fecf';
import {bytesEqual as equal} from './editor-bytes.mjs?v=20261113-alicecopies1&h=5af34060';
import {parsePatchV2,buildVerifiedPatchedBlobV2} from './patch-core-v2.mjs?v=20261113-alicecopies1&h=41ea33b4';
import {compressTsr,decodeFramedLz,decompressTsr,inspectMigrationImage,inspectPatchedImage,exportEditedImage,locateIsoFiles,readCdUserExtent,repackTsr,rewriteCdUserExtent,splitRootSegments,tsrStreamEnd} from './editor-core.mjs?v=20261113-alicecopies1&h=749798b6';
import {extractMigrationPreset,requireMigrationIdentities} from './editor-migration.mjs?v=20261113-alicecopies1&h=41202a69';
import {parsePreset,serializePreset,planPresetApplication,applyPresetPlan} from './editor-preset.mjs?v=20261113-alicecopies1&h=4d1073f6';
import {isFieldValueInBounds,isScreenFieldEditAllowed} from './editor-fields.mjs?v=20261113-alicecopies1&h=b82eae1c';
import {MIGRATION_INDEX} from './nightly-migration-index.mjs?v=20261113-alicecopies1&h=13c56c98';
import {WEAPON_POST_MOVE_OFFSET,WEAPON_POST_MOVE_MASK} from './editor-weapon-post-move.mjs?v=20261113-alicecopies1&h=e54f966a';

const game=NIGHTLY.gameId;
const indexBasis='4df9ab12c1bded4d07ceae37a13fa45b8644e00bae75df9a56f277087061c39a';
const releaseStem='srwf-final-20261005-v0-3-';
const oldReleases=new Map([
 ['fd8df11fc7a933cea000d40695325fb290900c72b64f8b316e18b06afee8d73e','a'],
 ['9d22ab0ac45e2f8a3728c18825ddd2ea96035704a2ef56b291e077e93e885e23','b'],
 ['0fb10cbf4332f94c865c0e8d0a0c7234f8f6083bdbbb5a06198cebff871d195d','c'],
]);
export const fieldSpecs={
 unit:{hp:[27,48,36,'u16'],en:[27,48,34,'u16'],armor:[27,48,28,'u16'],speed:[27,48,30,'u16'],limit:[27,48,32,'u16'],move:[27,48,24,'u8']},
 pilot:{atk:[28,13,11,'u8'],shot:[28,13,12,'u8']},
 weapon:{attack:[29,17,5,'u16'],postMove:[29,17,WEAPON_POST_MOVE_OFFSET,'bool'],hit:[29,17,7,'i8'],minRange:[29,17,9,'u8'],maxRange:[29,17,10,'u8'],energy:[29,17,13,'u16'],ammo:[29,17,12,'u8']},
};
export function readNightlyScalar(view,at,type){
 return type==='u16'?view.getUint16(at):type==='u8'?view.getUint8(at):type==='i8'?view.getInt8(at):Boolean(view.getUint8(at)&WEAPON_POST_MOVE_MASK);
}
function writeNightlyScalar(view,at,type,to){
 if(type==='u16')view.setUint16(at,to);else if(type==='u8')view.setUint8(at,to);else if(type==='i8')view.setInt8(at,to);
 else view.setUint8(at,(view.getUint8(at)&~WEAPON_POST_MOVE_MASK)|(to?WEAPON_POST_MOVE_MASK:0));
}

// Shipped values of a disc whose unit and weapon records an importer moved:
// positions come from its own pointers, values from the reviewed tables.
function movedTables(raw){
 const data=new DataView(raw.buffer,raw.byteOffset,raw.byteLength),root=splitRootSegments(raw);
 return Object.fromEntries(Object.keys(SOLO_TABLES).map(kind=>{
  const rows={...SOLO_TABLES[kind]};
  for(const id of Object.keys(NIGHTLY_SRW4_ROWS[kind]??{}))rows[id]=MIGRATION_INDEX.tables[kind][id];
  const [[segment]]=Object.values(fieldSpecs[kind]);
  return [kind,Object.fromEntries(Object.entries(rows).map(([id,[identity,,stock]])=>{
   const cell=root[segment].start+Number(id)*4;
   return [id,[identity,cell+data.getInt32(cell),stock]];
  }))];
 }));
}
// The decoded data with every editable number at its shipped value, or null
// when a record is not where these tables expect it.
function shippedTables(edited,tables){
 const raw=edited.slice(),view=new DataView(raw.buffer),root=splitRootSegments(raw);
 for(const [kind,rows] of Object.entries(tables)){
  const [[segment,length]]=Object.values(fieldSpecs[kind]),{start,bytes}=root[segment];
  for(const [id,[,pos,fields]] of Object.entries(rows)){
   const cell=start+Number(id)*4;
   if(cell+view.getInt32(cell)!==pos||pos<start||pos+length>start+bytes.length)return null;
   for(const [field,stock] of Object.entries(fields)){
    const [,,offset,type]=fieldSpecs[kind][field],value=readNightlyScalar(view,pos+offset,type);
    // Which build this is does not depend on the value. Earlier editors took
    // numbers this one no longer offers (a move or range above 99).
    if(value!==stock)writeNightlyScalar(view,pos+offset,type,stock);
   }
  }
 }
 return raw;
}
// The data and checksum part of the sectors that hold TSR.BIN, the one file
// every numbers-only editor wrote.
const TSR_FILE=Object.freeze({extentLba:886,byteLength:215040,recordLba:20,recordOffset:1528}),TSR_BYTES=458730;
const TSR_CARRIER=Array.from({length:TSR_FILE.byteLength/2048},(_,i)=>[(TSR_FILE.extentLba+i)*2352+16,2336,255]);
async function readNightlyData(blob,signal){
 const solo=blob?.size===SOLO.target.size;
 if(!solo&&blob?.size!==NIGHTLY.target.size)throw error('v0.4 BIN 크기가 아닙니다.');
 const packed=await readCdUserExtent(blob,TSR_FILE.extentLba,TSR_FILE.byteLength,{signal});
 const {output:data,streamEnd}=decodeFramedLz(packed,TSR_BYTES);
 if(data.length!==TSR_BYTES||packed.subarray(streamEnd).some(Boolean))throw error('Nightly 게임 데이터 크기가 다릅니다.');
 return {solo,packed,data,tables:solo?[SOLO_TABLES,movedTables(data)]:[MIGRATION_INDEX.tables]};
}
const digestAround=(blob,options)=>immutableImageHash(blob,TSR_CARRIER,options);
// The two digests that name a published build. Only an unedited image has
// them: a build that ships other numbers than the reviewed tables is refused,
// because its edited images could not be told apart from it.
export async function readNightlyBuildDigests(blob,{signal}={}){
 const {solo,data,tables}=await readNightlyData(blob,signal);
 if(!tables.some(table=>{const shipped=shippedTables(data,table);return shipped&&equal(shipped,data);}))throw error('기본 수치가 대응표와 다릅니다.');
 return {solo,data:sha256Hex(data),disc:await digestAround(blob,{signal})};
}
// Which published build an edited image was made from, proved by that image
// alone. A numbers-only editor changed listed values inside TSR.BIN and
// nothing else, so the disc is accepted only when its data with the shipped
// values put back, and every other byte of the image, match one build.
// Returns an unedited stand-in (same data, TSR.BIN packed anew) that this
// worker accepts as the base of further edits.
export async function proveNightlyBase(blob,{signal,onProgress}={}){
 const {solo,packed,data,tables}=await readNightlyData(blob,signal);
 const {NIGHTLY_BUILDS,NIGHTLY_BUILD_DATA}=await import('./nightly-build-digests.mjs?v=20261113-alicecopies1&h=ce5821ee');
 let near=[],shipped=null;
 for(const table of tables){
  shipped=shippedTables(data,table);
  const digest=shipped&&sha256Hex(shipped);
  near=NIGHTLY_BUILDS.filter(build=>build.solo===solo&&NIGHTLY_BUILD_DATA[build.data]===digest);
  if(near.length)break;
 }
 if(!near.length)throw error('게임 데이터가 공개된 v0.4 빌드와 다릅니다.');
 abort(signal);
 const disc=await digestAround(blob,{signal,onProgress}),build=near.find(item=>item.disc===disc);
 if(!build)throw error('게임 데이터 밖의 내용이 공개된 v0.4 빌드와 다릅니다.');
 let base=blob;
 if(!equal(shipped,data)){
  let bytes=(await repackTsr(packed,shipped,{signal}))?.bytes;
  if(!bytes||bytes.length>packed.length)bytes=await compressTsr(shipped,{signal,completeNearMatches:true});
  if(bytes.length>packed.length||!equal(decompressTsr(bytes),shipped))throw error('기준 데이터를 다시 만들지 못했습니다.');
  const payload=new Uint8Array(packed.length);payload.set(bytes);
  base=(await rewriteCdUserExtent(blob,TSR_FILE,payload,{signal})).outputBlob;
 }
 const profile=Object.freeze({files:{tsr:{...TSR_FILE}},sha256:build.sha256,solo,stem:nightlyBuildStem(build.sha256),proven:true,image:blob});
 replayBases.set(base,profile);
 return {base,profile};
}
// Restoration repacks the solo unit records. The exact whole-disc hash
// authenticates the new layout before any pointer or current value is used.
export function nightlyTables(profile,raw){
 if(nightlySrw4Installed(profile.sha256)?.aliceEnabled!==false)return profile.solo?SOLO_TABLES:MIGRATION_INDEX.tables;
 const data=new DataView(raw.buffer,raw.byteOffset,raw.byteLength),root=splitRootSegments(raw);
 return Object.fromEntries(Object.entries(SOLO_TABLES).map(([kind,original])=>{
  const source={...original};
  for(const id of Object.keys(NIGHTLY_SRW4_ROWS[kind]??{}))source[id]=MIGRATION_INDEX.tables[kind][id];
  const [[seg,min]]=Object.values(fieldSpecs[kind]),start=root[seg].start,limit=start+root[seg].bytes.length,ptrSize=data.getUint32(start);
  return [kind,Object.fromEntries(Object.entries(source).map(([id,[identity,,stock]])=>{
   const cell=start+Number(id)*4;
   if(cell+4>start+ptrSize)throw error('제4차 설치본의 레코드 표 범위를 확인하지 못했습니다.');
   const rec=cell+data.getInt32(cell);
   if(rec<start+ptrSize||rec+min>limit)throw error('제4차 설치본의 레코드 경계를 확인하지 못했습니다.');
   const values=Object.fromEntries(Object.keys(stock).map(field=>{
    const [,,offset,type]=fieldSpecs[kind][field];
    return [field,readNightlyScalar(data,rec+offset,type)];
   }));
   return [id,[identity,rec,values]];
  }))];
 }));
}
export function isNightlyFieldEditAllowed(kind,field,to,baseline){
 return Boolean(Object.hasOwn(fieldSpecs,kind)&&Object.hasOwn(fieldSpecs[kind],field))&&
  (to===baseline||(isFieldValueInBounds(kind,field,to)&&isScreenFieldEditAllowed(kind,field,to,baseline)&&(field!=='ammo'||to>0)));
}
const error=(message,code='NIGHTLY_MIGRATION_BLOCKED')=>Object.assign(Error(message),{code});
const abort=signal=>{if(signal?.aborted)throw signal.reason??new DOMException('취소됨','AbortError')};
const READ_FAILURE_NAMES=new Set(['NotReadableError','NotFoundError','NotAllowedError']);
const READ_FAILURE_CODES=new Set(['EDITOR_IMAGE_READ_FAILED','SOURCE_FILE_READ_FAILED']);
export const isReadFailure=e=>READ_FAILURE_NAMES.has(e?.name)||READ_FAILURE_CODES.has(e?.code);
const get=(o,k)=>Object.hasOwn(o,k)?o[k]:null;

async function cleanStable(stock,font,signal){
 const id=releaseStem+font;
 const local=name=>new URL('../'+name,import.meta.url);
 const res=await fetch(local('releases/'+id+'.json'),{signal,redirect:'error'});
 if(!res.ok)throw error('v0.3 기준 패치 정보를 읽을 수 없습니다.');
 const m=await res.json();
 const trusted=[...oldReleases].find(([,f])=>f===font)?.[0];
 if(m.id!==id||m.target.sha256!==trusted||m.source.sha256!==NIGHTLY.source.sha256||m.patch.url!=='patches/'+id+'.srwfp'||m.patch.size>10*1024*1024) throw error('v0.3 기준 패치의 식별값이 다릅니다.');
 const patched=await fetch(local(m.patch.url),{signal,redirect:'error'});if(!patched.ok)throw error('v0.3 기준 패치를 읽을 수 없습니다.');
 const raw=new Uint8Array(await patched.arrayBuffer());
 const desc={targetSize:m.target.size,targetSha256:m.target.sha256,sourceSize:m.source.size,sourceSha256:m.source.sha256,patchSize:m.patch.size,patchSha256:m.patch.sha256,format:m.patch.format,recordCount:m.patch.recordCount,bodyUncompressedSize:m.patch.bodyUncompressedSize};
 const result=await buildVerifiedPatchedBlobV2(stock,await parsePatchV2(raw,desc),{signal});
 return result.blob;
}
const extraFields=['srw4Installed','collectionUnlock','debugEntry','criticalFix','dictionaryPortraits','titleLogo','battleComponents','mapIcons','fCampaign','alice','glyphEntries'];
function fromPair(clean,edited){
 const changedExtras=extraFields.filter(k=>JSON.stringify(clean[k]??null)!==JSON.stringify(edited[k]??null));
 if(changedExtras.length)throw error('별도 검수가 필요한 개조가 들어 있습니다: '+changedExtras.join(', ')+'. 기존 편집본은 유지됩니다.');
 return extractMigrationPreset(clean,edited).preset;
}

function collectSupportedChanges(preset){
 const changes=[],unsupported=[];
 for(const [kind,entries] of Object.entries(preset.entries))for(const e of entries){
  for(const feature of ['construction','skills','spirits','weaponAdditions'])if(e[feature])unsupported.push(kind+' #'+e.recordIndex+' '+({construction:'추가/복제',skills:'특수능력',spirits:'정신기 목록',weaponAdditions:'무장 추가'})[feature]);
  for(const field of e.fields){
   const spec=get(get(fieldSpecs,kind)??{},field.field);
   if(spec)changes.push({kind,id:e.recordIndex,field:field.field,from:field.from,to:field.to,identity:e.identity,spec});
   else unsupported.push(kind+' #'+e.recordIndex+' '+field.field);
  }
 }
 if(unsupported.length)throw error('아직 이관할 수 없는 항목 '+unsupported.length+'개: '+unsupported.slice(0,8).join(', ')+(unsupported.length>8?' 외':'')+'. 파일은 만들지 않았습니다.');
 return changes;
}

const sectorSize=2352, bytesPerDataSector=2048;
async function equalBlobRanges(left,right,ranges,signal){
 for(const [start,end] of ranges)for(let at=start;at<end;at+=2*1024*1024){
  abort(signal);const stop=Math.min(end,at+2*1024*1024);
  const [a,b]=await Promise.all([left.slice(at,stop).arrayBuffer(),right.slice(at,stop).arrayBuffer()]);
  if(!equal(new Uint8Array(a),new Uint8Array(b)))return false;
 }
 return true;
}
async function proveStableNumericScope(stable,source,preset,{signal}){
 const [a,b]=await Promise.all([locateIsoFiles(stable,signal),locateIsoFiles(source,signal)]);
 const fa=a.tsr,fb=b.tsr;
 const fail=()=>{throw error('지원 범위 밖의 변경을 잃지 않도록 이관을 중단했습니다. 원본 BIN은 그대로입니다.');};
 if(!fa||!fb||stable.size!==source.size||fa.extentLba!==fb.extentLba||fa.byteLength!==fb.byteLength||fa.byteLength%bytesPerDataSector)fail();
 const begin=fa.extentLba*sectorSize,end=begin+fa.byteLength/bytesPerDataSector*sectorSize;
 if(!await equalBlobRanges(stable,source,[[0,begin],[end,stable.size]],signal))fail();
 const [basePacked,sourcePacked]=await Promise.all([readCdUserExtent(stable,fa.extentLba,fa.byteLength,{signal,checksum:true}),readCdUserExtent(source,fa.extentLba,fa.byteLength,{signal,checksum:true})]);
 const baseEnd=tsrStreamEnd(basePacked),sourceEnd=tsrStreamEnd(sourcePacked),endOfEither=Math.max(baseEnd,sourceEnd);
 if(!equal(basePacked.subarray(endOfEither),sourcePacked.subarray(endOfEither))||
    basePacked.subarray(baseEnd,endOfEither).some(Boolean)||sourcePacked.subarray(sourceEnd,endOfEither).some(Boolean))fail();
 const base=decompressTsr(basePacked),edited=decompressTsr(sourcePacked);
 if(base.length!==edited.length)fail();
 const root=splitRootSegments(base),dv=new DataView(base.buffer,base.byteOffset,base.byteLength),covered=new Set();
 for(const {id,field,from,to,spec:[seg,min,off,type]} of collectSupportedChanges(preset)){
  abort(signal);
  const {start,bytes}=root[seg],cell=start+id*4,ptrSize=dv.getUint32(start);
  if(!Number.isSafeInteger(id)||id<=0||id*4+4>ptrSize)fail();
  const rec=cell+dv.getInt32(cell),at=rec+off;
  if(rec<start+ptrSize||rec+min>start+bytes.length||covered.has(at))fail();
  covered.add(at);
  const current=type==='u16'?dv.getUint16(at):type==='u8'?dv.getUint8(at):type==='i8'?dv.getInt8(at):Boolean(dv.getUint8(at)&WEAPON_POST_MOVE_MASK);
  if(current!==from)fail();
  writeNightlyScalar(dv,at,type,to);
 }
 // A small class of older a-font exports canonicalized some TSR
 // dictionary bytes while making numeric changes. Let caller prove the whole
 // old binary by replaying the supported inputs; never ignore a byte range.
 if(equal(base,edited))return true;
 const tail=root[40]?.start;
 return Boolean(Number.isInteger(tail)&&equal(base.subarray(0,tail),edited.subarray(0,tail)))?false:fail();
}

const replayFields={
 unit:'hp en armor speed limit move ground sea air space ability1 ability2 ability3 ability4 abilityValue1 abilityValue2 abilityValue3 abilityValue4 shield parry',
 pilot:'exp atk shot agi hit tech cnt mp ground sea air space attackGrowth shotGrowth hitGrowth techGrowth agiGrowth cntGrowth mindGrowth syncGrowth',
 weapon:'attack hit critical minRange maxRange terrain energy ammo requiredMorale requiredSkill postMove',
};
// The fallback is expensive by design and only covers the one independently
// verified old a-font writer. Replay from the pinned clean stable image and
// require an exact SHA match of the full personal BIN, not a selected region.
async function verifyStableAReplay(stable,preset,sourceHash,{signal}){
 const targetSha256=[...oldReleases].find(([,font])=>font==='a')?.[0];
 const {view,session}=await inspectPatchedImage(stable,{gameId:game,imageKind:'local',targetSize:stable.size,targetSha256},{signal});
 const rows=structuredClone(view);
 for(const [kind,table] of [['unit','units'],['pilot','pilots'],['weapon','weapons']])for(const row of rows[table]){
  row.original={...row,spirits:structuredClone(row.spirits??[])};
  if(kind==='pilot')row.originalSkillEntries=structuredClone(row.specialAbilities??[]);
 }
 const plan=planPresetApplication(preset,rows);
 if(plan.counts.apply!==preset.changeCount||applyPresetPlan(plan,rows,'matching').applied!==preset.changeCount)return false;
 const request={sessionToken:session.sessionToken};
 for(const [kind,table] of [['unit','units'],['pilot','pilots'],['weapon','weapons']]){
  request[kind+'Edits']=rows[table].map(row=>({recordIndex:row.recordIndex,
   fields:Object.fromEntries(replayFields[kind].split(' ').filter(field=>field!=='postMove'||typeof row.postMove==='boolean').map(field=>[field,row[field]])),
   ...(kind==='pilot'?{specialAbilities:row.specialAbilities.map(({id,level})=>({id,level}))}:{})}));
 }
 const replay=await exportEditedImage(session,request,{signal});
 return replay.sha256===sourceHash;
}

export async function getNightlyPreset(source,stock,{signal}={}){
 if(!(source instanceof Blob))throw error('v0.3 편집 BIN 또는 편집값 JSON을 선택하세요.');
 if(/\.json$/i.test(source.name??'')){
  if(source.size>2*1024*1024)throw error('편집값 JSON이 너무 큽니다.');
  return parsePreset(await source.text(),{gameId:game});
 }
 if(source.size!==521680656)throw error('이 검수판에서 인식할 수 있는 v0.3 편집 BIN 크기가 아닙니다. 해당 버전의 편집값 JSON으로 시도해 주세요.');
 let inspected;
 try{inspected=await inspectMigrationImage(source,game,{signal});}
 catch(e){if(e.code==='EDITOR_TSR_REFERENCE_REQUIRED')throw error('이 편집본의 정밀 검증에는 편집값 JSON이 필요합니다. 기존 BIN은 변경하지 않았습니다.');throw e}
 const font=oldReleases.get(inspected.baseTargetSha256);
 if(!font)throw error('F 완결편 v0.3 a/b/c 편집본만 선택할 수 있습니다.');
 const stable=await cleanStable(stock,font,signal);
 const clean=await inspectMigrationImage(stable,game,{signal});
 const preset=parsePreset(serializePreset(fromPair(clean,inspected)),{gameId:game});
 if(!await proveStableNumericScope(stable,source,preset,{signal})){
  let proved=false;
  if(font==='a')try{proved=await verifyStableAReplay(stable,preset,inspected.targetHash,{signal});}
  catch(e){
   abort(signal);
   // A replay that cannot be read is not evidence of an unsupported edit.
   if(isReadFailure(e))throw error('편집 BIN을 다시 만들어 확인하는 중 파일을 읽지 못했습니다. 원본 BIN은 그대로입니다. 파일을 다시 골라 시도해 주세요.','NIGHTLY_MIGRATION_READ_FAILED');
  }
  if(!proved)throw error('지원 범위 밖의 변경을 잃지 않도록 이관을 중단했습니다. 원본 BIN은 그대로입니다.');
 }
 return preset;
}

// Replaying a custom BIN used to read and hash the same clean disc twice.
// Keep only the verified layout of this exact immutable Blob in this worker.
// No receipt, filename, or caller-supplied digest can populate this map.
const replayBases=new WeakMap();
export async function inspectNightlyReplayBase(blob,{signal,expectSha256=null}={}){
 // A stand-in made by proveNightlyBase() is no published file: its proof is
 // the one above, never a hash of the whole image.
 const proven=replayBases.get(blob);
 if(proven?.proven)return proven;
 const profile=blob?.size===SOLO.target.size?await inspectSoloBase(blob,{signal})
  :await inspectLinkedNightlyBase(blob,{signal,expectSha256});
 abort(signal);
 replayBases.set(blob,{sha256:profile.sha256,solo:profile.solo,files:{tsr:{...profile.files.tsr}}});
 return profile;
}

// `kept` names values that already stand in the opened image: they may stay even
// where the current rules would not accept them as a new entry. `unhashed`: the
// caller offers the image and proves nothing with its SHA-256.
export async function writeNightlyPreset(verifiedBase,preset,{signal,kept,unhashed=false}={}){
 if(MIGRATION_INDEX.sha256!==indexBasis)throw error('이 Nightly 대응표에는 검증된 기반 정보가 없습니다.');
 abort(signal);
 let prepared=replayBases.get(verifiedBase);
 try{prepared??=await inspectNightlyReplayBase(verifiedBase,{signal});}
 catch(e){abort(signal);if(isReadFailure(e)||e?.name==='AbortError')throw e;throw error(e.message);}
 if(preset.releaseId!==NIGHTLY.id&&(!/^[a-c]$/.test(preset.releaseId?.replace(releaseStem,'')??'')||!preset.releaseId.startsWith(releaseStem)))throw error('F 완결편 v0.3 a/b/c에서 만든 편집값만 지원합니다.');
 requireMigrationIdentities(preset,NIGHTLY.id);
 const changes=collectSupportedChanges(preset);
 if(!changes.length)throw error('옮길 편집값이 없습니다. 편집 포함 저장 대신 일반 Nightly 저장을 선택하세요.');
 const {files}=prepared;
 const packed=await readCdUserExtent(verifiedBase,files.tsr.extentLba,files.tsr.byteLength,{signal});
 const raw=decompressTsr(packed);
 let applied=0, already=0;
 const copy=raw.slice(),root=splitRootSegments(raw),view=new DataView(copy.buffer),touched=new Set(),rangeEdits=new Set();
 const tables=nightlyTables(prepared,raw);
 for(const item of changes){
  abort(signal);
  const {kind,field,id,from,to,identity,spec:[seg,min,off,type]}=item;
  const row=get(get(tables,kind)??{},id);
  const baseline=row?get(row[2],field):null;
  if(!identity||!row||row[0]!==identity||(baseline!==from&&baseline!==to))throw error(kind+' #'+id+' '+field+': 원래 값을 확인할 수 없습니다.');
  const start=root[seg].start, ptrSize=view.getUint32(start), cell=start+id*4;
  if(!Number.isSafeInteger(id)||id<=0||id*4+4>ptrSize)throw error('대상 레코드 범위가 다릅니다.');
  const rec=cell+view.getInt32(cell),at=rec+off;
  if(rec!==row[1]||rec<start+ptrSize||rec+min>start+root[seg].bytes.length||touched.has(at))throw error('대상 레코드 경계가 다릅니다.');
  touched.add(at);
  const current=readNightlyScalar(view,at,type);
  if(current!==baseline)throw error('대상 레코드의 실제 값이 다릅니다.');
  if(!isNightlyFieldEditAllowed(kind,field,to,current)&&!(isFieldValueInBounds(kind,field,to)&&kept?.(kind,id,field,to)===true))throw error(kind+' #'+id+' '+field+': 현재 디스크에서 허용할 수 없는 값입니다.');
  if(field==='minRange'||field==='maxRange')rangeEdits.add(rec);
  if(current===to)already++;else applied++;
  writeNightlyScalar(view,at,type,to);
 }
 for(const rec of rangeEdits)if(view.getUint8(rec+9)>view.getUint8(rec+10))throw error('최소 사거리가 최대 사거리보다 큽니다.');
 const end=tsrStreamEnd(packed);let cap=end;
 while(cap<packed.length&&packed[cap]===0)cap++;
 const replay=await repackTsr(packed,copy,{signal});
 let bytes=replay?.bytes;
 if(!bytes||bytes.length>cap)bytes=await compressTsr(copy,{signal,completeNearMatches:true});
 if(bytes.length>cap||!equal(decompressTsr(bytes),copy))throw error('게임 데이터의 원래 저장 공간 안에서 검증하지 못했습니다.');
 const payload=packed.slice();payload.fill(0,0,Math.max(end,bytes.length));payload.set(bytes);
 const result=await rewriteCdUserExtent(verifiedBase,files.tsr,payload,{signal});
 const stored=decompressTsr(await readCdUserExtent(result.outputBlob,files.tsr.extentLba,files.tsr.byteLength,{signal}));
 if(!equal(stored,copy))throw error('다시 읽은 게임 데이터가 다릅니다.');
 return {outputBlob:result.outputBlob,targetSha256:unhashed?await writtenImageId(result.outputBlob,{signal}):await hashNightlyBlob(result.outputBlob,signal,{withCrc:true}),changeCount:applied,alreadyCount:already,bytesChanged:result.changedSectors.length*2352};
}
