import { Sha256, pauseForMessages } from "./sha256.mjs?v=20261113-alicecopies1&h=0962fecf";
import { Crc32 } from "./crc32.mjs?v=20261113-alicecopies1&h=dbb17890";
import { noteBlockCrcs } from "./crc32-join.mjs?v=20261113-alicecopies1&h=00000000";

// The block tables are large and only a worker that opens a disc needs them.
let proofModule = null, maskedModule = null;
const pinnedProof = () => proofModule ??= import("./pinned-proof.mjs?v=20261113-alicecopies1&h=00000000");
const maskedPins = () => maskedModule ??= import("./pinned-masked-blocks.mjs?v=20261113-alicecopies1&h=00000000");
const BLOCK = 4 * 1024 * 1024, AHEAD = 2;
function unpack(text) {
  const raw = atob(text.replaceAll("-", "+").replaceAll("_", "/")), bytes = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i += 1) bytes[i] = raw.charCodeAt(i);
  return bytes;
}
const hex = (bytes) => Array.from(bytes, (value) => value.toString(16).padStart(2, "0")).join("");
async function digest(bytes) {
  const subtle = globalThis.crypto?.subtle;
  if (subtle) return new Uint8Array(await subtle.digest("SHA-256", bytes));
  return unpackHex(new Sha256().update(bytes).hex());
}
const unpackHex = (text) => Uint8Array.from({ length: text.length / 2 }, (_, i) => parseInt(text.slice(i * 2, i * 2 + 2), 16));
const sameAt = (digest, table, at) => digest.every((value, i) => value === table[at + i]);

// Which original or published BIN a picked file is, as its SHA-256: its first block says which one it may be (eight
// blocks where two start alike), and all of them prove it, hashed by the browser itself. `false`: none of them, though
// it has the size of one. `null`: it could not be told this way.
export async function pinnedFileHash(blob, { signal, onProgress, phase = "target-hash" } = {}) {
  let proof;
  try { proof = await pinnedProof(); } catch { return null; }
  try {
    let images = proof.pinnedImagesOfSize(blob.size);
    if (!images.length) return null;
    const known = images.find((image) => proof.provenAs(blob) === image.sha256);
    if (!known) {
      // The first block tells nearly all of them apart, and an edited image nearly always differs there.
      const first = await digest(new Uint8Array(await blob.slice(0, BLOCK).arrayBuffer()));
      images = images.filter((image) => sameAt(first, blocksOf(image).hashes, 0));
    }
    let image = known ?? (images.length === 1 ? images[0] : null);
    for (let i = 0; !image && i < images.length; i += 1) if (await proof.looksLikePinned(blob, images[i], { signal })) image = images[i];
    signal?.throwIfAborted();
    let right = 0;
    if (!image || !known && !await proof.provePinned(blob, image, { signal, onProgress: (progress) => { right += 1; onProgress?.({ phase, ...progress }); } })) {
      // The blocks that were right need no second reading when the file is tried as an edited one.
      if (right) readBlocks.set(blob, { hashes: blocksOf(image).hashes, upto: right });
      return false;
    }
    noteBlockCrcs(blob, proof.pinnedBlockCrcs(image));
    noteImageDigest(blob, image.sha256);
    return image.sha256;
  } catch (error) {
    signal?.throwIfAborted();
    // A file that cannot be read is reported by the reading that has always reported it.
    return null;
  }
}

// What stands for the SHA-256 of a personal image that was proven block by block and never hashed as a whole. The same
// bytes get the same name in every worker. Its first eight digits mark it: no published image and no accepted base
// starts with them, and it is never shown or written as the hash of a file. The SHA-256 of a file may start with them
// all the same, so only a name that was given here counts as one.
const given = new Set();
export const isBlockIdentity = (sha256) => given.has(sha256);
async function blockIdentity(digests, size) {
  const head = new TextEncoder().encode(`srwf image by 4 MB blocks, ${size} bytes:`), bytes = new Uint8Array(head.length + digests.length);
  bytes.set(head); bytes.set(digests, head.length);
  const name = "b10cb10c" + hex(await digest(bytes)).slice(8);
  given.add(name);
  return name;
}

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
export const imageDigestOf = (blob) => digests.get(blob);
// What an image the editor has written is called while nobody has asked for its SHA-256: a name of its own, in the place
// of a hash. No real hash begins with 128 zero bits, so it is taken for no published image and is never shown as a hash.
// An image that was opened by its blocks and goes out unchanged keeps the name it got then, which is no hash either.
const LOCAL_ID = /^0{32}[0-9a-f]{32}$/;
export const isLocalImageId = (value) => typeof value === "string" && (LOCAL_ID.test(value) || isBlockIdentity(value));
export function localImageId() {
  const random = globalThis.crypto.getRandomValues(new Uint8Array(16));
  return "0".repeat(32) + Array.from(random, (byte) => byte.toString(16).padStart(2, "0")).join("");
}
// Whether an image holds in these sectors what the one it was made from holds.
export const sameInSectors = (blob, source, sectors, signal) => sameUnderMask(blob, source, sectors, [], signal);
export function lineOf(blob) {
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

// The sectors in which an image differs from the one it was made from, as it holds them, in order.
async function ownSectors(blob, sectors, signal) {
  const runs = [], list = [...sectors].sort((a, b) => a - b);
  for (let at = 0, next; at < list.length; at = next) {
    for (next = at + 1; next < list.length && list[next] === list[next - 1] + 1;) next += 1;
    signal?.throwIfAborted();
    const start = list[at] * SECTOR, bytes = new Uint8Array(await blob.slice(start, start + (next - at) * SECTOR).arrayBuffer());
    runs.push({ start, bytes });
  }
  return runs;
}
function putRuns(bytes, offset, runs) {
  for (const run of runs) {
    const from = Math.max(offset, run.start), to = Math.min(offset + bytes.length, run.start + run.bytes.length);
    if (to > from) bytes.set(run.bytes.subarray(from - run.start, to - run.start), from - offset);
  }
}

// The same answer as the hash of the whole image under the ranges, block by block: a block that no range and no sector
// of `runs` touches has to be the published block, any other the published block under the same ranges. `image` is the
// published image's row of block hashes and `entry` its blocks under these ranges. `root` is read once, ahead of the
// hashing; `runs` are sectors to lay over it first. `named` gets the name of what was read. Of a `root` whose blocks
// are `known` from an earlier reading (`blocksOf`, or the first `upto` of them from a reading that was refused), only
// those that ranges or runs touch are read again, and none where a known block already says no.
// Undefined: the pins are not for these ranges.
export async function matchesPinnedBlocks(root, ranges, image, entry, { signal, onProgress, runs = [], named = null, known = null } = {}) {
  if (image.size !== root.size) return false;
  const count = Math.ceil(root.size / BLOCK), { hashes: pins, crcs: sums } = blocksOf(image);
  const masked = new Map(entry.blocks.map(([index, text]) => [index, unpack(text)]));
  const had = known ? known.upto ?? count : 0;
  const firsts = new Uint32Array(count), touched = new Uint8Array(count);
  for (let index = 0, first = 0; index < count; index += 1) {
    const start = index * BLOCK, end = Math.min(start + BLOCK, root.size);
    while (first < ranges.length && ranges[first][0] + ranges[first][1] <= start) first += 1;
    const ranged = first < ranges.length && ranges[first][0] < end;
    if (ranged !== masked.has(index)) return undefined;
    firsts[index] = first;
    touched[index] = ranged ? 1 : runs.some((run) => run.start < end && run.start + run.bytes.length > start) ? 2 : 0;
  }
  for (let index = 0; index < had; index += 1) {
    if (!touched[index] && !sameAt(known.hashes.subarray(index * 32, index * 32 + 32), pins, index * 32)) return false;
  }
  // A caller that needs the SHA-256 of the file itself gets it from the same reading, and that takes every byte;
  // any other gets a name for the blocks.
  const whole = named?.wholeHash && !known?.sha256 ? new Sha256() : null;
  const kept = (index) => !whole && !touched[index] && index < had;
  const wanted = Array.from({ length: count }, (_, index) => index).filter((index) => !kept(index));
  const own = new Uint8Array(count * 32), crcs = new Uint32Array(count), reads = [];
  // What a refused reading has learnt spares the next one, of another profile or of the same, these blocks.
  const remember = (upto) => { if (!known?.sha256 && upto > had) readBlocks.set(root, { hashes: own, ...(upto < count ? { upto } : {}) }); };
  // A read that fails is reported when its turn comes, not as an unhandled rejection.
  const ahead = (index) => { const read = root.slice(index * BLOCK, Math.min((index + 1) * BLOCK, root.size)).arrayBuffer(); read.catch(() => {}); return read; };
  let fits = true;
  for (let index = 0, next = 0; index < count; index += 1) {
    const start = index * BLOCK, end = Math.min(start + BLOCK, root.size);
    if (kept(index)) {
      own.set(known.hashes.subarray(index * 32, index * 32 + 32), index * 32);
      crcs[index] = sums[index];
    } else {
      while (next < wanted.length && reads.length <= AHEAD) reads.push(ahead(wanted[next++]));
      const bytes = new Uint8Array(await reads.shift());
      signal?.throwIfAborted();
      // A file that ends before its size is no accepted image.
      if (bytes.length !== end - start) { remember(index); return false; }
      const found = await digest(bytes), published = sameAt(found, pins, index * 32);
      own.set(found, index * 32);
      whole?.update(bytes);
      if (!fits) {
        // Refused already: the rest is read for the hash of the file, which says why.
      } else if (touched[index]) {
        // The checksum is of the block as the file has it.
        crcs[index] = published ? sums[index] : new Crc32().update(bytes).value();
        putRuns(bytes, start, runs);
        const canonical = await digest(maskWindow(bytes, start, ranges, firsts[index]));
        fits = touched[index] === 1 ? sameAt(canonical, masked.get(index), 0) : sameAt(canonical, pins, index * 32);
      } else {
        fits = published;
        crcs[index] = sums[index];
      }
      if (!fits && !whole) { remember(index + 1); return false; }
    }
    signal?.throwIfAborted();
    onProgress?.({ phase: "custom-provenance", processed: end, total: root.size });
  }
  remember(count);
  if (fits) noteBlockCrcs(root, crcs);
  if (named && (fits || whole)) named.sha256 = whole ? whole.hex() : known?.sha256 ?? await blockIdentity(own, root.size);
  if (whole) noteImageDigest(root, named.sha256);
  return fits;
}
// The SHA-256 and CRC-32 of each block of a published image, from its row of the table.
function blocksOf(image) {
  if (!tables.has(image)) {
    const sums = new DataView(unpack(image.crcs).buffer);
    tables.set(image, { sha256: image.sha256, hashes: unpack(image.hashes), crcs: Uint32Array.from({ length: sums.byteLength / 4 }, (_, i) => sums.getUint32(i * 4)) });
  }
  return tables.get(image);
}
// The SHA-256 of each block of a personal image, as this worker read it when it was opened.
const tables = new WeakMap(), readBlocks = new WeakMap();
async function provenByBlocks(blob, root, sectors, ranges, key, shipped, options) {
  let image, entry, known;
  try {
    const [proof, masked] = await Promise.all([pinnedProof(), maskedPins()]);
    image = proof.pinnedImage(shipped.sha256);
    entry = Object.hasOwn(masked.PINNED_MASKED_BLOCKS, shipped.sha256) ? masked.PINNED_MASKED_BLOCKS[shipped.sha256][key] : null;
    const published = proof.pinnedImage(proof.provenAs(root));
    known = published ? blocksOf(published) : readBlocks.get(root) ?? null;
  } catch { return undefined; }
  // The blocks stand for the hash the caller expects, and for no other.
  if (!image || !entry || entry.hash !== shipped.hash) return undefined;
  return matchesPinnedBlocks(root, ranges, image, entry, { ...options, known, runs: root === blob ? [] : await ownSectors(blob, sectors, options.signal) });
}

// `shipped` names an exact image and what it hashes to under these ranges. `file`, `{blob, sha256: null}`, is the picked file
// that `blob` was made from, not hashed yet: both hashes are taken from one reading of it.
export async function immutableImageHash(blob, ranges, { signal, onProgress, shipped = null, readInSlices = false, file = null } = {}) {
  validateMaskRanges(ranges, blob.size);
  const { root, sectors } = lineOf(blob), key = new Sha256().update(new TextEncoder().encode(JSON.stringify(ranges))).hex();
  if (root !== blob) {
    const relatives = [hashed.get(root)?.get(key), shipped && digests.get(root) === shipped.sha256 ? { blob: root, sectors: [], hash: shipped.hash } : null];
    for (const known of relatives) if (known && await sameUnderMask(blob, known.blob, new Set([...sectors, ...known.sectors]), ranges, signal)) return known.hash;
  }
  const both = file && file.sha256 === null && file.blob === root;
  if (shipped) {
    const proven = await provenByBlocks(blob, root, sectors, ranges, key, shipped, { signal, onProgress, named: both ? file : null });
    if (proven) {
      if (!hashed.has(root)) hashed.set(root, new Map());
      hashed.get(root).set(key, { blob, sectors, hash: shipped.hash });
    }
    // An image that is not this one hashes to something else, whatever that is.
    if (proven !== undefined) return proven ? shipped.hash : null;
  }
  const whole = both ? new Sha256() : null, runs = both ? await ownSectors(blob, sectors, signal) : [];
  const hash = new Sha256();
  let rangeIndex = 0, read = 0;
  await readWhole(both ? root : blob, signal, readInSlices === true, (bytes, offset) => {
    whole?.update(bytes);
    read = offset + bytes.length;
    putRuns(bytes, offset, runs);
    while (rangeIndex < ranges.length && ranges[rangeIndex][0] + ranges[rangeIndex][1] <= offset) rangeIndex += 1;
    hash.update(maskWindow(bytes, offset, ranges, rangeIndex));
    onProgress?.({ phase: "custom-provenance", processed: offset + bytes.length, total: blob.size });
  });
  const result = hash.hex();
  if (both && read === root.size) { file.sha256 = whole.hex(); noteImageDigest(root, file.sha256); }
  if (!hashed.has(root)) hashed.set(root, new Map());
  hashed.get(root).set(key, { blob, sectors, hash: result });
  return result;
}
