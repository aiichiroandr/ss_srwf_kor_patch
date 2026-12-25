import {compressTsr, decompressTsr, locateIsoFiles, readCdUserExtent, repackTsr, rewriteCdUserExtent} from './editor-core.mjs?v=20261113-alicecopies1&h=cc2c1f32';

// Authored SH-2 grant and dispatch, assembled with GNU sh-elf-as.
const fromHex = lines => Uint8Array.from(lines.join('').match(/../g), byte => parseInt(byte, 16));
const dispatch = fromHex([
  "d1056212d00532008b02d006402b0009d003402b00090009060c6d7020223da60601b07c2024b640",
]);
const resident = fromHex([
  "d12362129050320c6020c8018b3ad1216112e3404300e5009647e7076011600d20088d05711e306830728b28a0010009",
  "750143108bf2e00535028b23d1166112e3404300e50096316011710c3060891420088b00e50143108bf625588912d10c",
  "611271066010600ce14a30128901a001d00bd00cd109412b6403affbe0006020cb012200d001402b000900090601b07c",
  "060b8570060b8568060b856c2024b7402024b8542024b85c056b01ae018f000000000000000000000000000000000000",
  "000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000",
  "000000000000000000000000000000002f862f962fa62fb62fc64f224f024f126823d9166a92d11660102f062448890b",
  "6b4329b2d014400b7b0460b02008890329b2d012400b0009db11ec0529b2d00d400b7b044c108bf929a2d10960f62100",
  "6080cb0128004f164f064f266cf66bf66af669f6d007402b68f60009060c6d70060c6b850602eed00602b7a40602bbf0",
  "2024b8400601b07c00000000000000000000000000000000000000000000000000000000000000000000000000000000",
  "000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000",
  "00000000000000000000000000000000000000000000000000000000000000000401ae000401b0000401b2000401b300",
  "0401b40006038f000e038f00063f8f0000000000",
]);


const sectorSize = 2048;
const execLba = 24;
const execBase = 0x06004000;
const tsrLba = 886;
const tsrSize = 215040;
// The dispatch lives in the 88-byte gap 0x0603b408-0x0603b45f, which the
// linked Nightly zero-filled when it rewrote the stock routine at 0x0603b2b8
// (that routine's 8-byte table ends at 0x0603b408 and the next Nightly
// routine starts at 0x0603b460). No code, pointer or PC-relative load refers
// to the gap, and it stays zero in intermission and battle-map RAM. The whole
// gap must still be zero before the dispatch is written. The former site,
// 0x060b6d90, is runtime data: the game overwrote the dispatch there, and the
// next sub-op 0 (pressing A before F Super episode 1) jumped into data and
// hung. The address stays 4-byte aligned so the PC-relative literal loads
// keep their layout.
const gapAddress = 0x0603b408;
const gapBytes = 0x58;
const dispatchAddress = 0x0603b420;
const hookAddress = 0x060b8c64;
const stockHook = Uint8Array.of(0x06, 0x01, 0xb0, 0x7c);
const be32 = value => Uint8Array.of(value >>> 24, (value >>> 16) & 255, (value >>> 8) & 255, value & 255);

export const NIGHTLY_SRW4_INTERMISSION_LAYOUT = Object.freeze({
  execBase, gapAddress, gapBytes, dispatchAddress, hookAddress,
  dispatch: Uint8Array.from(dispatch), stockHook: Uint8Array.from(stockHook),
});

function execEdit(address, before, after) {
  const offset = address - execBase;
  if (before.length !== after.length || offset % sectorSize + after.length > sectorSize) {
    throw new Error('제4차 인터미션 지급 수정이 실행 파일 섹터 경계를 넘습니다.');
  }
  return {
    file: {extentLba: execLba + Math.floor(offset / sectorSize), byteLength: sectorSize},
    sectorOffset: offset % sectorSize, before, after,
  };
}

function dispatchEdit() {
  const after = new Uint8Array(gapBytes);
  after.set(dispatch, dispatchAddress - gapAddress);
  return execEdit(gapAddress, new Uint8Array(gapBytes), after);
}

// The caller authenticates the completed BIN after the linked roster stage.
export async function installNightlySrw4IntermissionGrant(blob, {signal} = {}) {
  const files = await locateIsoFiles(blob, signal, ['0', 'TSR.BIN']);
  if (files['0'].extentLba !== execLba || files['0'].byteLength !== 758232
      || files.tsr.extentLba !== tsrLba || files.tsr.byteLength !== tsrSize) {
    throw new Error('제4차 인터미션 지급에 필요한 BIN 배치가 다릅니다.');
  }
  const edits = [
    dispatchEdit(),
    execEdit(hookAddress, stockHook, be32(dispatchAddress)),
  ];
  const packed = await readCdUserExtent(blob, tsrLba, tsrSize, {signal});
  const tsr = await packIntermissionGrant(packed, signal);
  const written = await rewriteCdUserExtent(blob, files.tsr, tsr, {signal});
  return writeExecutableEdits(written, edits, signal);
}

// The old BIN already contains the resident grant and the roster. Relocate
// only the overwritten dispatch, leaving its old runtime-data slot empty.
// The caller verifies the full base and the resulting corrected image.
export function relocateNightlySrw4Dispatch(blob, {signal} = {}) {
  const oldAddress = 0x060b6d90;
  return writeExecutableEdits({outputBlob: blob, changedSectors: []}, [
    dispatchEdit(),
    execEdit(oldAddress, dispatch, new Uint8Array(dispatch.length)),
    execEdit(hookAddress, be32(oldAddress), be32(dispatchAddress)),
  ], signal);
}

async function writeExecutableEdits({outputBlob, changedSectors}, edits, signal) {
  const sectors = new Set(changedSectors);
  for (const {file, sectorOffset, before, after} of edits) {
    signal?.throwIfAborted();
    const original = await readCdUserExtent(outputBlob, file.extentLba, file.byteLength, {signal});
    if (before.some((byte, i) => original[sectorOffset + i] !== byte)) {
      throw new Error('제4차 인터미션 지급의 원본 실행 코드가 다릅니다.');
    }
    original.set(after, sectorOffset);
    const written = await rewriteCdUserExtent(outputBlob, file, original, {signal});
    outputBlob = written.outputBlob;
    for (const sector of written.changedSectors) sectors.add(sector);
  }
  return {outputBlob, changedSectors: [...sectors].sort((a, b) => a - b)};
}

// The weapon-name reserve is neither addressed by the name table nor
// needed for its preceding string, which has already terminated at FF.
async function packIntermissionGrant(packed, signal) {
  const decoded = decompressTsr(packed);
  const start = 0x2e640;
  const end = start + resident.length;
  const confirmedPaddingEnd = 0x2ed28;
  const nameTable = 0x2b1f4;
  const tableSize = 0x1500;
  const view = new DataView(decoded.buffer, decoded.byteOffset, decoded.byteLength);
  if (decoded.length !== 458730 || end > confirmedPaddingEnd
      || view.getInt32(14 * 4) + 14 * 4 !== nameTable
      || view.getInt32(nameTable) !== tableSize
      || decoded.subarray(start, end).some(byte => byte !== 255)) {
      throw new Error('Unexpected linked TSR weapon-name padding');
  }
  for (let cell = nameTable; cell < nameTable + tableSize; cell += 4) {
      const name = cell + view.getInt32(cell);
      if (name >= start && name < confirmedPaddingEnd) {
          throw new Error('Weapon name points into the proposed code reserve');
      }
  }
  decoded.set(resident, start);
  return packIntoSlot(packed, decoded, signal);
}

// The stored stream with the changed bytes, or the tables packed anew when an
// edited disc leaves that stream no room to grow.
export async function packIntoSlot(packed, decoded, signal) {
  let stream = (await repackTsr(packed, decoded, {signal}))?.bytes;
  for (const maxMatchCandidates of [64, 1024, 8192]) {
      if (stream?.length <= packed.length) break;
      stream = await compressTsr(decoded, {signal, completeNearMatches: true, maxMatchCandidates});
  }
  if (stream.length > packed.length) {
      throw Object.assign(new Error(`TSR stream does not fit: ${stream.length} > ${packed.length}`), {
          code: 'EDITOR_TSR_GROWTH_UNSUPPORTED',
          details: {packedBytes: stream.length, slotBytes: packed.length, writableBytes: packed.length},
      });
  }
  const output = new Uint8Array(packed.length);
  output.set(stream);
  const check = decompressTsr(output);
  if (check.length !== decoded.length || check.some((value, index) => value !== decoded[index])) {
      throw new Error('Linked TSR round trip mismatch');
  }
  return output;
}
