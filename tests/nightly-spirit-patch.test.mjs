import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import test from 'node:test';
import {NIGHTLY} from '../assets/nightly-build.mjs';
import {SOLO} from '../assets/nightly-solo-build.mjs';
import {parsePackage,provenance} from './helpers/vcdiff-provenance.mjs';

// Disc-free guard for the spirit-command glow fix (06e06b8): exec "0" bytes
// 0x06043083 50->78 and 0x06043089 4c->74 in LBA 150, plus the linked Nightly
// map-stepper hook 0x06043668 = 0x260bcfb4 in the same sector. A package rebuilt
// from a pre-fix base silently drops them, and the golden test
// (nightly-spirit-effect.test.mjs) is skipped without decoded images.
//
// The test checks values, not encoder choices. It decodes the VCDIFF window that
// holds LBA 150 and follows each checked byte to where its value comes from:
//  - ADD/RUN data, also through target-to-target COPY: the value is in the
//    package and must equal the expected value;
//  - COPY from the stock Final source at the same raw offset: the value is the
//    stock byte (pinned below, read from Final Rev A Track 1), which must equal
//    the expected value (so the two spirit bytes fail here: the fix was dropped);
//  - anything else (COPY from another source offset or from F Track 1 in v3.1,
//    or a header ref): the value cannot be known without the discs. The test
//    fails and asks for the golden run, unless that exact package SHA-256 was
//    added to GOLDEN_VERIFIED after the golden test passed on its decoded image.
// EDC/ECC of LBA 150 depends on stock bytes; only the golden run checks it.
const root=fileURLToPath(new URL('..',import.meta.url));
const RAW=2352, execBase=0x06004000, execLba=24, spiritLba=150;
const FORMATS=new Set(['srwf.sparse-byte-delta.v3','srwf.sparse-byte-delta.v3.1']);
// Package SHA-256s whose decoded images passed nightly-spirit-effect.test.mjs
// (SRWF_GOLDEN_NIGHTLY_DIR) although the bytes below are neither ADD data nor stock
// COPY. Empty: 06e06b8 and the v3.1/re-encoded prototypes need no entry.
const GOLDEN_VERIFIED=new Set([]);
const GOLDEN_HINT='Decode the package to linked.bin/solo.bin, run tests/nightly-spirit-effect.test.mjs '
 +'with SRWF_GOLDEN_NIGHTLY_DIR set, and if it passes add this package SHA-256 to GOLDEN_VERIFIED.';

const raw=address=>{
 const o=address-execBase;
 assert.equal(execLba+Math.floor(o/2048),spiritLba);
 return spiritLba*RAW+16+o%2048;
};
const word=(address,value)=>[0,1,2,3].map(i=>[address+i,(value>>>(24-8*i))&255]);
// [label, address, expected byte, stock Final byte at the same raw offset]
const spirit=[['spirit 0x06043083',0x06043083,0x78,0x50],['spirit 0x06043089',0x06043089,0x74,0x4c]];
const stockHook=word(0x06043668,0x06043b48);
const lanes=[
 ['linked',NIGHTLY,word(0x06043668,0x260bcfb4)],
 ['solo',SOLO,stockHook],
];

for(const [lane,meta,hook] of lanes){
 test(`${lane} Nightly package keeps the spirit-effect bytes${lane==='linked'?' and the map-stepper hook':''}`,()=>{
  const bytes=new Uint8Array(readFileSync(root+meta.patch.url));
  const sha=createHash('sha256').update(bytes).digest('hex');
  assert.equal(sha,meta.patch.sha256);
  const {header,body}=parsePackage(bytes);
  assert.ok(FORMATS.has(header.format),`unknown package format ${header.format}: extend this test`);
  assert.equal(header.format,meta.patch.format);
  assert.equal(header.targetSha256,meta.target.sha256);
  const checks=[...spirit.map(([label,address,expected,stock])=>[label,address,expected,stock]),
   ...hook.map(([address,expected],i)=>[`hook 0x06043668+${i}`,address,expected,stockHook[i][1]])];
  const win=provenance(body,raw(0x06043083));
  const unknown=[];
  for(const [label,address,expected,stock] of checks){
   const at=raw(address), i=at-win.start;
   assert.ok(i>=0&&i<win.value.length,`${label} outside the decoded window`);
   const ref=header.refs.find(r=>r.targetLba<=spiritLba&&spiritLba<r.targetLba+r.sectors
    &&r.targetInSector<=at-spiritLba*RAW&&at-spiritLba*RAW<r.targetInSector+r.bytesInSector);
   if(ref){unknown.push(`${label}: header ref from ${ref.disc} LBA ${ref.originLba}`);continue;}
   if(win.value[i]>=0){
    assert.equal(win.value[i],expected,`${label}: package data 0x${win.value[i].toString(16)}, expected 0x${expected.toString(16)}`);
   }else if(win.source[i]===at&&at<header.sourceSize){
    assert.equal(stock,expected,`${label}: copied from the stock Final byte 0x${stock.toString(16)}, `
     +`expected 0x${expected.toString(16)}. The fix is missing: rebuild from published.bin of the current package.`);
   }else unknown.push(`${label}: COPY from source offset ${win.source[i]}`
    +(win.source[i]>=header.sourceSize?' (F Track 1)':''));
  }
  if(unknown.length&&!GOLDEN_VERIFIED.has(sha)){
   assert.fail(`${lane} package ${sha}: value not verifiable without discs:\n  ${unknown.join('\n  ')}\n${GOLDEN_HINT}`);
  }
 });
}

test('spirit-effect guard addresses stay in LBA 150 of exec "0"',()=>{
 for(const [,address] of spirit)raw(address);
 for(const [address] of stockHook)raw(address);
 assert.deepEqual(spirit.map(([,address])=>raw(address)-spiritLba*RAW),[0x93,0x99]);
});
