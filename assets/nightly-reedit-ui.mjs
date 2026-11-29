import {EDITOR_FIELD_BOUNDS,screenFieldLimit} from './editor-fields.mjs?v=20261113-alicecopies1';
const $=id=>document.getElementById(id);
const labels={hp:'HP',en:'EN',armor:'장갑',speed:'운동성',limit:'한계',move:'이동력',atk:'격투',shot:'사격',attack:'공격력',postMove:'이동 후 공격(P)',hit:'명중',minRange:'최소 사거리',maxRange:'최대 사거리',energy:'소모 EN',ammo:'탄수'};
let busy=false,rows=[],edits=new Map(),worker=null,urls=[],generated=false;
const status=text=>{$('status').textContent=text;};
function clearOutput(){for(const url of urls)URL.revokeObjectURL(url);urls=[];generated=false;$('output').hidden=true;}
function controls(){
 $('open').disabled=busy||!$('base').files.length;
 $('save').disabled=busy||!worker||!edits.size;
 for(const id of ['base','custom','kind','search'])$(id).disabled=busy;
 $('clear-custom').hidden=!$('custom').files.length;
 $('clear-custom').disabled=busy;
 $('row').disabled=busy||!$('row').options.length;
 for(const el of $('fields').querySelectorAll('input'))el.disabled=busy;
 $('pending').textContent=generated?'변경 '+edits.size+'개 반영 · 아래에서 새 BIN과 CUE를 다운로드하세요.':edits.size?'변경 '+edits.size+'개 · 아직 새 파일을 만들지 않았습니다.':'변경 없음';
}
function key(row){return row.kind+':'+row.id;}
function renderFields(){
 $('fields').replaceChildren();
 const row=rows.find(r=>key(r)===$('row').value);if(!row)return;
 for(const [field,initial] of Object.entries(row.values)){
  const k=key(row)+':'+field, val=edits.get(k)?.value??initial, label=document.createElement('label'),input=document.createElement('input');
  label.textContent=labels[field]??field;
  if(typeof initial==='boolean'){input.type='checkbox';input.checked=val;}
  else{const [min,max]=screenFieldLimit(row.kind,field)??EDITOR_FIELD_BOUNDS[row.kind][field];input.type='number';input.step='1';input.min=String(field==='ammo'?1:min);input.max=String(max);input.value=val;}
  input.addEventListener('change',()=>{
   if(input.type!=='checkbox'&&(!Number.isSafeInteger(input.valueAsNumber)||!input.checkValidity())){input.value=edits.get(k)?.value??initial;status(label.textContent+'은 '+input.min+'~'+input.max+' 사이의 정수를 입력하세요.');return;}
   const value=input.type==='checkbox'?input.checked:input.valueAsNumber;
   if(value===initial)edits.delete(k);else edits.set(k,{kind:row.kind,id:row.id,field,value});
   clearOutput();controls();
  });
  label.append(input);$('fields').append(label);
 }
}
function populate(){
 const current=$('row').value, kind=$('kind').value, query=$('search').value.toLocaleLowerCase().trim();
 $('row').replaceChildren();
 for(const row of rows.filter(r=>r.kind===kind&&(!query||r.name.toLocaleLowerCase().includes(query)||String(r.id)===query))){
  $('row').add(new Option(row.name.startsWith('#')?row.name:row.name+' · #'+row.id,key(row)));
 }
 if([...$('row').options].some(o=>o.value===current))$('row').value=current;
 $('empty-search').hidden=$('row').options.length>0;
 renderFields();controls();
}
function openFile(base,custom){
 let candidate;
 try{candidate=new Worker(new URL('./nightly-reedit-worker.mjs?v=20261113-alicecopies1&reedit=20261129-3&linked=20261130-1',import.meta.url),{type:'module'});}
 catch{status('이 브라우저에서 작업을 시작하지 못했습니다.');return;}
 const reject=message=>{candidate.terminate();busy=false;status(message);controls();};
 candidate.onerror=()=>{
  if(candidate!==worker){reject('검증 중 작업이 중단됐습니다. 열려 있던 편집과 원본은 그대로입니다.');return;}
  busy=false;worker=null;status('저장 작업이 중단됐습니다. 원본은 그대로입니다. 파일을 다시 열어 주세요.');controls();
 };
 candidate.onmessage=({data})=>{
  busy=false;
  if(data.type==='ready'){
   worker?.terminate();worker=candidate;edits.clear();clearOutput();
   rows=data.rows;$('opened-file').textContent='현재 편집 중: '+(custom?.name??base.name);$('editor').hidden=false;populate();status('검증 완료 · '+rows.length+'개 레코드');
  }
  if(data.type==='error'){
   if(candidate!==worker){reject(data.message||'이 BIN을 열 수 없습니다.');return;}
   status(data.message||'파일을 검증하지 못했습니다.');
  }
  if(data.type==='done'){
   clearOutput();urls=[URL.createObjectURL(data.blob),URL.createObjectURL(data.cue)];
   for(const [i,ext] of ['bin','cue'].entries()){$(ext).href=urls[i];$(ext).download=data.name+'.'+ext;}
   generated=true;$('output').hidden=false;status('다시 읽어 검증 완료 · SHA-256 '+data.sha);
  }
  controls();
 };
 busy=true;status('Nightly BIN을 검증하고 있습니다…');controls();
 candidate.postMessage({type:'open',base,custom});
}
for(const id of ['base','custom'])$(id).addEventListener('change',controls);
$('clear-custom').addEventListener('click',()=>{$('custom').value='';$('custom').focus();controls();});
$('open').addEventListener('click',()=>{
 if(busy||!$('base').files.length)return;
 if(edits.size&&!window.confirm('새 파일을 열면 저장하지 않은 편집은 지워집니다. 계속할까요?'))return;
 openFile($('base').files[0],$('custom').files[0]??null);
});
$('save').addEventListener('click',()=>{
 if(!worker||busy||!edits.size)return;
 clearOutput();busy=true;status('새 BIN/CUE를 만들고 다시 읽어 검증합니다…');controls();
 worker.postMessage({type:'save',edits:[...edits.values()]});
});
$('search').addEventListener('input',populate);
$('kind').addEventListener('change',()=>{$('search').value='';populate();});
$('row').addEventListener('change',renderFields);
window.addEventListener('pagehide',()=>{clearOutput();worker?.terminate();});
controls();
