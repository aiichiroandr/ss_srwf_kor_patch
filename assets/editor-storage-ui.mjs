// Small, on-demand report on the existing save screen. No per-keystroke
// compression and no new dialog interrupting the editor or preview player.
export function createEditorStorageUI({root,status,list,note,details=null,summary=null,added=()=>'추가한 항목'}){
 let checkedRevision=-1;
 const document=root.ownerDocument;
 function setDetails(visible,open,label){
  if(!details)return;
  details.hidden=!visible;
  details.open=open;
  if(summary&&label!=null)summary.textContent=label;
 }
 function clear(message){checkedRevision=-1;list.replaceChildren();note.textContent='';status.textContent=message;root.dataset.state='pending';setDetails(false,false,'세부 용량 보기');}
 function show(report,revision){
  if(report?.schema!=='srwf.editor-storage-budget.v1'||!Array.isArray(report.rows))throw Error('저장 공간 결과가 올바르지 않습니다.');
  let minRem=Infinity,hasFlex=false;
  const rows=report.rows.map(row=>{
   if(typeof row.label!=='string'||!Number.isSafeInteger(row.usedBytes)||row.usedBytes<0||!Number.isSafeInteger(row.limitBytes)||row.limitBytes<0||row.remainingBytes!==row.limitBytes-row.usedBytes)throw Error('저장 공간 수치가 올바르지 않습니다.');
   if(!row.fixed){hasFlex=true;if(row.remainingBytes<minRem)minRem=row.remainingBytes;}
   const item=document.createElement('div'),head=document.createElement('div'),label=document.createElement('strong'),value=document.createElement('span');
   item.className='editor-budget-row';head.className='editor-budget-row-head';
   label.textContent=row.label;
   const fullText=row.fixed?`${row.usedBytes.toLocaleString()} B · 고정`:`${row.usedBytes.toLocaleString()} / ${row.limitBytes.toLocaleString()} B · ${row.remainingBytes<0?'초과':'남음'} ${Math.abs(row.remainingBytes).toLocaleString()} B`;
   value.textContent=row.fixed?`고정 ${row.usedBytes.toLocaleString()} B`:`${row.remainingBytes<0?'초과':'남음'} ${Math.abs(row.remainingBytes).toLocaleString()} B`;
   item.title=fullText;
   head.append(label,value);item.append(head);
   if(!row.fixed){const meter=document.createElement('progress');meter.max=Math.max(1,row.limitBytes);meter.value=Math.min(row.usedBytes,meter.max);meter.setAttribute('aria-label',row.label);item.append(meter);}
   item.dataset.state=row.remainingBytes<0?'error':'ok';return item;
  });
  list.replaceChildren(...rows);checkedRevision=revision;root.dataset.state=report.canExport?'ok':'error';
  status.textContent=report.canExport?'확인 완료 · 한도 내':`공간 초과 · 넣은 것: ${added()}. 일부를 줄이거나 되돌려 주세요.`;
  const minText=hasFlex?(minRem<0?`초과 ${Math.abs(minRem).toLocaleString()} B`:`최소 여유 ${minRem.toLocaleString()} B`):'고정';
  setDetails(true,!report.canExport,`세부 용량 (${report.rows.length}항목 · ${minText})`);
  const m=report.metadata;note.textContent=m?`무기명 ${m.nameBytes.toLocaleString()} B · 글자 ${m.glyphCount}개(${m.glyphBytes.toLocaleString()} B)${m.cloneCount?` · 독립 무기 ${m.cloneCount}개(${m.cloneBytes.toLocaleString()} B)`:''}`:'';
 }
 return Object.freeze({show,reset:warning=>{clear('롬 용량 한도 확인 전입니다.');if(warning){root.dataset.state='warning';note.textContent=warning;setDetails(true,true,'주의 안내');}},cancelled:()=>clear('공간 확인을 중단했습니다. 다시 확인할 수 있습니다.'),pending:()=>{checkedRevision=-1;root.dataset.state='pending';status.textContent='압축·공간 계산 중…';setDetails(false,false,'세부 용량 보기');},
  invalidate:()=>{if(checkedRevision>=0){checkedRevision=-1;root.dataset.state='stale';status.textContent='편집값이 바뀌었습니다 · 다시 확인해 주세요';}},
  failed:()=>{checkedRevision=-1;root.dataset.state='error';status.textContent='공간 확인 실패 · 오류 안내 확인';setDetails(false,false,'세부 용량 보기');}});
}
