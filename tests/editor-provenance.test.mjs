import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { immutableBytesHash, immutableImageHash, noteImageDigest, noteImageOrigin, validateMaskRanges } from "../assets/editor-provenance.mjs";
import { ACCEPTED_EDITOR_TARGETS, EDITOR_PROVENANCE_PROFILES } from "../assets/editor-provenance-profiles.mjs";
import { STOCK_EDITOR_PROFILES } from "../assets/editor-stock-profiles.mjs";

test("provenance allows only the exact field bits and preserves the weapon low nibble", () => {
  const accepted = new Uint8Array([0x12, 0x34, 0x56, 0x78]);
  const masks = [[1, 1, 255], [2, 1, 240]];
  const edited = new Uint8Array([0x12, 0xff, 0xa6, 0x78]);
  assert.equal(immutableBytesHash(accepted, masks), immutableBytesHash(edited, masks));
  edited[2] = 0xa7;
  assert.notEqual(immutableBytesHash(accepted, masks), immutableBytesHash(edited, masks));
  edited[2] = 0xa6; edited[3] = 0x79;
  assert.notEqual(immutableBytesHash(accepted, masks), immutableBytesHash(edited, masks));
});

test("disc provenance streams masks across chunk boundaries and detects unrelated edits", async () => {
  const accepted = new Uint8Array(1024 * 1024 + 32).fill(0x39);
  const masks = [[1024 * 1024 - 4, 16, 255]];
  const edited = accepted.slice(); edited.fill(0x51, masks[0][0], masks[0][0] + masks[0][1]);
  const normalized = accepted.slice(); normalized.fill(0, masks[0][0], masks[0][0] + masks[0][1]);
  const expected = createHash("sha256").update(normalized).digest("hex");
  assert.equal(await immutableImageHash(new Blob([accepted]), masks), expected);
  assert.equal(await immutableImageHash(new Blob([edited]), masks), expected);
  edited[17] ^= 1;
  assert.notEqual(await immutableImageHash(new Blob([edited]), masks), expected);
});

test("provenance rejects overlapping, malformed and out-of-bounds masks", () => {
  for (const masks of [[[0, 2, 255], [1, 1, 255]], [[4, 1, 255]], [[0, 0, 255]], [[0, 1, 0]], [[0, 1, 256]], [[0, 1]]]) {
    assert.throws(() => validateMaskRanges(masks, 4));
  }
});

test("provenance hashing supports cancellation without accepting a partial hash", async () => {
  const controller = new AbortController(); controller.abort();
  await assert.rejects(immutableImageHash(new Blob([new Uint8Array(8)]), [], { signal: controller.signal }), { name: "AbortError" });
});

test("the stored profiles carry bounds but no recoverable short suffix hashes", () => {
  const withTail = [];
  const without = [];
  for (const profile of EDITOR_PROVENANCE_PROFILES) {
    const release = ACCEPTED_EDITOR_TARGETS[profile.baseTargetSha256].releaseId;
    if (!profile.tail) { without.push(release); continue; }
    withTail.push(release);
    const { streamEnd, window } = profile.tail;
    assert.ok(Number.isSafeInteger(streamEnd) && streamEnd > 0 && streamEnd <= profile.allocatedSectors * 2048, release);
    assert.equal(window, Math.min(1024, streamEnd), release);
    assert.deepEqual(Object.keys(profile.tail).sort(), ["streamEnd", "window"]);
  }
  assert.deepEqual(without, ["srwf-f-20260915-v0-4-a"]);
  assert.deepEqual(withTail.sort(), [
    "srwf-f-20260928-v0-5-a", "srwf-f-20260928-v0-5-b", "srwf-f-20260928-v0-5-c",
    "srwf-final-20261005-v0-3-a", "srwf-final-20261005-v0-3-b", "srwf-final-20261005-v0-3-c",
  ]);
  for (const profile of STOCK_EDITOR_PROFILES) {
    assert.deepEqual(Object.keys(profile.tail).sort(), ["streamEnd", "window"]);
  }
});

test("every accepted lane of the latest releases has a bounded profile, and the masks of a lane do not depend on its font variant", () => {
  const byRelease = new Map(EDITOR_PROVENANCE_PROFILES.map((profile) => [ACCEPTED_EDITOR_TARGETS[profile.baseTargetSha256].releaseId, profile]));
  for (const release of [
    "srwf-f-20260928-v0-5-a", "srwf-f-20260928-v0-5-b", "srwf-f-20260928-v0-5-c",
    "srwf-final-20261005-v0-3-a", "srwf-final-20261005-v0-3-b", "srwf-final-20261005-v0-3-c",
  ]) assert.ok(byRelease.has(release), release);
  // the pilot table is the same in every font variant of a release, so the editable ranges are too
  const ranges = (...releases) => releases.map((release) => JSON.stringify(byRelease.get(release).decodedMasks));
  assert.equal(new Set(ranges("srwf-f-20260928-v0-5-a", "srwf-f-20260928-v0-5-b", "srwf-f-20260928-v0-5-c")).size, 1);
  assert.equal(new Set(ranges("srwf-final-20261005-v0-3-a", "srwf-final-20261005-v0-3-b", "srwf-final-20261005-v0-3-c")).size, 1);
  // the ranges are sorted, disjoint and bounded by the decoded length they belong to
  for (const profile of EDITOR_PROVENANCE_PROFILES) {
    let end = 0;
    for (const [offset, length, mask] of profile.decodedMasks) {
      assert.ok(offset >= end && length >= 1 && mask >= 1 && mask <= 255 && offset + length <= profile.decodedLength);
      end = offset + length;
    }
  }
});

test("an image made from a known one is compared where it was changed, and gives the hash of a full pass", async () => {
  const SECTOR = 2352, bytes = Uint8Array.from({ length: SECTOR * 60 }, (_, index) => index * 31 & 255), masks = [[SECTOR * 3 + 16, 2048, 255], [SECTOR * 40 + 20, 4, 15]];
  const counted = (blob) => {
    const slice = blob.slice.bind(blob); blob.read = 0;
    blob.slice = (start, end) => { blob.read += end - start; return slice(start, end); };
    return blob;
  };
  const make = (source, changes) => {
    const next = source.bytes.slice();
    for (const at of changes) next[at] ^= 1;
    const blob = counted(new Blob([next]));
    noteImageOrigin(blob, source.blob, [...new Set(changes.map((at) => Math.floor(at / SECTOR)))]);
    return { bytes: next, blob };
  };
  const root = { bytes, blob: counted(new Blob([bytes])) }, expected = immutableBytesHash(bytes, masks), whole = ({ bytes }) => immutableImageHash(new Blob([bytes]), masks);
  assert.equal(await immutableImageHash(root.blob, masks), expected);
  // Masked changes, over two steps: the same hash from two sectors.
  const first = make(root, [SECTOR * 3 + 100]), second = make(first, [SECTOR * 40 + 21]);
  assert.equal(await immutableImageHash(second.blob, masks), expected);
  assert.equal(await whole(second), expected);
  assert.equal(second.blob.read, 2 * SECTOR);
  // Anything else, in such a sector or beside it, is found, and another mask is another question.
  for (const at of [SECTOR * 3 + 15, SECTOR * 40 + 24, SECTOR * 41]) {
    const other = make(second, [at]);
    assert.equal(await immutableImageHash(other.blob, masks), await whole(other));
    assert.notEqual(await immutableImageHash(other.blob, masks), expected);
  }
  assert.equal(await immutableImageHash(second.blob, []), immutableBytesHash(second.bytes, []));
  // The published hash of an accepted image stands for it only when the image is that one.
  const fresh = { bytes, blob: counted(new Blob([bytes])) }, edited = make(fresh, [SECTOR * 3 + 100]), shipped = { sha256: "a", hash: "published" };
  noteImageDigest(fresh.blob, "b");
  assert.equal(await immutableImageHash(edited.blob, masks, { shipped }), expected);
  noteImageDigest(fresh.blob, "a");
  assert.equal(await immutableImageHash(edited.blob, masks, { shipped: { sha256: "c", hash: "published" } }), expected);
  const again = { bytes, blob: counted(new Blob([bytes])) }, last = make(again, [SECTOR * 3 + 100]);
  noteImageDigest(again.blob, "a");
  assert.equal(await immutableImageHash(last.blob, masks, { shipped }), "published");
  assert.equal(await immutableImageHash(make(again, [0]).blob, masks, { shipped }), await whole(make(again, [0])));
});
