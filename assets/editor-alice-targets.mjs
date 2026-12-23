// Only authored construction records can opt into ALICE; no caller-supplied unit IDs.
const presets=new Set(['s-gundam','s-g-cruiser','ex-s-gundam','g-cruiser']),CRUISER=Object.freeze({'s-gundam':'s-g-cruiser','ex-s-gundam':'g-cruiser'});
const presetOf=entry=>entry.preset??entry.construction?.preset;
export const ALICE_SEATS=4;
export const isAliceUnit=entry=>presets.has(presetOf(entry));
// Her crew code names four forms. Who has her on the opened disc (`seated`)
// keeps her; then a Gundam that changes into its cruiser goes first, one of each
// kind before a second one, the lower number first. A Gundam and its cruiser are
// one unit: she rides both or neither. Everyone else goes without her.
export function aliceSeats(entries,seated=[]){
 const forms=new Map(entries.filter(isAliceUnit).map(entry=>[entry.recordIndex,presetOf(entry)])),paired=id=>Object.hasOwn(CRUISER,forms.get(id)??'')&&forms.get(id+1)===CRUISER[forms.get(id)],kinds=new Set();
 const families=[...forms.keys()].sort((a,b)=>a-b).filter(id=>!paired(id-1)).map(id=>{
  const pair=paired(id),first=pair&&!kinds.has(forms.get(id));if(first)kinds.add(forms.get(id));
  const members=pair?[id,id+1]:[id];
  return {members,rank:members.some(member=>seated.includes(member))?0:first?1:pair?2:3};
 }).sort((a,b)=>a.rank-b.rank||a.members[0]-b.members[0]);
 const riding=[];for(const {members} of families)if(riding.length+members.length<=ALICE_SEATS)riding.push(...members);
 return riding.sort((a,b)=>a-b);
}
export function aliceUnitTargets(entries,seated){
 const ids=aliceSeats(entries,seated);
 if(!ids.length){const e=Error('ALICE가 탈 S건담이나 Ex-S건담이 없습니다. 기체를 추가하거나 ALICE 동승을 꺼 주세요.');e.code='EDITOR_ALICE_INVALID';throw e;}return ids;
}
