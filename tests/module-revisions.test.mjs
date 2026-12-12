import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { references, revisions, rewrite } from "../scripts/module-revisions.cjs";

test("every shipped module and stylesheet is reached through exactly one current URL", () => {
  const refs = references();
  assert.ok(refs.length > 500);
  const stale = refs.filter((ref) => ref.query !== ref.expected);
  assert.deepEqual(stale.slice(0, 5), [], "run: node scripts/module-revisions.cjs --write");
  const queries = new Map();
  for (const ref of refs) {
    const query = ref.query.replaceAll("&amp;", "&").replace("${STATIC_ASSET_REVISION}", "20261113-alicecopies1");
    if (!queries.has(ref.name)) queries.set(ref.name, new Set());
    queries.get(ref.name).add(query);
  }
  const duplicated = [...queries].filter(([, set]) => set.size > 1).map(([name]) => name);
  assert.deepEqual(duplicated, [], "the same file must not be loaded under two URLs");
  for (const name of ["editor-core.mjs", "nightly-build.mjs", "nightly-linked-trust.mjs", "sha256.mjs"]) {
    assert.equal(queries.get(name)?.size, 1, name);
  }
});

function fixture() {
  const root = mkdtempSync(join(tmpdir(), "srwf-revisions-"));
  mkdirSync(join(root, "assets"));
  mkdirSync(join(root, "docs"));
  const write = (name, text) => writeFileSync(join(root, name), text);
  write("assets/a.mjs", "import {b} from './b.mjs?v=old&x=1';\nexport const a = b;\n");
  write("assets/b.mjs", "import {c} from './c.mjs?v=1';\nexport const b = 1;\n");
  write("assets/c.mjs", "import {b} from './b.mjs?v=2';\nexport const c = 2;\n");
  write("assets/d.mjs", "export const d = 4;\nconst other = '../elsewhere/x.mjs?v=keep';\n");
  write("assets/e.mjs", "const w = new URL(`./d.mjs?v=${STATIC_ASSET_REVISION}&old=1`, import.meta.url);\n");
  write("assets/s.css", "body{}\n");
  write("index.html", '<link href="assets/s.css?v=1&amp;y=2"><script src="assets/a.mjs?v=1&amp;z=3"></script>');
  write("docs/n.html", '<script src="../assets/d.mjs?v=9"></script>');
  return { root, write, read: (name) => readFileSync(join(root, name), "utf8") };
}

test("the rewrite gives one query per file and invalidates every importer of a change", () => {
  const { root, write, read } = fixture();
  try {
    rewrite(root);
    assert.deepEqual(references(root).filter((ref) => ref.query !== ref.expected), []);
    const before = revisions(root);
    assert.match(read("assets/a.mjs"), new RegExp(`'\\./b\\.mjs\\?v=20261113-alicecopies1&h=${before.get("b.mjs")}'`));
    assert.match(read("assets/e.mjs"), new RegExp(`d\\.mjs\\?v=\\$\\{STATIC_ASSET_REVISION\\}&h=${before.get("d.mjs")}\``));
    assert.match(read("index.html"), new RegExp(`assets/a\\.mjs\\?v=20261113-alicecopies1&amp;h=${before.get("a.mjs")}"`));
    assert.match(read("docs/n.html"), new RegExp(`\\.\\./assets/d\\.mjs\\?v=20261113-alicecopies1&amp;h=${before.get("d.mjs")}"`));
    assert.match(read("assets/d.mjs"), /\.\.\/elsewhere\/x\.mjs\?v=keep/, "other folders are left alone");
    assert.deepEqual(rewrite(root), [], "a second pass changes nothing");

    // c is in a cycle with b and is imported (through b) by a.
    write("assets/c.mjs", read("assets/c.mjs").replace("c = 2", "c = 3"));
    const after = revisions(root);
    for (const name of ["a.mjs", "b.mjs", "c.mjs"]) assert.notEqual(after.get(name), before.get(name), name);
    for (const name of ["d.mjs", "e.mjs", "s.css"]) assert.equal(after.get(name), before.get(name), name);
    assert.ok(references(root).some((ref) => ref.query !== ref.expected), "the check sees the stale URLs");
    rewrite(root);
    assert.deepEqual(references(root).filter((ref) => ref.query !== ref.expected), []);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
