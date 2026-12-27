import {WITH_F_CREDITS_SIZE,F_CREDITS_FOURTH_HASH} from "../assets/nightly-ending-layout.mjs";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { discSetForExpectedSize } from "../assets/disc-source.mjs";
import { installFakeDom, loadHtml } from "./helpers/fake-dom.mjs";

// Shared folder → language → optional editor → output flow. Worker replies are supplied by the test;
// heights and clipping are measured separately in a real browser.
const document = installFakeDom();
// Workflow tests acknowledge the shared notice; dialog behavior has its own tests.
globalThis.localStorage = { getItem: key => key === "srwf-editor-notice-v1" ? "acknowledged" : null };
const html = await readFile(new URL("../index.html", import.meta.url), "utf8");
loadHtml(document, html);
const initialConsoleError = console.error;
console.error = () => {};
const { __testHooks: hooks } = await import("../assets/app.mjs");
await new Promise((resolve) => setTimeout(resolve, 0));
console.error = initialConsoleError;
const { state } = hooks;
const byId = (id) => document.getElementById(id);
const settle = (milliseconds = 5) => new Promise((resolve) => setTimeout(resolve, milliseconds));
// The page loads the module for a move on demand, which takes longer on a busy machine.
const savePage = async () => { for (let i = 0; i < 1000 && state.workflowStage !== "save"; i++) await settle(); };

// ---- a Final release the page can build from, and fake files ----------------------------------------------------------

// The first sector of a disc: the Saturn header the page checks before it hands a BIN to the editor (both games' product codes,
// so the same fake file passes for either).
const HEADER = new Uint8Array(112);
HEADER.set(new TextEncoder().encode("SEGA SEGASATURN "), 16);
HEADER.set(new TextEncoder().encode("T-20612G T-20610G"), 48);

class SizedBlob extends Blob {
  #size;
  #name;
  constructor(size, name) {
    super([]);
    this.#size = size;
    this.#name = name;
  }
  get size() { return this.#size; }
  get name() { return this.#name; }
  slice(start = 0, end = HEADER.length) { return new Blob([HEADER.slice(start, end)]); }
}

const FINAL_STOCK = 520408224;
const FINAL_TARGET = 521680656;
const TARGET_HASHES = {
  a: "fd8df11fc7a933cea000d40695325fb290900c72b64f8b316e18b06afee8d73e",
  c: "0fb10cbf4332f94c865c0e8d0a0c7234f8f6083bdbbb5a06198cebff871d195d",
};
const ROWS = ["a", "b", "c"].map((font) => ({
  gameId: "srwf-final", id: `srwf-final-20261005-v0-3-${font}`, state: "ACCEPTED", label: "2026.10.05 · v0.3",
  manifest: `releases/x-${font}.json`, manifestSha256: "a".repeat(64),
}));
const releaseFor = (font) => ({
  id: `srwf-final-20261005-v0-3-${font}`,
  gameId: "srwf-final",
  source: { size: FINAL_STOCK, sha256: "f".repeat(64), profileId: "saturn-jp-stock-track01-mode1-2352-ff7192ab" },
  target: {
    size: FINAL_TARGET, sha256: TARGET_HASHES[font] ?? "e".repeat(64),
    filename: `SRWFIN-KOR-20261005-v0.3-${font}.bin`, cueFilename: `SRWFIN-KOR-20261005-v0.3-${font}.cue`,
  },
  patch: { url: `patches/x-${font}.srwfp`, sha256: "9".repeat(64) },
  descriptor: { sourceSize: FINAL_STOCK, targetSize: FINAL_TARGET },
});

function file(name, size, kind = "file") {
  return { kind, name, async getFile() { return new SizedBlob(size, name); } };
}
function directory(...handles) {
  return {
    kind: "directory",
    name: "folder",
    async *entries() { for (const handle of handles) yield [handle.name, handle]; },
    async *values() { for (const handle of handles) yield handle; },
  };
}
// the kinds of folder the card is given
const stockFolder = () => directory(file("stock.bin", FINAL_STOCK));
const patchedFolder = (name = "SRWFIN-KOR-20261005-v0.3-a.bin") => directory(file(name, FINAL_TARGET));
const emptyFolder = () => directory(file("readme.txt", 10));

const workers = [];
class FakeWorker {
  constructor(url, options) {
    this.options = options;
    this.messages = [];
    this.listeners = new Map();
    this.terminated = false;
    workers.push(this);
  }
  addEventListener(type, listener) { this.listeners.set(type, [...(this.listeners.get(type) ?? []), listener]); }
  removeEventListener(type, listener) { this.listeners.set(type, (this.listeners.get(type) ?? []).filter(item => item !== listener)); }
  postMessage(message) { this.messages.push(message); }
  terminate() { this.terminated = true; }
  emit(data) { for (const listener of this.listeners.get("message") ?? []) listener({ data }); }
  last(type) { return this.messages.filter((message) => message.type === type).at(-1); }
}
const workerNamed = (name) => workers.filter((worker) => worker.options?.name === name).at(-1);
// The patch may be fetched as soon as an original and a release are known. No disc is patched by that.
const patchingMessages = () => workers.filter((worker) => worker.options?.name === "srwf-local-editor-build")
  .flatMap((worker) => worker.messages).filter((message) => message.type !== "LOAD_PATCH_AHEAD");

const picks = [];
globalThis.Worker = FakeWorker;
globalThis.window.showDirectoryPicker = async (options) => {
  picks.push(options);
  const next = picks.next.shift();
  if (!next) throw Object.assign(new Error("cancelled"), { name: "AbortError" });
  return next;
};
picks.next = [];
const prompts = [];
let answer = true;
globalThis.confirm = (message) => { prompts.push(message); return answer; };

// ---- a synthetic editor view (the shape the editor worker returns) ----------------------------------------------------

function row(recordIndex, name, extra = {}) {
  return {
    recordIndex, name, nameStatus: "decoded", recordKind: "regular", kindReason: null, editable: true, readOnlyReason: null,
    defaultVisible: true, hp: 1000, en: 100, armor: 500, speed: 50, limit: 100, move: 5, ground: 4, sea: 2, air: 0, space: 4,
    ability1: 0, abilityValue1: 0, ability2: 0, abilityValue2: 0, ability3: 0, abilityValue3: 0, ability4: 0, abilityValue4: 0,
    weaponList: null, ...extra,
  };
}
function viewFor({ provenanceMode = "accepted", base = "srwf-final-20261005-v0-3-c", targetHash = TARGET_HASHES.c, baseHash = targetHash, gameId = "srwf-final", match = true } = {}) {
  const units = Array.from({ length: 40 }, (_, index) => row(index + 1, `기체${index + 1}`));
  const pilots = Array.from({ length: 5 }, (_, index) => ({
    recordIndex: index + 1, name: `파일럿${index + 1}`, nameStatus: "decoded", recordKind: "regular", editable: true, readOnlyReason: null,
    defaultVisible: true, statsValid: true, exp: 0, atk: 1, shot: 1, hit: 1, agi: 1, tech: 1, cnt: 1, mp: 1,
    attackGrowth: 1, shotGrowth: 1, hitGrowth: 1, techGrowth: 1, agiGrowth: 1, cntGrowth: 1, mindGrowth: 1, syncGrowth: 1,
    ground: 4, sea: 3, air: 4, space: 4, spiritCommands: [], specialAbilities: [], extraSpirits: [], noSpiritInDisc: false,
  }));
  const weapons = Array.from({ length: 5 }, (_, index) => ({
    recordIndex: index + 1, name: `무기${index + 1}`, nameStatus: "decoded", recordKind: "regular", editable: true, readOnlyReason: null,
    defaultVisible: true, attack: 1, hit: 1, critical: 1, minRange: 1, maxRange: 1, terrain: 0, energy: 1,
    owners: [], ownerUnits: [], ownerCount: 0, ownerNames: [], ownership: "unowned", unverifiedOwnerUnits: [],
  }));
  return {
    sessionToken: `${targetHash}:1:2:3`, gameId, targetHash, acceptedReleaseMatch: match, baseTargetSha256: baseHash, baseReleaseId: base,
    provenanceMode, unitCount: units.length, pilotCount: pilots.length, weaponCount: weapons.length, units, pilots, weapons,
    pilotAliases: [], unitAbilityNames: [], pilotAbilityNames: [],
  };
}

function reset() {
  hooks.clearEditorState();
  hooks.resetFileWorkflow({ editor: "all" });
  state.mode = "editor";
  state.workflowStage = "setup";
  byId("languageKorean").checked = true;
  byId("languageOriginal").checked = false;
  state.games = new Map([["srwf-final", { id: "srwf-final", defaultReleaseId: "srwf-final-20261005-v0-3-c" }]]);
  state.selectedGameId = "srwf-final";
  state.visibleReleaseRows = ROWS;
  state.releaseRows = ROWS;
  state.release = releaseFor("c");
  state.editorReleaseCache = new Map();
  state.availability = "ready";
  state.fileSystemSupported = true;
  state.busy = false;
  state.cueSaving = false;
  picks.length = 0;
  picks.next = [];
  prompts.length = 0;
  answer = true;
  workers.length = 0;
  state.worker = null;
  state.editorWorker = null;
  state.editorBuildWorker = null;
  hooks.renderEditorSource();
}

// Opens a session the way the page does: the one folder card, the workers' replies.
async function openSession(kind, view, name = "SRWFIN-KOR-20261005-v0.3-a.bin") {
  if (kind === "patched") {
    picks.next.push(patchedFolder(name));
    await hooks.chooseSource();
    await settle();
    const worker = workerNamed("srwf-local-data-editor");
    worker.emit({ type: "INSPECT_COMPLETE", jobId: worker.last("INSPECT").jobId, view });
    return worker;
  }
  picks.next.push(stockFolder());
  await hooks.chooseSource();
  await settle();
  const editor = workerNamed("srwf-local-data-editor");
  editor.emit({ type: "INSPECT_COMPLETE", jobId: editor.last("INSPECT").jobId, view });
  return editor;
}

const cardText = () => ({
  chip: byId("editorSourceState").textContent,
  meta: byId("editorSourceMeta").textContent,
  error: byId("editorSourceError").hidden ? null : `${byId("editorSourceErrorTitle").textContent} | ${byId("editorSourceErrorMessage").textContent}`,
});



const STOCK_HASH = "ff7192abc112d5c969a0e236f5061fc6853234eedc350525c46c0548c57dfbdb";
const nativeView = () => ({...viewFor({provenanceMode:"stock",targetHash:STOCK_HASH,baseHash:STOCK_HASH,base:"saturn-jp-stock-track01-mode1-2352-ff7192ab",match:false}),baseImageKind:"stock"});
const chooseOriginal = () => { byId("languageKorean").checked=false; byId("languageOriginal").checked=true; };

test("one public workflow opens a folder before choosing language, editing or saving", () => {
 reset(); hooks.syncModeUi();
 assert.match(html, /class="mode-switch" hidden/);
 assert.equal(state.mode,"editor");
 assert.equal(byId("saveEditorOpen").hidden,true);
 assert.equal(byId("saveEditorOpen").disabled,true);
 assert.equal(byId("editorSourceRegion").hidden,false);
 assert.equal(byId("editorEntryRegion").dataset.sessionReady,"false");
 assert.equal(byId("editorEntryState").textContent,"파일 대기");
 assert.equal(byId("workflowOpenEditor").disabled,true);
 assert.equal(byId("workflowSkipEditor").disabled,true);
 assert.equal(byId("workflowSaveRegion").hidden,true);
});

test("a patch as large as those of F v0.5 is not fetched before a button asks for it",async()=>{
 reset(); await openSession("stock",nativeView()); hooks.syncModeUi();
 assert.ok(state.editorBuildAhead,"a small one is");
 state.editorBuildAheadTried=null; state.release={...state.release,descriptor:{...state.release.descriptor,patchSize:69592331}}; hooks.updateControls();
 assert.equal(state.editorBuildAhead,null); assert.equal(workerNamed("srwf-local-editor-build").terminated,true);
});

test("stock inspection does not patch or open the editing screen automatically",async()=>{
 reset(); await openSession("stock",nativeView()); hooks.syncModeUi();
 assert.equal(byId("editorEntryRegion").dataset.sessionReady,"true");
 assert.equal(byId("saveEditorOpen").hidden,false);
 assert.equal(byId("saveEditorOpen").disabled,false);
 assert.equal(byId("saveEditorOpen").textContent,"F완결편 세이브 데이터 열기");
 assert.equal(byId("workflowOpenEditor").textContent,"F완결편 롬 에디터 열기");
 const editor=workerNamed("srwf-local-data-editor");
 assert.equal(editor.last("INSPECT").descriptor.imageKind,"local");
 assert.equal(editor.last("INSPECT").imageBlob.size,FINAL_STOCK);
 assert.deepEqual(patchingMessages(),[]);
 // Korean is the choice shown, so its patch is already on its way; the original itself is not handed over.
 assert.deepEqual(workerNamed("srwf-local-editor-build").messages.map(message=>[message.type,"sourceFile" in message]),[["LOAD_PATCH_AHEAD",false]]);
 assert.equal(state.workflowBaseKind,"stock");
 assert.equal(state.workflowStage,"setup");
 assert.equal(byId("editorRegion").hidden,true);
 assert.equal(byId("releaseRegion").hidden,false);
 assert.match(byId("editorSourceState").textContent,/정품 원본/);
 chooseOriginal(); await hooks.prepareWorkflow("editor");
 assert.equal(state.workflowStage,"editor");
 assert.equal(byId("editorRegion").hidden,false);
 assert.deepEqual(patchingMessages(),[]);
 assert.equal(workerNamed("srwf-local-editor-build").terminated,true);
});

test("a raw Final original cannot take the place of a selected Nightly BIN", async () => {
 const {NIGHTLY}=await import("../assets/nightly-build.mjs");
 const {SOLO}=await import("../assets/nightly-solo-build.mjs");
 for (const variant of [NIGHTLY, SOLO]) {
  reset();
  try {
   const editor=await openSession("patched",viewFor());
   const token=state.editorSessionToken, units=state.editorUnits;
   picks.next.push(directory(file("stock.bin",FINAL_STOCK),file("nightly.bin",variant.target.size)));
   await hooks.chooseSource();
   const inspect=editor.last("INSPECT");
   assert.equal(inspect.imageBlob.name,"nightly.bin");
   assert.equal(inspect.descriptor.targetSha256,variant.target.sha256);
   editor.emit({type:"ERROR",jobId:inspect.jobId,error:{code:"EDITOR_CUSTOM_PROVENANCE"}});
   assert.equal(editor.last("INSPECT"),inspect);
   assert.equal(state.editorSessionToken,token);
   assert.equal(state.editorUnits,units);
   assert.equal(state.editorBusy,false);
   assert.ok(cardText().error);
  } finally { reset(); }
 }
});

const eachNumberRow=(view,use)=>{for(const [kind,rows,field] of [["unit",view.units,"hp"],["pilot",view.pilots,"atk"],["weapon",view.weapons,"attack"]])
 for(const row of rows){row.identity=`${kind}:1:${createHash("sha256").update(`${kind}${row.recordIndex}`).digest("hex")}`;use?.(row,field);}};
// An older image opened for its numbers: standalone with the Fourth units, or
// the F-linked build named.
async function openOldNightly(linkedBase=null){
 const {SOLO}=await import("../assets/nightly-solo-build.mjs"),{NIGHTLY}=await import("../assets/nightly-build.mjs"),{PREVIOUS_SOLO_SRW4_TARGETS}=await import("../assets/nightly-srw4-profile.mjs");
 const view=viewFor({provenanceMode:"nightly-linked",base:SOLO.id,targetHash:"1".repeat(64),baseHash:linkedBase??Object.keys(PREVIOUS_SOLO_SRW4_TARGETS)[0],match:false});
 eachNumberRow(view,(row,field)=>Object.assign(row,{nightlyEditableFields:[field],nightlyStock:{[field]:row[field]}}));
 if(!linkedBase)view.srw4Installed={aliceEnabled:true};
 view.units[0].hp=1200;
 reset();
 picks.next.push(directory(file("old.bin",(linkedBase?NIGHTLY:SOLO).target.size)));
 await hooks.chooseSource();await settle();
 const editor=workerNamed("srwf-local-data-editor");
 editor.emit({type:"INSPECT_COMPLETE",jobId:editor.last("INSPECT").jobId,view});
 hooks.syncModeUi();picks.length=0;
 const answerWith=(type,extra)=>{editor.emit({type,jobId:editor.last("UPGRADE_DISC").jobId,...extra});return settle();};
 return {SOLO,view,editor,answerWith,move:async()=>{byId("workflowSkipEditor").click();await settle();return editor.messages.filter(m=>m.type==="UPGRADE_DISC").length;}};
}
test("an older v0.4 image moves to the newest build without any other disc",async()=>{
 try{
  const {SOLO,view,editor,answerWith,move}=await openOldNightly();
  assert.equal(byId("workflowSkipEditor").textContent,"편집 유지하고 최신 v0.4로 옮기기");
  assert.match(byId("workflowSkipEditorDesc").textContent,/^고른 BIN만으로 최신 단독판\(제4차 기체 포함\)/);
  assert.equal(byId("editorUpgradeFolderAction").hidden,true);
  assert.equal(await move(),1);
  assert.equal(editor.last("UPGRADE_DISC").sessionToken,view.sessionToken);
  assert.deepEqual([state.editorBusy,byId("workflowSkipEditor").disabled,picks.length],[true,true,0]);
  editor.emit({type:"PROGRESS",jobId:editor.last("UPGRADE_DISC").jobId,phase:"upgrade-apply",processed:1,total:2});
  assert.equal(byId("progressTitle").textContent,"최신 v0.4로 바꾸고 있습니다");
  const newest=new SizedBlob(SOLO.target.size,"newest.bin");
  await answerWith("UPGRADE_DISC_COMPLETE",{outputBlob:newest});
  // The result opens like any other image, and the numbers follow it.
  const inspect=editor.last("INSPECT"),next=viewFor({provenanceMode:"nightly-linked",base:SOLO.id,targetHash:"2".repeat(64),baseHash:SOLO.target.sha256,match:false});
  assert.deepEqual([inspect.imageBlob,inspect.descriptor.imageKind,inspect.descriptor.targetSha256],[newest,"local",SOLO.target.sha256]);
  // The Fourth image is the same size as the plain disc but has another SHA and ZIP CRC.
  assert.equal(Object.hasOwn(inspect.descriptor,"builtTargetSha256"),false);
  eachNumberRow(next);
  editor.emit({type:"INSPECT_COMPLETE",jobId:inspect.jobId,view:{...next,nightlyFull:true,srw4Installed:{aliceEnabled:false}}});
  await savePage();
  assert.deepEqual([state.editorUnits[0].hp,state.editorChangeCount,state.workflowStage],[1200,1,"save"]);
  assert.deepEqual([picks.length,byId("editorUpgradeRomStatus").textContent],[0,""]);
 }finally{reset();}
});
test("an older v0.4 image offers no units or copies to add, and speaks of F only where the disc has it",async()=>{
 const {PREVIOUS_LINKED_SRW4_TARGETS}=await import("../assets/nightly-srw4-profile.mjs");
 const offered=()=>{hooks.renderUnitConstructionChoice();hooks.selectEditorTab("weapon");hooks.selectEditorRecord("weapon",state.editorWeapons[1].recordIndex);return ["weaponCloneButton","unitConstructionChoice"].map(id=>!byId(id).hidden);};
 try{
  for(const linked of [null,Object.keys(PREVIOUS_LINKED_SRW4_TARGETS)[0]]){
   await openOldNightly(linked);
   assert.deepEqual(offered(),[false,false]);
   assert.equal(byId("workflowOpenEditorDesc").textContent.includes("F 편"),linked!==null);
  }
  state.editorNightlyFull=true;assert.deepEqual(offered(),[true,true]);
 }finally{reset();}
});
test("a moved standalone disc that holds the S without ALICE stays that way until one click registers her",async()=>{
 try{
  const {SOLO,view:old,editor,answerWith,move}=await openOldNightly(),shown=()=>[byId("aliceOffer").hidden,byId("workflowSaveAlice").hidden].map(hidden=>!hidden);
  const alice=()=>[state.editorAliceRows[0].enabled,state.editorAliceRows[0].crewEnabled,state.editorChangeCount];
  old.units[0].hp=old.units[0].nightlyStock.hp;
  await move();
  await answerWith("UPGRADE_DISC_COMPLETE",{outputBlob:new SizedBlob(SOLO.target.size,"newest.bin")});
  const next=viewFor({provenanceMode:"nightly-linked",base:SOLO.id,targetHash:"2".repeat(64),baseHash:SOLO.target.sha256,match:false});
  eachNumberRow(next);next.units[29].construction={preset:"s-gundam"};
  editor.emit({type:"INSPECT_COMPLETE",jobId:editor.last("INSPECT").jobId,view:{...next,nightlyFull:true,srw4Installed:{aliceEnabled:false},alice:{available:true,enabled:false,version:1}}});
  await savePage();
  // The disc is a current one now: no second move is offered, and everything can be edited.
  assert.deepEqual([state.editorNightlyFull,byId("nightlyLimits").hidden,state.workflowStage],[true,false,"save"]);
  assert.deepEqual([alice(),shown()],[[0,0,0],[true,true]]);
  const locked=()=>['setupToggle','alicePilotToggle','aliceOfferButton'].map(id=>byId(id).disabled);
  state.editorBusy=true;hooks.updateControls();
  assert.deepEqual(locked(),[true,true,true]);
  state.editorBusy=false;hooks.updateControls();
  assert.deepEqual(locked(),[false,false,false]);
  byId("aliceOfferButton").click();
  assert.deepEqual([alice(),shown()],[[1,1,2],[false,false]]);
  // Declined again: nothing of her is left to save, and only the pilot tab offers her.
  byId("alicePilotToggle").click();
  assert.deepEqual([alice(),shown()],[[0,0,0],[true,false]]);
 }finally{reset();}
});
test("the original disc is asked for only when the update is missing or does not fit",async()=>{
 try{
  const {editor,answerWith,move}=await openOldNightly(),folder=()=>!byId("editorUpgradeFolderAction").hidden,status=()=>byId("editorUpgradeRomStatus").textContent;
  await move();
  byId("cancelButton").click();
  assert.equal(editor.last("CANCEL").jobId,editor.last("UPGRADE_DISC").jobId);
  await answerWith("CANCELLED");
  assert.deepEqual([folder(),status(),state.editorBusy],[false,"업데이트를 중단했습니다.",false]);
  // A file that cannot be read is no reason to go another way.
  await move();await answerWith("ERROR",{error:{code:"EDITOR_IMAGE_READ_FAILED",message:"x"}});
  assert.equal(folder(),false);assert.match(status(),/[가-힣]/);
  await move();await answerWith("ERROR",{error:{code:"NIGHTLY_UPDATE_UNAVAILABLE",message:"x"}});
  assert.equal(folder(),true);assert.match(status(),/내려받지 못했습니다/);
  assert.match(byId("editorUpgradeFolderDesc").textContent,/완결편 정품 원본 폴더.*제4차 카트리지 원본/);
  // The first button tries the update again; the second one asks for the folder.
  assert.deepEqual([await move(),picks.length],[4,0]);
  await answerWith("ERROR",{error:{code:"NIGHTLY_UPDATE_UNFIT",message:"x"}});
  assert.deepEqual([folder(),byId("workflowSkipEditor").disabled,byId("editorUpgradeFolderButton").disabled],[true,true,false]);
  byId("editorUpgradeFolderButton").click();await settle();
  assert.equal(picks.length,1);
  await openOldNightly();
  assert.deepEqual([folder(),status()],[false,""]);
 }finally{reset();}
});

test("a request to stop the move holds until the worker answers",async()=>{
 try{
  const {SOLO,view,editor,answerWith,move}=await openOldNightly(),stop=byId("cancelButton"),status=()=>byId("editorUpgradeRomStatus").textContent;
  const progress=processed=>editor.emit({type:"PROGRESS",jobId:editor.last("UPGRADE_DISC").jobId,phase:"upgrade-apply",processed,total:4});
  await move();progress(1);
  assert.deepEqual([stop.disabled,stop.textContent],[false,"중단"]);
  stop.click();progress(2);
  assert.deepEqual([stop.disabled,stop.textContent,status(),byId("progressPercent").textContent],[true,"중단 중…","중단하는 중입니다.","25%"]);
  await answerWith("CANCELLED");
  // The line the editor shows next does not speak of a request any more.
  assert.deepEqual([stop.textContent,status(),byId("editorState").textContent],["중단","업데이트를 중단했습니다.","에디터 작업을 중단했습니다."]);
  // The disc was finished just before the request arrived: it is not opened.
  await move();progress(1);
  assert.deepEqual([stop.disabled,stop.textContent],[false,"중단"]);
  const inspected=editor.messages.filter(m=>m.type==="INSPECT").length;
  stop.click();await answerWith("UPGRADE_DISC_COMPLETE",{outputBlob:new SizedBlob(SOLO.target.size,"newest.bin")});
  assert.deepEqual([editor.messages.filter(m=>m.type==="INSPECT").length,status(),state.editorSessionToken],[inspected,"업데이트를 중단했습니다.",view.sessionToken]);
  // Checking another file over the open image leaves no such line either.
  picks.next.push(directory(file("other.bin",SOLO.target.size)));
  await hooks.chooseSource();await settle();
  const check=editor.last("INSPECT").jobId;
  stop.click();editor.emit({type:"PROGRESS",jobId:check,phase:"target-hash",processed:1,total:2});
  assert.equal(stop.disabled,true);
  editor.emit({type:"CANCELLED",jobId:check});
  assert.deepEqual([state.editorBusy,stop.textContent,byId("editorState").textContent],[false,"중단","에디터 작업을 중단했습니다."]);
 }finally{reset();}
});
test("while a v0.3 image moves to v0.4 its session cannot be edited, and an edit that gets through is kept",async()=>{
 const {SOLO}=await import("../assets/nightly-solo-build.mjs");
 const old=()=>viewFor({provenanceMode:"bounded-editor-profile",targetHash:"d".repeat(64),baseHash:TARGET_HASHES.c,match:false});
 const locked=()=>[byId("editorWorkspace").inert,byId("workflowOpenEditor").disabled,byId("saveEditorOpen").disabled],LOCKED=[true,true,true],FREE=[false,false,false];
 const refused=()=>!byId("editorError").hidden,status=()=>byId("editorUpgradeRomStatus").textContent;
 // The patch worker that makes the clean v0.4: its one job is answered by hand.
 const move=async()=>{byId("editorError").hidden=true;byId("workflowSkipEditor").click();await settle();const build=workers.at(-1);
  assert.ok(build.last("PREPARE_SOURCE"));assert.deepEqual(locked(),LOCKED);
  return async data=>{build.emit({jobId:build.last("PREPARE_SOURCE").jobId,...data});await settle();};};
 const built={type:"complete",result:{outputBlob:new SizedBlob(SOLO.target.size,"v04.bin"),targetSha256:SOLO.target.sha256}};
 try{
  reset();picks.next.push(directory(file("edited.bin",FINAL_TARGET),file("stock.bin",FINAL_STOCK)));
  await hooks.chooseSource();await settle();
  const editor=workerNamed("srwf-local-data-editor"),inspected=()=>editor.messages.filter(m=>m.type==="INSPECT").length;
  editor.emit({type:"INSPECT_COMPLETE",jobId:editor.last("INSPECT").jobId,view:old()});
  const token=state.editorSessionToken,opened=inspected(),hp=value=>{hooks.selectEditorRecord("unit",3);const input=hooks.EDITOR_UI.unit.form.querySelector('[data-editor-field="hp"]');input.value=String(value);input.dispatchEvent({type:"input"});hooks.handleEditorFormChange("unit",{target:input});};
  const kept=value=>[state.editorSessionToken===token,state.editorUnits[2].hp===value,state.editorBusy];
  assert.deepEqual(locked(),FREE);
  // A failed build gives the session back.
  await (await move())({type:"error",error:{code:"PATCH_FETCH_FAILED"}});
  assert.deepEqual([locked(),refused()],[FREE,false]);assert.match(status(),/[가-힣]/);
  // An edit while the disc is built: the move ends there and says so.
  let answer=await move();hp(5123);await answer(built);
  assert.deepEqual([locked(),kept(5123),inspected(),refused(),status()],[FREE,[true,true,false],opened,true,""]);
  // An edit while the new disc is read stops that reading in the worker too.
  hp(1000);await (await move())(built);
  assert.deepEqual([inspected(),locked()],[opened+1,LOCKED]);
  assert.equal(editor.last("INSPECT").descriptor.builtTargetSha256,SOLO.target.sha256);
  hp(5123);const reading=editor.last("INSPECT").jobId;assert.equal(editor.last("CANCEL").jobId,reading);
  editor.emit({type:"CANCELLED",jobId:reading});
  assert.deepEqual([locked(),kept(5123),refused()],[FREE,[true,true,false],true]);
  // Stopped by the player: free again, and no word of an edit.
  hp(1000);await (await move())(built);byId("cancelButton").click();editor.emit({type:"CANCELLED",jobId:editor.last("INSPECT").jobId});
  assert.deepEqual([locked(),kept(1000),refused()],[FREE,[true,true,false],false]);
  // Another file opened meanwhile is no part of the move, and stays open after it.
  answer=await move();picks.next.push(patchedFolder());await hooks.chooseSource();await settle();
  editor.emit({type:"INSPECT_COMPLETE",jobId:editor.last("INSPECT").jobId,view:viewFor()});
  const other=state.editorSessionToken,count=inspected();assert.notEqual(other,token);assert.deepEqual(locked(),FREE);
  await answer(built);assert.deepEqual([state.editorSessionToken,inspected(),locked()],[other,count,FREE]);assert.match(status(),/[가-힣]/);
 }finally{reset();}
});
test("an F-linked image says which button asks for which disc",async()=>{
 const {BUILDS_WITHOUT_UPDATE}=await import("../assets/nightly-linked-trust.mjs"),{PREVIOUS_LINKED_SRW4_TARGETS}=await import("../assets/nightly-srw4-profile.mjs");
 const described=id=>byId(id).textContent,status=()=>described("editorUpgradeRomStatus"),FPART=/F 편과, F에서 완결편으로/;
 try{
  // One of the first builds has no update: its button asks for the originals at once.
  const early=await openOldNightly(BUILDS_WITHOUT_UPDATE[2]);
  assert.match(described("workflowSkipEditorDesc"),/^초기 v0\.4 빌드라 최신 F 연동판을 정품 원본으로.*완결편 정품 원본 폴더를 고른 뒤 F 본편/);
  assert.match(described("workflowOpenEditorDesc"),FPART);
  picks.next.push(stockFolder());
  assert.equal(await early.move(),0);await settle();
  assert.deepEqual([picks.length,byId("editorUpgradeFolderAction").hidden],[1,true]);
  assert.match(status(),/^완결편 원본을 찾았습니다\. 같은 단추를 다시 눌러 F 본편/);
  assert.equal(await early.move(),0);
  assert.equal(picks.length,2);
  // The others have one, and beside it the second button is named.
  const {answerWith,move}=await openOldNightly(Object.keys(PREVIOUS_LINKED_SRW4_TARGETS)[0]);
  assert.match(described("workflowSkipEditorDesc"),/^고른 BIN만으로 최신 F 연동판/);
  assert.equal(await move(),1);await answerWith("ERROR",{error:{code:"NIGHTLY_UPDATE_UNAVAILABLE",message:"x"}});
  picks.next.push(stockFolder());
  byId("editorUpgradeFolderButton").click();await settle(20);
  assert.match(status(),/^완결편 원본을 찾았습니다\. 아래 ‘정품 원본에서 옮기기’를 한 번 더 눌러 F 본편/);
  assert.equal(described("editorUpgradeFolderButton"),"정품 원본에서 옮기기");
  // A standalone image has no F part to speak of.
  await openOldNightly();
  assert.match(described("workflowOpenEditorDesc"),/^이전 v0\.4 빌드라/);
  assert.doesNotMatch(described("workflowOpenEditorDesc"),FPART);
 }finally{reset();}
});

test("mixed and ambiguous Nightly picks never silently reopen the accompanying original", async () => {
 const {NIGHTLY}=await import("../assets/nightly-build.mjs");
 const {SOLO}=await import("../assets/nightly-solo-build.mjs");
 reset();
 try {
  const editor=await openSession("patched",viewFor());
  const token=state.editorSessionToken, units=state.editorUnits, before=editor.last("INSPECT");
  state.fileSystemSupported=false;
  const picker=byId("editorSourceFiles");
  for(const [sizes,reason] of [
   [[SOLO.target.size,NIGHTLY.target.size],/단독 BIN과 F 연동 BIN/],
   [Array(4).fill(NIGHTLY.target.size),/v0\.4 BIN/],
  ]){
   picker.files=[new SizedBlob(FINAL_STOCK,"stock.bin"),...sizes.map((size,i)=>new SizedBlob(size,"edit"+i+".bin"))];
   picker.dispatchEvent({type:"change",target:picker});
   await settle();
   assert.match(cardText().error??"",reason);
   assert.equal(editor.last("INSPECT"),before);
   assert.equal(state.editorSessionToken,token);
   assert.equal(state.editorUnits,units);
   assert.equal(state.editorBusy,false);
   assert.equal(prompts.length,0);
  }
 } finally { reset(); }
});

function finalCueFiles(pressing = "10M") {
 const disc = discSetForExpectedSize(FINAL_STOCK);
 const {cueName, trackNames} = pressing === "10M"
  ? disc.cueRepresentations.find(({cueName}) => cueName.includes("F Kanketsuhen"))
  : {cueName:disc.cueName, trackNames:disc.tracks.map(track => track.name)};
 const lines = disc.tracks.flatMap(({number, mode, indexes}, index) => [
  `FILE "${trackNames[index]}" BINARY`,
  `  TRACK 0${number} ${mode}`,
  ...indexes.map(([at, time]) => `    INDEX 0${at} ${time}`),
 ]);
 const cue = ["CATALOG 0000000000000", ...lines, ""].join("\r\n");
 const block = new Blob([new Uint8Array(1024 * 1024)]);
 const tracks = disc.tracks.map(({size}, index) => new File([
  ...Array(Math.floor(size / block.size)).fill(block),
  block.slice(0, size % block.size),
 ], trackNames[index]));
 return [new File([cue], cueName), ...tracks];
}

test("Android's Final 10M CUE set requests bounded reads before enabling patch actions", async () => {
 reset();
 state.fileSystemSupported = false;
 const picker = byId("editorSourceFiles");
 picker.files = finalCueFiles();
 picker.dispatchEvent({ type: "change", target: picker });
 await settle();
 const worker = workerNamed("srwf-local-data-editor");
 assert.ok(worker, cardText().error);
 const inspection = worker.last("INSPECT");
 assert.equal(inspection.imageBlob.size, FINAL_STOCK);
 assert.equal(inspection.readInSlices, true);
 assert.equal(byId("workflowSkipEditor").disabled, true);
 worker.emit({ type: "INSPECT_COMPLETE", jobId: inspection.jobId, view: nativeView() });
 assert.equal(byId("workflowSkipEditor").disabled, false);
});

test("a token without an installed workspace cannot open an empty editor or save view",async()=>{
 reset(); await openSession("stock",nativeView());
 byId("editorWorkspace").hidden=true;
 hooks.syncModeUi();
 assert.equal(byId("workflowOpenEditor").disabled,true);
 assert.equal(byId("workflowSkipEditor").disabled,true);
 await hooks.prepareWorkflow("editor");
 hooks.navigateWorkflow("save");
 assert.equal(state.workflowStage,"setup");
 assert.equal(byId("editorRegion").hidden,true);
 assert.equal(byId("workflowSaveRegion").hidden,true);
});

test("only explicit Korean selection runs the accepted patch engine; then the requested editor opens",async()=>{
 reset(); await openSession("stock",nativeView());
 await hooks.prepareWorkflow("editor");
 const build=workerNamed("srwf-local-editor-build");
 const prepare=build.last("PREPARE_SOURCE");
 assert.equal(prepare.sourceFile.size,FINAL_STOCK);
 assert.equal(prepare.descriptor.targetSize,FINAL_TARGET);
 build.emit({type:"complete",jobId:prepare.jobId,preparationToken:"verified"});
 const request=build.last("BUILD_PATCH_DOWNLOAD");
 build.emit({type:"complete",jobId:request.jobId,result:{outputBlob:new SizedBlob(FINAL_TARGET,"built"),targetSha256:TARGET_HASHES.c}});
 const editor=workerNamed("srwf-local-data-editor");
 assert.equal(editor.last("INSPECT").descriptor.verifiedPatchTargetSha256,TARGET_HASHES.c);
 editor.emit({type:"INSPECT_COMPLETE",jobId:editor.last("INSPECT").jobId,view:viewFor()});
 assert.equal(state.workflowStage,"editor");
 assert.equal(state.workflowBaseKind,"korean");
 assert.ok(state.workflowStockSelection,"original remains available for a later language choice");
 hooks.navigateWorkflow("setup");
 assert.equal(byId("releaseRegion").hidden,false);
 assert.equal(byId("editor-entry-heading").textContent,"3. 게임 데이터 편집");
});

test("a patch worker that fails while it is started early is given up silently, and the build starts its own",async()=>{
 const fail=(worker,type="error")=>{ for(const listener of worker.listeners.get(type)??[]) listener({type}); };
 for(const type of ["error","messageerror"]){
  reset(); await openSession("stock",nativeView());
  const early=workerNamed("srwf-local-editor-build");
  assert.deepEqual(early.messages.map(message=>message.type),["LOAD_PATCH_AHEAD"]);
  const logged=[],consoleError=console.error; console.error=(...args)=>logged.push(args);
  try{
   fail(early,type);
   // Nobody asked for a build yet: nothing is said, and the dead worker is not kept for the build to wait on.
   assert.equal(early.terminated,true);
   assert.equal(state.editorBuildAhead,null);
   assert.equal(cardText().error,null);
   assert.equal(byId("editorError").hidden,true);
   assert.deepEqual(logged,[]);
   hooks.syncModeUi();
   assert.equal(workerNamed("srwf-local-editor-build"),early,"the early load is not started again behind the user's back");
   await hooks.prepareWorkflow("editor");
   const build=workerNamed("srwf-local-editor-build");
   assert.notEqual(build,early);
   assert.equal(early.last("PREPARE_SOURCE"),undefined);
   assert.equal(build.last("PREPARE_SOURCE").sourceFile.size,FINAL_STOCK);
   // The build's own worker is listened to from the start: its failure ends the build at once.
   fail(build,type);
   assert.equal(state.editorBuild,null);
   assert.match(cardText().error??"",/로컬 패치 작업이 중단되었습니다/);
   assert.equal(logged.length,1);
  }finally{console.error=consoleError;}
 }
});

test("an early patch worker that fails after the build took it over ends the build at once",async()=>{
 reset(); await openSession("stock",nativeView());
 const early=workerNamed("srwf-local-editor-build");
 await hooks.prepareWorkflow("editor");
 assert.equal(workerNamed("srwf-local-editor-build"),early);
 assert.ok(early.last("PREPARE_SOURCE"));
 const consoleError=console.error; console.error=()=>{};
 try{ for(const listener of early.listeners.get("error")??[]) listener({type:"error"}); }finally{console.error=consoleError;}
 assert.equal(state.editorBuild,null);
 assert.equal(early.terminated,true);
});

test('main-page return reuses the prepared worker, imports and edits even when its base label differs',async()=>{
 reset();await openSession('stock',nativeView());await hooks.prepareWorkflow('editor');
 const build=workerNamed('srwf-local-editor-build'),prepare=build.last('PREPARE_SOURCE');
 build.emit({type:'complete',jobId:prepare.jobId,preparationToken:'verified'});
 const output=build.last('BUILD_PATCH_DOWNLOAD');
 build.emit({type:'complete',jobId:output.jobId,result:{outputBlob:new SizedBlob(FINAL_TARGET,'built'),targetSha256:TARGET_HASHES.c}});
 const worker=workerNamed('srwf-local-data-editor');
 worker.emit({type:'INSPECT_COMPLETE',jobId:worker.last('INSPECT').jobId,view:viewFor({base:'srwf-final-private-v0-4-word-c'})});
 const token=state.editorSessionToken;
 state.editorUnits=[...state.editorUnits]; // Imports may replace the rows while retaining the authenticated worker.
 const units=state.editorUnits;
 state.editorUnits[0].hp=1234;
 const imported={preset:'s-gundam',source:'retained'};state.editorUnits[0].construction=imported;
 const before=workers.map(w=>w.messages.length);
 hooks.navigateWorkflow('setup');await hooks.prepareWorkflow('editor');
 assert.equal(state.workflowStage,'editor');assert.equal(state.editorSessionToken,token);
 assert.equal(state.editorUnits,units);assert.equal(state.editorUnits[0].construction,imported);
 assert.equal(state.editorUnits[0].hp,1234);assert.equal(state.editorWorker,worker);
 assert.deepEqual(workers.map(w=>w.messages.length),before,'returning must not inspect, rebuild or reset a worker');
 assert.deepEqual(prompts,[],'returning must not offer to discard pending edits');
});

test('returning still prepares a new base after an explicit language choice',async()=>{
 reset();await openSession('stock',nativeView());chooseOriginal();await hooks.prepareWorkflow('editor');
 hooks.navigateWorkflow('setup');byId('languageOriginal').checked=false;byId('languageKorean').checked=true;
 await hooks.prepareWorkflow('editor');
 assert.ok(workerNamed('srwf-local-editor-build')?.last('PREPARE_SOURCE'));
 assert.equal(state.editorOperation,null,'the patch builder, rather than an unrelated inspection, owns preparation');
});

test("verified patched input skips patch settings and a new original restores the full flow", async () => {
 reset(); await openSession("patched", viewFor());
 assert.equal(byId("releaseRegion").hidden, true);
 assert.equal(document.body.dataset.patchSettings, "skip");
 assert.equal(byId("editor-entry-heading").textContent, "2. 게임 데이터 편집");
 assert.equal(byId("workflow-save-heading").textContent, "3. BIN/CUE 저장");
 assert.equal(byId("workflowDetectedSummary").hidden, false);
 assert.match(byId("workflowDetectedSummary").textContent, /v0.3 · 폰트 c · 한글 패치본/);
 await openSession("stock", nativeView());
 assert.equal(byId("releaseRegion").hidden, false);
 assert.equal(document.body.dataset.patchSettings, "choose");
 assert.equal(byId("editor-entry-heading").textContent, "3. 게임 데이터 편집");
 assert.equal(byId("workflow-save-heading").textContent, "4. BIN/CUE 저장");
 assert.equal(byId("workflowDetectedSummary").hidden, true);
});

test('the save editor prepares the selected Korean ROM before opening its names',async()=>{
 reset();byId('saveEditorDialog').open=false;await openSession('stock',nativeView());
 await hooks.prepareWorkflow('save-editor');
 assert.equal(byId('saveEditorDialog').open,false);
 const build=workerNamed('srwf-local-editor-build'),prepare=build.last('PREPARE_SOURCE');
 build.emit({type:'complete',jobId:prepare.jobId,preparationToken:'verified'});
 const request=build.last('BUILD_PATCH_DOWNLOAD');
 build.emit({type:'complete',jobId:request.jobId,result:{outputBlob:new SizedBlob(FINAL_TARGET,'built'),targetSha256:TARGET_HASHES.c}});
 const editor=workerNamed('srwf-local-data-editor');
 editor.emit({type:'INSPECT_COMPLETE',jobId:editor.last('INSPECT').jobId,view:viewFor()});
 assert.equal(state.workflowBaseKind,'korean');assert.equal(state.workflowStage,'setup');
 assert.equal(byId('saveEditorDialog').open,true);byId('saveEditorDialog').close();
 // FakeElement.close does not emit the browser's close event.
 byId('saveEditorDialog').dispatchEvent({type:'close'});await settle();
});

test("personal input keeps its language and existing values, and setup/save/editor navigation keeps new edits",async()=>{
 reset(); const view=viewFor({provenanceMode:"bounded-editor-profile",targetHash:"d".repeat(64),baseHash:TARGET_HASHES.c,match:false});
 await openSession("patched",view);
 assert.equal(byId("releaseRegion").hidden,true);
 assert.match(byId("workflowDetectedSummary").textContent,/개인 편집본/);
 assert.equal(byId("languageOriginal").disabled,true);
 assert.equal(byId("languageKorean").disabled,true);
 hooks.prepareWorkflow("editor");
 state.editorUnits[0].hp=1234;
 hooks.navigateWorkflow("save");
 assert.equal(byId("workflowSaveRegion").hidden,false);
 hooks.navigateWorkflow("setup"); hooks.navigateWorkflow("editor");
 assert.equal(state.editorUnits[0].hp,1234);
 assert.equal(state.editorSessionToken,view.sessionToken);
 assert.equal(byId("editorSourceState").textContent,"수치 조정된 BIN으로 확인");
});

test("invalid editor input keeps the save screen open and offers a way to the problem",async()=>{
 reset(); await openSession("patched",viewFor());
 hooks.navigateWorkflow("editor"); hooks.selectEditorTab("unit");
 const input=hooks.EDITOR_UI.unit.form.querySelector('[data-editor-field="hp"]');
 input.value="";
 hooks.navigateWorkflow("save");
 const editor=workerNamed('srwf-local-data-editor'),before=editor.messages.length;
 await hooks.exportEditorImage();
 assert.equal(state.workflowStage,'save');
 assert.equal(editor.messages.length,before,'invalid input must not start an export');
 assert.equal(byId('editorError').hidden,false);
 assert.match(byId('editorError').textContent,/HP|입력/);
 const action=[...byId('editorError').querySelectorAll('button')].find(button=>button.textContent==='입력 확인하기');
 assert.ok(action); action.click();
 assert.equal(state.workflowStage,'editor');
 assert.equal(state.editorTab,'unit');
 assert.equal(input.value,'','the unaccepted input remains available for correction');
 assert.equal(input.getAttribute('aria-invalid'),'true');
});

test("returning from save to the other tab does not try to scroll a record list",async()=>{
 reset(); await openSession("patched",viewFor());
 hooks.navigateWorkflow("editor"); hooks.selectEditorTab("misc");
 hooks.navigateWorkflow("save");
 assert.doesNotThrow(()=>hooks.navigateWorkflow("editor"));
 assert.equal(state.workflowStage,'editor');
 assert.equal(state.editorTab,'misc');
});

test("an older accepted version stays patch-only and uses the common verified BIN/CUE output", async () => {
 reset(); await openSession("stock", nativeView());
 state.release = { ...releaseFor("c"), id: "srwf-final-20260928-v0-2-c" };
 hooks.syncModeUi();
 assert.equal(byId("workflowOpenEditor").disabled, true);
 assert.equal(byId("saveEditorOpen").disabled, true);
 assert.equal(byId("workflowSkipEditor").disabled, false);
 hooks.prepareWorkflow("save");
 const build = workerNamed("srwf-local-editor-build");
 const request = build.last("PREPARE_SOURCE");
 build.emit({ type: "complete", jobId: request.jobId, preparationToken: "verified" });
 build.emit({ type: "complete", jobId: request.jobId, result: { outputBlob: new SizedBlob(FINAL_TARGET, "older"), targetSha256: TARGET_HASHES.c } });
 assert.equal(state.workflowStage, "save");
 assert.equal(state.workflowDirectOutput, true);
 assert.equal(state.workflowOutput.sha256, TARGET_HASHES.c);
 assert.equal(state.workflowOutput.imageName, state.release.target.filename);
 assert.equal(byId("workflowBackEditor").disabled, true);
 assert.equal(byId("editorDownloadActions").hidden, false);
});

test("stock can skip editing and export unchanged without adding Korean patch bytes",async()=>{
 reset(); await openSession("stock",nativeView()); chooseOriginal(); hooks.prepareWorkflow("save");
 assert.equal(state.workflowStage,"save");
 assert.deepEqual(patchingMessages(),[]);
 // Whoever keeps the original language needs no patch: the worker that was fetching it is gone.
 assert.equal(workerNamed("srwf-local-editor-build").terminated,true);
 await hooks.exportEditorImage();
 const editor=workerNamed("srwf-local-data-editor");
 assert.equal(editor.last("EXPORT").request.sessionToken,nativeView().sessionToken);
 assert.equal(state.editorInputSize,FINAL_STOCK);
});

test("Nightly ignores cancelled results and waits for a click on the prepared ZIP before marking edits saved", async () => {
 reset();
 const { SOLO } = await import("../assets/nightly-solo-build.mjs");
 const { NIGHTLY } = await import("../assets/nightly-build.mjs");
 const { SOLO_SRW4_HASH } = await import("../assets/nightly-srw4-profile.mjs");
 await openSession("stock", nativeView());
 Object.assign(state, {
  release: SOLO, editorBaseReleaseId: SOLO.id, editorBaseTargetHash: SOLO_SRW4_HASH,
  editorProvenance: "nightly-linked", workflowBaseKind: "korean",
 });
 hooks.navigateWorkflow("editor");
 const donorInput = byId("nightlyFChoiceFile");
 donorInput.files = [new SizedBlob(NIGHTLY.descriptor.donorSize, "F Track 1.bin")];
 donorInput.dispatchEvent({ type: "change", target: donorInput });
 const worker = workers.at(-1);
 const connect = worker.last("connect");
 worker.emit({ type: "connected", job: connect.job, sha256: NIGHTLY.target.sha256 });
 const zipLink = byId("editorDownloadZipLink");
 let downloadClicks = 0;
 const clickZip = zipLink.click;
 zipLink.click = () => { downloadClicks++; clickZip.call(zipLink); };
 try {
  const previousRevision = state.editorExportedRevision;
  state.editorEditRevision = previousRevision + 1;
  byId("editorExportButton").click();
  const first = worker.last("export");
  assert.equal(state.workflowStage, "save");
  assert.equal(first.srw4Enabled, true);
  assert.equal(Object.hasOwn(first, "srw4Source"), false);
  assert.equal(byId("workflowSaveButton").hidden, true);
  assert.equal(byId("editorProgressPanel").hidden, false);
  worker.emit({ type: "progress", job: first.job, phase: "srw4-roster", indeterminate: true });
  assert.match(byId("editorProgressTitle").textContent, /제4차 기체 편성/);
  assert.equal(byId("editorProgressPercent").textContent, "진행 중");
  const result = {
   outputBlob: new SizedBlob(WITH_F_CREDITS_SIZE, "linked.bin"),
   size: WITH_F_CREDITS_SIZE, bytesChanged: 2352, sha256: F_CREDITS_FOURTH_HASH, optionalF: true,
   receipt: { schema: "srwf.editor-output-receipt.v1", gameId: NIGHTLY.gameId,
    baseTargetSha256: NIGHTLY.target.sha256, size: WITH_F_CREDITS_SIZE, sha256: F_CREDITS_FOURTH_HASH },
  };
  byId("editorCancelButton").click();
  assert.deepEqual(worker.last("cancel"), { type: "cancel" });
  byId("editorState").textContent = "at work";
  worker.emit({ type: "exported", job: first.job, result });
  assert.notEqual(byId("editorState").textContent, "at work");
  assert.equal(byId("workflowSaveButton").hidden, false);
  assert.equal(byId("editorDownloadActions").hidden, true);
  assert.equal(byId("nightlyFChoiceOpen").textContent, "F 연동 해제");
  assert.equal(downloadClicks, 0);
  byId("workflowSaveButton").click();
  // Real Blob length for the CRC loop, backed by references to one 2 MiB chunk.
  const chunk = new Blob([new Uint8Array(2 * 1024 * 1024)]);
  const outputBlob = new Blob([
   ...Array(Math.floor(WITH_F_CREDITS_SIZE / chunk.size)).fill(chunk),
   chunk.slice(0, WITH_F_CREDITS_SIZE % chunk.size),
  ]);
  byId("editorState").textContent = "at work";
  worker.emit({ type: "exported", job: worker.last("export").job, result: { ...result, outputBlob } });
  // The editor's own line does not speak of a running save any more.
  assert.notEqual(byId("editorState").textContent, "at work");
  assert.match(byId("editorProgressTitle").textContent, /ZIP/);
  for (let end = Date.now() + 10000; state.workflowZipController && Date.now() < end;) await settle(20);
  assert.equal(state.workflowZipController, null);
  assert.equal(downloadClicks, 0);
  assert.equal(state.editorExportedRevision, previousRevision);
  assert.equal(byId("editorProgressPanel").hidden, true);
  assert.equal(byId("editorDownloadActions").hidden, false);
  assert.equal(byId("editorDownloadBinLink").hidden, true);
  assert.equal(byId("editorDownloadCueLink").hidden, true);
  assert.equal(zipLink.hidden, false);
  assert.equal(zipLink.textContent, "BIN/CUE 다운로드");
  assert.match(zipLink.download, /\.zip$/);
  const readyUrl = zipLink.href;
  assert.match(readyUrl, /^blob:/);
  const exportCount = worker.messages.filter(message => message.type === "export").length;
  byId("workflowBackEditor").click();
  byId("editorExportButton").click();
  assert.equal(worker.messages.filter(message => message.type === "export").length, exportCount);
  assert.equal(byId("editorDownloadActions").hidden, false);
  assert.equal(zipLink.href, readyUrl);
  assert.equal(downloadClicks, 0);
  zipLink.click();
  assert.equal(downloadClicks, 1);
  assert.equal(state.editorExportedRevision, state.editorEditRevision);
  assert.equal(zipLink.textContent, "BIN/CUE 다운로드");
  assert.equal(zipLink.href, readyUrl);
 } finally {
  zipLink.click = clickZip;
  byId("nightlyFChoiceOpen").click();
  reset();
 }
});

test("a refused new image preserves the existing session and rows",async()=>{
 reset(); await openSession("patched",viewFor()); const token=state.editorSessionToken;
 picks.next.push(patchedFolder()); await hooks.chooseSource();
 const editor=workerNamed("srwf-local-data-editor");
 editor.emit({type:"ERROR",jobId:editor.last("INSPECT").jobId,error:{code:"EDITOR_CUSTOM_PROVENANCE"}});
 assert.equal(state.editorSessionToken,token);
 assert.equal(state.editorUnits.length,40);
 assert.equal(byId("editorSourceError").hidden,false);
});

test("invalid inspected CUE geometry cannot replace the existing session identity",async()=>{
 reset(); await openSession("patched",viewFor());
 const token=state.editorSessionToken,units=state.editorUnits,tracks=state.editorCueTracks;
 await openSession("patched",{...viewFor(),sessionToken:"bad-layout-token",ingame:{enabled:true,version:10}});
 assert.equal(state.editorSessionToken,token);
 assert.equal(state.editorUnits,units);
 assert.equal(state.editorCueTracks,tracks);
 assert.equal(byId("editorWorkspace").hidden,false);
 assert.match(byId("editorSourceErrorTitle").textContent,/BIN\/CUE/);
});

// B22: synthetic worker replies exercise the actual candidate-attempt and UI
// state machine. They do not authenticate these fixtures as real ROMs.
function beginFallbackAttempt(name = "v0.4-이라고-쓴-미확인.bin") {
 const stock={blob:new SizedBlob(FINAL_STOCK,"verified-stock.bin"),displayName:"verified-stock.cue",format:"cue-bin",fileCount:4};
 const plan={release:state.release,stock,patched:{file:new SizedBlob(FINAL_TARGET,name),tracks:null},order:["patched","stock"],next:0,note:"",sourceHandles:[]};
 hooks.startEditorJob("scan");hooks.runEditorAttempt(plan);
 return {plan,editor:workerNamed("srwf-local-data-editor")};
}
function reply(editor,type,extra={}) {editor.emit({type,jobId:editor.last("INSPECT").jobId,...extra});}
function finishFallback(code="EDITOR_CUSTOM_PROVENANCE",name) {
 const {plan,editor}=beginFallbackAttempt(name);
 reply(editor,"ERROR",{error:{code}});
 assert.equal(state.editorSourceFallback,null,"failed candidate alone must not commit a fallback");
 reply(editor,"INSPECT_COMPLETE",{view:nativeView()});
 return {plan,editor};
}

for(const code of ["EDITOR_CUSTOM_PROVENANCE","EDITOR_REVISION_OUTDATED"]){
 test(`B22 ${code}: successful fallback names both files and the authenticated output base`,()=>{
  reset();finishFallback(code);
  assert.equal(state.editorSourceFallback.rejectedName,"v0.4-이라고-쓴-미확인.bin");
  assert.equal(state.editorSourceFallback.selectedName,"verified-stock.cue + BIN 3개");
  assert.equal(byId("editorSourceFallback").hidden,false);
  assert.equal(byId("workflowSaveFallback").hidden,false);
  const text=byId("editorSourceFallback").textContent;
  assert.match(text,/열지 않은 파일: v0.4-이라고-쓴-미확인.bin/);
  assert.match(text,/선택된 정품 원본: verified-stock.cue \+ BIN 3개/);
  assert.match(text,/현재 출력 기반: .*원본 언어/);
  assert.match(text,/변경 내용은 이 출력에 포함되지 않습니다/);
  assert.doesNotMatch(text,/v0.4 기반|v0.4 한글 패치/);
  chooseOriginal();hooks.navigateWorkflow("save");
  assert.match(byId("workflowSaveSummary").textContent,/^원본 언어 · 변경 0건$/);
  assert.equal(byId("workflowSaveFallback").textContent,text);
 });
}

test("B22 later Korean build and restore keep the fallback provenance but update the actual output basis",async()=>{
 reset();finishFallback();const fallback=state.editorSourceFallback;
 await hooks.prepareWorkflow("editor");
 assert.equal(state.editorSourceFallback,fallback);
 assert.match(byId("editorSourceFallback").textContent,/현재 출력 기반: .*원본 언어/);
 const build=workerNamed("srwf-local-editor-build"),prepare=build.last("PREPARE_SOURCE");
 build.emit({type:"complete",jobId:prepare.jobId,preparationToken:"verified"});
 const request=build.last("BUILD_PATCH_DOWNLOAD");
 build.emit({type:"complete",jobId:request.jobId,result:{outputBlob:new SizedBlob(FINAL_TARGET,"built"),targetSha256:TARGET_HASHES.c}});
 const editor=workerNamed("srwf-local-data-editor");reply(editor,"INSPECT_COMPLETE",{view:viewFor()});
 assert.equal(state.editorSourceFallback,fallback);
 hooks.navigateWorkflow("save");
 assert.match(byId("workflowSaveSummary").textContent,/^v0.3 c 한글 패치/);
 assert.match(byId("workflowSaveFallback").textContent,/현재 출력 기반: .*v0.3 c 한글 패치/);
 hooks.navigateWorkflow("setup");chooseOriginal();await hooks.prepareWorkflow("editor");
 reply(editor,"INSPECT_COMPLETE",{view:nativeView()});
 assert.equal(state.editorSourceFallback,fallback);
 assert.match(byId("workflowSaveFallback").textContent,/현재 출력 기반: .*원본 언어/);
});

for(const outcome of ["ERROR","CANCELLED","INVALID_VIEW"]){
 test(`B22 ${outcome}: incomplete fallback leaves the existing session and fallback record intact`,()=>{
  reset();finishFallback();const fallback=state.editorSourceFallback,token=state.editorSessionToken;
  state.editorUnits[0].hp=1234;
  const {editor}=beginFallbackAttempt("another.bin");
  reply(editor,"ERROR",{error:{code:"EDITOR_CUSTOM_PROVENANCE"}});
  assert.equal(state.editorSourceFallback,fallback);
  if(outcome==="INVALID_VIEW")reply(editor,"INSPECT_COMPLETE",{view:{...nativeView(),unitCount:0}});
  else reply(editor,outcome,{error:{code:"EDITOR_CUSTOM_PROVENANCE"}});
  assert.equal(state.editorSessionToken,token);
  assert.equal(state.editorUnits[0].hp,1234);
  assert.equal(state.editorSourceFallback,fallback);
  assert.doesNotMatch(byId("editorSourceFallback").textContent,/another.bin/);
 });
}

test("B22 a different valid folder clears the notice, and reset/session loss remove it",async()=>{
 reset();finishFallback();
 await openSession("patched",viewFor());
 assert.equal(state.editorSourceFallback,null);
 assert.equal(byId("editorSourceFallback").hidden,true);
 assert.equal(byId("workflowSaveFallback").textContent,"");
 finishFallback();hooks.clearEditorState();hooks.syncModeUi();
 assert.equal(state.editorSourceFallback,null);assert.equal(byId("editorSourceFallback").hidden,true);
 reset();const {editor}=finishFallback();
 hooks.beginEditorInspection(new SizedBlob(FINAL_TARGET,"other.bin"),{localImage:true,origin:"patched",release:state.release});
 reply(editor,"ERROR",{error:{code:"EDITOR_SESSION_MISSING"}});
 assert.equal(state.editorSessionToken,null);assert.equal(state.editorSourceFallback,null);
 assert.equal(byId("workflowSaveFallback").hidden,true);
});

test("B22 does not expand fallback eligibility and renders filenames as literal text",()=>{
 reset();const {plan,editor}=beginFallbackAttempt("<img src=x onerror=alert(1)>.bin");
 reply(editor,"ERROR",{error:{code:"EDITOR_GAME_MISMATCH"}});
 assert.equal(plan.next,1);assert.equal(state.editorSourceFallback,null);
 reset();finishFallback("EDITOR_CUSTOM_PROVENANCE","<img src=x onerror=alert(1)>.bin");
 assert.match(byId("editorSourceFallback").textContent,/<img src=x onerror=alert\(1\)>\.bin/);
 assert.equal(byId("editorSourceFallback").querySelector("img"),null);
});

test("B22 candidate slot does not override the worker's actual file classification",()=>{
 reset();const {editor}=beginFallbackAttempt();
 reply(editor,"ERROR",{error:{code:"EDITOR_CUSTOM_PROVENANCE"}});
 reply(editor,"INSPECT_COMPLETE",{view:viewFor()});
 assert.equal(state.editorSourceFallback.selectedKind,"공개 한글 패치본");
 assert.match(byId("editorSourceFallback").textContent,/선택된 공개 한글 패치본:/);
 assert.doesNotMatch(byId("editorSourceFallback").textContent,/선택된 정품 원본:/);
 assert.match(byId("workflowSaveSummary").textContent,/^v0.3 c 한글 패치/);
});

test("contradictory public identity is rejected rather than labelled as accepted",async()=>{
 reset(); await openSession("patched",viewFor({targetHash:"d".repeat(64),baseHash:TARGET_HASHES.c,match:false}));
 assert.equal(state.editorSessionToken,null);
 assert.equal(byId("saveEditorOpen").hidden,true);
 assert.equal(byId("saveEditorOpen").disabled,true);
 assert.equal(byId("editorSourceError").hidden,false);
});

test("unpatched Final CUE uses the stock track positions, independently of its grown Korean target",()=>{
 const tracks=hooks.stockEditorCueTracks("srwf-final");
 assert.deepEqual(tracks,["TRACK 01 MODE1/2352","INDEX 01 00:00:00","TRACK 02 MODE2/2352","INDEX 00 17:03:64","INDEX 01 17:06:64","TRACK 03 AUDIO","INDEX 00 48:48:12","INDEX 01 48:50:12"]);
});

function outputFolder({ corruptBin = false, failCue = false, permission = "granted" } = {}) {
  const handles = new Map();
  const calls = { writes: [], aborts: [] };
  const folder = {
    kind: "directory", name: "output",
    async requestPermission() { return permission; },
    async *entries() { for (const entry of handles) yield entry; },
    async getFileHandle(name, { create = true } = {}) {
      if (handles.has(name)) return handles.get(name);
      if (!create) throw Object.assign(new Error("missing"), { name: "NotFoundError" });
      let saved = new Blob();
      const handle = {
        kind: "file", name,
        async getFile() { return saved; },
        async createWritable() {
          const pending = [];
          return {
            // The BIN arrives in pieces.
            async write(part) {
              calls.writes.push(name);
              if (failCue && name.endsWith(".cue")) throw new Error("browser write failed");
              pending.push(corruptBin && name.endsWith(".bin") ? "xyz" : part);
            },
            async close() { saved = new Blob(pending); },
            async abort() { calls.aborts.push(name); },
          };
        },
      };
      handles.set(name, handle);
      return handle;
    },
  };
  return { folder, handles, calls };
}

async function preparedOutput() {
  reset();
  await openSession("patched", viewFor());
  state.workflowOutput = {
    bin: new Blob(["abc"]), cue: new Blob(['FILE "personal.bin" BINARY\r\n']),
    imageName: "personal.bin", cueName: "personal.cue",
    sha256: createHash("sha256").update("abc").digest("hex"),
  };
  return state.workflowOutput;
}

test("folder output reads back both files and verifies the complete BIN before announcing success", async () => {
  const output = await preparedOutput();
  const target = outputFolder();
  picks.next.push(target.folder);
  await hooks.saveWorkflowFolder();
  assert.deepEqual(picks.at(-1), { id: "srwf-editor-output", mode: "readwrite" });
  assert.equal(await (await target.handles.get("personal.bin").getFile()).text(), "abc");
  assert.equal(await (await target.handles.get("personal.cue").getFile()).text(), await output.cue.text());
  assert.match(byId("workflowFolderStatus").textContent, /BIN과 CUE 두 파일.*전체 파일 검증을 통과/);
  assert.equal(state.workflowSaving, false);
  assert.equal(state.workflowOutput, output);
});

test("a ZIP result can be saved to a folder too, with the save that belongs to it", async () => {
  const output = Object.assign(await preparedOutput(), { zip: true, companion: { name: "game.bkr", blob: new Blob(["save"]) } });
  state.fileSystemSupported = true;
  hooks.syncModeUi();
  assert.equal(byId("workflowFolderSave").hidden, false);
  const target = outputFolder();
  picks.next.push(target.folder);
  await hooks.saveWorkflowFolder();
  assert.equal(await (await target.handles.get("personal.bin").getFile()).text(), "abc");
  assert.equal(await (await target.handles.get("personal.cue").getFile()).text(), await output.cue.text());
  assert.equal(await (await target.handles.get("game.bkr").getFile()).text(), "save");
  assert.equal(state.workflowOutput, output);
});

test("same-size corrupted output is rejected; the verified download remains available", async () => {
  const output = await preparedOutput();
  const target = outputFolder({ corruptBin: true });
  picks.next.push(target.folder);
  await hooks.saveWorkflowFolder();
  assert.match(byId("workflowFolderStatus").textContent, /검증된 결과와 다릅니다/);
  assert.doesNotMatch(byId("workflowFolderStatus").textContent, /통과/);
  assert.equal(state.workflowOutput, output);
});

test("folder output protects both source entries before opening a writable stream", async () => {
  await preparedOutput();
  const target = outputFolder();
  const source = await target.folder.getFileHandle("personal.cue");
  state.workflowSourceHandles = [source];
  picks.next.push(target.folder);
  await hooks.saveWorkflowFolder();
  assert.match(byId("workflowFolderStatus").textContent, /입력 파일과 이름이 같습니다/);
  assert.deepEqual(target.calls.writes, []);
  assert.equal(target.handles.has("personal.bin"), false);
});

test("CUE write failure aborts its stream, reports failure in Korean and keeps the verified download", async () => {
  const output = await preparedOutput();
  const target = outputFolder({ failCue: true });
  picks.next.push(target.folder);
  await hooks.saveWorkflowFolder();
  assert.deepEqual(target.calls.aborts, ["personal.cue"]);
  assert.equal(await (await target.handles.get("personal.bin").getFile()).text(), "abc");
  assert.equal(await (await target.handles.get("personal.cue").getFile()).text(), "");
  assert.match(byId("workflowFolderStatus").textContent, /BIN은 기록됐지만 CUE 저장을 완료하지 못했습니다/);
  assert.match(byId("workflowFolderStatus").textContent, /BIN과 CUE를 각각 다운로드/);
  assert.doesNotMatch(byId("workflowFolderStatus").textContent, /browser write failed/);
  assert.equal(state.workflowOutput, output);
  assert.equal(state.workflowSaving, false);
});

test("the SHA-256 of an edited BIN is taken when it is asked for, can be stopped, and is then copied", async () => {
  const output = await preparedOutput(), button = byId("workflowCopyHash"), sha256 = output.sha256, copied = [];
  const own = Object.getOwnPropertyDescriptor(globalThis, "navigator");
  let refuse = false;
  Object.defineProperty(globalThis, "navigator", { configurable: true, value: { ...globalThis.navigator,
    clipboard: { async writeText(text) { if (refuse) throw new Error("no user gesture"); copied.push(text); } } } });
  try {
    // A published BIN has its hash already.
    button.click(); await settle();
    assert.deepEqual(copied, [sha256]); assert.equal(button.textContent, "복사 완료"); assert.equal(workerNamed("srwf-output-hash"), undefined);
    // An edited one goes by a name of its own, which is never copied.
    output.sha256 = "0".repeat(32) + "5".repeat(32);
    button.click(); await settle();
    const first = workerNamed("srwf-output-hash");
    assert.deepEqual(first.messages, [{ blob: output.bin }]); assert.equal(button.textContent, "계산 중 0% · 중단");
    first.emit({ processed: 1, total: 3 }); assert.equal(button.textContent, "계산 중 33% · 중단");
    button.click(); assert.equal(first.terminated, true); assert.equal(button.textContent, "검증값 복사");
    first.emit({ sha256 }); await settle(); assert.equal(copied.length, 1); assert.equal(output.fullSha256, undefined);
    // The browser no longer takes the tap that started it for permission to copy: the next tap copies at once.
    refuse = true; button.click(); await settle();
    const second = workerNamed("srwf-output-hash"); assert.notEqual(second, first);
    second.emit({ processed: 3, total: 3 }); second.emit({ sha256 }); await settle();
    assert.equal(second.terminated, true); assert.equal(output.fullSha256, sha256); assert.equal(button.textContent, "한 번 더 눌러 복사");
    refuse = false; button.click(); await settle();
    assert.deepEqual(copied, [sha256, sha256]); assert.equal(button.textContent, "복사 완료"); assert.equal(workerNamed("srwf-output-hash"), second);
    // A reading that fails says so, and a new result ends a running one.
    delete output.fullSha256; button.click(); await settle();
    const third = workerNamed("srwf-output-hash"); third.emit({ failed: true }); assert.equal(third.terminated, true); assert.equal(button.textContent, "복사 불가");
    button.click(); await settle(); const fourth = workerNamed("srwf-output-hash");
    hooks.invalidateEditorDownloads(); assert.equal(fourth.terminated, true); assert.equal(button.textContent, "검증값 복사");
  } finally {
    if (own) Object.defineProperty(globalThis, "navigator", own); else delete globalThis.navigator;
  }
});

test("cancelling the output picker releases the busy lock without clearing the result", async () => {
  const output = await preparedOutput();
  await hooks.saveWorkflowFolder();
  assert.equal(state.workflowSaving, false);
  assert.equal(state.workflowOutput, output);
  assert.equal(byId("workflowFolderStatus").hidden, true);
});

test("main entry card distinguishes ROM edit, save edit and skip-to-save with collapsed verification details", async () => {
  reset();
  hooks.syncModeUi();
  const entry = byId("editorEntryRegion");
  const openEditor = byId("workflowOpenEditor");
  const saveEditor = byId("saveEditorOpen");
  const skipEditor = byId("workflowSkipEditor");
  const details = byId("workflowEntryDetails");

  assert.equal(entry.querySelector("#workflowOpenEditor"), openEditor);
  assert.equal(entry.querySelector("#saveEditorOpen"), saveEditor);
  assert.equal(entry.querySelector("#workflowSkipEditor"), skipEditor);
  assert.equal(openEditor.getAttribute("aria-describedby"), "workflowOpenEditorDesc");
  assert.equal(saveEditor.getAttribute("aria-describedby"), "saveEditorOpenDesc");
  assert.equal(skipEditor.getAttribute("aria-describedby"), "workflowSkipEditorDesc");
  assert.equal(details.tagName, "DETAILS");
  assert.equal(details.hidden, true);
  assert.equal(details.open, false);
  assert.equal(details.querySelector("#workflowEditorFacts"), byId("workflowEditorFacts"));
  assert.equal(byId("saveEditorAction").hidden, true);
  assert.equal(byId("workflowStatusStrip").hidden, true);

  await openSession("stock", nativeView());
  hooks.syncModeUi();
  assert.equal(entry.dataset.sessionReady, "true");
  assert.equal(byId("workflowStatusStrip").hidden, false);
  assert.equal(byId("workflowSessionBrief").hidden, false);
  assert.equal(byId("workflowDetectedSummary").hidden, true);
  assert.match(byId("workflowSessionBrief").textContent, /정품 원본/);
  assert.equal(byId("saveEditorAction").hidden, false);
  assert.equal(openEditor.disabled, false);
  assert.equal(saveEditor.disabled, false);
  assert.equal(skipEditor.disabled, false);
  assert.equal(details.hidden, false);
  assert.equal(details.open, false);
  assert.match(byId("workflowEntryOrigin").textContent, /정품 원본/);
  assert.equal(byId("workflowUnitCount").textContent, "40개");
  assert.equal(byId("workflowPilotCount").textContent, "5개");
  assert.equal(byId("workflowWeaponCount").textContent, "5개");
  assert.match(byId("workflowOpenEditorDesc").textContent, /수치/);
  assert.match(byId("saveEditorOpenDesc").textContent, /세이브/);
  assert.match(byId("workflowSkipEditorDesc").textContent, /편집 없이 BIN\/CUE 저장 단계로 이동/);

  // Opening details stays user-controlled and resets when a new image or clear happens.
  details.open = true;
  await openSession("patched", viewFor());
  assert.equal(details.open, false);
  assert.equal(byId("workflowDetectedSummary").hidden, false);
  assert.equal(byId("workflowSessionBrief").hidden, true);
  assert.match(byId("workflowEntryOrigin").textContent, /공개 한글 패치본/);

  // Personal image keeps its concise summary and exposes details on demand.
  await openSession("patched", viewFor({ provenanceMode: "bounded-editor-profile", targetHash: "d".repeat(64), baseHash: TARGET_HASHES.c, match: false }));
  assert.equal(byId("workflowDetectedSummary").hidden, false);
  assert.equal(byId("workflowSessionBrief").hidden, true);
  assert.match(byId("workflowDetectedSummary").textContent, /개인 편집본/);
  assert.match(byId("workflowEntryOrigin").textContent, /수치가 조정된 BIN/);

  // Older accepted release gates both ROM and save editors while keeping skip-to-save available.
  await openSession("stock", nativeView());
  state.release = { ...releaseFor("c"), id: "srwf-final-20260928-v0-2-c" };
  hooks.syncModeUi();
  assert.equal(openEditor.disabled, true);
  assert.equal(saveEditor.disabled, true);
  assert.equal(skipEditor.disabled, false);
  assert.match(byId("workflowSessionBrief").textContent, /편집 없이 저장 전용/);
  assert.match(byId("workflowOpenEditorDesc").textContent, /이전 승인 버전/);
  assert.match(byId("saveEditorOpenDesc").textContent, /이전 승인 버전/);
});

test("skipping editor moves keyboard focus to the save step without auto-exporting, and navigation restores focus", async () => {
  reset();
  await openSession("stock", nativeView());
  chooseOriginal();
  hooks.syncModeUi();

  const editor = workerNamed("srwf-local-data-editor");
  const messagesBefore = editor.messages.length;
  byId("workflowSkipEditor").click();
  await settle();
  assert.equal(state.workflowStage, "save");
  assert.equal(byId("workflowSaveRegion").hidden, false);
  assert.equal(editor.messages.length, messagesBefore, "skipping editor must not auto-export");
  assert.equal(editor.last("EXPORT"), undefined);
  assert.equal(document.activeElement, byId("workflowSaveButton"));

  byId("workflowBackSetup").click();
  assert.equal(state.workflowStage, "setup");
  assert.equal(document.activeElement, byId("workflowSkipEditor"));

  byId("workflowOpenEditor").click();
  await settle();
  assert.equal(state.workflowStage, "editor");
  assert.equal(document.activeElement, byId("unitTabButton"));

  byId("setupToggle").click();
  assert.equal(state.workflowStage, "setup");
  assert.equal(document.activeElement, byId("workflowOpenEditor"));
});

test("static resave notice stays in the guide while actionable workflow warnings remain visible", async () => {
  reset();
  const resave = byId("resaveNotice");
  assert.equal(byId("editorEntryRegion").querySelector("#resaveNotice"), null);
  assert.equal(byId("userGuideDialog").querySelector("#resaveNotice"), resave);
  assert.equal(byId("userGuideDialog").open, false);
  assert.match(resave.textContent, /완결편 기존 편집본 재저장 안내/);
  assert.match(resave.textContent, /새 에디터로 한 번 다시 저장/);

  finishFallback();
  assert.equal(byId("editorSourceFallback").hidden, false);
  assert.equal(byId("workflowSaveFallback").hidden, false);
  assert.equal(byId("editorSourceFallback").closest("details"), null);
  assert.equal(byId("workflowSaveFallback").closest("details"), null);

  picks.next.push(patchedFolder());
  await hooks.chooseSource();
  await settle();
  const editor = workerNamed("srwf-local-data-editor");
  editor.emit({ type: "ERROR", jobId: editor.last("INSPECT").jobId, error: { code: "EDITOR_CUSTOM_PROVENANCE" } });
  assert.equal(byId("editorSourceError").hidden, false);
  assert.equal(byId("editorSourceError").closest("details"), null);
});

test("setup CSS keeps verified file info and collapsible details reachable on 390px mobile", async () => {
  const css = await readFile(new URL("../assets/editor-runtime.css", import.meta.url), "utf8");
  assert.match(css, /body\[data-view="setup"\] #editorSourceRegion \.file-selection:not\(\[hidden\]\)\s*\{\s*display:\s*grid !important;/);
  assert.doesNotMatch(css, /\.workflow-editor-facts\s*\{\s*display:\s*none;\s*\}/);
  assert.match(css, /body\[data-view="setup"\] #editorEntryRegion\[data-session-ready="false"\] > :not\(\.zone-heading, \.saturn-mini-frame, #workflowSetupFeedback\)/);
});

test("skip-to-save copy reflects included edits only when the save route keeps them, covering clean, edit, revert, EXPORT HP, base replacement and invalid drafts", async () => {
  const setHp = (value) => {
    const hp = byId("unitStatsForm").querySelector('[data-editor-field="hp"]');
    hp.value = String(value);
    hp.dispatchEvent({ type: "input", target: hp });
    return hp;
  };

  // Stock original: clean (0 edits, EXPORT HP 1000) -> edit HP 1234 (copy includes edits, EXPORT HP 1234) -> revert (clean copy).
  reset();
  await openSession("stock", nativeView());
  chooseOriginal();
  hooks.syncModeUi();
  const stockEditor = workerNamed("srwf-local-data-editor");
  assert.equal(byId("workflowSkipEditor").textContent, "편집 없이 저장");
  assert.equal(byId("workflowSkipEditorDesc").textContent, "편집 없이 BIN/CUE 저장 단계로 이동");

  byId("workflowSkipEditor").click();
  await settle();
  assert.match(byId("workflowSaveSummary").textContent, /변경 0건/);
  byId("workflowSaveButton").click();
  assert.equal(stockEditor.last("EXPORT").request.unitEdits[0].fields.hp, 1000);
  stockEditor.emit({ type: "CANCELLED", jobId: stockEditor.last("EXPORT").jobId });
  byId("workflowBackSetup").click();

  byId("workflowOpenEditor").click();
  await settle();
  setHp(1234);
  byId("setupToggle").click();
  assert.equal(byId("workflowSkipEditor").textContent, "현재 편집 포함 저장");
  assert.match(byId("workflowSkipEditorDesc").textContent, /변경 1건 포함 · BIN\/CUE 저장 단계로 이동/);
  assert.doesNotMatch(byId("editorEntryNote").textContent, /편집 없이/);

  byId("workflowSkipEditor").click();
  await settle();
  assert.match(byId("workflowSaveSummary").textContent, /변경 1건/);
  byId("workflowSaveButton").click();
  assert.equal(stockEditor.last("EXPORT").request.unitEdits[0].fields.hp, 1234);
  stockEditor.emit({ type: "CANCELLED", jobId: stockEditor.last("EXPORT").jobId });

  byId("workflowBackEditor").click();
  setHp(1000);
  byId("setupToggle").click();
  assert.equal(byId("workflowSkipEditor").textContent, "편집 없이 저장");
  assert.equal(byId("workflowSkipEditorDesc").textContent, "편집 없이 BIN/CUE 저장 단계로 이동");

  // Patched image: clean -> edit HP 1234 -> setup copy includes edits -> EXPORT HP 1234.
  reset();
  await openSession("patched", viewFor());
  assert.equal(byId("workflowSkipEditor").textContent, "편집 없이 저장");
  byId("workflowOpenEditor").click();
  await settle();
  setHp(1234);
  byId("setupToggle").click();
  assert.equal(byId("workflowSkipEditor").textContent, "현재 편집 포함 저장");
  assert.match(byId("workflowSkipEditorDesc").textContent, /변경 1건 포함 · BIN\/CUE 저장 단계로 이동/);
  byId("workflowSkipEditor").click();
  await settle();
  assert.match(byId("workflowSaveSummary").textContent, /변경 1건/);
  byId("workflowSaveButton").click();
  assert.equal(workerNamed("srwf-local-data-editor").last("EXPORT").request.unitEdits[0].fields.hp, 1234);

  // Stock Korean v0.3-c edited: base-replacing settings (font a, older v0.2-c, original language) drop the inclusion promise,
  // cancelling base replacement preserves HP 1234, switching back restores it, and invalid drafts alone keep clean copy + confirm guard.
  reset();
  await openSession("stock", nativeView());
  await hooks.prepareWorkflow("editor");
  const build = workerNamed("srwf-local-editor-build");
  build.emit({ type: "complete", jobId: build.last("PREPARE_SOURCE").jobId, preparationToken: "verified" });
  build.emit({ type: "complete", jobId: build.last("BUILD_PATCH_DOWNLOAD").jobId, result: { outputBlob: new SizedBlob(FINAL_TARGET, "built"), targetSha256: TARGET_HASHES.c } });
  const koreanEditor = workerNamed("srwf-local-data-editor");
  koreanEditor.emit({ type: "INSPECT_COMPLETE", jobId: koreanEditor.last("INSPECT").jobId, view: viewFor() });
  setHp(1234);
  byId("setupToggle").click();
  assert.equal(byId("workflowSkipEditor").textContent, "현재 편집 포함 저장");

  state.release = releaseFor("a");
  hooks.syncModeUi();
  assert.equal(byId("workflowSkipEditor").textContent, "편집 없이 저장");
  assert.equal(byId("workflowSkipEditorDesc").textContent, "편집 없이 BIN/CUE 저장 단계로 이동");
  answer = false;
  byId("workflowSkipEditor").click();
  await settle();
  assert.equal(prompts.length, 1);
  assert.equal(state.workflowStage, "setup");
  assert.equal(state.editorUnits[0].hp, 1234);

  state.release = { ...releaseFor("c"), id: "srwf-final-20260928-v0-2-c" };
  hooks.syncModeUi();
  assert.equal(byId("workflowOpenEditor").disabled, true);
  assert.equal(byId("workflowSkipEditor").textContent, "편집 없이 저장");
  assert.equal(byId("workflowSkipEditorDesc").textContent, "선택한 이전 버전 패치 저장 단계로 이동");

  state.release = releaseFor("c");
  hooks.syncModeUi();
  assert.equal(byId("workflowSkipEditor").textContent, "현재 편집 포함 저장");

  chooseOriginal();
  hooks.syncModeUi();
  assert.equal(byId("workflowSkipEditor").textContent, "편집 없이 저장");

  byId("languageKorean").checked = true;
  byId("languageOriginal").checked = false;
  hooks.syncModeUi();
  byId("workflowOpenEditor").click();
  await settle();
  setHp(1000);
  const invalidHp = setHp("");
  assert.equal(state.editorChangeCount, 0);
  assert.equal(invalidHp.getAttribute("aria-invalid"), "true");
  byId("setupToggle").click();
  assert.equal(byId("workflowSkipEditor").textContent, "편집 없이 저장");

  chooseOriginal();
  hooks.syncModeUi();
  prompts.length = 0;
  answer = false;
  byId("workflowSkipEditor").click();
  await settle();
  assert.equal(prompts.length, 1, "invalid draft alone still confirms before replacing base");
  assert.equal(invalidHp.value, "", "cancelling keeps the invalid draft");
});

// ---- F link guidance and failure routing (2026-12-12 review) -------------------------------------------------------

async function openSoloNightlySession(view = nativeView()) {
 const { SOLO } = await import("../assets/nightly-solo-build.mjs");
 const { NIGHTLY } = await import("../assets/nightly-build.mjs");
 const { SOLO_SRW4_HASH } = await import("../assets/nightly-srw4-profile.mjs");
 await openSession("stock", view);
 Object.assign(state, {
  release: SOLO, editorBaseReleaseId: SOLO.id, editorBaseTargetHash: SOLO_SRW4_HASH,
  editorProvenance: "nightly-linked", workflowBaseKind: "korean",
 });
 hooks.navigateWorkflow("editor");
 return { SOLO, NIGHTLY };
}

function beginFLink(nightly) {
 const donor = byId("nightlyFChoiceFile");
 donor.files = [new SizedBlob(nightly.descriptor.donorSize, "F Track 1.bin")];
 donor.dispatchEvent({ type: "change", target: donor });
 const worker = workers.at(-1);
 return {worker, job: worker.last("connect").job};
}
function inspectAnotherSolo(solo, outcome = "INSPECT_COMPLETE") {
 hooks.beginEditorInspection(new SizedBlob(solo.target.size, "other.bin"),
  {localImage:true, origin:"patched", release:solo});
 const editor = workerNamed("srwf-local-data-editor");
 reply(editor, outcome, {
  view:viewFor({provenanceMode:"nightly-linked", base:solo.id, targetHash:solo.target.sha256}),
  error:{code:"EDITOR_CUSTOM_PROVENANCE"},
 });
 return editor;
}

test("Nightly save separates reopened edits from this session and explains how to reopen the BIN", async () => {
 reset();
 try {
  const view = nativeView();
  Object.assign(view.units[0], {hp:2999, nightlyEditableFields:["hp"], nightlyStock:{hp:1000}});
  const {NIGHTLY} = await openSoloNightlySession(view);
  const {worker, job} = beginFLink(NIGHTLY);
  worker.emit({type:"connected", job, sha256:NIGHTLY.target.sha256});
  const summary = byId("workflowSaveSummary");
  const intro = byId("workflowSaveRegion").querySelector(".editor-intro");
  byId("editorExportButton").click();
  assert.equal(worker.last("export").srw4Enabled, true);
  assert.deepEqual(worker.last("export").edits, [{kind:"unit", id:1, field:"hp", value:2999}]);
  assert.match(summary.textContent, /^v0\.4 Nightly · /);
  assert.match(summary.textContent, /F 연동 · 제4차 연동 · 저장본 1건 · 변경 0건/);
  assert.match(byId("originLine").textContent, /^입력 BIN · .*단독/);
  assert.ok(summary.title.includes(summary.textContent));
  assert.match(intro.textContent, /원본은 유지되며 저장한 BIN을 다시 열어 이어서 편집/);
  assert.doesNotMatch(intro.textContent, /미편집 BIN/);
  worker.emit({type:"cancelled", job:worker.last("export").job});
  for (const [hp, remaining] of [[3100,1], [1000,0]]) {
   byId("workflowBackEditor").click();
   assert.doesNotMatch(byId("originLine").textContent, /^입력 BIN/);
   const input = byId("unitStatsForm").querySelector('[data-editor-field="hp"]');
   input.value = String(hp);
   input.dispatchEvent({type:"input",target:input});
   byId("editorExportButton").click();
   assert.equal(worker.last("export").edits.length, remaining);
   assert.ok(summary.textContent.endsWith(`저장본 ${remaining}건 · 변경 1건`), summary.textContent);
   worker.emit({type:"cancelled", job:worker.last("export").job});
  }
  reset();
  await openSession("stock", nativeView());
  chooseOriginal();
  await hooks.prepareWorkflow("save");
  assert.equal(summary.textContent, "원본 언어 · 변경 0건");
  assert.match(intro.textContent, /원본은 유지되며 저장한 BIN·CUE를 다시 열어 이어서 편집/);
  assert.doesNotMatch(intro.textContent, /미편집 BIN/);
 } finally { reset(); }
});

test("Nightly repair counts pilot and weapon edits once per revision without replaying them as new changes", async () => {
 reset();
 try {
  const view = nativeView();
  let reads = 0;
  Object.assign(view.pilots[0], {atk:90, nightlyEditableFields:["atk"], nightlyStock:{get atk(){reads++; return 80;}}});
  Object.assign(view.weapons[0], {postMove:true, nightlyEditableFields:["postMove"], nightlyStock:{postMove:false}});
  const {NIGHTLY} = await openSoloNightlySession(view);
  const {BROKEN_SRW4_HASH} = await import("../assets/nightly-srw4-profile.mjs");
  Object.assign(state, {release:NIGHTLY, editorBaseReleaseId:NIGHTLY.id, editorBaseTargetHash:BROKEN_SRW4_HASH,
   workflowStockSelection:null, editorDisc:{kind:"personal",srw4Base:true,baseReleaseId:NIGHTLY.id}});
  byId("editorExportButton").click();
  const editor = workerNamed("srwf-local-data-editor");
  const job = editor.last("EXPORT");
  assert.deepEqual(job.request.nightlyEdits, []);
  assert.match(byId("workflowSaveSummary").textContent, /1화 멈춤 자동 수정 · 저장본 2건 · 변경 0건/);
  const afterSave = reads;
  hooks.syncModeUi();
  hooks.syncModeUi();
  assert.equal(reads, afterSave);
  editor.emit({type:"CANCELLED", jobId:job.jobId});
 } finally { reset(); }
});

test("F link: only an accepted replacement clears the link, worker and output routing", async () => {
 reset();
 const {SOLO, NIGHTLY} = await openSoloNightlySession();
 try {
  const {worker, job} = beginFLink(NIGHTLY);
  worker.emit({type:"connected", job, sha256:NIGHTLY.target.sha256});
  const originalToken = state.editorSessionToken;
  for (const outcome of ["ERROR","CANCELLED"]) {
   inspectAnotherSolo(SOLO, outcome);
   assert.equal(state.editorSessionToken, originalToken);
   assert.equal(worker.terminated, false);
   assert.equal(byId("nightlyFChoiceOpen").textContent, "F 연동 해제");
   assert.match(byId("workflowSaveSummary").textContent, /F 연동/);
  }
  const editor = inspectAnotherSolo(SOLO);
  hooks.navigateWorkflow("editor");
  assert.notEqual(state.editorSessionToken, originalToken);
  assert.equal(worker.terminated, true);
  assert.equal(byId("nightlyFChoiceOpen").textContent, "① 완결편 원본 고르기");
  assert.equal(byId("nightlyFChoiceStatus").textContent, "완결편 단독");
  assert.match(byId("workflowSaveSummary").textContent, /완결편 단독/);
  byId("editorExportButton").click();
  assert.equal(editor.last("EXPORT").request.sessionToken, state.editorSessionToken);
  assert.equal(worker.last("export"), undefined);
 } finally { reset(); }
});

test("F link: a cancelled worker cannot stop a later connection or survive an editor reset", async () => {
 reset();
 const {NIGHTLY} = await openSoloNightlySession();
 try {
  const first = beginFLink(NIGHTLY);
  byId("nightlyFChoiceCancel").click();
  assert.equal(first.worker.terminated, true);
  const second = beginFLink(NIGHTLY);
  assert.notEqual(second.worker, first.worker);
  first.worker.emit({type:"connected", job:first.job, sha256:NIGHTLY.target.sha256});
  for (const type of ["messageerror","error"]) {
   for (const listener of first.worker.listeners.get(type)) listener({});
  }
  assert.equal(second.worker.terminated, false);
  assert.equal(state.editorBusy, true);
  assert.equal(byId("nightlyFChoiceOpen").textContent, "F 본편 고르기");
  second.worker.emit({type:"connected", job:second.job, sha256:NIGHTLY.target.sha256});
  assert.equal(byId("nightlyFChoiceOpen").textContent, "F 연동 해제");
  hooks.clearEditorState();
  assert.equal(second.worker.terminated, true);
  assert.equal(byId("nightlyFChoiceStatus").textContent, "완결편 단독");
 } finally { reset(); }
});

test("F link: retry after an export worker crash or timeout cannot switch to solo", async () => {
 for (const failure of ["error", "messageerror", "timeout"]) {
  reset();
  const {SOLO, NIGHTLY} = await openSoloNightlySession();
  const fourth = failure !== "error";
  if (!fourth) state.editorBaseTargetHash = SOLO.target.sha256;
  const {worker, job} = beginFLink(NIGHTLY);
  const linkedBaseBlob = new SizedBlob(NIGHTLY.target.size, "linked.bin");
  const endingBlob = new SizedBlob(WITH_F_CREDITS_SIZE - NIGHTLY.target.size, "ending");
  worker.emit({type:"connected", job, sha256:NIGHTLY.target.sha256, linkedBaseBlob, endingBlob});
  const schedule = globalThis.setTimeout;
  try {
   let timeout;
   globalThis.setTimeout = (fn, ms, ...args) => {
    if (ms === 120000) timeout = fn;
    return schedule(fn, ms, ...args);
   };
   byId("editorExportButton").click();
   const first = worker.last("export");
   assert.equal(first.srw4Enabled, fourth);
   assert.equal(first.recoverBase, undefined);
   if (failure === "timeout") timeout();
   else for (const listener of worker.listeners.get(failure)) listener({});
   assert.equal(worker.terminated, true);
   assert.equal(byId("workflowSaveButton").disabled, false);
   assert.match(byId("workflowSaveSummary").textContent, /F 연동/);
   assert.equal(byId("nightlyFChoiceOpen").textContent, "F 연동 해제");
   byId("workflowSaveButton").click();
   const replacement = workers.at(-1);
   const retry = replacement.last("export");
   assert.notEqual(replacement, worker);
   assert.equal(retry.recoverBase, linkedBaseBlob);
   assert.equal(retry.recoverEnding, endingBlob);
   assert.equal(retry.srw4Enabled, fourth);
   assert.deepEqual(retry.edits, first.edits);
   assert.equal(workerNamed("srwf-local-data-editor").last("EXPORT"), undefined);
   // An abort before hashing finishes must leave the base available for another try.
   byId("editorCancelButton").click();
   replacement.emit({type:"cancelled", job:retry.job});
   byId("workflowSaveButton").click();
   const again = replacement.last("export");
   assert.notEqual(again.job, retry.job);
   assert.equal(again.recoverBase, linkedBaseBlob);
   assert.equal(again.recoverEnding, endingBlob);
   replacement.emit({type:"error", job:again.job, message:"검증 오류"});
   byId("workflowBackEditor").click();
   byId("nightlyFChoiceOpen").click();
   byId("editorExportButton").click();
   assert.equal(workerNamed("srwf-local-data-editor").last("EXPORT").request.sessionToken, state.editorSessionToken);
  } finally {
   globalThis.setTimeout = schedule;
   reset();
  }
 }
});

test("F link: a file picker from the previous session cannot submit a stale original", async () => {
 reset();
 const {SOLO} = await openSoloNightlySession();
 try {
  state.workflowStockSelection = null;
  state.fileSystemSupported = false;
  hooks.navigateWorkflow("editor");
  byId("nightlyFChoiceOpen").click();
  const stock = byId("nightlyFChoiceStock");
  inspectAnotherSolo(SOLO);
  stock.files = [new SizedBlob(123, "stale.bin")];
  stock.dispatchEvent({type:"change", target:stock});
  await settle();
  assert.equal(byId("nightlyFChoiceStatus").textContent, "완결편 단독");
  assert.equal(state.editorBusy, false);
 } finally { reset(); }
});

test("a Nightly BIN that no published build claims is explained and keeps the open session", async () => {
 reset();
 const {NIGHTLY} = await openSoloNightlySession();
 try {
  const token = state.editorSessionToken;
  hooks.beginEditorInspection(new SizedBlob(NIGHTLY.target.size, "custom.bin"),
   {localImage:true, origin:"patched", release:NIGHTLY});
  reply(workerNamed("srwf-local-data-editor"), "ERROR",
   {error:{code:"NIGHTLY_RECONSTRUCTION_MISMATCH",message:"untrusted worker detail"}});
  assert.equal(state.editorSessionToken, token);
  assert.equal(byId("editorSourceError").hidden, false);
  assert.match(byId("editorSourceErrorTitle").textContent, /v0\.4/);
  assert.doesNotMatch(byId("editorSourceErrorMessage").textContent, /미편집 BIN/);
  assert.doesNotMatch(byId("editorSourceErrorMessage").textContent, /untrusted/);
 } finally { reset(); }
});

for(const lane of ["F", "F + Fourth", "repaired F + Fourth", "solo + Fourth"]){
 test(`Nightly carryover starts from the saved linked BIN alone (${lane})`, async () => {
  reset();
  const {NIGHTLY,SOLO}=await openSoloNightlySession();
  const {LINKED_SRW4_HASH,BROKEN_SRW4_HASH,SOLO_SRW4_HASH}=await import("../assets/nightly-srw4-profile.mjs");
  const solo=lane==="solo + Fourth", release=solo?SOLO:NIGHTLY, size=release.target.size;
  const baseTargetSha256=solo?SOLO_SRW4_HASH:lane==="F"?NIGHTLY.target.sha256:lane==="F + Fourth"?LINKED_SRW4_HASH:BROKEN_SRW4_HASH;
  const sha256="1".repeat(64),outputBlob=new SizedBlob(size,"edited.bin");
  const f=byId("autoCarryoverF"),save=byId("autoCarryoverSave");
  try {
   Object.assign(state,{release,editorBaseReleaseId:release.id,editorBaseTargetHash:baseTargetSha256,
    editorTargetHash:"2".repeat(64),editorInputSize:size,editorCanonicalSize:size,workflowStockSelection:null,
    editorDisc:{kind:"personal",srw4Base:lane!=="F",baseReleaseId:release.id}});
   assert.ok(!state.editorUnits.some(row=>row.srw4Native));
   const editor=workerNamed("srwf-local-data-editor");
   byId("editorExportButton").click();
   editor.emit({type:"EXPORT_COMPLETE",jobId:editor.last("EXPORT").jobId,result:{
    outputBlob,size,sha256,bytesChanged:2352,
    receipt:{schema:"srwf.editor-output-receipt.v1",gameId:release.gameId,baseTargetSha256,size,sha256}}});
   assert.equal(state.workflowOutput?.sha256,sha256);
   assert.equal(byId("autoCarryover").hidden,solo);
   if(!solo){
    f.files=[new SizedBlob(FINAL_STOCK,"F.bin")];
    save.files=[new SizedBlob(32768,"F.bcr")];
    save.dispatchEvent({type:"change",target:save});
    const request=workerNamed("srwf-auto-carryover").last("AUTO");
    assert.equal(request.finalDisc,outputBlob);
   }
  } finally {
   byId("editorCancelButton").click();
   f.files=[];save.files=[];
   reset();
  }
 });
}

test("a cancelled Fourth repair ignores even a queued EXPORT_COMPLETE and allows a fresh save", async () => {
 reset();
 const {NIGHTLY} = await openSoloNightlySession();
 const {BROKEN_SRW4_HASH,REPAIRED_SRW4_HASH} = await import("../assets/nightly-srw4-profile.mjs");
 const size = NIGHTLY.target.size, sha256 = REPAIRED_SRW4_HASH;
 const result = {outputBlob:new SizedBlob(size, "repaired.bin"), size, bytesChanged:3*2352, sha256,
  receipt:{schema:"srwf.editor-output-receipt.v1",gameId:NIGHTLY.gameId,baseTargetSha256:BROKEN_SRW4_HASH,size,sha256}};
 try {
  Object.assign(state,{release:NIGHTLY, editorBaseReleaseId:NIGHTLY.id, editorBaseTargetHash:BROKEN_SRW4_HASH,
   editorTargetHash:BROKEN_SRW4_HASH, editorInputSize:size, editorCanonicalSize:size, workflowStockSelection:null,
   editorDisc:{kind:"personal",srw4Base:true,baseReleaseId:NIGHTLY.id}});
  const editor = workerNamed("srwf-local-data-editor");
  byId("editorExportButton").click();
  const jobId = editor.last("EXPORT").jobId;
  byId("editorCancelButton").click();
  assert.equal(editor.last("CANCEL").jobId, jobId);
  editor.emit({type:"PROGRESS", jobId, phase:"output-hash", processed:95, total:100});
  assert.equal(byId("editorCancelButton").disabled, true);
  editor.emit({type:"EXPORT_COMPLETE", jobId, result});
  assert.equal(state.workflowOutput, null);
  assert.equal(state.workflowZipController, null);
  assert.equal(state.editorBusy, false);
  assert.equal(byId("editorProgressPanel").hidden, true);
  assert.equal(byId("workflowSaveButton").hidden, false);
  byId("workflowSaveButton").click();
  const second = editor.last("EXPORT").jobId;
  assert.notEqual(second, jobId);
  editor.emit({type:"EXPORT_COMPLETE", jobId, result});
  assert.equal(state.workflowOutput, null);
  editor.emit({type:"EXPORT_COMPLETE", jobId:second, result});
  assert.equal(state.workflowOutput?.sha256, sha256);
  assert.ok(state.workflowZipController);
  byId("editorCancelButton").click();
 } finally { reset(); }
});

test("only the affected F + Fourth base shows the episode 1 repair at open and save", async () => {
 reset();
 const {NIGHTLY}=await openSoloNightlySession();
 const {BROKEN_SRW4_HASH,REPAIRED_SRW4_HASH,LINKED_SRW4_HASH}=await import("../assets/nightly-srw4-profile.mjs");
 try {
  Object.assign(state,{release:NIGHTLY,editorDisc:{kind:"personal",srw4Base:true,baseReleaseId:NIGHTLY.id},workflowStockSelection:null});
  for(const hash of [BROKEN_SRW4_HASH,REPAIRED_SRW4_HASH,LINKED_SRW4_HASH]){
   state.editorBaseTargetHash=hash;
   hooks.syncModeUi();
   const needsRepair=hash===BROKEN_SRW4_HASH;
   assert.equal(hooks.editorDiscDescription().meta.includes("1화 시작 전 멈춤"),needsRepair);
   assert.doesNotMatch(hooks.editorDiscDescription().meta,/수치가 조정된/);
   assert.equal(hooks.editorDiscDescription().chip,needsRepair?"F·제4차 구판 확인":"제4차 연동판 확인");
   assert.equal(byId("workflowSaveSummary").textContent.includes("1화 멈춤 자동 수정"),needsRepair);
  }
 } finally { reset(); }
});

test("F link: a folder with only an old linked BIN explains why and the next press opens the file picker", async () => {
 reset();
 await openSoloNightlySession();
 try {
  assert.equal(byId("nightlyFChoiceOpen").textContent, "F 본편 고르기");
  assert.match(byId("nightlyFChoiceHelp").textContent, /Track 1.*기존 F 연동 BIN은 F 본편 원본 대신 쓸 수 없습니다/);
  picks.next.push(directory(file("SRWF-linked-old.bin", 644650272)));
  byId("nightlyFChoiceOpen").click();
  for (let end = Date.now() + 2000; !/찾지 못했습니다/.test(byId("nightlyFChoiceStatus").textContent) && Date.now() < end;) await settle(10);
  const status = byId("nightlyFChoiceStatus").textContent;
  assert.match(status, /F 본편 정품 Track 1\(Rev B 21M\)이나 F 전체 트랙 합본 BIN을 찾지 못했습니다/);
  assert.match(status, /기존 F 연동 BIN은 F 본편 원본 대신 쓸 수 없습니다/);
  assert.match(status, /‘F 본편 고르기’를 다시 누르면 파일 선택 창이 열립니다/);
  const fileInput = byId("nightlyFChoiceFile");
  let opened = 0;
  const click = fileInput.click;
  fileInput.click = () => { opened++; };
  const pickCount = picks.length;
  try {
   byId("nightlyFChoiceOpen").click();
   await settle();
   assert.equal(opened, 1, "the file picker opens instead of the folder picker");
   assert.equal(picks.length, pickCount);
  } finally { fileInput.click = click; }
 } finally { reset(); }
});

test("F link: save descriptions and the Nightly status follow the real output, solo or linked", async () => {
 reset();
 const { NIGHTLY } = await openSoloNightlySession();
 const fourthNotes = () => byId("srw4SourcePanel").querySelectorAll(".srw4-source-note")
  .filter(node => !node.hidden).map(node => node.textContent).join(" ");
 try {
  hooks.syncModeUi();
  assert.doesNotMatch(fourthNotes(), /기존 인터미션/);
  assert.match(byId("workflowSkipEditorDesc").textContent, /완결편 단독 BIN\/CUE ZIP 저장/);
  assert.match(byId("workflowLanguageNote").textContent, /완결편 단독 BIN\/CUE · Mona12\(c\) 고정/);
  // The notice already says the default is solo and where the F link is: no second copy.
  assert.equal(byId("nightlyFileStatus").textContent, "");
  const donorInput = byId("nightlyFChoiceFile");
  donorInput.files = [new SizedBlob(NIGHTLY.descriptor.donorSize, "F Track 1.bin")];
  donorInput.dispatchEvent({ type: "change", target: donorInput });
  const worker = workers.at(-1);
  worker.emit({ type: "connected", job: worker.last("connect").job, sha256: NIGHTLY.target.sha256 });
  assert.equal(byId("nightlyFChoiceOpen").textContent, "F 연동 해제");
  const desc = byId("workflowSkipEditorDesc").textContent;
  assert.match(desc, /F 연동 BIN\/CUE ZIP 저장/);
  assert.doesNotMatch(desc, /완결편 단독/);
  assert.equal(byId("nightlyNotice").hidden, false);
  assert.match(byId("nightlyFileStatus").textContent, /F 연동 확인됨/);
  assert.match(byId("workflowLanguageNote").textContent, /F 연동 BIN\/CUE · Mona12\(c\) 고정/);
  assert.match(fourthNotes(), /기존 인터미션.*다시 일반 저장/);
  byId("nightlyFChoiceOpen").click();
  assert.doesNotMatch(fourthNotes(), /기존 인터미션/);
  assert.match(byId("workflowSkipEditorDesc").textContent, /완결편 단독 BIN\/CUE ZIP 저장/);
 } finally { reset(); }
});

test("F link: reopened solo accepts split Final sets from mobile folders, files and desktop folders", async t => {
 reset();
 await openSoloNightlySession();
 const originalSlice = File.prototype.slice;
 const canonical = discSetForExpectedSize(FINAL_STOCK).mergedName;
 const reads = [];
 // Stop at the first hash read of the normalized image. No game data or
 // expensive synthetic full-image hash is needed to exercise all pickers.
 t.mock.method(File.prototype, "slice", function(start, end, ...args) {
  if (this.name !== canonical) return originalSlice.call(this, start, end, ...args);
  reads.push([this.size, start, end]);
  throw new DOMException("simulated read failure", "NotReadableError");
 });
 try {
  state.workflowStockSelection = null;
  hooks.navigateWorkflow("editor");
  const action = byId("nightlyFChoiceOpen");
  const folder = byId("nightlyFChoiceFolder");
  const stock = byId("nightlyFChoiceStock");
  for (const mode of ["folder","files","desktop"]) {
   const files = finalCueFiles(mode === "files" ? "11M" : "10M");
   state.fileSystemSupported = mode === "desktop";
   if (mode === "desktop") {
    picks.next.push(directory(...files.map(f => ({kind:"file",name:f.name,getFile:async()=>f}))));
   } else if (mode === "folder") {
    folder.webkitdirectory = true;
    for (const f of files) Object.defineProperty(f, "webkitRelativePath", {value:"Final/"+f.name});
    const nested = new File(["bad"], files[0].name);
    Object.defineProperty(nested, "webkitRelativePath", {value:"Final/old/"+nested.name});
    files.push(nested);
   } else delete folder.webkitdirectory;
   action.click();
   if (mode !== "desktop") {
    const input = mode === "files" ? stock : folder;
    input.files = files;
    input.dispatchEvent({type:"change",target:input});
   }
   // The block table for this check is loaded when it is first needed.
   for (let turn = 0; turn < 200 && (!reads.length || state.editorBusy); turn += 1) await settle();
   const [size, start, end] = reads.shift() ?? [];
   assert.equal(size, FINAL_STOCK, mode+" "+byId("nightlyFChoiceStatus").textContent);
   assert.equal(start, 0);
   assert.ok(end > 0 && end <= 4*1024*1024);
   assert.equal(action.textContent, "① 완결편 원본 고르기");
   assert.equal(state.editorBusy, false);
   assert.match(byId("nightlyFChoiceStatus").textContent, /읽지 못했습니다/);
   assert.equal(workers.some(worker => worker.last("connect")), false);
  }
 } finally {
  delete byId("nightlyFChoiceFolder").webkitdirectory;
  reset();
 }
});

test("F link: a nested Final set offers direct multi-file selection and rejects a damaged 10M tail", async () => {
 reset();
 await openSoloNightlySession();
 const folder = byId("nightlyFChoiceFolder"), action = byId("nightlyFChoiceOpen");
 const input = byId("nightlyFChoiceStock"), click = input.click;
 try {
  state.workflowStockSelection = null;
  state.fileSystemSupported = false;
  hooks.navigateWorkflow("editor");
  const files = finalCueFiles();
  folder.webkitdirectory = true;
  action.click();
  for (const file of files) Object.defineProperty(file, "webkitRelativePath", {value:"parent/Final/"+file.name});
  folder.files = files;
  folder.dispatchEvent({type:"change",target:folder});
  await settle();
  assert.match(byId("nightlyFChoiceStatus").textContent, /원본을 찾지 못했습니다.*직접 선택/);
  let opened = false;
  input.click = () => { opened = true; };
  action.click();
  assert.equal(opened, true);
  assert.match(html, /id="nightlyFChoiceStock"[^>]*accept="[^"]*\.cue"[^>]*multiple/);
  const audio = files[3];
  input.files = [...files.slice(0,3),new File([audio.slice(0,-1),"x"], audio.name)];
  input.dispatchEvent({type:"change",target:input});
  await settle();
  assert.match(byId("nightlyFChoiceStatus").textContent, /10M.*원본 CUE/);
  assert.equal(action.textContent, "① 완결편 원본 고르기");
  assert.equal(state.editorBusy, false);
 } finally {
  input.click = click;
  delete folder.webkitdirectory;
  reset();
 }
});

test("F link: a 10M merged BIN requests the original CUE set, never a filename-only shift", async () => {
 reset();
 await openSoloNightlySession();
 try {
  state.workflowStockSelection = null;
  hooks.navigateWorkflow("editor");
  const name = discSetForExpectedSize(FINAL_STOCK).cueRepresentations[1].mergedName;
  picks.next.push(directory(file(name, FINAL_STOCK)));
  byId("nightlyFChoiceOpen").click();
  await settle();
  assert.match(byId("nightlyFChoiceStatus").textContent, /10M.*CUE.*BIN/);
  assert.equal(byId("nightlyFChoiceOpen").textContent, "① 완결편 원본 고르기");
  assert.equal(state.editorBusy, false);
 } finally { reset(); }
});

test("F link: without stock Final the button names the first pick", async () => {
 reset();
 await openSoloNightlySession();
 try {
  state.workflowStockSelection = null;
  hooks.navigateWorkflow("editor");
  assert.equal(byId("nightlyFChoiceOpen").textContent, "① 완결편 원본 고르기");
  assert.match(byId("nightlyFChoiceHelp").textContent, /먼저 편집하기 전의 완결편 원본을 고른 뒤/);
 } finally { reset(); }
});

test("F link: progress announces the phase once, the percent stays outside the live region, messageerror ends the job", async () => {
 reset();
 const { NIGHTLY } = await openSoloNightlySession();
 try {
  const donorInput = byId("nightlyFChoiceFile");
  donorInput.files = [new SizedBlob(NIGHTLY.descriptor.donorSize, "F Track 1.bin")];
  donorInput.dispatchEvent({ type: "change", target: donorInput });
  const worker = workers.at(-1);
  const connect = worker.last("connect");
  worker.emit({ type: "progress", job: connect.job, phase: "patch-download", percent: 5 });
  assert.equal(byId("nightlyFChoiceStatus").textContent, "F 연동 패치 받는 중");
  assert.equal(byId("nightlyFChoicePercent").textContent, " · 5%");
  worker.emit({ type: "progress", job: connect.job, phase: "patch-download", percent: 10 });
  assert.equal(byId("nightlyFChoiceStatus").textContent, "F 연동 패치 받는 중");
  assert.equal(byId("nightlyFChoicePercent").textContent, " · 10%");
  for (const listener of worker.listeners.get("messageerror") ?? []) listener({});
  assert.match(byId("nightlyFChoiceStatus").textContent, /F 연동 작업이 멈췄습니다/);
  assert.equal(byId("nightlyFChoicePercent").textContent, "");
 } finally { reset(); }
});

test("F link: a wrong F file of the right size names the content mismatch", async () => {
 reset();
 const { NIGHTLY } = await openSoloNightlySession();
 try {
  const donorInput = byId("nightlyFChoiceFile");
  donorInput.files = [new SizedBlob(NIGHTLY.descriptor.donorSize, "F Track 1.bin")];
  donorInput.dispatchEvent({ type: "change", target: donorInput });
  const worker = workers.at(-1);
  worker.emit({ type: "error", job: worker.last("connect").job, code: "DONOR_HASH_MISMATCH", message: "x" });
  assert.match(byId("nightlyFChoiceStatus").textContent, /크기는 맞지만 F 본편 Rev B 21M 정품과 내용이 다릅니다/);
  donorInput.files = [new SizedBlob(NIGHTLY.source.size + 2352 * 10, "old linked.bin")];
  donorInput.dispatchEvent({ type: "change", target: donorInput });
  assert.match(byId("nightlyFChoiceStatus").textContent, /기존 F 연동 BIN이나 다른 판의 이미지는 쓸 수 없습니다/);
 } finally { reset(); }
});

test("linked Nightly: a stock Final failure keeps the chosen F file, an F failure clears it, patch-data errors are not disc errors", async () => {
 reset();
 const { NIGHTLY } = await import("../assets/nightly-build.mjs");
 await openSession("stock", nativeView());
 const track = byId("nightlyFTrack");
 const pick = () => { track.files = [new SizedBlob(NIGHTLY.descriptor.donorSize, "F Track 1.bin")]; track.value = "F Track 1.bin"; };
 try {
  pick();
  hooks.failEditorBuild("SOURCE_HASH_MISMATCH", NIGHTLY);
  assert.equal(track.value, "F Track 1.bin");
  assert.match(byId("editorSourceErrorTitle").textContent, /완결편 원본/);
  assert.match(byId("editorSourceErrorMessage").textContent, /고른 F 파일은 그대로 둡니다/);
  hooks.failEditorBuild("DONOR_HASH_MISMATCH", NIGHTLY);
  assert.equal(track.value, "");
  assert.match(byId("editorSourceErrorTitle").textContent, /F 파일/);
  assert.match(byId("editorSourceErrorMessage").textContent, /내용이 다릅니다/);
  pick();
  hooks.failEditorBuild("PREIMAGE_MISMATCH", NIGHTLY);
  assert.equal(track.value, "F Track 1.bin");
  assert.doesNotMatch(byId("editorSourceErrorTitle").textContent, /원본을 확인해 주세요/);
  // Both images passed their full checks first: a part mismatch is the patch data, not the disc.
  for (const code of ["PREIMAGE_MISMATCH", "COPY_SOURCE_MISMATCH"]) {
   hooks.failEditorBuild(code, NIGHTLY);
   assert.equal(track.value, "F Track 1.bin");
   assert.equal(byId("editorSourceErrorTitle").textContent, "패치 데이터 검증에 실패했습니다");
   assert.match(byId("editorSourceErrorMessage").textContent, /고른 파일 문제가 아니므로/);
   assert.doesNotMatch(byId("editorSourceErrorMessage").textContent, /원본 데이터가 공개 명세와 달라/);
  }
  // A linked build that reaches the worker without an F file is an F-side failure.
  track.files = []; track.value = "";
  hooks.failEditorBuild("DONOR_SIZE_MISMATCH", NIGHTLY);
  assert.match(byId("editorSourceErrorTitle").textContent, /F 파일/);
  assert.match(byId("editorSourceErrorMessage").textContent, /F 파일이 선택되지 않았습니다/);
 } finally { track.files = []; track.value = ""; reset(); }
});

test("a stable editor build cancelled before its prepare reply does not start the build step", async () => {
 reset(); await openSession("stock", nativeView());
 state.release = { ...releaseFor("c"), id: "srwf-final-20260928-v0-2-c" };
 hooks.syncModeUi();
 hooks.prepareWorkflow("save");
 const build = workerNamed("srwf-local-editor-build");
 const request = build.last("PREPARE_SOURCE");
 byId("cancelButton").click();
 assert.equal(build.last("CANCEL")?.jobId, request.jobId);
 build.emit({ type: "complete", jobId: request.jobId, preparationToken: "verified" });
 assert.equal(build.last("BUILD_PATCH_DOWNLOAD"), undefined);
 assert.equal(build.terminated, true);
 assert.equal(state.editorBuild, null);
 reset();
});

test("the first cancel during inspection after a Nightly build stops the active worker", async () => {
 reset();
 const {SOLO} = await import("../assets/nightly-solo-build.mjs");
 try {
  await openSession("stock",nativeView());
  state.release=SOLO;
  await hooks.prepareWorkflow("editor");
  const build=workerNamed("srwf-local-editor-build");
  const jobId=build.last("PREPARE_SOURCE").jobId;
  build.emit({type:"complete",jobId,preparationToken:"verified"});
  build.emit({type:"complete",jobId,result:{outputBlob:new SizedBlob(SOLO.target.size,"solo.bin"),targetSha256:SOLO.target.sha256}});
  const editor=workerNamed("srwf-local-data-editor");
  const inspect=editor.last("INSPECT");
  assert.equal(inspect.imageBlob.size,SOLO.target.size);
  assert.equal(byId("cancelButton").disabled,false);
  byId("cancelButton").click();
  assert.equal(editor.last("CANCEL")?.jobId,inspect.jobId);
  editor.emit({type:"CANCELLED",jobId:inspect.jobId});
  assert.equal(state.editorBusy,false);
  assert.equal(state.workflowBaseKind,"stock");
 } finally {reset();}
});

test("Nightly skip after an original-language export never offers the previous BIN",async()=>{
 reset();
 const {SOLO}=await import("../assets/nightly-solo-build.mjs");
 try{
  const editor=await openSession("stock",nativeView());
  chooseOriginal();
  await hooks.prepareWorkflow("save");
  await hooks.exportEditorImage();
  editor.emit({type:"EXPORT_COMPLETE",jobId:editor.last("EXPORT").jobId,result:{
   outputBlob:new SizedBlob(FINAL_STOCK,"original.bin"),sha256:STOCK_HASH,size:FINAL_STOCK,bytesChanged:0,
   receipt:{schema:"srwf.editor-output-receipt.v1",gameId:SOLO.gameId,baseTargetSha256:STOCK_HASH,size:FINAL_STOCK,sha256:STOCK_HASH}
  }});
  assert.equal(state.workflowOutput?.sha256,STOCK_HASH);
  assert.equal(state.editorDownloadUrls.length,2);
  byId("workflowBackSetup").click();
  byId("languageKorean").checked=true;
  byId("languageOriginal").checked=false;
  byId("languageKorean").dispatchEvent({type:"change"});
  state.release=SOLO;
  hooks.syncModeUi();
  await hooks.prepareWorkflow("save");
  assert.equal(state.editorDownloadUrls.length,0);
  assert.equal(state.workflowOutput,null);
  assert.equal(workerNamed("srwf-local-editor-build").last("PREPARE_SOURCE").descriptor.targetSize,SOLO.target.size);
 } finally {reset();}
});

test("F link: a pending F folder scan blocks standalone export and can be cancelled",async()=>{
 reset();
 const {NIGHTLY}=await openSoloNightlySession();
 let resolveFile;
 const delayed=new Promise(resolve=>{resolveFile=resolve;});
 try{
  picks.next.push(directory({kind:"file",name:"Track1.bin",getFile:()=>delayed}));
  byId("nightlyFChoiceOpen").click();
  await settle();
  assert.match(byId("nightlyFChoiceStatus").textContent,/찾고 있습니다/);
  assert.equal(byId("editorExportButton").disabled,true);
  assert.equal(byId("nightlyFChoiceCancel").hidden,false);
  byId("nightlyFChoiceCancel").click();
  assert.equal(byId("editorExportButton").disabled,false);
  const next=beginFLink(NIGHTLY);
  resolveFile(new SizedBlob(NIGHTLY.descriptor.donorSize,"Track1.bin"));
  await settle();
  assert.equal(next.worker.messages.filter(x=>x.type==="connect").length,1);
  assert.equal(state.editorBusy,true);
  assert.equal(byId("nightlyFChoiceOpen").disabled,true);
  next.worker.emit({type:"connected",job:next.job,sha256:NIGHTLY.target.sha256});
  assert.equal(byId("nightlyFChoiceOpen").textContent,"F 연동 해제");
 }finally{resolveFile(null);reset();}
});

test("a Nightly session hides the capacity check that would build a whole BIN", async () => {
 reset();
 await openSoloNightlySession();
 try {
  hooks.navigateWorkflow("save");
  assert.equal(byId("editorStorageBudget").hidden, true);
 } finally { reset(); }
});

// After a stop the progress is gone and only the make button is left, so the save card says what happened.
test("the save card says a build was stopped until a new build starts, a notice appears or the step is left", async () => {
 reset(); await openSession("patched", viewFor());
 try {
  hooks.navigateWorkflow("editor"); hooks.selectEditorTab("unit");
  const hp = hooks.EDITOR_UI.unit.form.querySelector('[data-editor-field="hp"]');
  const line = byId("workflowSaveStopped"), make = byId("workflowSaveButton");
  const editor = workerNamed("srwf-local-data-editor");
  const stop = (type) => editor.emit({type:"CANCELLED", jobId:editor.last(type).jobId});
  hooks.navigateWorkflow("save");
  assert.equal(line.hidden, true, "nothing has been stopped yet");

  make.click();
  assert.equal(state.editorOperation, "EXPORT");
  assert.equal(line.hidden, true);
  stop("EXPORT");
  assert.equal(line.hidden, false, "the stop is stated on the card");
  assert.notEqual(line.textContent.trim(), "");
  assert.equal(line.getAttribute("role"), "status");
  assert.equal(make.hidden, false);
  assert.equal(byId("editorProgressPanel").hidden, true);

  make.click();
  assert.equal(line.hidden, true, "a new build takes the line away");
  stop("EXPORT");
  assert.equal(line.hidden, false);

  byId("workflowBackEditor").click();
  assert.equal(state.workflowStage, "editor");
  assert.equal(line.hidden, true, "the line does not leave the step with the reader");
  hooks.navigateWorkflow("save");
  assert.equal(line.hidden, true, "and is not there on the way back");

  byId("editorStorageCheck").click();
  assert.equal(state.editorOperation, "PREFLIGHT");
  stop("PREFLIGHT");
  assert.equal(line.hidden, true, "a stopped capacity check is not a stopped build");

  make.click();
  stop("EXPORT");
  assert.equal(line.hidden, false);
  hp.value = "";
  make.click();
  assert.equal(byId("editorError").hidden, false);
  assert.equal(line.hidden, true, "a notice takes the line's place");
 } finally { reset(); }
});

// The capacity check is started from the list, below the buttons. Its progress is shown there, under the button that
// was pressed, so nothing above that button changes height; a build shows its progress first in the feedback block.
test("the capacity check shows its progress in the list, a build shows it in the feedback block", async () => {
 reset(); await openSession("patched", viewFor());
 try {
  hooks.navigateWorkflow("save");
  const panel = byId("editorProgressPanel"), slot = byId("editorStorageProgress"), feedback = byId("workflowSaveFeedback");
  const editor = workerNamed("srwf-local-data-editor");
  const stop = (type) => editor.emit({type:"CANCELLED", jobId:editor.last(type).jobId});
  assert.equal(slot.parentNode, byId("editorStorageBudget"));
  assert.equal(panel.parentNode, feedback);
  assert.equal(slot.hidden, true);

  byId("editorStorageCheck").click();
  assert.equal(state.editorOperation, "PREFLIGHT");
  assert.equal(panel.parentNode, slot, "the progress of the check is in the list");
  assert.equal(panel.hidden, false);
  assert.equal(slot.hidden, false);
  stop("PREFLIGHT");
  assert.equal(panel.parentNode, feedback, "and goes back when the check is over");
  assert.equal(feedback.children.indexOf(panel), 0, "to its place before the downloads and a notice");
  assert.equal(panel.hidden, true);
  assert.equal(slot.hidden, true);

  byId("workflowSaveButton").click();
  assert.equal(state.editorOperation, "EXPORT");
  assert.equal(panel.parentNode, feedback, "the progress of a build is above the buttons");
  assert.equal(panel.hidden, false);
  assert.equal(slot.hidden, true);
  stop("EXPORT");

  byId("editorStorageCheck").click();
  assert.equal(panel.parentNode, slot);
  byId("workflowBackEditor").click();
 } finally {
  reset();
  assert.equal(byId("editorProgressPanel").parentNode, byId("workflowSaveFeedback"), "a reset leaves the progress in the feedback block");
 }
});

test("a stopped F-linked build is stated on the save card as well", async () => {
 reset();
 try {
  const view = nativeView();
  Object.assign(view.units[0], {hp:2999, nightlyEditableFields:["hp"], nightlyStock:{hp:1000}});
  const {NIGHTLY} = await openSoloNightlySession(view);
  const {worker, job} = beginFLink(NIGHTLY);
  worker.emit({type:"connected", job, sha256:NIGHTLY.target.sha256});
  const line = byId("workflowSaveStopped");
  assert.equal(line.hidden, true, "connecting the F disc is not a build");
  byId("editorExportButton").click();
  assert.equal(state.workflowStage, "save");
  assert.equal(line.hidden, true);
  worker.emit({type:"cancelled", job:worker.last("export").job});
  assert.equal(line.hidden, false);
  assert.equal(byId("workflowSaveButton").hidden, false);
  byId("workflowSaveButton").click();
  assert.equal(line.hidden, true, "the next build takes the line away");
  worker.emit({type:"cancelled", job:worker.last("export").job});
 } finally { reset(); }
});
