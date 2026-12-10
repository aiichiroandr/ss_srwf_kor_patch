import assert from 'node:assert/strict';
import {existsSync,openAsBlob} from 'node:fs';
import {join} from 'node:path';
import test from 'node:test';

// The spirit-command glow is drawn on VDP2 NBG1. Its tiles are written to VRAM
// at once, but the stock code at 0x06043080 handed slScrPosNbg1 the scroll
// shadow (0x060d142c/0x060d1430), which reaches the scroll registers one frame
// later. The first glow frame therefore showed at scroll (0,0), the top-left
// corner of the screen. Reading the base position (0x060d1454/0x060d1458) that
// the effect writes before its tiles puts that frame on the unit.
const execBase=0x06004000, execLba=24;
const edits=[[0x06043083,0x50,0x78],[0x06043089,0x4c,0x74]];
const dir=process.env.SRWF_GOLDEN_NIGHTLY_DIR;
for(const lane of ['linked','solo']){
 const image=dir&&join(dir,lane+'.bin');
 test(`golden Nightly ${lane}: spirit effect reads the NBG1 base position`,{
  skip:!image||!existsSync(image),
 },async()=>{
  const blob=await openAsBlob(image);
  for(const [address,,after] of edits){
   const offset=address-execBase,lba=execLba+Math.floor(offset/2048);
   const at=lba*2352+16+offset%2048;
   const [byte]=new Uint8Array(await blob.slice(at,at+1).arrayBuffer());
   assert.equal(byte,after);
  }
 });
}
test('spirit effect edits stay in one exec sector and change only add immediates',()=>{
 const sectors=new Set(edits.map(([a])=>Math.floor((a-execBase)/2048)));
 assert.equal(sectors.size,1);
 for(const [address,before,after] of edits){
  assert.equal(address%2,1);
  assert.equal(after-before,0x28);
 }
});
