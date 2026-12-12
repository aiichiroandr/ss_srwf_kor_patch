#!/usr/bin/env node
// One cache URL per shipped module or stylesheet.
//
// An ES module is identified by its full URL, query included. When importers
// reach the same file with different `?v=...` strings the browser loads and
// evaluates it once per string (editor-core.mjs used to be loaded 7-8 times
// per worker), and right after a deploy those copies can come from different
// builds. Every same-origin reference to `assets/<name>.mjs` or
// `assets/<name>.css` therefore carries exactly one query:
//
//   ?v=<STATIC_ASSET_REVISION>&h=<8 hex>
//
// h covers the file's own code (cache queries removed) and, transitively, the
// h of every asset it references: a change anywhere below a module gives that
// module a new URL too, so a cached importer can never pull in an older
// dependency. Import cycles are hashed as one group. Unchanged subtrees keep
// their URLs. `${STATIC_ASSET_REVISION}` template forms stay templates; HTML
// keeps `&amp;`.
//
//   node scripts/module-revisions.cjs          check, exit 1 on any stale URL
//   node scripts/module-revisions.cjs --write  rewrite every reference

"use strict";
const { createHash } = require("node:crypto");
const { readFileSync, readdirSync, writeFileSync, existsSync } = require("node:fs");
const { join, resolve } = require("node:path");

const STATIC_ASSET_REVISION = "20261113-alicecopies1";
const ROOT = resolve(__dirname, "..");

// `./x.mjs?..` inside assets, `assets/x.css?..` in index.html and
// `../assets/x.mjs?..` in docs. The name has no slash, so references into
// other folders (../weapon-preview/..., ../editor-review/...) never match.
// A leading `./` must not be the tail of `../` (that is another folder).
const REFERENCE = /((?<![.\w])\.\/|\bassets\/)([A-Za-z0-9_.-]+\.(?:mjs|css))\?([^'"`\s>)]*)/g;

function sourceFiles(root = ROOT) {
  const assets = readdirSync(join(root, "assets")).filter((name) => /\.(?:mjs|css)$/.test(name)).sort();
  const docs = readdirSync(join(root, "docs")).filter((name) => name.endsWith(".html")).sort();
  return ["index.html", ...docs.map((name) => `docs/${name}`), ...assets.map((name) => `assets/${name}`)];
}

function referencedName(root, file, prefix, name) {
  // In assets, `./name` is a sibling. Elsewhere only an `assets/` path counts.
  if (prefix === "./" && !file.startsWith("assets/")) return null;
  return existsSync(join(root, "assets", name)) ? name : null;
}

/** File text with every recognised cache query removed. */
function normalizedSource(text) {
  return text.replace(REFERENCE, (whole, prefix, name) => `${prefix}${name}`);
}

function sha(text) {
  return createHash("sha256").update(text).digest("hex");
}

/** h for every asset file: Merkle over the reference graph, cycles grouped. */
function revisions(root = ROOT) {
  const names = readdirSync(join(root, "assets")).filter((name) => /\.(?:mjs|css)$/.test(name)).sort();
  const own = new Map(), deps = new Map();
  for (const name of names) {
    const text = readFileSync(join(root, "assets", name), "utf8");
    own.set(name, sha(normalizedSource(text)));
    const targets = new Set();
    for (const match of text.matchAll(REFERENCE)) {
      const target = referencedName(root, `assets/${name}`, match[1], match[2]);
      if (target) targets.add(target);
    }
    deps.set(name, [...targets].sort());
  }
  // Tarjan's strongly connected components; components come out dependencies first.
  let index = 0;
  const order = new Map(), low = new Map(), stack = [], onStack = new Set(), components = [];
  const visit = (name) => {
    order.set(name, index); low.set(name, index); index++;
    stack.push(name); onStack.add(name);
    for (const dep of deps.get(name)) {
      if (!order.has(dep)) { visit(dep); low.set(name, Math.min(low.get(name), low.get(dep))); }
      else if (onStack.has(dep)) low.set(name, Math.min(low.get(name), order.get(dep)));
    }
    if (low.get(name) === order.get(name)) {
      const component = [];
      let member;
      do { member = stack.pop(); onStack.delete(member); component.push(member); } while (member !== name);
      components.push(component.sort());
    }
  };
  for (const name of names) if (!order.has(name)) visit(name);
  const result = new Map();
  for (const component of components) {
    const members = new Set(component);
    const outside = [...new Set(component.flatMap((name) => deps.get(name)).filter((dep) => !members.has(dep)))].sort();
    const group = sha(JSON.stringify([component.map((name) => [name, own.get(name)]), outside.map((dep) => [dep, result.get(dep)])]));
    for (const name of component) result.set(name, sha(`${group}:${name}`).slice(0, 8));
  }
  return result;
}

function canonicalQuery(query, hash, html) {
  const amp = html ? "&amp;" : "&";
  const version = query.startsWith("v=${STATIC_ASSET_REVISION}") ? "${STATIC_ASSET_REVISION}" : STATIC_ASSET_REVISION;
  return `v=${version}${amp}h=${hash}`;
}

/** Every cache reference as {file, name, query, expected}. */
function references(root = ROOT) {
  const table = revisions(root);
  const hashOf = (name) => table.get(name);
  const out = [];
  for (const file of sourceFiles(root)) {
    const text = readFileSync(join(root, file), "utf8");
    const html = file.endsWith(".html");
    for (const match of text.matchAll(REFERENCE)) {
      const name = referencedName(root, file, match[1], match[2]);
      if (!name) continue;
      out.push({ file, name, query: match[3], expected: canonicalQuery(match[3], hashOf(name), html) });
    }
  }
  return out;
}

function rewrite(root = ROOT) {
  const changed = [];
  // Hashes ignore the queries, so they can all be computed before any write.
  const table = revisions(root);
  const hashOf = (name) => table.get(name);
  for (const file of sourceFiles(root)) {
    const path = join(root, file);
    const text = readFileSync(path, "utf8");
    const html = file.endsWith(".html");
    const next = text.replace(REFERENCE, (whole, prefix, name, query) => {
      const target = referencedName(root, file, prefix, name);
      return target ? `${prefix}${name}?${canonicalQuery(query, hashOf(target), html)}` : whole;
    });
    if (next !== text) {
      writeFileSync(path, next);
      changed.push(file);
    }
  }
  return changed;
}

module.exports = { STATIC_ASSET_REVISION, sourceFiles, normalizedSource, revisions, references, rewrite };

if (require.main === module) {
  if (process.argv.includes("--write")) {
    const changed = rewrite();
    console.log(`rewrote ${changed.length} files`);
  }
  const stale = references().filter((ref) => ref.query !== ref.expected);
  const all = references();
  console.log(`references ${all.length}; files ${new Set(all.map((ref) => ref.name)).size}; stale ${stale.length}`);
  for (const ref of stale.slice(0, 40)) console.log(`STALE ${ref.file} -> ${ref.name}?${ref.query.slice(0, 80)} (want ${ref.expected})`);
  process.exit(stale.length ? 1 : 0);
}
