import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {existsSync,openAsBlob,readFileSync} from 'node:fs';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import zlib from 'node:zlib';
import test from 'node:test';
import {NIGHTLY} from '../assets/nightly-build.mjs';
import {decompressTsr,readCdUserExtent} from '../assets/editor-core.mjs';
import {parsePackage,provenance} from './helpers/vcdiff-provenance.mjs';

// Regression guard for the faction-marker sub-popup of the F-linked Nightly
// (표시방법: the D-pad selects 2x2 / 3x3 / 외곽선 1px / OFF, changes
// apply at once, A is ignored and B closes). Since 20261211 r2 the popup is a small window
// centred over improvement page 2, which stays on screen behind it; since
// 20261212 r4 it is 19x16 at x 10 (now with only
// 'Ⓑ 닫기' in the footer). The popup
// lives in C6X.BIN (LBA 258095, Mode 1): the resident settings hooks
// (0x25c63df0-0x25c63ffc, re-laid out with render_wrap), glyph_wrap in the session
// gap 0x25c65f4c, labels, and settings-bank literals; the marker and voice glyphs live in
// the TSR.BIN font atlas (LBA 886, compressed).
//  - Disc-free: every popup byte below must be package ADD/RUN data with the
//    expected value (also through target COPY). A COPY from a source disc cannot
//    be checked without the discs and fails unless that package SHA-256 is in
//    GOLDEN_VERIFIED after the golden test passed.
//  - Golden (SRWF_GOLDEN_NIGHTLY_DIR/linked.bin): the same bytes on the decoded
//    image, the settings-bank and resident CRCs against their C6B pins, the
//    session block CRC, and the two atlas cells in the decoded TSR.
// 곽 sits in cell 0x886 (code F386, an all-zero cell of the v0.4 strong glyph
// pool). Cell 0x8FF (code F3FF) is reserved: a lone F3 lead byte followed by
// an FF terminator draws it. p sits in the single-byte cell 0xF9 (byte F9 is a
// control code in every text engine; no text uses code EBF9).
const root=fileURLToPath(new URL('..',import.meta.url));
const RAW=2352, C6X_LBA=258095, C6X_SIZE=0x1f000, C6B_LBA=2835, C6B_SIZE=40960;
const TSR_LBA=886, TSR_SIZE=0x34800, ATLAS=321732;
const GOLDEN_VERIFIED=new Set(['ed76877b61c53e611971e3d6330a4203b62a56d9ac291332a6fda32939e0de61','706c27780e9ab4a6bafb257fd93eae952e424b671fac0d10f80fef0db79a7eaf','52f758860debb830c698ce3ecf5a5056d8ee465f5ca905ad812e140f1d968aec','2785074a6138ec0d0ef3be21e26b62ae1546c88f309ca812b22b8e162c9b19e0','ac282b7bf263af4af61debfc461f5141fc60f519d40cf64e564d5a486687d3e0','649cec2c8f4fd623520258762bcabca7d9ac1079b3d46492a1406cf313c07cfa','f4fb5445556944097d148f8372ef2130b2a1045e2712490a83106f26d9881fea','e0b0def1d736cda760c10eeb567ebf715f85bb3fec8bc910083dda2254b832c9','7d4e3b1af1b9e3a920e452843dcbc4138cfb4c36aed8626abe55a0aa20568041','bc402d41f20a4df02962290a7346ab3a09c42404355b68679e77a510ba40043f','c7631b9b1720b7395d88965a01550f4f01d4ec7b0966c3d124ac39f7d229c204','c4ad11d0c91271eec621244fd36e77a368d5f5c7190945ff91d25af60e57a154','45f90e9543cae1e835b4fc3fe3839327d50f8a4859e83d20e05edf3be4a446e0','d3fa6bde405064f12c271568cb8d4d480991eb5ff5a7faaca5c81f6d18bbe0f7','1b2717b8f79d4c93fa5c7ca434a391f826ea1b105d2c6f122a932654de515724','98bae507e64efd559febbedfbe6e358f9ff64519912fc0904ff2a86f508de9c8','4a736b4bd9bf80f598ae460c5bd3ae46e2d6fcfb24eb50fa43e23fe18ec78496']);
const GOLDEN_HINT='Decode the package to linked.bin, run this test with SRWF_GOLDEN_NIGHTLY_DIR set, '
 +'and if it passes add this package SHA-256 to GOLDEN_VERIFIED.';
const h=hex=>Uint8Array.from(hex.match(/../g),b=>parseInt(b,16));
// C6X file offsets of the popup edits (RAM address in the comment).
const EDITS=[
 ['resident settings hooks 0x25c63df0',0x13df0,'d164841320088b32508988018b26508120088b236053c98863038412600c2338891930308908508a20088b196033888889148012e000801184117001801188158b31e0018013e0008012d25f1205601070ffa025c90320088902250be00080126053c98863032008d04b402b518a6098c8018b0f548100090009c8f08913c850890074fe740160437001c903210070ffa006c903e00080136053c988180ae0001801a001e002e001d13c412b0009d13f1f1fe1031f16d13784132008de40dc3ed13be9058d07e0257e18dc3cd139e907e80a1782e01317041f031f181f94399c79021f974e2be9068f0651f4d129841320088d01e102e10452f56c23321cd131412b1f2c64837402e509d1322aa88d0671ee7112d01f8403200889007504412b0009d12952f5112360a388018902d027402b51f4d117841320088d01eb06eb0ad023402b0009d113841320088b07d122601288018b03d621d021402b65b3d121412b00094f22d00e400b00094f26d109841188158b0bd40bd20b6442d601d302432b346c260e3b6025c6ef280009000b0009000925c68aac260e58cc260e5810260db9c4260e387025e7aa8425c6edbc25c63fd825c63ff0260e5dfc25c68afc260e4b54260e4fb0260e3830260e4dc8260e4dce260e4d9a260e3abc260e5db4260e4d58260e4d7eb10021220000b000963600ae01ad00a584001c3b0052b3b200000000b0009636b2000000'],
 ['glyph_wrap 0x25c65f4c',0x11f4c,'6243729f729fe10532168904322cc704002d000b600dd001402b0009260e0d7802f8000a088600f90a79091b'],
 // 18 x 12 tiles. OFF sets the mute flag, ON keeps the stock playback path.
 ['battle settings row count',0xa000+0x4c9a-0x3f2c,'e102'],
 ['battle settings width',0xad66,'e012'],
 ['battle settings alternate width',0xabe8,'e012'],
 ['battle voice approval',0x1a22,'e2020009d111601088028f02e401e200e4001a4e'],
 ['battle voice selector',0x1a4e,'d2076020880200290009000b0009'],
 ['battle labels and initial voice mode',0x1a70,'260dd408260dd40f00000000'],
 ['ON / OFF',0x1a7c,'260e5e08260e5e0c00000000'],
 ['전투 배속 / 음성',0x1a88,'ac2f34004f3bb2ac6555b2'],
 ['skip legacy voice cutoff',0x3300,'d101412b0009000926071236'],
 ['counter weapon window restore guard',0x33d4,'d107601088058b07d1066011910630108b02d10560121101a502000901290009060c956025e7a004260e386c'],
 // Literal of resident 0x260e1598 inside the packed stream. The 2026-12-20 repack (resident block moved to
 // VDP1 VRAM) shifted the stream by one byte: 0x5719 -> 0x571a.
 ['counter restore target in PBL1',0x571a,'260ded54'],
 ['sprite color mode selection',0x1abb0,'d1036011c820c7168b007008a0207701260ffda00000'],
 ['direct and indexed marker colors',0x1ac10,'fe87a51f979f00000087009300a20000'],
 ['choice table 0x25c68aec',0x17aec,'25c68b0125c68b0925c68b1125c68b19'],
 // 표시방법 / 우하단 2x2 / 우하단 3x3 / 외곽선 1px / OFF, each ending in b2
 ['labels 0x25c68afc',0x17afc,'522925c2b21e57430009c309b21e5743000ac30ab258c4240008c5c3b2050202b2'],
 ['bank literal 0x260e4098 glyph_wrap',0xa16c,'25c65f4c'],
 ['bank literal 0x260e44fc glyph_wrap',0xa5d0,'25c65f4c'],
 ['bank literal 0x260e4828 glyph_wrap',0xa8fc,'25c65f4c'],
 ['bank literal 0x260e4c58 settings_layout',0xad2c,'25c63e9e'],
 ['bank literal 0x260e4d54 settings_header',0xae28,'25c63f36'],
 ['bank literal 0x260e4d84 settings_controls',0xae58,'25c63ef4'],
 ['bank literal 0x260e4e8c render_wrap',0xaf60,'25c63f54'],
 ['bank literal 0x260e4fd8 settings_divider',0xb0ac,'25c63f12'],
 ['bank literal 0x260e5168 settings_row_count',0xb23c,'25c63ed8'],
 ['bank 0x260e4cec per-row renderer load from 0x260e50b8',0xadc0,'ddf2'],
 ['page-1 second help line',0xaeec,'50f68801890e4c0b6483d11d521922288b085011d62420088900d62065b37504'],
 ['page-1 fixed three-line geometry',0x15e50,'d104501920088d01e103e103d002402b1f160009260e3abc260e4b42acae2e00245c0000ad5d5b000504010502020000af767cb200000000000000000000000000000000'],
 ['parent highlight restore',0x15f28,'e0808011e523634466444318666c236b0235634466444318666c236b223145108ff17202000b0009'],
 ['per-map help selection',0x15e0c,'d60720080009d104300c061dd103361c'],
];
// Unused zero padding after the labels: the encoder may COPY it from a disc, so only the golden run checks it.
const PADDING=[['retired third voice label',0x1a93,'00'.repeat(11)],['labels padding 0x25c68b1d',0x17b1d,'000000'],['session gap tail 0x25c65f78',0x11f78,'00'.repeat(16)]];
const CELLS=[
 ['곽 cell 0x886 (F386)',0x886,'00000000fc800480048014e01080fe8000007f80008000800080000000000000'],
 ['p cell 0x0F9',0x0f9,'000000000000000000000000b000c800840084008400c800b000800080000000'],
];
const rawOffset=fileOffset=>(C6X_LBA+Math.floor(fileOffset/2048))*RAW+16+fileOffset%2048;

test('overlay hooks: placement and page-2 row restore',()=>{
 const res=h(EDITS[0][2]), at=a=>a-0x25c63df0, word=a=>new DataView(res.buffer).getUint32(at(a));
 // render_wrap literals: renderer, per-map highlight offset, NBG1 map y 21 x 2
 assert.equal(word(0x25c63f90),0x260db9c4);
 assert.equal(word(0x25c63f94),0x260e3870);
 // Two NOPs drop the previous A-button cycle. B still closes the overlay.
 assert.equal(word(0x25c63e66),0x00090009);
 assert.equal(word(0x25c63f74),0x260e3b60);
 assert.equal(word(0x25c63f98),0x25e7a000+2*(64*21+2));
 // overlay layout: add #24,r14 (0x260e4b54 -> 0x260e4b6c) / title / controls / 7 rows / x 10 / 19 columns
 assert.equal(word(0x25c63fb0),0x260e4b54);
 assert.equal(Buffer.from(res.subarray(at(0x25c63eb8),at(0x25c63ec6))).toString('hex'),'7e18dc3cd139e907e80a1782e013');
 // the opening hold clears the highlighted-row index 0x260e3830+20
 assert.equal(word(0x25c63fb8),0x260e3830);
 assert.equal(Buffer.from(res.subarray(at(0x25c63e3a),at(0x25c63e3e))).toString('hex'),'d25f1205');
});

test('popup glyph cells avoid the reserved F3FF cell and match the glyph_wrap table',()=>{
 const wrap=h(EDITS[1][2]), table=[];
 assert.equal(new DataView(wrap.buffer).getUint32(28),0x260e0d78,'other indices fall through to glyph_code');
 for(let i=32;i<wrap.length;i+=2)table.push(wrap[i]<<8|wrap[i+1]);
 assert.deepEqual(table,[0x02f8,0x000a,0x0886,0x00f9,0x0a79,0x091b]);
 assert.ok(!table.includes(0x08ff),'cell 0x8FF = code F3FF is reserved');
 assert.deepEqual(CELLS.map(([,cell])=>cell),[0x886,0x0f9]);
 for(const [label,,bitmap] of CELLS)assert.ok(h(bitmap).some(Boolean),label);
});

test('linked Nightly package carries the popup bytes',()=>{
 const bytes=new Uint8Array(readFileSync(root+NIGHTLY.patch.url));
 const sha=createHash('sha256').update(bytes).digest('hex');
 assert.equal(sha,NIGHTLY.patch.sha256);
 const {header,body}=parsePackage(bytes);
 assert.equal(header.targetSha256,NIGHTLY.target.sha256);
 const unknown=[];
 const windows=new Map();
 for(const [label,fileOffset,expected] of EDITS){
  h(expected).forEach((want,j)=>{
   const at=rawOffset(fileOffset+j), lba=Math.floor(at/RAW);
   const ref=header.refs.find(r=>r.targetLba<=lba&&lba<r.targetLba+r.sectors);
   if(ref){unknown.push(`${label}+${j}: header ref from ${ref.disc} LBA ${ref.originLba}`);return;}
   let win=[...windows.values()].find(w=>at>=w.start&&at<w.start+w.value.length);
   if(!win){win=provenance(body,at);windows.set(win.start,win);}
   const value=win.value[at-win.start];
   if(value>=0)assert.equal(value,want,`${label}+${j}: package data 0x${value.toString(16)}, expected 0x${want.toString(16)}`);
   else unknown.push(`${label}+${j}: COPY from source offset ${win.source[at-win.start]}`);
  });
 }
 if(unknown.length&&!GOLDEN_VERIFIED.has(sha))
  assert.fail(`linked package ${sha}: popup bytes not verifiable without discs:\n  ${unknown.slice(0,8).join('\n  ')}\n${GOLDEN_HINT}`);
});

const dir=process.env.SRWF_GOLDEN_NIGHTLY_DIR;
const image=dir&&join(dir,'linked.bin');
test('golden Nightly linked: popup code, labels, CRC pins and atlas cells',{skip:!image||!existsSync(image)},async()=>{
 const blob=await openAsBlob(image);
 const c6x=await readCdUserExtent(blob,C6X_LBA,C6X_SIZE);
 for(const [label,fileOffset,expected] of [...EDITS,...PADDING])
  assert.equal(Buffer.from(c6x.subarray(fileOffset,fileOffset+expected.length/2)).toString('hex'),expected,label);
 const c6b=await readCdUserExtent(blob,C6B_LBA,C6B_SIZE);
 const pin=o=>new DataView(c6b.buffer,c6b.byteOffset+o,4).getUint32(0);
 assert.equal(zlib.crc32(c6x.subarray(0xa000,0xc000))>>>0,pin(0x8b4c),'settings-bank CRC');
 assert.equal(zlib.crc32(c6x.subarray(0x12000,0x14000))>>>0,pin(0x714b),'resident CRC'); // packed-stream literal, one byte later since the 2026-12-20 repack
 assert.equal(zlib.crc32(c6x.subarray(0x10000,0x12000))>>>0,0x6b07f15e,'session block CRC');
 const tsr=decompressTsr(await readCdUserExtent(blob,TSR_LBA,TSR_SIZE));
 assert.equal(144+new DataView(tsr.buffer,tsr.byteOffset).getInt32(144),ATLAS);
 for(const [label,cell,bitmap] of CELLS)
  assert.equal(Buffer.from(tsr.subarray(ATLAS+cell*32,ATLAS+cell*32+32)).toString('hex'),bitmap,label);
 assert.ok(tsr.subarray(ATLAS+0x8ff*32,ATLAS+0x8ff*32+32).every(b=>b===0),'cell 0x8FF (F3FF) stays blank');
});

test('golden Nightly linked: battle voice skips both playback and simulated duration only for mute', {skip:!image||!existsSync(image)},async()=>{
 const blob=await openAsBlob(image);
 const exe=await readCdUserExtent(blob,24,758232);
 const at=(pc,size)=>Buffer.from(exe.subarray(pc-0x06004000,pc-0x06004000+size));
 // The retired third-row renderer is now the dialogue gate.
 assert.equal(at(0x0604c95e,12).toString('hex'),'d301432b6120260bcf240009');
 const gate=at(0x060bcf24,76);
 assert.equal(gate.subarray(6,22).toString('hex'),'d10c601088028b0fd10b601088018b0b');
 assert.equal(gate.subarray(34,46).toString('hex'),'848170018081d106412b2ea2');
 // Mode, battle flag, dialogue slot 0 byte 9, subtitle call, original branch.
 assert.deepEqual([56,60,64,68,72].map(pos=>gate.readUInt32BE(pos)),
  [0x260dd3f8,0x060c6b07,0x202c4849,0x0604cb02,0x0604c96a]);
 assert.equal(at(0x060711bc,4).toString('hex'),'42108b3a');
 assert.equal(at(0x060711c6,4).toString('hex'),'32368935');
 assert.equal(createHash('sha256').update(at(0x06019240,132)).digest('hex'),
  'da6fdbe2862a40d5aa4e123956f73765c992041f4aaa54ad7bd9d7f2757be97b','Event voices must remain intact');
});

test('golden Nightly linked: Ex-S 1333 uses the reflector motion on both campaigns',{skip:!image||!existsSync(image)},async()=>{
 const blob=await openAsBlob(image);
 const tsr=decompressTsr(await readCdUserExtent(blob,TSR_LBA,TSR_SIZE));
 const banks=await readCdUserExtent(blob,274005,0x28000);
 const word=(buf,offset)=>new DataView(buf.buffer,buf.byteOffset,buf.byteLength).getUint16(offset);
 const ref=(raw,at)=>at+new DataView(raw.buffer,raw.byteOffset,raw.byteLength).getInt32(at);
 const weapon=id=>ref(tsr,ref(tsr,29*4)+id*4);
 assert.equal(word(tsr,weapon(474)+3),1049);
 assert.equal(word(tsr,weapon(397)+3),1050);
 assert.equal(word(tsr,weapon(1333)+3),1050);
 assert.equal(word(tsr,0x405fa),397);
 for(const base of [0x1000,0x14800]){
  assert.equal(word(banks,base+0x77ba),397);
  assert.equal(word(banks,base+0x12de3),1050);
 }
});

test('golden Nightly linked: full BGM reset selects silence for all 32 SCSP slots', {skip:!image||!existsSync(image)},async()=>{
 const driver=await readCdUserExtent(await openAsBlob(image),68745,25316);
 const hex=(offset,length)=>Buffer.from(driver.subarray(offset,offset+length)).toString('hex');
 // SDDRVS.TSK keeps the reset call and 32-slot loop in place. The next note
 // writes its own source and envelope through the original driver paths.
 assert.equal(hex(0x1fbc,12),'4eba1b964eba1ba64eba1bc6');
 assert.equal(hex(0x3b54,20),'224d7e1f303c0100328043e9002051cffff84e75');
 assert.equal(hex(0x349c,2),'2a85');
 assert.equal(hex(0x34c4,6),'3b6a00160014');
});
