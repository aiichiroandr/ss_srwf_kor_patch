// The F-only base keeps its native renderer. Enable the alternate palette
// lookup only when the six new slots have actually been filled.
import {hexToBytes} from './editor-bytes.mjs?v=20261113-alicecopies1&h=b3940704';
import {sha256Hex} from './sha256.mjs?v=20261113-alicecopies1&h=6557974a';
import {readCdUserExtent,rewriteCdUserExtent} from './editor-core.mjs?v=20261113-alicecopies1&h=5ccfa046';
import {installNightlySrw4Color} from './nightly-srw4-color.mjs?v=20261113-alicecopies1&h=e9bf8e86';

const bankPage = {
  before: 'ed092e7216e2c7132148f70bff4cef1bb7d358738276e469d04f04b2ddccee6e',
  after: '6312a9b6ae98a4837e5d27b6e1a54f746d026daffe34872fceda03af86996c1d',
  apply(page) {
    // F-linked SH-2 hook at C6B/C6X + 0x986e. Keep the native icon in r11
    // for cache restore. For 498..503, r5 selects colored slot 330..335.
    page.set(hexToBytes('6ba16bbd3bc89082308c3b008b056083300cd1720b1d6bbd7bff60b391753016'+
      '8f0a650391723018e10530168d34eb006b5375aca00475acd16c001c2008892bb03e6483'), 0x06e);
    page.set([0x60,0x53], 0x0fa);
    page.set([0x62,0xb3], 0x15e);
    page.set([0x01,0xf2], 0x17a);
  },
};
const bootPage = {
  before: 'a4f2e6451d2f31a7ca05bd7002e5b2fa38901e5c1e01e9bdc4556519d8a11684',
  after: '3ce489a4323cd8e65b32217c534745069bcaf7ed37dc269a82b282ba2ab4350a',
  apply(page) {
    // Reviewed CRC of the new 40 KiB bank, at IP + 0x1678.
    page.set([0xe5,0x53,0xe1,0x7e], 0x678);
  },
};
const invalid = () => new Error('제4차 기체색 처리 코드가 연동판과 일치하지 않습니다.');

export async function installLinkedSrw4Map(blob, {signal} = {}) {
  const map = await installNightlySrw4Color(blob, {signal});
  let outputBlob = map.outputBlob;
  const changedSectors = [...map.changedSectors];
  for (const [extentLba, change] of [[2835+19,bankPage], [258095+19,bankPage], [2,bootPage]]) {
    signal?.throwIfAborted();
    const page = await readCdUserExtent(outputBlob, extentLba, 2048, {signal});
    if (sha256Hex(page) !== change.before) throw invalid();
    change.apply(page);
    if (sha256Hex(page) !== change.after) throw invalid();
    const written = await rewriteCdUserExtent(outputBlob, {extentLba,byteLength:2048}, page, {signal});
    changedSectors.push(...written.changedSectors);
    outputBlob = written.outputBlob;
  }
  return {outputBlob,changedSectors};
}
