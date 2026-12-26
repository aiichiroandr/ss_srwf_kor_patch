import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const root = new URL('../', import.meta.url);
const text = file => readFileSync(new URL(file, root), 'utf8');

test('the patch page loads scenario form rules without pulling in the disc editor', () => {
  const files = new Set();
  // Follow the page's local scripts and their static imports and re-exports.
  // Dynamic import() and Worker entry points are loaded on separate paths.
  for (const [, file] of text('index.html').matchAll(/(?:src|href)=["'](assets\/[\w.-]+\.mjs)\b/g)) {
    files.add(file);
  }
  for (const file of files) {
    for (const [, ref] of text(file).matchAll(/\b(?:import|from)\s*["'](\.\.?\/[\w./-]+\.mjs)\b/g)) {
      const url = new URL(ref, new URL(file, root));
      assert.ok(url.href.startsWith(root.href));
      files.add(url.href.slice(root.href.length));
    }
  }
  assert.ok(files.has('assets/app.mjs'));
  assert.ok(files.has('assets/editor-record-layout.mjs'));
  for (const name of ['editor-core', 'editor-dictionary-portrait-data', 'editor-title-logo-data',
    'editor-provenance-profiles', 'editor-scenario-profiles']) {
    assert.ok(!files.has('assets/' + name + '.mjs'), name);
  }
});

test('deferred migration checks still reject an unsupported disc and an empty directory', async () => {
  const { readMigrationPair, findMigrationDirectoryImage } = await import('../assets/editor-migration.mjs');
  const empty = new Blob();
  await assert.rejects(readMigrationPair(empty, empty, 'srwf-final'), {name:'EditorError', code:'EDITOR_REVISION_OUTDATED'});
  await assert.rejects(findMigrationDirectoryImage(new Map(), 'srwf-final'), /지원되는 이전 BIN이 없습니다/);
});

test('a linked build proof still requires the deferred ISO sector check', async () => {
  const { inspectLinkedNightlyBase, LINKED_NIGHTLY_SIZE, LINKED_NIGHTLY_TARGETS } =
    await import('../assets/nightly-linked-trust.mjs');
  // Only sector 16 is requested. Never allocate a full image for this test.
  class BadDisc extends Blob {
    get size() { return LINKED_NIGHTLY_SIZE; }
    slice(start, end) {
      assert.deepEqual([start, end], [16 * 2352, 17 * 2352]);
      return new Blob([new Uint8Array(2352)]);
    }
  }
  const blob = new BadDisc();
  const [expectSha256] = Object.keys(LINKED_NIGHTLY_TARGETS);
  await assert.rejects(inspectLinkedNightlyBase(blob, {
    expectSha256,
    verifyBuiltBase: (file, sha) => file === blob && sha === expectSha256,
  }), {name:'EditorError', code:'EDITOR_SECTOR_UNSUPPORTED'});
});
