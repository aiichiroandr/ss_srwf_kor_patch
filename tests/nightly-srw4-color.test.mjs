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

test('Fourth SRW colors seven forms and preserves native icons, ID overrides and enable flags', options, async () => {
  const source = await openAsBlob(linked);
  const {outputBlob, changedSectors} = await installNightlySrw4Color(source);
  assert.equal(outputBlob.size, source.size);
  assert.deepEqual(changedSectors, [20, ...Array.from({length: 18}, (_, i) => 273154 + i)]);
  const old = await kom(source, 62283);
  const raw = await kom(outputBlob, 62891);
  assert.equal(sha256Hex(raw), NIGHTLY_SRW4_COLOR_RAW_SHA256);
  // Calvary Temple uses the native head shading and the reviewed gold ramp on both discs.
  for (const sheet of [old, raw]) {
    const native = 128 + 196 * 128, tile = 0x10080 + 196 * 128, lut = 0xa900 + 196 * 32;
    assert.equal(sheet[0xf800 + 196], 1);
    const indices = sheet.subarray(tile, tile + 128);
    assert.deepEqual(indices, sheet.subarray(native, native + 128));
    const swatch = new Uint8Array(160);
    swatch.set(indices);
    swatch.set(sheet.subarray(lut, lut + 32), 128);
    assert.equal(sha256Hex(swatch), 'bdbca339f9f65dfa6549882ba30b00ce7ebf32112ef2c67d6dc0e7b4c446c392');
    const view = new DataView(sheet.buffer, sheet.byteOffset, sheet.byteLength);
    for (const unit of [210, 388]) assert.equal(view.getUint16(0x1a100 + unit * 2), 0);
  }
  const pixel = (at, j) => (raw[at + (j >> 1)] >> ((j & 1) ? 0 : 4)) & 15;
  const map = new DataView(raw.buffer, raw.byteOffset, raw.byteLength);
  const untouched = raw.slice();
  const restore = (start, size) => untouched.set(old.subarray(start, start + size), start);
  restore(0xa898, 4); // Color sheet checksum.
  for (const icon of [62, 498, 499, 500, 501, 502, 503]) {
    const slot = icon === 62 ? icon : icon - 168;
    const palette = 0xa900 + slot * 32;
    const tile = 0x10080 + slot * 128;
    const native = j => pixel(128 + icon * 128, j);
    const color = j => map.getUint16(palette + 2 * pixel(tile, j));
    const shades = new Set();
    let accents = 0;
    assert.equal(map.getUint16(palette), 0);
    for (let j = 0; j < 256; j++) {
      const colored = pixel(tile, j);
      assert.equal(colored === 0, native(j) === 0);
      assert.equal(colored === 15, native(j) === 15);
      if (colored === 14) accents++;
      // Check every native horizontal and vertical shade boundary.
      for (const k of [j + 1, j + 16]) {
        if (k >= 256 || (k === j + 1 && (j & 15) === 15)) continue;
        assert.equal(color(j) === color(k), native(j) === native(k));
      }
      shades.add(colored);
    }
    assert.ok(shades.size > 3);
    if (icon === 502 || icon === 503) {
      assert.equal(accents, 6);
      assert.equal(pixel(tile, 16 * 4 + 1), 14);
      assert.equal(pixel(tile, 16 * 4 + 13), 14);
    }
    restore(palette, 32);
    restore(tile, 128);
  }
  // This includes the 15 unit-specific palettes, lookup table and SH-2 helper.
  assert.deepEqual(untouched, old);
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
