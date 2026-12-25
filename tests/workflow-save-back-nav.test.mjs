import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { installFakeDom, loadHtml } from "./helpers/fake-dom.mjs";

const document = installFakeDom();
const html = await readFile(new URL("../index.html", import.meta.url), "utf8");
loadHtml(document, html);
const initialConsoleError = console.error;
console.error = () => {};
const { __testHooks: hooks } = await import("../assets/app.mjs");
await new Promise((resolve) => setTimeout(resolve, 0));
console.error = initialConsoleError;

const { state } = hooks;
const byId = (id) => document.getElementById(id);

function installLoadedSession() {
  state.editorSessionToken = "save-back-nav-token";
  state.editorGameId = "srwf-f";
  state.editorBaseReleaseId = "srwf-f-20260928-v0-5-a";
  state.editorProvenance = "accepted";
  state.workflowBaseKind = "accepted";
  state.workflowDirectOutput = false;
  state.workflowStockSelection = null;
  state.editorDownloadUrls = [];
  state.workflowOutput = null;
  state.editorBusy = false;
  state.busy = false;
  byId("editorWorkspace").hidden = false;
}

test("setupToggle appears only in editor stage with existing label, while save stage keeps workflowBackSetup across download/error/cancel states", () => {
  installLoadedSession();

  // Setup (main) stage: top toggle hidden as before.
  state.workflowStage = "setup";
  hooks.syncModeUi();
  assert.equal(byId("setupToggle").hidden, true);
  assert.equal(byId("modeSummary").hidden, true);

  // Editor stage: top toggle shown with unchanged label.
  state.workflowStage = "editor";
  hooks.syncModeUi();
  assert.equal(byId("setupToggle").hidden, false);
  assert.equal(byId("setupToggleText").textContent, "메인페이지로");
  assert.equal(byId("setupToggleShort").textContent, "메인페이지로");
  assert.equal(byId("modeSummary").hidden, false);

  // Save stage (idle): top toggle hidden; bottom workflowBackSetup available.
  state.workflowStage = "save";
  hooks.syncModeUi();
  assert.equal(byId("setupToggle").hidden, true);
  assert.equal(byId("modeSummary").hidden, false);
  assert.equal(byId("workflowSaveRegion").hidden, false);
  assert.equal(byId("workflowBackSetup").hidden, false);
  assert.equal(byId("workflowBackSetup").disabled, false);

  // Save stage (download URLs ready): top toggle stays hidden; workflowBackSetup returns to setup.
  state.editorDownloadUrls = ["blob:bin", "blob:cue"];
  hooks.syncModeUi();
  assert.equal(byId("setupToggle").hidden, true);
  assert.equal(byId("workflowSaveButton").hidden, true);
  assert.equal(byId("workflowBackSetup").hidden, false);
  assert.equal(byId("workflowBackSetup").disabled, false);
  byId("workflowBackSetup").click();
  assert.equal(state.workflowStage, "setup");

  // Save stage (error state): top toggle hidden; workflowBackSetup still returns to setup.
  state.editorDownloadUrls = [];
  state.workflowStage = "save";
  byId("editorError").hidden = false;
  byId("editorError").textContent = "테스트 오류";
  hooks.syncModeUi();
  assert.equal(byId("setupToggle").hidden, true);
  assert.equal(byId("editorError").hidden, false);
  assert.equal(byId("workflowBackSetup").hidden, false);
  assert.equal(byId("workflowBackSetup").disabled, false);
  byId("workflowBackSetup").click();
  assert.equal(state.workflowStage, "setup");

  // Save stage (cancelled after busy): disabled while busy, enabled and working once cancelled.
  state.workflowStage = "save";
  state.editorBusy = true;
  hooks.syncModeUi();
  assert.equal(byId("setupToggle").hidden, true);
  assert.equal(byId("workflowBackSetup").disabled, true);
  state.editorBusy = false;
  hooks.syncModeUi();
  assert.equal(byId("setupToggle").hidden, true);
  assert.equal(byId("workflowBackSetup").hidden, false);
  assert.equal(byId("workflowBackSetup").disabled, false);
  byId("workflowBackSetup").click();
  assert.equal(state.workflowStage, "setup");
});

test("the v0.3 upgrade reuses the existing skip/save action without adding a button", () => {
  assert.doesNotMatch(html, /id="editorUpgradeRom"/);
  assert.ok(byId('workflowSkipEditor'));
  assert.equal(byId('editorUpgradeRomFile').hidden,true);
  installLoadedSession();
  hooks.syncModeUi();
  assert.equal(byId('workflowSkipEditor').textContent,"편집 없이 저장");
});

// The save and setup steps scroll with the page; the editor has a fixed height and no page scroll of its own.
test("the save step opens at its heading at once, and the setup step opens at its top after the save step", () => {
  installLoadedSession();
  const card = byId("workflowSaveRegion");
  const cardScrolls = [];
  const pageScrolls = [];
  const originalScrollTo = globalThis.scrollTo;
  card.scrollIntoView = (options) => { cardScrolls.push(options); };
  globalThis.scrollTo = (...args) => { pageScrolls.push(args); };
  try {
    state.workflowStage = "editor";
    hooks.syncModeUi();
    hooks.navigateWorkflow("save");
    assert.equal(state.workflowStage, "save");
    assert.equal(cardScrolls.length, 1);
    assert.equal(cardScrolls[0].block, "start");
    // An animated scroll would still be running when a build that starts on entry shows its progress.
    assert.equal(cardScrolls[0].behavior, "instant");
    assert.equal(pageScrolls.length, 0);

    byId("workflowBackSetup").click();
    assert.equal(state.workflowStage, "setup");
    assert.deepEqual(pageScrolls, [[{ top: 0, behavior: "instant" }]], "the save step's scroll offset is not carried over");
    assert.equal(cardScrolls.length, 1);

    pageScrolls.length = 0;
    hooks.navigateWorkflow("editor");
    assert.equal(state.workflowStage, "editor");
    byId("setupToggle").click();
    assert.equal(state.workflowStage, "setup");
    assert.equal(pageScrolls.length, 0, "nothing to undo after the editor");
  } finally {
    delete card.scrollIntoView;
    globalThis.scrollTo = originalScrollTo;
  }
});

// Which block of the save card's feedback is brought into view after a batch of changes. A record is what a mutation
// observer reports: a node added to the host, or a "hidden" attribute that changed, with the value it had before.
test("only a feedback block that was hidden before a batch of changes and is shown after it counts as newly shown", () => {
  const reveal = hooks.feedbackToReveal;
  const host = {};
  const block = (hidden, parentNode = host) => ({ nodeType: 1, hidden, parentNode });
  const unhid = (target) => ({ type: "attributes", target, oldValue: "" });
  const hid = (target) => ({ type: "attributes", target, oldValue: null });
  const added = (...addedNodes) => ({ type: "childList", addedNodes });

  const progress = block(false);
  assert.equal(reveal([unhid(progress)], host), progress, "shown for the first time");
  assert.equal(reveal([hid(progress), unhid(progress)], host), null, "hidden and shown again in one go: it was on show already");
  assert.equal(reveal([unhid(progress), hid(progress), unhid(progress)], host), progress, "it was hidden when the changes began");

  const gone = block(true);
  assert.equal(reveal([unhid(gone), hid(gone)], host), null, "shown and hidden again in one go");
  assert.equal(reveal([hid(gone)], host), null);

  const finished = block(true);
  const downloads = block(false);
  assert.equal(reveal([hid(finished), unhid(downloads)], host), downloads, "the block that takes the place of another");

  const notice = block(false);
  assert.equal(reveal([added(notice)], host), notice, "a block put into the host");
  assert.equal(reveal([added({ nodeType: 3, parentNode: host })], host), null, "text is not a block");
  const inside = block(false, progress);
  assert.equal(reveal([unhid(inside)], host), null, "a part of a block is not a block");
  assert.equal(reveal([added(inside)], host), null);
  assert.equal(reveal([], host), null);
});
