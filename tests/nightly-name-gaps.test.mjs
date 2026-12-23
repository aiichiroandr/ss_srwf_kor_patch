// New weapon names on the standalone v0.4 disc: they go into filler between its
// text tables, because there is no room for a record behind them.
import assert from 'node:assert/strict';
import test from 'node:test';
import {addUnit,addWeapon,asset,core,discBlob,have,inspectBlob,openDisc,reopen,requestFor,sessionOf} from './helpers/nightly-golden.mjs';

const {NAME_GAPS,NAME_GAP_BYTES,readGapNames,writeGapNames}=await asset('nightly-name-gaps.mjs'),{NAME_CELL_PINS:PINS}=await asset('nightly-name-pins.mjs'),
 {writeWeaponNames,readWeaponNames}=await asset('editor-weapon-names.mjs'),{encodeEditorText}=await asset('editor-text-codec.mjs'),{bytesEqual}=await asset('editor-bytes.mjs');
const gameId='srwf-final',COUNT=1344,shipped=Buffer.from(PINS.targets,'base64');
const encode=text=>encodeEditorText(text,{gameId});
// The shipped pointers over text of our own: every cell reads '빔'.
function fixture(){
 const bytes=new Uint8Array(200000),view=new DataView(bytes.buffer),starts=new Set();
 view.setInt32(56,PINS.start-56);
 for(let id=0;id<COUNT;id++){const cell=PINS.start+id*4,at=PINS.pool+shipped.readUInt16BE(id*2);view.setInt32(cell,at-cell);starts.add(at);}
 for(const at of starts)bytes.set(encode('빔'),at);
 for(const [start,length] of NAME_GAPS)bytes.fill(255,start,start+length);
 return bytes;
}
test('names in the filler come back, share their text and leave no trace',()=>{
 const base=fixture(),entries=[{recordIndex:1,text:'초월빔라이플'},{recordIndex:5,text:'빔'},{recordIndex:9,text:'초월빔라이플'},{recordIndex:1343,text:'천지인'}];
 const out=writeGapNames(base,entries);
 assert.deepEqual(out.rest,[]);assert.equal(out.usedBytes,encode('초월빔라이플').length+encode('천지인').length);assert.equal(out.decoded.length,base.length);
 const back=readGapNames(out.decoded);
 assert.deepEqual(back.entries,entries.filter(entry=>entry.text!=='빔'));assert.deepEqual(back.decoded,base);
 assert.deepEqual(readGapNames(base),{decoded:base,entries:[],usedBytes:0});
});
test('names without room are handed back, and those in the filler still read',()=>{
 const base=fixture(),glyphs=[...'가나다라마바사아자차카타파하'],entries=Array.from({length:400},(_,id)=>({recordIndex:id,text:`빔${glyphs[id%14]}${glyphs[Math.floor(id/14)%14]}${glyphs[Math.floor(id/196)]}라이플빔`}));
 const out=writeGapNames(base,entries),kept=entries.filter(entry=>!out.rest.includes(entry));
 assert.ok(out.rest.length>0&&out.usedBytes<=NAME_GAP_BYTES);assert.deepEqual(readGapNames(out.decoded).entries,kept);
});
test('bytes the writer would not have written stay for the immutable hash to refuse',()=>{
 const good=writeGapNames(fixture(),[{recordIndex:1,text:'초월빔라이플'}]).decoded,[start,length]=NAME_GAPS[3],cell=PINS.start+4;
 for(const at of [start+length-1,start,cell+3,PINS.start+3]){
  const bad=good.slice();bad[at]^=1;
  const read=readGapNames(bad);assert.deepEqual(read.entries,[]);assert.equal(read.decoded,bad);
 }
 const used=fixture();used[start]=0;assert.throws(()=>writeGapNames(used,[{recordIndex:1,text:'초월빔라이플'}]),{code:'EDITOR_WEAPON_NAME_INVALID'});
});
test('a shipped name typed again with a wide space is no change',()=>{
 const base=new Uint8Array(240),view=new DataView(base.buffer);view.setInt32(56,160-56);
 for(let id=0;id<3;id++)view.setInt32(160+id*4,(id?200:176)-160-id*4);
 base.set(encode('빔'),176);base.set(encode('빔 라이플'),200);
 assert.equal(writeWeaponNames(base,[{recordIndex:1,text:'빔\u3000라이플'}],gameId),base);
 const out=writeWeaponNames(base,[{recordIndex:1,text:'빔\u3000라이플'},{recordIndex:2,text:'빔\u3000빔'}],gameId);
 assert.deepEqual(readWeaponNames(out,gameId),{decoded:base,entries:[{recordIndex:2,text:'빔 빔'}]});
});

// Different names of about nine letters, made of the words of the disc itself.
function rename(rows,count){
 const real=rows.filter(row=>row.nameEditable&&row.name.length>1&&!row.weaponClone),words=[...new Set(real.flatMap(row=>row.name.split(/\s+/)))].filter(word=>word.length>1),out=[];
 const step=Math.floor(real.length/count);assert.ok(step>0);
 for(let i=0;i<count;i++)out.push([real[i*step].recordIndex,`${words[i*7%words.length]} ${words[(i*31+3)%words.length]}`.slice(0,9).trim()]);
 return out;
}
for(const name of ['solo','solo4'])test(`${name}: 190 new names reopen alone, save the same bytes again and can be undone`,{skip:!have(name)},async()=>{
 const first=await openDisc(name),s=sessionOf(first.view),changed=rename(s.weapons,190),row=(session,id)=>session.weapons.find(item=>item.recordIndex===id);
 for(const [id,text] of changed)row(s,id).name=text;
 const out=await core.exportEditedImage(first.session,requestFor(s),{}),again=await reopen(out),t=sessionOf(again.view);
 for(const [id,text] of changed)assert.equal(row(t,id).name,text);
 assert.equal(again.session.storedDecoded.length,first.session.storedDecoded.length);assert.equal(again.session.statTables.synced,true);
 assert.equal((await core.exportEditedImage(again.session,requestFor(t),{})).sha256,out.sha256);
 const budget=await core.preflightEditedImage(first.session,requestFor(s),{}),names=budget.rows.find(item=>item.id==='weapon-names');
 assert.ok(names.usedBytes>0&&names.limitBytes===NAME_GAP_BYTES&&names.remainingBytes>=0);
 for(const [id] of changed)row(t,id).name=row(sessionOf(first.view),id).name;
 const undone=await core.exportEditedImage(again.session,requestFor(t),{});
 assert.ok(bytesEqual((await reopen(undone)).session.storedDecoded,first.session.storedDecoded));
 // One stray byte in the filler and the disc is nobody's.
 const {tsr}=await core.locateIsoFiles(out.outputBlob),bytes=again.session.storedDecoded.slice();bytes[NAME_GAPS[0][0]+NAME_GAPS[0][1]-1]^=1;
 const packed=await core.compressTsr(bytes,{completeNearMatches:true,maxMatchCandidates:1024}),file=new Uint8Array(tsr.byteLength);assert.ok(packed.length<=file.length);file.set(packed);
 await assert.rejects(inspectBlob((await core.rewriteCdUserExtent(out.outputBlob,tsr,file)).outputBlob),{code:'EDITOR_CUSTOM_PROVENANCE'});
});
test('the filler is still filler on the disc and the pins are its own pointers',{skip:!have('solo')},async()=>{
 const blob=await discBlob('solo'),{tsr}=await core.locateIsoFiles(blob),bytes=core.decompressTsr(await core.readCdUserExtent(blob,tsr.extentLba,tsr.byteLength,{})),view=new DataView(bytes.buffer,bytes.byteOffset);
 for(const [start,length] of NAME_GAPS)assert.ok(bytes.subarray(start,start+length).every(byte=>byte===255));
 for(let id=0;id<COUNT;id++){const cell=PINS.start+id*4;assert.equal(cell+view.getInt32(cell)-PINS.pool,shipped.readUInt16BE(id*2));}
});
test('names that had to go into the record make room again once the filler has some',{skip:!have('solo'),timeout:600000},async()=>{
 const first=await openDisc('solo'),shipped=new Map(first.view.weapons.map(row=>[row.recordIndex,row.name])),s=sessionOf(first.view),letters=[...'가나다라마바사아자차'];
 // More names than the filler holds: the last ones are recorded behind the tables.
 const rows=s.weapons.filter(row=>row.nameEditable&&!row.weaponClone&&!row.cloneEligible&&row.name?.length>1);
 for(let i=0;i<180;i++)rows[i*2].name=[letters[i%10],letters[Math.floor(i/10)%10],letters[Math.floor(i/100)],'가나다라마바'].join('');
 const full=await reopen(await core.exportEditedImage(first.session,requestFor(s),{})),held=new Set(full.session.recordedNames.map(entry=>entry.recordIndex));assert.ok(held.size>0);
 const back=sessionOf(full.view),kept=new Map();
 for(const row of back.weapons)if(held.has(row.recordIndex))kept.set(row.recordIndex,row.name);else if(!row.weaponClone)row.name=shipped.get(row.recordIndex)??row.name;
 const freed=await reopen(await core.exportEditedImage(full.session,requestFor(back),{}));assert.deepEqual(new Map(freed.session.recordedNames.map(({recordIndex,text})=>[recordIndex,text])),kept);
 // What needs that room now gets it, and every name is still there.
 const more=sessionOf(freed.view);for(const preset of ['s-gundam','ex-s-gundam','sirbine'])addUnit(more,preset);more.aiPilots[0].enabled=1;const clone=addWeapon(more,467,'새 무기');
 const {session,view:shown}=await reopen(await core.exportEditedImage(freed.session,requestFor(more),{}));
 for(const [id,text] of [...kept,[clone,'새 무기']])assert.equal(shown.weapons.find(row=>row.recordIndex===id).name,text);
 assert.equal(shown.alice.enabled,true);assert.ok(session.recordedNames.length<kept.size);
});
