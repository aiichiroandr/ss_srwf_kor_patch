import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {existsSync,openSync,readSync,closeSync,readFileSync} from 'node:fs';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {crc32} from 'node:zlib';
import test from 'node:test';
import {NIGHTLY} from '../assets/nightly-build.mjs';
import {parsePackage,provenance} from './helpers/vcdiff-provenance.mjs';

// Guards for the two 2026-12-20 fixes of the linked Nightly disc.
//
// 1. Battle scene ON froze on a black screen. The 8 KiB resident block (C6X
//    0xC000, bank-store entry 4) lived at LWRAM 0x202FD840, inside the stock
//    battle-animation buffers [0x202F8000,0x20300000) (attacker 0x202F8000,
//    defender 0x202FC000). A large defender record overwrote it and the next
//    call jumped into animation data. The block now runs from unused VDP1 VRAM
//    0x25C73000. Nothing resident may point into the buffers again: every
//    32-bit value in C6X (packed resident record scanned unpacked), the first
//    4 KiB of ZZFSTAT and IP that lands in the range must be on ALLOW.
// 2. After a battle with the scene OFF the side markers and map HP/EN bars
//    went out and the AT-field effect was skipped: the B6AT record hash stored
//    in both handler copies was stale, so the handler erased the 'FX41'
//    signature. The stored constant must equal the hash of the record, and
//    every CRC that covers the edited blocks must still match.
//
// Golden lanes read SRWF_GOLDEN_NIGHTLY_DIR/linked.bin and linked4.bin.
// The disc-free test follows the pinned bytes through the published package.
const root=fileURLToPath(new URL('..',import.meta.url));
const RAW=2352, C6X_LBA=258095, C6B_LBA=2835, EXT_LBA=274005, C6X_SIZE=0x1f000;
const HOME=0x25c73000, BLOCK=0xc000, SIZE=0x2000, LO=0x002f8000, HI=0x00300000;
const REC=14924, RB=14394, BASE=0x260df3cc;
const B6AT_VALUE=0x9637477c;
const LSONG_HOME=0x25c6f800;
const ALLOW=new Set([
 ['C6X.BIN',0xb1b4,0x202ffffb], // settings bank: upper bound of a list walk, nothing stored
 ['C6X.BIN',0x18c0a,0x202ff1d6], // FX4 payload bytes, not a pointer
 ['IP',0x1e48,0x202f8010],['IP',0x1e4c,0x202fc010], // stock D_ANIME loader destinations
].map(row=>row.join(':')));

const u32=(b,o)=>b.readUInt32BE(o);
function readUser(fd,lba,length){
 const out=Buffer.alloc(length), sector=Buffer.alloc(RAW);
 for(let at=0;at<length;at+=2048,lba++){
  assert.equal(readSync(fd,sector,0,RAW,lba*RAW),RAW);
  sector.copy(out,at,16,16+Math.min(2048,length-at));
 }
 return out;
}
// PBL1 record: backward LZ, the same walk as the resident loader.
function unpackResident(record){
 assert.equal(record.toString('latin1',record.length-16,record.length-12),'PBL1');
 const size=u32(record,record.length-12), bodyLength=u32(record,record.length-8), want=u32(record,record.length-4);
 const mem=Buffer.alloc(size); record.copy(mem);
 let ip=bodyLength, op=size;
 const rd=()=>mem[--ip];
 while(ip>0){
  const t=rd(); let lit=t>>4;
  if(lit===15)for(;;){const x=rd();lit+=x;if(x!==255)break;}
  for(let i=0;i<lit;i++)mem[--op]=rd();
  if(ip===0)break;
  const off=rd()|rd()<<8; let ml=(t&15)+4;
  if(ml===19)for(;;){const x=rd();ml+=x;if(x!==255)break;}
  for(let i=0;i<ml;i++){op--;mem[op]=mem[op+off];}
 }
 assert.equal(op,0);
 assert.equal(crc32(mem),want,'resident record CRC');
 return mem;
}
function* hits(data){
 for(let i=0;i+3<data.length;i+=2){
  const v=u32(data,i);
  if([0,2,4].includes(v>>>28)&&((v>>>24)&15)===0&&(v&0xffffff)>=LO&&(v&0xffffff)<HI)yield [i,v];
 }
}
function b6atValue(c6x){
 // FNV-1a over 'B6AT' + 0x2500 record bytes, before the multiply of the last byte.
 let h=0x811c9dc5;
 const data=Buffer.concat([c6x.subarray(0x19500,0x19504),c6x.subarray(0x1950c,0x1950c+0x2500)]);
 assert.equal(data.toString('latin1',0,4),'B6AT');
 for(let i=0;i<data.length-1;i++)h=Math.imul(h^data[i],16777619)>>>0;
 return (h^data[data.length-1])>>>0;
}
function fx4Signature(c6x){
 let h=0x811c9dc5;
 for(let i=44*2048;i<62*2048;i++)h=Math.imul(h^c6x[i],16777619)>>>0;
 return Math.imul(h,0x359c449b)>>>0; // inverse of the FNV prime mod 2^32
}
function check(image){
 const fd=openSync(image,'r');
 let c6x,c6b,ext,ip;
 try{c6x=readUser(fd,C6X_LBA,C6X_SIZE);c6b=readUser(fd,C6B_LBA,0xa000);ext=readUser(fd,EXT_LBA,0x1000);ip=readUser(fd,0,8192);}
 finally{closeSync(fd);}
 assert.ok(c6b.equals(c6x.subarray(0,0xa000)),'C6B is the head of C6X');
 const record=c6x.subarray(REC,REC+RB), raw=unpackResident(record);
 // Fix 1: no resident pointer into the battle-animation buffers.
 const bad=[];
 for(const [name,at,data] of [['C6X.BIN',0,c6x.subarray(0,REC)],['C6X.BIN',REC+RB,c6x.subarray(REC+RB)],['ZZFSTAT.BIN',0,ext],['IP',0,ip]])
  for(const [i,v] of hits(data))if(!ALLOW.has([name,at+i,v].join(':')))bad.push(`${name}+0x${(at+i).toString(16)}=0x${v.toString(16)}`);
 for(const [i,v] of hits(raw))bad.push(`resident 0x${(BASE+i).toString(16)}=0x${v.toString(16)}`);
 assert.deepEqual(bad,[],'pointer into [0x202F8000,0x20300000)');
 assert.deepEqual([0x112c,0x1250,0x13ac].map(o=>u32(c6x,o)),[HOME,HOME,HOME],'bank store exec slot');
 assert.deepEqual([u32(c6x,0x1634),u32(c6x,0x1638)],[24,HOME],'store entry 4');
 const block=c6x.subarray(BLOCK,BLOCK+SIZE);
 let inside=0;
 for(let i=0;i+3<SIZE;i+=4){const v=u32(block,i);if(v>=HOME&&v<=HOME+SIZE)inside++;}
 assert.equal(inside,28,'block pointers relinked to the VDP1 home');
 const entries=[];
 for(let i=0;i+3<raw.length;i+=2){const v=u32(raw,i);if(v>=HOME&&v<HOME+SIZE)entries.push(BASE+i);}
 assert.deepEqual(entries,[0x260dfc84,0x260e02cc,0x260e186c],'resident entries into the block');
 assert.equal(u32(ext,0x7f4),0x25c737e6,'ext stage-1 jump');
 // Fix 3: L-song stage-2 relocated to VDP1 VRAM 0x25C6F800 (0 pointers left in battle buffers).
 assert.deepEqual([0xe804,0xe808,0xe80c,0xe810,0xe818,0xec54].map(o=>u32(c6x,o)),
  [0x25c6f81c,0x25c6fa84,0x25c6f9dc,0x25c6fa5c,0x25c6fef4,0x25c6fc70],'L-song stage-2 VDP1 pointers');
 assert.deepEqual([0xab8,0xabc,0xb40,0xc20].map(o=>u32(ext,o)),
  [LSONG_HOME+0x7fc,0,LSONG_HOME,LSONG_HOME],'L-song stage-1 VDP1 literals');
 assert.equal(ext.subarray(0xa86,0xa92).toString('hex'),'000900090009000900090009','L-song stage-1 uncached nop');
 // Fix 4: Battle-OFF Clone (afterimage) V7 sound skips popup-cycle/faction-marker regions and pins exact PCM FNV.
 assert.equal(c6x.readUInt16BE(0x15214),0x2c94,'clone sound hash length');
 assert.equal(c6x.readUInt16BE(0x1521a),0x2c93,'clone sound SCSP LEA');
 assert.equal(c6x.readUInt16BE(0x15226),0x0bfe,'clone sound chunk 1 words');
 assert.equal(c6x.readUInt16BE(0x15228),0x0a4c,'clone sound chunk 2 words');
 assert.deepEqual([0x15258,0x1526c,0x15270,0x15274,0x15278].map(o=>u32(c6x,o)),
  [0xc403c36e,0x25c68b4c,0xffe0fa34,0x25c70718,0xffe09664],'clone sound pure PCM range & FNV');
 let ch=0x811c9dc5,cr1=ch;
 for(const seg of [c6x.subarray(0x17b4c,0x17b4c+0x17fc),c6x.subarray(0x1c718,0x1c718+0x1498)])
  for(const b of seg){cr1=(ch^b)>>>0;ch=Math.imul(cr1,0x01000193)>>>0;}
 assert.equal(cr1,0xc403c36e,'clone pure PCM premul FNV matches C6X 0x15258');
 // Fix 5: C6B ext 3D-Pbuffer reload retry cap raised from 3 to 127 (0xE27F) with CRC32(C6B) preserved.
 assert.equal(c6b.readUInt16BE(0x1422),0xe27f,'C6B ext reload cap #127');
 // Fix 6 (r5): Bug #1 CD_IDLE checks LRX2 lrx_state LSB (0x260F7783).
 assert.equal(u32(ext,0x564),0x260f7783,'ext CD_IDLE checks LRX2 state LSB');
 // Fix 7 (r6): [격추예상] 0%-hit suppression at ORIGINAL rows 8..11 + no delay-slot PC-rel load.
 assert.equal(u32(c6x,0xdff8),0x060dcf50,'PRED trampoline ptr at 0xDFF8');
 assert.equal(c6x.readUInt16BE(0xc8e6),0xe606,'PRED NBG1 blank check original 6 rows');
 assert.equal(u32(c6x,0xc9fc),0x12f3d1c0,'PRED NBG1 blank check original row 7');
 assert.deepEqual([c6b[0x5722],c6b[0x5763]],[0x08,0x0c],'PBL1 original badge rows 8..11');
 assert.equal(c6b.readUInt32BE(0x15d0),0x4f2268f3,'filter_both_sides entry');
 assert.equal(c6b.readUInt32BE(0x0e96),0xd0078b01,'check_one_side mov.l + bf (no delay-slot PC-rel)');
 // Fix 2: the B6AT constant in both handler copies.
 const b6at=b6atValue(c6x);
 assert.equal(b6at,B6AT_VALUE);
 assert.deepEqual([u32(c6x,0x15950),u32(c6x,0x10ab4)],[b6at,b6at],'B6AT constant');
 // Every pin over the edited data. The two stream pins are read from the
 // unpacked resident: their offsets in the packed stream move with its content.
 const crc=at=>crc32(c6x.subarray(at,at+SIZE));
 const pins={
  'settings bank 0xA000':[u32(c6x,0x8b4c),crc(0xa000)],
  'resident block 0xC000':[u32(c6x,0x8b50),crc(0xc000)],
  'block 0xE000':[u32(c6x,0x8b54),crc(0xe000)],
  'block 0xE000 (second pin)':[u32(c6x,0x8b0c),crc(0xe000)],
  'session block 0x10000':[u32(raw,0x260e32f0-BASE),crc(0x10000)],
  'resident VDP1 block 0x12000':[u32(raw,0x260e3304-BASE),crc(0x12000)],
  'live block 0x14000':[u32(c6x,0x8b40),crc(0x14000)],
  'IP 0x1678 = ~CRC32(C6B)':[u32(ip,0x1678),(~crc32(c6b))>>>0],
  'FX4 signature':[u32(ext,0x4ac),fx4Signature(c6x)],
 };
 let sum=0;for(let i=16;i<0x780;i+=4)sum=(sum+u32(ext,i))>>>0;
 pins['ext header sum']=[u32(ext,8),sum];
 sum=0;for(let i=0x7a4;i<0xf60;i+=4)sum=(sum+u32(ext,i))>>>0;
 pins['ext stage-1 sum']=[u32(ext,0xf60),sum];
 for(const [name,[stored,computed]] of Object.entries(pins))assert.equal(stored,computed,name);
 const sha=b=>createHash('sha256').update(b).digest();
 assert.ok(c6x.subarray(0x94a0,0x94e0).equals(Buffer.concat([sha(raw),sha(record)])),'resident SHA pair');
}
const dir=process.env.SRWF_GOLDEN_NIGHTLY_DIR;
for(const lane of ['linked','linked4']){
 const image=dir&&join(dir,lane+'.bin');
 test(`golden Nightly ${lane}: resident block outside the battle buffers, B6AT constant and pins`,
  {skip:!image||!existsSync(image)},()=>check(image));
}

// Package SHA-256s whose decoded image passed the golden lane above.
const GOLDEN_VERIFIED=new Set(['ed76877b61c53e611971e3d6330a4203b62a56d9ac291332a6fda32939e0de61','706c27780e9ab4a6bafb257fd93eae952e424b671fac0d10f80fef0db79a7eaf','52f758860debb830c698ce3ecf5a5056d8ee465f5ca905ad812e140f1d968aec','2785074a6138ec0d0ef3be21e26b62ae1546c88f309ca812b22b8e162c9b19e0','ac282b7bf263af4af61debfc461f5141fc60f519d40cf64e564d5a486687d3e0','649cec2c8f4fd623520258762bcabca7d9ac1079b3d46492a1406cf313c07cfa','f4fb5445556944097d148f8372ef2130b2a1045e2712490a83106f26d9881fea','e0b0def1d736cda760c10eeb567ebf715f85bb3fec8bc910083dda2254b832c9','7d4e3b1af1b9e3a920e452843dcbc4138cfb4c36aed8626abe55a0aa20568041']);
test('linked Nightly package carries the VDP1 home and the B6AT constant',()=>{
 const bytes=new Uint8Array(readFileSync(root+NIGHTLY.patch.url));
 const sha=createHash('sha256').update(bytes).digest('hex');
 assert.equal(sha,NIGHTLY.patch.sha256);
 const {header,body}=parsePackage(bytes);
 assert.equal(header.targetSha256,NIGHTLY.target.sha256);
 const word=(offset,value)=>[0,1,2,3].map(i=>[offset+i,(value>>>(24-8*i))&255]);
 const wanted=[...[0x112c,0x1250,0x13ac,0x1638].flatMap(o=>word(o,HOME)),...[0x15950,0x10ab4].flatMap(o=>word(o,B6AT_VALUE))];
 const unknown=[];
 for(const [offset,expected] of wanted){
  const at=(C6X_LBA+Math.floor(offset/2048))*RAW+16+offset%2048;
  const win=provenance(body,at), i=at-win.start;
  if(win.value[i]>=0)assert.equal(win.value[i],expected,`C6X+0x${offset.toString(16)}`);
  else unknown.push(`C6X+0x${offset.toString(16)}`);
 }
 if(unknown.length&&!GOLDEN_VERIFIED.has(sha))
  assert.fail(`package ${sha}: not package data, run the golden lane and add the SHA-256 to GOLDEN_VERIFIED:\n  ${unknown.join(' ')}`);
});
