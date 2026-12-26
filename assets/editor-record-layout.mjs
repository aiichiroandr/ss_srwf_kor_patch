// The page needs the TSR record rules for scenario forms. Keep these readers
// independent of the disc editor, its image profiles and its artwork.

export const MAX_ROOT_SEGMENTS = 4096;
export const SPIRIT_SCAN_ID_MAX = 31;
export const SPIRIT_SLOT_COUNT = 6;

// The longest pilot record the editor reads: 256 bytes. Real records are 25..79 bytes in every accepted table (the 23-byte
// head, then the pair list with its terminator and padding), and the longest list the game can use at all is 7 spirit pairs
// (six slots and the dead seventh pair of one record) plus every skill id the game builds (51 in Final) plus the terminator
// pair: 23 + 2 * (7 + 51 + 1) = 141 bytes. 256 is three times the longest real record and leaves room for padding, yet the
// pair walk of one record can cost at most 116 pairs. Without a bound one record whose footprint is several MiB (a table
// of up to 8 MiB) was walked pair by pair, with a frozen object per pair, before any verdict: seconds and about half a
// gigabyte of heap. Units and weapons need no such bound: only a fixed head and a list of at most 16 entries are read.
export const MAX_PILOT_RECORD_BYTES = 256;

export class EditorError extends Error {
  constructor(code, message, options) {
    super(message, options);
    this.name = "EditorError";
    this.code = code;
    // Optional machine-readable numbers for the UI (for example how far an export overshoots its slot).
    this.details = options?.details ?? null;
  }
}

export function fail(code, message, options) {
  throw new EditorError(code, message, options);
}

export function requireRange(bytes, offset, length, label) {
  if (!(bytes instanceof Uint8Array)
    || !Number.isSafeInteger(offset)
    || !Number.isSafeInteger(length)
    || offset < 0
    || length < 0
    || offset + length > bytes.length) {
    fail("EDITOR_DATA_MALFORMED", `${label} is outside the authenticated image data.`);
  }
}

export function readU32BE(bytes, offset) {
  requireRange(bytes, offset, 4, "32-bit value");
  return (bytes[offset] * 0x1000000)
    + (bytes[offset + 1] * 0x10000)
    + (bytes[offset + 2] * 0x100)
    + bytes[offset + 3];
}

export function readI32BE(bytes, offset) {
  const value = readU32BE(bytes, offset);
  return value > 0x7fffffff ? value - 0x100000000 : value;
}

// The cells of a relative pointer table: cell i holds the distance from itself to the block it points at. The first cell is the
// size of the table (the first block follows it, so it is a multiple of 4 and gives the number of cells), and every cell
// points into the data behind the table. Several cells may point at one block (the aliases of a table) and the blocks may
// come in any order, so nothing else is required of the pointers.
export function parseRelativeOffsets(bytes) {
  if (!(bytes instanceof Uint8Array) || bytes.length < 4) {
    fail("EDITOR_TSR_STRUCTURE_UNSUPPORTED", "TSR.BIN has no relative segment table.");
  }
  const firstTarget = readI32BE(bytes, 0);
  if (firstTarget < 4 || firstTarget > bytes.length || firstTarget % 4 !== 0) {
    fail("EDITOR_TSR_STRUCTURE_UNSUPPORTED", "TSR.BIN has an invalid relative segment table.");
  }
  const count = firstTarget / 4;
  if (count > MAX_ROOT_SEGMENTS) {
    fail("EDITOR_TSR_STRUCTURE_UNSUPPORTED", "TSR.BIN contains too many relative segments.");
  }
  const offsets = [];
  for (let index = 0; index < count; index += 1) {
    const cellOffset = index * 4;
    const target = cellOffset + readI32BE(bytes, cellOffset);
    if (target < firstTarget || target >= bytes.length) {
      fail("EDITOR_TSR_STRUCTURE_UNSUPPORTED", "TSR.BIN contains an invalid relative segment pointer.");
    }
    offsets.push(target);
  }
  return offsets;
}

export function dataRecordOffsets(data, minimumLength, maximumLength = Number.POSITIVE_INFINITY) {
  const offsets = parseRelativeOffsets(data);
  const unique = [...new Set(offsets)].sort((a, b) => a - b);
  const endByStart = new Map(unique.map((start, index) => [start, unique[index + 1] ?? data.length]));
  const records = [];
  const seen = new Set();
  for (let recordIndex = 1; recordIndex < offsets.length; recordIndex += 1) {
    const start = offsets[recordIndex];
    if (seen.has(start)) continue;
    seen.add(start);
    if (start + minimumLength > endByStart.get(start)) {
      fail("EDITOR_TSR_STRUCTURE_UNSUPPORTED", "A TSR record is shorter than its numeric layout.");
    }
    if (endByStart.get(start) - start > maximumLength) {
      fail("EDITOR_TSR_STRUCTURE_UNSUPPORTED", "A TSR record is longer than any real record of its table.");
    }
    records.push({ recordIndex, start, end: endByStart.get(start) });
  }
  // Pointer cells that share a record with an earlier listed (or reserved) cell: pilots 0,1,312..319 and weapons 0,1.
  const sharedBy = new Map();
  for (let cell = 0; cell < offsets.length; cell += 1) {
    if (!sharedBy.has(offsets[cell])) sharedBy.set(offsets[cell], []);
    sharedBy.get(offsets[cell]).push(cell);
  }
  const aliases = [];
  const groups = new Map();
  for (const cells of sharedBy.values()) {
    if (cells.length < 2) continue;
    const owner = cells.find((cell) => cell >= 1) ?? cells[0];
    groups.set(owner, cells.slice());
    for (const cell of cells) if (cell !== owner && cell >= 1) aliases.push({ recordIndex: cell, aliasOf: owner });
  }
  aliases.sort((left, right) => left.recordIndex - right.recordIndex);
  // `groups`: owner id -> every pointer cell (including the reserved cell 0) that shares the owner's physical record.
  return { offsets, records, aliases, groups };
}

// Walks pairs from `from` up to the first pair whose id is 0. That pair is the terminator: its level byte is 0 for
// 00 00 and 1 for the 00 01 marker. Everything after it up to `end` must be zero padding for the tail to be closed.
export function walkPilotPairs(data, from, end) {
  // the table readers have refused such a record already; this is for a caller that walks a range of its own
  if (end - from > MAX_PILOT_RECORD_BYTES) {
    fail("EDITOR_TSR_STRUCTURE_UNSUPPORTED", "A pilot record is longer than any real pilot record.");
  }
  const pairs = [];
  let cursor = from;
  let terminator = null;
  while (cursor + 1 < end) {
    const id = data[cursor];
    if (id === 0) {
      terminator = Object.freeze({ offset: cursor, level: data[cursor + 1] });
      cursor += 2;
      break;
    }
    pairs.push(Object.freeze({ offset: cursor, id, level: data[cursor + 1] }));
    cursor += 2;
  }
  let paddingZero = terminator !== null;
  if (terminator) {
    for (let index = cursor; index < end; index += 1) if (data[index] !== 0) paddingZero = false;
  }
  return { pairs, terminator, paddingBytes: terminator ? end - cursor : 0, paddingZero };
}

// Cells 308..311 of every accepted table are head-less list templates for the two hero slots: six spirit-range
// pairs, then skill pairs, then 00 00 and zero padding, starting at record+0 with no 23-byte head. They are not
// pilots and must never be shown or written as ordinary pilot records.
export function isTailOnlyBlock(data, start, end) {
  const walk = walkPilotPairs(data, start, end);
  if (!walk.terminator || walk.terminator.level !== 0 || !walk.paddingZero) return false;
  if (walk.pairs.length < SPIRIT_SLOT_COUNT) return false;
  return walk.pairs.every(({ id }, index) => (id <= SPIRIT_SCAN_ID_MAX) === (index < SPIRIT_SLOT_COUNT));
}
