// Both builds dispatch colors by unit ID. Enable the extra icon slots
// only after the user has linked the Fourth cartridge.
import {hexToBytes} from './editor-bytes.mjs?v=20261113-alicecopies1&h=b3940704';
import {sha256Hex} from './sha256.mjs?v=20261113-alicecopies1&h=6557974a';
import {readCdUserExtent,rewriteCdUserExtent} from './editor-core.mjs?v=20261113-alicecopies1&h=5ccfa046';
import {installNightlySrw4Color} from './nightly-srw4-color.mjs?v=20261113-alicecopies1&h=bca8651b';

const bankPage = {
  before: 'e49587065194501b2b7fef5517be4be1c2dcde49d6e2b6463abb29329fca4b54',
  after: '425bd464dbc673f92498b4177d372ce923e051d222c239ee9304aa073e9f10f0',
  apply(page) {
    // F-linked SH-2 hook at C6B/C6X + 0x986e. Keep the native icon in r11
    // for cache restore. For 498..503, r5 selects colored slot 330..335.
    page.set(hexToBytes('6ba16bbd3bc89082308c3b008b056083300cd1720b1d6bbd7bff60b391753016'+
      '8f0a650391723018e10530168d34eb006b5375aca00475acd16c001c2008892bb03e6483'), 0x06e);
    // Leave the shared unit-ID palette selector at 0x0fa intact.
    page.set([0x62,0xb3], 0x15e);
    page.set([0x01,0xf2], 0x17a);
  },
};
const bootPage = {
  before: '849e287434f9384e8e6dc5293626b05ae8de94082aee936255b31ad40f6b9755',
  after: '4d3383fea9bc7522987ae7b317ef829c37e03678af8312526ca8b58f196f0778',
  apply(page) {
    // Reviewed CRC of the new 40 KiB bank, at IP + 0x1678.
    page.set([0x3e,0x21,0xd9,0x99], 0x678);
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
