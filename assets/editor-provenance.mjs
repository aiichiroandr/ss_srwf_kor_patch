import { Sha256, pauseForMessages } from "./sha256.mjs?v=20261113-alicecopies1&h=0962fecf";

export function validateMaskRanges(ranges, size) {
  if (!Array.isArray(ranges) || ranges.length > 50000 || !Number.isSafeInteger(size) || size < 1) {
    throw new Error("Invalid provenance mask.");
  }
  let end = 0;
  for (const range of ranges) {
    if (!Array.isArray(range) || range.length !== 3) throw new Error("Invalid provenance range.");
    const [offset, length, mask] = range;
    if (!Number.isSafeInteger(offset) || !Number.isSafeInteger(length) || offset < end || length < 1
      || offset + length > size || !Number.isInteger(mask) || mask < 1 || mask > 255) {
      throw new Error("Overlapping or out-of-bounds provenance range.");
    }
    end = offset + length;
  }
  return ranges;
}

export function immutableBytesHash(bytes, ranges) {
  validateMaskRanges(ranges, bytes.length);
  const copy = bytes.slice();
  for (const [offset, length, mask] of ranges) {
    for (let index = offset; index < offset + length; index += 1) copy[index] &= ~mask;
  }
  return new Sha256().update(copy).hex();
}

function maskWindow(bytes, offset, ranges, first) {
  for (let index = first; index < ranges.length && ranges[index][0] < offset + bytes.length; index += 1) {
    const [start, length, mask] = ranges[index];
    for (let byte = Math.max(start, offset); byte < Math.min(start + length, offset + bytes.length); byte += 1) bytes[byte - offset] &= ~mask;
  }
  return bytes;
}

// An image the editor makes differs from the one it was made from in nothing but the sectors it was given. So once one of
// them has been hashed, a relative of it under the same mask needs those sectors compared and nothing else: equal there,
// the two are the same bytes and have the same hash. Everything else, and every image that came from outside, is read whole.
const SECTOR = 2352;
const origins = new WeakMap(), hashed = new WeakMap(), digests = new WeakMap();
export function noteImageOrigin(blob, source, sectors) { origins.set(blob, { source, sectors }); }
// The SHA-256 of a whole image, as its reader has just established it.
export function noteImageDigest(blob, sha256) { digests.set(blob, sha256); }
// Stands in the place of a SHA-256 for an image that only passes from one step to the next and is never offered. It is the
// hash of no published image, so such an image has to prove itself through its profile like every other personal one.
export const UNHASHED_IMAGE = "0".repeat(64);
function lineOf(blob) {
  const sectors = new Set();
  let root = blob;
  for (let origin; (origin = origins.get(root)); root = origin.source) for (const sector of origin.sectors) sectors.add(sector);
  return { root, sectors };
}
async function sameUnderMask(left, right, sectors, ranges, signal) {
  const list = [...sectors].sort((a, b) => a - b);
  for (let at = 0, first = 0; at < list.length;) {
    signal?.throwIfAborted();
    let next = at + 1;
    while (next < list.length && list[next] - list[at] < 256 && list[next] - list[next - 1] < 16) next += 1;
    const start = list[at] * SECTOR, end = (list[next - 1] + 1) * SECTOR;
    while (first < ranges.length && ranges[first][0] + ranges[first][1] <= start) first += 1;
    const [a, b] = (await Promise.all([left, right].map((blob) => blob.slice(start, end).arrayBuffer())))
      .map((buffer) => maskWindow(new Uint8Array(buffer), start, ranges, first));
    if (a.length !== b.length || a.some((value, index) => value !== b[index])) return false;
    at = next;
  }
  return true;
}

// A whole image, front to back, in the pieces it comes in. Hundreds of short reads cost a phone's document provider far
// more than one long one, so the image is read as a stream. Where a stream breaks off, the rest is asked for in slices,
// and a caller whose image is a set of track files, where such a stream can stop at a boundary, asks for slices throughout.
// A file that ends before its size gives a hash of what there was, and that is the hash of no accepted image.
const SLICE_BYTES = 4 * 1024 * 1024, BROKEN_READS = ["NotReadableError", "NotFoundError", "InvalidStateError", "SecurityError"];
async function readWhole(blob, signal, readInSlices, use) {
  let offset = 0;
  const take = (bytes) => { use(bytes, offset); offset += bytes.length; };
  if (!readInSlices && typeof blob.stream === "function") {
    let reader;
    try {
      signal?.throwIfAborted();
      reader = blob.stream().getReader();
      for (;;) {
        await pauseForMessages();
        signal?.throwIfAborted();
        const { done, value } = await reader.read();
        signal?.throwIfAborted();
        if (done) break;
        if (!(value instanceof Uint8Array) || value.length > blob.size - offset) throw new Error("The image could not be read reliably.");
        take(value);
      }
    } catch (error) {
      signal?.throwIfAborted();
      if (!BROKEN_READS.includes(error?.name)) throw error;
    } finally {
      Promise.resolve().then(() => reader?.cancel?.()).catch(() => {});
    }
  }
  while (offset < blob.size) {
    await pauseForMessages();
    signal?.throwIfAborted();
    const bytes = new Uint8Array(await blob.slice(offset, offset + SLICE_BYTES).arrayBuffer());
    if (!bytes.length) break;
    take(bytes);
  }
}

// `shipped` names an exact image and what it hashes to under these ranges.
export async function immutableImageHash(blob, ranges, { signal, onProgress, shipped = null, readInSlices = false } = {}) {
  validateMaskRanges(ranges, blob.size);
  const { root, sectors } = lineOf(blob), key = new Sha256().update(new TextEncoder().encode(JSON.stringify(ranges))).hex();
  if (root !== blob) {
    const relatives = [hashed.get(root)?.get(key), shipped && digests.get(root) === shipped.sha256 ? { blob: root, sectors: [], hash: shipped.hash } : null];
    for (const known of relatives) if (known && await sameUnderMask(blob, known.blob, new Set([...sectors, ...known.sectors]), ranges, signal)) return known.hash;
  }
  const hash = new Sha256();
  let rangeIndex = 0;
  await readWhole(blob, signal, readInSlices === true, (bytes, offset) => {
    while (rangeIndex < ranges.length && ranges[rangeIndex][0] + ranges[rangeIndex][1] <= offset) rangeIndex += 1;
    hash.update(maskWindow(bytes, offset, ranges, rangeIndex));
    onProgress?.({ phase: "custom-provenance", processed: offset + bytes.length, total: blob.size });
  });
  const result = hash.hex();
  if (!hashed.has(root)) hashed.set(root, new Map());
  hashed.get(root).set(key, { blob, sectors, hash: result });
  return result;
}
