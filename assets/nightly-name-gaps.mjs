// Weapon names in the unused filler between the text tables of the standalone
// v0.4 TSR.
//
// SRWNAM01/02 keep the new text and a restore record behind the tables. v0.4
// has no room there. Its text tables still hold runs of 0xFF that nothing
// reads, so a new name can go into one of those runs instead. No restore record
// is needed: the shipped pointer of every name cell is pinned, a changed name is
// a cell that differs from its pin, and undoing it means writing the pin and
// the 0xFF bytes back. The immutable hash of the restored tables is checked
// afterwards exactly as before.
import {encodeEditorText,decodeEditorText} from './editor-text-codec.mjs?v=20261113-alicecopies1&h=24be7377';
import {base64ToBytes,bytesEqual,dataView as view} from './editor-bytes.mjs?v=20261113-alicecopies1&h=5af34060';
import {NAME_CELL_PINS} from './nightly-name-pins.mjs?v=20261113-alicecopies1&h=ecadedf2';
const gameId='srwf-final',COUNT=1344,MAX_BYTES=32,FILL=255;
// [start,length] in the decoded TSR. The end of the longest run is left to the
// editor's other records (RECORD_RUN in editor-final-inline-aux.mjs); anything
// else that wants to live between the text tables needs its own bytes too.
// scripts/build-nightly-name-pins.cjs asserts that every run is still filler.
export const NAME_GAPS=Object.freeze([[168091,71],[176597,31],[189820,148],[189982,1802],[192188,928],[198606,48]].map(Object.freeze));
export const NAME_GAP_BYTES=NAME_GAPS.reduce((sum,[,length])=>sum+length,0);
function fail(reason){throw Object.assign(Error('무기 이름 확장 데이터가 올바르지 않습니다.'),{code:'EDITOR_WEAPON_NAME_INVALID',details:{reason}});}
let pinned=null;
function pins(){
 if(!pinned){const d=view(base64ToBytes(NAME_CELL_PINS.targets));if(d.byteLength!==COUNT*2)fail('pins');pinned=Array.from({length:COUNT},(_,id)=>NAME_CELL_PINS.pool+d.getUint16(id*2));}
 return pinned;
}
const cellOf=id=>NAME_CELL_PINS.start+id*4;
const target=(d,id)=>cellOf(id)+d.getInt32(cellOf(id)),setTarget=(d,id,at)=>d.setInt32(cellOf(id),at-cellOf(id));
function stringAt(bytes,at){
 let end=at;
 while(end<bytes.length&&end-at<MAX_BYTES){const b=bytes[end++];if(b===255)return bytes.subarray(at,end);if(b>=0xeb&&b<=0xf5)end++;}
 return null;
}
const key=bytes=>String.fromCharCode(...bytes);
// `bytes` still has the shipped name cells and untouched filler. `rest` lists
// the names that found no room, for the SRWNAM record.
export function writeGapNames(bytes,entries,{glyphMap=null}={}){
 const list=[...entries].sort((a,b)=>a.recordIndex-b.recordIndex),out=bytes.slice(),d=view(out),rest=[],known=new Map(),shipped=pins();
 for(let id=0;id<COUNT;id++){
  const at=target(d,id);
  if(at!==shipped[id])fail('cell');
  const text=stringAt(bytes,at);if(!text)continue;
  const k=key(text);if(!known.has(k)||at<known.get(k))known.set(k,at);
 }
 const room=NAME_GAPS.map(([start,length])=>{
  if(bytes.subarray(start,start+length).some(b=>b!==FILL))fail('filler');
  return {at:start,left:length};
 });
 let usedBytes=0,last=-1;
 for(const entry of list){
  const id=entry.recordIndex,text=encodeEditorText(entry.text,{gameId,maxBytes:MAX_BYTES,glyphMap}),k=key(text);
  if(!Number.isInteger(id)||id<=last||id>=COUNT)fail('entry');last=id;
  // The shipped text again is no change, whichever space it was typed with.
  if(decodeEditorText(stringAt(bytes,shipped[id])??[],{gameId,glyphMap})===decodeEditorText(text,{gameId,glyphMap}))continue;
  let at=known.get(k);
  if(at===undefined){
   // The tightest run that still holds the whole string.
   const gap=room.filter(run=>run.left>=text.length).sort((a,b)=>a.left-b.left||a.at-b.at)[0];
   if(!gap){rest.push(entry);continue;}
   at=gap.at;out.set(text,at);gap.at+=text.length;gap.left-=text.length;usedBytes+=text.length;known.set(k,at);
  }
  setTarget(d,id,at);
 }
 return {decoded:out,rest,usedBytes};
}
// `bytes` no longer carries an SRWNAM record. What was written above is undone
// and written again. Bytes that do not come out the same are none of ours: they
// stay as they are and the immutable hash refuses them.
export function readGapNames(bytes,{glyphMap=null}={}){
 const untouched={decoded:bytes,entries:[],usedBytes:0},shipped=pins(),d=view(bytes),entries=[];
 if(bytes.length<cellOf(COUNT))return untouched;
 for(let id=0;id<COUNT;id++){
  const at=target(d,id);if(at===shipped[id])continue;
  const text=at>=0&&at<bytes.length?decodeEditorText(stringAt(bytes,at)??[],{gameId,glyphMap}):null;
  if(!text)return untouched;
  entries.push({recordIndex:id,text});
 }
 if(!entries.length)return untouched;
 const decoded=bytes.slice(),v=view(decoded);
 for(const {recordIndex:id} of entries)setTarget(v,id,shipped[id]);
 for(const [start,length] of NAME_GAPS)decoded.fill(FILL,start,start+length);
 const again=writeGapNames(decoded,entries,{glyphMap});
 return again.rest.length||!bytesEqual(again.decoded,bytes)?untouched:{decoded,entries,usedBytes:again.usedBytes};
}
