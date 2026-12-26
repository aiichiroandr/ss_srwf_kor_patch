// Recreate the one editor request that can be served by the published F disc
// (or its Fourth variant). This module is loaded only inside the editor worker.
import {SOLO} from './nightly-solo-build.mjs?v=20261113-alicecopies1&h=75a3d58f';
import {carrySession} from './editor-carry.mjs?v=20261113-alicecopies1&h=dad0332c';
import {buildSessionRequest} from './editor-session-rows.mjs?v=20261113-alicecopies1&h=c1464503';
import {planSrw4UnusedImport} from './editor-srw4-unused.mjs?v=20261113-alicecopies1&h=4b2fa68c';
import {nightlySrw4IconId} from './editor-srw4-nightly-map.mjs?v=20261113-alicecopies1&h=635f74e8';
import {connectDefaultAlice} from './editor-alice-construction.mjs?v=20261113-alicecopies1&h=83a8ab6d';
import {exSBeamCloneIds} from './editor-exs-beam-ui.mjs?v=20261113-alicecopies1&h=bf899f39';

export function linkedDefaultRequest(view,fourth){
 if(!view?.nightlyFull || view.srw4Installed || view.linkedDisc || view.gameId!=='srwf-final'
    || view.targetHash!==SOLO.target.sha256 || view.baseTargetSha256!==view.targetHash
    || view.acceptedReleaseMatch!==true)return null;
 const s=carrySession(view);
 if(fourth){
  const plan=planSrw4UnusedImport(s.units,s.weapons,s.gameId,{iconId:nightlySrw4IconId});
  if(plan.added.length!==7 || !(view.exsBeamPose?.supported || view.exsBeamPose?.available)
     || !exSBeamCloneIds(plan.units,plan.weapons).length)return null;
  s.units=plan.units;s.weapons=plan.weapons;
  Object.assign(s.exsBeamPoses[0],{enabled:1,editable:true});
  const root=s.units.find(u=>u.constructionGroup==='ex-s-cruiser' && u.constructionGroupRoot===u.recordIndex);
  if(!connectDefaultAlice(s.aiPilots[0],root?.recordIndex))return null;
 }
 const switches=Object.fromEntries(['dictionaryPortraits','titleLogo']
   .filter(k=>view[k]?.available===true).map(k=>[k,{enabled:view[k].enabled===true}]));
 return buildSessionRequest({...s,switches,collections:view.collections,debugRows:s.debugEntries,
   criticalRows:view.criticalFix?.available?s.criticalFixes:[],beamRows:s.exsBeamPoses,aliceRows:s.aiPilots});
}
