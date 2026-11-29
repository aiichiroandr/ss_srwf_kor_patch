import {openSave} from './save-core.mjs?v=20261113-alicecopies1&linked=20261130-1';
import {readNightlyCarryoverCatalog} from './nightly-carryover-catalog.mjs?v=20261113-alicecopies1&nightlyedit=20261130-linked2';
const final='srwf-final',limit=8*1024*1024;

// A dedicated scalar-only tool. The game catalog is assembled from the exact
// linked Nightly base, never sent in from the UI, and never grants arbitrary
// name/roster/parts/ALICE writes.
export async function openNightlySaveEditor(base,save,{signal}={}){
 if(!(save instanceof Blob)||save.size<=0||save.size>limit)throw Error('지원하는 일반 세이브 파일을 선택하세요.');
 const catalog=await readNightlyCarryoverCatalog(base,{signal});
 const original=new Uint8Array(await save.arrayBuffer());
 const names=new Map(catalog.pilots.filter(x=>x.statsValid&&x.recordKind==='regular'&&x.editable).map(x=>[x.recordIndex,x.name]));
 const model=await openSave(original);
 const slots=model.list().filter(row=>row.gameId===final&&row.editable);
 if(!slots.length)throw Error('이 파일에서 체크섬이 맞는 F 완결편 일반 저장을 찾지 못했습니다.');
 const publicSlots=slots.map(row=>({key:row.key,name:row.name,money:row.money,totalTurns:row.totalTurns,
   pilots:row.pilots.flatMap(p=>names.has(p.id)?[{slot:p.slot,id:p.id,name:names.get(p.id),level:p.level,experience:p.experience}]:[])}));
 return {slots:publicSlots,format:model.format,async save(edits){
  if(!Array.isArray(edits)||!edits.length||edits.length>1024)throw Error('편집할 세이브 항목을 확인해 주세요.');
  // Reopen from the identical untouched wrapper; failed or repeated exports do
  // not retain partial edits. openSave handles checksum and container rechecks.
  const writing=await openSave(original);
  const seen=new Set();
  for(const input of edits){
   signal?.throwIfAborted();
   const {key,field,value,slot}=input;
   const record=publicSlots.find(r=>r.key===key);
   const common=['money','totalTurns'].includes(field),pilot=['level','experience'].includes(field);
   const scope=JSON.stringify([key,field,slot??null]);
   if(!record||seen.has(scope)||(!common&&!pilot)||(common&&slot!=null)||(pilot&&!record.pilots.some(p=>p.slot===slot)))
    throw Error('선택한 저장 슬롯의 확인된 수치만 수정할 수 있습니다.');
   seen.add(scope);writing.edit(key,field,value,pilot?slot:null);
  }
  if(!writing.diff().length)throw Error('바뀐 값이 없습니다.');
  return {bytes:await writing.exportFile(),count:writing.diff().length};
 }};
}
