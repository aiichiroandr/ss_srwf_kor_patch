import assert from "node:assert/strict";
import { openAsBlob } from "node:fs";
import { mkdtemp, open, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";

import {
  DiscSourceError,
  PINNED_DISC_SETS,
  SRWF_REV_B_CUE_NAME,
  SRWF_REV_B_MERGED_SIZE,
  SRWF_REV_B_TRACKS,
  discSetForExpectedSize,
  normalizeSelectedSource,
  normalizeSourceDirectory,
  parsePinnedCue,
  parseSrwfRevBCue,
} from "../assets/disc-source.mjs";

const FINAL_DISC_SET = PINNED_DISC_SETS[1];
const FINAL_10M_CANONICAL = FINAL_DISC_SET.cueRepresentations[0];
const FINAL_10M_CUE_ALIAS = FINAL_DISC_SET.cueRepresentations[1];
const FINAL_10M_TRANSFORM = Object.freeze({ leadingZeroBytes: 20, trimEndBytes: 20 });

function cueText({ trailing = "\r\n", track2Mode = "MODE2/2352", track3Index = "00:02:00" } = {}) {
  return [
    "CATALOG 0000000000000",
    `FILE "${SRWF_REV_B_TRACKS[0].name}" BINARY`,
    "  TRACK 01 MODE1/2352",
    "    INDEX 01 00:00:00",
    `FILE "${SRWF_REV_B_TRACKS[1].name}" BINARY`,
    `  TRACK 02 ${track2Mode}`,
    "    INDEX 00 00:00:00",
    "    INDEX 01 00:03:00",
    `FILE "${SRWF_REV_B_TRACKS[2].name}" BINARY`,
    "  TRACK 03 AUDIO",
    "    INDEX 00 00:00:00",
    `    INDEX 01 ${track3Index}`,
  ].join("\r\n") + trailing;
}

function pinnedCueText(
  discSet,
  {
    track2Mode = null,
    track3Index = null,
    representation = null,
  } = {},
) {
  const trackNames = representation?.trackNames ?? discSet.tracks.map((track) => track.name);
  const lines = ["CATALOG 0000000000000"];
  for (let trackIndex = 0; trackIndex < discSet.tracks.length; trackIndex += 1) {
    const track = discSet.tracks[trackIndex];
    lines.push(`FILE "${trackNames[trackIndex]}" BINARY`);
    const mode = track.number === 2 && track2Mode !== null ? track2Mode : track.mode;
    lines.push(`  TRACK ${String(track.number).padStart(2, "0")} ${mode}`);
    for (const [indexNumber, timestamp] of track.indexes) {
      const stamp = track.number === 3 && indexNumber === 1 && track3Index !== null
        ? track3Index
        : timestamp;
      lines.push(`    INDEX ${String(indexNumber).padStart(2, "0")} ${stamp}`);
    }
  }
  return lines.join("\r\n") + "\r\n";
}

async function sparseFile(directory, name, size, fill = 0, writes = []) {
  const path = join(directory, name);
  const descriptor = await open(path, "w");
  try {
    await descriptor.truncate(size);
    if (size > 0) {
      await descriptor.write(Uint8Array.of(fill), 0, 1, 0);
    }
    for (const [offset, bytes] of writes) {
      await descriptor.write(Uint8Array.from(bytes), 0, bytes.length, offset);
    }
  } finally {
    await descriptor.close();
  }
  return new File([await openAsBlob(path)], name);
}

function fileHandle(file) {
  return Object.freeze({
    kind: "file",
    name: file.name,
    async getFile() {
      return file;
    },
  });
}

function directoryHandle(entries, { name = "source", readError = null } = {}) {
  return Object.freeze({
    kind: "directory",
    name,
    async *entries() {
      if (readError) {
        throw readError;
      }
      for (const entry of entries) {
        yield [entry.name, entry];
      }
    },
  });
}

async function expectDiscError(promise, code) {
  await assert.rejects(promise, (error) => {
    assert.ok(error instanceof DiscSourceError);
    assert.equal(error.code, code);
    return true;
  });
}

test("strict Rev B CUE parser accepts the exact Redump three-track layout", () => {
  const parsed = parseSrwfRevBCue(cueText());
  assert.equal(parsed.format, "cue-bin");
  assert.deepEqual(parsed.referencedNames, SRWF_REV_B_TRACKS.map((track) => track.name));
  assert.equal(new TextEncoder().encode(cueText()).byteLength, 418);
});

test("strict Rev B CUE parser rejects changed modes, timings, paths, and extra commands", () => {
  assert.throws(
    () => parseSrwfRevBCue(cueText({ track2Mode: "MODE1/2352" })),
    (error) => error.code === "CUE_TRACK_MISMATCH",
  );
  assert.throws(
    () => parseSrwfRevBCue(cueText({ track3Index: "00:03:00" })),
    (error) => error.code === "CUE_INDEX_MISMATCH",
  );
  assert.throws(
    () => parseSrwfRevBCue(cueText().replace(SRWF_REV_B_TRACKS[0].name, `sub/${SRWF_REV_B_TRACKS[0].name}`)),
    (error) => error.code === "CUE_FILE_MISMATCH",
  );
  assert.throws(
    () => parseSrwfRevBCue(`${cueText()}REM unsupported\r\n`),
    (error) => error.code === "CUE_LAYOUT_INVALID",
  );
});

test("pinned disc sets keep one Final profile with exact 11M and 10M representations", () => {
  assert.equal(discSetForExpectedSize(SRWF_REV_B_MERGED_SIZE), PINNED_DISC_SETS[0]);
  assert.equal(discSetForExpectedSize(520_408_224), FINAL_DISC_SET);
  assert.equal(
    discSetForExpectedSize(520_408_224, FINAL_DISC_SET.profileId),
    FINAL_DISC_SET,
  );
  assert.equal(PINNED_DISC_SETS.length, 2);
  assert.equal(discSetForExpectedSize(520_408_224, "unknown-profile"), null);
  assert.equal(discSetForExpectedSize(520_408_223), null);

  assert.equal(FINAL_DISC_SET.gameId, "srwf-final");
  assert.equal(
    FINAL_DISC_SET.profileId,
    "saturn-jp-stock-track01-mode1-2352-ff7192ab",
  );
  assert.equal(
    FINAL_DISC_SET.cueName,
    "Super Robot Taisen F - Kanketsu-hen (Japan) (Rev A) (11M).cue",
  );
  assert.equal(FINAL_DISC_SET.mergedSize, 520_408_224);
  assert.deepEqual(
    FINAL_DISC_SET.tracks.map((track) => [track.number, track.mode, track.size]),
    [
      [1, "MODE1/2352", 180_607_728],
      [2, "MODE2/2352", 335_919_696],
      [3, "AUDIO", 3_880_800],
    ],
  );
  assert.deepEqual(FINAL_DISC_SET.tracks[0].indexes, [[1, "00:00:00"]]);
  assert.deepEqual(FINAL_DISC_SET.tracks[1].indexes, [[0, "00:00:00"], [1, "00:03:00"]]);
  assert.deepEqual(FINAL_DISC_SET.tracks[2].indexes, [[0, "00:00:00"], [1, "00:02:00"]]);
  assert.deepEqual(FINAL_10M_CANONICAL, {
    cueName: "Super Robot Taisen F - Kanketsu-hen (Japan) (Rev A) (10M).cue",
    mergedName: "Super Robot Taisen F - Kanketsu-hen (Japan) (Rev A) (10M).bin",
    trackNames: [
      "Super Robot Taisen F - Kanketsu-hen (Japan) (Rev A) (10M) (Track 1).bin",
      "Super Robot Taisen F - Kanketsu-hen (Japan) (Rev A) (10M) (Track 2).bin",
      "Super Robot Taisen F - Kanketsu-hen (Japan) (Rev A) (10M) (Track 3).bin",
    ],
    track3Transform: FINAL_10M_TRANSFORM,
  });
  assert.deepEqual(FINAL_10M_CUE_ALIAS, {
    cueName: "Super Robot Taisen F Kanketsuhen (Japan) (Rev A) (10M).cue",
    mergedName: "Super Robot Taisen F Kanketsuhen (Japan) (Rev A) (10M).bin",
    trackNames: [
      "Super Robot Taisen F Kanketsuhen (Japan) (Rev A) (10M) (Track 1).bin",
      "Super Robot Taisen F Kanketsuhen (Japan) (Rev A) (10M) (Track 2).bin",
      "Super Robot Taisen F Kanketsuhen (Japan) (Rev A) (10M) (Track 3).bin",
    ],
    track3Transform: FINAL_10M_TRANSFORM,
  });
});

test("strict pinned CUE parser accepts the exact Final Rev A layout", () => {
  const parsed = parsePinnedCue(pinnedCueText(FINAL_DISC_SET), FINAL_DISC_SET);
  assert.equal(parsed.format, "cue-bin");
  assert.equal(parsed.track3Transform, null);
  assert.deepEqual(parsed.referencedNames, FINAL_DISC_SET.tracks.map((track) => track.name));
});

test("strict pinned CUE parser accepts canonical and 454-byte Android Final 10M names", () => {
  const canonicalCue = pinnedCueText(
    FINAL_DISC_SET,
    { representation: FINAL_10M_CANONICAL },
  );
  assert.equal(new TextEncoder().encode(canonicalCue).byteLength, 463);
  const canonical = parsePinnedCue(canonicalCue, FINAL_DISC_SET);
  assert.equal(canonical.cueName, FINAL_10M_CANONICAL.cueName);
  assert.equal(canonical.mergedName, FINAL_10M_CANONICAL.mergedName);
  assert.deepEqual(canonical.referencedNames, FINAL_10M_CANONICAL.trackNames);
  assert.deepEqual(canonical.track3Transform, FINAL_10M_TRANSFORM);

  const cue = pinnedCueText(
    FINAL_DISC_SET,
    { representation: FINAL_10M_CUE_ALIAS },
  );
  assert.equal(new TextEncoder().encode(cue).byteLength, 454);
  const parsed = parsePinnedCue(cue, FINAL_DISC_SET);
  assert.equal(parsed.format, "cue-bin");
  assert.equal(parsed.cueName, FINAL_10M_CUE_ALIAS.cueName);
  assert.equal(parsed.mergedName, FINAL_10M_CUE_ALIAS.mergedName);
  assert.deepEqual(parsed.referencedNames, FINAL_10M_CUE_ALIAS.trackNames);
  assert.deepEqual(parsed.track3Transform, FINAL_10M_TRANSFORM);
});

test("strict pinned CUE parser rejects F Rev B content and altered Final commands", () => {
  assert.throws(
    () => parsePinnedCue(cueText(), FINAL_DISC_SET),
    (error) => error.code === "CUE_FILE_MISMATCH",
  );
  assert.throws(
    () => parsePinnedCue(pinnedCueText(FINAL_DISC_SET, { track2Mode: "MODE1/2352" }), FINAL_DISC_SET),
    (error) => error.code === "CUE_TRACK_MISMATCH",
  );
  assert.throws(
    () => parsePinnedCue(pinnedCueText(FINAL_DISC_SET, { track3Index: "00:03:00" }), FINAL_DISC_SET),
    (error) => error.code === "CUE_INDEX_MISMATCH",
  );
});

test("strict pinned CUE parser rejects mixed Final 10M basename sets", () => {
  const mixedBasenames = pinnedCueText(
    FINAL_DISC_SET,
    { representation: FINAL_10M_CUE_ALIAS },
  ).replace(FINAL_10M_CUE_ALIAS.trackNames[2], FINAL_10M_CANONICAL.trackNames[2]);
  assert.throws(
    () => parsePinnedCue(mixedBasenames, FINAL_DISC_SET),
    (error) => error.code === "CUE_FILE_MISMATCH",
  );
});

test("directory discovery merges the Final Rev A CUE/BIN set into the pinned image", async () => {
  const directory = await mkdtemp(join(tmpdir(), "srwfin-disc-directory-cue-"));
  try {
    const cue = new File([pinnedCueText(FINAL_DISC_SET)], FINAL_DISC_SET.cueName);
    const tracks = await Promise.all(FINAL_DISC_SET.tracks.map(
      (track, index) => sparseFile(directory, track.name, track.size, index + 1),
    ));
    const selectedDirectory = directoryHandle([
      fileHandle(tracks[1]),
      fileHandle(cue),
      fileHandle(tracks[2]),
      fileHandle(tracks[0]),
    ]);

    const normalized = await normalizeSourceDirectory(
      selectedDirectory,
      FINAL_DISC_SET.mergedSize,
      FINAL_DISC_SET.profileId,
    );
    assert.equal(normalized.format, "cue-bin");
    assert.equal(normalized.directoryHandle, selectedDirectory);
    assert.equal(normalized.displayName, FINAL_DISC_SET.cueName);
    assert.equal(normalized.blob.size, FINAL_DISC_SET.mergedSize);
    assert.equal(normalized.blob.name, FINAL_DISC_SET.mergedName);
    assert.deepEqual(
      normalized.trackFiles.map((file) => file.name),
      FINAL_DISC_SET.tracks.map((track) => track.name),
    );

    const boundaries = [
      0,
      FINAL_DISC_SET.tracks[0].size,
      FINAL_DISC_SET.tracks[0].size + FINAL_DISC_SET.tracks[1].size,
    ];
    for (let index = 0; index < boundaries.length; index += 1) {
      const byte = new Uint8Array(
        await normalized.blob.slice(boundaries[index], boundaries[index] + 1).arrayBuffer(),
      );
      assert.equal(byte[0], index + 1, `Final track ${index + 1} begins at its canonical merged offset`);
    }
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

test("directory discovery converts the 454-byte Android Final 10M set to canonical 11M bytes", async () => {
  const directory = await mkdtemp(join(tmpdir(), "srwfin-disc-directory-10m-cue-"));
  try {
    const cue = new File(
      [pinnedCueText(FINAL_DISC_SET, { representation: FINAL_10M_CUE_ALIAS })],
      FINAL_10M_CUE_ALIAS.cueName,
    );
    const tracks = await Promise.all(FINAL_DISC_SET.tracks.map(
      (track, index) => sparseFile(
        directory,
        FINAL_10M_CUE_ALIAS.trackNames[index],
        track.size,
        index + 1,
        index === 2
          ? [[track.size - 21, [0x44]]]
          : [],
      ),
    ));
    let fullTrackReadCalls = 0;
    for (const track of tracks) {
      Object.defineProperties(track, {
        arrayBuffer: {
          value() {
            fullTrackReadCalls += 1;
            throw new Error("normalization must not materialize a full track");
          },
        },
        stream: {
          value() {
            fullTrackReadCalls += 1;
            throw new Error("normalization must not open a full track stream");
          },
        },
      });
    }
    const selectedDirectory = directoryHandle([
      fileHandle(tracks[1]),
      fileHandle(cue),
      fileHandle(tracks[2]),
      fileHandle(tracks[0]),
    ]);

    const normalized = await normalizeSourceDirectory(
      selectedDirectory,
      FINAL_DISC_SET.mergedSize,
      FINAL_DISC_SET.profileId,
    );
    assert.equal(normalized.format, "cue-bin");
    assert.equal(normalized.displayName, FINAL_10M_CUE_ALIAS.cueName);
    assert.equal(normalized.blob.size, FINAL_DISC_SET.mergedSize);
    assert.equal(normalized.blob.name, FINAL_DISC_SET.mergedName);
    assert.deepEqual(
      normalized.trackFiles.map((file) => file.name),
      FINAL_10M_CUE_ALIAS.trackNames,
    );
    assert.equal(fullTrackReadCalls, 0);

    const track3Boundary = FINAL_DISC_SET.tracks[0].size + FINAL_DISC_SET.tracks[1].size;
    const sampleOffsets = [
      [track3Boundary, 0],
      [track3Boundary + 19, 0],
      [track3Boundary + 20, 3],
      [FINAL_DISC_SET.mergedSize - 1, 0x44],
    ];
    for (const [offset, expectedByte] of sampleOffsets) {
      const byte = new Uint8Array(
        await normalized.blob.slice(offset, offset + 1).arrayBuffer(),
      );
      assert.equal(byte[0], expectedByte, `normalized byte at ${offset}`);
    }
    assert.equal(fullTrackReadCalls, 0);
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

test("Final 10M conversion rejects a nonzero discarded Track 3 tail", async () => {
  const directory = await mkdtemp(join(tmpdir(), "srwfin-disc-directory-10m-tail-"));
  try {
    const cue = new File(
      [pinnedCueText(FINAL_DISC_SET, { representation: FINAL_10M_CUE_ALIAS })],
      FINAL_10M_CUE_ALIAS.cueName,
    );
    const tracks = await Promise.all(FINAL_DISC_SET.tracks.map(
      (track, index) => sparseFile(
        directory,
        FINAL_10M_CUE_ALIAS.trackNames[index],
        track.size,
        index + 1,
        index === 2 ? [[track.size - 1, [0x01]]] : [],
      ),
    ));
    await expectDiscError(
      normalizeSelectedSource(
        [fileHandle(cue), ...tracks.map(fileHandle)],
        FINAL_DISC_SET.mergedSize,
        FINAL_DISC_SET.profileId,
      ),
      "SOURCE_PROFILE_UNSUPPORTED",
    );
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

test("directory discovery accepts canonical Final 10M names under the ff7192 profile only", async () => {
  const directory = await mkdtemp(join(tmpdir(), "srwfin-disc-directory-10m-canonical-"));
  try {
    const cue = new File(
      [pinnedCueText(FINAL_DISC_SET, { representation: FINAL_10M_CANONICAL })],
      FINAL_10M_CANONICAL.cueName,
    );
    const tracks = await Promise.all(FINAL_DISC_SET.tracks.map(
      (track, index) => sparseFile(
        directory,
        FINAL_10M_CANONICAL.trackNames[index],
        track.size,
        index + 1,
      ),
    ));
    const selectedDirectory = directoryHandle([
      fileHandle(cue),
      fileHandle(tracks[2]),
      fileHandle(tracks[0]),
      fileHandle(tracks[1]),
    ]);

    const normalized = await normalizeSourceDirectory(
      selectedDirectory,
      FINAL_DISC_SET.mergedSize,
      FINAL_DISC_SET.profileId,
    );
    assert.equal(normalized.displayName, FINAL_10M_CANONICAL.cueName);
    assert.equal(normalized.blob.name, FINAL_DISC_SET.mergedName);
    assert.deepEqual(
      normalized.trackFiles.map((file) => file.name),
      FINAL_10M_CANONICAL.trackNames,
    );

    await expectDiscError(
      normalizeSourceDirectory(
        selectedDirectory,
        FINAL_DISC_SET.mergedSize,
        "saturn-jp-stock-track01-mode1-2352-b94fec3e",
      ),
      "SOURCE_PROFILE_UNSUPPORTED",
    );
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

test("directory discovery rejects a mixed canonical and Android Final 10M set", async () => {
  const directory = await mkdtemp(join(tmpdir(), "srwfin-disc-directory-10m-mixed-"));
  try {
    const canonicalCue = new File(
      [pinnedCueText(FINAL_DISC_SET, { representation: FINAL_10M_CANONICAL })],
      FINAL_10M_CANONICAL.cueName,
    );
    const aliasTracks = await Promise.all(FINAL_DISC_SET.tracks.map(
      (track, index) => sparseFile(
        directory,
        FINAL_10M_CUE_ALIAS.trackNames[index],
        track.size,
      ),
    ));
    await expectDiscError(
      normalizeSourceDirectory(
        directoryHandle([fileHandle(canonicalCue), ...aliasTracks.map(fileHandle)]),
        FINAL_DISC_SET.mergedSize,
        FINAL_DISC_SET.profileId,
      ),
      "SOURCE_SET_NOT_FOUND",
    );
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

test("normalizer orders selected tracks by CUE without reading 579 MB into JavaScript memory", async () => {
  const directory = await mkdtemp(join(tmpdir(), "srwf-disc-source-"));
  try {
    const cue = new File([cueText()], SRWF_REV_B_CUE_NAME);
    const tracks = await Promise.all(SRWF_REV_B_TRACKS.map(
      (track, index) => sparseFile(directory, track.name, track.size, index + 1),
    ));
    const handles = [fileHandle(tracks[2]), fileHandle(cue), fileHandle(tracks[0]), fileHandle(tracks[1])];

    const normalized = await normalizeSelectedSource(handles, SRWF_REV_B_MERGED_SIZE);
    assert.equal(normalized.format, "cue-bin");
    assert.equal(normalized.fileCount, 4);
    assert.equal(normalized.displayName, SRWF_REV_B_CUE_NAME);
    assert.equal(normalized.anchorHandle.name, SRWF_REV_B_CUE_NAME);
    assert.equal(normalized.blob.size, SRWF_REV_B_MERGED_SIZE);
    assert.deepEqual(normalized.trackFiles.map((file) => file.name), SRWF_REV_B_TRACKS.map((track) => track.name));

    const boundaries = [
      0,
      SRWF_REV_B_TRACKS[0].size,
      SRWF_REV_B_TRACKS[0].size + SRWF_REV_B_TRACKS[1].size,
    ];
    for (let index = 0; index < boundaries.length; index += 1) {
      const byte = new Uint8Array(await normalized.blob.slice(boundaries[index], boundaries[index] + 1).arrayBuffer());
      assert.equal(byte[0], index + 1, `track ${index + 1} begins at its canonical merged offset`);
    }
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

test("normalizer fails closed on a wrong track size, missing file, wrong name, and wrong release size", async () => {
  const directory = await mkdtemp(join(tmpdir(), "srwf-disc-source-fail-"));
  try {
    const cue = new File([cueText()], SRWF_REV_B_CUE_NAME);
    const tracks = await Promise.all(SRWF_REV_B_TRACKS.map(
      (track) => sparseFile(directory, track.name, track.size),
    ));
    const shortTrack3 = await sparseFile(directory, `short-${tracks[2].name}`, tracks[2].size - 1);
    Object.defineProperty(shortTrack3, "name", { value: tracks[2].name });
    await expectDiscError(
      normalizeSelectedSource(
        [fileHandle(cue), fileHandle(tracks[0]), fileHandle(tracks[1]), fileHandle(shortTrack3)],
        SRWF_REV_B_MERGED_SIZE,
      ),
      "TRACK_SIZE_MISMATCH",
    );
    await expectDiscError(
      normalizeSelectedSource([fileHandle(cue), fileHandle(tracks[0]), fileHandle(tracks[1])], SRWF_REV_B_MERGED_SIZE),
      "SOURCE_FILE_COUNT_INVALID",
    );
    await expectDiscError(
      normalizeSelectedSource(
        [fileHandle(new File([cueText()], "renamed.cue")), ...tracks.map(fileHandle)],
        SRWF_REV_B_MERGED_SIZE,
      ),
      "CUE_NAME_MISMATCH",
    );
    await expectDiscError(
      normalizeSelectedSource([fileHandle(cue), ...tracks.map(fileHandle)], SRWF_REV_B_MERGED_SIZE - 1),
      "SOURCE_PROFILE_UNSUPPORTED",
    );
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

test("single raw BIN/IMG/ISO path remains supported and size gated", async () => {
  for (const name of ["stock.img", "stock.bin", "raw-sectors.iso"]) {
    const file = new File([new Uint8Array(32)], name);
    const normalized = await normalizeSelectedSource([fileHandle(file)], 32);
    assert.equal(normalized.format, "raw");
    assert.equal(normalized.blob, file);
    assert.equal(normalized.anchorHandle.name, name);
  }
  const file = new File([new Uint8Array(31)], "stock.img");
  await expectDiscError(normalizeSelectedSource([fileHandle(file)], 32), "SOURCE_SIZE_MISMATCH");
});

test("single Final raw input stays identity-only and known 10M merged names fail closed", async () => {
  const directory = await mkdtemp(join(tmpdir(), "srwfin-disc-raw-profile-"));
  try {
    const canonical11M = await sparseFile(
      directory,
      FINAL_DISC_SET.mergedName,
      FINAL_DISC_SET.mergedSize,
      0x11,
    );
    const normalized = await normalizeSelectedSource(
      [fileHandle(canonical11M)],
      FINAL_DISC_SET.mergedSize,
      FINAL_DISC_SET.profileId,
    );
    assert.equal(normalized.format, "raw");
    assert.equal(normalized.blob, canonical11M);

    for (const representation of [FINAL_10M_CANONICAL, FINAL_10M_CUE_ALIAS]) {
      const raw10M = await sparseFile(
        directory,
        representation.mergedName,
        FINAL_DISC_SET.mergedSize,
      );
      await expectDiscError(
        normalizeSelectedSource(
          [fileHandle(raw10M)],
          FINAL_DISC_SET.mergedSize,
          FINAL_DISC_SET.profileId,
        ),
        "SOURCE_PROFILE_UNSUPPORTED",
      );
    }
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

test("directory discovery accepts an unordered pinned CUE/BIN set without descending", async () => {
  const directory = await mkdtemp(join(tmpdir(), "srwf-disc-directory-cue-"));
  try {
    const cue = new File([cueText()], SRWF_REV_B_CUE_NAME);
    const tracks = await Promise.all(SRWF_REV_B_TRACKS.map(
      (track, index) => sparseFile(directory, track.name, track.size, index + 1),
    ));
    const priorOutput = await sparseFile(directory, "previous-patched.bin", SRWF_REV_B_MERGED_SIZE, 9);
    let nestedRead = false;
    const nestedDirectory = Object.freeze({
      kind: "directory",
      name: "unrelated-subfolder",
      async *entries() {
        nestedRead = true;
        throw new Error("must not descend");
      },
    });
    const selectedDirectory = directoryHandle([
      nestedDirectory,
      fileHandle(tracks[2]),
      fileHandle(priorOutput),
      fileHandle(cue),
      fileHandle(tracks[0]),
      fileHandle(tracks[1]),
    ]);

    const normalized = await normalizeSourceDirectory(selectedDirectory, SRWF_REV_B_MERGED_SIZE);
    assert.equal(normalized.format, "cue-bin");
    assert.equal(normalized.directoryHandle, selectedDirectory);
    assert.equal(normalized.displayName, SRWF_REV_B_CUE_NAME);
    assert.deepEqual(normalized.trackFiles.map((file) => file.name), SRWF_REV_B_TRACKS.map((track) => track.name));
    assert.equal(nestedRead, false);
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

test("directory discovery accepts one exact-size IMG/BIN and ignores unrelated files", async () => {
  for (const rawName of ["stock.img", "stock.bin"]) {
    const raw = new File([new Uint8Array(32)], rawName);
    const selectedDirectory = directoryHandle([
      fileHandle(new File(["notes"], "readme.txt")),
      fileHandle(raw),
    ]);
    const normalized = await normalizeSourceDirectory(selectedDirectory, 32);
    assert.equal(normalized.format, "raw");
    assert.equal(normalized.blob, raw);
    assert.equal(normalized.directoryHandle, selectedDirectory);
  }
});

test("directory discovery ignores fixed and legacy generated patch BINs beside one raw source", async () => {
  for (const outputName of [
    "SRWF-KOR-20260814-v0.1.bin",
    "SRWF-KOR-20260814-v0.1.1.bin",
    "SRWF-KOR-20260815-v0.1.2.bin",
    "SRWFIN-KOR-20260814-v0.1.bin",
    "SRWFIN-KOR-20260815-v0.1.2.bin",
    "SRWF-KOR-20260814-v0.1-0123456789abcdef01234567.bin",
    "SRWF-KOR-20260814-v0.1.1-0123456789abcdef01234567.bin",
    "SRWF-KOR-20260815-v0.1.2-0123456789abcdef01234567.bin",
    "SRWFIN-KOR-20260814-v0.1-0123456789abcdef01234567.bin",
    "SRWFIN-KOR-20260815-v0.1.2-0123456789abcdef01234567.bin",
  ]) {
    const source = new File([new Uint8Array(32)], "stock.img");
    const priorOutput = new File([new Uint8Array(32)], outputName);
    const selectedDirectory = directoryHandle([
      fileHandle(priorOutput),
      fileHandle(source),
    ]);
    const normalized = await normalizeSourceDirectory(selectedDirectory, 32);
    assert.equal(normalized.format, "raw");
    assert.equal(normalized.blob, source);
  }
});

test('campaign folder discovery can include an accepted patch filename without changing stock discovery defaults', async () => {
  const file=new File([new Uint8Array(32)],'SRWF-KOR-20260928-v0.5.bin');
  const directory=directoryHandle([fileHandle(file)]);
  await expectDiscError(normalizeSourceDirectory(directory,32),'SOURCE_SET_NOT_FOUND');
  const found=await normalizeSourceDirectory(directory,32,undefined,{includeGeneratedOutputs:true});
  assert.equal(found.blob,file);
  await expectDiscError(normalizeSourceDirectory(directoryHandle([fileHandle(file),fileHandle(new File([new Uint8Array(32)],'other.bin'))]),32,undefined,{includeGeneratedOutputs:true}),'SOURCE_SET_AMBIGUOUS');
});

test("directory discovery rejects ambiguous full-size raw candidates without a pinned CUE set", async () => {
  const first = new File([new Uint8Array(32)], "first.img");
  const second = new File([new Uint8Array(32)], "second.bin");
  await expectDiscError(
    normalizeSourceDirectory(directoryHandle([fileHandle(first), fileHandle(second)]), 32),
    "SOURCE_SET_AMBIGUOUS",
  );
});

test("directory discovery caps entries and rejects duplicate casefolded file names", async () => {
  const tooMany = Array.from({ length: 65 }, (_, index) => (
    fileHandle(new File([Uint8Array.of(index)], `entry-${index}.txt`))
  ));
  await expectDiscError(
    normalizeSourceDirectory(directoryHandle(tooMany), 32),
    "SOURCE_DIRECTORY_TOO_MANY_ENTRIES",
  );

  const first = fileHandle(new File([new Uint8Array(32)], "Stock.img"));
  const second = fileHandle(new File([new Uint8Array(32)], "stock.IMG"));
  await expectDiscError(
    normalizeSourceDirectory(directoryHandle([first, second]), 32),
    "SOURCE_NAME_DUPLICATE",
  );
});

test("directory discovery rejects cooked ISO/CHD, no match, invalid handles, and read failures", async () => {
  for (const name of ["cooked.iso", "compressed.chd"]) {
    await expectDiscError(
      normalizeSourceDirectory(directoryHandle([fileHandle(new File([new Uint8Array(32)], name))]), 32),
      "SOURCE_FORMAT_UNSUPPORTED",
    );
  }
  await expectDiscError(
    normalizeSourceDirectory(directoryHandle([fileHandle(new File([new Uint8Array(31)], "wrong-size.img"))]), 32),
    "SOURCE_SET_NOT_FOUND",
  );
  await expectDiscError(normalizeSourceDirectory(null, 32), "SOURCE_DIRECTORY_INVALID");
  await expectDiscError(
    normalizeSourceDirectory(directoryHandle([], { readError: new DOMException("denied", "NotAllowedError") }), 32),
    "SOURCE_DIRECTORY_READ_FAILED",
  );
});

test("a complete CUE/BIN set wins without opening other raw BINs in the folder", async () => {
  const directory = await mkdtemp(join(tmpdir(), "srwf-disc-directory-unread-"));
  try {
    const cue = new File([cueText()], SRWF_REV_B_CUE_NAME);
    const tracks = await Promise.all(SRWF_REV_B_TRACKS.map(
      (track, index) => sparseFile(directory, track.name, track.size, index + 1),
    ));
    // e.g. a cloud placeholder that cannot be read: it must not block the set.
    const unreadable = Object.freeze({
      kind: "file",
      name: "cloud-placeholder.bin",
      async getFile() { throw new DOMException("offline", "NotReadableError"); },
    });
    const normalized = await normalizeSourceDirectory(directoryHandle([
      unreadable, fileHandle(cue), ...tracks.map(fileHandle),
    ]), SRWF_REV_B_MERGED_SIZE);
    assert.equal(normalized.format, "cue-bin");
    // Without a CUE set the same file is still a read failure.
    await expectDiscError(
      normalizeSourceDirectory(directoryHandle([unreadable]), SRWF_REV_B_MERGED_SIZE),
      "SOURCE_FILE_READ_FAILED",
    );
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

test("a merged Final 10M BIN beside the 11M BIN is not a second candidate", async () => {
  const directory = await mkdtemp(join(tmpdir(), "srwfin-disc-10m-beside-11m-"));
  try {
    const raw11M = await sparseFile(directory, FINAL_DISC_SET.mergedName, FINAL_DISC_SET.mergedSize, 0x11);
    const raw10M = await sparseFile(directory, FINAL_10M_CANONICAL.mergedName, FINAL_DISC_SET.mergedSize);
    const normalized = await normalizeSourceDirectory(
      directoryHandle([fileHandle(raw10M), fileHandle(raw11M)]),
      FINAL_DISC_SET.mergedSize,
      FINAL_DISC_SET.profileId,
    );
    assert.equal(normalized.format, "raw");
    assert.equal(normalized.blob.name, FINAL_DISC_SET.mergedName);
    // Only the 10M merged BIN: keep the existing "10M needs its CUE and tracks" answer.
    await expectDiscError(
      normalizeSourceDirectory(directoryHandle([fileHandle(raw10M)]), FINAL_DISC_SET.mergedSize, FINAL_DISC_SET.profileId),
      "SOURCE_PROFILE_UNSUPPORTED",
    );
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

test("an unreadable CUE is a read failure, not an encoding error", async () => {
  const directory = await mkdtemp(join(tmpdir(), "srwf-disc-cue-read-"));
  try {
    const tracks = await Promise.all(SRWF_REV_B_TRACKS.map(
      (track, index) => sparseFile(directory, track.name, track.size, index + 1),
    ));
    const cue = new File([cueText()], SRWF_REV_B_CUE_NAME);
    const unreadableCue = Object.freeze({
      kind: "file",
      name: cue.name,
      async getFile() {
        return Object.assign(Object.create(File.prototype), {
          name: cue.name, size: cue.size, type: "",
          arrayBuffer: async () => { throw new DOMException("gone", "NotReadableError"); },
        });
      },
    });
    await assert.rejects(
      normalizeSelectedSource([unreadableCue, ...tracks.map(fileHandle)], SRWF_REV_B_MERGED_SIZE),
      (error) => error instanceof DiscSourceError && error.code === "SOURCE_FILE_READ_FAILED",
    );
    const badText = new File([Uint8Array.of(0xff, 0xfe, 0xfd)], SRWF_REV_B_CUE_NAME);
    await expectDiscError(
      normalizeSelectedSource([fileHandle(badText), ...tracks.map(fileHandle)], SRWF_REV_B_MERGED_SIZE),
      "CUE_ENCODING_INVALID",
    );
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});
