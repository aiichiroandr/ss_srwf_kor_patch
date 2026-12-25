// Bounded decoded changes accompany the compressed carrier masks. A carrier
// mask alone never authorizes scenario code, map headers or graphic-bank edits.
import { readScenarioArchive } from './editor-scenario-archive.mjs?v=20261113-alicecopies1&h=7dfa5b9a';
import { readMapArchive, readMapBankArchive } from './editor-map-archive.mjs?v=20261113-alicecopies1&h=de2534db';
import { readScenarioDeployments, deploymentDecodedMasks, validateScenarioReinforcements } from './editor-deployments.mjs?v=20261113-alicecopies1&h=ca867b67';
import { immutableBytesHash } from './editor-provenance.mjs?v=20261113-alicecopies1&h=fc1c851e';
import { Sha256 } from './sha256.mjs?v=20261113-alicecopies1&h=0962fecf';
import { normalizeScenarioDeadlines } from './editor-scenario-deadlines.mjs?v=20261113-alicecopies1&h=39ad3c0e';
import { normalizeScenarioDialogues } from './editor-scenario-dialogue.mjs?v=20261113-alicecopies1&h=2c08f627';

import { reinforcementTableEvidence } from './editor-scenario-reinforcement-profile.mjs?v=20261113-alicecopies1&h=ee80b490';
import {buildRegionContexts} from './editor-scenario-region-context.mjs?v=20261113-alicecopies1&h=7afce688';
const digestJson = value => new Sha256().update(new TextEncoder().encode(JSON.stringify(value))).hex();
export function mergeFullByteMasks(ranges) {
  const output = [];
  for (const range of ranges.map(r => [...r]).sort((a,b) => a[0] - b[0])) {
    if (range.length !== 3 || range[2] !== 255 || !Number.isSafeInteger(range[0]) || range[0] < 0
      || !Number.isSafeInteger(range[1]) || range[1] < 1) throw new Error('Invalid full-byte carrier mask.');
    const previous = output.at(-1);
    if (previous && previous[0] + previous[1] >= range[0]) previous[1] = Math.max(previous[0] + previous[1], range[0] + range[1]) - previous[0];
    else output.push(range);
  }
  return output;
}

export function cdCarrierRawMasks(file, mode, logicalRanges) {
  if (![1,2].includes(mode) || !Number.isSafeInteger(file?.extentLba) || file.extentLba < 0
    || !Number.isSafeInteger(file.byteLength) || file.byteLength < 1) throw new Error('Invalid CD carrier extent.');
  const output = [], sectors = new Set(), payloadOffset = mode === 1 ? 16 : 24, checksumOffset = mode === 1 ? 2064 : 2072;
  for (const [start, length, mask] of mergeFullByteMasks(logicalRanges)) {
    if (mask !== 255 || start + length > file.byteLength) throw new Error('Carrier mask leaves its ISO file.');
    for (let cursor = start; cursor < start + length;) {
      const index = Math.floor(cursor / 2048), local = cursor % 2048;
      const count = Math.min(2048 - local, start + length - cursor), lba = file.extentLba + index;
      output.push([lba * 2352 + payloadOffset + local, count, 255]); sectors.add(lba); cursor += count;
    }
  }
  for (const lba of sectors) output.push([lba * 2352 + checksumOffset, 2352 - checksumOffset, 255]);
  return mergeFullByteMasks(output);
}

export function mapPlaneDecodedMasks(plane) {
  const ranges = [];
  for (let i = 0; i < plane.width * plane.height; i++) {
    ranges.push([plane.cellStart + i * 2, 1, 3], [plane.cellStart + i * 2 + 1, 1, 255]);
  }
  return ranges;
}

export function inspectScenarioScopes({ gameId, scenarioBytes, mapBytes, bankBytes, sectorMode, tables, scenarioLayout = 'latest', glyphMap }) {
  if (![1, 2].includes(sectorMode)) throw new Error('Scenario sector mode must come from the inspected disc extent.');
  const rawArchive = readScenarioArchive(scenarioBytes, gameId, { scenarioLayout }), maps = readMapArchive(mapBytes, gameId);
  // RG01 binds only map identity/geometry, never dialogue bytes. This
  // preliminary binding supplies the context needed to validate an existing
  // region wrapper while the outer dialogue trailer is restored.
  const bindings=buildRegionContexts(rawArchive,maps,readScenarioDeployments(rawArchive,maps,tables).scenarios,tables);
  const dialogue=normalizeScenarioDialogues(rawArchive,{glyphMap,speakerOptions:tables?.speakerOptions,unitCount:tables?.unitCount,pilotContext:tables?.pilotContext,reinforcementRoot:tables?.reinforcementRoot,regionContexts:bindings});
  const rawDeployments=readScenarioDeployments(dialogue.archive,maps,tables);
  const regionContexts=buildRegionContexts(dialogue.archive,maps,rawDeployments.scenarios,tables);
  if(JSON.stringify(bindings)!==JSON.stringify(regionContexts))throw new Error('RG01 dialogue restoration changed map binding.');
  const {archive,deadlines,reinforcements:rawReinforcements,eventCriteria,eventPhases}=normalizeScenarioDeadlines(dialogue.archive,{unitCount:tables?.unitCount,pilotContext:tables?.pilotContext,reinforcementRoot:tables?.reinforcementRoot,regionContexts});
  const banks = readMapBankArchive(bankBytes, gameId), deployments = readScenarioDeployments(archive, maps, tables,{eventCriteria,eventPhases});
  const canonicalRegionContexts=buildRegionContexts(archive,maps,deployments.scenarios,tables);
  if(JSON.stringify(regionContexts)!==JSON.stringify(canonicalRegionContexts))throw new Error('RG01 raw/canonical map binding differs.');
  // Validate every tile's mapping, including the inactive map plane, before
  // accepting mutable tile ids as a bounded personal image.
  for (const member of maps.members) {
    const bank = banks.members[banks.slots[member.bankIndex]];
    if (!bank || member.planes.some(plane => plane.tiles.some(tile => !Number.isInteger(bank.terrainIds[tile])))) {
      const error = new Error('A map tile has no verified terrain mapping.'); error.code = 'EDITOR_MAP_INVALID'; throw error;
    }
  }
  const deploymentMasks = deploymentDecodedMasks(deployments);
  const scenarioCarrierMasks = archive.bodies.map(body => [body.start, body.end - body.start, 255]);
  const mapCarrierMasks = maps.members.flatMap(member => member.planes.map(plane => [plane.start, plane.end - plane.start, 255]));
  const scope = {
    schema: 'srwf.editor-scenario-scopes.v2',
    scenario: {
      byteLength: scenarioBytes.length, sectorMode, scenarioLayout,
      immutableCarrierSha256: immutableBytesHash(scenarioBytes, scenarioCarrierMasks),
      bodies: archive.bodies.map(body => {
        const ranges = deploymentMasks[body.physicalIndex].ranges;
        return { decodedLength: body.decoded.length, maskSha256: digestJson(ranges), immutableDecodedSha256: immutableBytesHash(body.decoded, ranges) };
      }),
    },
    maps: {
      byteLength: mapBytes.length, immutableCarrierSha256: immutableBytesHash(mapBytes, mapCarrierMasks),
      bankSha256: new Sha256().update(bankBytes).hex(),
      members: maps.members.map(member => member.planes.map(plane => ({
        decodedLength: plane.decoded.length, maskSha256: digestJson(mapPlaneDecodedMasks(plane)),
        immutableDecodedSha256: immutableBytesHash(plane.decoded, mapPlaneDecodedMasks(plane)),
      }))),
    },
  };
  const reinforcements=validateScenarioReinforcements(rawReinforcements,deployments);
  return { archive, rawArchive, rosterLevels:deployments.rosterLevels, dialogues:dialogue.dialogues, dialogueEdits:dialogue.dialogueEdits, dialogueCoverage:dialogue.dialogueCoverage, regionContexts:canonicalRegionContexts, deadlines, reinforcements, eventCriteria, eventPhases, maps, banks, deployments, scope, scenarioCarrierMasks, mapCarrierMasks };
}

// Reading the scenarios takes most of the time it takes to open a disc, and a save opens its result once or twice more to
// check it. What inspectScenarioScopes returns depends on its input alone, so while a disc is open, another one whose
// scenario files, maps and table evidence are the same to the byte gets that disc's answer. The digests are of the files
// as they were just read from the new disc: any difference, in one byte, and it is read anew.
const known = new Map(), derived = new WeakMap();
async function scopesKey({ gameId, scenarioBytes, mapBytes, bankBytes, sectorMode, tables, scenarioLayout, glyphMap }) {
  const subtle = globalThis.crypto?.subtle;
  if (!subtle || !tables?.reinforcementRoot || typeof WeakRef !== 'function') return null;
  let rest;
  try {
    const { reinforcementRoot, ...counts } = tables;
    rest = JSON.stringify([gameId, sectorMode, scenarioLayout, counts, glyphMap ? [...glyphMap] : null, reinforcementTableEvidence(reinforcementRoot, gameId)]);
  } catch { return null; }
  const parts = await Promise.all([scenarioBytes, mapBytes, bankBytes, new TextEncoder().encode(rest)].map(bytes => subtle.digest('SHA-256', bytes)));
  return parts.map(part => Array.from(new Uint8Array(part), byte => byte.toString(16).padStart(2, '0')).join('')).join('.');
}
export async function inspectScenarioScopesOnce(input) {
  const key = await scopesKey(input), before = key && known.get(key)?.deref();
  if (before) return before;
  const inspected = inspectScenarioScopes(input);
  if (key) {
    for (const [name, ref] of known) if (!ref.deref()) known.delete(name);
    known.set(key, new WeakRef(inspected));
  }
  return inspected;
}
// A further reading of the same inspection (its roster catalogue, its display rows), made once.
export function derivedOnce(inspected, name, make) {
  if (!derived.has(inspected)) derived.set(inspected, new Map());
  const made = derived.get(inspected);
  if (!made.has(name)) made.set(name, make());
  return made.get(name);
}

export function scenarioRawMasks(files, inspected) {
  if (files.scedata.byteLength !== inspected.scope.scenario.byteLength || files.map_map.byteLength !== inspected.scope.maps.byteLength) {
    throw new Error('Scenario extent length mismatch.');
  }
  return mergeFullByteMasks([
    ...cdCarrierRawMasks(files.scedata, inspected.scope.scenario.sectorMode, inspected.scenarioCarrierMasks),
    ...cdCarrierRawMasks(files.map_map, 1, inspected.mapCarrierMasks),
  ]);
}
