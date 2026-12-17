import assert from 'node:assert/strict';
import {existsSync, openAsBlob} from 'node:fs';
import {join} from 'node:path';
import test from 'node:test';
import {decodeFramedLz, locateIsoFiles, readCdUserExtent, rewriteCdUserExtent} from '../assets/editor-core.mjs';
import {installNightlySrw4Color, NIGHTLY_SRW4_COLOR_RAW_SHA256} from '../assets/nightly-srw4-color.mjs';
import {sha256Hex} from '../assets/sha256.mjs';

test('Fourth SRW icon installation can be cancelled before reading the image', async () => {
  await assert.rejects(installNightlySrw4Color(new Blob(), {signal: AbortSignal.abort()}), {name: 'AbortError'});
});

const dir = process.env.SRWF_GOLDEN_NIGHTLY_DIR;
const linked = dir && join(dir, 'linked.bin');
const options = {timeout: 60000, skip: !linked || !existsSync(linked)};

async function kom(blob, expectedSize) {
  const file = (await locateIsoFiles(blob, undefined, ['KOM.PAC']))['kom.pac'];
  assert.equal(file.byteLength, expectedSize);
  const packed = await readCdUserExtent(blob, file.extentLba, file.byteLength);
  return decodeFramedLz(packed, 108672).output;
}

test('Fourth SRW adds six colored icon slots without altering native icons, outlines or enable flags', options, async () => {
  const source = await openAsBlob(linked);
  const {outputBlob, changedSectors} = await installNightlySrw4Color(source);
  assert.equal(outputBlob.size, source.size);
  assert.deepEqual(changedSectors, [20, ...Array.from({length: 18}, (_, i) => 273154 + i)]);
  const old = await kom(source, 61819);
  const raw = await kom(outputBlob, 62393);
  assert.equal(sha256Hex(raw), NIGHTLY_SRW4_COLOR_RAW_SHA256);
  // Only the color checksum, palettes and colored tiles may change.
  for (const [start, end] of [[0, 0xa898], [0xa89c, 0xa900 + 32 * 330], [0xa900 + 32 * 336, 0x10080 + 128 * 330]]) {
    assert.deepEqual(raw.subarray(start, end), old.subarray(start, end));
  }
  const pixel = (at, j) => (raw[at + (j >> 1)] >> ((j & 1) ? 0 : 4)) & 15;
  for (let i = 0; i < 6; i++) {
    const shades = new Set();
    for (let j = 0; j < 256; j++) {
      const native = pixel(128 + (498 + i) * 128, j);
      const colored = pixel(0x10080 + (330 + i) * 128, j);
      assert.equal(colored === 0, native === 0);
      assert.equal(colored === 15, native === 15);
      shades.add(colored);
    }
    assert.ok(shades.size > 3);
  }
  await assert.rejects(installNightlySrw4Color(outputBlob), {code: 'EDITOR_SRW4_MAP_INVALID'});
});

test('Fourth SRW rejects changed battle art, native icons and occupied trailing space', options, async () => {
  const source = await openAsBlob(linked);
  for (const [extentLba, offset] of [[262682, 0], [273141, 0], [273171, 2047]]) {
    const sector = await readCdUserExtent(source, extentLba, 2048);
    sector[offset] ^= 1;
    const {outputBlob} = await rewriteCdUserExtent(source, {extentLba, byteLength: 2048}, sector);
    await assert.rejects(installNightlySrw4Color(outputBlob), {code: 'EDITOR_SRW4_MAP_INVALID'});
  }
});
