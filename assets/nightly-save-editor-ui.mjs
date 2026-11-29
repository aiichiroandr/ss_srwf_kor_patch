import {SAVE_SCALAR_RULES} from './save-field-rules.mjs?v=20261113-alicecopies1';
const $=id=>document.getElementById(id);
const panel=$('nightly-save-editor');
if(panel){
 const pick=$('nightly-save-file'),open=$('nightly-save-open'),slot=$('nightly-save-slot'),
  pilot=$('nightly-save-pilot'),inputs=$('nightly-save-fields'),status=$('nightly-save-status'),
  apply=$('nightly-save-apply'),download=$('nightly-save-download');
 let worker=null, model=null, busy=false, url=null, loaded=null;
 const drafts=new Map();
 const basePick=$('base');
 const clear=()=>{if(url)URL.revokeObjectURL(url);url=null;download.hidden=true;download.removeAttribute('href');};
 const controls=()=>{
  open.disabled=busy||!basePick.files.length||!pick.files.length;
  const current=loaded?.base===basePick.files[0]&&loaded?.save===pick.files[0];
  slot.disabled=pilot.disabled=busy||!model||!current;
  apply.disabled=slot.disabled||!drafts.size;
  for(const input of inputs.querySelectorAll('input'))input.disabled=slot.disabled;
 };
 function fields(pilotOnly=false){
  const record=model?.slots.find(r=>String(r.key)===slot.value);if(!record)return;
  if(!pilotOnly)pilot.replaceChildren(...record.pilots.map(p=>new Option(p.name+' · #'+p.id+' / 칸 '+(p.slot+1),String(p.slot))));
  const selected=record.pilots.find(r=>String(r.slot)===pilot.value);
  const rows=selected?['money','totalTurns','level','experience']:['money','totalTurns'];
  for(const field of rows){
   let input=inputs.querySelector('[data-field="'+field+'"]');
   if(pilotOnly&&['money','totalTurns'].includes(field))continue;
   if(!input){
    const label=document.createElement('label');label.textContent=SAVE_SCALAR_RULES[field].label;
    input=document.createElement('input');input.type='number';input.step='1';input.dataset.field=field;label.append(input);inputs.append(label);
   }
   const v=(['money','totalTurns'].includes(field)?record:selected)[field];
   const rule=SAVE_SCALAR_RULES[field], pilotField=field==='level'||field==='experience';
   const draftSlot=pilotField?selected.slot:null;
   const draftKey=JSON.stringify([record.key,field,draftSlot]);
   input.min=String(rule.min);input.max=String(Math.max(v,rule.max));
   input.value=drafts.get(draftKey)?.text??String(v);
   Object.assign(input.dataset,{initial:String(v),key:String(record.key),draftSlot:draftSlot===null?'':String(draftSlot),draftKey});
  }
  for(const input of [...inputs.querySelectorAll('input')])if(!rows.includes(input.dataset.field))input.parentElement.remove();
 }
 for(const input of [basePick,pick])input.addEventListener('change',()=>{clear();controls();});
 slot.addEventListener('change',()=>{fields();controls();});pilot.addEventListener('change',()=>{fields(true);controls();});
 inputs.addEventListener('input',({target})=>{
  const d=target.dataset;if(!d.draftKey)return;
  if(d.initial===target.value)drafts.delete(d.draftKey);
  else drafts.set(d.draftKey,{key:Number(d.key),field:d.field,slot:d.draftSlot===''?null:Number(d.draftSlot),
    text:target.value,value:target.valueAsNumber,valid:target.checkValidity()&&Number.isSafeInteger(target.valueAsNumber)});
  clear();controls();
 });
 open.addEventListener('click',()=>{
  if(open.disabled)return;
  const f=pick.files[0],base=basePick.files[0];
  if(drafts.size&&!window.confirm('새 파일을 열면 저장하지 않은 세이브 편집을 지웁니다. 계속할까요?'))return;
  let candidate;
  try{candidate=new Worker(new URL('./nightly-save-editor-worker.mjs?v=20261113-alicecopies1&nightlyedit=20261130-linked1',import.meta.url),{type:'module'});}
  catch{status.textContent='이 브라우저에서 편집 작업을 시작하지 못했습니다.';return;}
  worker?.terminate();worker=candidate;drafts.clear();loaded=null;
  const active=worker;busy=true;model=null;clear();controls();status.textContent='기준 BIN과 세이브를 검증 중입니다…';
  active.onerror=()=>{if(active!==worker)return;busy=false;status.textContent='검증을 완료하지 못했습니다. 원본 파일은 그대로입니다.';controls();};
  active.onmessage=({data})=>{
   if(active!==worker)return;
   busy=false;
   if(data.type==='ready'){model=data;loaded={base,save:f};slot.replaceChildren(...model.slots.map(r=>new Option(r.name,String(r.key))));fields();status.textContent='검증 완료 · 완결편 일반 저장 '+model.slots.length+'개';}
   else if(data.type==='done'){clear();url=URL.createObjectURL(data.blob);download.href=url;const m=f.name.match(/^(.*?)(\.[^.]+(?:\.gz)?)$/i);download.download=m?m[1]+'-nightly-edited'+m[2]:f.name+'-nightly-edited';download.hidden=false;status.textContent='새 세이브 사본 검증 완료 · '+data.count+'개 변경';}
   else status.textContent=data.message||'저장 사본을 만들지 못했습니다.';
   controls();
  };
  active.postMessage({type:'open',base,save:f});
 });
 apply.addEventListener('click',()=>{
  if(apply.disabled)return;
  const edits=[...drafts.values()];
  if(!edits.length||edits.some(x=>!x.valid)){status.textContent='변경할 수치를 확인해 주세요.';return;}
  busy=true;clear();controls();status.textContent='새 세이브 사본을 준비 중입니다…';
  worker.postMessage({type:'save',edits:edits.map(({key,field,value,slot})=>({key,field,value,slot}))});
 });
 window.addEventListener('pagehide',()=>{clear();worker?.terminate();});controls();
}
