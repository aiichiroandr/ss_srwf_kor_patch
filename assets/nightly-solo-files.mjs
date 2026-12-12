import {SOLO_SRW4_HASH} from './nightly-srw4-profile.mjs?v=20261113-alicecopies1&srw4=20261207-1&markers=20261211-5&srw4grant=20261209-2';
import {soloTargetStem} from './nightly-solo-cue.mjs?v=20261113-alicecopies1&solo=20261206-1&solohud=4&srw4=20261207-1&srw4grant=20261209-2&markers=20261211-5';
import {SOLO} from './nightly-solo-build.mjs?v=20261113-alicecopies1&solo=20261206-1&solohud=4';
import {hashNightlyBlob} from './nightly-migration.mjs?v=20261113-alicecopies1&solo=20261206-1&mobile28=1&solohud=4&markers=20261211-5&srw4=20261207-1&srw4grant=20261209-2';
export async function chooseSoloFiles(files,{signal}={}){
 const text='편집한 단독 BIN 하나와 같은 차수의 미편집 단독 BIN을 함께 골라 주세요.';
 if(files.length>3)throw Error(text);
 if(files.length===1)return {file:files[0],tracks:null};
 const hashed=await Promise.all(files.map(async file=>({file,sha:await hashNightlyBlob(file,signal)})));
 const bases=[...new Map(hashed.filter(x=>soloTargetStem(x.sha)).map(x=>[x.sha,x])).values()];
 const custom=hashed.filter(x=>!soloTargetStem(x.sha));
 const first=bases.find(x=>x.sha===SOLO_SRW4_HASH)??bases.find(x=>x.sha===SOLO.target.sha256)??bases[0];
 if(!first||custom.length>1)throw Error(text);
 if(!custom.length)return {file:first.file,tracks:null};
 return {file:custom[0].file,tracks:null,nightlyBaseBlob:first.file,
  ...(bases.length===2?{nightlyAlternateBaseBlob:bases.find(base=>base!==first).file}:{})};
}
