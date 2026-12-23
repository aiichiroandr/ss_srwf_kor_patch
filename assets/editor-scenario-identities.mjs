import {Sha256} from './sha256.mjs?v=20261113-alicecopies1&h=0962fecf';
import {v04BodyDigests} from './nightly-scenario-labels.mjs?v=20261113-alicecopies1&h=8e0ce8ff';

// A newer mutable mask changes the body identity without moving a command.
// Aliases come only from the inspector's authenticated, hash-pinned base profile;
// a preset's claimed release, name or coordinates never grant a remapping.
// v0.4 rewrote other bytes of these event bodies. Every command of theirs keeps
// its offset, slots and values, so a v0.3 preset still names the same rows.
export const NIGHTLY_BODIES_SHARED_WITH_V03=Object.freeze([20,21,22,33,40,45]);
export function scenarioIdentityAliases(profile,kind,row,older=null){
  if(!['deployment','event','objective'].includes(kind))return Object.freeze([]);
  const index=row?.physicalIndex;
  if(!Number.isInteger(index)||index<0||!Array.isArray(row?.scenarioSlots)||typeof row?.recordIndex!=='string')return Object.freeze([]);
  const current=profile?.scenarioScopes?.scenario?.bodies?.[index];
  const prior=profile?.scenarioLabelScopes?.scenario?.bodies?.[index];
  const hashes=[];
  if(current&&prior&&current.decodedLength===prior.decodedLength)hashes.push(prior.immutableDecodedSha256);
  // A preset saved on a v0.4 disc names this body by the fingerprint it has there.
  if(current)hashes.push(...v04BodyDigests(index,current.immutableDecodedSha256));
  // Retain the older deployment-only compatibility layer as well.
  if(kind==='deployment')hashes.push(profile?.legacyDeploymentBodies?.[index]);
  // `older` is v0.3's own authenticated profile, given only for a v0.4 disc.
  const old=older?.scenarioScopes?.scenario?.bodies?.[index],now=prior??current;
  if(old&&now&&(old.immutableDecodedSha256===now.immutableDecodedSha256||NIGHTLY_BODIES_SHARED_WITH_V03.includes(index))){
    hashes.push(old.immutableDecodedSha256);
    const before=older.scenarioLabelScopes?.scenario?.bodies?.[index];
    if(before&&before.decodedLength===old.decodedLength)hashes.push(before.immutableDecodedSha256);
    if(kind==='deployment')hashes.push(older.legacyDeploymentBodies?.[index]);
  }
  return Object.freeze([...new Set(hashes.filter(value=>typeof value==='string'&&/^[a-f0-9]{64}$/.test(value)))].map(hash=>
    `${kind}:1:${new Sha256().update(new TextEncoder().encode(JSON.stringify([hash,row.scenarioSlots,row.recordIndex]))).hex()}`));
}
