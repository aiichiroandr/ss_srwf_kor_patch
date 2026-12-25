// The portrait of the two protagonist slots in the v0.4 person dictionary.
// The detail header describes pilot 303 (and 302) by the choice in the game
// state but draws the portrait number of the pilot record in RAM, which is 0,
// another character, when the first of the eight is the player's protagonist.
// The chooser at 0x2029FC80 passes the portrait that belongs to the described
// protagonist and then runs the older helper at 0x2029F500. Both are run here
// from the pinned bytes in a small SH-2 interpreter.
import assert from 'node:assert/strict';
import test from 'node:test';
import {execFileSync} from 'node:child_process';
import {mkdtempSync,readFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {asset} from './helpers/nightly-golden.mjs';

const {NIGHTLY_DICTIONARY:N}=await asset('nightly-dictionary.mjs'),{NIGHTLY_DICTIONARY_DATA:D}=await asset('nightly-dictionary-data.mjs');
const RAM=0x20290000,OLDER=0x2029f500,DRAW=0x06014860,CURSOR=0x060c63ea,LIST=0x060c63f0,STATE_CELL=0x060b8570,STATE=0x20200000;
const bytesOf=([at,text])=>[RAM+at,new Uint8Array(Buffer.from(text,'base64url'))];
const [ENTRY,chooser]=bytesOf(D.slotPortrait),older=bytesOf(D.persons.find(([at])=>RAM+at===OLDER));

function machine(){
 const pages=new Map(),page=a=>{const k=a>>>12;if(!pages.has(k))pages.set(k,new Uint8Array(4096));return pages.get(k);};
 const get=(a,size)=>{a>>>=0;assert.equal(a%size,0,'aligned access');let v=0;for(let i=0;i<size;i++)v=v*256+page(a+i)[a+i&4095];return v;};
 const set=(a,size,value)=>{a>>>=0;assert.equal(a%size,0,'aligned access');for(let i=size-1;i>=0;i--){page(a+i)[a+i&4095]=value&255;value=Math.floor(value/256);}};
 const load=(a,bytes)=>bytes.forEach((b,i)=>{page(a+i)[a+i&4095]=b;});
 const signed=(v,size)=>size===1?v<<24>>24:size===2?v<<16>>16:v|0;
 // Runs to `stop`; only the instructions of the two helpers exist.
 function run(pc,regs,stop){
  const R=new Uint32Array(16),written=new Set();let T=0,steps=0;
  for(const [k,v] of Object.entries(regs))R[k]=v;
  const put=(n,v)=>{R[n]=v;written.add(n);};
  while(pc!==stop){
   assert.ok(++steps<500,'the helper ends');assert.ok(pc>=RAM+D.tailStart&&pc<RAM+D.sectionBytes,'stays in our part of the buffer');
   const op=get(pc,2),n=op>>8&15,m=op>>4&15,d=op&255,low=op&15;let next=pc+2;
   const unknown=()=>assert.fail(`instruction ${op.toString(16)}`);
   switch(op>>12){
    case 0:if(op===0x0009)break;if(low===0xd){put(n,signed(get(R[0]+R[m],2),2));break;}unknown();break;
    case 2:if(low<=2)set(R[n],1<<low,R[m]);else if(low===8)T=(R[n]&R[m])===0?1:0;else if(low===9)put(n,R[n]&R[m]);else if(low===0xb)put(n,R[n]|R[m]);else unknown();break;
    case 3:if(low===0)T=R[n]===R[m]?1:0;else if(low===6)T=R[n]>R[m]?1:0;else if(low===8)put(n,R[n]-R[m]);else if(low===0xc)put(n,R[n]+R[m]);else unknown();break;
    case 4:if(d===0x00)put(n,R[n]<<1);else if(d===0x01)put(n,R[n]>>>1);else if(d===0x08)put(n,R[n]<<2);else if(d===0x09)put(n,R[n]>>>2);
     else if(d===0x2b){assert.equal(get(pc+2,2),0x0009);next=R[n];}else unknown();break;
    case 6:if(low<=2)put(n,signed(get(R[m],1<<low),1<<low));else if(low===3)put(n,R[m]);else if(low===0xd)put(n,R[m]&0xffff);else unknown();break;
    case 8:if(n===1)set(R[m]+low*2,2,R[0]);else if(n===4)put(0,signed(get(R[m]+low,1),1));else if(n===5)put(0,signed(get(R[m]+low*2,2),2));
     else if(n===9||n===0xb){if(T===(n===9?1:0))next=pc+4+(d<<24>>24)*2;}else unknown();break;
    case 0xc:if(n===8)T=(R[0]&d)===0?1:0;else if(n===9)put(0,R[0]&d);else unknown();break;
    case 0xd:put(n,get((pc&~3)+4+d*4,4));break;
    case 0xe:put(n,d<<24>>24);break;
    default:unknown();
   }
   pc=next>>>0;
  }
  return {R,written};
 }
 return {get,set,load,run};
}
// One opened detail page: the list entry under the cursor and the recorded choices.
// `voiced` is the game's switch for the protagonist's voice actor line.
function page(id,{voiced=true,own=0,partner=0,other=0xff}={}){
 const m=machine();m.load(ENTRY,chooser);m.load(...older);
 m.set(CURSOR,2,5);m.set(LIST+10,2,id);m.set(STATE_CELL,4,STATE);
 m.load(STATE+8,[voiced?other|1:other&~1]);
 // The header's own decoding: bit 6 of the first byte and bits 1..2 of the second.
 const pair=choice=>[other&~0x40|(choice>>2)<<6,other&~6|(choice&3)<<1];
 m.load(STATE+0x4d5,pair(own));m.load(STATE+0x4d9,pair(partner));
 return m;
}
const FACE_OF_RECORD=0x55;
const draw=m=>m.run(ENTRY,{7:FACE_OF_RECORD,4:0x11,5:0x22,6:0x33,3:0x44,15:0x060ff000},DRAW);

test('the pinned chooser is what the repository script assembles, and the switch calls it',()=>{
 const out=mkdtempSync(join(tmpdir(),'dic-slot-'));
 try{
  execFileSync('python3',[fileURLToPath(new URL('../scripts/build_dictionary_slot_portrait.py',import.meta.url)),'--out',out],{env:{...process.env,PYTHONDONTWRITEBYTECODE:'1'}});
  assert.deepEqual(chooser,new Uint8Array(readFileSync(join(out,'slot-portrait.bin'))));
 }finally{rmSync(out,{recursive:true,force:true});}
 const cell=N.cells.find(([,stock])=>stock===DRAW);
 assert.equal(cell[2]({heroes:true,slots:true}),ENTRY);assert.equal(cell[2]({heroes:true,slots:false}),OLDER);assert.equal(cell[2]({heroes:false,slots:false}),OLDER);
});
test('the protagonist and the partner get the portrait of the protagonist their page describes',()=>{
 for(const other of [0x00,0xff])for(const voiced of [true,false])for(let own=0;own<8;own++)for(let partner=0;partner<8;partner++){
  // The eight default protagonists are the pilots 304, 306 .. 318; their pages draw portrait id | 1.
  assert.equal(draw(page(303,{own,partner,other,voiced})).R[7],304+2*own|1);
  assert.equal(draw(page(302,{own,partner,other,voiced})).R[7],304+2*partner|1);
 }
});
test('on every other page the portrait is the one the game or the older helper picks',()=>{
 for(const id of [0,1,301,320,399,511])assert.equal(draw(page(id,{own:3,partner:5})).R[7],FACE_OF_RECORD);
 for(let id=304;id<320;id++)assert.equal(draw(page(id,{own:3,partner:5})).R[7],id|1);
});
test('only the scratch registers and the portrait argument are written, and no memory',()=>{
 for(const id of [12,302,303,304]){
  const m=page(id,{own:6,partner:1}),before=[CURSOR,LIST+10].map(at=>m.get(at,2)).concat(m.get(STATE_CELL,4),m.get(STATE+0x4d4,4),m.get(STATE+0x4d8,4));
  const {R,written}=draw(m);
  assert.deepEqual([...written].filter(n=>n>2&&n!==7),[]);
  assert.deepEqual([R[3],R[4],R[5],R[6],R[15]],[0x44,0x11,0x22,0x33,0x060ff000]);
  assert.deepEqual([CURSOR,LIST+10].map(at=>m.get(at,2)).concat(m.get(STATE_CELL,4),m.get(STATE+0x4d4,4),m.get(STATE+0x4d8,4)),before);
 }
});
