// Both builds dispatch colors by unit ID. Enable the extra icon slots
// only after the user has linked the Fourth cartridge.
import {hexToBytes} from './editor-bytes.mjs?v=20261113-alicecopies1&h=5af34060';
import {setNightlyIndicator} from './nightly-motion-captions.mjs?v=20261113-alicecopies1&h=de0fe505';
import {sha256Hex} from './sha256.mjs?v=20261113-alicecopies1&h=0962fecf';
import {readCdUserExtent,rewriteCdUserExtent} from './editor-core.mjs?v=20261113-alicecopies1&h=7c93f4f5';
import {installNightlySrw4Color} from './nightly-srw4-color.mjs?v=20261113-alicecopies1&h=33335977';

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
// Reviewed CRC of the new 40 KiB bank, at IP + 0x1678, for each supported
// boot page. New entries are prepended. The two most recent pages also
// have a separate indicator in the loader (verified by setNightlyIndicator).
const bootPages = [
  {before: '9691635b0e83ad3dde4856f4333ac1db6f06f02ec9ca2ea4e70ffa1c00f07681',
   after: 'df98f5c4a66c02fedb678cbdc6bf1d3fb824ea4fa760795136f4383ff4806d8f', crc: [0x0e,0x6d,0x91,0x78]},
  {before: '62b8f18708c89051e03a5cfe14b657edaba5e65e293ce0c99f57f51c7fd45e7a',
   after: 'f4ec86b91d2e282ed42c7eccd3898f5f81deddad3cab8c3ea511346f9aa6c1ee', crc: [0xef,0xbc,0x6b,0xfb]},
  {before: '6e54f5c137cbeb3b118aaee2d62339f20a27466ad7cd3cd2b865192b42e3ea41',
   after: '645a0b58be6dbbc98981f3b2cb8452277066bc7db742a0b4b9866c051f488fe0', crc: [0x8b,0x94,0xfd,0x80]},
  {before: '1496ff756c706ff829d6c6c4a131722eb71f49416940279c085cb01d1946b74b',
   after: 'a4da3caef0811fa4368d265a932d464a80e345fa3b8ac2e43e8c821ac3ca5f1c', crc: [0xb9,0x84,0xc4,0x2b]},
  {before: '0656da41f25565b3335d293d5ff587a08073a292394e6210ecd1c4e6180ff21c',
   after: '365c82408ed8eef27d6d1963c416b694932d30f624712e76c25a82facdcd3852', crc: [0xd6,0x23,0xac,0x7d]},
].map(({before,after,crc}) => ({before, after, apply(page) { page.set(crc, 0x678); }}));
// Do not select a boot format by array index. Older revisions have no panel.
const indicatorPages = new Set([
  '9691635b0e83ad3dde4856f4333ac1db6f06f02ec9ca2ea4e70ffa1c00f07681',
  '62b8f18708c89051e03a5cfe14b657edaba5e65e293ce0c99f57f51c7fd45e7a',
]);
const invalid = () => new Error('제4차 기체색 처리 코드가 연동판과 일치하지 않습니다.');

export async function installLinkedSrw4Map(blob, {signal} = {}) {
  const map = await installNightlySrw4Color(blob, {signal});
  let outputBlob = map.outputBlob;
  const changedSectors = [...map.changedSectors];
  for (const [extentLba, choices] of [[2835+19,[bankPage]], [258095+19,[bankPage]], [2,bootPages]]) {
    signal?.throwIfAborted();
    const page = await readCdUserExtent(outputBlob, extentLba, 2048, {signal});
    const before = sha256Hex(page), change = choices.find(choice => choice.before === before);
    if (!change) throw invalid();
    change.apply(page);
    if (sha256Hex(page) !== change.after) throw invalid();
    const written = await rewriteCdUserExtent(outputBlob, {extentLba,byteLength:2048}, page, {signal});
    changedSectors.push(...written.changedSectors);
    outputBlob = written.outputBlob;
    if (extentLba===2 && indicatorPages.has(before)) {
      const status=await setNightlyIndicator(outputBlob,{linked:true,fourth:true,signal});
      changedSectors.push(...status.changedSectors);
      outputBlob=status.outputBlob;
    }
  }
  return {outputBlob,changedSectors};
}
