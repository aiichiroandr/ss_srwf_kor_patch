// The user's own v0.4 discs, opened with the shipped module instances.
// SRWF_GOLDEN_NIGHTLY_DIR holds solo.bin, solo4.bin, linked.bin and linked4.bin
// (solo4.bin: the standalone disc with the seven Fourth units saved into it);
// SRWF_GOLDEN_IMAGE_DIR holds final-v0.3-c.bin.
import {existsSync,openAsBlob,readFileSync} from 'node:fs';
import {join} from 'node:path';
import {assetUrl} from './asset-url.mjs';

// Some modules load their own data files; the site serves them over HTTP.
const nativeFetch=globalThis.fetch;
globalThis.fetch=async(url,options)=>{const file=new URL(url);if(file.protocol!=='file:')return nativeFetch(url,options);file.search='';return new Response(readFileSync(file));};
export const asset=name=>import(assetUrl(name));
export const core=await asset('editor-core.mjs'),trust=await asset('nightly-editor-trust.mjs');
const {carrySession}=await asset('editor-carry.mjs'),{buildSessionRequest}=await asset('editor-session-rows.mjs'),
 {hashNightlyBlob}=await asset('nightly-linked-trust.mjs'),{nightlySrw4IconId}=await asset('editor-srw4-nightly-map.mjs'),
 {planConceptUnitConstruction}=await asset('editor-unit-construction.mjs'),{createWeaponCloneRow}=await asset('editor-weapon-clone.mjs'),
 {planGlyphAdditions}=await asset('editor-glyphs.mjs'),{FINAL_NAME_MAP}=await asset('editor-name-map.mjs');

const DIR=process.env.SRWF_GOLDEN_NIGHTLY_DIR,V03=process.env.SRWF_GOLDEN_IMAGE_DIR&&join(process.env.SRWF_GOLDEN_IMAGE_DIR,'final-v0.3-c.bin');
export const DISCS=Object.freeze(['solo','solo4','linked','linked4']);
export const have=(...names)=>names.every(name=>name==='v03'?Boolean(V03)&&existsSync(V03):Boolean(DIR)&&existsSync(join(DIR,`${name}.bin`)));
export const discBlob=name=>openAsBlob(name==='v03'?V03:join(DIR,`${name}.bin`));
export const inspectBlob=async(blob,sha256)=>trust.inspectNightlyEditorImage(blob,{sha256:sha256??await hashNightlyBlob(blob)});
export async function openDisc(name){
 const blob=await discBlob(name);
 return name==='v03'?core.inspectPatchedImage(blob,{gameId:'srwf-final',imageKind:'local',targetSize:blob.size,targetSha256:await hashNightlyBlob(blob)},{}):inspectBlob(blob);
}
export const reopen=out=>inspectBlob(out.outputBlob,out.sha256);
// The page's row model of an opened disc, and the save request it builds.
export const sessionOf=view=>carrySession(view,view.linkedDisc?{}:{nativeIconId:nightlySrw4IconId});
export const requestFor=(s,extra={})=>({...buildSessionRequest({sessionToken:s.sessionToken,scenario:s.scenario,units:s.units,pilots:s.pilots,weapons:s.weapons,
 upgradeCosts:s.upgradeCosts,terrains:s.terrains,rewards:s.rewards,collections:s.collections,debugRows:s.debugEntries,beamRows:s.exsBeamPoses,aliceRows:s.aiPilots}),...extra});
export function replaceRow(target,next){for(const key of Object.keys(target))if(!(key in next))delete target[key];Object.assign(target,next);}
export const find=(rows,id)=>rows.find(row=>row.recordIndex===id);
// The next free unit or weapon number takes one of the units, or a copy of a weapon.
export function addUnit(s,preset){
 const place=s.units.find(row=>row.restorationEligible&&!row.construction&&row.recordKind==='unused-filler'),plan=planConceptUnitConstruction(place,s.units,s.weapons,preset,'srwf-final');
 for(const {target,row} of plan.weaponUpdates)replaceRow(target,row);
 replaceRow(place,plan.unit);return place.recordIndex;
}
export function addWeapon(s,source,name){
 const place=s.weapons.find(row=>row.cloneEligible&&!row.weaponClone);
 replaceRow(place,{...createWeaponCloneRow(place,find(s.weapons,source),'srwf-final'),name});return place.recordIndex;
}
export const newLetters=(view,letters)=>planGlyphAdditions(view.glyphSource,letters,{gameId:'srwf-final',baseSha256:view.baseTargetSha256,glyphMap:FINAL_NAME_MAP,existingEntries:view.glyphEntries}).entries;

// Extra linked extent. The public update patches and this test suite contain
// no movie bytes. Optional local tests use an original Track 1 as on the site.
const donorName='Super Robot Taisen F (Japan) (Rev B) (21M)';
const donorPath=process.env.SRWF_GOLDEN_STOCK_DIR&&join(process.env.SRWF_GOLDEN_STOCK_DIR,donorName,donorName+' (Track 1).bin');
export const haveEnding=Boolean(donorPath)&&existsSync(donorPath);
export const fEndingTrack=()=>openAsBlob(donorPath);
export const endingBlob=async()=>{
 const {collectFEnding}=await asset('nightly-credits.mjs');
 return collectFEnding().finish(await fEndingTrack());
};
