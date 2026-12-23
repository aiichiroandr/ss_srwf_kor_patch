import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile, readdir } from "node:fs/promises";
import test from "node:test";
import { NIGHTLY_SRW4_ROWS } from "../assets/nightly-srw4-profile.mjs";

class FakeClassList {
  #values = new Set();

  add(...values) {
    for (const value of values) this.#values.add(value);
  }

  remove(...values) {
    for (const value of values) this.#values.delete(value);
  }

  toggle(value, force) {
    const enabled = force ?? !this.#values.has(value);
    if (enabled) this.#values.add(value);
    else this.#values.delete(value);
    return enabled;
  }

  contains(value) {
    return this.#values.has(value);
  }
}

class FakeElement {
  constructor({ status = null, tagName = "div" } = {}) {
    this.attributes = new Map();
    this.children = [];
    this.classList = new FakeClassList();
    this.dataset = {};
    this.disabled = false;
    this.hidden = false;
    this.lastChild = { textContent: "" };
    this.open = false;
    this.parentNode = null;
    this.tagName = tagName.toUpperCase();
    this.textContent = "";
    this.value = 0;
    this.status = status;
    this.validationMessage = "";
  }

  addEventListener() {}

  append(...children) {
    for (const child of children) {
      if (child && typeof child === "object") child.parentNode = this;
      this.children.push(child);
    }
    this.lastChild = this.children.at(-1) ?? { textContent: "" };
  }

  appendChild(child) {
    this.append(child);
    return child;
  }

  close() {
    this.open = false;
    this.removeAttribute("open");
  }

  focus() {}

  getAttribute(name) {
    return this.attributes.get(name) ?? null;
  }

  hasAttribute(name) {
    return this.attributes.has(name);
  }

  querySelector(selector) {
    if (selector === "[data-step-status]") return this.status;
    return this.querySelectorAll(selector)[0] ?? null;
  }

  querySelectorAll(selector) {
    if (/^\.[\w-]+$/.test(selector)) {
      const name = selector.slice(1);
      return findDescendants(this, node => node.classList?.contains(name) || String(node.className ?? '').split(/\s+/).includes(name));
    }
    const attribute = /^(\w+)?\[([\w-]+)(?:="([^"]*)")?\]$/.exec(selector);
    if (attribute) return findDescendants(this, node => {
      const [, tag, name, expected] = attribute;
      if (tag && node.tagName !== tag.toUpperCase()) return false;
      const key = name.startsWith('data-') ? name.slice(5).replace(/-([a-z])/g, (_, ch) => ch.toUpperCase()) : null;
      const value = node.getAttribute?.(name) ?? (key ? node.dataset?.[key] : null);
      return value != null && (expected === undefined || String(value) === expected);
    });
    const tagName = selector.toUpperCase();
    return findDescendants(this, (node) => node.tagName === tagName);
  }

  removeAttribute(name) {
    this.attributes.delete(name);
  }

  replaceChildren(...children) {
    this.children = [];
    this.append(...children);
  }

  setAttribute(name, value) {
    this.attributes.set(name, String(value));
  }

  setCustomValidity(message) {
    this.validationMessage = String(message);
  }

  showModal() {
    this.open = true;
    this.setAttribute("open", "");
  }
}

function findDescendants(node, predicate) {
  const result = [];
  for (const child of node.children ?? []) {
    if (!child || typeof child !== "object") continue;
    if (predicate(child)) result.push(child);
    result.push(...findDescendants(child, predicate));
  }
  return result;
}

const elements = new Map();
const element = (id) => {
  if (!elements.has(id)) elements.set(id, new FakeElement());
  return elements.get(id);
};

const workflowZoneNames = ["release", "source", "patch"];
const workflowZoneElements = workflowZoneNames.map((name) => {
  const node = new FakeElement();
  node.dataset.workflowZone = name;
  return node;
});

Object.defineProperty(globalThis, "navigator", {
  configurable: true,
  value: {},
});
globalThis.document = {
  addEventListener() {},
  body: new FakeElement({ tagName: "body" }),
  createElement: (tagName) => new FakeElement({ tagName }),
  createDocumentFragment: () => new FakeElement({ tagName: "fragment" }),
  createTextNode: (value) => ({ children: [], textContent: String(value) }),
  getElementById: element,
  querySelectorAll(selector) {
    if (selector === "[data-workflow-zone]") return workflowZoneElements;
    return [];
  },
};
globalThis.window = {
  addEventListener() {},
  isSecureContext: false,
  location: { origin: "null" },
};
globalThis.fetch = async () => {
  throw new Error("synthetic initial manifest fetch disabled");
};
globalThis.requestAnimationFrame = (callback) => callback();

const initialConsoleError = console.error;
console.error = () => {};
const { __testHooks } = await import("../assets/app.mjs");
await new Promise((resolve) => setTimeout(resolve, 0));
console.error = initialConsoleError;
// Include DOM lookups made by imported controllers and generated ID lists.
// A permissive fake element must not hide missing markup in the real page.
const initializedRuntimeIds = Object.freeze([...elements.keys()]);

const STOCK_PROFILE = Object.freeze({
  gameId: "srwf-f",
  id: "saturn-jp-stock-track01-mode1-2352-c198a930",
  label: "검증된 세가 새턴 일본어판 원본 (Track 01)",
  size: 578512032,
  sha256: "c198a93007d46161abe769b6f579f01cae89e23737c0a2ff38ec314d43b3adf8",
  sectorCount: 245966,
  sectorSize: 2352,
  userDataOffset: 16,
  userDataSize: 2048,
  track: "TRACK 01 MODE1/2352",
});
const FINAL_STOCK_PROFILE = Object.freeze({
  gameId: "srwf-final",
  id: "saturn-jp-stock-track01-mode1-2352-ff7192ab",
  label: "검증된 세가 새턴 일본어판 Rev. A 전체 디스크",
  size: 520408224,
  sha256: "ff7192abc112d5c969a0e236f5061fc6853234eedc350525c46c0548c57dfbdb",
  sectorCount: 221262,
  sectorSize: 2352,
  userDataOffset: 16,
  userDataSize: 2048,
  track: "TRACK 01 MODE1/2352",
});
const FINAL_RELEASE_ID = "srwf-final-20260814-v0-1";
// 아래의 옛 manifest는 삭제된 파일과 독립적인 파서 시험 데이터다.
const ARCHIVED_PATCH_NOTE_RELEASE_IDS = Object.freeze([
  "srwf-f-20260915-v0-4-a",
  "srwf-f-20260915-v0-4-b",
  "srwf-f-20260915-v0-4-c",
  "srwf-final-20260928-v0-2-a",
  "srwf-final-20260928-v0-2-b",
  "srwf-final-20260928-v0-2-c",

  "srwf-f-20260814-v0-1-1",
  "srwf-f-20260815-v0-1-2",
  "srwf-f-20260823-v0-3",
  "srwf-final-20260814-v0-1",
  "srwf-final-20260921-v0-1-a",
  "srwf-final-20260921-v0-1-b",
  "srwf-final-20260921-v0-1-c",
]);
const REMOVED_CUE_TARGETS = Object.freeze({
  "srwf-f-20260814-v0-1": "6f6fd50207f69e240dfe6c3ddeac5b7a7f3816fb7e94d65143a89395995ea27a",
  "srwf-f-20260814-v0-1-1": "b6364d14688f6dc68dfc4199f144c102de2061eea49f81e482276a620eff1e1c",
  "srwf-f-20260815-v0-1-2": "12a9614e16ffc9b0020bb2536ccc2f4b8dddcd9619ff6a24823d86cfc87ea27e",
  "srwf-f-20260821-v0-2": "9f9f3ecd1069d8748060e615952b4710eed24f68f549ac74f69d42f572924eba",
  "srwf-f-20260823-v0-3": "6464be8cd7d855fcca7b6fb4710c0baabefb376826ca3d200170075e321dabe8",
  "srwf-final-20260814-v0-1": "922b1d15d54acfec5f3923ead2b969226305b35327c17bde9a39754b4ae15901",
  "srwf-final-20260921-v0-1-a": "09301e2d3a1a04376b812866e9de84f4ab8f37e2da5a4b1613f66a54a0b79150",
  "srwf-final-20260921-v0-1-b": "20a87277c2f6138b87e1f769405590871fcf3f248ffd48ce7a241ef75f33a4ba",
  "srwf-final-20260921-v0-1-c": "b6ddb95cb6c8a053106a5e169ad8d366d73f070a184465e031ca94054a6424df",
});
const F_V04_TARGET_SHA256 = "f3292551e827ac66d4406a2994350342d9084a5d24a121a70185029fba574a3e";
const F_V04_FOUR_TRACK_CUE_BODY = "  TRACK 01 MODE1/2352\r\n"
  + "    INDEX 01 00:00:00\r\n"
  + "  TRACK 02 MODE2/2352\r\n"
  + "    INDEX 00 22:34:18\r\n"
  + "    INDEX 01 22:36:18\r\n"
  + "  TRACK 03 MODE1/2352\r\n"
  + "    INDEX 01 54:15:41\r\n"
  + "  TRACK 04 AUDIO\r\n"
  + "    INDEX 01 54:26:37\r\n";

function makeReleaseRow(overrides = {}) {
  return {
    gameId: "srwf-f",
    id: "v5-r001",
    state: "ACCEPTED",
    label: "공개 릴리스",
    manifest: "releases/v5-r001.json",
    manifestSha256: "a".repeat(64),
    ...overrides,
  };
}

function makeReleaseManifest(overrides = {}) {
  const manifest = {
    schema: "srwf-kor.public-release.v1",
    id: "v5-r001",
    state: "ACCEPTED",
    version: "1.0.0",
    title: "SRWF 한국어 패치 1.0.0",
    publishedAt: "2026-08-09T12:34:56Z",
    source: {
      profileId: STOCK_PROFILE.id,
      size: STOCK_PROFILE.size,
      sha256: STOCK_PROFILE.sha256,
    },
    target: {
      filename: "srwf-kor-v5-r001.bin",
      cueFilename: "srwf-kor-v5-r001.cue",
      size: STOCK_PROFILE.size,
      sha256: "b".repeat(64),
    },
    patch: {
      format: "srwf.sparse-byte-delta.v1",
      url: "patches/v5-r001.srwfp",
      size: 101,
      sha256: "c".repeat(64),
      recordCount: 1,
      bodyUncompressedSize: 45,
    },
    provenance: {
      v5Commit: "d".repeat(40),
      buildReceiptSha256: "e".repeat(64),
      acceptanceReceiptSha256: "f".repeat(64),
    },
  };
  return { ...manifest, ...overrides };
}

function makeFinalReleaseRow(overrides = {}) {
  return {
    gameId: "srwf-final",
    id: FINAL_RELEASE_ID,
    state: "ACCEPTED",
    label: "2026.08.14 · v0.1 시험판 (설치 비권장)",
    manifest: `releases/${FINAL_RELEASE_ID}.json`,
    manifestSha256: "86c7843f7984e79f75836e641184a1735d4591ef57ebcec27996ce9954e95c09",
    ...overrides,
  };
}

function makeFinalReleaseManifest(overrides = {}) {
  const manifest = {
    schema: "srwf-kor.public-release.v1",
    id: FINAL_RELEASE_ID,
    state: "ACCEPTED",
    version: "v0.1",
    title: "세가 새턴 슈퍼로봇대전 F 완결편 한글 패치 — 2026.08.14 v0.1 시험판",
    publishedAt: "2026-08-14T01:20:00Z",
    source: {
      profileId: FINAL_STOCK_PROFILE.id,
      size: FINAL_STOCK_PROFILE.size,
      sha256: FINAL_STOCK_PROFILE.sha256,
    },
    target: {
      filename: "SRWFIN-KOR-20260814-v0.1.bin",
      cueFilename: "SRWFIN-KOR-20260814-v0.1.cue",
      size: FINAL_STOCK_PROFILE.size,
      sha256: "922b1d15d54acfec5f3923ead2b969226305b35327c17bde9a39754b4ae15901",
    },
    patch: {
      format: "srwf.sparse-byte-delta.v1",
      url: `patches/${FINAL_RELEASE_ID}.srwfp`,
      size: 3655641,
      sha256: "5e26aaef8ed7b91701ac9ffc3f027af27285b56702f26949bce80f84edfd466d",
      recordCount: 56913,
      bodyUncompressedSize: 5123970,
    },
    provenance: {
      v5Commit: "23447101a07181ecf3b416817b900ce7c9860de945f5012493da1647df264aff",
      buildReceiptSha256: "a4b1d744461d8522aa5779e6b48bed20bfc416ccf108c89c6f846ea26fbf0156",
      acceptanceReceiptSha256: "45c7eae686321898fd0dbb9760bb163fb30e9ddd183780f3bdd40efcfa291b79",
    },
  };
  return { ...manifest, ...overrides };
}

const stockProfiles = __testHooks.validateStockProfiles([
  { ...STOCK_PROFILE },
  { ...FINAL_STOCK_PROFILE },
]);
const manifestUrl = new URL("../releases/v5-r001.json", import.meta.url);
const normalizeManifest = (manifest) => __testHooks.normalizeReleaseManifest(
  manifest,
  makeReleaseRow(),
  manifestUrl,
  stockProfiles,
);
const finalManifestUrl = new URL(`../releases/${FINAL_RELEASE_ID}.json`, import.meta.url);
const normalizeFinalManifest = (manifest) => __testHooks.normalizeReleaseManifest(
  manifest,
  makeFinalReleaseRow(),
  finalManifestUrl,
  stockProfiles,
);

// 사용자에게 보이는 "STEP 1/2/3" 마법사 문구 금지. 숫자 입력의 HTML
// step="1" 속성은 증가 단위일 뿐 마법사 단계가 아니므로 속성 형태만 제외한다.
const WIZARD_STEP_COPY = /\bSTEP(?:\s*[123])?\b(?!\s*=)/i;

// 배포 자산의 캐시 개정판은 하나뿐이다. 이 상수를 고쳐야만 고정값이 함께
// 움직이도록 한 곳에만 적는다. 여러 시험이 각자 literal 을 들고 있으면
// 개정판을 올릴 때 일부만 따라가서 모듈이 두 번 적재된다.
const STATIC_ASSET_REVISION = "20261113-alicecopies1";

test("public page exposes the legal and accessibility contracts", async () => {
  const html = await readFile(new URL("../index.html", import.meta.url), "utf8");

  assert.match(html, /<main id="main" tabindex="-1">/);
  assert.doesNotMatch(html, /href="NOTICE\.md"/);
  assert.doesNotMatch(html, /class="info-drawer"/);
  assert.doesNotMatch(html, />릴리스 · 안전 안내</);
  assert.match(html, /비공식 팬 프로젝트, 게임 원본 미포함, 패치 가능 대상 F는 Rev B 21M, F 완결편은 Rev A 10M과 11M, 권리자 및 플랫폼과 무관/);
  assert.match(html, /비공식 · 원본 미포함/);
  assert.match(html, /패치 가능 대상 : F - Rev B 21M \/ F 완결편 - Rev A 10M, 11M/);
  assert.doesNotMatch(html, /원본 미포함 \(/);
  assert.match(html, /권리자·플랫폼과 무관/);
  assert.match(html, /<title>세가새턴 슈퍼로봇대전 F 한글패치<\/title>/);
  assert.match(html, /aria-label="패처"/);
  assert.doesNotMatch(html, /station-intro/);
  assert.doesNotMatch(html, /지원원본/);
  assert.doesNotMatch(html, /한국어 패치 만들기/);
  assert.doesNotMatch(html, /id="availability(?:Banner|Title|Description|Code)"/);
  assert.doesNotMatch(html, /검증된 공개 릴리스/);
  assert.match(html, /id="gameSelect"/);
  assert.match(html, /id="fontPreview"/);
  assert.match(html, /id="fontHelp"/);
  assert.doesNotMatch(html, /FABLE G25K/);
  assert.doesNotMatch(html, WIZARD_STEP_COPY);
  assert.doesNotMatch(html, /PATCH FLOW/);
  assert.doesNotMatch(html, /data-step-/);
  assert.doesNotMatch(html, /aria-current="step"/);
  assert.doesNotMatch(html, /class="[^"]*(?:step-rail|step-label|file-step-number)/);
  for (const zone of ["release", "source", "patch"]) {
    assert.match(html, new RegExp(`data-workflow-zone="${zone}"`));
  }
  assert.match(html, /id="progressPanel"[\s\S]*?aria-busy="false"[\s\S]*?hidden/);
  assert.doesNotMatch(html, /class="patch-workspace"[^>]*aria-busy/);
  assert.match(html, /aria-labelledby="progressTitle"/);
  assert.match(html, /aria-describedby="progressDetail"/);
  assert.doesNotMatch(html, /출력 파일의 SHA-256까지 확인했습니다/);
  assert.match(html, /원본 파일이 들어 있는 폴더를 한 번만 고르세요/);
  assert.match(html, /자동으로 찾아 순서대로 가상 결합하며 원본은 변경하지 않습니다/);
  assert.match(html, /전체 SHA-256은 패치를 실행하며 가상 결합한 원본을 한 번 읽어 검사합니다/);
  assert.match(html, />\s*패치 실행\s*</);
  assert.doesNotMatch(html, /저장 확인 · 패치 실행/);
  assert.doesNotMatch(html, /선택 직후 전체 파일의 SHA-256/);
});

test("the wizard-step ban still rejects visible STEP copy", () => {
  for (const visible of [
    '<p class="step-copy">STEP 2</p>',
    "<span>Step 1</span>",
    "<li>step3</li>",
    "<h2>STEP</h2>",
    "<p>STEP&nbsp;1 · 원본 고르기</p>".replace("&nbsp;", " "),
  ]) {
    assert.match(visible, WIZARD_STEP_COPY, `visible wizard copy must stay banned: ${visible}`);
  }
  for (const attribute of [
    '<input id="unitHp" type="number" step="1" min="0">',
    "<input type='number' step='10'>",
    '<input type="number" step ="1">',
  ]) {
    assert.doesNotMatch(
      attribute,
      WIZARD_STEP_COPY,
      `numeric input increments are not wizard copy: ${attribute}`,
    );
  }
});

// 캐시 꼬리표는 `?v=YYYYMMDD-<영숫자>` 형식이다. 숫자만 허용하는 정규식은
// `20261006-editor17` 같은 꼬리표를 놓치므로 영숫자 전체를 본다.
const CACHE_TOKEN = /\?v=([0-9]{8}-[A-Za-z0-9]+)/g;

function staleCacheTokens(source, revision) {
  return [...source.matchAll(CACHE_TOKEN)]
    .map((match) => match[1])
    .filter((value) => value !== revision);
}

async function shippedSourceFiles() {
  const assetsDirectory = new URL("../assets/", import.meta.url);
  const names = (await readdir(assetsDirectory)).filter((name) => /\.(?:mjs|css)$/.test(name)).sort();
  return ["index.html", ...names.map((name) => `assets/${name}`)];
}

test("static entry assets share an explicit cache revision", async () => {
  const read = (name) => readFile(new URL(`../${name}`, import.meta.url), "utf8");
  const [
    html,
    appSource,
    workerSource,
    v2Source,
    editorCoreSource,
    editorWorkerSource,
    editorRuntimeCss,
  ] = await Promise.all([
    "index.html",
    "assets/app.mjs",
    "assets/patch-worker.mjs",
    "assets/patch-core-v2.mjs",
    "assets/editor-core.mjs",
    "assets/editor-worker.mjs",
    "assets/editor-runtime.css",
  ].map(read));
  const revision = STATIC_ASSET_REVISION;
  // v2 모듈은 워커와 같은 patch-core 인스턴스(같은 ?v=)를 공유해야 새 export를 찾는다.
  assert.match(workerSource, new RegExp(`patch-core-v2\\.mjs\\?v=${revision}`));
  assert.match(v2Source, new RegExp(`from './patch-core\\.mjs\\?v=${revision}&h=[0-9a-f]{8}'`));

  assert.match(html, new RegExp(`assets/style\\.css\\?v=${revision}`));
  assert.match(html, new RegExp(`assets/app\\.mjs\\?v=${revision}`));
  assert.match(appSource, new RegExp(`release-notes\\.mjs\\?v=${revision}`));
  assert.match(appSource, new RegExp(`disc-source\\.mjs\\?v=${revision}`));
  assert.match(appSource, new RegExp(`font-revisions\\.mjs\\?v=${revision}`));
  assert.match(appSource, new RegExp(`STATIC_ASSET_REVISION = "${revision}"`));
  assert.match(appSource, /patch-worker\.mjs\?v=\$\{STATIC_ASSET_REVISION\}/);
  assert.match(workerSource, new RegExp(`patch-core\\.mjs\\?v=${revision}`));
  assert.match(workerSource, new RegExp(`sha256\\.mjs\\?v=${revision}`));
  assert.match(appSource, /imageUrl\.searchParams\.set\("v", STATIC_ASSET_REVISION\)/);

  // 편집기 모듈도 같은 개정판을 쓴다. editor-worker 와 app 이 서로 다른
  // ?v= 로 editor-core 를 부르면 워커가 다른 인스턴스를 물어 온다.
  assert.match(html, new RegExp(`assets/editor-runtime\\.css\\?v=${revision}`));
  assert.match(appSource, /editor-worker\.mjs\?v=\$\{STATIC_ASSET_REVISION\}/);
  assert.match(editorWorkerSource, new RegExp(`editor-core\\.mjs\\?v=${revision}`));
  assert.match(editorCoreSource, new RegExp(`sha256\\.mjs\\?v=${revision}`));
  assert.match(editorCoreSource, new RegExp(`editor-name-map\\.mjs\\?v=${revision}`));
  assert.match(editorRuntimeCss, new RegExp(`runtime-panel-frame\\.svg\\?v=${revision}`));

  // 배포되는 모든 HTML·모듈·스타일시트가 같은 개정판만 쓴다. 파일을 하나씩
  // 고르지 않고 디렉터리를 훑으므로 새 모듈이 생겨도 낡은 꼬리표가 숨지 못한다.
  const shipped = await shippedSourceFiles();
  assert.ok(shipped.includes("assets/release-notes.mjs"));
  assert.ok(shipped.includes("assets/editor-provenance.mjs"));
  for (const name of shipped) {
    assert.deepEqual(
      staleCacheTokens(await read(name), revision),
      [],
      `${name} must use only cache revision ${revision}`,
    );
  }
});

// 모듈 사이의 정적 import 도 꼬리표를 빠뜨리지 않는다. 꼬리표가 없으면 같은
// 모듈이 두 URL로 따로 캐시되고 두 번째 인스턴스가 생긴다. 로컬 서버가 응답만
// 바꿔 끼우는 editor-local-config.mjs 하나만 꼬리표 없이 불린다.
const UNVERSIONED_MODULES = new Set(["./editor-local-config.mjs"]);

function untaggedModuleImports(source) {
  return [...source.matchAll(/\b(?:from\s*|import\s*\(\s*)(["'])(\.{1,2}\/[^"'?]+\.m?js)\1/g)]
    .map((match) => match[2])
    .filter((specifier) => !UNVERSIONED_MODULES.has(specifier));
}

test("shipped modules import each other with the cache revision", async () => {
  const assetsDirectory = new URL("../assets/", import.meta.url);
  const names = (await readdir(assetsDirectory)).filter((name) => name.endsWith(".mjs")).sort();
  assert.ok(names.includes("editor-bytes.mjs"));
  for (const name of names) {
    const source = await readFile(new URL(name, assetsDirectory), "utf8");
    assert.deepEqual(untaggedModuleImports(source), [], `assets/${name} imports a module without ?v=`);
  }
  assert.deepEqual(untaggedModuleImports("import {a} from './a.mjs';import('./b.js');"), ["./a.mjs", "./b.js"]);
  assert.deepEqual(untaggedModuleImports(`import {a} from './a.mjs?v=${STATIC_ASSET_REVISION}';`), []);
  assert.deepEqual(untaggedModuleImports("import {localEditorReview} from './editor-local-config.mjs';"), []);
});

test("the cache-token guard flags numeric and alphanumeric stale revisions alike", () => {
  const revision = STATIC_ASSET_REVISION;
  assert.deepEqual(staleCacheTokens(`a.mjs?v=${revision} b.css?v=${revision}`, revision), []);
  assert.deepEqual(staleCacheTokens("a.mjs?v=20261005-7", revision), ["20261005-7"]);
  assert.deepEqual(
    staleCacheTokens("a.mjs?v=20261006-editor17 b.mjs?v=20261006-editor18", revision),
    ["20261006-editor17", "20261006-editor18"],
  );
  assert.deepEqual(staleCacheTokens(`a.mjs?v=${revision}b`, revision), [`${revision}b`]);
  assert.deepEqual(staleCacheTokens("a.mjs?v=20261007-1", revision), ["20261007-1"], "the previous revision of this branch is stale now");
});

test("every required runtime element exists in the public HTML", async () => {
  const [html, app] = await Promise.all([
    readFile(new URL("../index.html", import.meta.url), "utf8"),
    readFile(new URL("../assets/app.mjs", import.meta.url), "utf8"),
  ]);
  const requiredIds = [...initializedRuntimeIds, ...[...app.matchAll(/byId\("([^"]+)"\)/g)].map((match) => match[1])];
  assert.ok(requiredIds.length > 0);
  assert.ok(initializedRuntimeIds.includes("scenarioEventPhase"), "the scenario controller must participate in the markup contract");
  for (const id of new Set(requiredIds)) {
    assert.ok(html.includes(`id="${id}"`), `missing required element #${id}`);
  }
});

test("mobile browsers with the complete native file API are not blocked by user-agent", async () => {
  const originalNavigator = globalThis.navigator;
  const originalWindow = globalThis.window;
  const originalFileSystemDirectoryHandle = globalThis.FileSystemDirectoryHandle;
  const originalWorker = globalThis.Worker;
  const originalFetch = globalThis.fetch;
  const originalConsoleError = console.error;

  class CapableFileSystemDirectoryHandle {}
  CapableFileSystemDirectoryHandle.prototype.getFileHandle = async () => null;
  CapableFileSystemDirectoryHandle.prototype.entries = async function* entries() {};

  Object.defineProperty(globalThis, "navigator", {
    configurable: true,
    value: { userAgentData: { mobile: true } },
  });
  globalThis.FileSystemDirectoryHandle = CapableFileSystemDirectoryHandle;
  globalThis.Worker = class CapableWorker {};
  globalThis.window = {
    addEventListener() {},
    isSecureContext: true,
    location: { origin: "null" },
    showDirectoryPicker: async () => null,
  };
  globalThis.fetch = async () => {
    throw new Error("synthetic manifest fetch disabled");
  };
  console.error = () => {};

  try {
    await import(`../assets/app.mjs?mobile-native-capability=${Date.now()}`);
    assert.equal(element("compatibilityBadge").classList.contains("is-supported"), true);
    assert.match(element("compatibilityBadge").lastChild.textContent, /패치 지원/);
    await new Promise((resolve) => setTimeout(resolve, 0));

    // With only the file input and downloads, the same public workflow is
    // still usable. The badge must not confuse absent folder writes with an
    // inability to patch or save a new copy.
    delete globalThis.window.showDirectoryPicker;
    await import(`../assets/app.mjs?mobile-file-capability=${Date.now()}`);
    assert.equal(element("compatibilityBadge").classList.contains("is-supported"), true);
    assert.equal(element("compatibilityBadge").classList.contains("is-unsupported"), false);
    assert.match(element("compatibilityBadge").lastChild.textContent, /파일 다운로드 지원/);
    await new Promise((resolve) => setTimeout(resolve, 0));
  } finally {
    Object.defineProperty(globalThis, "navigator", {
      configurable: true,
      value: originalNavigator,
    });
    globalThis.window = originalWindow;
    globalThis.fetch = originalFetch;
    console.error = originalConsoleError;
    if (originalFileSystemDirectoryHandle === undefined) delete globalThis.FileSystemDirectoryHandle;
    else globalThis.FileSystemDirectoryHandle = originalFileSystemDirectoryHandle;
    if (originalWorker === undefined) delete globalThis.Worker;
    else globalThis.Worker = originalWorker;
  }
});

test("unsupported mobile browsers expose guidance instead of a dead source CTA", () => {
  const controls = __testHooks.deriveFileControlState({
    releaseReady: true,
    fileSystemSupported: false,
    sourcePrepared: false,
    hasSourceHandle: false,
    hasPreparationToken: false,
    busy: false,
  });
  assert.equal(controls.sourceDisabled, false);
  assert.equal(controls.patchDisabled, true);

  __testHooks.showUnsupportedBrowser();
  assert.equal(element("errorPanel").hidden, false);
  assert.match(element("errorTitle").textContent, /안전하게 저장/);
  assert.match(element("errorMessage").textContent, /Android Chrome 132|데스크톱 Chrome/);
  assert.equal(element("sourceState").textContent, "환경 확인");
});

test("prepared source enables patch execution without a separate output picker", async () => {
  const controls = __testHooks.deriveFileControlState({
    releaseReady: true,
    fileSystemSupported: true,
    sourcePrepared: true,
    hasSourceHandle: true,
    hasOutputDirectoryHandle: true,
    hasPreparationToken: true,
    busy: false,
  });
  assert.equal(controls.sourceDisabled, false);
  assert.equal(controls.patchDisabled, false);
  assert.equal("outputDisabled" in controls, false);

  const options = __testHooks.sourceDirectoryPickerOptions({
    userAgentData: { mobile: false },
    userAgent: "Desktop Chrome",
  });
  assert.equal(options.mode, "read");
  assert.equal(options.id, "srwf-stock-directory");

  const missingDirectory = __testHooks.deriveFileControlState({
    releaseReady: true,
    fileSystemSupported: true,
    sourcePrepared: true,
    hasSourceHandle: true,
    hasOutputDirectoryHandle: false,
    hasPreparationToken: true,
    busy: false,
  });
  assert.equal(missingDirectory.patchDisabled, true);
});

test("one folder picker discovers raw or CUE/BIN and is never reopened by patch execution", async () => {
  const appSource = await readFile(new URL("../assets/app.mjs", import.meta.url), "utf8");

  const pickerOptions = __testHooks.sourceDirectoryPickerOptions({
    userAgentData: { mobile: false },
    userAgent: "Desktop Chrome",
  });
  assert.deepEqual(pickerOptions, { id: "srwf-stock-directory", mode: "read" });
  assert.equal((appSource.match(/showDirectoryPicker\(/g) ?? []).length, 1);
  assert.doesNotMatch(appSource, /showOpenFilePicker\(/);
  assert.match(appSource, /pickWorkflowDirectory\(sourceDirectoryPickerOptions\(\)\)/);
  assert.match(
    appSource,
    /normalizeSourceDirectory\([\s\S]*directoryHandle,[\s\S]*state\.release\.source\.size,[\s\S]*state\.release\.source\.profileId,[\s\S]*\)/,
  );
  assert.match(appSource, /state\.sourceHandles = \[\.\.\.selection\.handles\]/);
  assert.match(appSource, /state\.outputDirectoryHandle = directoryHandle/);
  assert.match(appSource, /sourceFile: selection\.blob/);
  const discardBody = /async function discardUncommittedOutput\(\) \{([\s\S]*?)\n\}/.exec(appSource)?.[1] ?? "";
  assert.doesNotMatch(discardBody, /outputDirectoryHandle\s*=\s*null/);
  assert.match(discardBody, /outputHandle\s*=\s*null/);

  const multiMeta = __testHooks.sourceSelectionMeta({
    blob: new Blob([new Uint8Array(1024)]),
    format: "cue-bin",
    fileCount: 4,
  }, "선택 확인");
  assert.match(multiMeta, /1\.0 KB · 4개 파일 · CUE 순서로 가상 결합 · 선택 확인/);
  const rawMeta = __testHooks.sourceSelectionMeta({
    blob: new Blob([new Uint8Array(1024)]),
    format: "raw",
    fileCount: 1,
  }, "선택 확인");
  assert.match(rawMeta, /1\.0 KB · 단일 raw 파일 · 읽기 전용 · 선택 확인/);
  assert.equal(__testHooks.isPickerCancellation({ name: "AbortError" }), true);
  assert.equal(__testHooks.isPickerCancellation({ name: "NotAllowedError" }), false);
});

test("mobile browsers select the source read-only and skip direct provider output creation", async () => {
  assert.equal(__testHooks.prefersDownloadOutput({ userAgentData: { mobile: true } }), true);
  assert.equal(__testHooks.prefersDownloadOutput({ userAgent: "Mozilla/5.0 (Linux; Android 16)" }), true);
  assert.equal(__testHooks.prefersDownloadOutput({ userAgent: "SamsungBrowser/28.0 Mobile" }), true);
  assert.equal(__testHooks.prefersDownloadOutput({
    userAgentData: { mobile: false },
    userAgent: "Mozilla/5.0 (Macintosh) Chrome/140",
  }), false);
  assert.deepEqual(
    __testHooks.sourceDirectoryPickerOptions({ userAgentData: { mobile: true } }),
    { id: "srwf-stock-directory", mode: "read" },
  );

  const appSource = await readFile(new URL("../assets/app.mjs", import.meta.url), "utf8");
  const applyStart = appSource.indexOf("async function applyPatch(");
  const applyEnd = appSource.indexOf("\nfunction startPatchDownloadFallback(", applyStart);
  const applySource = appSource.slice(applyStart, applyEnd);
  assert.match(applySource, /const mobileDownload = prefersDownloadOutput\(\)/);
  assert.ok(
    applySource.indexOf("startPatchDownloadFallback")
      < applySource.indexOf("ensureDirectoryWritePermission"),
    "mobile output must branch before any document-provider create attempt",
  );
});

test("folder discovery errors explain how to recover on mobile", () => {
  assert.match(
    __testHooks.friendlyDiscSourceError("SOURCE_FILE_COUNT_INVALID").message,
    /IMG\/BIN 하나.*CUE 한 개와 BIN 세 개가 바로 들어 있는 폴더/,
  );
  assert.match(
    __testHooks.friendlyDiscSourceError("CUE_REFERENCE_MISSING").message,
    /Track 1·2·3 BIN이 모두 바로 들어 있는 원본 폴더/,
  );
  assert.match(
    __testHooks.friendlyDiscSourceError("TRACK_SIZE_MISMATCH", "srwf-f").message,
    /Rev\. B/,
  );
  assert.match(
    __testHooks.friendlyDiscSourceError("SOURCE_SET_NOT_FOUND", "srwf-final").message,
    /Rev\. A/,
  );
  assert.match(
    __testHooks.friendlyDiscSourceError("SOURCE_PROFILE_UNSUPPORTED", "srwf-final").message,
    /슈퍼로봇대전 F 완결편.*Rev\. A/,
  );
  assert.match(
    __testHooks.friendlyDiscSourceError("SOURCE_SET_AMBIGUOUS", "srwf-final").message,
    /520 MB/,
  );
  assert.match(
    __testHooks.friendlyDiscSourceError("UNKNOWN_DISC_SOURCE_ERROR").message,
    /원본 폴더를 다시 선택/,
  );
  for (const code of [
    "SOURCE_DIRECTORY_INVALID",
    "SOURCE_DIRECTORY_READ_FAILED",
    "SOURCE_DIRECTORY_TOO_MANY_ENTRIES",
    "SOURCE_SET_AMBIGUOUS",
    "SOURCE_SET_NOT_FOUND",
  ]) {
    const friendly = __testHooks.friendlyDiscSourceError(code);
    assert.match(friendly.title, /폴더|원본/);
    assert.match(friendly.message, /폴더/);
  }
});

test("same-folder output creation uses the exact fixed name and refuses existing BIN or CUE", async () => {
  const calls = [];
  const directoryHandle = {
    async *entries() {
      yield ["unrelated.txt", { kind: "file" }];
    },
    async getFileHandle(name, options) {
      calls.push({ name, options });
      if (!options.create) throw Object.assign(new Error("missing"), { name: "NotFoundError" });
      return {
        name,
        async getFile() {
          throw new Error("new Android content URI must not be read immediately");
        },
        async createWritable() {
          return null;
        },
      };
    },
  };
  const handle = await __testHooks.createUnusedFileHandle(
    directoryHandle,
    "patched.bin",
    ["patched.cue"],
  );
  assert.equal(handle.name, "patched.bin");
  assert.deepEqual(calls, [
    { name: "patched.bin", options: { create: false } },
    { name: "patched.cue", options: { create: false } },
    { name: "patched.bin", options: { create: true } },
  ]);

  for (const existingName of ["PATCHED.BIN", "Patched.Cue"]) {
    let createCalls = 0;
    await assert.rejects(
      () => __testHooks.createUnusedFileHandle({
        async *entries() {
          yield [existingName, { kind: "file" }];
        },
        async getFileHandle() {
          createCalls += 1;
        },
      }, "patched.bin", ["patched.cue"]),
      (error) => error?.code === "OUTPUT_NAME_EXISTS",
    );
    assert.equal(createCalls, 0, "known existing outputs must never be opened or overwritten");
  }

  // 충돌을 알릴 때는 폴더에 실제로 있는 파일과 그 크기(빈 파일인지)만 함께 알린다. 기존
  // 파일은 메타데이터만 읽고 쓰기 대상으로 열지 않는다.
  let conflictCreateCalls = 0;
  let conflictWritableCalls = 0;
  const existingFile = (name, size) => ({
    kind: "file",
    name,
    async getFile() {
      return new File([new Uint8Array(size)], name);
    },
    async createWritable() {
      conflictWritableCalls += 1;
    },
  });
  await assert.rejects(
    () => __testHooks.createUnusedFileHandle({
      async *entries() {
        yield ["stock.bin", existingFile("stock.bin", 9)];
        yield ["patched.bin", existingFile("patched.bin", 5)];
        yield ["Patched.Cue", existingFile("Patched.Cue", 0)];
      },
      async getFileHandle() {
        conflictCreateCalls += 1;
      },
    }, "patched.bin", ["patched.cue"]),
    (error) => {
      assert.equal(error?.code, "OUTPUT_NAME_EXISTS");
      assert.deepEqual(error.existingOutputs, [
        { name: "patched.bin", size: 5 },
        { name: "Patched.Cue", size: 0 },
      ]);
      return true;
    },
  );
  assert.equal(conflictCreateCalls, 0);
  assert.equal(conflictWritableCalls, 0);
  assert.equal(
    __testHooks.friendlyOutputCreationError({
      code: "OUTPUT_NAME_EXISTS",
      existingOutputs: [{ name: "patched.bin", size: 5 }, { name: "Patched.Cue", size: 0 }],
    }).message,
    "원본 폴더의 기존 BIN과 빈 CUE는 덮어쓰지 않습니다. ‘다운로드로 받기’로 BIN과 CUE를 함께 받으세요.",
  );

  const appSource = await readFile(new URL("../assets/app.mjs", import.meta.url), "utf8");
  assert.doesNotMatch(appSource, /\.removeEntry\s*\(/);
  assert.doesNotMatch(appSource, /createOutputSuffix|\[a-f0-9\]\{24\}/);
});

test("a failed fixed-name output retries only through its session-owned handle", async () => {
  const ownedHandle = {
    name: "patched.bin",
    async createWritable() {
      return null;
    },
  };
  let directoryReads = 0;
  let createCalls = 0;
  const directoryHandle = {
    async *entries() {
      directoryReads += 1;
      yield ["patched.bin", { kind: "file" }];
    },
    async getFileHandle() {
      createCalls += 1;
      throw new Error("an owned retry must not reopen a same-name directory entry");
    },
  };

  const retryHandle = await __testHooks.getOrCreateOwnedOutputHandle(
    directoryHandle,
    "patched.bin",
    ["patched.cue"],
    ownedHandle,
  );
  assert.equal(retryHandle, ownedHandle);
  assert.equal(directoryReads, 0);
  assert.equal(createCalls, 0);

  await assert.rejects(
    () => __testHooks.getOrCreateOwnedOutputHandle(
      directoryHandle,
      "other.bin",
      [],
      ownedHandle,
    ),
    (error) => error?.code === "OUTPUT_HANDLE_INVALID",
  );

  const appSource = await readFile(new URL("../assets/app.mjs", import.meta.url), "utf8");
  assert.match(
    appSource,
    /state\.cueHandle\s*=\s*cueHandle;\s*const savedCueHandle\s*=\s*await writeCueFile/s,
  );
  assert.match(
    appSource,
    /state\.cueHandle\s*=\s*null;\s*elements\.errorPanel\.hidden\s*=\s*true;/s,
  );
  assert.match(
    appSource,
    /state\.outputMode === "directory" && state\.outputHandle[\s\S]*?return;/,
  );
});

test("same-folder output permission request keeps the Patch-button activation path", async () => {
  const calls = [];
  let settlePermission;
  const permissionResult = new Promise((resolve) => {
    settlePermission = resolve;
  });
  const directoryHandle = {
    async getFileHandle() {},
    requestPermission(options) {
      calls.push({ operation: "request", options });
      return permissionResult;
    },
  };

  const operation = __testHooks.ensureDirectoryWritePermission(directoryHandle);
  assert.deepEqual(calls, [
    { operation: "request", options: { mode: "readwrite" } },
  ]);
  settlePermission("granted");
  await operation;

  await assert.rejects(
    () => __testHooks.ensureDirectoryWritePermission({
      async getFileHandle() {},
      requestPermission() {
        return Promise.resolve("denied");
      },
    }),
    (error) => error?.code === "OUTPUT_PERMISSION_DENIED",
  );

  await __testHooks.ensureDirectoryWritePermission({
    async getFileHandle() {},
  });
});

test("output creation failures distinguish permission, space, and Android provider errors", () => {
  assert.match(
    __testHooks.friendlyOutputCreationError({ name: "NotAllowedError" }).title,
    /편집 권한/,
  );
  assert.match(
    __testHooks.friendlyOutputCreationError({ name: "QuotaExceededError" }, "srwf-f").message,
    /579 MB/,
  );
  assert.match(
    __testHooks.friendlyOutputCreationError({ name: "QuotaExceededError" }, "srwf-final").message,
    /520 MB/,
  );
  assert.match(
    __testHooks.friendlyOutputCreationError({ name: "InvalidStateError" }).message,
    /안드로이드 파일 공급자/,
  );
  assert.match(
    __testHooks.friendlyOutputCreationError({ code: "OUTPUT_DIRECTORY_MISSING" }).message,
    /다시 연 경우에만/,
  );
  assert.match(
    __testHooks.friendlyOutputCreationError({ code: "OUTPUT_NAME_EXISTS" }).title,
    /같은 이름/,
  );
  // 기존 파일은 앞서 검증을 마친 결과일 수 있으므로 지우라고 하지 않는다.
  assert.doesNotMatch(
    __testHooks.friendlyOutputCreationError({ code: "OUTPUT_NAME_EXISTS" }).message,
    /삭제|지우/,
  );
  // 그대로 써도 된다는 말은 내용 있는 BIN과 CUE를 함께 확인했을 때만 한다. 폴더 목록을
  // 알지 못하거나 크기를 읽지 못한 파일은 온전하다고 보지 않는다.
  const conflictMessage = (existingOutputs) => __testHooks.friendlyOutputCreationError({
    code: "OUTPUT_NAME_EXISTS",
    existingOutputs,
  }).message;
  assert.equal(
    conflictMessage([{ name: "a.bin", size: 5 }, { name: "a.cue", size: 3 }]),
    "원본 폴더의 기존 BIN/CUE는 덮어쓰지 않습니다. 앞서 패치를 마친 결과라면 그대로 쓰면 됩니다.",
  );
  for (const existingOutputs of [
    undefined,
    [{ name: "a.bin", size: null }, { name: "a.cue", size: null }],
    [{ name: "a.bin", size: 5 }, { name: "a.cue", size: null }],
    [{ name: "a.bin", size: null }, { name: "a.cue", size: 3 }],
  ]) {
    assert.doesNotMatch(conflictMessage(existingOutputs), /그대로 쓰면|삭제|지우/);
    assert.match(conflictMessage(existingOutputs), /‘다운로드로 받기’로 BIN과 CUE를 함께 받으세요\.$/);
  }
  assert.equal(
    conflictMessage([{ name: "a.bin", size: null }]),
    "원본 폴더의 기존 BIN은 덮어쓰지 않습니다. ‘다운로드로 받기’로 BIN과 CUE를 함께 받으세요.",
  );
});

test("Android output failure automatically prepares fixed-name verified BIN and CUE downloads", async () => {
  const plan = __testHooks.createDownloadOutputPlan(
    "SRWF-KOR-20260814-v0.1.1.bin",
    "SRWF-KOR-20260814-v0.1.1.cue",
  );
  assert.deepEqual(plan, {
    imageName: "SRWF-KOR-20260814-v0.1.1.bin",
    cueName: "SRWF-KOR-20260814-v0.1.1.cue",
  });
  assert.throws(
    () => __testHooks.createDownloadOutputPlan("patched.bin", "different.cue"),
    (error) => error?.code === "OUTPUT_NAME_INVALID",
  );
  assert.equal(__testHooks.canOfferDownloadFallback({ name: "InvalidStateError" }), true);
  assert.equal(__testHooks.canOfferDownloadFallback({ code: "OUTPUT_PROVIDER_FAILED" }), true);
  assert.equal(__testHooks.canOfferDownloadFallback({ code: "OUTPUT_DIRECTORY_MISSING" }), false);
  assert.equal(__testHooks.canOfferDownloadFallback({ code: "OUTPUT_NAME_EXISTS" }), false);

  const [appSource, html, css] = await Promise.all([
    readFile(new URL("../assets/app.mjs", import.meta.url), "utf8"),
    readFile(new URL("../index.html", import.meta.url), "utf8"),
    readFile(new URL("../assets/style.css", import.meta.url), "utf8"),
  ]);
  assert.match(appSource, /beginWorkerOperation\("BUILD_PATCH_DOWNLOAD"/);
  assert.match(appSource, /canOfferDownloadFallback\(error\)[\s\S]*?startPatchDownloadFallback\(\{ reason: "provider" \}\)/);
  assert.match(appSource, /operation === "BUILD_PATCH_DOWNLOAD"[\s\S]*?state\.downloadFallbackReady = true;[\s\S]*?다운로드 재시도/);
  assert.doesNotMatch(appSource, /showSaveFilePicker|APPLY_PATCH_ZIP|archiveFallbackReady/);
  assert.match(html, /id="downloadActions" hidden/);
  assert.match(html, /<a class="download-link is-bin" id="downloadBinLink">패치 BIN 다운로드<\/a>/);
  assert.match(html, /<a class="download-link is-cue" id="downloadCueLink">CUE 다운로드<\/a>/);
  assert.doesNotMatch(html, /downloadHardwareCueLink|실기용 CUE|\(임시\)/);
  assert.match(
    await readFile(new URL("../assets/style.css", import.meta.url), "utf8"),
    /@media \(max-height: 620px\) and \(max-width: 760px\)[\s\S]*?\.apply-card\.is-complete \.apply-main\s*\{\s*display:\s*none;/,
    "short mobile completion must give the verified download panel the full patch zone",
  );
  assert.match(appSource, /elements\.successTitle\.textContent = downloadOutput\s*\? "검증 완료 · BIN\/CUE 다운로드 준비"/);
  assert.match(css, /@media \(max-width: 760px\)[\s\S]*?\.download-link \{[\s\S]*?min-height: 44px;/);
  assert.match(css, /\.download-actions\s*\{[^}]*display:\s*flex;[^}]*flex-wrap:\s*wrap;/s);
  assert.match(css, /\.download-link\s*\{[^}]*flex:\s*1 1 0;[^}]*min-width:\s*0;[^}]*justify-content:\s*center;/s);
  assert.match(css, /\.download-help\s*\{[^}]*flex:\s*0 0 100%;[^}]*min-width:\s*0;/s);
  assert.doesNotMatch(css, /\.download-actions\s*\{[^}]*grid-template-columns:/s);

  const revoked = [];
  const originalCreateObjectUrl = URL.createObjectURL;
  const originalRevokeObjectUrl = URL.revokeObjectURL;
  let nextUrl = 0;
  URL.createObjectURL = () => `blob:test-${nextUrl += 1}`;
  URL.revokeObjectURL = (url) => revoked.push(url);
  try {
    __testHooks.installDownloadArtifacts({
      outputBlob: new Blob([new Uint8Array([1, 2, 3])]),
      imageName: plan.imageName,
      cueName: plan.cueName,
      targetSha256: F_V04_TARGET_SHA256,
    }, plan, 3, F_V04_TARGET_SHA256);
    assert.equal(element("downloadBinLink").getAttribute("href"), "blob:test-1");
    assert.equal(element("downloadBinLink").getAttribute("download"), plan.imageName);
    assert.equal(element("downloadCueLink").getAttribute("href"), "blob:test-2");
    assert.equal(element("downloadCueLink").getAttribute("download"), plan.cueName);
    assert.equal(element("downloadActions").hidden, false);
    assert.match(element("downloadHelp").textContent, /두 파일을 각각 내려받아 같은 폴더에 두세요/);
    assert.deepEqual(revoked, [], "links must remain valid after being exposed");

    __testHooks.clearDownloadArtifacts();
    assert.deepEqual(revoked, ["blob:test-1", "blob:test-2"]);
    assert.equal(element("downloadBinLink").hasAttribute("href"), false);
    assert.equal(element("downloadCueLink").hasAttribute("href"), false);
    assert.equal(element("downloadActions").hidden, true);
  } finally {
    URL.createObjectURL = originalCreateObjectUrl;
    URL.revokeObjectURL = originalRevokeObjectUrl;
  }
});

test("retained F v0.4 mobile download CUE uses its pinned four-track geometry", async () => {
  const plan = __testHooks.createDownloadOutputPlan(
    "SRWF-KOR-20260915-v0.4-a.bin",
    "SRWF-KOR-20260915-v0.4-a.cue",
  );
  const createdBlobs = [];
  const revoked = [];
  const originalCreateObjectUrl = URL.createObjectURL;
  const originalRevokeObjectUrl = URL.revokeObjectURL;
  URL.createObjectURL = (blob) => {
    createdBlobs.push(blob);
    return `blob:cue-${createdBlobs.length}`;
  };
  URL.revokeObjectURL = (url) => revoked.push(url);
  try {
    __testHooks.installDownloadArtifacts({
      outputBlob: new Blob([new Uint8Array([1, 2, 3])]),
      imageName: plan.imageName,
      cueName: plan.cueName,
      targetSha256: F_V04_TARGET_SHA256,
    }, plan, 3, F_V04_TARGET_SHA256);

    // BIN 과 CUE 두 개뿐이다. 실기용 CUE 를 따로 두지 않고 기본 CUE 가 곧 실기용이다.
    assert.equal(createdBlobs.length, 2);
    assert.equal(element("downloadCueLink").getAttribute("download"), plan.cueName);
    assert.equal(
      await createdBlobs[1].text(),
      `FILE "${plan.imageName}" BINARY\r\n${F_V04_FOUR_TRACK_CUE_BODY}`,
    );
    assert.doesNotMatch(element("downloadHelp").textContent, /임시|실기용|SAROO/);

    __testHooks.clearDownloadArtifacts();
    assert.deepEqual(revoked, ["blob:cue-1", "blob:cue-2"]);
  } finally {
    URL.createObjectURL = originalCreateObjectUrl;
    URL.revokeObjectURL = originalRevokeObjectUrl;
  }
});

test("accepted release manifests expose clean version-only BIN and CUE names", async () => {
  for (const [manifestName, imageName, cueName] of [
    ...[
      ["srwf-f", "SRWF", "20260928", "0-5", "0.5"],
      ["srwf-final", "SRWFIN", "20261005", "0-3", "0.3"],
    ].flatMap(([gameId, prefix, date, idVersion, version]) => ["a", "b", "c"].map((font) => [
      `${gameId}-${date}-v${idVersion}-${font}.json`,
      `${prefix}-KOR-${date}-v${version}-${font}.bin`,
      `${prefix}-KOR-${date}-v${version}-${font}.cue`,
    ])),
  ]) {
    const release = JSON.parse(await readFile(
      new URL(`../releases/${manifestName}`, import.meta.url),
      "utf8",
    ));
    assert.equal(release.target.filename, imageName);
    assert.equal(release.target.cueFilename, cueName);
    assert.doesNotMatch(release.target.filename, /-[a-f0-9]{24}\.bin$/i);
    assert.doesNotMatch(release.target.cueFilename, /-[a-f0-9]{24}\.cue$/i);
    assert.deepEqual(
      __testHooks.createDownloadOutputPlan(release.target.filename, release.target.cueFilename),
      { imageName, cueName },
    );
  }
});

test("each game exposes only its current and previous accepted font families", async () => {
  const index = JSON.parse(await readFile(
    new URL("../manifest/releases.json", import.meta.url),
    "utf8",
  ));
  const game = index.games.find((entry) => entry.id === "srwf-f");
  const finalGame = index.games.find((entry) => entry.id === "srwf-final");
  const fReleases = index.releases.filter((entry) => entry.gameId === "srwf-f");
  const finalReleases = index.releases.filter((entry) => entry.gameId === "srwf-final");

  // 목록은 최신이 맨 위다. 새 릴리스가 들어오면 기본 선택도 그 최신본으로 옮긴다.
  assert.equal(game.defaultReleaseId, "srwf-f-20260928-v0-5-a");
  assert.deepEqual(
    fReleases.map((entry) => entry.id),
    ["srwf-f-20260928-v0-5-a", "srwf-f-20260928-v0-5-b", "srwf-f-20260928-v0-5-c"],
  );
  assert.deepEqual(
    fReleases.map((entry) => entry.label),
    ["2026.09.28 · v0.5", "2026.09.28 · v0.5", "2026.09.28 · v0.5"],
  );
  assert.equal(fReleases.every((entry) => entry.state === "ACCEPTED"), true);
  assert.equal(finalGame.status, "HAS_ACCEPTED_RELEASE");
  assert.equal(finalGame.defaultReleaseId, "srwf-final-20261005-v0-3-c");
  assert.deepEqual(
    finalReleases.map((entry) => entry.id),
    [
      "srwf-final-20261005-v0-3-a",
      "srwf-final-20261005-v0-3-b",
      "srwf-final-20261005-v0-3-c",
    ],
  );
  assert.equal(finalReleases.every((entry) => entry.state === "ACCEPTED"), true);
  assert.equal(index.releases.length, 6);
  for (const releaseId of Object.keys(REMOVED_CUE_TARGETS)) {
    assert.ok(!index.releases.some((entry) => entry.id === releaseId), `${releaseId} must stay archived`);
  }
});

test("legacy F v0.4 patched-image CUE has the pinned four-track geometry", () => {
  const imageName = "SRWF-KOR-20260915-v0.4-a.bin";
  assert.equal(
    __testHooks.buildPatchedImageCue(imageName, F_V04_TARGET_SHA256),
    `FILE "${imageName}" BINARY\r\n${F_V04_FOUR_TRACK_CUE_BODY}`,
  );
  assert.throws(
    () => __testHooks.buildPatchedImageCue("unsafe.bin\"\r\nFILE \"other.bin", F_V04_TARGET_SHA256),
    (error) => error?.code === "MANIFEST_INVALID",
  );
});

test("archived and withdrawn target hashes have no public CUE layout", () => {
  for (const [releaseId, targetSha256] of Object.entries(REMOVED_CUE_TARGETS)) {
    assert.throws(
      () => __testHooks.buildPatchedImageCue(`${releaseId}.bin`, targetSha256),
      (error) => error?.code === "CUE_LAYOUT_MISSING",
      `${releaseId} must not borrow a retained release's layout`,
    );
  }
  // 새 결과 이미지는 트랙 구성을 등록하기 전까지 다른 릴리스 구성을 빌려 쓰지 않는다.
  for (const unpinned of ["b".repeat(64), STOCK_PROFILE.sha256, STOCK_PROFILE.id]) {
    assert.throws(
      () => __testHooks.buildPatchedImageCue("srwf-kor-v5-r001.bin", unpinned),
      (error) => error?.code === "CUE_LAYOUT_MISSING",
    );
  }
});

test("every indexed release pins the CUE track layout of its accepted target image", async () => {
  const index = JSON.parse(await readFile(new URL("../manifest/releases.json", import.meta.url), "utf8"));
  const pinned = new Set(__testHooks.PATCHED_IMAGE_CUE_TRACKS.keys());
  const indexedTargets = [];
  for (const row of index.releases) {
    const manifest = JSON.parse(await readFile(new URL(`../${row.manifest}`, import.meta.url), "utf8"));
    indexedTargets.push(manifest.target.sha256);
    assert.ok(pinned.has(manifest.target.sha256), `${row.id} has no pinned CUE layout`);
  }
  // Keep the exact legacy CUE layouts for already-installed prior releases.
  // These hashes are not selectable and have no downloadable patch payload.
  const retiredTargetHashes = [
    "f3292551e827ac66d4406a2994350342d9084a5d24a121a70185029fba574a3e",
    "fe713fcab98279f8f6ffe6da45c145bcf75ab70ebe7361e733b71559b94f8589",
    "5489ed4e2d980a0010ecffba3801621b88cf20d7aa317811eddcd37eff13fe5f",
    "b882fec4d79b866bc5ff162fdf460e0eedf5b7b31033f7048f8cce9f3ffe357c",
    "7a80036d11f66b0afd1110b5e34b1b673228ad5ac9350d6967e2f36716ed43e2",
    "118450235e03d664241d926e2f02f87438670074d51827a953c0be1132d0b547",
  ];
  assert.deepEqual([...pinned].sort(), [...new Set([...indexedTargets, ...retiredTargetHashes])].sort());
});

test("CUE writer creates the exact fixed sibling file and commits its complete contents", async () => {
  const writes = [];
  let closeCount = 0;
  let abortCount = 0;
  const directoryHandle = {
    async getFileHandle(name, options) {
      assert.equal(name, "srwf-kor-v5-r001.cue");
      assert.deepEqual(options, { create: true });
      return {
        name,
        async getFile() {
          return { size: 0 };
        },
        async createWritable(options) {
          assert.deepEqual(options, { keepExistingData: false });
          return {
            async write(value) {
              writes.push(value);
            },
            async close() {
              closeCount += 1;
            },
            async abort() {
              abortCount += 1;
            },
          };
        },
      };
    },
  };

  const cueHandle = await __testHooks.writeCueFile(
    directoryHandle,
    "srwf-kor-v5-r001.cue",
    "srwf-kor-v5-r001.bin",
    F_V04_TARGET_SHA256,
  );

  assert.equal(cueHandle.name, "srwf-kor-v5-r001.cue");
  assert.deepEqual(writes, [
    `FILE "srwf-kor-v5-r001.bin" BINARY\r\n${F_V04_FOUR_TRACK_CUE_BODY}`,
  ]);
  assert.equal(closeCount, 1);
  assert.equal(abortCount, 0);

  await assert.rejects(
    () => __testHooks.writeCueFile(
      { async getFileHandle() { throw new Error("an unpinned layout must not create a CUE file"); } },
      "srwf-kor-v5-r001.cue",
      "srwf-kor-v5-r001.bin",
      "b".repeat(64),
    ),
    (error) => error?.code === "CUE_LAYOUT_MISSING",
  );
});

test("CUE writer aborts write and close failures without masking the original error", async (t) => {
  for (const failurePoint of ["write", "close"]) {
    await t.test(failurePoint, async () => {
      const operationFailure = new Error(`synthetic CUE ${failurePoint} failure`);
      let abortReason = null;
      let writeCount = 0;
      let closeCount = 0;
      const directoryHandle = {
        async getFileHandle(name) {
          return {
            name,
            async getFile() {
              return { size: 0 };
            },
            async createWritable() {
              return {
                async write() {
                  writeCount += 1;
                  if (failurePoint === "write") throw operationFailure;
                },
                async close() {
                  closeCount += 1;
                  if (failurePoint === "close") throw operationFailure;
                },
                async abort(reason) {
                  abortReason = reason;
                  throw new Error("synthetic CUE abort failure");
                },
              };
            },
          };
        },
      };

      await assert.rejects(
        () => __testHooks.writeCueFile(
          directoryHandle,
          "srwf-kor-v5-r001.cue",
          "srwf-kor-v5-r001.bin",
          F_V04_TARGET_SHA256,
        ),
        (error) => error === operationFailure,
      );
      assert.equal(abortReason, operationFailure);
      assert.equal(writeCount, 1);
      assert.equal(closeCount, failurePoint === "close" ? 1 : 0);
    });
  }
});

test("CUE retry reuses the exact handle created by this page after a write failure", async () => {
  const operationFailure = new Error("synthetic first CUE write failure");
  let writableCount = 0;
  let successfulText = null;
  const ownedCueHandle = {
    name: "srwf-kor-v5-r001.cue",
    async createWritable() {
      writableCount += 1;
      const attempt = writableCount;
      return {
        async write(value) {
          if (attempt === 1) throw operationFailure;
          successfulText = value;
        },
        async close() {},
        async abort() {},
      };
    },
  };
  const directoryHandle = {
    async *entries() {
      yield [ownedCueHandle.name, { kind: "file" }];
    },
    async getFileHandle() {
      throw new Error("retry must not reopen or overwrite the fixed-name CUE");
    },
  };

  await assert.rejects(
    () => __testHooks.writeCueFile(
      directoryHandle,
      ownedCueHandle.name,
      "srwf-kor-v5-r001.bin",
      F_V04_TARGET_SHA256,
      ownedCueHandle,
    ),
    (error) => error === operationFailure,
  );
  const result = await __testHooks.writeCueFile(
    directoryHandle,
    ownedCueHandle.name,
    "srwf-kor-v5-r001.bin",
    F_V04_TARGET_SHA256,
    ownedCueHandle,
  );
  assert.equal(result, ownedCueHandle);
  assert.equal(writableCount, 2);
  assert.match(successfulText, /^FILE "srwf-kor-v5-r001\.bin" BINARY\r\n/);
});

test("successful patch completion auto-saves CUE and exposes retry only after CUE failure", async () => {
  const [html, appSource, css] = await Promise.all([
    readFile(new URL("../index.html", import.meta.url), "utf8"),
    readFile(new URL("../assets/app.mjs", import.meta.url), "utf8"),
    readFile(new URL("../assets/style.css", import.meta.url), "utf8"),
  ]);

  const cueButtonMarkup = html.match(
    /<button\b[^>]*\bid="cueButton"[^>]*>[\s\S]*?<\/button>/,
  )?.[0];
  assert.ok(cueButtonMarkup, "the CUE retry button must remain in the document");
  assert.match(cueButtonMarkup, /\bhidden(?:\s|>|=)/);
  assert.match(cueButtonMarkup, /CUE 파일 다시 저장/);
  assert.doesNotMatch(html, /hardwareCue|실기용 CUE|\(임시\)/);
  assert.match(css, /\[hidden\]\s*\{[^}]*display:\s*none\s*!important/s);

  const completionStart = appSource.indexOf("function handleOperationComplete(");
  const completionEnd = appSource.indexOf("\nfunction handleOperationFailure(", completionStart);
  assert.ok(completionStart >= 0 && completionEnd > completionStart);
  const completionSource = appSource.slice(completionStart, completionEnd);
  const applyBranch = completionSource.indexOf('if (operation === "APPLY_PATCH" || operation === "BUILD_PATCH_DOWNLOAD")');
  const completionFlag = completionSource.indexOf("state.patchCompleted = true", applyBranch);
  const automaticCueSave = completionSource.indexOf("void saveCueFile();", completionFlag);
  assert.ok(
    applyBranch >= 0 && completionFlag > applyBranch && automaticCueSave > completionFlag,
    "a verified APPLY_PATCH completion must trigger automatic CUE saving",
  );
  assert.equal([...completionSource.matchAll(/void saveCueFile\(\);/g)].length, 1);
  assert.match(completionSource, /if \(!downloadOutput\) \{\s*void saveCueFile\(\);\s*\}/);
  assert.match(
    completionSource,
    /installDownloadArtifacts\([\s\S]*?state\.release\.target\.sha256,[\s\S]*?\);/,
    "mobile CUE download creation must use the accepted target image layout",
  );
  assert.match(appSource, /elements\.cueButton\.addEventListener\("click", saveCueFile\);/);
  assert.doesNotMatch(appSource, /hardwareCue|TEMPORARY_HARDWARE|saveTemporaryHardwareCue/);

  const retryVisibilityAssignments = [
    ...appSource.matchAll(/elements\.cueButton\.hidden\s*=\s*([^;]+);/g),
  ];
  assert.ok(retryVisibilityAssignments.length > 1);
  assert.ok(retryVisibilityAssignments.every((match) => /^(?:true|false)$/.test(match[1].trim())));
  const revealAssignments = retryVisibilityAssignments.filter(
    (match) => match[1].trim() === "false",
  );
  assert.equal(revealAssignments.length, 1);
  const failureFunctionStart = appSource.indexOf("function showCueFailure(");
  const nextFunctionStart = appSource.indexOf("\nfunction ", failureFunctionStart + 1);
  assert.ok(failureFunctionStart >= 0, "showCueFailure must own the retry UI");
  assert.ok(
    revealAssignments[0].index > failureFunctionStart
      && revealAssignments[0].index < nextFunctionStart,
    "only CUE failure may reveal the retry button",
  );
  assert.doesNotMatch(
    appSource,
    /elements\.cueButton\.(?:removeAttribute|toggleAttribute)\(\s*["']hidden["']/,
  );
  assert.match(appSource, /const interactionBusy = state\.busy \|\| state\.cueSaving;/);
  assert.match(appSource, /function canChooseSource\(\)[\s\S]*?!state\.busy && !state\.cueSaving/);
  assert.match(appSource, /function warnWhileBusy\(event\)[\s\S]*?!state\.busy && !state\.cueSaving/);

  const cueSaveStart = appSource.indexOf("async function saveCueFile(");
  const cueSaveEnd = appSource.indexOf("\nfunction buildPatchedImageCue(", cueSaveStart);
  const cueSaveSource = appSource.slice(cueSaveStart, cueSaveEnd);
  assert.match(cueSaveSource, /const targetSha256 = state\.release\?\.target\.sha256;/);
  assert.match(
    cueSaveSource,
    /writeCueFile\([\s\S]*?outputHandle\.name,\s*targetSha256,\s*cueHandle,/,
    "desktop CUE writing must use the accepted target image layout",
  );
  assert.match(cueSaveSource, /state\.cueSaving = true;[\s\S]*?updateControls\(\);/);
  assert.match(cueSaveSource, /elements\.errorPanel\.hidden = true;/);
  assert.match(cueSaveSource, /finally \{[\s\S]*?state\.cueSaving = false;[\s\S]*?updateControls\(\);/);
});

test("the patcher is a single-screen workspace instead of a scrolling landing page", async () => {
  const [html, css] = await Promise.all([
    readFile(new URL("../index.html", import.meta.url), "utf8"),
    readFile(new URL("../assets/style.css", import.meta.url), "utf8"),
  ]);

  assert.doesNotMatch(html, /class="hero(?:\s|\")/);
  assert.doesNotMatch(html, /class="site-footer(?:\s|\")/);
  assert.doesNotMatch(html, /class="task-stage"/);
  assert.equal([...html.matchAll(/data-workflow-zone="[^"]+"/g)].length, 3);
  for (const zone of ["release", "source", "patch"]) {
    assert.match(html, new RegExp(`data-workflow-zone="${zone}"`));
  }
  assert.doesNotMatch(html, /data-workflow-(?:step|zone)="output"/);
  assert.doesNotMatch(html, /id="output(?:Button|ButtonText|State|Selection|Name)"/);
  assert.doesNotMatch(html, /data-workflow-zone="(?:release|source|patch)"[^>]*hidden/);
  assert.match(css, /html,\s*\nbody\s*\{[^}]*height:\s*100%[^}]*overflow:\s*hidden/s);
  assert.match(css, /\.patch-workspace\s*\{[^}]*grid-template-columns:\s*minmax\(245px,[^}]*minmax\(300px,[^}]*minmax\(320px,/s);
  assert.match(css, /@media \(max-width: 760px\)[\s\S]*?\.file-selection\s*\{[^}]*display:\s*none\s*!important/s);
  assert.doesNotMatch(css, /\.source-support-row\s*\{/);
  assert.doesNotMatch(css, /\.station-intro\s*\{/);
  assert.match(css, /@media \(max-width: 980px\) and \(min-width: 761px\)[\s\S]*?grid-template-columns:\s*minmax\(0,[^}]*minmax\(0,[^}]*minmax\(0,/s);
  assert.match(css, /\.workflow-zone\.is-active::after,[\s\S]*?animation:\s*workflow-border-flow/);
  assert.match(css, /\.workflow-zone\.is-complete\s*\{[^}]*linear-gradient/s);
  assert.match(css, /\.workflow-zone\.is-error\s*\{[^}]*linear-gradient/s);
  assert.doesNotMatch(css, /\.workflow-zone\.is-complete\s+\.apply-actions\s*\{[^}]*display:\s*none/s);
  assert.match(css, /@media \(prefers-reduced-motion: reduce\)[\s\S]*?\.workflow-zone::after\s*\{[^}]*animation:\s*none\s*!important/s);
  assert.match(html, /id="sourceButtonText"/);
});

test("game and version selectors wrap by their text width instead of fixed column ratios", async () => {
  const css = await readFile(new URL("../assets/style.css", import.meta.url), "utf8");

  // 고정 비율 칼럼은 긴 게임 이름을 잘랐다. 두 칸은 글자가 다 들어갈 때만 나란히 선다.
  assert.doesNotMatch(css, /\.selector-grid\s*\{[^}]*grid-template-columns/s);
  assert.doesNotMatch(css, /0\.78fr\) minmax\(0, 1\.22fr\)/);
  assert.match(css, /\.selector-grid\s*\{[^}]*display:\s*flex[^}]*flex-wrap:\s*wrap/s);
  assert.match(css, /\.selector-grid > div\s*\{[^}]*flex:\s*1 1 0[^}]*max-width:\s*100%/s);
  assert.doesNotMatch(css, /\.selector-grid > div\s*\{[^}]*min-width:\s*0/s);
  // 퍼센트 width 는 select 의 min-content 를 padding 으로 줄이므로 쓰지 않는다.
  assert.match(css, /\.select-wrap select\s*\{[^}]*width:\s*auto[^}]*min-width:\s*0/s);
  assert.doesNotMatch(css, /\.select-wrap select\s*\{[^}]*\bwidth:\s*100%/s);
  // 지원 브라우저에서는 가장 긴 옵션이 아니라 고른 글자 폭이 최소 폭이라 짧은 선택이 칸을 쌓지 않는다.
  assert.match(css, /\.select-wrap select\s*\{[^}]*field-sizing:\s*content/s);
  assert.match(css, /\.selector-grid > \.font-selector\s*\{[^}]*flex:\s*1 1 100%/s);
  // 쌓인 선택 칸으로 카드가 낮은 화면보다 길어지면 잘리지 않고 카드 안에서 스크롤된다.
  assert.match(css, /\.release-card\.workflow-zone\s*\{[^}]*max-height:\s*100%[^}]*overflow-y:\s*auto/s);
  // 테두리 빛 링이 패딩 박스 밖으로 1px 나가면 맞는 화면에도 빈 스크롤바가 생긴다.
  assert.match(css, /\.release-card\.workflow-zone::after\s*\{[^}]*inset:\s*0;[^}]*padding:\s*1px/s);
});

test("patch notes sit between release selection and source selection without adding another workflow zone", async () => {
  const [html, css] = await Promise.all([
    readFile(new URL("../index.html", import.meta.url), "utf8"),
    readFile(new URL("../assets/style.css", import.meta.url), "utf8"),
  ]);
  const releaseSelectPosition = html.indexOf('id="releaseSelect"');
  const patchNotesPosition = html.indexOf('id="patchNotesToggle"');
  const sourceButtonPosition = html.indexOf('id="sourceButton"');

  assert.ok(releaseSelectPosition >= 0, "release selector is missing");
  assert.ok(patchNotesPosition > releaseSelectPosition, "patch notes must follow the release selector");
  assert.ok(sourceButtonPosition > patchNotesPosition, "patch notes must precede the source picker");
  assert.equal([...html.matchAll(/data-workflow-zone="[^"]+"/g)].length, 3);
  assert.doesNotMatch(html, /data-workflow-zone="(?:notes|output)"/);

  const toggleTag = html.match(/<button\b[^>]*\bid="patchNotesToggle"[^>]*>/)?.[0] ?? "";
  assert.match(toggleTag, /\btype="button"/);
  assert.match(toggleTag, /\baria-controls="patchNotesDialog"/);
  assert.match(toggleTag, /\baria-expanded="false"/);
  assert.match(toggleTag, /\bdisabled\b/);

  const dialogTag = html.match(/<dialog\b[^>]*\bid="patchNotesDialog"[^>]*>/)?.[0] ?? "";
  assert.match(dialogTag, /\baria-labelledby="patchNotesHeading"/);
  assert.match(dialogTag, /\baria-modal="true"/);
  assert.match(html, /id="patchNotesVersion"/);
  assert.match(html, /id="patchNotesCount"/);
  assert.match(html, /id="patchNotesKicker"/);
  assert.match(html, /id="patchNotesList"/);
  assert.match(html, /id="patchNotesFooter"/);
  const closeButton = html.match(
    /<button\b[^>]*\bid="patchNotesClose"[^>]*>[\s\S]*?<\/button>/,
  )?.[0] ?? "";
  const closeTag = closeButton.match(/^<button\b[^>]*>/)?.[0] ?? "";
  assert.match(closeTag, /\btype="button"/);
  assert.match(closeButton, /닫기/);
  assert.match(css, /\.patch-note-dialog\.is-summary-only\s*\{[^}]*height:\s*max-content[^}]*max-height:/s);
  assert.match(css, /\.patch-note-dialog\.is-summary-only \.patch-note-dialog-shell\s*\{[^}]*grid-template-rows:\s*auto auto/s);
});

test("indexed and explicitly archived releases retain safe patch-note data", async () => {
  const [
    {
      PATCH_NOTES,
      getPatchNotesForRelease,
      isSafePatchNoteAssetPath,
      isSummaryOnlyPatchNotesRelease,
    },
    releaseIndex,
    verifierSource,
  ] = await Promise.all([
    import("../assets/release-notes.mjs"),
    readFile(new URL("../manifest/releases.json", import.meta.url), "utf8").then(JSON.parse),
    readFile(new URL("../scripts/verify_repo.py", import.meta.url), "utf8"),
  ]);
  const publicAssetAllowlist = Object.fromEntries(
    [...verifierSource.matchAll(/^\s*"(assets\/patch-notes\/[^"]+)":\s*"([0-9a-f]{64})",?\s*$/gm)]
      .map((match) => [match[1], match[2]]),
  );
  const acceptedReleaseIds = releaseIndex.releases
    .filter((release) => release.state === "ACCEPTED")
    .map((release) => release.id);
  const referencedAssets = new Map();

  const noteReleaseIds = [...acceptedReleaseIds, ...ARCHIVED_PATCH_NOTE_RELEASE_IDS];
  // 보관한 노트는 다운로드 목록에 추가하지 않는다.
  assert.ok(ARCHIVED_PATCH_NOTE_RELEASE_IDS.every((id) => !acceptedReleaseIds.includes(id)));
  assert.equal(new Set(noteReleaseIds).size, noteReleaseIds.length);
  assert.deepEqual(Object.keys(PATCH_NOTES).sort(), [...noteReleaseIds].sort());
  for (const releaseId of noteReleaseIds) {
    const notes = getPatchNotesForRelease(releaseId);
    assert.ok(notes, `missing patch notes for ${releaseId}`);
    assert.deepEqual(Object.keys(notes).sort(), notes.bgmTables ? ["bgmTables", "items", "summary", "version"] : ["items", "summary", "version"]);
    if (notes.bgmTables) {
      assert.equal(notes.bgmTables.length, 2);
      for (const table of notes.bgmTables) {
        assert.deepEqual(Object.keys(table).sort(), ["rows", "title"]);
        assert.ok(table.title.trim());
        for (const row of table.rows) {
          assert.equal(row.length, 2);
          assert.ok(row.every(cell => typeof cell === "string" && cell.trim()));
        }
      }
    }
    assert.match(notes.version, /^v\d+\.\d+(?:\.\d+)?$/);
    assert.equal(typeof notes.summary, "string");
    assert.ok(notes.summary.trim().length > 0);
    assert.ok(Array.isArray(notes.items));
    if (!isSummaryOnlyPatchNotesRelease(releaseId)) {
      assert.ok(notes.items.length > 0);
    }
    assert.equal(new Set(notes.items.map((item) => item.id)).size, notes.items.length);

    for (const item of notes.items) {
      assert.deepEqual(
        Object.keys(item).sort(),
        ["asIs", "asIsLabel", "description", "evidenceType", "id", "title", "toBe", "toBeLabel"],
      );
      assert.match(item.id, /^[a-z0-9][a-z0-9-]*$/);
      assert.ok(item.title.trim().length > 0);
      assert.ok(item.description.trim().length > 0);
      assert.doesNotMatch(item.description, /[\r\n]/, `${releaseId}/${item.id} description must be one line`);
      assert.ok(["included", "included-reference", "ram-reference"].includes(item.evidenceType));

      for (const sideName of ["asIs", "toBe"]) {
        const side = item[sideName];
        assert.deepEqual(Object.keys(side).sort(), ["alt", "height", "src", "width"]);
        assert.equal(isSafePatchNoteAssetPath(side.src), true, `${side.src} must be a safe local asset`);
        assert.match(side.src, /^assets\/patch-notes\/[a-z0-9][a-z0-9._/-]*\.(?:png|webp)$/);
        assert.ok(side.alt.trim().length > 0);
        assert.equal(Number.isSafeInteger(side.width) && side.width > 0, true);
        assert.equal(Number.isSafeInteger(side.height) && side.height > 0, true);
        const resolved = new URL(side.src, "https://example.test/ss_srwf_kor_patch/");
        assert.equal(resolved.origin, "https://example.test");
        const previousDimensions = referencedAssets.get(side.src);
        if (previousDimensions) {
          assert.deepEqual(previousDimensions, { width: side.width, height: side.height });
        }
        referencedAssets.set(side.src, { width: side.width, height: side.height });
      }
    }
  }

  const v011Notes = getPatchNotesForRelease("srwf-f-20260814-v0-1-1");
  assert.equal(v011Notes.version, "v0.1.1");
  assert.equal(
    v011Notes.summary,
    "v0.1에서 한국어 프롤로그가 출력되지 않던 문제를 수정한 핫픽스입니다.",
  );
  assert.equal(isSummaryOnlyPatchNotesRelease("srwf-f-20260814-v0-1-1"), true);
  const v011Items = v011Notes.items;
  assert.deepEqual(
    v011Items.map((item) => item.id).sort(),
    [
      "disconnect-confirmation",
      "parts-window-width",
      "preview-body-translation",
      "preview-heading-translation",
      "protagonist-names",
      "sortie-count-position",
      "sortie-unit-pilot-names",
      "split-confirmation",
      "turn-end-boundary",
    ],
  );
  assert.equal(v011Items.length, 9);
  assert.equal(v011Items.some((item) => item.evidenceType === "ram-reference"), false);
  assert.equal(v011Items.some((item) => item.id.endsWith("-inherited")), false);
  const sortieCountPosition = v011Items.find((item) => item.id === "sortie-count-position");
  assert.match(sortieCountPosition.title, /NN기.*위치/);
  assert.match(sortieCountPosition.description, /출격유닛 선택.*붙어 있던.*NN기.*반각 한 칸 오른쪽/);
  assert.deepEqual(
    [sortieCountPosition.asIs.width, sortieCountPosition.asIs.height],
    [188, 42],
  );
  assert.deepEqual(
    [sortieCountPosition.toBe.width, sortieCountPosition.toBe.height],
    [188, 42],
  );
  assert.match(sortieCountPosition.asIs.alt, /제목에 13기가 붙어/);
  assert.match(sortieCountPosition.toBe.alt, /13기 사이.*반각 한 칸/);
  const protagonistNames = v011Items.find((item) => item.id === "protagonist-names");
  assert.match(protagonistNames.description, /이미 한글화된.*설명과 항목명.*유지하고.*주인공 8명.*이름·애칭 표시 경로만.*한국어 데이터/);
  assert.match(protagonistNames.asIs.alt, /설명과 항목명은 한국어.*헥토르.*이름과 애칭은 일본어/);
  assert.match(protagonistNames.toBe.alt, /같은 설정.*헥토르.*한국어.*주인공 설정/);
  assert.ok(v011Items.some((item) => item.evidenceType === "included"));
  assert.ok(v011Items.some((item) => item.evidenceType === "included-reference"));
  assert.equal(
    v011Items.every((item) => ["included", "included-reference"].includes(item.evidenceType)),
    true,
  );
  assert.equal(
    new Set(v011Items.map((item) => `${item.asIs.src}\u0000${item.toBe.src}`)).size,
    v011Items.length,
    "v0.1.1 must not repeat an AS-IS/TO-BE comparison pair",
  );

  const v012Notes = getPatchNotesForRelease("srwf-f-20260815-v0-1-2");
  assert.equal(v012Notes.version, "v0.1.2");
  assert.equal(
    v012Notes.summary,
    "v0.1.1의 프롤로그 제목 화면에서 발생하던 그래픽 깨짐을 수정한 핫픽스입니다.",
  );
  assert.deepEqual(v012Notes.items, []);
  assert.equal(isSummaryOnlyPatchNotesRelease("srwf-f-20260815-v0-1-2"), true);

  const finalNotes = getPatchNotesForRelease(FINAL_RELEASE_ID);
  assert.equal(finalNotes.version, "v0.1");
  // 철회한 시험판 노트는 역사 자료이며 설치 비권장 근거를 유지한다.
  assert.match(finalNotes.summary, /설치를 권하지 않습니다/);
  assert.deepEqual(
    finalNotes.items.map((item) => item.id),
    ["fin-battle-speaker", "fin-karaoke-caption", "fin-battle-dialogue"],
  );
  assert.equal(finalNotes.items.every((item) => item.evidenceType === "included"), true);
  assert.equal(
    finalNotes.items.flatMap((item) => [item.asIs.src, item.toBe.src]).length,
    6,
  );
  assert.equal(isSummaryOnlyPatchNotesRelease(FINAL_RELEASE_ID), false);
  assert.equal(isSummaryOnlyPatchNotesRelease("not-a-public-release"), false);

  assert.deepEqual(Object.keys(publicAssetAllowlist).sort(), [...referencedAssets.keys()].sort());
  for (const [assetPath, dimensions] of referencedAssets) {
    const bytes = await readFile(new URL(`../${assetPath}`, import.meta.url));
    const digest = createHash("sha256").update(bytes).digest("hex");
    assert.equal(publicAssetAllowlist[assetPath], digest, `${assetPath} must be hash-allowlisted`);
    if (assetPath.endsWith(".png")) {
      assert.equal(bytes.readUInt32BE(16), dimensions.width, `${assetPath} width must match its metadata`);
      assert.equal(bytes.readUInt32BE(20), dimensions.height, `${assetPath} height must match its metadata`);
    }
  }

  assert.equal(getPatchNotesForRelease("not-a-public-release"), null);
  assert.equal(isSafePatchNoteAssetPath("assets/patch-notes/example.png"), true);
  for (const unsafe of [
    "https://example.test/example.png",
    "//example.test/example.png",
    "/assets/patch-notes/example.png",
    "../assets/patch-notes/example.png",
    "assets/patch-notes/../example.png",
    "assets\\patch-notes\\example.png",
    "assets/patch-notes/example.png?download=1",
    "assets/patch-notes/example.png#preview",
    "assets/patch-notes/%2e%2e/example.png",
    "assets/patch-notes/example.svg",
  ]) {
    assert.equal(isSafePatchNoteAssetPath(unsafe), false, `${unsafe} must be rejected`);
  }
});

test("Final patch-note comparisons create six lazy images only when opened", async () => {
  const toggle = element("patchNotesToggle");
  const dialog = element("patchNotesDialog");
  const list = element("patchNotesList");
  const kicker = element("patchNotesKicker");
  const footer = element("patchNotesFooter");

  __testHooks.clearPatchNotes();
  __testHooks.renderPatchNotesForRelease(FINAL_RELEASE_ID);
  assert.equal(toggle.disabled, false);
  assert.equal(dialog.open, false);
  assert.equal(dialog.classList.contains("is-summary-only"), false);
  assert.equal(element("patchNotesVersion").textContent, "v0.1");
  assert.equal(element("patchNotesCount").textContent, "3건 · 열기");
  assert.equal(list.hidden, false);
  assert.equal(kicker.hidden, false);
  assert.equal(footer.hidden, false);
  assert.equal(findDescendants(list, (node) => node.tagName === "ARTICLE").length, 0);
  assert.equal(findDescendants(list, (node) => node.tagName === "IMG").length, 0);

  __testHooks.openPatchNotes();
  const cards = findDescendants(list, (node) => node.tagName === "ARTICLE");
  const images = findDescendants(list, (node) => node.tagName === "IMG");
  assert.equal(dialog.open, true);
  assert.equal(toggle.getAttribute("aria-expanded"), "true");
  assert.equal(cards.length, 3);
  assert.equal(images.length, 6);
  for (const image of images) {
    assert.equal(image.loading, "lazy");
    assert.equal(image.decoding, "async");
    assert.match(image.src, new RegExp(`\\?v=${STATIC_ASSET_REVISION}$`));
  }

  __testHooks.renderPatchNotesForRelease("srwf-f-20260815-v0-1-2");
  assert.equal(dialog.open, false);
  assert.equal(dialog.classList.contains("is-summary-only"), true);
  assert.equal(findDescendants(list, (node) => node.tagName === "ARTICLE").length, 0);
  assert.equal(findDescendants(list, (node) => node.tagName === "IMG").length, 0);
});

test("Nightly notes lead with standalone editing and explain optional F, carryover and known controls", async () => {
  const { NIGHTLY } = await import("../assets/nightly-build.mjs");
  const summary = () => element("patchNotesSummary").children.map(node => node.textContent).join("");
  __testHooks.clearPatchNotes();
  __testHooks.renderPatchNotesForRelease(NIGHTLY.id);
  assert.match(summary(), /F부터 하기.+F완부터 하기/);
  assert.match(summary(), /완결편 원본만으로 롬·세이브 에디터/);
  assert.match(summary(), /기타 → F 연동/);
  assert.match(summary(), /기존 F 연동 BIN은 F 본편 원본 대신 쓸 수 없습니다/);
  assert.match(summary(), /Y\+L로 맵 HP\/EN 설정, Y\+R로 기체색 설정/);
  assert.match(summary(), /「표시방법」 창.*방향키로 2×2.*3×3.*외곽선 1px.*OFF.*바로 적용됩니다.*B로 닫아도 선택이 유지됩니다/);
  assert.match(summary(), /전투 예고에서 R을 길게.*전투 배속.*1~4배.*음성 ON.*1배속.*OFF는 음성 재생과 대기 없이 대사와 연출/);
  assert.doesNotMatch(summary(), /A를 누를 때마다 2×2|음성 유지를 끄면|4배속·연속/);
  assert.match(summary(), /알려진 점: 맵 시작 이벤트 중에는 원래 기체색/);
  assert.doesNotMatch(summary(), /F ROM 연동|R로 개선 2쪽을 열고, 방향키로 기체색/);
  assert.match(summary(), /v0\.3 편집본.*옮기/);
  assert.match(summary(), /폰트는 Mona12\(c\) 고정/);
  // Nothing of v0.3 is missing any more, and an edited BIN of any build opens alone.
  assert.match(summary(), /단독판과 F 연동판 모두.*기체 추가.*ALICE/);
  assert.doesNotMatch(summary(), /v0\.4에서는.*넣을 수 없습니다|같은 빌드의 미편집 BIN/);
  assert.doesNotMatch(summary(), /기체·파일럿·무기 수치만/);
  assert.doesNotMatch(summary(), /이전 버전 커스텀 이관은 별도 검수 중/);
  assert.ok(summary().indexOf("F부터 또는 완결편부터 시작") < summary().indexOf("마징가"));
  const expected = summary();
  __testHooks.openPatchNotes();
  assert.equal(element("patchNotesDialog").open, true);
  assert.equal(summary(), expected);
  __testHooks.closePatchNotes();
});

test("FIN v0.3 images expand accessibly without duplicate descriptions", async () => {
  const { getPatchNotesForRelease } = await import("../assets/release-notes.mjs");
  for (const lane of "abc") {
  const id = `srwf-final-20261005-v0-3-${lane}`;
  __testHooks.clearPatchNotes();
  __testHooks.renderPatchNotesForRelease(id);
  __testHooks.openPatchNotes();
  const list = element("patchNotesList");
  const images = findDescendants(list, (node) => node.tagName === "IMG");
  assert.equal(images.length, 6);
  for (const image of images) {
    assert.equal(image.parentNode.tagName, "BUTTON");
    assert.equal(image.parentNode.getAttribute("aria-controls"), "patchImageDialog");
    assert.equal(image.parentNode.getAttribute("aria-haspopup"), "dialog");
  }
  assert.equal(findDescendants(list, (node) => node.className === "patch-note-description").length, 0);
  const summary = getPatchNotesForRelease(id).summary;
  assert.doesNotMatch(summary, /사진 안내|이미지를 누르면/);
  assert.match(getPatchNotesForRelease(id).items[0].asIsLabel, /수정 전/);
  assert.match(summary, /분신 같은 회피 특수기는 이름만 표시됩니다/);
  assert.match(summary, /63화 「운명을 잣는 자들」/);
  assert.match(summary, /78화 「파이널 오퍼레이션」 DC 루트/);
  assert.match(summary, /74화 「거짓 협정」: 아군 출격 시 모함 위치/);
  assert.match(summary, /해당 분기의 출격 결과에는 영향이 없습니다/);
  assert.match(summary, /62화 「결전, 제2 신도쿄시」 후반 맵/);
  assert.doesNotMatch(summary, /63화 「결전, 제2 신도쿄시」/);
  assert.doesNotMatch(summary, /레이 강제 배치|조건 사각형|이벤트 조건 영역/);
  assert.doesNotMatch(summary, /0은 이름만|표시할 수치가 0이면/);
  __testHooks.closePatchNotes();
  }
});

test("hotfix patch notes open as compact summaries without rendering preserved comparison images", async () => {
  const { getPatchNotesForRelease } = await import("../assets/release-notes.mjs");
  const toggle = element("patchNotesToggle");
  const dialog = element("patchNotesDialog");
  const list = element("patchNotesList");
  const kicker = element("patchNotesKicker");
  const footer = element("patchNotesFooter");

  for (const releaseId of [
    "srwf-f-20260814-v0-1-1",
    "srwf-f-20260815-v0-1-2",
  ]) {
    const notes = getPatchNotesForRelease(releaseId);
    __testHooks.clearPatchNotes();
    __testHooks.renderPatchNotesForRelease(releaseId);
    assert.equal(toggle.disabled, false);
    assert.equal(dialog.open, false);
    assert.equal(dialog.classList.contains("is-summary-only"), true);
    assert.equal(element("patchNotesVersion").textContent, notes.version);
    assert.equal(element("patchNotesCount").textContent, "요약 · 열기");
    assert.equal(element("patchNotesSummary").textContent, notes.summary);
    assert.equal(list.hidden, true);
    assert.equal(kicker.hidden, true);
    assert.equal(footer.hidden, true);

    __testHooks.openPatchNotes();
    assert.equal(dialog.open, true);
    assert.equal(toggle.getAttribute("aria-expanded"), "true");
    assert.equal(findDescendants(list, (node) => node.tagName === "IMG").length, 0);
    assert.equal(findDescendants(list, (node) => node.tagName === "ARTICLE").length, 0);
  }

  __testHooks.renderPatchNotesForRelease("not-a-public-release");
  assert.equal(dialog.open, false);
  assert.equal(toggle.disabled, true);
  assert.equal(toggle.getAttribute("aria-expanded"), "false");
  assert.equal(findDescendants(list, (node) => node.tagName === "IMG").length, 0);
  assert.equal(dialog.classList.contains("is-summary-only"), false);
  assert.equal(list.hidden, false);
  assert.equal(kicker.hidden, false);
  assert.equal(footer.hidden, false);
  assert.equal(element("patchNotesVersion").textContent, "—");
  assert.equal(element("patchNotesCount").textContent, "준비 중");
});

test("patch-note UI explicitly distinguishes included changes from RAM reference mockups", async () => {
  const appSource = await readFile(new URL("../assets/app.mjs", import.meta.url), "utf8");

  assert.match(appSource, /evidenceType/);
  assert.match(appSource, /공개 릴리스 반영/);
  assert.match(appSource, /공개 릴리스 반영 · 기능 화면 참고/);
  assert.match(appSource, /RAM 변조 참고 시안/);
  assert.match(appSource, /릴리스 통과 증거 아님/);
});

test("release and patch references are pinned to their release id", () => {
  const releaseId = "v5-r001";
  const row = {
    gameId: "srwf-f",
    id: releaseId,
    state: "ACCEPTED",
    label: "공개 릴리스",
    manifest: `releases/${releaseId}.json`,
    manifestSha256: "a".repeat(64),
  };

  assert.equal(__testHooks.expectedManifestReference(releaseId), row.manifest);
  assert.equal(__testHooks.expectedPatchReference(releaseId), `patches/${releaseId}.srwfp`);
  assert.equal(__testHooks.validateReleaseRow(row).manifest, row.manifest);
  assert.throws(
    () => __testHooks.validateReleaseRow({ ...row, manifest: "releases/other.json" }),
    (error) => error?.code === "RELEASE_ROW_INVALID",
  );
});

test("runtime accepts the retained index and Final manifest without archived file dependencies", async () => {
  const retainedFinalId = "srwf-final-20261005-v0-3-c";
  const [index, retainedFinalManifest] = await Promise.all([
    readFile(new URL("../manifest/releases.json", import.meta.url), "utf8").then(JSON.parse),
    readFile(new URL(`../releases/${retainedFinalId}.json`, import.meta.url), "utf8").then(JSON.parse),
  ]);
  const normalizedRetainedFinal = __testHooks.normalizeReleaseManifest(
    retainedFinalManifest,
    index.releases.find((release) => release.id === retainedFinalId),
    new URL(`../releases/${retainedFinalId}.json`, import.meta.url),
    __testHooks.validateStockProfiles(index.stock_profiles),
  );
  assert.equal(normalizedRetainedFinal.gameId, "srwf-final");
  assert.equal(normalizedRetainedFinal.target.size, 521680656);
  assert.equal(normalizedRetainedFinal.target.sha256, "0fb10cbf4332f94c865c0e8d0a0c7234f8f6083bdbbb5a06198cebff871d195d");
  assert.equal(normalizedRetainedFinal.patch.format, "srwf.sparse-byte-delta.v2");
  const finalManifest = makeFinalReleaseManifest();
  assert.deepEqual(
    index.stock_profiles.find((profile) => profile.gameId === "srwf-final"),
    FINAL_STOCK_PROFILE,
  );
  assert.deepEqual(
    index.releases.find((release) => release.id === FINAL_RELEASE_ID),
    undefined,
  );
  assert.doesNotThrow(() => __testHooks.validateReleaseIndex(index));
  assert.doesNotThrow(() => __testHooks.validateGames(index.games));
  assert.doesNotThrow(() => __testHooks.validateStockProfiles(index.stock_profiles));
  for (const row of index.releases) {
    assert.doesNotThrow(() => __testHooks.validateReleaseRow(row));
  }
  const normalized = normalizeManifest(makeReleaseManifest());
  assert.equal(normalized.patch.recordCount, 1);
  assert.equal(normalized.target.size, STOCK_PROFILE.size);
  const normalizedFinal = normalizeFinalManifest(finalManifest);
  assert.equal(normalizedFinal.gameId, "srwf-final");
  assert.equal(normalizedFinal.source.profileId, FINAL_STOCK_PROFILE.id);
  assert.equal(normalizedFinal.source.sha256, FINAL_STOCK_PROFILE.sha256);
  assert.equal(normalizedFinal.target.filename, "SRWFIN-KOR-20260814-v0.1.bin");
  assert.equal(normalizedFinal.target.cueFilename, "SRWFIN-KOR-20260814-v0.1.cue");
  assert.equal(normalizedFinal.target.sha256, "922b1d15d54acfec5f3923ead2b969226305b35327c17bde9a39754b4ae15901");
  assert.equal(normalizedFinal.patch.size, 3655641);
  assert.equal(normalizedFinal.patch.sha256, "5e26aaef8ed7b91701ac9ffc3f027af27285b56702f26949bce80f84edfd466d");
  assert.equal(normalizedFinal.patch.recordCount, 56913);
  assert.equal(normalizedFinal.patch.bodyUncompressedSize, 5123970);

  const longCommit = makeReleaseManifest({
    provenance: {
      ...makeReleaseManifest().provenance,
      v5Commit: "d".repeat(64),
    },
  });
  assert.doesNotThrow(() => normalizeManifest(longCommit));
});

test("runtime rejects unknown or missing keys at every public object layer", () => {
  const exactIndex = {
    $schema: "../schemas/releases.schema.json",
    schema: "srwf-kor.public-release-index.v2",
    project: { id: "srwf-kor-v5", status: "HAS_ACCEPTED_RELEASE" },
    games: [
      { id: "srwf-f", label: "슈퍼로봇대전 F", status: "HAS_ACCEPTED_RELEASE", defaultReleaseId: "v5-r001" },
      { id: "srwf-final", label: "슈퍼로봇대전 F 완결편", status: "HAS_ACCEPTED_RELEASE", defaultReleaseId: FINAL_RELEASE_ID },
    ],
    stock_profiles: [{ ...STOCK_PROFILE }, { ...FINAL_STOCK_PROFILE }],
    releases: [makeReleaseRow(), makeFinalReleaseRow()],
  };
  const { releases: _removedReleases, ...indexMissingKey } = exactIndex;
  const manifest = makeReleaseManifest();
  const { title: _removedTitle, ...manifestMissingKey } = manifest;

  const invalidContracts = [
    () => __testHooks.validateReleaseIndex({ ...exactIndex, unexpected: true }),
    () => __testHooks.validateReleaseIndex(indexMissingKey),
    () => __testHooks.validateReleaseIndex({
      ...exactIndex,
      project: { ...exactIndex.project, unexpected: true },
    }),
    () => __testHooks.validateStockProfiles([
      { ...STOCK_PROFILE, unexpected: true },
      { ...FINAL_STOCK_PROFILE },
    ]),
    () => __testHooks.validateReleaseRow({ ...makeReleaseRow(), unexpected: true }),
    () => normalizeManifest({ ...manifest, unexpected: true }),
    () => normalizeManifest(manifestMissingKey),
    () => normalizeManifest({
      ...manifest,
      source: { ...manifest.source, unexpected: true },
    }),
    () => normalizeManifest({
      ...manifest,
      target: { ...manifest.target, unexpected: true },
    }),
    () => normalizeManifest({
      ...manifest,
      patch: { ...manifest.patch, unexpected: true },
    }),
    () => normalizeManifest({
      ...manifest,
      provenance: { ...manifest.provenance, unexpected: true },
    }),
  ];

  for (const validate of invalidContracts) {
    assert.throws(validate, (error) => typeof error?.code === "string");
  }
});

test("runtime enforces local schemas, bounded strings, RFC 3339, and lowercase identities", () => {
  const exactIndex = {
    $schema: "../schemas/releases.schema.json",
    schema: "srwf-kor.public-release-index.v2",
    project: { id: "srwf-kor-v5", status: "NO_ACCEPTED_RELEASE" },
    games: [
      { id: "srwf-f", label: "슈퍼로봇대전 F", status: "NO_ACCEPTED_RELEASE", defaultReleaseId: null },
      { id: "srwf-final", label: "슈퍼로봇대전 F 완결편", status: "NO_ACCEPTED_RELEASE", defaultReleaseId: null },
    ],
    stock_profiles: [{ ...STOCK_PROFILE }, { ...FINAL_STOCK_PROFILE }],
    releases: [],
  };
  assert.throws(() => __testHooks.validateReleaseIndex({
    ...exactIndex,
    $schema: "https://example.test/releases.schema.json",
  }));
  assert.throws(() => __testHooks.validateStockProfiles([
    {
      ...STOCK_PROFILE,
      label: " ",
    },
    { ...FINAL_STOCK_PROFILE },
  ]));
  assert.throws(() => __testHooks.validateReleaseRow(makeReleaseRow({
    label: "가".repeat(161),
  })));
  assert.throws(() => __testHooks.validateReleaseRow(makeReleaseRow({
    manifestSha256: "A".repeat(64),
  })));

  for (const version of ["", "bad/version", `v${"1".repeat(32)}`]) {
    assert.throws(() => normalizeManifest(makeReleaseManifest({ version })));
  }
  for (const title of [" ", "가".repeat(161)]) {
    assert.throws(() => normalizeManifest(makeReleaseManifest({ title })));
  }
  for (const publishedAt of [
    "2026-08-09",
    "2023-02-29T12:34:56Z",
    "2026-08-09T24:00:00Z",
    "2026-08-09T12:34:56+24:00",
  ]) {
    assert.throws(() => normalizeManifest(makeReleaseManifest({ publishedAt })));
  }
  assert.equal(__testHooks.isRfc3339DateTime("2024-02-29T23:59:59.123+09:00"), true);

  const uppercaseHashMutations = [
    (manifest) => { manifest.source.sha256 = "C".repeat(64); },
    (manifest) => { manifest.target.sha256 = "B".repeat(64); },
    (manifest) => { manifest.patch.sha256 = "C".repeat(64); },
    (manifest) => { manifest.provenance.buildReceiptSha256 = "E".repeat(64); },
    (manifest) => { manifest.provenance.acceptanceReceiptSha256 = "F".repeat(64); },
  ];
  for (const mutate of uppercaseHashMutations) {
    const manifest = makeReleaseManifest();
    mutate(manifest);
    assert.throws(() => normalizeManifest(manifest));
  }

  for (const length of [39, 41, 63, 65]) {
    const invalidCommit = makeReleaseManifest();
    invalidCommit.provenance.v5Commit = "d".repeat(length);
    assert.throws(() => normalizeManifest(invalidCommit));
  }
});

test("runtime enforces stock-sized targets and all public patch hard limits", () => {
  const wrongTargetSize = makeReleaseManifest();
  wrongTargetSize.target.size = STOCK_PROFILE.size - 1;
  assert.throws(() => normalizeManifest(wrongTargetSize));

  const invalidPatches = [
    { size: 100 },
    { size: 80 * 1024 * 1024 + 1 },
    { recordCount: 0 },
    { recordCount: 2_000_001 },
    { bodyUncompressedSize: 44 },
    { bodyUncompressedSize: 128 * 1024 * 1024 + 1 },
    { recordCount: 2, bodyUncompressedSize: 89 },
  ];
  for (const patchOverrides of invalidPatches) {
    const manifest = makeReleaseManifest();
    manifest.patch = { ...manifest.patch, ...patchOverrides };
    assert.throws(() => normalizeManifest(manifest));
  }

  const twoRecords = makeReleaseManifest();
  twoRecords.patch = {
    ...twoRecords.patch,
    recordCount: 2,
    bodyUncompressedSize: 90,
  };
  assert.doesNotThrow(() => normalizeManifest(twoRecords));
});

const PATCH_FORMAT_V2 = "srwf.sparse-byte-delta.v2";
// F 완결편 v0.1 G541 배치의 결과 크기(221,803 섹터). 인덱스에는 넣지 않은 합성 명세다.
const G541_TARGET_SIZE = 521_680_656;

function makeFinalGrowthManifest({ target = {}, patch = {} } = {}) {
  const manifest = makeFinalReleaseManifest();
  manifest.target = {
    ...manifest.target,
    size: G541_TARGET_SIZE,
    sha256: "ec0e3f3f4fc9eb2ff8c64a897d2a07c95d849a32df5db3f4aa1db121ffb7ea15",
    ...target,
  };
  manifest.patch = {
    ...manifest.patch,
    format: PATCH_FORMAT_V2,
    size: 3_000_000,
    sha256: "c".repeat(64),
    recordCount: 100_000,
    bodyUncompressedSize: 7_000_000,
    ...patch,
  };
  return manifest;
}

test("runtime accepts v2 manifests only for larger sector-aligned targets and keeps v1 descriptors at eight keys", () => {
  const normalized = normalizeFinalManifest(makeFinalGrowthManifest());
  assert.equal(normalized.patch.format, PATCH_FORMAT_V2);
  assert.equal(normalized.target.size, G541_TARGET_SIZE);
  assert.deepEqual(Object.keys(normalized.descriptor), [
    "patchSize",
    "patchSha256",
    "sourceSize",
    "sourceSha256",
    "targetSize",
    "targetSha256",
    "recordCount",
    "bodyUncompressedSize",
    "format",
  ]);
  assert.equal(normalized.descriptor.format, PATCH_FORMAT_V2);
  assert.equal(normalized.descriptor.sourceSize, FINAL_STOCK_PROFILE.size);
  assert.equal(normalized.descriptor.targetSize, G541_TARGET_SIZE);

  // v1 명세와 descriptor는 그대로다.
  const v1 = normalizeFinalManifest(makeFinalReleaseManifest());
  assert.equal(Object.keys(v1.descriptor).length, 8);
  assert.equal(Object.hasOwn(v1.descriptor, "format"), false);

  // F 원본에서도 같은 규칙이다.
  const fGrowth = makeReleaseManifest();
  fGrowth.target = { ...fGrowth.target, size: STOCK_PROFILE.size + 2352 };
  fGrowth.patch = { ...fGrowth.patch, format: PATCH_FORMAT_V2, size: 129, bodyUncompressedSize: 53 };
  assert.equal(normalizeManifest(fGrowth).descriptor.format, PATCH_FORMAT_V2);

  const rejected = [
    // 크기가 같거나 줄어드는 결과는 v2로 만들 수 없다.
    [{ target: { size: FINAL_STOCK_PROFILE.size } }, "MANIFEST_INVALID"],
    [{ target: { size: FINAL_STOCK_PROFILE.size - 2352 } }, "MANIFEST_INVALID"],
    // 2352의 배수가 아닌 결과.
    [{ target: { size: G541_TARGET_SIZE + 1 } }, "MANIFEST_INVALID"],
    [{ target: { size: FINAL_STOCK_PROFILE.size + 2351 } }, "MANIFEST_INVALID"],
    // 증가량 64 MiB 초과 (28,534 섹터 = 67,111,968 B).
    [{ target: { size: FINAL_STOCK_PROFILE.size + 28_534 * 2352 } }, "MANIFEST_INVALID"],
    [{ target: { size: 2 ** 53 } }, "MANIFEST_INVALID"],
    [{ patch: { size: 128 } }, "MANIFEST_INVALID"],
    [{ patch: { size: 80 * 1024 * 1024 + 1 } }, "MANIFEST_INVALID"],
    [{ patch: { bodyUncompressedSize: 13 } }, "MANIFEST_INVALID"],
    [{ patch: { recordCount: 100_000, bodyUncompressedSize: 1_399_999 } }, "MANIFEST_INVALID"],
    [{ patch: { recordCount: 2_000_001 } }, "MANIFEST_INVALID"],
    [{ patch: { format: "srwf.sparse-byte-delta.v3" } }, "MANIFEST_INVALID"],
    [{ target: { size: FINAL_STOCK_PROFILE.size }, patch: { format: "srwf.sparse-byte-delta.v3" } }, "PATCH_FORMAT_UNSUPPORTED"],
  ];
  for (const [overrides, code] of rejected) {
    assert.throws(
      () => normalizeFinalManifest(makeFinalGrowthManifest(overrides)),
      (error) => error?.code === code,
      JSON.stringify(overrides),
    );
  }
  assert.doesNotThrow(() => normalizeFinalManifest(makeFinalGrowthManifest({
    target: { size: FINAL_STOCK_PROFILE.size + 28_532 * 2352 },
    patch: { recordCount: 100_000, bodyUncompressedSize: 1_400_000 },
  })));

  // v1 형식은 결과 크기 규칙이 바뀌지 않는다.
  const v1Growth = makeFinalReleaseManifest();
  v1Growth.target = { ...v1Growth.target, size: G541_TARGET_SIZE };
  assert.throws(() => normalizeFinalManifest(v1Growth), (error) => error?.code === "MANIFEST_INVALID");
});

test("new BIN size copy follows the selected release target size", () => {
  const finalGrowth = { gameId: "srwf-final", target: { size: G541_TARGET_SIZE } };
  assert.equal(__testHooks.outputImageSizeLabel(finalGrowth, "srwf-final"), "522 MB");
  assert.equal(
    __testHooks.outputImageSizeLabel({ gameId: "srwf-final", target: { size: FINAL_STOCK_PROFILE.size } }, "srwf-final"),
    "520 MB",
  );
  assert.equal(
    __testHooks.outputImageSizeLabel({ gameId: "srwf-f", target: { size: STOCK_PROFILE.size } }, "srwf-f"),
    "579 MB",
  );
  // 다른 게임의 릴리스 크기를 빌려 쓰지 않는다.
  assert.equal(__testHooks.outputImageSizeLabel(finalGrowth, "srwf-f"), "579 MB");
  assert.equal(__testHooks.outputImageSizeLabel(null, "srwf-final"), "520 MB");
});

test("an export that does not fit the TSR.BIN slot is explained in Korean with the overshoot", () => {
  const withNumbers = __testHooks.friendlyEditorError(
    "EDITOR_TSR_GROWTH_UNSUPPORTED",
    "The edited TSR.BIN needs 216000 bytes",
    { packedBytes: 216000, slotBytes: 215040, writableBytes: 215040 },
  );
  assert.equal(withNumbers.title, "수정 데이터가 원래 공간보다 큽니다");
  assert.match(withNumbers.message, /216,000바이트/);
  assert.match(withNumbers.message, /215,040바이트/);
  assert.match(withNumbers.message, /960바이트 넘습니다/);
  assert.match(withNumbers.message, /수정본은 만들지 않았습니다/);
  assert.match(withNumbers.message, /되돌린 뒤/);
  for (const details of [undefined, null, {}, { packedBytes: 10, writableBytes: 20 }, { packedBytes: "x", writableBytes: 1 }]) {
    const plain = __testHooks.friendlyEditorError("EDITOR_TSR_GROWTH_UNSUPPORTED", "", details);
    assert.match(plain.message, /허용 공간보다 큽니다/);
    assert.doesNotMatch(plain.message, /undefined|NaN|null/);
    assert.match(plain.message, /수정본은 만들지 않았습니다/);
  }
  assert.match(__testHooks.friendlyEditorError("EDITOR_OUTPUT_INTERNAL", "English detail").title, /이미지 확인/);
  assert.doesNotMatch(__testHooks.friendlyEditorError("EDITOR_OUTPUT_INTERNAL", "English detail").message, /English/);
  // 모르는 코드도 워커의 영어 문장을 화면에 내지 않고 한국어 일반 문구로 막는다.
  const unknown = __testHooks.friendlyEditorError("SOMETHING_ELSE", "details from the core");
  assert.doesNotMatch(unknown.message, /details from the core/);
  assert.match(unknown.message, /다시 시도해 주세요/);
});

test("the copy of a worker error message carries the numbers the worker forwards, and the new tail error has its own copy", () => {
  const message = (error) => ({ type: "ERROR", jobId: "job-00001", error });
  const withNumbers = __testHooks.editorErrorCopy(message({
    code: "EDITOR_TSR_GROWTH_UNSUPPORTED",
    message: "The edited TSR.BIN needs 216000 bytes",
    details: { packedBytes: 216000, slotBytes: 215040, writableBytes: 215040 },
  }));
  assert.equal(withNumbers.title, "수정 데이터가 원래 공간보다 큽니다");
  assert.match(withNumbers.message, /960바이트 넘습니다/);
  const without = __testHooks.editorErrorCopy(message({ code: "EDITOR_TSR_GROWTH_UNSUPPORTED", message: "x", details: null }));
  assert.match(without.message, /허용 공간보다 큽니다/);
  assert.doesNotMatch(without.message, /960/);
  assert.doesNotMatch(__testHooks.editorErrorCopy(message({ code: "SOMETHING_ELSE", message: "from the core" })).message, /from the core/);
  assert.equal(__testHooks.editorErrorCopy({ type: "ERROR" }).title, "에디터 작업을 완료하지 못했습니다");
  const tail = __testHooks.editorErrorCopy(message({ code: "EDITOR_TSR_TAIL_FOREIGN", message: "The bytes behind the stored stream" }));
  assert.match(tail.title, /여백이 원본과 다릅니다/);
  assert.match(tail.message, /원본에서 최신 패치를 다시 만들어 주세요/);
  assert.doesNotMatch(tail.message, /bytes behind/);
});

test('battle source and attachment capacity failures have different Korean explanations',()=>{
 const source=__testHooks.friendlyEditorError('EDITOR_BATTLE_COMPONENT_INVALID','English diagnostics',{component:'hand-points',reason:'source-mismatch'});
 assert.match(source.message,/기준 데이터/);assert.doesNotMatch(source.message,/추가 기체 수|English/);
 const full=__testHooks.friendlyEditorError('EDITOR_BATTLE_COMPONENT_INVALID','',{component:'hand-points',reason:'capacity',usedBytes:3000,limitBytes:2800});
 assert.match(full.message,/3,000바이트/);assert.match(full.message,/200바이트 넘습니다/);
 const generic=__testHooks.friendlyEditorError('EDITOR_BATTLE_COMPONENT_INVALID');
 assert.doesNotMatch(generic.message,/추가 기체 수를 줄이|공개 패치 원본에서 다시 편집/);
});

test("v2 worker errors have Korean copy and source mismatches revoke preparation", () => {
  assert.match(__testHooks.friendlyWorkerError("COPY_SOURCE_MISMATCH").title, /원본 부분 검증/);
  assert.match(__testHooks.friendlyWorkerError("COPY_SOURCE_MISMATCH").message, /옮겨 쓸 원본 구간/);
  assert.match(__testHooks.friendlyWorkerError("PATCH_FORMAT_MISMATCH").title, /패치 형식/);
  assert.match(__testHooks.friendlyWorkerError("DOWNLOAD_BLOB_SIZE_MISMATCH").title, /다운로드 결과/);
  for (const code of [
    "BAD_SIZE",
    "SIZE_NOT_GROWING",
    "GROWTH_TOO_LARGE",
    "TOO_MANY_COPY_RECORDS",
    "RECORD_COUNT_MISMATCH",
    "RECORD_BYTES_MISMATCH",
    "UNKNOWN_RECORD_KIND",
    "DUPLICATE_RECORD",
    "IDENTITY_COPY",
    "COPY_TOO_SHORT",
    "REPLACE_OUT_OF_SOURCE",
    "LITERAL_INSIDE_SOURCE",
    "COPY_SOURCE_OUT_OF_RANGE",
    "EXTENSION_GAP",
  ]) {
    assert.match(__testHooks.friendlyWorkerError(code).title, /패치 데이터 형식/, code);
  }
  assert.match(__testHooks.friendlyWorkerError("DOWNLOAD_ASSEMBLY_INVALID").title, /로컬 패치 작업/);
});

test("worker errors distinguish output, storage, and malformed patch failures", () => {
  assert.match(__testHooks.friendlyWorkerError("OUTPUT_SIZE_MISMATCH").message, /크기/);
  assert.match(__testHooks.friendlyWorkerError("OUTPUT_HANDLE_INVALID").title, /출력 파일/);
  assert.match(__testHooks.friendlyWorkerError("OUTPUT_PERMISSION_DENIED").message, /쓰기 권한|다른 위치/);
  assert.match(__testHooks.friendlyWorkerError("OUTPUT_QUOTA_EXCEEDED").title, /저장 공간/);
  assert.match(__testHooks.friendlyWorkerError("OUTPUT_QUOTA_EXCEEDED", "srwf-final").message, /520 MB/);
  assert.match(__testHooks.friendlyWorkerError("BAD_MAGIC").title, /패치 데이터 형식/);
  assert.match(__testHooks.friendlyWorkerError("BODY_TOO_LARGE").title, /패치 데이터 형식/);
  assert.match(__testHooks.friendlyWorkerError("TRUNCATED_RECORD").title, /패치 데이터 형식/);
  assert.match(__testHooks.friendlyWorkerError("PATCH_DESCRIPTOR_INVALID").title, /패치 명세/);
  assert.match(__testHooks.friendlyWorkerError("PATCH_CACHE_MISMATCH").title, /패치 명세와 캐시/);
  assert.match(__testHooks.friendlyWorkerError("PREPARED_SOURCE_MISSING").title, /원본 준비 상태/);
  assert.match(__testHooks.friendlyWorkerError("UNSUPPORTED_BROWSER").title, /브라우저/);
  assert.doesNotMatch(__testHooks.friendlyWorkerError("TARGET_HASH_MISMATCH").message, /완성 파일/);
});

test("workflow zones expose one clear action and retain truthful completion states", () => {
  __testHooks.setWorkflowPhase("patch");

  const releaseZone = workflowZoneElements[workflowZoneNames.indexOf("release")];
  const sourceZone = workflowZoneElements[workflowZoneNames.indexOf("source")];
  const patchZone = workflowZoneElements[workflowZoneNames.indexOf("patch")];
  assert.equal(releaseZone.dataset.state, "complete");
  assert.equal(releaseZone.classList.contains("is-complete"), true);
  assert.equal(sourceZone.dataset.state, "prepared");
  assert.equal(sourceZone.classList.contains("is-prepared"), true);
  assert.equal(sourceZone.classList.contains("is-complete"), false);
  assert.equal(patchZone.dataset.state, "active");
  assert.equal(patchZone.classList.contains("is-active"), true);

  for (const zone of workflowZoneElements) {
    assert.equal(zone.hidden, false);
    assert.equal(zone.getAttribute("aria-busy"), "false");
  }

  __testHooks.setZoneState("source", "busy", { busy: true });
  assert.equal(sourceZone.dataset.state, "busy");
  assert.equal(sourceZone.getAttribute("aria-busy"), "true");
  assert.equal(sourceZone.classList.contains("is-prepared"), false);
  assert.equal(sourceZone.classList.contains("is-busy"), true);

  __testHooks.setZoneState("source", "error");
  assert.equal(sourceZone.dataset.state, "error");
  assert.equal(sourceZone.classList.contains("is-busy"), false);
  assert.equal(sourceZone.classList.contains("is-error"), true);

  __testHooks.setWorkflowPhase("complete");
  for (const zone of workflowZoneElements) {
    assert.equal(zone.dataset.state, "complete");
    assert.equal(zone.classList.contains("is-complete"), true);
    assert.equal(zone.getAttribute("aria-busy"), "false");
    assert.equal(zone.hidden, false);
  }
});

test("a synchronous Worker construction failure is recovered in the UI", () => {
  globalThis.Worker = class ThrowingWorker {
    constructor() {
      throw new Error("synthetic Worker failure");
    }
  };

  assert.doesNotThrow(() => __testHooks.beginWorkerOperation("PREPARE_SOURCE", {}));
  assert.equal(element("errorPanel").hidden, false);
  assert.match(element("errorTitle").textContent, /파일 작업을 시작할 수 없습니다/);
  assert.equal(element("sourceState").textContent, "준비 실패");
  assert.equal(element("progressPanel").attributes.get("aria-busy"), "false");
});

test("a stalled release request times out and replaces the spinner with server guidance", async () => {
  const originalFetch = globalThis.fetch;
  let requestAborted = false;
  globalThis.fetch = (_url, options = {}) => new Promise((_resolve, reject) => {
    options.signal?.addEventListener("abort", () => {
      requestAborted = true;
      const error = new Error("synthetic timeout");
      error.name = "AbortError";
      reject(error);
    }, { once: true });
  });

  let timeoutError;
  try {
    await __testHooks.fetchJsonDocument(
      new URL("../manifest/releases.json", import.meta.url),
      null,
      5,
    );
    assert.fail("stalled request should have timed out");
  } catch (error) {
    timeoutError = error;
    assert.equal(error?.code, "MANIFEST_FETCH_TIMEOUT");
  } finally {
    globalThis.fetch = originalFetch;
  }
  assert.equal(requestAborted, true);

  const originalConsoleError = console.error;
  console.error = () => {};
  try {
    __testHooks.handleIndexFailure(timeoutError);
  } finally {
    console.error = originalConsoleError;
  }
  assert.equal(element("errorPanel").hidden, false);
  assert.match(element("errorTitle").textContent, /릴리스 목록/);
  assert.match(element("errorMessage").textContent, /서버.*새로고침/);
  assert.match(element("applyHint").textContent, /서버를 다시 실행/);
});

test("an index failure clears facts from the previously selected release", () => {
  element("sourceProfile").textContent = "stale-profile";
  element("targetName").textContent = "stale.img";
  element("publishedAt").textContent = "2026. 08. 09.";

  const originalConsoleError = console.error;
  console.error = () => {};
  try {
    __testHooks.handleIndexFailure(new Error("synthetic index failure"));
  } finally {
    console.error = originalConsoleError;
  }

  assert.equal(element("sourceProfile").textContent, "—");
  assert.equal(element("targetName").textContent, "—");
  assert.equal(element("publishedAt").textContent, "—");
  assert.equal(element("releaseState").textContent, "차단됨");
});

test("font selector loads the exact revision for both games and blocks an absent font", async () => {
  const originalFetch = globalThis.fetch;
  const encoder = new TextEncoder();
  const documents = new Map();
  const rows = [];
  const games = [];
  for (const gameId of ["srwf-f", "srwf-final"]) {
    const version = gameId === "srwf-f" ? "0-4" : "0-1";
    const base = `${gameId}-20260909-v${version}`;
    games.push({ id: gameId, label: gameId, status: "HAS_ACCEPTED_RELEASE", defaultReleaseId: `${base}-a` });
    for (const revision of ["a", "b", "c"]) {
      if (gameId === "srwf-final" && revision === "c") continue;
      const id = `${base}-${revision}`;
      const manifest = gameId === "srwf-f" ? makeReleaseManifest() : makeFinalReleaseManifest();
      manifest.id = id;
      manifest.version = `v${version.replaceAll("-", ".")}-${revision}`;
      manifest.patch.url = `patches/${id}.srwfp`;
      manifest.target.filename = `${id}.bin`;
      manifest.target.cueFilename = `${id}.cue`;
      const bytes = encoder.encode(JSON.stringify(manifest));
      documents.set(`releases/${id}.json`, bytes);
      rows.push(makeReleaseRow({ gameId, id, manifest: `releases/${id}.json`,
        manifestSha256: createHash("sha256").update(bytes).digest("hex") }));
    }
  }
  documents.set("manifest/releases.json", encoder.encode(JSON.stringify({
    $schema: "../schemas/releases.schema.json", schema: "srwf-kor.public-release-index.v2",
    project: { id: "srwf-kor-v5", status: "HAS_ACCEPTED_RELEASE" }, games,
    stock_profiles: [{ ...STOCK_PROFILE }, { ...FINAL_STOCK_PROFILE }], releases: rows,
  })));
  const requests = [];
  globalThis.fetch = async (url) => {
    const path = [...documents.keys()].find((key) => String(url).endsWith(key));
    assert.ok(path, `unexpected request: ${url}`);
    requests.push(path);
    const bytes = documents.get(path);
    return { ok: true, status: 200, headers: { get: () => String(bytes.byteLength) },
      arrayBuffer: async () => bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) };
  };
  try {
    const fresh = await import(`../assets/app.mjs?font-selection=${Date.now()}`);
    await new Promise((resolve) => setTimeout(resolve, 0));
    assert.equal(element("fontSelector").hidden, false);
    assert.equal(element("fontSelect").value, "a");
    assert.equal(element("fontPreview").hidden, false);
    assert.equal(element("fontHelp").hidden, true);
    assert.equal(element("fontSelector").classList.contains("is-visual"), true);
    assert.equal(element("fontSelect").tabIndex, -1);
    assert.equal(element("fontSelect").getAttribute("aria-hidden"), "true");
    assert.equal(element("releaseSelect").children.length, 1);
    assert.equal(element("releaseSelect").disabled, false);
    const previewButtons = () => element("fontPreview").querySelectorAll("button");
    const previewImages = () => findDescendants(element("fontPreview"), (node) => node.tagName === "IMG");
    assert.equal(previewButtons().length, 3);
    assert.equal(previewImages().length, 3);
    const previewSample = previewImages()[0].src.match(
      new RegExp(`assets/font-previews/a-dos-thin-([a-z0-9]+)\\.png\\?v=${STATIC_ASSET_REVISION}$`),
    );
    assert.ok(previewSample);
    assert.ok([
      "beamrifle", "pinpanel", "vesba", "orabegi", "photonbeam",
      "getterbeam", "melee", "gundammk2", "mazingerz",
    ].includes(previewSample[1]));
    for (const [index, image] of previewImages().entries()) {
      const stem = ["a-dos-thin", "b-galmuri11", "c-mona12"][index];
      assert.match(image.src, new RegExp(`assets/font-previews/${stem}-${previewSample[1]}\\.png\\?v=${STATIC_ASSET_REVISION}$`));
    }
    assert.deepEqual(previewButtons().map((button) => button.getAttribute("aria-pressed")), [
      "true", "false", "false",
    ]);
    for (const revision of ["b", "c", "a"]) {
      element("fontSelect").value = revision;
      const loading = fresh.__testHooks.handleFontChange();
      assert.equal(element("fontSelect").disabled, true);
      assert.equal(element("sourceButton").disabled, true);
      await loading;
      assert.equal(element("targetName").textContent, `srwf-f-20260909-v0-4-${revision}.bin`);
      assert.equal(requests.at(-1), `releases/srwf-f-20260909-v0-4-${revision}.json`);
      assert.equal(element("patchButton").disabled, true);
      assert.deepEqual(previewButtons().map((button) => button.getAttribute("aria-pressed")), [
        revision === "a" ? "true" : "false",
        revision === "b" ? "true" : "false",
        revision === "c" ? "true" : "false",
      ]);
    }
    // 완결편도 각자의 폰트 리비전으로 연결된다.
    await fresh.__testHooks.activateGame("srwf-final");
    assert.equal(element("fontSelect").value, "a");
    assert.equal(element("fontSelect").children.find((option) => option.value === "c").disabled, true);
    element("fontSelect").value = "b";
    await fresh.__testHooks.handleFontChange();
    assert.equal(element("targetName").textContent, "srwf-final-20260909-v0-1-b.bin");
    assert.equal(previewButtons().find((button) => button.dataset.font === "c").disabled, true);
    assert.equal(previewButtons().find((button) => button.dataset.font === "c").dataset.available, "false");
    assert.equal(previewButtons().find((button) => button.dataset.font === "b").getAttribute("aria-pressed"), "true");
    const requestCount = requests.length;
    element("fontSelect").value = "c";
    await fresh.__testHooks.handleFontChange();
    assert.equal(requests.length, requestCount);
    assert.equal(element("fontSelect").value, "b");
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("accepted families remain indexed; the explicit review family is separate and archived notes remain metadata", async () => {
  const index = JSON.parse(await readFile(new URL("../manifest/releases.json", import.meta.url), "utf8"));
  const documents = new Map([
    ["manifest/releases.json", new TextEncoder().encode(JSON.stringify(index))],
  ]);
  for (const row of index.releases) {
    documents.set(row.manifest, await readFile(new URL(`../${row.manifest}`, import.meta.url)));
  }
  const originalFetch = globalThis.fetch;
  const requests = [];
  globalThis.fetch = async (url) => {
    const path = [...documents.keys()].find((key) => String(url).endsWith(key));
    assert.ok(path, `unindexed release request: ${url}`);
    requests.push(path);
    const bytes = documents.get(path);
    return { ok: true, status: 200, headers: { get: () => String(bytes.byteLength) },
      arrayBuffer: async () => bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) };
  };
  try {
    const fresh = await import(`../assets/app.mjs?retained-release-selection=${Date.now()}`);
    await new Promise((resolve) => setTimeout(resolve, 0));
    assert.equal(fresh.__testHooks.state.availability, "ready");
    assert.equal(fresh.__testHooks.state.releaseRows.length, 6);
    for (const gameId of ["srwf-f", "srwf-final"]) {
      await fresh.__testHooks.activateGame(gameId);
      const indexed = index.releases.filter((row) => row.gameId === gameId);
      const visible = fresh.__testHooks.state.visibleReleaseRows;
      assert.deepEqual(visible.filter(row => row.state === 'ACCEPTED').map(row => row.id), indexed.map(row => row.id));
      const review = visible.filter(row => row.state === 'REVIEW');
      assert.deepEqual(review, [], 'ordinary static site never requires private review artifacts');
      const families = [...new Set(indexed.map((row) => row.id.replace(/-[abc]$/, "")))];
      const nightly = visible.filter(row => row.state === 'NIGHTLY');
      assert.deepEqual(nightly.map(row=>row.id),gameId==='srwf-final'?['srwf-final-20261128-v0-4-nightly']:[]);
      assert.equal(fresh.__testHooks.state.release.id, index.games.find(game=>game.id===gameId).defaultReleaseId);
      assert.deepEqual(element("releaseSelect").children.map((option) => option.value), [...nightly.map(row=>row.id),...review.map(row => row.id.replace(/-[abc]$/, '')), ...families]);
      for (const family of families) {
        element("releaseSelect").value = family;
        await fresh.__testHooks.handleReleaseChange();
        for (const font of ["a", "b", "c"]) {
          element("fontSelect").value = font;
          await fresh.__testHooks.handleFontChange();
          assert.equal(fresh.__testHooks.state.release.id, `${family}-${font}`);
          assert.ok(!ARCHIVED_PATCH_NOTE_RELEASE_IDS.includes(fresh.__testHooks.state.release.id));
        }
      }
    }
    // The private review workspace (scripts/editor-review-overlay.json) is optional.
    const reviewSupport=new URL('../editor-review/editor-support.mjs',import.meta.url);
    if((await import('node:fs')).existsSync(reviewSupport)){
      const {editorReviewSupport}=await import(reviewSupport.href);
      fresh.registerLocalEditorSupport(editorReviewSupport);
      await fresh.__testHooks.activateGame('srwf-final');
      assert.deepEqual(fresh.__testHooks.state.visibleReleaseRows.filter(row=>row.state==='REVIEW').map(row=>row.id),['srwf-final-20261029-v0-4-c']);
      assert.equal(fresh.__testHooks.state.releaseRows.length,12,'local review never changes the accepted release index');
    }
    assert.ok(requests.every((path) => path === "manifest/releases.json" || index.releases.some((row) => row.manifest === path)));
  } finally {
    globalThis.fetch = originalFetch;
  }
});

function installSyntheticFontSite(specs, defaults, customizeManifest = () => {}) {
  const encoder = new TextEncoder();
  const documents = new Map();
  const rows = specs.map(({ gameId, id, label }) => {
    const manifest = gameId === "srwf-f" ? makeReleaseManifest() : makeFinalReleaseManifest();
    manifest.id = id;
    manifest.patch.url = `patches/${id}.srwfp`;
    manifest.target.filename = `${id}.bin`;
    manifest.target.cueFilename = `${id}.cue`;
    customizeManifest(manifest, gameId);
    const bytes = encoder.encode(JSON.stringify(manifest));
    documents.set(`releases/${id}.json`, bytes);
    return makeReleaseRow({ gameId, id, label, manifest: `releases/${id}.json`,
      manifestSha256: createHash("sha256").update(bytes).digest("hex") });
  });
  const games = [["srwf-f", "슈퍼로봇대전 F"], ["srwf-final", "슈퍼로봇대전 F 완결편"]].map(([id, label]) => ({
    id, label, status: "HAS_ACCEPTED_RELEASE", defaultReleaseId: defaults[id],
  }));
  documents.set("manifest/releases.json", encoder.encode(JSON.stringify({
    $schema: "../schemas/releases.schema.json", schema: "srwf-kor.public-release-index.v2",
    project: { id: "srwf-kor-v5", status: "HAS_ACCEPTED_RELEASE" }, games,
    stock_profiles: [{ ...STOCK_PROFILE }, { ...FINAL_STOCK_PROFILE }], releases: rows,
  })));
  const requests = [];
  globalThis.fetch = async (url) => {
    const path = [...documents.keys()].find((key) => String(url).endsWith(key));
    assert.ok(path, `unexpected request: ${url}`);
    requests.push(path);
    const bytes = documents.get(path);
    return { ok: true, status: 200, headers: { get: () => String(bytes.byteLength) },
      arrayBuffer: async () => bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) };
  };
  return requests;
}

const FINAL_LEGACY_SPEC = Object.freeze({
  gameId: "srwf-final", id: FINAL_RELEASE_ID, label: "2026.08.14 · v0.1 시험판 (설치 비권장)",
});

test("font versions stay newest first and a missing font falls back to the game default", async () => {
  const originalFetch = globalThis.fetch;
  const specs = [
    ["srwf-f-20260912-v0-5-a", "2026.09.12 · v0.5"],
    ["srwf-f-20260912-v0-5-c", "2026.09.12 · v0.5"],
    ["srwf-f-20260909-v0-4-b", "2026.09.09 · v0.4"],
    ["srwf-f-20260909-v0-4-c", "2026.09.09 · v0.4"],
    ["srwf-f-20260909-v0-4-1-a", "2026.09.09 · v0.4.1 (설치 비권장)"],
    ["srwf-f-20260822-v0-3", "2026.08.22 · v0.3"],
  ].map(([id, label]) => ({ gameId: "srwf-f", id, label }));
  installSyntheticFontSite([...specs, FINAL_LEGACY_SPEC],
    { "srwf-f": "srwf-f-20260909-v0-4-b", "srwf-final": FINAL_RELEASE_ID });
  try {
    const fresh = await import(`../assets/app.mjs?font-order=${Date.now()}`);
    await new Promise((resolve) => setTimeout(resolve, 0));
    const pickVersion = async (groupId) => {
      element("releaseSelect").value = groupId;
      await fresh.__testHooks.handleReleaseChange();
    };
    const pickFont = async (revision) => {
      element("fontSelect").value = revision;
      await fresh.__testHooks.handleFontChange();
    };

    // 같은 날 핫픽스가 위, 같은 버전 안의 폰트는 한 칸으로 묶이고 인덱스 label 을 그대로 보여 준다.
    const versions = element("releaseSelect").children;
    assert.deepEqual(versions.map((option) => option.value), [
      "srwf-f-20260912-v0-5", "srwf-f-20260909-v0-4-1", "srwf-f-20260909-v0-4", "srwf-f-20260822-v0-3",
    ]);
    assert.equal(versions[1].textContent, "2026.09.09 · v0.4.1 (설치 비권장)");
    assert.equal(element("fontSelector").hidden, false);
    assert.equal(element("targetName").textContent, "srwf-f-20260909-v0-4-b.bin");

    await pickFont("c");
    await pickVersion("srwf-f-20260912-v0-5");
    assert.equal(element("targetName").textContent, "srwf-f-20260912-v0-5-c.bin");

    await pickFont("a");
    await pickVersion("srwf-f-20260909-v0-4");
    assert.equal(element("targetName").textContent, "srwf-f-20260909-v0-4-b.bin");
    assert.match(element("liveRegion").textContent, /고른 폰트가 이 버전에는 없어 b · 갈무리11/);

    await pickVersion("srwf-f-20260822-v0-3");
    assert.equal(element("targetName").textContent, "srwf-f-20260822-v0-3.bin");
    assert.equal(element("fontSelect").value, "");
    assert.equal(element("fontSelect").disabled, true);
    assert.equal(element("fontSelector").hidden, false);
    assert.equal(element("fontPreview").hidden, true);
    assert.equal(element("fontHelp").hidden, false);
    assert.equal(element("fontSelector").classList.contains("is-visual"), false);
    assert.equal(element("fontSelect").tabIndex, 0);
    assert.equal(element("fontSelect").hasAttribute("aria-hidden"), false);

    await pickVersion("srwf-f-20260909-v0-4-1");
    assert.equal(element("targetName").textContent, "srwf-f-20260909-v0-4-1-a.bin");
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("a single public version keeps the version selector enabled and locks it only while unavailable", async () => {
  const originalFetch = globalThis.fetch;
  const originalConsoleError = console.error;
  const singleId = "srwf-f-20260822-v0-3";
  installSyntheticFontSite([
    { gameId: "srwf-f", id: singleId, label: "2026.08.22 · v0.3" },
    FINAL_LEGACY_SPEC,
  ], { "srwf-f": singleId, "srwf-final": FINAL_RELEASE_ID });
  try {
    const fresh = await import(`../assets/app.mjs?single-version=${Date.now()}`);
    await new Promise((resolve) => setTimeout(resolve, 0));
    assert.equal(element("releaseState").textContent, "ACCEPTED");
    assert.deepEqual(element("releaseSelect").children.map((option) => option.value), [singleId]);
    // 버전이 하나뿐이라는 이유만으로 회색(비활성) 칸이 되지 않는다.
    assert.equal(element("releaseSelect").disabled, false);

    // 다시 불러오는 동안에는 잠그고, 끝나면 다시 연다.
    const reloading = fresh.__testHooks.handleReleaseChange();
    assert.equal(element("releaseSelect").disabled, true);
    await reloading;
    assert.equal(element("releaseSelect").disabled, false);

    // 릴리스 정보를 믿을 수 없는 차단 상태에서는 잠근다.
    console.error = () => {};
    fresh.__testHooks.handleIndexFailure(new Error("synthetic index failure"));
    assert.equal(element("releaseState").textContent, "차단됨");
    assert.equal(element("releaseSelect").disabled, true);
  } finally {
    globalThis.fetch = originalFetch;
    console.error = originalConsoleError;
  }
});

test("an ambiguous font group blocks the patcher at boot, including a hidden game", async () => {
  const originalFetch = globalThis.fetch;
  const originalConsoleError = console.error;
  const cases = [
    [
      { gameId: "srwf-f", id: "srwf-f-20260909-v0-4", label: "2026.09.09 · v0.4" },
      { gameId: "srwf-f", id: "srwf-f-20260909-v0-4-a", label: "2026.09.09 · v0.4" },
      FINAL_LEGACY_SPEC,
    ],
    [
      { gameId: "srwf-f", id: "srwf-f-20260909-v0-4-a", label: "2026.09.09 · v0.4" },
      { gameId: "srwf-final", id: "srwf-final-20260909-v0-1-a", label: "2026.09.09 · v0.1" },
      { gameId: "srwf-final", id: "srwf-final-20260909-v0-1-b", label: "2026.09.09 · v0.1 (설치 비권장)" },
    ],
  ];
  console.error = () => {};
  try {
    for (const [index, specs] of cases.entries()) {
      installSyntheticFontSite(specs, {
        "srwf-f": specs.find((spec) => spec.gameId === "srwf-f").id,
        "srwf-final": specs.find((spec) => spec.gameId === "srwf-final").id,
      });
      await import(`../assets/app.mjs?font-ambiguous-${index}=${Date.now()}`);
      await new Promise((resolve) => setTimeout(resolve, 0));
      assert.equal(element("releaseState").textContent, "차단됨");
      assert.equal(element("releaseSelect").disabled, true);
      assert.equal(element("sourceButton").disabled, true);
      assert.equal(element("fontSelector").hidden, true);
    }
  } finally {
    globalThis.fetch = originalFetch;
    console.error = originalConsoleError;
  }
});

test("완결편은 목록에 표시되고 선택할 수 있다", async () => {
  const originalFetch = globalThis.fetch;
  const encoder = new TextEncoder();
  const releaseId = "v5-f-main";
  const manifest = makeReleaseManifest({ id: releaseId });
  const manifestBytes = encoder.encode(JSON.stringify(manifest));
  const manifestSha256 = createHash("sha256").update(manifestBytes).digest("hex");
  const finalManifest = makeFinalReleaseManifest();
  const finalManifestBytes = encoder.encode(JSON.stringify(finalManifest));
  const finalManifestSha256 = createHash("sha256").update(finalManifestBytes).digest("hex");
  const index = {
    $schema: "../schemas/releases.schema.json",
    schema: "srwf-kor.public-release-index.v2",
    project: { id: "srwf-kor-v5", status: "HAS_ACCEPTED_RELEASE" },
    games: [
      { id: "srwf-f", label: "슈퍼로봇대전 F", status: "HAS_ACCEPTED_RELEASE", defaultReleaseId: releaseId },
      { id: "srwf-final", label: "슈퍼로봇대전 F 완결편", status: "HAS_ACCEPTED_RELEASE", defaultReleaseId: FINAL_RELEASE_ID },
    ],
    stock_profiles: [{ ...STOCK_PROFILE }, { ...FINAL_STOCK_PROFILE }],
    releases: [
      makeReleaseRow({ id: releaseId, manifest: `releases/${releaseId}.json`, manifestSha256 }),
      makeFinalReleaseRow({ manifestSha256: finalManifestSha256 }),
    ],
  };
  const indexBytes = encoder.encode(JSON.stringify(index));
  const responseFor = (bytes) => ({
    ok: true,
    status: 200,
    headers: { get: () => String(bytes.byteLength) },
    arrayBuffer: async () => bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength),
  });
  let markManifestRequested;
  const manifestRequested = new Promise((resolve) => {
    markManifestRequested = resolve;
  });
  // 이 시험의 주제는 목록과 전환 거부다.  F 매니페스트 본문은 필요 없으므로
  // 요청이 왔다는 것만 확인하고 영원히 매달아 둔다(경합 시험과 같은 수법).
  globalThis.fetch = async (url) => {
    const path = String(url);
    if (path.endsWith("manifest/releases.json")) return responseFor(indexBytes);
    if (path.endsWith(`releases/${releaseId}.json`)) {
      markManifestRequested();
      return new Promise(() => {});
    }
    if (path.endsWith(`releases/${FINAL_RELEASE_ID}.json`)) return responseFor(finalManifestBytes);
    throw new Error(`unexpected synthetic URL: ${path}`);
  };
  try {
    const fresh = await import(`../assets/app.mjs?hidden-game=${Date.now()}`);
    await manifestRequested;
    // 두 게임 모두 공개 카탈로그에 표시한다.
    assert.equal(index.games.length, 2);
    const offered = element("gameSelect").children.map((option) => option.value);
    assert.deepEqual(offered, ["srwf-f", "srwf-final"]);
    await fresh.__testHooks.activateGame("srwf-final");
    assert.equal(element("gameSelect").value, "srwf-final");
    assert.equal(element("releaseState").textContent, "ACCEPTED");
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("a delayed F manifest cannot overwrite an accepted Final game switch", async () => {
  const originalFetch = globalThis.fetch;
  const originalConsoleError = console.error;
  const encoder = new TextEncoder();
  const releaseId = "v5-race";
  const manifest = makeReleaseManifest({ id: releaseId });
  const manifestBytes = encoder.encode(JSON.stringify(manifest));
  const manifestSha256 = createHash("sha256").update(manifestBytes).digest("hex");
  const finalManifest = makeFinalReleaseManifest();
  const finalManifestBytes = encoder.encode(JSON.stringify(finalManifest));
  const finalManifestSha256 = createHash("sha256").update(finalManifestBytes).digest("hex");
  const index = {
    $schema: "../schemas/releases.schema.json",
    schema: "srwf-kor.public-release-index.v2",
    project: { id: "srwf-kor-v5", status: "HAS_ACCEPTED_RELEASE" },
    games: [
      { id: "srwf-f", label: "슈퍼로봇대전 F", status: "HAS_ACCEPTED_RELEASE", defaultReleaseId: releaseId },
      { id: "srwf-final", label: "슈퍼로봇대전 F 완결편", status: "HAS_ACCEPTED_RELEASE", defaultReleaseId: FINAL_RELEASE_ID },
    ],
    stock_profiles: [{ ...STOCK_PROFILE }, { ...FINAL_STOCK_PROFILE }],
    releases: [
      makeReleaseRow({
        id: releaseId,
        manifest: `releases/${releaseId}.json`,
        manifestSha256,
      }),
      makeFinalReleaseRow({ manifestSha256: finalManifestSha256 }),
    ],
  };
  const indexBytes = encoder.encode(JSON.stringify(index));
  let resolveManifestResponse;
  let markManifestRequested;
  const manifestRequested = new Promise((resolve) => {
    markManifestRequested = resolve;
  });
  const delayedManifestResponse = new Promise((resolve) => {
    resolveManifestResponse = resolve;
  });
  const responseFor = (bytes) => ({
    ok: true,
    status: 200,
    headers: { get: () => String(bytes.byteLength) },
    arrayBuffer: async () => bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength),
  });

  globalThis.fetch = async (url) => {
    const path = String(url);
    if (path.endsWith("manifest/releases.json")) return responseFor(indexBytes);
    if (path.endsWith(`releases/${releaseId}.json`)) {
      markManifestRequested();
      return delayedManifestResponse;
    }
    if (path.endsWith(`releases/${FINAL_RELEASE_ID}.json`)) {
      return responseFor(finalManifestBytes);
    }
    throw new Error(`unexpected synthetic URL: ${path}`);
  };
  console.error = () => {};

  try {
    const fresh = await import(`../assets/app.mjs?stale-release-race=${Date.now()}`);
    // 완결편 전환 뒤 늦게 도착한 F 매니페스트가 상태를 덮어쓰지 않아야 한다.
    await manifestRequested;
    await fresh.__testHooks.activateGame("srwf-final");
    resolveManifestResponse(responseFor(manifestBytes));
    await new Promise((resolve) => setTimeout(resolve, 0));

    assert.equal(element("gameSelect").value, "srwf-final");
    assert.equal(element("releaseSelect").value, FINAL_RELEASE_ID);
    assert.equal(element("releaseState").textContent, "ACCEPTED");
    assert.equal(element("patchNotesToggle").disabled, false);
    assert.equal(element("sourceButton").disabled, false);
    assert.equal(element("sourceProfile").textContent, FINAL_STOCK_PROFILE.label);
    assert.equal(element("targetName").textContent, "SRWFIN-KOR-20260814-v0.1.bin");
    // 폰트별 릴리스가 없는 게임은 폰트 칸을 아예 보이지 않는다.
    assert.equal(element("fontSelector").hidden, true);
  } finally {
    globalThis.fetch = originalFetch;
    console.error = originalConsoleError;
  }
});

// 원본 폴더 저장부터 다운로드 재수령까지를 실제 app.mjs 상태 기계로 돌려 보는 하네스.
// 워커와 폴더 핸들은 가짜이며, 폴더에 대한 모든 생성·쓰기 호출을 기록한다.
class SizedTestBlob extends Blob {
  #size;
  #name;

  constructor(size, name) {
    super([]);
    this.#size = size;
    this.#name = name;
  }

  get size() {
    return this.#size;
  }

  get name() {
    return this.#name;
  }
}

const FOLDER_FLOW_SPECS = Object.freeze([
  { gameId: "srwf-f", id: "srwf-f-20260909-v0-4-a", label: "2026.09.09 · v0.4" },
  { gameId: "srwf-f", id: "srwf-f-20260909-v0-4-b", label: "2026.09.09 · v0.4" },
]);

function installFolderPatcherHarness({ mobile = false, failCueWrite = false } = {}) {
  const saved = {
    navigator: globalThis.navigator,
    window: globalThis.window,
    FileSystemDirectoryHandle: globalThis.FileSystemDirectoryHandle,
    Worker: globalThis.Worker,
    fetch: globalThis.fetch,
    createObjectURL: URL.createObjectURL,
    revokeObjectURL: URL.revokeObjectURL,
  };
  const workers = [];
  const pickerCalls = [];
  const folderCalls = [];
  const folderFiles = new Map();
  const sourceName = "stock-track01.bin";
  // 원본을 옮기거나 바꾸면 브라우저는 그 파일 핸들에서 새로 읽기를 거부한다.
  let sourceReadable = true;
  let sourceReads = 0;
  // 같은 자리의 원본이 다른 크기의 파일로 바뀐 경우를 흉내 낸다.
  let sourceSize = STOCK_PROFILE.size;
  // 폴더 쓰기 권한 요청의 답. 거부되면 패처는 폴더 목록을 읽기 전에 다운로드로 바꾼다.
  let writePermission = "granted";
  // 폴더 목록 읽기가 실패하는 경우(권한 회수 등).
  let listingFails = false;
  // 기존 결과 파일의 크기(메타데이터)를 읽지 못하는 경우.
  let outputSizesUnreadable = false;
  const sourceHandle = {
    kind: "file",
    name: sourceName,
    async getFile() {
      sourceReads += 1;
      if (!sourceReadable) {
        throw Object.assign(new Error("A requested file or directory could not be found"), { name: "NotFoundError" });
      }
      return new SizedTestBlob(sourceSize, sourceName);
    },
  };
  // 폴더 파일의 크기는 실제 내용 길이다. 만들기만 하고 쓰지 못한 파일은 0바이트다.
  const contentSize = (content) => (content instanceof Blob ? content.size : String(content ?? "").length);
  const outputFileHandle = (name) => ({
    kind: "file",
    name,
    async getFile() {
      if (outputSizesUnreadable) {
        throw Object.assign(new Error("The file could not be read"), { name: "NotReadableError" });
      }
      return new SizedTestBlob(contentSize(folderFiles.get(name)), name);
    },
    async createWritable() {
      folderCalls.push(`createWritable:${name}`);
      // CUE 자동 저장만 실패하는 폴더(BIN은 이미 검증·저장됨)를 흉내 낸다.
      if (failCueWrite && name.endsWith(".cue")) throw new Error("CUE write blocked");
      return {
        async write(data) {
          folderFiles.set(name, data);
        },
        async close() {},
        async abort() {},
      };
    },
  });
  const directory = {
    kind: "directory",
    name: "stock",
    async *entries() {
      if (listingFails) {
        throw Object.assign(new Error("The directory could not be read"), { name: "NotReadableError" });
      }
      yield [sourceName, sourceHandle];
      for (const name of folderFiles.keys()) yield [name, outputFileHandle(name)];
    },
    async getFileHandle(name, options) {
      folderCalls.push(`getFileHandle:${name}:${options?.create === true ? "create" : "open"}`);
      if (!folderFiles.has(name)) folderFiles.set(name, "");
      return outputFileHandle(name);
    },
    async requestPermission() {
      return writePermission;
    },
  };

  class CapableFileSystemDirectoryHandle {}
  CapableFileSystemDirectoryHandle.prototype.getFileHandle = async () => null;
  CapableFileSystemDirectoryHandle.prototype.entries = async function* entries() {};
  globalThis.FileSystemDirectoryHandle = CapableFileSystemDirectoryHandle;
  globalThis.Worker = class FakePatchWorker {
    constructor() {
      this.messages = [];
      this.listeners = [];
      this.errorListeners = [];
      this.terminated = false;
      workers.push(this);
    }

    addEventListener(type, listener) {
      if (type === "message") this.listeners.push(listener);
      if (type === "error") this.errorListeners.push(listener);
    }

    postMessage(message) {
      this.messages.push(message);
    }

    terminate() {
      this.terminated = true;
    }
  };
  Object.defineProperty(globalThis, "navigator", {
    configurable: true,
    value: mobile
      ? { userAgentData: { mobile: true }, userAgent: "Mozilla/5.0 (Linux; Android 16) Mobile" }
      : { userAgentData: { mobile: false }, userAgent: "Mozilla/5.0 (Macintosh) Chrome/140" },
  });
  globalThis.window = {
    addEventListener() {},
    isSecureContext: true,
    location: { origin: "null" },
    async showDirectoryPicker(options) {
      pickerCalls.push(options);
      return directory;
    },
  };
  let nextUrl = 0;
  URL.createObjectURL = () => `blob:folder-flow-${nextUrl += 1}`;
  URL.revokeObjectURL = () => {};
  installSyntheticFontSite(
    [...FOLDER_FLOW_SPECS, FINAL_LEGACY_SPEC],
    { "srwf-f": FOLDER_FLOW_SPECS[0].id, "srwf-final": FINAL_RELEASE_ID },
    (manifest, gameId) => {
      // 폴더 CUE 자동 저장은 트랙 구성이 고정된 목표 이미지에서만 된다.
      if (gameId === "srwf-f") manifest.target.sha256 = F_V04_TARGET_SHA256;
    },
  );

  const jobs = () => (workers.at(-1)?.messages ?? [])
    .filter((message) => message.type !== "RESET" && message.type !== "CANCEL");
  return {
    sourceHandle,
    folderCalls,
    folderFiles,
    pickerCalls,
    jobs,
    lastJob: () => jobs().at(-1),
    reply(data) {
      const worker = workers.at(-1);
      const job = jobs().at(-1);
      // 워커가 폴더의 새 BIN에 검증된 바이트를 모두 쓰고 확정한 뒤에 완료를 알린다.
      if (job.type === "APPLY_PATCH" && data.type === "complete") {
        folderFiles.set(job.outputHandle.name, "verified patched BIN");
      }
      for (const listener of worker.listeners) listener({ data: { jobId: job.jobId, ...data } });
    },
    setSourceReadable(readable) {
      sourceReadable = readable;
    },
    setSourceSize(size) {
      sourceSize = size;
    },
    setWritePermission(permission) {
      writePermission = permission;
    },
    setListingFails(fails) {
      listingFails = fails;
    },
    setOutputSizesUnreadable(unreadable) {
      outputSizesUnreadable = unreadable;
    },
    sourceReads: () => sourceReads,
    // 브라우저가 작업 워커를 강제로 멈춘 경우(메모리 부족 등). 워커 안의 원본 준비도 사라진다.
    crash() {
      const worker = workers.at(-1);
      for (const listener of worker.errorListeners) listener({ type: "error", message: "worker crashed" });
      return worker;
    },
    workerCount: () => workers.length,
    restore() {
      Object.defineProperty(globalThis, "navigator", { configurable: true, value: saved.navigator });
      globalThis.window = saved.window;
      globalThis.fetch = saved.fetch;
      URL.createObjectURL = saved.createObjectURL;
      URL.revokeObjectURL = saved.revokeObjectURL;
      if (saved.FileSystemDirectoryHandle === undefined) delete globalThis.FileSystemDirectoryHandle;
      else globalThis.FileSystemDirectoryHandle = saved.FileSystemDirectoryHandle;
      if (saved.Worker === undefined) delete globalThis.Worker;
      else globalThis.Worker = saved.Worker;
    },
  };
}

const settle = () => new Promise((resolve) => setTimeout(resolve, 0));

async function prepareFolderSource(hooks, harness, token) {
  hooks.state.mode = "patch"; // Exercise the retained patch engine independently of the public workflow.
  await hooks.chooseSource();
  assert.equal(harness.lastJob().type, "PREPARE_SOURCE");
  harness.reply({ type: "complete", preparationToken: token });
}

function assertRunnablePatchButton(label = "패치 실행") {
  assert.equal(element("patchButtonText").textContent, label);
  assert.equal(element("patchButtonIcon").textContent, "→");
  assert.equal(element("patchButton").classList.contains("is-complete"), false);
}

test("desktop folder success locks the primary button as finished and offers a folder-safe re-download", async () => {
  const harness = installFolderPatcherHarness();
  try {
    const { __testHooks: hooks } = await import(`../assets/app.mjs?folder-complete=${Date.now()}`);
    await settle();
    const binName = "srwf-f-20260909-v0-4-a.bin";
    const cueName = "srwf-f-20260909-v0-4-a.cue";
    assert.equal(element("targetName").textContent, binName);

    await prepareFolderSource(hooks, harness, "prep-1");
    assert.deepEqual(harness.pickerCalls, [{ id: "srwf-stock-directory", mode: "readwrite" }]);
    assertRunnablePatchButton();
    assert.equal(element("patchButton").disabled, false);
    assert.equal(element("redownloadAction").hidden, true);

    await hooks.applyPatch();
    assert.ok(harness.lastJob().outputHandle);
    assert.deepEqual(harness.folderCalls, [`getFileHandle:${binName}:create`]);
    harness.reply({ type: "complete", result: {} });
    await settle();
    // 검증된 BIN 옆에 CUE를 자동 저장한다.
    assert.deepEqual(harness.folderCalls, [
      `getFileHandle:${binName}:create`,
      `getFileHandle:${cueName}:create`,
      `createWritable:${cueName}`,
    ]);
    assert.match(harness.folderFiles.get(cueName), /^FILE "srwf-f-20260909-v0-4-a\.bin" BINARY\r\n/);
    assert.equal(element("successTitle").textContent, "한국어 패치 BIN/CUE 저장을 완료했습니다");

    // 주 버튼은 "패치 완료"로 잠기되, 회색 비활성이 아니라 완료 색으로 보인다.
    assert.equal(element("applyState").textContent, "패치 완료");
    assert.equal(element("patchButtonText").textContent, "패치 완료");
    assert.equal(element("patchButtonIcon").textContent, "✓");
    assert.equal(element("patchButton").disabled, true);
    assert.equal(element("patchButton").classList.contains("is-complete"), true);
    assert.equal(element("successPanel").hidden, false);
    assert.equal(element("downloadActions").hidden, true);
    assert.doesNotMatch(element("applyHint").textContent, /옮기거나 삭제/);
    // 같은 원본 폴더·같은 릴리스는 고정 이름 때문에 다시 저장되지 않으므로 새 패치는
    // 다른 버전이나 폰트일 때만 약속한다.
    assert.equal(
      element("applyHint").textContent,
      "패치를 마쳤습니다. 다른 버전이나 폰트를 고르면 새로 패치할 수 있습니다.",
    );
    // 바로 아래에 짧은 안내와 보조 버튼이 나온다.
    assert.equal(element("redownloadAction").hidden, false);
    assert.equal(element("redownloadButton").disabled, false);
    assert.equal(element("redownloadButtonText").textContent, "다운로드로 다시 받기");
    assert.equal(
      element("redownloadHelp").textContent,
      "원본 폴더에 BIN/CUE를 저장했습니다. 버튼을 누르면 같은 BIN/CUE를 브라우저 다운로드로 다시 받습니다.",
    );

    // 완료된 주 버튼을 어떤 경로로 눌러도 폴더에 다시 쓰지 않는다.
    const savedFolderCalls = [...harness.folderCalls];
    const savedFolderFiles = new Map(harness.folderFiles);
    const jobCount = harness.jobs().length;
    await hooks.applyPatch();
    assert.deepEqual(harness.folderCalls, savedFolderCalls);
    assert.equal(harness.jobs().length, jobCount);

    // 보조 버튼은 모바일과 같은 검증된 다운로드 경로만 탄다.
    hooks.startFolderSafeDownload();
    const download = harness.lastJob();
    assert.equal(download.type, "BUILD_PATCH_DOWNLOAD");
    assert.equal(download.preparationToken, "prep-1");
    assert.equal(download.imageName, binName);
    assert.equal(download.cueName, cueName);
    assert.equal("outputHandle" in download, false);
    assert.equal(element("redownloadAction").hidden, true, "the offer hides while the download is being built");
    assert.equal(element("successPanel").hidden, true);
    assert.match(element("applyHint").textContent, /^원본 폴더에 저장한 BIN\/CUE는 그대로 두고, /);
    // 선택 사항인 다시 받기는 새 패치 실행이 아니다. "✓ 패치 완료" 옆에 "패치 실행 중"을 띄우지 않는다.
    assert.equal(element("applyState").textContent, "다운로드 패치 준비");
    assert.equal(element("patchButtonText").textContent, "패치 완료");
    harness.reply({
      type: "complete",
      result: {
        outputBlob: new SizedTestBlob(STOCK_PROFILE.size, "patched"),
        targetSha256: F_V04_TARGET_SHA256,
        imageName: download.imageName,
        cueName: download.cueName,
      },
    });
    assert.equal(element("downloadActions").hidden, false);
    assert.equal(element("downloadBinLink").getAttribute("download"), binName);
    assert.equal(element("downloadCueLink").getAttribute("download"), cueName);
    assert.equal(element("successTitle").textContent, "검증 완료 · BIN/CUE 다운로드 준비");
    // 받은 두 파일은 원본 폴더 밖 한곳에 두게 하고, 방금 저장한 파일을 지우게 하지 않는다.
    assert.equal(
      element("applyHint").textContent,
      "원본 폴더에 저장한 BIN/CUE는 그대로 두세요. 아래 두 다운로드는 원본 폴더 밖 한곳에 함께 두세요.",
    );
    assert.equal(
      element("downloadHelp").textContent,
      "두 파일은 다운로드 폴더처럼 원본 폴더가 아닌 한곳에 함께 두세요. 다운로드 폴더에 같은 이름의 이전 다운로드가 있으면 먼저 지워 이름 뒤에 (1)이 붙지 않게 해 주세요. 원본 폴더에 저장한 BIN/CUE는 지우지 마세요.",
    );
    for (const id of ["applyHint", "successMessage", "downloadHelp"]) {
      assert.doesNotMatch(element(id).textContent, /같은 폴더|삭제/, `${id} must not point at the saved folder files`);
    }
    assert.equal(element("patchButtonText").textContent, "패치 완료");
    assert.equal(element("patchButton").disabled, true);
    assert.equal(element("patchButton").classList.contains("is-complete"), true);
    assert.equal(element("redownloadAction").hidden, true, "download links replace the offer once ready");
    await settle();
    assert.deepEqual(harness.folderCalls, savedFolderCalls, "re-download must never touch the saved folder files");
    assert.deepEqual(harness.folderFiles, savedFolderFiles);

    // 폰트를 바꾸면 주 버튼은 다시 "패치 실행"이다.
    element("fontSelect").value = "b";
    await hooks.handleFontChange();
    assert.equal(element("targetName").textContent, "srwf-f-20260909-v0-4-b.bin");
    assertRunnablePatchButton();
    assert.equal(element("redownloadAction").hidden, true);
    assert.equal(element("downloadActions").hidden, true);
    assert.equal(element("successPanel").hidden, true);

    // 버전을 다시 골라도 같다.
    await prepareFolderSource(hooks, harness, "prep-2");
    await hooks.applyPatch();
    harness.reply({ type: "complete", result: {} });
    await settle();
    assert.equal(element("patchButtonText").textContent, "패치 완료");
    await hooks.handleReleaseChange();
    assertRunnablePatchButton();
    assert.equal(element("redownloadAction").hidden, true);
  } finally {
    harness.restore();
  }
});

test("a desktop save that falls back to downloads before checking the folder keeps them outside the source folder", async () => {
  const binName = "srwf-f-20260909-v0-4-a.bin";
  const cueName = "srwf-f-20260909-v0-4-a.cue";
  const assertOutsideSourceFolderCopy = () => {
    assert.equal(element("downloadActions").hidden, false);
    assert.equal(element("applyHint").textContent, "아래 두 다운로드는 원본 폴더 밖 한곳에 함께 두세요.");
    assert.equal(
      element("downloadHelp").textContent,
      "두 파일은 다운로드 폴더처럼 원본 폴더가 아닌 한곳에 함께 두세요. 다운로드 폴더에 같은 이름의 이전 다운로드가 있으면 먼저 지워 이름 뒤에 (1)이 붙지 않게 해 주세요.",
    );
    assert.match(element("successMessage").textContent, / 아래 BIN과 CUE를 모두 받으세요\.$/);
    for (const id of ["applyHint", "successMessage", "downloadHelp"]) {
      assert.doesNotMatch(element(id).textContent, /같은 폴더|삭제|지우/, `${id} must not point at the source folder files`);
    }
  };
  const finishDownload = (harness) => {
    const download = harness.lastJob();
    assert.equal(download.type, "BUILD_PATCH_DOWNLOAD");
    assert.equal("outputHandle" in download, false);
    harness.reply({
      type: "complete",
      result: {
        outputBlob: new SizedTestBlob(STOCK_PROFILE.size, "patched"),
        targetSha256: F_V04_TARGET_SHA256,
        imageName: download.imageName,
        cueName: download.cueName,
      },
    });
  };

  // 다음 방문. 앞서 저장·검증한 BIN/CUE가 폴더에 있는데 쓰기 권한이 거부됐다.
  {
    const harness = installFolderPatcherHarness();
    try {
      const { __testHooks: hooks } = await import(`../assets/app.mjs?fallback-later-visit=${Date.now()}`);
      await settle();
      harness.folderFiles.set(binName, "earlier verified BIN");
      harness.folderFiles.set(cueName, "earlier verified CUE");
      const earlierFiles = new Map(harness.folderFiles);
      await prepareFolderSource(hooks, harness, "prep-1");
      harness.setWritePermission("denied");
      await hooks.applyPatch();
      assert.match(element("applyHint").textContent, /브라우저 다운로드 방식으로 자동 전환/);
      finishDownload(harness);
      assertOutsideSourceFolderCopy();
      // "다운로드 다시 만들기"로 다시 만들어도 같다.
      assertRunnablePatchButton("다운로드 다시 만들기");
      await hooks.applyPatch();
      finishDownload(harness);
      assertOutsideSourceFolderCopy();
      await settle();
      assert.deepEqual(harness.folderCalls, [], "existing outputs must never be opened");
      assert.deepEqual(harness.folderFiles, earlierFiles);
    } finally {
      harness.restore();
    }
  }

  // 이번 세션에 저장한 뒤 같은 폴더를 다시 고르고, 이번에는 쓰기 권한이 거부됐다.
  {
    const harness = installFolderPatcherHarness();
    try {
      const { __testHooks: hooks } = await import(`../assets/app.mjs?fallback-after-save=${Date.now()}`);
      await settle();
      await prepareFolderSource(hooks, harness, "prep-1");
      await hooks.applyPatch();
      harness.reply({ type: "complete", result: {} });
      await settle();
      assert.equal(element("successTitle").textContent, "한국어 패치 BIN/CUE 저장을 완료했습니다");
      const savedFolderCalls = [...harness.folderCalls];
      const savedFolderFiles = new Map(harness.folderFiles);
      await prepareFolderSource(hooks, harness, "prep-2");
      harness.setWritePermission("denied");
      await hooks.applyPatch();
      finishDownload(harness);
      assertOutsideSourceFolderCopy();
      await settle();
      assert.deepEqual(harness.folderCalls, savedFolderCalls, "the saved outputs must never be reopened");
      assert.deepEqual(harness.folderFiles, savedFolderFiles);
    } finally {
      harness.restore();
    }
  }

  // 폴더 목록을 읽지 못해 기존 결과를 확인하지 못했다.
  {
    const harness = installFolderPatcherHarness();
    try {
      const { __testHooks: hooks } = await import(`../assets/app.mjs?fallback-listing-failed=${Date.now()}`);
      await settle();
      harness.folderFiles.set(binName, "earlier verified BIN");
      harness.folderFiles.set(cueName, "earlier verified CUE");
      const earlierFiles = new Map(harness.folderFiles);
      await prepareFolderSource(hooks, harness, "prep-1");
      harness.setListingFails(true);
      await hooks.applyPatch();
      finishDownload(harness);
      assertOutsideSourceFolderCopy();
      await settle();
      assert.deepEqual(harness.folderCalls, []);
      assert.deepEqual(harness.folderFiles, earlierFiles);
    } finally {
      harness.restore();
    }
  }
});

// 폴더 저장 뒤 다시 받기만 실패한 화면. 완료 표시와 다시 받기 버튼은 그대로이고, 폴더
// 상태와 원인은 오류 안내가, 버튼이 할 일은 버튼 옆 안내가 한 번씩만 말한다.
function assertFinishedRedownloadFailure({ message, help, sourceState, sourceMeta = null }) {
  assert.equal(element("patchButtonText").textContent, "패치 완료");
  assert.equal(element("patchButtonIcon").textContent, "✓");
  assert.equal(element("patchButton").disabled, true);
  assert.equal(element("patchButton").classList.contains("is-complete"), true);
  assert.equal(element("applyState").textContent, "다운로드 재시도");
  assert.equal(element("sourceState").textContent, sourceState);
  if (sourceMeta !== null) {
    // 저장할 때 붙인 "전체 SHA-256 일치 · 원본 보존"이 ×·불일치 옆에 남지 않는다.
    assert.ok(
      element("sourceMeta").textContent.endsWith(` · ${sourceMeta}`),
      `source meta must describe the source now: ${element("sourceMeta").textContent}`,
    );
    assert.doesNotMatch(element("sourceMeta").textContent, /SHA-256 일치|원본 보존/);
  }
  assert.equal(element("errorPanel").hidden, false);
  assert.equal(element("errorTitle").textContent, "다운로드로 다시 받지 못했습니다");
  assert.equal(element("errorMessage").textContent, message);
  assert.equal(element("applyHint").textContent, "패치를 마쳤습니다.");
  assert.equal(element("redownloadAction").hidden, false);
  assert.equal(element("redownloadButton").disabled, false);
  assert.equal(element("redownloadButtonText").textContent, "다운로드로 다시 받기");
  assert.equal(element("redownloadHelp").textContent, help);
  for (const id of ["applyHint", "redownloadHelp"]) {
    assert.doesNotMatch(element(id).textContent, /그대로|저장/, `${id} must not repeat the folder status`);
  }
  for (const id of ["errorTitle", "errorMessage", "applyHint", "redownloadHelp"]) {
    assert.doesNotMatch(
      element(id).textContent,
      /저장을 확정하지 않았습니다|다시 선택|새로 연 뒤|패치 준비부터|다운로드 만들기|작업이 중단되었습니다|지원하는 원본이 아닙니다|삭제|지우/,
      `${id} must keep the finished folder state honest`,
    );
  }
}

const SAVED_REDOWNLOAD_FAILED = "다운로드용 파일만 만들지 못했습니다. 원본 폴더에 저장한 BIN/CUE는 이미 검증을 마쳤고 그대로입니다.";

test("a failed re-download keeps the finished folder state and retries only through the download path", async () => {
  const harness = installFolderPatcherHarness();
  try {
    const { __testHooks: hooks } = await import(`../assets/app.mjs?folder-redownload-fail=${Date.now()}`);
    await settle();
    await prepareFolderSource(hooks, harness, "prep-1");
    await hooks.applyPatch();
    harness.reply({ type: "complete", result: {} });
    await settle();
    const savedFolderCalls = [...harness.folderCalls];

    // 다시 받기만 실패했다. 일반 패치 실패 문구나 화면에 없는 "다운로드 만들기" 대신
    // 저장본은 그대로라고 한 번만 알린다.
    hooks.startFolderSafeDownload();
    harness.reply({ type: "error", error: { code: "TARGET_HASH_MISMATCH" } });
    assertFinishedRedownloadFailure({
      message: SAVED_REDOWNLOAD_FAILED,
      help: "버튼을 누르면 같은 BIN/CUE를 브라우저 다운로드로 다시 받습니다.",
      sourceState: "크기 일치",
    });

    // 브라우저가 다운로드 링크를 만들지 못하면 메모리를 확보한 뒤 다시 받게 한다.
    hooks.startFolderSafeDownload();
    const download = harness.lastJob();
    const createObjectURL = URL.createObjectURL;
    URL.createObjectURL = () => {
      throw new Error("out of memory");
    };
    try {
      harness.reply({
        type: "complete",
        result: {
          outputBlob: new SizedTestBlob(STOCK_PROFILE.size, "patched"),
          targetSha256: F_V04_TARGET_SHA256,
          imageName: download.imageName,
          cueName: download.cueName,
        },
      });
    } finally {
      URL.createObjectURL = createObjectURL;
    }
    assertFinishedRedownloadFailure({
      message: `${SAVED_REDOWNLOAD_FAILED} 브라우저 메모리를 확보한 뒤 다시 받아 주세요.`,
      help: "버튼을 누르면 같은 BIN/CUE를 브라우저 다운로드로 다시 받습니다.",
      sourceState: "크기 일치",
    });
    assert.equal(element("downloadActions").hidden, true);

    hooks.startFolderSafeDownload();
    assert.equal(harness.lastJob().type, "BUILD_PATCH_DOWNLOAD");
    assert.equal(harness.lastJob().preparationToken, "prep-1");
    await settle();
    assert.deepEqual(harness.folderCalls, savedFolderCalls);
  } finally {
    harness.restore();
  }
});

test("a re-download that loses the prepared source keeps the finished state and re-prepares without re-picking", async () => {
  const harness = installFolderPatcherHarness();
  const consoleError = console.error;
  console.error = () => {};
  try {
    const { __testHooks: hooks } = await import(`../assets/app.mjs?folder-redownload-lost=${Date.now()}`);
    await settle();
    const binName = "srwf-f-20260909-v0-4-a.bin";
    await prepareFolderSource(hooks, harness, "prep-1");
    await hooks.applyPatch();
    harness.reply({ type: "complete", result: {} });
    await settle();
    const savedFolderCalls = [...harness.folderCalls];
    const savedFolderFiles = new Map(harness.folderFiles);
    const pickerCallCount = harness.pickerCalls.length;
    const awaitingPreparation = {
      message: SAVED_REDOWNLOAD_FAILED,
      help: "버튼을 누르면 원본을 다시 읽어 같은 BIN/CUE를 받습니다.",
      sourceState: "준비 필요",
      sourceMeta: "다시 준비 필요",
    };
    // 같은 버튼이 원본 폴더를 다시 고르지 않고, 페이지가 들고 있는 원본 파일 핸들에서
    // 원본을 새로 읽어 준비부터 다시 한다.
    const assertRepreparesFromSameSource = (readsBefore) => {
      const prepare = harness.lastJob();
      assert.equal(prepare.type, "PREPARE_SOURCE");
      assert.equal(prepare.sourceFile.size, STOCK_PROFILE.size);
      assert.equal("outputHandle" in prepare, false);
      assert.equal(harness.sourceReads(), readsBefore + 1, "the source file is read again from its handle");
      assert.equal(harness.pickerCalls.length, pickerCallCount, "the source folder must not be picked again");
      assert.equal(element("patchButtonText").textContent, "패치 완료");
      assert.equal(element("redownloadAction").hidden, true);
      assert.equal(element("errorPanel").hidden, true);
      assert.equal(
        element("applyHint").textContent,
        "원본 폴더에 저장한 BIN/CUE는 그대로 두고, 원본을 다시 읽어 다운로드를 준비하고 있습니다.",
      );
    };

    // 워커가 강제로 멈췄다(WORKER_STOPPED). 준비가 사라졌지만 완료 표시는 남는다.
    hooks.startFolderSafeDownload();
    assert.equal(harness.lastJob().type, "BUILD_PATCH_DOWNLOAD");
    const crashedWorker = harness.crash();
    assert.equal(crashedWorker.terminated, true);
    assertFinishedRedownloadFailure(awaitingPreparation);

    const workersBefore = harness.workerCount();
    let reads = harness.sourceReads();
    await hooks.startFolderSafeDownload();
    assert.equal(harness.workerCount(), workersBefore + 1);
    assertRepreparesFromSameSource(reads);

    // 준비 중 네트워크가 끊겨도 완료 상태는 그대로다.
    harness.reply({ type: "error", error: { code: "PATCH_FETCH_FAILED" } });
    assertFinishedRedownloadFailure({
      ...awaitingPreparation,
      message: `${SAVED_REDOWNLOAD_FAILED} 네트워크 연결을 확인한 뒤 다시 받아 주세요.`,
    });

    // 준비를 중단해도 완료 표시와 다시 받기 버튼이 돌아온다.
    reads = harness.sourceReads();
    await hooks.startFolderSafeDownload();
    assertRepreparesFromSameSource(reads);
    harness.reply({ type: "cancelled" });
    assert.equal(element("patchButtonText").textContent, "패치 완료");
    assert.equal(element("patchButton").classList.contains("is-complete"), true);
    assert.equal(element("applyState").textContent, "패치 완료");
    assert.equal(
      element("applyHint").textContent,
      "다운로드 받기를 중단했습니다. 원본 폴더에 저장한 BIN/CUE는 그대로입니다.",
    );
    assert.equal(element("redownloadAction").hidden, false);
    assert.equal(element("redownloadButton").disabled, false);
    assert.equal(
      element("redownloadHelp").textContent,
      "원본 폴더에 BIN/CUE를 저장했습니다. 버튼을 누르면 같은 BIN/CUE를 브라우저 다운로드로 다시 받습니다.",
    );

    // 준비가 끝나면 곧바로 폴더를 건드리지 않는 다운로드 만들기로 이어간다.
    reads = harness.sourceReads();
    await hooks.startFolderSafeDownload();
    assertRepreparesFromSameSource(reads);
    harness.reply({ type: "complete", preparationToken: "prep-2" });
    let download = harness.lastJob();
    assert.equal(download.type, "BUILD_PATCH_DOWNLOAD");
    assert.equal(download.preparationToken, "prep-2");
    assert.equal("outputHandle" in download, false);
    assert.match(element("applyHint").textContent, /^원본 폴더에 저장한 BIN\/CUE는 그대로 두고, /);

    // 워커가 준비를 잃었다고 답해도(PREPARED_SOURCE_MISSING) 같다.
    harness.reply({ type: "error", error: { code: "PREPARED_SOURCE_MISSING" } });
    assertFinishedRedownloadFailure(awaitingPreparation);
    reads = harness.sourceReads();
    await hooks.startFolderSafeDownload();
    assertRepreparesFromSameSource(reads);
    harness.reply({ type: "complete", preparationToken: "prep-3" });
    download = harness.lastJob();
    assert.equal(download.type, "BUILD_PATCH_DOWNLOAD");
    assert.equal(download.preparationToken, "prep-3");
    harness.reply({
      type: "complete",
      result: {
        outputBlob: new SizedTestBlob(STOCK_PROFILE.size, "patched"),
        targetSha256: F_V04_TARGET_SHA256,
        imageName: download.imageName,
        cueName: download.cueName,
      },
    });
    assert.equal(element("downloadActions").hidden, false);
    assert.equal(element("downloadBinLink").getAttribute("download"), binName);
    assert.equal(element("successTitle").textContent, "검증 완료 · BIN/CUE 다운로드 준비");
    assert.equal(
      element("downloadHelp").textContent,
      "두 파일은 다운로드 폴더처럼 원본 폴더가 아닌 한곳에 함께 두세요. 다운로드 폴더에 같은 이름의 이전 다운로드가 있으면 먼저 지워 이름 뒤에 (1)이 붙지 않게 해 주세요. 원본 폴더에 저장한 BIN/CUE는 지우지 마세요.",
    );
    assert.equal(element("patchButtonText").textContent, "패치 완료");
    await settle();
    assert.equal(harness.pickerCalls.length, pickerCallCount);
    assert.deepEqual(harness.folderCalls, savedFolderCalls, "re-download must never touch the saved folder files");
    assert.deepEqual(harness.folderFiles, savedFolderFiles);
  } finally {
    console.error = consoleError;
    harness.restore();
  }
});

test("a source that changed after the folder save keeps the finished state and is read again on the next re-download", async () => {
  const harness = installFolderPatcherHarness();
  try {
    const { __testHooks: hooks } = await import(`../assets/app.mjs?folder-redownload-mismatch=${Date.now()}`);
    await settle();
    await prepareFolderSource(hooks, harness, "prep-1");
    await hooks.applyPatch();
    harness.reply({ type: "complete", result: {} });
    await settle();
    const savedFolderCalls = [...harness.folderCalls];
    const savedFolderFiles = new Map(harness.folderFiles);
    const pickerCallCount = harness.pickerCalls.length;
    // 저장한 BIN은 저장할 때 목표 SHA-256을 확인했다. 뒤에 원본이 달라져도 그 결과는
    // 그대로이므로 완료 표시를 거두거나 원본 폴더를 다시 고르게 하지 않는다. 다시 고르면
    // "패치 실행"이 같은 이름 충돌로 이어진다.
    const changedSource = {
      message: "원본이 달라져 다운로드용 파일만 만들지 못했습니다. "
        + "원본 폴더에 저장한 BIN/CUE는 이미 검증을 마쳤고 그대로입니다. 정품 원본을 원래 자리에 되돌린 뒤 다시 받아 주세요.",
      help: "버튼을 누르면 원본을 다시 읽어 같은 BIN/CUE를 받습니다.",
      sourceState: "불일치",
      sourceMeta: "저장 뒤 원본이 달라짐",
    };

    hooks.startFolderSafeDownload();
    harness.reply({ type: "error", error: { code: "SOURCE_HASH_MISMATCH" } });
    assertFinishedRedownloadFailure(changedSource);
    assert.notEqual(element("applyHint").textContent, "데스크톱은 원본 폴더에 새 BIN/CUE를 만들고, 모바일은 검증 후 다운로드를 준비합니다.");

    // 같은 버튼은 원본 파일을 새로 읽어 다시 시도한다. 원본 크기가 달라도 완료 표시는 남는다.
    let reads = harness.sourceReads();
    await hooks.startFolderSafeDownload();
    assert.equal(harness.sourceReads(), reads + 1);
    assert.equal(harness.lastJob().type, "PREPARE_SOURCE");
    assert.equal(element("sourceState").textContent, "파일 확인 중");
    assert.doesNotMatch(element("sourceMeta").textContent, /SHA-256 일치|원본 보존|달라짐/);
    harness.reply({ type: "error", error: { code: "SOURCE_SIZE_MISMATCH" } });
    assertFinishedRedownloadFailure(changedSource);

    // 정품 원본을 되돌리면 같은 버튼으로 다시 받는다.
    reads = harness.sourceReads();
    await hooks.startFolderSafeDownload();
    assert.equal(harness.sourceReads(), reads + 1);
    harness.reply({ type: "complete", preparationToken: "prep-2" });
    const download = harness.lastJob();
    assert.equal(download.type, "BUILD_PATCH_DOWNLOAD");
    assert.equal(download.preparationToken, "prep-2");
    harness.reply({
      type: "complete",
      result: {
        outputBlob: new SizedTestBlob(STOCK_PROFILE.size, "patched"),
        targetSha256: F_V04_TARGET_SHA256,
        imageName: download.imageName,
        cueName: download.cueName,
      },
    });
    assert.equal(element("downloadActions").hidden, false);
    assert.equal(element("patchButtonText").textContent, "패치 완료");
    await settle();
    assert.equal(harness.pickerCalls.length, pickerCallCount);
    assert.deepEqual(harness.folderCalls, savedFolderCalls);
    assert.deepEqual(harness.folderFiles, savedFolderFiles);
  } finally {
    harness.restore();
  }
});

test("a re-download whose source can no longer be read says so and retries by reading the same file again", async () => {
  const harness = installFolderPatcherHarness();
  try {
    const { __testHooks: hooks } = await import(`../assets/app.mjs?folder-redownload-unreadable=${Date.now()}`);
    await settle();
    await prepareFolderSource(hooks, harness, "prep-1");
    await hooks.applyPatch();
    harness.reply({ type: "complete", result: {} });
    await settle();
    const savedFolderFiles = new Map(harness.folderFiles);
    const pickerCallCount = harness.pickerCalls.length;
    // 원본이 옮겨져 페이지가 들고 있던 스냅숏을 끝까지 읽지 못했다. 원인을 숨기고 같은
    // 스냅숏으로 되풀이하게 하지 않는다.
    const unreadableSource = {
      message: "원본 파일을 읽지 못해 다운로드용 파일만 만들지 못했습니다. "
        + "원본 폴더에 저장한 BIN/CUE는 이미 검증을 마쳤고 그대로입니다. 원본을 원래 자리에 되돌린 뒤 다시 받아 주세요.",
      help: "버튼을 누르면 원본을 다시 읽어 같은 BIN/CUE를 받습니다.",
      sourceState: "읽기 실패",
      sourceMeta: "원본을 읽지 못함",
    };

    hooks.startFolderSafeDownload();
    harness.reply({ type: "error", error: { code: "BAD_BLOB_STREAM" } });
    assertFinishedRedownloadFailure(unreadableSource);

    // 원본이 아직 없으면 다시 읽기에서 같은 이유로 멈추고, 워커 작업은 시작하지 않는다.
    harness.setSourceReadable(false);
    const jobCount = harness.jobs().length;
    await hooks.startFolderSafeDownload();
    assert.equal(harness.jobs().length, jobCount);
    assertFinishedRedownloadFailure(unreadableSource);

    // 원본을 되돌리면 같은 버튼이 원본을 새로 읽어 준비한다. 브라우저가 옮겨진 파일의 옛
    // 스냅숏을 NotReadableError로 거부해도 같은 안내다.
    harness.setSourceReadable(true);
    await hooks.startFolderSafeDownload();
    assert.equal(harness.lastJob().type, "PREPARE_SOURCE");
    harness.reply({ type: "complete", preparationToken: "prep-2" });
    assert.equal(harness.lastJob().type, "BUILD_PATCH_DOWNLOAD");
    harness.reply({
      type: "error",
      error: { code: "OUTPUT_PROVIDER_FAILED", name: "NotReadableError" },
    });
    assertFinishedRedownloadFailure(unreadableSource);

    await hooks.startFolderSafeDownload();
    harness.reply({ type: "complete", preparationToken: "prep-3" });
    const download = harness.lastJob();
    assert.equal(download.type, "BUILD_PATCH_DOWNLOAD");
    harness.reply({
      type: "complete",
      result: {
        outputBlob: new SizedTestBlob(STOCK_PROFILE.size, "patched"),
        targetSha256: F_V04_TARGET_SHA256,
        imageName: download.imageName,
        cueName: download.cueName,
      },
    });
    assert.equal(element("downloadActions").hidden, false);
    await settle();
    assert.equal(harness.pickerCalls.length, pickerCallCount);
    assert.deepEqual(harness.folderFiles, savedFolderFiles);
  } finally {
    harness.restore();
  }
});

test("cancelling a re-download after a folder save keeps the finished state and the re-download offer", async () => {
  const harness = installFolderPatcherHarness();
  try {
    const { __testHooks: hooks } = await import(`../assets/app.mjs?folder-redownload-cancel=${Date.now()}`);
    await settle();
    await prepareFolderSource(hooks, harness, "prep-1");
    await hooks.applyPatch();
    harness.reply({ type: "complete", result: {} });
    await settle();
    const savedFolderCalls = [...harness.folderCalls];
    const savedFolderFiles = new Map(harness.folderFiles);

    hooks.startFolderSafeDownload();
    assert.equal(harness.lastJob().type, "BUILD_PATCH_DOWNLOAD");
    assert.equal(element("redownloadAction").hidden, true);
    harness.reply({ type: "cancelled" });

    // 선택 사항인 다시 받기만 멈췄다. 완료 표시와 안내·버튼이 그대로 돌아온다.
    assert.equal(element("applyState").textContent, "패치 완료");
    assert.equal(element("applyState").className, "zone-state is-complete");
    assert.equal(
      element("applyHint").textContent,
      "다운로드 받기를 중단했습니다. 원본 폴더에 저장한 BIN/CUE는 그대로입니다.",
    );
    assert.equal(element("patchButtonText").textContent, "패치 완료");
    assert.equal(element("patchButtonIcon").textContent, "✓");
    assert.equal(element("patchButton").disabled, true);
    assert.equal(element("patchButton").classList.contains("is-complete"), true);
    assert.equal(element("redownloadAction").hidden, false);
    assert.equal(element("redownloadButton").disabled, false);
    assert.equal(element("redownloadButtonText").textContent, "다운로드로 다시 받기");
    assert.equal(
      element("redownloadHelp").textContent,
      "원본 폴더에 BIN/CUE를 저장했습니다. 버튼을 누르면 같은 BIN/CUE를 브라우저 다운로드로 다시 받습니다.",
    );
    assert.equal(element("errorPanel").hidden, true);
    assert.equal(element("downloadActions").hidden, true);

    // 완료된 주 버튼은 여전히 폴더에 쓰지 않고, 다시 받기는 다운로드 경로로만 간다.
    const jobCount = harness.jobs().length;
    await hooks.applyPatch();
    assert.equal(harness.jobs().length, jobCount);
    hooks.startFolderSafeDownload();
    assert.equal(harness.lastJob().type, "BUILD_PATCH_DOWNLOAD");
    assert.equal("outputHandle" in harness.lastJob(), false);
    await settle();
    assert.deepEqual(harness.folderCalls, savedFolderCalls);
    assert.deepEqual(harness.folderFiles, savedFolderFiles);
  } finally {
    harness.restore();
  }
});

test("when only the BIN reached the folder, every re-download message says BIN, not BIN/CUE", async () => {
  const harness = installFolderPatcherHarness({ failCueWrite: true });
  try {
    const { __testHooks: hooks } = await import(`../assets/app.mjs?folder-bin-only=${Date.now()}`);
    await settle();
    const binName = "srwf-f-20260909-v0-4-a.bin";
    const cueName = "srwf-f-20260909-v0-4-a.cue";
    await prepareFolderSource(hooks, harness, "prep-1");
    await hooks.applyPatch();
    harness.reply({ type: "complete", result: {} });
    // CUE 자동 저장이 끝나기 전에도 성공 안내는 폴더에 실제로 있는 BIN만 말한다.
    assert.equal(element("successTitle").textContent, "한국어 패치 BIN을 만들었습니다");
    await settle();
    assert.ok(harness.folderCalls.includes(`createWritable:${cueName}`));
    assert.equal(element("errorTitle").textContent, "CUE 파일만 저장하지 못했습니다");
    // 오류와 함께 다시 보이는 성공 안내도 BIN만 말한다.
    assert.equal(element("successPanel").hidden, false);
    assert.equal(element("successTitle").textContent, "한국어 패치 BIN을 만들었습니다");
    assert.equal(
      element("successMessage").textContent,
      `${binName}에 기록한 전체 바이트의 크기와 SHA-256이 목표값과 일치합니다.`,
    );
    for (const id of ["successTitle", "successMessage"]) {
      assert.doesNotMatch(element(id).textContent, /CUE/, `${id} must not claim a saved CUE`);
    }
    assert.equal(element("patchButtonText").textContent, "패치 완료");
    assert.equal(element("redownloadAction").hidden, false);
    // 한 화면에서 같은 말을 되풀이하지 않는다. 오류 안내는 폴더 상태를, 성공 안내는 BIN 검증
    // 결과를, 두 버튼 옆 안내는 각 버튼이 할 일만 말한다.
    assert.equal(element("errorMessage").textContent, "원본 폴더에 저장한 BIN은 그대로입니다.");
    assert.equal(element("cueAction").hidden, false);
    assert.equal(element("cueButton").hidden, false);
    // 오류 안내는 성공 안내 뒤에 겹쳐 있으므로, 눈에 보이는 CUE 줄이 실패 사실과 할 일을 함께 말한다.
    assert.equal(
      element("cueStatus").textContent,
      "CUE는 자동으로 저장하지 못했습니다. 버튼을 누르면 CUE만 원본 폴더에 다시 저장합니다.",
    );
    assert.equal(
      element("redownloadHelp").textContent,
      "버튼을 누르면 같은 BIN과 CUE를 브라우저 다운로드로 받습니다.",
    );
    const cueFailureTexts = ["errorTitle", "errorMessage", "successTitle", "successMessage", "cueStatus", "redownloadHelp", "applyHint"]
      .map((id) => element(id).textContent);
    assert.equal(new Set(cueFailureTexts).size, cueFailureTexts.length, "no message may appear twice on the CUE-failure screen");
    assert.equal(
      cueFailureTexts.filter((text) => /원본 폴더에 (?:저장한 BIN|BIN만)/.test(text)).length,
      1,
      "the folder status is said once",
    );
    const savedFolderCalls = [...harness.folderCalls];
    const noSavedCueClaim = (id) => assert.doesNotMatch(
      element(id).textContent,
      /BIN\/CUE[는를]? 그대로|저장한 BIN\/CUE/,
      `${id} must not claim a saved CUE`,
    );

    hooks.startFolderSafeDownload();
    assert.match(element("applyHint").textContent, /^원본 폴더에 저장한 BIN은 그대로 두고, /);
    noSavedCueClaim("applyHint");

    // 실패 안내도 BIN만 말한다.
    harness.reply({ type: "error", error: { code: "TARGET_HASH_MISMATCH" } });
    assertFinishedRedownloadFailure({
      message: "다운로드용 파일만 만들지 못했습니다. 원본 폴더에 저장한 BIN은 이미 검증을 마쳤고 그대로입니다.",
      help: "버튼을 누르면 같은 BIN과 CUE를 브라우저 다운로드로 받습니다.",
      sourceState: "크기 일치",
    });
    noSavedCueClaim("errorMessage");
    noSavedCueClaim("applyHint");

    // 중단 안내도 같다. 폴더 상태는 중단 안내가 말하므로 버튼 옆 안내는 버튼이 할 일만 말한다.
    hooks.startFolderSafeDownload();
    harness.reply({ type: "cancelled" });
    assert.equal(
      element("applyHint").textContent,
      "다운로드 받기를 중단했습니다. 원본 폴더에 저장한 BIN은 그대로입니다.",
    );
    assert.equal(element("redownloadAction").hidden, false);
    assert.equal(
      element("redownloadHelp").textContent,
      "버튼을 누르면 같은 BIN과 CUE를 브라우저 다운로드로 받습니다.",
    );

    // 다시 받은 뒤의 안내도 BIN만 말하고, 받은 두 파일은 원본 폴더 밖에 두게 한다.
    hooks.startFolderSafeDownload();
    const download = harness.lastJob();
    harness.reply({
      type: "complete",
      result: {
        outputBlob: new SizedTestBlob(STOCK_PROFILE.size, "patched"),
        targetSha256: F_V04_TARGET_SHA256,
        imageName: download.imageName,
        cueName: download.cueName,
      },
    });
    assert.equal(element("downloadActions").hidden, false);
    assert.equal(
      element("applyHint").textContent,
      "원본 폴더에 저장한 BIN은 그대로 두세요. 아래 두 다운로드는 원본 폴더 밖 한곳에 함께 두세요.",
    );
    assert.equal(
      element("downloadHelp").textContent,
      "두 파일은 다운로드 폴더처럼 원본 폴더가 아닌 한곳에 함께 두세요. 다운로드 폴더에 같은 이름의 이전 다운로드가 있으면 먼저 지워 이름 뒤에 (1)이 붙지 않게 해 주세요. 원본 폴더에 저장한 BIN은 지우지 마세요.",
    );
    for (const id of ["applyHint", "successMessage", "downloadHelp"]) noSavedCueClaim(id);
    await settle();
    assert.deepEqual(harness.folderCalls, savedFolderCalls, "re-download must never retry the folder CUE");
  } finally {
    harness.restore();
  }

});

test("mobile download flow is unchanged and never shows the folder completion state", async () => {
  const harness = installFolderPatcherHarness({ mobile: true });
  try {
    const { __testHooks: hooks } = await import(`../assets/app.mjs?mobile-download-flow=${Date.now()}`);
    await settle();
    await prepareFolderSource(hooks, harness, "prep-1");
    assert.deepEqual(harness.pickerCalls, [{ id: "srwf-stock-directory", mode: "read" }]);
    assertRunnablePatchButton();

    await hooks.applyPatch();
    const download = harness.lastJob();
    assert.equal(download.type, "BUILD_PATCH_DOWNLOAD");
    assert.match(element("applyHint").textContent, /모바일 저장 호환성/);
    harness.reply({
      type: "complete",
      result: {
        outputBlob: new SizedTestBlob(STOCK_PROFILE.size, "patched"),
        targetSha256: F_V04_TARGET_SHA256,
        imageName: download.imageName,
        cueName: download.cueName,
      },
    });
    assert.equal(element("downloadActions").hidden, false);
    assertRunnablePatchButton("다운로드 다시 만들기");
    assert.equal(element("patchButton").disabled, false);
    assert.equal(element("redownloadAction").hidden, true);

    // "다운로드 다시 만들기"는 예전처럼 같은 준비로 다운로드를 다시 만든다.
    await hooks.applyPatch();
    assert.equal(harness.lastJob().type, "BUILD_PATCH_DOWNLOAD");
    assert.equal(harness.lastJob().preparationToken, "prep-1");
    assert.deepEqual(harness.folderCalls, [], "mobile never creates or writes folder files");
  } finally {
    harness.restore();
  }
});

test("the finished primary button and re-download offer are styled as success, not a grey disabled control", async () => {
  const [html, css] = await Promise.all([
    readFile(new URL("../index.html", import.meta.url), "utf8"),
    readFile(new URL("../assets/style.css", import.meta.url), "utf8"),
  ]);
  const applyMain = html.match(/<div class="apply-main">[\s\S]*?<\/div>\s*<div class="patch-feedback" id="patchFeedback">/)?.[0] ?? "";
  assert.ok(
    applyMain.indexOf('id="patchButton"') >= 0
      && applyMain.indexOf('id="redownloadAction"') > applyMain.indexOf('id="patchButton"'),
    "the re-download offer sits directly below the primary button",
  );
  assert.match(html, /<div class="redownload-action" id="redownloadAction" hidden>/);
  assert.match(html, /<span id="patchButtonIcon" aria-hidden="true">→<\/span>/);
  assert.match(html, /id="redownloadButton" aria-describedby="redownloadHelp"/);
  assert.doesNotMatch(html, /r1\d\d/i, "internal revision names never reach user-facing copy");
  const completeRule = css.match(/\.primary-button\.is-complete:disabled\s*\{([^}]*)\}/)?.[1] ?? "";
  assert.match(completeRule, /background:\s*var\(--green\)/);
  assert.match(completeRule, /color:\s*var\(--white\)/);
  assert.match(completeRule, /cursor:\s*default/);
  assert.ok(
    css.indexOf(".primary-button.is-complete:disabled") > css.indexOf(".primary-button:disabled"),
    "the finished style must follow the generic grey disabled style",
  );
  // 좁은 화면의 배치(완료 패널과 다시 받기 안내가 칸 안에 들어가는지)는 scripts/editor-layout-scan.cjs 로 브라우저에서 잰다.
});

test("the desktop finished state belongs to the patcher: switching to the editor and back never touches it", async () => {
  const harness = installFolderPatcherHarness();
  try {
    const { __testHooks: hooks } = await import(`../assets/app.mjs?folder-complete-modes=${Date.now()}`);
    await settle();
    await prepareFolderSource(hooks, harness, "prep-1");
    await hooks.applyPatch();
    harness.reply({ type: "complete", result: {} });
    await settle();
    assert.equal(element("patchButton").classList.contains("is-complete"), true);
    assert.equal(element("redownloadAction").hidden, false);
    const savedFolderCalls = [...harness.folderCalls];
    const finished = () => JSON.stringify({
      saved: hooks.state.directoryOutputSaved,
      cue: hooks.state.directoryCueSaved,
      conflict: hooks.state.outputNameConflict,
      complete: element("patchButton").classList.contains("is-complete"),
      redownload: element("redownloadAction").hidden,
      success: element("successPanel").hidden,
      applyState: element("applyState").textContent,
      sourceState: element("sourceState").textContent,
      button: element("patchButtonText").textContent,
      prepared: hooks.state.sourcePrepared,
    });
    const before = finished();

    // 에디터로 바꿔도 한글 패치 쪽 완료 표시와 다시 받기 제안은 그대로 남는다(보기만 바뀐다).
    hooks.setMode("editor");
    assert.equal(hooks.state.mode, "editor");
    assert.equal(finished(), before);
    // 에디터에서 다시 받기를 시작할 수도 없다: 다시 받기는 한글 패치의 일이다.
    assert.equal(hooks.canStartFolderSafeDownload(), true, "the patcher's own state still offers its re-download");
    hooks.setMode("patch");
    assert.equal(finished(), before);
    assert.equal(element("patchButton").disabled, true, "the finished button stays a completion mark");
    assert.deepEqual(harness.folderCalls, savedFolderCalls, "no mode switch writes to the folder");
  } finally {
    harness.restore();
  }
});

test("sprite preview trims only transparent padding while retaining all visible pixels", () => {
  const pixels = new Uint8Array(6 * 5 * 4);
  pixels.set([17, 29, 41, 255], (2 * 6 + 1) * 4);
  pixels.set([53, 67, 79, 128], (4 * 6 + 3) * 4);
  const original = pixels.slice();
  assert.deepEqual(__testHooks.editorVisibleImageBounds({ width: 6, height: 5, pixels }), { x: 1, y: 2, width: 3, height: 3 });
  assert.deepEqual(pixels, original, "preview sizing must never rewrite source pixels");
  assert.deepEqual(__testHooks.editorVisibleImageBounds({ width: 2, height: 2, pixels: new Uint8Array(16) }), { x: 0, y: 0, width: 2, height: 2 });
});


test('unit and pilot preview replies are independent and stale selections are discarded', () => {
  const requests = { unit: 'unit-old', pilot: 'pilot-current' };
  assert(__testHooks.isCurrentEditorPreview(requests, { kind: 'unit', previewId: 'unit-old' }));
  assert(__testHooks.isCurrentEditorPreview(requests, { kind: 'pilot', previewId: 'pilot-current' }));
  requests.unit = 'unit-new';
  assert.equal(__testHooks.isCurrentEditorPreview(requests, { kind: 'unit', previewId: 'unit-old' }), false);
  assert(__testHooks.isCurrentEditorPreview(requests, { kind: 'pilot', previewId: 'pilot-current' }));
  assert.equal(__testHooks.isCurrentEditorPreview({ unit: null, pilot: null }, { kind: 'unit', previewId: 'unit-new' }), false);
  assert.equal(__testHooks.isCurrentEditorPreview(requests, { kind: 'weapon', previewId: 'unit-new' }), false);
});


// ---- 작업 방식(패치 만들기 / 에디터) ------------------------------------------------------------------

test("the page exposes a shared folder/language/editor/save workflow and keeps the patch engine markup", async () => {
 const html=await readFile(new URL("../index.html",import.meta.url),"utf8");
 assert.match(html,/class="mode-switch" hidden/);
 for(const id of ["editorSourceButton","languageKorean","languageOriginal","workflowOpenEditor","workflowSkipEditor","workflowSaveRegion","workflowSaveButton","patchButton","progressPanel","cancelButton"]) assert.match(html,new RegExp(`id="${id}"`));
 assert.deepEqual(__testHooks.sourceDirectoryPickerOptions({userAgent:"Desktop Chrome"},"editor"),{id:"srwf-stock-directory",mode:"read"});
});

// ---- 정직한 디스크 라벨과 CUE 고정 표 ----------------------------------------------------------------

test("only an exact public hash may be called matching; a personal image shows its real base", () => {
  const base = "srwf-f-20260928-v0-5-a";
  const accepted = __testHooks.editorDiscDescription({ kind: "accepted", baseReleaseId: base });
  assert.equal(accepted.chip, "공개 한글 패치본으로 확인");
  assert.equal(accepted.check, "✓");
  assert.match(accepted.meta, /전체 SHA-256 일치/);
  assert.match(accepted.meta, /v0\.5\(폰트 a\)/);

  const stock = __testHooks.editorDiscDescription({ kind: "stock", baseReleaseId: base });
  assert.equal(stock.chip, "정품 원본으로 확인");
  assert.match(stock.meta, /정품 원본/);
  assert.match(stock.meta, /한글패치 v0\.5\(폰트 a\) 적용/);

  const personal = __testHooks.editorDiscDescription({ kind: "personal", baseReleaseId: base });
  assert.match(personal.meta, /기반 v0\.5 폰트 a/);
  assert.match(personal.meta, /공개 해시와 다름/);
  // 수치가 조정된 BIN에는 초록 확인 표시도 "일치" 문구도 없다.
  assert.doesNotMatch(personal.chipClass, /is-complete/);
  assert.notEqual(personal.check, "✓");
  assert.doesNotMatch(`${personal.chip} ${personal.meta}`, /해시.{0,3}일치/);
  assert.equal(__testHooks.editorDiscDescription(null), null);
  assert.equal(__testHooks.releaseTag(undefined), "확인된 공개 패치");
  assert.equal(__testHooks.releaseTag("srwf-final-20261005-v0-3-c"), "v0.3(폰트 c)");
  assert.deepEqual({ ...__testHooks.releaseVersionParts("srwf-f-20260814-v0-1-1") }, { version: "v0.1.1", font: null });
});

test("opening an image never rewrites the pinned CUE track table", async () => {
  const appSource = await readFile(new URL("../assets/app.mjs", import.meta.url), "utf8");
  assert.doesNotMatch(appSource, /PATCHED_IMAGE_CUE_TRACKS\.(?:set|delete|clear)\(/);

  const registry = __testHooks.PATCHED_IMAGE_CUE_TRACKS;
  const before = JSON.stringify([...registry]);
  const acceptedHash = "0fb10cbf4332f94c865c0e8d0a0c7234f8f6083bdbbb5a06198cebff871d195d";
  const pinned = registry.get(acceptedHash);
  assert.ok(pinned, "the accepted release has a pinned layout");

  // 사용자가 폴더에 둔 CUE는 그 세션에만 쓰인다.
  const folderTracks = ["TRACK 01 MODE1/2352", "INDEX 01 00:00:00", "TRACK 02 AUDIO", "INDEX 01 10:00:00"];
  const session = __testHooks.resolveEditorCueTracks(
    { baseTargetSha256: acceptedHash, targetHash: acceptedHash },
    folderTracks,
  );
  assert.deepEqual([...session], folderTracks);
  assert.ok(Object.isFrozen(session));
  assert.notEqual(session, folderTracks);
  assert.equal(JSON.stringify([...registry]), before, "the pinned table is unchanged");
  assert.equal(registry.get(acceptedHash), pinned);

  // CUE가 없으면 기반 공개 버전의 고정 구성을 읽기만 한다.
  const fallback = __testHooks.resolveEditorCueTracks({ baseTargetSha256: acceptedHash, targetHash: "f".repeat(64) }, null);
  assert.deepEqual([...fallback], [...pinned]);
  assert.equal(__testHooks.resolveEditorCueTracks({ baseTargetSha256: "e".repeat(64), targetHash: "f".repeat(64) }, null), null);

  // 같은 세션 구성으로 만든 CUE 와, 그 뒤 일반 패치가 쓰는 고정 구성의 CUE 는 서로 다르다.
  const sessionCue = __testHooks.buildPatchedImageCue("SRWFIN-KOR-CUSTOM-1.bin", acceptedHash, session);
  assert.match(sessionCue, /TRACK 02 AUDIO/);
  const normalCue = __testHooks.buildPatchedImageCue("SRWFIN-KOR-20261005-v0.3-c.bin", acceptedHash);
  assert.match(normalCue, /TRACK 03 AUDIO/);
  assert.doesNotMatch(normalCue, /TRACK 02 AUDIO\r\n    INDEX 01 10:00:00/);
  assert.equal(JSON.stringify([...registry]), before);
});

// ---- 레코드 종류 -------------------------------------------------------------------------------------

test("unused fillers stay out of the lists until the toggle is on, and nothing says 이름 미지정", () => {
  const rows = [
    { recordIndex: 1, name: "가", recordKind: "regular", editable: true, defaultVisible: true },
    { recordIndex: 2, name: "", recordKind: "unused-filler", editable: false, defaultVisible: false },
    { recordIndex: 3, name: "", recordKind: "regular", editable: true, defaultVisible: true },
    { recordIndex: 4, name: "나", recordKind: "named-template-stub", editable: true, defaultVisible: true },
  ];
  assert.deepEqual(__testHooks.selectListRows(rows, false).map((row) => row.recordIndex), [1, 3, 4]);
  assert.deepEqual(__testHooks.selectListRows(rows, true).map((row) => row.recordIndex), [1, 2, 3, 4]);
  assert.equal(__testHooks.editorRowName(rows[1]), "미사용 레코드");
  assert.equal(__testHooks.editorRowName(rows[2]), "이름 없음");
  assert.equal(__testHooks.editorRowName(rows[0]), "가");
  // 이름칸이 비어 있는 것과 글자를 읽지 못한 것은 따로 말한다.
  for (const nameStatus of ["empty", "placeholder-dashes", "no-name-cell"]) {
    assert.equal(__testHooks.editorRowName({ name: "", nameStatus, recordKind: "regular" }), "이름 없음");
  }
  for (const nameStatus of ["unknown-glyph", "truncated-glyph", "unterminated", "overlong", "invalid-target"]) {
    assert.equal(__testHooks.editorRowName({ name: "", nameStatus, recordKind: "regular" }), "이름을 읽지 못함");
  }
  assert.equal(__testHooks.editorRowName({ name: "가", nameStatus: "decoded", recordKind: "regular" }), "가");
  assert.equal(__testHooks.editorRowName({ name: "자리표시 숫자열", nameStatus: "decoded", recordKind: "hero-slot" }), "주인공 자리 레코드");
  for (const row of rows) assert.doesNotMatch(__testHooks.editorRowName(row), /미지정/);
  assert.equal(__testHooks.isLockedRecord(rows[1]), true);
  assert.equal(__testHooks.isLockedRecord(rows[3]), false);
  assert.equal(__testHooks.isLockedRecord(null), false);
});

test("read-only record kinds explain why, and the alias group names every id it would change", () => {
  const notes = (type, row) => __testHooks.editorRecordNotes(type, row);
  const unused = notes("unit", { recordKind: "unused-filler", editable: false, readOnlyReason: "unused-filler" });
  assert.equal(unused.length, 1);
  assert.equal(unused[0].tone, "readonly");
  assert.equal(unused[0].title, "미사용 레코드");

  const tail = notes("pilot", { recordKind: "nonstandard-tail", editable: false, readOnlyReason: "nonstandard-tail", statsValid: false });
  assert.equal(tail[0].title, "비표준 레코드 (머리부 없음)");
  assert.match(tail[0].body, /수정할 수 없습니다/);
  assert.equal(__testHooks.editorRowName({ recordKind: "nonstandard-tail", name: "table name" }), "비표준 레코드 (머리부 없음)");

  const alias = notes("pilot", {
    recordIndex: 1,
    recordKind: "alias-group",
    editable: false,
    readOnlyReason: "alias-group",
    aliasIds: [312, 313, 314, 315, 316, 317, 318, 319],
    aliasGroupIds: [0, 1, 312, 313, 314, 315, 316, 317, 318, 319],
  });
  assert.equal(alias[0].title, "여러 ID가 공유하는 레코드");
  assert.match(alias[0].body, /ID 0–1, 312–319\(10개\)/);
  assert.match(alias[0].body, /모두 바뀌므로 수정할 수 없습니다/);
  assert.equal(__testHooks.formatIdRanges([319, 0, 1, 312, 313, 5]), "0–1, 5, 312–313, 319");

  const hero = notes("pilot", { recordKind: "hero-slot", editable: false, readOnlyReason: "hero-slot" });
  assert.equal(hero[0].title, "주인공 자리 레코드");
  const unknownReason = notes("weapon", { recordKind: "regular", editable: false, readOnlyReason: "something-new" });
  assert.equal(unknownReason[0].tone, "readonly");
  assert.match(unknownReason[0].body, /읽기 전용/);

  // 편집 가능한 일반 레코드에는 안내가 없고, 이름 있는 미완성 레코드와 게임이 읽지 않는 정신기 쌍은 안내만 붙는다.
  assert.deepEqual(notes("unit", { recordKind: "regular", editable: true }), []);
  const stub = notes("unit", { recordKind: "named-template-stub", editable: true });
  assert.deepEqual(stub.map((note) => note.tone), ["info"]);
  const extra = notes("pilot", {
    recordKind: "regular",
    editable: true,
    extraSpirits: [{ id: 5, level: 20, name: "집중" }],
  });
  assert.equal(extra[0].tone, "info");
  assert.match(extra[0].body, /집중 Lv 20/);
  assert.match(extra[0].body, /읽지 않는 값/);
});

test("the notice and the spirit panel show the facts of a record and claim nothing more", () => {
  __testHooks.renderEditorRecordNotice("pilot", { recordKind: "unused-filler", editable: false, readOnlyReason: "unused-filler" });
  assert.equal(element("editorRecordNotice").hidden, false);
  assert.equal(element("editorRecordNotice").children.length, 1);
  assert.equal(element("editorRecordNotice").children[0].children[0].children[0].textContent, "읽기 전용");
  __testHooks.renderEditorRecordNotice("pilot", { recordKind: "regular", editable: true });
  assert.equal(element("editorRecordNotice").hidden, true);
  assert.equal(element("editorRecordNotice").children.length, 0);

  // 정신기가 비어 있는 파일럿: 원판에 없다는 사실만 말한다(플레이 가능 여부는 말하지 않고 Lv 도 붙이지 않는다).
  __testHooks.renderPilotMentalCommands({
    name: "샘플",
    noSpiritInDisc: true,
    spiritCommands: [{ id: 0, level: 0, name: "정신커맨드 없음", placeholder: true }],
  });
  const none = element("pilotMentalCommands").children;
  assert.equal(none.length, 1);
  assert.equal(none[0].textContent, "원판 데이터에 정신기 없음");
  assert.doesNotMatch(none[0].textContent, /Lv|플레이|불가|가능/);

  // 레벨 칸이 99를 넘는 쌍은 습득 레벨이 아니라 이벤트 플래그다.
  __testHooks.renderPilotMentalCommands({
    name: "샘플",
    noSpiritInDisc: false,
    spiritCommands: [
      { id: 3, level: 10, eventFlag: null, name: "정신A", unresolved: false },
      { id: 4, level: 174, eventFlag: 74, name: "정신B", unresolved: false },
    ],
  });
  const slots = element("pilotMentalCommands").children;
  assert.equal(slots.length, 6);
  assert.equal(slots[0].children[1].textContent, "Lv 10");
  assert.equal(slots[1].children[1].textContent, "이벤트 74");

  // 머리부가 없는 비표준 블록은 목록 사본을 읽기 전용으로 보여 준다.
  __testHooks.renderPilotMentalCommands({
    name: "블록",
    statsValid: false,
    noSpiritInDisc: false,
    spiritCommands: [],
    listTemplate: { spiritCommands: [{ id: 7, level: 5, eventFlag: null, name: "정신C", unresolved: false }] },
  });
  assert.equal(element("pilotMentalCommands").children[0].children[0].textContent, "정신C");
});

// ---- 오류 안내문 -------------------------------------------------------------------------------------

test('Final combined storage refusal reports the measured bytes without inventing relocation damage',()=>{
  const copy=__testHooks.friendlyEditorError('EDITOR_STORAGE_INVALID','English detail',{reason:'final-inline-aux-capacity',usedBytes:490,limitBytes:486,excessBytes:999});
  for(const bytes of ['490바이트','486바이트','4바이트'])assert.ok(copy.message.includes(bytes),bytes);
  assert.doesNotMatch(copy.message,/999|이설 참조|English/);
  const invalid=__testHooks.friendlyEditorError('EDITOR_STORAGE_INVALID','',{reason:'final-inline-aux-capacity',usedBytes:10,limitBytes:-1});
  assert.doesNotMatch(invalid.message,/-1/);
});

test("a refusal for lack of room names what the player added and how many of it", () => {
  const { state, friendlyEditorError, editorErrorCopy } = __testHooks, held = [state.editorUnits, state.editorWeapons, state.editorLinkedDisc];
  const unit = (recordIndex, more = {}) => ({ recordIndex, construction: { preset: "sirbine" }, ...more });
  const refusals = [["EDITOR_STORAGE_INVALID", { reason: "final-unit-inline-capacity", usedBytes: 30992, limitBytes: 30976 }], ["EDITOR_STORAGE_INVALID", { reason: "stat-window-capacity" }],
    ["EDITOR_STORAGE_INVALID", { decodedBytes: 1010, maximumBytes: 1000 }], ["EDITOR_TSR_GROWTH_UNSUPPORTED", { packedBytes: 216000, writableBytes: 215040 }],
    ["EDITOR_BATTLE_COMPONENT_INVALID", { component: "hand-points", reason: "capacity", usedBytes: 2968, limitBytes: 2963 }]];
  try {
    state.editorUnits = [...Array.from({ length: 15 }, (_, i) => unit(500 + i)), unit(430, { construction: null, weaponAdditions: [1, 2, 3] })];
    state.editorWeapons = [{ recordIndex: 1331, weaponClone: { sourceRecordIndex: 1 } }, { recordIndex: 7, name: "새 이름", original: { name: "이름" } }];
    for (const [code, details] of refusals) assert.match(friendlyEditorError(code, "", details).message, /기체 15대/, code);
    const all = friendlyEditorError(...refusals[0].toSpliced(1, 0, "")).message;
    for (const amount of ["무장 3개", "독립 무기 1개", "이름 1개", "16바이트"]) assert.ok(all.includes(amount), amount);
    // The F-linked disc ships the Fourth's own seven units and three copies: they are not the player's.
    state.editorLinkedDisc = true;
    state.editorUnits = [...Object.entries(NIGHTLY_SRW4_ROWS.unit).map(([id, preset]) => unit(Number(id), { construction: { preset }, srw4Native: true })), ...Array.from({ length: 8 }, (_, i) => unit(500 + i))];
    state.editorWeapons = Object.entries(NIGHTLY_SRW4_ROWS.weapon).map(([id, sourceRecordIndex]) => ({ recordIndex: Number(id), weaponClone: { sourceRecordIndex } }));
    const linked = friendlyEditorError("EDITOR_STORAGE_INVALID", "", { reason: "stat-window-capacity" }).message;
    assert.ok(linked.includes("기체 8대") && !linked.includes("독립 무기"));
  } finally { [state.editorUnits, state.editorWeapons, state.editorLinkedDisc] = held; }
  // An error that carries no code says that nothing was saved.
  assert.match(editorErrorCopy({ type: "ERROR", error: { message: "Cannot read properties of undefined" } }).message, /저장된 파일은 없/);
});

test("every editor error code the core and the worker can raise has natural Korean copy", async () => {
  const names = (await readdir(new URL("../assets/", import.meta.url)))
    .filter(name => /^(?:editor|nightly)-.*\.mjs$/.test(name)).map(name => name.slice(0, -4));
  const codes = new Set();
  for (const name of names) {
    const source = await readFile(new URL(`../assets/${name}.mjs`, import.meta.url), "utf8");
    for (const match of source.matchAll(/["'`](EDITOR_[A-Z0-9_]+|SRW4_SOURCE_INVALID)["'`]/g)) codes.add(match[1]);
  }
  assert.ok(codes.size >= 30, `the scan must find the codes (found ${codes.size})`);
  const english = "The raw English sentence of the worker.";
  const allowed = /MODE1\/2352|SHA-256|BIN|CUE|ALICE/g;
  const unknown = __testHooks.friendlyEditorError("NO_SUCH_CODE").title;
  for (const code of codes) {
    assert.ok(Object.hasOwn(__testHooks.EDITOR_ERROR_COPY, code) || __testHooks.friendlyEditorError(code).title !== unknown, `${code} has no Korean copy`);
    const copy = __testHooks.friendlyEditorError(code, english, { packedBytes: 216000, writableBytes: 215040 });
    for (const part of [copy.title, copy.message]) {
      assert.match(part, /[가-힣]/, `${code} copy must be Korean: ${part}`);
      assert.doesNotMatch(part.replace(allowed, ""), /[A-Za-z]{3,}/, `${code} copy must not carry English words: ${part}`);
      assert.doesNotMatch(part, /undefined|null|NaN/);
    }
    assert.ok(!copy.message.includes(english));
    assert.ok(copy.title.length >= 4 && copy.message.length >= 12, `${code} copy is too short`);
  }
  // 표에 낡은 항목이 남지 않는다: 문구가 있는 모든 코드는 실제로 소스에 있다.
  for (const code of Object.keys(__testHooks.EDITOR_ERROR_COPY)) {
    assert.ok(codes.has(code), `${code} has copy but nothing raises it`);
  }
});

test("a rejected edit and an out-of-range value are explained instead of falling through to English", () => {
  const invalid = __testHooks.friendlyEditorError("EDITOR_EDIT_INVALID", "unit #5 is read-only (unused-filler) and cannot be changed.");
  assert.equal(invalid.title, "수정 요청을 받아들일 수 없습니다");
  assert.match(invalid.message, /읽기 전용 레코드/);
  assert.doesNotMatch(invalid.message, /unit #5|read-only/);
  const range = __testHooks.friendlyEditorError("EDITOR_VALUE_OUT_OF_RANGE", "unit #5 ground must be an integer from 0 to 4.");
  assert.equal(range.title, "허용 범위를 벗어난 값이 있습니다");
  assert.match(range.message, /0~4/);
  assert.doesNotMatch(range.message, /integer/);
  // 공간이 모자라는 오류는 필요한 크기와 허용 크기를 보여 준다.
  const growth = __testHooks.friendlyEditorError("EDITOR_TSR_GROWTH_UNSUPPORTED", "", { packedBytes: 231763, writableBytes: 215040 });
  assert.match(growth.message, /231,763바이트/);
  assert.match(growth.message, /215,040바이트/);
  assert.match(growth.message, /16,723바이트 넘습니다/);
  assert.doesNotMatch(growth.message, /TSR\.BIN/);
});

test("unsaved edits are asked about once, and only when the editor would really lose them", () => {
  const base = { hasSession: true, changeCount: 3, editRevision: 5, exportedRevision: 2 };
  assert.equal(__testHooks.discardNeedsConfirmation(base), true);
  // 세션이 없거나, 고친 값이 없거나, 마지막 수정 뒤에 이미 만들어 받았다면 묻지 않는다.
  assert.equal(__testHooks.discardNeedsConfirmation({ ...base, hasSession: false }), false);
  assert.equal(__testHooks.discardNeedsConfirmation({ ...base, changeCount: 0 }), false);
  assert.equal(__testHooks.discardNeedsConfirmation({ ...base, exportedRevision: 5 }), false);
});

test("original folder settings appear before inspection completes, without unlocking file actions", () => {
  const { state, syncModeUi } = __testHooks;
  const keys = ["editorSessionToken", "editorBusy", "editorOperation", "editorInspectContext", "workflowStockSelection", "workflowStage", "editorGameId", "workflowBaseKind", "editorProvenance"];
  const saved = Object.fromEntries(keys.map(key => [key, state[key]]));
  const language = [element("languageKorean").checked, element("languageOriginal").checked];
  try {
    state.editorSessionToken = null;
    state.editorBusy = true;
    state.editorOperation = "INSPECT";
    state.workflowStockSelection = null;
    state.workflowStage = "setup";
    element("languageKorean").checked = true;
    element("languageOriginal").checked = false;
    for (const [gameId, label] of [["srwf-f", "F"], ["srwf-final", "F완결편"]]) {
      state.editorInspectContext = { origin: "native", release: { gameId }, plan: { stock: {} } };
      syncModeUi();
      assert.equal(element("releaseRegion").hidden, false);
      assert.equal(element("releaseRegion").dataset.patchChoices, "true");
      assert.equal(element("release-heading").textContent, `2. ${label} 한글 패치 설정`);
      assert.equal(element("workflowPatchState").textContent, "원본 확인 중");
      assert.equal(element("languageKorean").disabled, false);
      assert.equal(element("languageOriginal").disabled, false);
      for (const id of ["workflowOpenEditor", "workflowSkipEditor", "workflowSaveButton"]) assert.equal(element(id).disabled, true, `${id} requires authenticated data`);
    }
    element("languageKorean").checked = false;
    element("languageOriginal").checked = true;
    syncModeUi();
    assert.equal(element("releaseRegion").dataset.patchChoices, "false");
    assert.equal(element("languageOriginal").checked, true);
    // Authentication completing must preserve the preference selected during
    // the read. Until that point no source was claimed to be verified.
    state.editorSessionToken = "authenticated-stock";
    state.editorGameId = "srwf-final";
    state.workflowBaseKind = "stock";
    state.editorProvenance = "stock";
    state.workflowStockSelection = {};
    state.editorBusy = false;
    state.editorOperation = null;
    state.editorInspectContext = null;
    syncModeUi();
    assert.equal(element("languageOriginal").checked, true);
    assert.equal(element("releaseRegion").dataset.patchChoices, "false");
    // A failed initial inspect loses the provisional settings and cannot enable
    // patching, editing, or saving a file that never passed identity checks.
    state.editorSessionToken = null;
    state.workflowStockSelection = null;
    syncModeUi();
    assert.equal(element("languageOriginal").disabled, true);
    assert.equal(element("workflowOpenEditor").disabled, true);
    assert.equal(element("workflowSaveButton").disabled, true);
  } finally {
    Object.assign(state, saved);
    [element("languageKorean").checked, element("languageOriginal").checked] = language;
    syncModeUi();
  }
});

test("stock inspection identifies the file neutrally and leaves 100% for the data-reading stage", () => {
  const { state, updateEditorProgress } = __testHooks;
  const saved = { operation: state.editorOperation, context: state.editorInspectContext };
  try {
    state.editorOperation = "INSPECT";
    state.editorInspectContext = { origin: "native" };
    updateEditorProgress({ phase: "target-hash", processed: 100, total: 100 });
    assert.equal(element("progressTitle").textContent, "게임 파일 확인 중");
    assert.match(element("progressDetail").textContent, /정품 원본/);
    assert.equal(element("progressPercent").textContent, "100%");
    updateEditorProgress({ phase: "editor-data", indeterminate: true });
    assert.equal(element("progressTitle").textContent, "편집 데이터 읽는 중");
    assert.equal(element("progressPercent").textContent, "진행 중");
    assert.equal(element("progressBar").hasAttribute("value"), false);
    updateEditorProgress({ phase: "scenario-data", indeterminate: true });
    assert.equal(element("progressTitle").textContent, "맵 데이터 확인 중");
    assert.equal(element("progressPercent").textContent, "진행 중");
  } finally {
    state.editorOperation = saved.operation;
    state.editorInspectContext = saved.context;
    element("progressPanel").hidden = true;
    element("progressPanel").setAttribute("aria-busy", "false");
    element("cancelButton").hidden = true;
  }
});

test("an editor folder card that fails is left looking failed, not checked and not still being checked", () => {
  const patcherCard = { state: element("sourceState").textContent, error: element("errorPanel").hidden };
  __testHooks.state.editorSource = { status: "working", chip: "파일 확인 중", chipClass: "zone-state is-working", name: "a.bin", meta: "1 B · 확인 중", typeLabel: "BIN", check: "…", checkClass: null, failure: null };
  __testHooks.failEditorSource("데이터 목록이 올바르지 않습니다", "검증 결과가 선택한 릴리스와 맞지 않아 에디터를 잠갔습니다.");
  assert.equal(element("editorSourceState").textContent, "사용할 수 없음");
  assert.match(element("editorSourceState").className, /is-error/);
  assert.equal(element("editorSourceCheck").textContent, "×");
  assert.match(element("editorSourceCheck").className, /is-error/);
  assert.equal(element("editorSourceError").hidden, false);
  assert.equal(element("editorSourceErrorTitle").textContent, "데이터 목록이 올바르지 않습니다");
  assert.equal(element("progressPanel").hidden, true);
  assert.equal(__testHooks.state.editorActive, false);
  // 한글 패치 쪽 카드는 건드리지 않는다.
  assert.deepEqual({ state: element("sourceState").textContent, error: element("errorPanel").hidden }, patcherCard);
  __testHooks.state.editorSource = { status: "idle", chip: null, chipClass: null, name: "", meta: "", typeLabel: null, check: "…", checkClass: null, failure: null };
  __testHooks.renderEditorSource();
});

test("browser and worker exception sentences never reach the screen in English", async () => {
  const appSource = await readFile(new URL("../assets/app.mjs", import.meta.url), "utf8");
  // 화면에 내는 오류 문장은 한국어 문장만 그대로 통과시킨다.
  assert.equal(__testHooks.koreanMessage({ message: "A requested file or directory could not be found." }, "대체 문구"), "대체 문구");
  assert.equal(__testHooks.koreanMessage({ message: "파일이 너무 많습니다." }, "대체 문구"), "파일이 너무 많습니다.");
  assert.equal(__testHooks.koreanMessage(undefined, "대체 문구"), "대체 문구");
  assert.equal(__testHooks.koreanMessage({ message: 42 }, "대체 문구"), "대체 문구");
  for (const name of ["NotFoundError", "NotReadableError", "NotAllowedError", "SecurityError", "SomethingElse"]) {
    const text = __testHooks.friendlyDirectoryError({ name, message: "An English browser sentence." });
    assert.match(text, /[가-힣]/);
    assert.doesNotMatch(text, /English|browser sentence/);
  }
  assert.match(__testHooks.friendlyDirectoryError({ name: "NotFoundError", message: "x" }), /찾을 수 없습니다/);
  assert.equal(__testHooks.friendlyDirectoryError(new Error("파일이 너무 많습니다. 사용할 BIN/CUE만 있는 폴더를 골라 주세요.")), "파일이 너무 많습니다. 사용할 BIN/CUE만 있는 폴더를 골라 주세요.");
  // 편집기 오류 표시 호출은 예외의 영어 message 를 직접 화면에 내지 않는다.
  assert.doesNotMatch(appSource, /showEditorError\([^;\n]*(?:error|event)\?\.message/);
});

test("an editor error shows its text with a close button so it never has to stay over the screen", () => {
  __testHooks.showEditorError("수정 데이터가 원래 공간보다 큽니다", "값을 줄여 다시 시도해 주세요.");
  const error = element("editorError");
  assert.equal(error.hidden, false);
  assert.equal(error.children.length, 2);
  assert.equal(error.children[0].textContent, "수정 데이터가 원래 공간보다 큽니다 · 값을 줄여 다시 시도해 주세요.");
  assert.equal(error.children[1].textContent, "닫기");
  assert.equal(error.children[1].getAttribute("aria-label"), "오류 안내 닫기");
  assert.equal(element("editorState").textContent, "수정 데이터가 원래 공간보다 큽니다");
});

// Existing result files are replaced atomically by the browser's writable stream.
test("an existing output is reused while source handles and directory collisions are protected", async () => {
  let creations = 0;
  const output = { kind: "file", name: "patched.bin", createWritable() {}, isSameEntry: async () => false };
  const directory = { async *entries() { yield [output.name, output]; }, async getFileHandle() { creations++; return output; } };
  assert.equal(await __testHooks.createUnusedFileHandle(directory, "patched.bin", [], true), output);
  assert.equal(creations, 0);
  const folder = { kind: "directory", name: "patched.bin" };
  await assert.rejects(() => __testHooks.createUnusedFileHandle({ async *entries() { yield [folder.name, folder]; } }, "patched.bin", [], true), { code: "OUTPUT_NAME_EXISTS" });
});

test("replacement checks the returned file entry even if the listing omits it", async () => {
  const source = { kind: "file", name: "patched.bin", createWritable() {} };
  const alias = { ...source, isSameEntry: async (other) => other === source };
  const directory = {
    async *entries() {},
    async getFileHandle() { return alias; },
  };
  await assert.rejects(
    () => __testHooks.createUnusedFileHandle(directory, "patched.bin", [], true, [source]),
    { code: "OUTPUT_SOURCE_CONFLICT" },
  );
});

test("non-replacing output refuses a companion omitted from the directory listing", async () => {
  const existing = { name: "instructions.txt", async getFile() { return { size: 42 }; } };
  let creates = 0;
  const directory = {
    async *entries() {},
    async getFileHandle(name, { create }) {
      if (create) creates++;
      if (name === existing.name) return existing;
      if (create) return { name, createWritable() {} };
      throw Object.assign(new Error("missing"), { name: "NotFoundError" });
    },
  };

  await assert.rejects(
    () => __testHooks.createUnusedFileHandle(directory, "patched.bin", ["instructions.txt"]),
    error => error.code === "OUTPUT_NAME_EXISTS" && error.existingOutputs[0].size === 42,
  );
  await assert.rejects(
    () => __testHooks.createUnusedFileHandle(directory, "instructions.txt"),
    { code: "OUTPUT_NAME_EXISTS" },
  );
  assert.equal(creates, 0);
  const newHandle = await __testHooks.createUnusedFileHandle(directory, "new.txt");
  assert.equal(newHandle.name, "new.txt");
  assert.equal(creates, 1);
});

test("an owned output retry rejects a handle that identifies the current source", async () => {
  const { state, getOrCreateOwnedOutputHandle } = __testHooks;
  const previousSources = state.sourceHandles;
  const source = { kind: "file", name: "patched.bin" };
  let writes = 0;
  const alias = {
    ...source,
    isSameEntry: async (other) => other === source,
    createWritable() { writes++; },
  };

  state.sourceHandles = [source];
  try {
    await assert.rejects(
      () => getOrCreateOwnedOutputHandle(null, alias.name, [], alias),
      { code: "OUTPUT_SOURCE_CONFLICT" },
    );
    assert.equal(writes, 0);
  } finally {
    state.sourceHandles = previousSources;
  }
});

test("choosing the source again permits replacing the previous BIN and CUE", async () => {
  const harness = installFolderPatcherHarness();
  try {
    const { __testHooks: hooks } = await import(`../assets/app.mjs?replace-output=${Date.now()}`);
    await settle();
    await prepareFolderSource(hooks, harness, "first");
    const original = harness.sourceHandle;
    await assert.rejects(() => hooks.createUnusedFileHandle({ async *entries() { yield [original.name, original]; } }, original.name, [], true), { code: "OUTPUT_SOURCE_CONFLICT" });
    await hooks.applyPatch(); harness.reply({ type: "complete", result: {} }); await settle();
    await prepareFolderSource(hooks, harness, "second");
    await hooks.applyPatch();
    assert.ok(harness.lastJob().outputHandle);
    assert.equal(element("errorPanel").hidden, true);
    harness.reply({ type: "complete", result: {} }); await settle();
    assert.equal(element("patchButton").classList.contains("is-complete"), true);
  } finally { harness.restore(); }
});


test("Nightly F panel presents one connection action and keeps its file and folder inputs hidden", async () => {
  const {readFile}=await import("node:fs/promises");
  const html=await readFile(new URL("../index.html",import.meta.url),"utf8");
  const panel=html.match(/<section[^>]*id="nightlyFChoice"[^>]*>([\s\S]*?)<\/section>/)?.[1];
  assert.ok(panel);
  assert.equal((panel.match(/<button[^>]*id="nightlyFChoiceOpen"/g)??[]).length,1);
  assert.match(panel,/<button[^>]*id="nightlyFChoiceOpen"[^>]*>F 본편 고르기<\/button>/);
  assert.match(panel,/<p id="nightlyFChoiceHelp">[^<]*Track 1[^<]*기존 F 연동 BIN은 F 본편 원본 대신 쓸 수 없습니다/);
  // Only the phase is announced; the percent is beside the live region.
  assert.match(panel,/<span id="nightlyFChoiceStatus" role="status">[^<]*<\/span><span id="nightlyFChoicePercent" aria-hidden="true"><\/span>/);
  assert.doesNotMatch(panel,/nightlyFChoiceClear/);
  for (const id of ["nightlyFChoiceFolder","nightlyFChoiceFile","nightlyFChoiceStock"]) {
    assert.match(panel,new RegExp(`<input[^>]*id="${id}"[^>]*hidden>`));
  }
  const active=panel.match(/<button(?![^>]*\bhidden\b)[^>]*>/g)??[];
  assert.equal(active.length,1);
});

test("the patch page reads and tabs in the order it shows: 1 open, 2 settings, 3 edit", async () => {
  const html = await readFile(new URL("../index.html", import.meta.url), "utf8");
  const at = (id) => html.indexOf(`id="${id}"`);
  assert.ok(at("editorSourceRegion") > 0);
  assert.ok(at("editorSourceRegion") < at("releaseRegion"), "1. 게임 폴더 열기 comes first in the DOM");
  assert.ok(at("releaseRegion") < at("editorEntryRegion"));
  // The visible language choice and its accessible name agree (WCAG 2.5.3).
  assert.match(html, /id="languageOriginal" value="original"><span>원본 언어 유지<\/span>/);
  assert.doesNotMatch(html, /aria-label="원본 언어 유지"/);
});

test("the Nightly notice states the F requirement up front and folds the in-game controls", async () => {
  const html = await readFile(new URL("../index.html", import.meta.url), "utf8");
  const notice = html.match(/<section class="nightly-notice" id="nightlyNotice"[\s\S]*?<\/section>/)?.[0];
  assert.ok(notice);
  const [visible, folded] = notice.split('<details class="nightly-controls">');
  assert.match(visible, /기본 결과는 완결편 단독입니다\. F 연동은 3단계 롬 에디터의 기타 탭에서 합니다\./);
  assert.match(visible, /F 본편 정품\(Rev B 21M\) Track 1 또는 전체 트랙 합본 BIN이 필요합니다\. 기존 F 연동 BIN은 F 본편 원본 대신 쓸 수 없습니다\./);
  assert.match(folded, /<summary>게임 안 조작·지급 안내<\/summary>/);
  assert.match(folded, /Y\+L로 맵 HP\/EN 설정/);
  assert.match(folded, /「표시방법」 창.*방향키로 2×2.*3×3.*외곽선 1px.*OFF.*바로 적용됩니다.*B로 닫아도 선택이 유지됩니다/);
  assert.match(folded, /전투 예고에서 R을 길게.*전투 배속.*1~4배.*음성 ON.*1배속.*OFF는 음성 재생과 대기 없이 대사와 연출/);
  assert.doesNotMatch(folded, /A를 누를 때마다 2×2|음성 유지를 끄면|4배속·연속/);
  assert.match(folded, /맵 시작 이벤트 중에는 원래 기체색/);
  assert.doesNotMatch(visible, /Y\+START/);
});

test("the header theme toggle's focus ring follows the header (backdrop) theme", async () => {
  const css = await readFile(new URL("../assets/saturn-theme.css", import.meta.url), "utf8");
  assert.match(css, /html\[data-srwf-backdrop="graphite"\] \.site-header \.saturn-theme-toggle:focus-visible \{ outline-color: #e8cf7d; \}/);
  assert.match(css, /html\[data-srwf-backdrop="beige"\] \.site-header \.saturn-theme-toggle:focus-visible \{ outline-color: #2D5B99; \}/);
  const runtime = await readFile(new URL("../assets/editor-runtime.css", import.meta.url), "utf8");
  // Beats the 10 px phone rule (#miscEditorPanel .collection-unlock-panel p).
  assert.match(runtime, /#miscEditorPanel #nightlyFChoice \.nightly-f-choice-state \{ font-size:13px;/);
  assert.match(runtime, /#miscEditorPanel #nightlyFChoice #nightlyFChoiceHelp \{ font-size:12px;/);
});
