// The linked image already contains the native map icons and battle poses.
// The caller validates them against the user's Rev 1 cartridge before export.
// Derive the extra color slots locally, leaving all native icons untouched.
import {bytesEqual, dataView} from './editor-bytes.mjs?v=20261113-alicecopies1&h=b3940704';
import {sha256Hex} from './sha256.mjs?v=20261113-alicecopies1&h=6557974a';
import {compressTsr, decodeFramedLz, decompressTsr, locateIsoFiles, readCdUserExtent, rewriteCdUserExtent}
  from './editor-core.mjs?v=20261113-alicecopies1&h=5ccfa046';

const sourceMapHash = '7d1d7e3889a7d1ad05ab6f98e40d4a69f0db09e9b9467c6bd6a9b55e416ca760';
const battleHash = '8de79a177d8d8cfc484ab73c6847a7463f40e51c25e1f015fefd8de45de2c7ef';
const packedHash = 'f8c82d95e9f3b9eee79af8a3b82a75432e1a2a60745cca5ae9d0752a0b00e3d9';
export const NIGHTLY_SRW4_COLOR_RAW_SHA256 = 'bd12e00c33f74af30ba84538bc596bd9c3449c8a75580b5e8f2d8fcd2392b56a';

const rawBytes = 108672, sectorSize = 2048, capacity = 31 * sectorSize;
const originalBytes = 61819, packedBytes = 62393;
const colorSheet = 0x10080, colorChecksum = 0xa898;
// Icons 498..503 in native order. Blood Temple uses the existing colored icon 62.
const battlePoses = [305, 306, 308, 309, 295, 340];

function fail() {
  throw Object.assign(Error('제4차 기체색에 필요한 연동판 지도와 전투 그림을 확인하지 못했습니다.'), {
    code: 'EDITOR_SRW4_MAP_INVALID',
  });
}

function copyPalette(map, slot, robot, graphic) {
  const poses = dataView(robot);
  const offset = graphic * 8;
  const start = offset + poses.getInt32(offset);
  const end = offset + 4 + poses.getInt32(offset + 4);
  if (robot[start] !== 0x70 || end <= start + 2 || end > robot.length) fail();
  const frame = dataView(decompressTsr(robot.subarray(start + 2, end)));
  if (frame.getUint16(10) !== 144 || frame.getUint16(12) !== 112) fail();
  const palette = 6 + 16 * frame.getUint8(1) + 32 * frame.getUint8(9);
  // The map reserves 0 for transparency and 15 for the outline (pose index 1).
  for (let i = 1; i <= 15; i++) {
    const index = i === 15 ? 1 : i + 1;
    map.setUint16(0xa900 + slot * 32 + i * 2, 0x8000 | frame.getUint16(palette + index * 2));
  }
}

// Select a shade from the unit's own battle palette using the native
// silhouette, part position and intensity. These are indices, not RGB values.
function poseIndex(icon, x, y, shade) {
  if (!shade) return 0;
  if (shade === 15) return 1;
  if (icon === 498 || icon === 499) {
    if (shade === 9) return 15; // sensor
    if (icon === 499 && x >= 8 && y < 6) return 2; // EX lettering
    if (y <= 6 && x <= 7 && x + y >= 4 && x + y <= 6) return shade >= 4 ? 14 : 13;
    if (x >= 2 && x <= 5 && y >= 9 && y <= 10) return shade === 5 ? 12 : 11;
    if ((x <= 3 && y > 11) || (y >= 13 && x >= 7 && x <= 8)) return shade <= 3 ? 8 : 9;
    if (y <= 4 && x >= 7) return shade <= 3 ? 7 : 8;
    if (y === 5 && x >= 8) return shade <= 2 ? 7 : 8;
    return shade + 1;
  }
  if (icon === 500) {
    if (shade === 11 || shade === 12) return shade + 2;
    if (shade === 13 || shade === 14) return shade - 5;
    if ((y === 1 || y === 2) && x < 9) return shade <= 2 ? 8 : shade <= 4 ? 9 : 10;
    return shade + 1;
  }
  if (icon === 501) {
    if (shade === 11 || shade === 12) return shade;
    if (y < 5 && x >= 10) return shade <= 2 ? 8 : shade <= 4 ? 9 : 10;
    if (x <= 2 && y <= 8) return shade === 1 ? 8 : 9;
    return shade + 2;
  }
  // S and Ex-S G-Cruiser.
  if (y <= 1 && icon === 503) return shade <= 2 ? 2 : shade <= 4 ? 4 : 6;
  if (x <= 2 || x >= 13) return (y === 4 || y === 5) ? 13 : shade <= 3 ? 4 : 6;
  if ((x === 4 || x === 10) && y >= 5 && y <= 10) return shade <= 2 ? 2 : 4;
  if (y === 10 && x !== 7) return 13;
  if (x === 7 && y >= 8) return shade <= 2 ? 7 : 8;
  if ((x === 6 || x === 8) && y === 4) return 14;
  return shade === 5 ? 6 : shade + 6;
}

function checksum(map) {
  let value = 0;
  for (let p = colorSheet; p < map.byteLength; p += 4) {
    value = (((value << 1) | (value >>> 31)) + map.getUint32(p)) >>> 0;
  }
  return value;
}

async function colorMap(padded, robot, signal) {
  const source = padded.subarray(0, originalBytes);
  if (padded.subarray(originalBytes).some(Boolean) || sha256Hex(source) !== sourceMapHash ||
      sha256Hex(robot) !== battleHash) fail();
  const raw = decodeFramedLz(source, rawBytes).output;
  const map = dataView(raw);
  if (raw.length !== rawBytes || map.getUint32(colorChecksum) !== checksum(map)) fail();
  for (const [i, graphic] of battlePoses.entries()) {
    const icon = 498 + i, slot = 330 + i;
    const base = 128 + 128 * icon, dest = colorSheet + 128 * slot, palette = 0xa900 + 32 * slot;
    // Keep the stock enable bits clear for native IDs 330..335. The linked
    // rendering hook selects these slots only for the six new icons.
    if (raw[0xf800 + slot] || raw.subarray(dest, dest + 128).some(Boolean) ||
        raw.subarray(palette, palette + 32).some(Boolean)) fail();
    copyPalette(map, slot, robot, graphic);
    for (let j = 0; j < 256; j++) {
      const shift = (j & 1) ? 0 : 4;
      const shade = (raw[base + (j >> 1)] >> shift) & 15;
      const index = poseIndex(icon, j & 15, j >> 4, shade);
      const nibble = index === 1 ? 15 : index ? index - 1 : 0;
      raw[dest + (j >> 1)] |= nibble << shift;
    }
  }
  map.setUint32(colorChecksum, checksum(map));
  if (sha256Hex(raw) !== NIGHTLY_SRW4_COLOR_RAW_SHA256) fail();
  const packed = await compressTsr(raw, {signal, completeNearMatches: true, maxMatchCandidates: 256});
  if (packed.length !== packedBytes || packed.length > capacity || sha256Hex(packed) !== packedHash ||
      !bytesEqual(decodeFramedLz(packed, rawBytes).output, raw)) fail();
  padded.set(packed);
}

export async function installNightlySrw4Color(blob, {signal} = {}) {
  signal?.throwIfAborted();
  const files = await locateIsoFiles(blob, signal, ['KOM.PAC', 'C_ROBOT.BIN']);
  const file = files['kom.pac'], battle = files.c_robot;
  if (file.extentLba !== 273141 || file.byteLength !== originalBytes || file.recordLba !== 20 ||
      file.recordOffset !== 920 || battle.extentLba !== 262682 || battle.byteLength !== 652842) fail();
  const [padded, robot, directory] = await Promise.all([
    readCdUserExtent(blob, file.extentLba, capacity, {signal}),
    readCdUserExtent(blob, battle.extentLba, battle.byteLength, {signal}),
    readCdUserExtent(blob, file.recordLba, sectorSize, {signal}),
  ]);
  const view = dataView(directory), at = file.recordOffset;
  if (view.getUint32(at + 2, true) !== file.extentLba || view.getUint32(at + 6) !== file.extentLba ||
      view.getUint32(at + 10, true) !== originalBytes || view.getUint32(at + 14) !== originalBytes) fail();
  await colorMap(padded, robot, signal);
  const body = await rewriteCdUserExtent(blob, {extentLba: file.extentLba, byteLength: capacity}, padded, {signal});
  view.setUint32(at + 10, packedBytes, true);
  view.setUint32(at + 14, packedBytes);
  const header = await rewriteCdUserExtent(body.outputBlob,
    {extentLba: file.recordLba, byteLength: sectorSize}, directory, {signal});
  return {outputBlob: header.outputBlob, changedSectors: [...header.changedSectors, ...body.changedSectors]};
}
