const $=id=>document.getElementById(id);
const base=$('base'), source=$('migration-file'), stock=$('migration-stock'), row=$('migration-stock-row'), run=$('migration-run'),
 status=$('migration-status'), output=$('migration-output'), bin=$('migration-bin'), cue=$('migration-cue');
let worker=null, busy=false, urls=[];
const needStock=()=>source.files[0]&&!/\.json$/i.test(source.files[0].name);
function controls(){
 row.hidden=!needStock();
 stock.disabled=!needStock()||busy;
 run.disabled=busy||!base.files.length||!source.files.length||(needStock()&&!stock.files.length);
}
function clear(){
 for(const u of urls)URL.revokeObjectURL(u);
 urls=[];output.hidden=true;
 for(const link of [bin,cue])link.removeAttribute('href');
}
function finish(){
 worker?.terminate();worker=null;busy=false;controls();
}
for(const input of [base,source,stock])input.addEventListener('change',()=>{
 if(busy)finish(); clear();status.textContent='';controls();
});
run.addEventListener('click',()=>{
 if(run.disabled)return;
 clear();
 try{worker=new Worker(new URL('./nightly-migration-worker.mjs?v=20261113-alicecopies1&nightlyedit=20261130-public1',import.meta.url),{type:'module'});}
 catch{status.textContent='브라우저에서 이관을 시작하지 못했습니다.';return;}
 busy=true;controls();status.textContent='두 버전의 변경값을 검증하고 있습니다…';
 worker.onerror=()=>{finish();status.textContent='이관하지 않았습니다. 기존 파일은 그대로입니다.';};
 worker.onmessage=({data})=>{
  finish();
  if(data.type!=='done'){status.textContent='이관하지 않았습니다. '+data.message;return;}
  for(const [link,b,ext] of [[bin,data.blob,'bin'],[cue,data.cue,'cue']]){
   const url=URL.createObjectURL(b);urls.push(url);link.href=url;link.download=data.stem+'.'+ext;
  }
  output.hidden=false;status.textContent='검증 완료 · '+data.applied+'개 이관 · 이미 같은 값 '+data.already+'개';
 };
 worker.postMessage({type:'migrate',base:base.files[0],source:source.files[0],stock:needStock()?stock.files[0]:null});
});
window.addEventListener('pagehide',()=>{finish();clear();});
controls();
