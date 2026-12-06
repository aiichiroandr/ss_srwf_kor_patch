import {SOLO} from './nightly-solo-build.mjs?v=20261113-alicecopies1&solo=20261206-1';
import {hashNightlyBlob} from './nightly-migration.mjs?v=20261113-alicecopies1&solo=20261206-1&mobile28=1';
export async function chooseSoloFiles(files,{signal}={}){
 const text='편집한 단독 BIN 하나와 같은 차수의 미편집 단독 BIN을 함께 골라 주세요.';
 if(files.length>2)throw Error(text);
 if(files.length===1)return {file:files[0],tracks:null};
 const hashed=await Promise.all(files.map(async file=>({file,sha:await hashNightlyBlob(file,signal)})));
 const bases=hashed.filter(x=>x.sha===SOLO.target.sha256);
 const custom=hashed.filter(x=>x.sha!==SOLO.target.sha256);
 if(bases.length===2)return {file:bases[0].file,tracks:null};
 if(bases.length!==1||custom.length!==1)throw Error(text);
 return {file:custom[0].file,tracks:null,nightlyBaseBlob:bases[0].file};
}
