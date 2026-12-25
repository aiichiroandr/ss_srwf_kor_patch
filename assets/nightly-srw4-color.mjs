// The linked image already contains the native map icons and battle poses.
// The caller validates them against the user's Rev 1 cartridge before export.
// Derive the extra color slots locally, leaving all native icons untouched.
import {bytesEqual, dataView} from './editor-bytes.mjs?v=20261113-alicecopies1&h=5af34060';
import {sha256Hex} from './sha256.mjs?v=20261113-alicecopies1&h=0962fecf';
import {compressTsr, decodeFramedLz, decompressTsr, locateIsoFiles, readCdUserExtent, rewriteCdUserExtent}
  from './editor-core.mjs?v=20261113-alicecopies1&h=bb4a95a6';

const sourceMapHash = '239ebfd7a1dcd7a908d03f5f03e782b294b33a170c88d152a735df130c9e6469';
const battleHash = '8de79a177d8d8cfc484ab73c6847a7463f40e51c25e1f015fefd8de45de2c7ef';
const packedHash = '548ff0a893c904b93bb8b0c826eb90750a2e41c16ba509a25a8f812fd3c6c6c5';
export const NIGHTLY_SRW4_COLOR_RAW_SHA256 = 'b5e902b2d0344c8362ec8759ecbb92cf8cc2fab4803256236fcd209f3bb813ab';

const rawBytes = 108672, sectorSize = 2048, capacity = 31 * sectorSize;
const originalBytes = 62283, packedBytes = 62891;
const colorSheet = 0x10080, colorChecksum = 0xa898;

// Each tuple is a pose index followed by signed channel adjustments in the
// Saturn's 5-bit steps. Use the verified local pose as the input for each
// shade. Both forms of a unit share its finish, with the Ex-S lettering
// taken unchanged from its own battle pose.
const gundam = [
  [2, 4, 4, 3], [2, 0, 1, 2], [3, 1, 2, 2], [4, 2, 3, 4], [5, 1, 2, 4],
  [10, 5, 11, 0], [13, 5, -1, 2], [13, -1, -8, 1],
  [11, 7, 2, 4], [11, 0, -3, 1], [12, 4, 2, 5], [15, 2, 2, 7],
  [2, 0, 0, 0], [5, -1, 0, 1],
];
const exGundam = gundam.slice();
exGundam[4] = [5, 2, 3, 5];
exGundam[13] = [5, 0, 1, 2];
const cruiser = [
  [2, 4, 4, 4], [2, 1, 2, 2], [3, -1, 0, 1], [4, -1, 0, 2], [5, -3, -1, 1],
  [7, -1, 3, 4], [8, -3, 3, 7], [9, -1, 2, 5], [9, -2, -1, 0], [10, 2, 1, 1],
  [5, 1, 2, 3], [6, -1, 0, 1], [1, 1, 1, 3], [12, 6, 3, 3],
];
const forms = [
  {icon: 498, slot: 330, graphic: 305, tones: gundam},
  {icon: 499, slot: 331, graphic: 306, tones: exGundam},
  {icon: 500, slot: 332, graphic: 308, tones: [
    [2, 4, 4, 3], [2, 1, 1, 2], [3, -1, 0, 0], [4, 0, 0, 1], [5, 0, -1, 1], [6, 0, 1, 1],
    [8, 4, 4, 11], [12, 1, 2, -1], [9, 1, -1, 5], [10, 2, 1, 5],
    [12, 4, -4, 4], [13, 6, -3, 5], [13, -4, -2, 6], [2, 0, 0, -2],
  ]},
  {icon: 501, slot: 333, graphic: 309, tones: [
    [3, -1, -2, 1], [4, -1, -1, 1], [5, -1, -1, 0], [6, 1, 1, 4], [6, -1, -2, 1],
    [5, -2, -3, -1], [5, 1, 1, 3], [4, 2, 0, 3], [5, -2, -3, -3], [6, 0, -1, 1],
    [11, 4, -4, 0], [12, 8, 0, 0], [12, 2, 2, 0], [7, -1, -1, 1],
  ]},
  {icon: 502, slot: 334, graphic: 295, tones: cruiser},
  {icon: 503, slot: 335, graphic: 340, tones: cruiser},
  {icon: 62, slot: 62, graphic: 302, tones: [
    [2, 2, 2, 0], [2, -1, -2, -2], [8, 1, 0, -2], [4, -1, 0, -1], [15, 1, -2, 1],
    [5, -1, 0, 0], [2, -1, -1, -1], [8, 0, 0, 0], [4, -2, -1, 0], [10, 1, -1, 1],
    [10, -1, -3, 0], [6, -1, 0, 0], [5, 2, 1, 2], [3, 2, 0, -2],
  ]},
];

function fail() {
  throw Object.assign(Error('제4차 기체색에 필요한 연동판 지도와 전투 그림을 확인하지 못했습니다.'), {
    code: 'EDITOR_SRW4_MAP_INVALID',
  });
}

function copyPalette(map, robot, {slot, graphic, tones}) {
  const poses = dataView(robot);
  const offset = graphic * 8;
  const start = offset + poses.getInt32(offset);
  const end = offset + 4 + poses.getInt32(offset + 4);
  if (robot[start] !== 0x70 || end <= start + 2 || end > robot.length) fail();
  const frame = dataView(decompressTsr(robot.subarray(start + 2, end)));
  if (frame.getUint16(10) !== 144 || frame.getUint16(12) !== 112) fail();
  const palette = 6 + 16 * frame.getUint8(1) + 32 * frame.getUint8(9);
  const pose = index => frame.getUint16(palette + index * 2);
  const dest = 0xa900 + slot * 32;
  for (const [i, [source, dr, dg, db]] of tones.entries()) {
    const word = pose(source);
    const r = (word & 31) + dr, g = (word >> 5 & 31) + dg, b = (word >> 10 & 31) + db;
    if (Math.min(r, g, b) < 0 || Math.max(r, g, b) > 31) fail();
    map.setUint16(dest + (i + 1) * 2, 0x8000 | b << 10 | g << 5 | r);
  }
  // Blood Temple already has a map outline. Other slots take the pose outline.
  if (slot !== 62) map.setUint16(dest + 30, 0x8000 | pose(1));
}

// Use only the local native silhouette. Preserve every outline and transparent
// cell, and assign each contiguous shade of a part the same local color index.
function mapIndex(icon, x, y, shade) {
  if (!shade || shade === 15) return shade;
  if (icon === 498 || icon === 499) {
    if (icon === 499 && x >= 8 && y < 6) return 13;
    if (shade === 9) return 12;
    // Forehead INCOM, V-fin and cheek vents.
    if (y <= 3 && x >= 2 && x <= 5) return shade === 3 || (icon === 499 && shade === 4) ? 9 : shade === 4 ? 10 : 11;
    if (y <= 6 && x <= 2) return shade <= 3 ? 7 : 8;
    if (y <= 7 && x >= 2 && x <= 7 && x + y >= 7 && x + y <= 9) return shade <= 1 ? 6 : shade <= 2 ? 7 : 8;
    if (y >= 9 && y <= 13 && x >= 6 && (x <= 8 || (icon === 499 && x === 9 && y === 10))) {
      return shade <= 3 ? shade + 5 : shade === 4 ? 5 : 14;
    }
    return shade;
  }
  if (icon === 500) return shade >= 13 ? shade - 6 : shade;
  if (icon === 501) {
    if (shade === 11 || shade === 12) return shade;
    return y < 5 && x >= 10 && shade > 1 ? 10 - shade : shade;
  }
  if (icon === 62) {
    // Long crest, temple vent and beak on the original Blood Temple.
    if (y <= 5 && x <= 3) return shade + 6;
    if ((x <= 2 && y >= 8 && y <= 10) || (x <= 4 && y === 5)) return shade === 6 ? 12 : shade === 4 ? 11 : 10;
    if (y >= 11 && x >= 4 && x <= 6 && !(y === 11 && x === 4)) {
      return shade === 6 ? 12 : shade === 4 ? 11 : shade === 3 ? 10 : 9;
    }
    if (y >= 13 && x >= 10) return shade === 6 ? 12 : shade === 4 ? 10 : shade === 2 ? 9 : 8;
    return shade;
  }
  // G-Cruisers. Red wing tips and fairings, graphite engines and blue tanks.
  if (x <= 1 || x >= 13) {
    if (y < 4) return shade;
    return y === 4 && (x === 0 || x === 14) ? 2 : 14;
  }
  if (icon === 502 && y === 10 && (x === 4 || x === 10)) return 14;
  if (icon === 503 && y === 5 && (x === 6 || x === 8)) return 14;
  if (x === 7) return shade;
  if (y < 2 && x !== 6 && x !== 8) return shade === 5 ? 13 : 12;
  if (x === 6 || x === 8) return icon === 502 ? (shade === 1 ? 11 : 12) : shade;
  if (y < 7 || (icon === 503 && (x === 5 || x === 9))) return shade + 5;
  if (icon === 502 || (x === 4 && y <= 8)) return shade === 1 ? 4 : shade === 2 ? 11 : shade === 3 ? 12 : 13;
  return shade;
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
  for (const form of forms) {
    const {icon, slot} = form;
    const base = 128 + 128 * icon, dest = colorSheet + 128 * slot, palette = 0xa900 + 32 * slot;
    // Only the six alias slots must be empty. Replace the existing enhanced
    // Blood Temple tile from the native one, retaining the original flags.
    if (slot === 62) {
      if (raw[0xf800 + slot] !== 1) fail();
      raw.fill(0, dest, dest + 128);
    } else if (raw[0xf800 + slot] || raw.subarray(dest, dest + 128).some(Boolean) ||
               raw.subarray(palette, palette + 32).some(Boolean)) fail();
    copyPalette(map, robot, form);
    for (let j = 0; j < 256; j++) {
      const shift = (j & 1) ? 0 : 4;
      const shade = (raw[base + (j >> 1)] >> shift) & 15;
      const nibble = mapIndex(icon, j & 15, j >> 4, shade);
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
