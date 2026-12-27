import {WITH_F_CREDITS_SIZE,isLinkedSize,F_CREDITS_HASH,F_CREDITS_FOURTH_HASH,MENU_ONLY_HASH,MENU_ONLY_FOURTH_HASH} from './nightly-ending-layout.mjs?v=20261113-alicecopies1&h=a80d5868';
import {nightlySrw4IconId} from './editor-srw4-nightly-map.mjs?v=20261113-alicecopies1&h=635f74e8';
import {NIGHTLY_SRW4_ROWS,nightlySrw4Installed,nightlySrw4GrantsOnLoad,BROKEN_SRW4_HASH,LINKED_SRW4_HASH,SOLO_SRW4_HASH} from './nightly-srw4-profile.mjs?v=20261113-alicecopies1&h=798deb2b';
import {SOLO} from './nightly-solo-build.mjs?v=20261113-alicecopies1&h=5e0bf8d6';
import {SOLO_CUE_TRACKS,soloTargetStem} from './nightly-solo-cue.mjs?v=20261113-alicecopies1&h=73bf9804';
import {createAutoCarryoverUI} from './save-auto-carryover-ui.mjs?v=20261113-alicecopies1&h=080b965e';
import {holdsDigested,writeDigested} from './folder-write.mjs?v=20261113-alicecopies1&h=3c907202';
import {buildGameZip,buildSaveZip,publishedBinCrc32} from './save-zip.mjs?v=20261113-alicecopies1&h=4105dcb2';
import {probeLinkedNightlyDonor} from './nightly-donor.mjs?v=20261113-alicecopies1&h=e42f3d11';
import {VIDEO_ONLY_DONOR_FORMATS} from './patch-core-v3.mjs?v=20261113-alicecopies1&h=5220032b';
import * as provenFiles from './proven-files.mjs?v=20261113-alicecopies1&h=b4d3f786';
import {NIGHTLY} from './nightly-build.mjs?v=20261113-alicecopies1&h=762fbabe';
import {BUILDS_WITHOUT_UPDATE,chooseNightlyEditorFiles,nightlyBuildStem} from './nightly-linked-trust.mjs?v=20261113-alicecopies1&h=da48faae';
import {createBattlePreview} from './editor-battle-preview.mjs?v=20261113-alicecopies1&h=0ee37694';
import {createSaveNameAuthority} from './save-name-support.mjs?v=20261113-alicecopies1&h=c079b3de';
import {createSavePilotAuthority} from './save-pilot-support.mjs?v=20261113-alicecopies1&h=e3951a5c';
import {PUBLIC_EDITOR_FEATURES} from './editor-public-features.mjs?v=20261113-alicecopies1&h=2b81fdf6';
import {editorReviewSupport} from './editor-review-support.mjs?v=20261113-alicecopies1&h=5254269c';
import {createMiscExamples} from './editor-misc-examples.mjs?v=20261113-alicecopies1&h=a9fc870e';
import {decodeMapIcon} from './editor-map-icons.mjs?v=20261113-alicecopies1&h=4c8aee96';
import {exSBeamCloneIds,freshExSBeamCloneIds} from './editor-exs-beam-ui.mjs?v=20261113-alicecopies1&h=bf899f39';
import {planSrw4UnusedImport,breaksSrw4Set} from './editor-srw4-unused.mjs?v=20261113-alicecopies1&h=29f6f263';
import {captureSrw4Import,pendingSrw4Import,rollbackSrw4Import} from './editor-srw4-undo.mjs?v=20261113-alicecopies1&h=804f8c72';
import {decorateAlicePilot} from './editor-alice.mjs?v=20261113-alicecopies1&h=5e09df47';
import {aliceEditorRow} from './editor-alice-crew-data.mjs?v=20261113-alicecopies1&h=2e432af7';
import {createAliceCrewEditor} from './editor-alice-crew-ui.mjs?v=20261113-alicecopies1&h=29111440';
import {collectionEditorRow} from './editor-collection-unlock.mjs?v=20261113-alicecopies1&h=d075c136';
import {criticalValues,criticalChoices,criticalPercentLabel,criticalAppliedText} from './editor-critical-values.mjs?v=20261113-alicecopies1&h=792fa0b4';
import {createSrw4SourcePanel} from './editor-srw4-source-ui.mjs?v=20261113-alicecopies1&h=3296bfee';
import {createFCampaignSourcePanel,campaignCanonicalTracks,campaignDownloadCue,ingameCanonicalTracks,ingameDownloadCue} from './editor-v04-unsupported.mjs?v=20261113-alicecopies1&h=b6cee305';
import {ALICE_SEATS,aliceSeats,isAliceUnit} from './editor-alice-targets.mjs?v=20261113-alicecopies1&h=d8cbd27c';
import {connectDefaultAlice,cancelDefaultAlice} from './editor-alice-construction.mjs?v=20261113-alicecopies1&h=83a8ab6d';
import {leaveUnidentified} from './editor-migration.mjs?v=20261113-alicecopies1&h=85124e95';
import {createUnitUpgradeUI} from './editor-unit-upgrade-ui.mjs?v=20261113-alicecopies1&h=852bbbe3';
import {createEditorStorageUI} from './editor-storage-ui.mjs?v=20261113-alicecopies1&h=2d1859ea';
import {encodeEditorText,editorTextMetrics,nameMap} from './editor-text-codec.mjs?v=20261113-alicecopies1&h=24be7377';
import {validateScenarioDialogueText,validateScenarioDialoguePages,validateScenarioDialogueSpeaker,validateScenarioAfterDialogue} from './editor-scenario-dialogue.mjs?v=20261113-alicecopies1&h=1dcb1037';
import {afterDialogueText} from './editor-dialogue-sequence.mjs?v=20261113-alicecopies1&h=ee65a5a3';
import {createBattleTimeline} from './editor-battle-timeline.mjs?v=20261113-alicecopies1&h=a6bdbee8';
import {createWeaponNameControl} from './editor-name-control.mjs?v=20261113-alicecopies1&h=4530daef';
import {createWeaponDialogueSource} from './editor-weapon-dialogue-ui.mjs?v=20261113-alicecopies1&h=fe543c71';
import {UNUSED_UNIT_PRESETS,UNIT_CONSTRUCTION_VISIBLE_PRESETS,constructUnitRow,replaceUnitRow,cancelUnitConstruction,unitConstructionPreset,UNIT_CONCEPTS,planConceptUnitConstruction,planExSCruiserConstruction,planSCruiserConstruction,pruneConstructionWeaponClones} from './editor-unit-construction.mjs?v=20261113-alicecopies1&h=7258de91';
import {createWeaponCloneRow,cancelWeaponClone} from './editor-weapon-clone.mjs?v=20261113-alicecopies1&h=59839e3a';
import { createSaveEditor } from './save-ui.mjs?v=20261113-alicecopies1&h=25346670';
import { UNIT_WEAPON_FIELDS, isUnitWeaponField, pendingUnitWeapons,planUnitLoadouts } from './editor-loadout.mjs?v=20261113-alicecopies1&h=c6f7809f';
import { createUnitWeaponScroller } from './editor-loadout-ui.mjs?v=20261113-alicecopies1&h=a933ca58';
import {createUnitWeaponEditor} from './editor-unit-weapon-ui.mjs?v=20261113-alicecopies1&h=3e407035';
import { screenFieldLimit, screenFieldOverflows } from './editor-fields.mjs?v=20261113-alicecopies1&h=2d5a09c2';
import { unitsOfWeapon, weaponOwnership } from './editor-weapon-links.mjs?v=20261113-alicecopies1&h=561183bd';
import { requestEditorNotice } from './editor-notice.mjs?v=20261113-alicecopies1&h=24640298';
import { directoryForGame, editorDirectoryFromFiles, directDiscFiles, selectFolderDisc } from "./mixed-game-folder.mjs?v=20261113-alicecopies1&h=5227b069";
import { createEditorLayout, PHONE_LAYOUT_QUERY } from "./editor-layout.mjs?v=20261113-alicecopies1&h=59ab2f03";
import { createEntityArtwork } from './editor-entity-art.mjs?v=20261113-alicecopies1&h=58141442';
import { createSkillPagination } from "./editor-skill-pagination.mjs?v=20261113-alicecopies1&h=865661b7";
import { gameplayHelp, fieldHelp } from "./editor-help.mjs?v=20261113-alicecopies1&h=f759111f";
import { eventFlagInfo } from "./editor-event-flags.mjs?v=20261113-alicecopies1&h=13edb206";
import { animationChoices,animationDefaultPilot, createInlineAnimationPreview } from "./editor-animation.mjs?v=20261113-alicecopies1&h=a8167df5";
import {createPreviewResources} from './editor-preview-resources.mjs?v=20261113-alicecopies1&h=c8a8abd2';
import {
  canStep,
  filterRecords,
  navigationFor,
  normalizeSearch,
  positionLabel,
  scrollTopToReveal,
  stepPosition,
} from "./editor-list.mjs?v=20261113-alicecopies1&h=e9c622b3";
import {
  GRADE_CHOICES,
  TERRAIN_LABELS,
  TERRAIN_SCREEN_ORDER,
  WEAPON_GRADE_CHOICES,
  gradeVerification,
  joinWeaponTerrain,
  pilotGradeScreenCaveat,
  splitWeaponTerrain,
  weaponPositionVerification,
} from "./editor-grades.mjs?v=20261113-alicecopies1&h=25031ff9";
import {
  SKILL_LEVEL_MAX,
  SKILL_LEVEL_MIN,
  groupedSkillCatalog,
  isFlagGated,
  planSkillAdd,
  syncPilotExpansionBudget,
  removeSkill,
  replaceSkill,
  setLevel,
  skillCatalog,
  skillGroups,
  skillReplaceBlock,
  sameList as sameSkillList,
  skillDiff,
  skillSummary,
  SPIRIT_LEVEL_MAX,
  SPIRIT_LEVEL_MIN,
  SPIRIT_SLOTS,
  addSpirit,
  hasSpiritEditing,
  isSpiritLocked,
  pairRoom,
  removeSpirit,
  replaceSpirit,
  setSpiritLevel,
  spiritCatalog,
  spiritChangeCount,
  spiritOptions,
  spiritRemoveBlock,
  spiritSummary,
} from "./editor-skill-list.mjs?v=20261113-alicecopies1&h=30e83c63";
import {
  FACT_BADGE_LABELS,
  RULE_FACTS,
  WEAPON_REQUIRED_SKILL_EDIT_IDS,
  pilotSkillFamily as factsPilotSkillFamily,
  weakestBadge,
} from "./editor-facts.mjs?v=20261113-alicecopies1&h=a3a1ef0c";
import { LOCKED_UNIT_ABILITY_IDS } from "./editor-locks.mjs?v=20261113-alicecopies1&h=e7731e88";
import { canAddUnitAbilityAt, unitAbilityRemoval } from "./editor-unit-abilities.mjs?v=20261113-alicecopies1&h=fe674067";
import { sha256Hex } from "./sha256.mjs?v=20261113-alicecopies1&h=0962fecf";
import { createEditorChanges, fieldTitle, skipReason } from "./editor-changes.mjs?v=20261113-alicecopies1&h=d099425d";
import { createTerrainEditor } from "./editor-terrain-ui.mjs?v=20261113-alicecopies1&h=3a3a5109";
import { TERRAIN_LABELS as MAP_TERRAIN_LABELS } from "./editor-terrain.mjs?v=20261113-alicecopies1&h=debf0f56";
import { createCostEditor } from "./editor-cost-ui.mjs?v=20261113-alicecopies1&h=bbae54eb";
import { createRewardEditor } from "./editor-reward-ui.mjs?v=20261113-alicecopies1&h=a1a79072";
import { additionTexts, bringsAdditions, countAdditions, nightlyRoomText } from "./nightly-limits.mjs?v=20261113-alicecopies1&h=65a0d29a";
import { buildSessionRequest, outputSwitchKey, outputSwitchRows, prepareSessionRows, sessionFieldsFor } from "./editor-session-rows.mjs?v=20261113-alicecopies1&h=5638b7f4";
import { createScenarioModel } from "./editor-scenario-model.mjs?v=20261113-alicecopies1&h=438a45ab";
import { createScenarioEditor } from "./editor-scenario-ui.mjs?v=20261113-alicecopies1&h=a456b73f";
import { createEditorSearchTools } from "./editor-search-tools.mjs?v=20261113-alicecopies1&h=3c3c4c53";
import { findPatchedEditorImage } from "./editor-directory.mjs?v=20261113-alicecopies1&h=cffc1e63";
import { normalizeSelectedSource, normalizeSourceDirectory, discSetForExpectedSize } from "./disc-source.mjs?v=20261113-alicecopies1&h=d4fa8d62";
import {
  FONT_REVISIONS,
  fontPreviewSrc,
  fontReleaseIdentity,
  groupFontReleases as groupPublicFontReleases,
  pickFontPreviewSample,
  selectFontRelease,
} from "./font-revisions.mjs?v=20261113-alicecopies1&h=551a197d";
import {
  getPatchNotesForRelease,
  isSummaryOnlyPatchNotesRelease,
  isSafePatchNoteAssetPath,
} from "./release-notes.mjs?v=20261113-alicecopies1&h=12a3bb69";

const STATIC_ASSET_REVISION = "20261113-alicecopies1";
const FONT_PREVIEW_SAMPLE = pickFontPreviewSample();
const RELEASE_INDEX_URL = new URL("../manifest/releases.json", import.meta.url);
const SITE_ROOT_URL = new URL("../", RELEASE_INDEX_URL);
const INDEX_SCHEMA = "srwf-kor.public-release-index.v2";
const RELEASE_SCHEMA = "srwf-kor.public-release.v1";
const PATCH_FORMAT = "srwf.sparse-byte-delta.v1";
const PATCH_FORMAT_V2 = "srwf.sparse-byte-delta.v2";
const PROJECT_ID = "srwf-kor-v5";
const ACCEPTED = "ACCEPTED";
const NO_ACCEPTED_RELEASE = "NO_ACCEPTED_RELEASE";
const HAS_ACCEPTED_RELEASE = "HAS_ACCEPTED_RELEASE";
const INDEX_SCHEMA_REFERENCE = "../schemas/releases.schema.json";
const MAX_MANIFEST_BYTES = 1024 * 1024;
const MANIFEST_FETCH_TIMEOUT_MS = 10_000;
const MIN_PATCH_BYTES = 101;
const MAX_PATCH_BYTES = 80 * 1024 * 1024;
const MIN_PATCH_BODY_BYTES = 45;
const MAX_PATCH_BODY_BYTES = 128 * 1024 * 1024;
const MAX_PATCH_RECORDS = 2_000_000;
const MIN_RECORD_BODY_BYTES = 45;
// 지원 형식 표. v1 행의 값은 기존 상수 그대로다. v2는 결과가 고정 원본보다 클 때만
// 쓰며(크기가 같으면 v1), 최소 레코드가 LITERAL 14 B이고 헤더가 128 B다.
const SUPPORTED_PATCH_FORMATS = new Map([
  [PATCH_FORMAT, Object.freeze({
    minPatchBytes: MIN_PATCH_BYTES,
    minPatchBodyBytes: MIN_PATCH_BODY_BYTES,
    minRecordBodyBytes: MIN_RECORD_BODY_BYTES,
  })],
  [PATCH_FORMAT_V2, Object.freeze({
    minPatchBytes: 129,
    minPatchBodyBytes: 14,
    minRecordBodyBytes: 14,
  })],
]);
const CD_SECTOR_BYTES = 2352;
const MAX_V2_GROWTH_BYTES = 64 * 1024 * 1024;
// 74분 CD-R 한 장(333,000 섹터, 783,216,000 B)을 넘는 결과는 받지 않는다.
const MAX_V2_TARGET_SECTORS = 333_000;
const SHA256_PATTERN = /^[0-9a-f]{64}$/;
const BIN_FILENAME_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._-]*\.bin$/;
const CUE_FILENAME_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._-]*\.cue$/;
const PINNED_STOCK_PROFILES = new Map([
  ["saturn-jp-stock-track01-mode1-2352-c198a930", Object.freeze({
    gameId: "srwf-f",
    id: "saturn-jp-stock-track01-mode1-2352-c198a930",
    size: 578512032,
    sha256: "c198a93007d46161abe769b6f579f01cae89e23737c0a2ff38ec314d43b3adf8",
    sectorCount: 245966,
    sectorSize: 2352,
    userDataOffset: 16,
    userDataSize: 2048,
    track: "TRACK 01 MODE1/2352",
  })],
  ["saturn-jp-stock-track01-mode1-2352-ff7192ab", Object.freeze({
    gameId: "srwf-final",
    id: "saturn-jp-stock-track01-mode1-2352-ff7192ab",
    size: 520408224,
    sha256: "ff7192abc112d5c969a0e236f5061fc6853234eedc350525c46c0548c57dfbdb",
    sectorCount: 221262,
    sectorSize: 2352,
    userDataOffset: 16,
    userDataSize: 2048,
    track: "TRACK 01 MODE1/2352",
  })],
]);
const PUBLIC_GAME_IDS = new Set(["srwf-f", "srwf-final"]);
/* 완결편도 이제 승인된 v0.1 a/b/c를 패처에서 선택할 수 있다. */
const HIDDEN_GAME_IDS = new Set();
const isSelectableGame = (game) => !HIDDEN_GAME_IDS.has(game.id);
const SOURCE_SUPPORT_COPY = new Map([
  ["srwf-f", Object.freeze({
    gameLabel: "슈퍼로봇대전 F",
    stockLabel: "세가 새턴 일본판 Rev. B",
    imageSize: "579 MB",
  })],
  ["srwf-final", Object.freeze({
    gameLabel: "슈퍼로봇대전 F 완결편",
    stockLabel: "세가 새턴 일본판 Rev. A",
    imageSize: "520 MB",
  })],
]);
const GENERIC_SOURCE_SUPPORT_COPY = Object.freeze({
  gameLabel: "선택한 게임",
  stockLabel: "검증된 세가 새턴 일본판",
  imageSize: "520~579 MB",
});

const elements = {
  compatibilityBadge: byId("compatibilityBadge"),
  gameSelect: byId("gameSelect"),
  releaseSelect: byId("releaseSelect"),
  fontSelector: byId("fontSelector"),
  fontSelect: byId("fontSelect"),
  fontPreview: byId("fontPreview"),
  fontHelp: byId("fontHelp"),
  releaseRegion: byId("releaseRegion"),
  workflowPatchHeading: byId("release-heading"),
  releaseState: byId("releaseState"),
  patchNotesToggle: byId("patchNotesToggle"),
  patchNotesVersion: byId("patchNotesVersion"),
  patchNotesCount: byId("patchNotesCount"),
  patchNotesDialog: byId("patchNotesDialog"),
  patchNotesKicker: byId("patchNotesKicker"),
  patchNotesHeading: byId("patchNotesHeading"),
  patchNotesSummary: byId("patchNotesSummary"),
  patchNotesBody: byId("patchNotesBody"),
  patchNotesList: byId("patchNotesList"),
  patchNotesNavigation: byId("patchNotesNavigation"),
  patchNotesPrevious: byId("patchNotesPrevious"),
  patchNotesNext: byId("patchNotesNext"),
  patchNotesFooter: byId("patchNotesFooter"),
  patchNotesClose: byId("patchNotesClose"),
  patchImageDialog: byId("patchImageDialog"),
  patchImageHeading: byId("patchImageHeading"),
  patchImageClose: byId("patchImageClose"),
  patchImageZoom: byId("patchImageZoom"),
  patchImageStage: byId("patchImageStage"),
  patchImageContent: byId("patchImageContent"),
  sourceProfile: byId("sourceProfile"),
  targetName: byId("targetName"),
  publishedAt: byId("publishedAt"),
  sourceButton: byId("sourceButton"),
  sourceButtonText: byId("sourceButtonText"),
  sourceHelp: byId("sourceHelp"),
  sourceRegion: byId("sourceRegion"),
  sourceState: byId("sourceState"),
  sourceSelection: byId("sourceSelection"),
  sourceName: byId("sourceName"),
  sourceMeta: byId("sourceMeta"),
  sourceCheck: byId("sourceCheck"),
  patchRegion: byId("patchRegion"),
  applyState: byId("applyState"),
  patchButton: byId("patchButton"),
  patchButtonText: byId("patchButtonText"),
  patchButtonIcon: byId("patchButtonIcon"),
  redownloadAction: byId("redownloadAction"),
  redownloadHelp: byId("redownloadHelp"),
  redownloadButton: byId("redownloadButton"),
  redownloadButtonText: byId("redownloadButtonText"),
  cancelButton: byId("cancelButton"),
  applyHint: byId("applyHint"),
  progressPanel: byId("progressPanel"),
  progressKicker: byId("progressKicker"),
  progressTitle: byId("progressTitle"),
  progressPercent: byId("progressPercent"),
  progressBar: byId("progressBar"),
  progressDetail: byId("progressDetail"),
  errorPanel: byId("errorPanel"),
  errorTitle: byId("errorTitle"),
  errorMessage: byId("errorMessage"),
  successPanel: byId("successPanel"),
  successTitle: byId("successTitle"),
  successMessage: byId("successMessage"),
  cueAction: byId("cueAction"),
  cueButton: byId("cueButton"),
  cueStatus: byId("cueStatus"),
  downloadActions: byId("downloadActions"),
  downloadBinLink: byId("downloadBinLink"),
  downloadCueLink: byId("downloadCueLink"),
  downloadHelp: byId("downloadHelp"),
  patchWorkspace: byId("patchWorkspace"),
  patchFeedback: byId("patchFeedback"),
  modePatchButton: byId("modePatchButton"),
  modeEditorButton: byId("modeEditorButton"),
  modeSummary: byId("modeSummary"),
  originLine: byId("originLine"),
  setupToggle: byId("setupToggle"),
  setupToggleText: byId("setupToggleText"),
  setupToggleShort: byId("setupToggleShort"),
  releaseDetected: byId("releaseDetected"),
  detectedValue: byId("detectedValue"),
  detectedLabel: byId("detectedLabel"),
  detectedNote: byId("detectedNote"),
  sourceFeedback: byId("sourceFeedback"),
  sourceWait: byId("sourceWait"),
  sourceError: byId("sourceError"),
  sourceErrorTitle: byId("sourceErrorTitle"),
  sourceErrorMessage: byId("sourceErrorMessage"),
  editorState: byId("editorState"),
  editorFeedback: byId("editorFeedback"),
  editorProgressPanel: byId("editorProgressPanel"),
  editorProgressTitle: byId("editorProgressTitle"),
  editorProgressPercent: byId("editorProgressPercent"),
  editorProgressBar: byId("editorProgressBar"),
  editorProgressDetail: byId("editorProgressDetail"),
  editorCancelButton: byId("editorCancelButton"),
  editorError: byId("editorError"),
  editorRegion: byId("editorRegion"),
  editorWorkspace: byId("editorWorkspace"),
  unitTabButton: byId("unitTabButton"),
  pilotTabButton: byId("pilotTabButton"),
  weaponTabButton: byId("weaponTabButton"),
  terrainTabButton: byId("terrainTabButton"),
  terrainEditorPanel: byId("terrainEditorPanel"),
  rewardTabButton: byId("rewardTabButton"),
  rewardEditorPanel: byId("rewardEditorPanel"),
  scenarioTabButton: byId("scenarioTabButton"),
  scenarioEditorPanel: byId("scenarioEditorPanel"),
  miscTabButton: byId("miscTabButton"),
  miscEditorPanel: byId("miscEditorPanel"),
  unitEditorPanel: byId("unitEditorPanel"),
  pilotEditorPanel: byId("pilotEditorPanel"),
  weaponEditorPanel: byId("weaponEditorPanel"),
  unitSearch: byId("unitSearch"),
  pilotSearch: byId("pilotSearch"),
  weaponSearch: byId("weaponSearch"),
  unitRecordList: byId("unitRecordList"),
  pilotRecordList: byId("pilotRecordList"),
  weaponRecordList: byId("weaponRecordList"),
  unitListCount: byId("unitListCount"),
  pilotListCount: byId("pilotListCount"),
  weaponListCount: byId("weaponListCount"),
  unitPrevButton: byId("unitPrevButton"),
  unitNextButton: byId("unitNextButton"),
  unitPosition: byId("unitPosition"),
  pilotPrevButton: byId("pilotPrevButton"),
  pilotNextButton: byId("pilotNextButton"),
  pilotPosition: byId("pilotPosition"),
  weaponPrevButton: byId("weaponPrevButton"),
  weaponNextButton: byId("weaponNextButton"),
  weaponPosition: byId("weaponPosition"),
  unitWeaponList: byId("unitWeaponList"),
  unitWeaponNote: byId("unitWeaponNote"),
  unitWeaponSearch: byId("unitWeaponSearch"),
  unitWeaponToolbar: byId('unitWeaponToolbar'), unitWeaponAddChoice: byId('unitWeaponAddChoice'), unitWeaponAddButton: byId('unitWeaponAddButton'),
  unitWeaponTotal: byId("unitWeaponTotal"),
  unitWeaponPageCount: byId("unitWeaponPageCount"),
  weaponOwnerList: byId("weaponOwnerList"),
  weaponOwnerNote: byId("weaponOwnerNote"),
  weaponOwnerCount: byId("weaponOwnerCount"),
  unitTerrainGrid: byId("unitTerrainGrid"),
  pilotTerrainGrid: byId("pilotTerrainGrid"),
  weaponTerrainGrid: byId("weaponTerrainGrid"),
  unitTerrainHeading: byId("unitTerrainHeading"),
  pilotTerrainHeading: byId("pilotTerrainHeading"),
  weaponTerrainHeading: byId("weaponTerrainHeading"),
  unitStatsHeading: byId("unitStatsHeading"),
  pilotStatsHeading: byId("pilotStatsHeading"),
  pilotMentalCommands: byId("pilotMentalCommands"),
  pilotSpiritRoom: byId("pilotSpiritRoom"),
  unitSpecialAbilities: byId("unitSpecialAbilities"),
  unitFlagToggle: byId("unitFlagToggle"),
  pilotRuntimeSkills: byId("pilotRuntimeSkills"),
  pilotSkillScheduleButton: byId("pilotSkillScheduleButton"),
  pilotSkillDialog: byId("pilotSkillDialog"),
  pilotSkillDialogTitle: byId("pilotSkillDialogTitle"),
  pilotSkillDialogNote: byId("pilotSkillDialogNote"),
  pilotSkillDialogClose: byId("pilotSkillDialogClose"),
  pilotSkillSchedule: byId("pilotSkillSchedule"),
  pilotSkillPager: byId("pilotSkillPager"),
  pilotSkillPrevious: byId("pilotSkillPrevious"),
  pilotSkillNext: byId("pilotSkillNext"),
  pilotSkillPagePosition: byId("pilotSkillPagePosition"),
  pilotSkillStatus: byId("pilotSkillStatus"),
  pilotSkillWarning: byId("pilotSkillWarning"),
  pilotSkillAdd: byId("pilotSkillAdd"),
  pilotSkillAddSelect: byId("pilotSkillAddSelect"),
  pilotSkillAddRank: byId("pilotSkillAddRank"),
  pilotSkillAddRankField: byId("pilotSkillAddRankField"),
  pilotSkillAddTarget: byId("pilotSkillAddTarget"),
  pilotSkillReplaceTitle: byId("pilotSkillReplaceTitle"),
  pilotSkillAddLevel: byId("pilotSkillAddLevel"),
  pilotSkillAddButton: byId("pilotSkillAddButton"),
  pilotSkillAddHint: byId("pilotSkillAddHint"),
  pilotSkillRevertButton: byId("pilotSkillRevertButton"),
  weaponStatsHeading: byId("weaponStatsHeading"),
  unusedToggle: byId("unusedToggle"),
  unusedToggleLabel: byId("unusedToggleLabel"),
  unusedToggleText: byId("unusedToggleText"),
  editorRecordNotice: byId("editorRecordNotice"),
  unitStatsForm: byId("unitStatsForm"),
  pilotStatsForm: byId("pilotStatsForm"),
  weaponStatsForm: byId("weaponStatsForm"),
  editorExportButton: byId("editorExportButton"),
  workflowOpenEditor: byId("workflowOpenEditor"),
  workflowOpenEditorDesc: byId("workflowOpenEditorDesc"),
  saveEditorAction: byId("saveEditorAction"),
  saveEditorOpenDesc: byId("saveEditorOpenDesc"),
  workflowSkipEditor: byId("workflowSkipEditor"),
  workflowSkipEditorDesc: byId("workflowSkipEditorDesc"),
  workflowStatusStrip: byId("workflowStatusStrip"),
  workflowSessionBrief: byId("workflowSessionBrief"),
  workflowEntryDetails: byId("workflowEntryDetails"),
  workflowEntryOrigin: byId("workflowEntryOrigin"),
  workflowSaveRegion: byId("workflowSaveRegion"),
  workflowSaveSummary: byId("workflowSaveSummary"),
  workflowSaveButton: byId("workflowSaveButton"),
  editorStorageBudget:byId('editorStorageBudget'),
  editorStorageCheck:byId('editorStorageCheck'),
  workflowFolderSave: byId("workflowFolderSave"),
  workflowFolderStatus: byId("workflowFolderStatus"),
  workflowSaveStopped: byId("workflowSaveStopped"),
  workflowSaveFeedback: byId("workflowSaveFeedback"),
  editorStorageProgress: byId("editorStorageProgress"),
  workflowBackEditor: byId("workflowBackEditor"),
  workflowBackSetup: byId("workflowBackSetup"),
  languageKorean: byId("languageKorean"),
  languageOriginal: byId("languageOriginal"),
  workflowLanguageNote: byId("workflowLanguageNote"),
  workflowLanguage: byId("workflowLanguage"),
  workflowPatchState: byId("workflowPatchState"),
  workflowEditorHeading: byId("editor-entry-heading"),
  workflowSaveHeading: byId("workflow-save-heading"),
  workflowDetectedSummary: byId("workflowDetectedSummary"),
  workflowEditorFacts: byId("workflowEditorFacts"),
  workflowUnitCount: byId("workflowUnitCount"),
  workflowPilotCount: byId("workflowPilotCount"),
  workflowWeaponCount: byId("workflowWeaponCount"),
  editorDownloadActions: byId("editorDownloadActions"),
  editorDownloadBinLink: byId("editorDownloadBinLink"),
  editorDownloadCueLink: byId("editorDownloadCueLink"),
  editorDownloadZipLink: byId("editorDownloadZipLink"),
  workflowOutputMethods: byId("workflowOutputMethods"),
  editorDownloadSummary: byId("editorDownloadSummary"),
  workflowCopyHash: byId("workflowCopyHash"),
  unitPreviewImage: byId("unitPreviewImage"),
  unitPreviewCaption: byId("unitPreviewCaption"),
  pilotPreviewImage: byId("pilotPreviewImage"),
  pilotPreviewCaption: byId("pilotPreviewCaption"),
  pilotHeroLinks: byId("pilotHeroLinks"),
  pilotHeroLinksTitle: byId("pilotHeroLinksTitle"),
  pilotHeroTargets: byId("pilotHeroTargets"),
  pilotHeroLinksNote: byId("pilotHeroLinksNote"),
  pilotHeroReturnButton: byId("pilotHeroReturnButton"),
  liveRegion: byId("liveRegion"),
};

const workflowSaveIntro = byId("workflowSaveIntro");
const standardSaveIntro = workflowSaveIntro.textContent;
const nightlySaveIntro = "원본은 유지되며 저장한 BIN을 다시 열어 이어서 편집합니다.";
const scalarNightlySaveIntro = "원본은 유지되며 저장한 BIN을 다시 열어 이어서 편집합니다.";

// The editor's folder card. In editor mode it takes the place of the patcher's folder card (same position, same shape, one
// button, one folder picker); only the wording differs. It has its own nodes so that a patch job that is still running while
// the editor is shown never writes into what the editor card displays.
const EDITOR_SOURCE = Object.freeze({
  region: byId("editorSourceRegion"),
  state: byId("editorSourceState"),
  help: byId("editorSourceHelp"),
  button: byId("editorSourceButton"),
  buttonText: byId("editorSourceButtonText"),
  selection: byId("editorSourceSelection"),
  name: byId("editorSourceName"),
  meta: byId("editorSourceMeta"),
  check: byId("editorSourceCheck"),
  feedback: byId("editorSourceFeedback"),
  wait: byId("editorSourceWait"),
  error: byId("editorSourceError"),
  errorTitle: byId("editorSourceErrorTitle"),
  errorMessage: byId("editorSourceErrorMessage"),
});
// B30: an image an older editor saved over a longer accepted TSR stream keeps
// that stream's leftover bytes. The core verifies them only against the user's
// own exact base image (never bundled digests), so INSPECT can ask for it.
const EDITOR_TAIL_REFERENCE = (() => {
  const picker = document.createElement("label");
  picker.className = "record-tool";
  picker.id = "editorTailReferencePicker";
  picker.hidden = true;
  picker.append("같은 버전의 편집 전 BIN 선택");
  const file = document.createElement("input");
  file.type = "file";
  file.id = "editorTailReferenceFile";
  file.accept = ".bin";
  file.setAttribute("aria-label", "편집 전 기준 BIN 선택");
  picker.append(file);
  EDITOR_SOURCE.feedback.append(picker);
  return Object.freeze({ picker, file });
})();
let pendingTailReference = null;
EDITOR_TAIL_REFERENCE.file.addEventListener("change", () => {
  const reference = EDITOR_TAIL_REFERENCE.file.files?.[0];
  const pending = pendingTailReference;
  EDITOR_TAIL_REFERENCE.file.value = "";
  if (!reference || !pending || state.editorBusy) return;
  pendingTailReference = null;
  EDITOR_TAIL_REFERENCE.picker.hidden = true;
  beginEditorInspection(pending.imageBlob, {...pending.options, tailReferenceBlob: reference});
});
// The editor's third card: what the editor does, and which file kinds start it how.
const EDITOR_ENTRY = Object.freeze({
  region: byId("editorEntryRegion"),
  state: byId("editorEntryState"),
  note: byId("editorEntryNote"),
});

// Refit disc artwork when its panel changes size or a tab becomes visible.
if (typeof ResizeObserver === "function") {
  const previewResizeObserver = new ResizeObserver((entries) => {
    for (const { target } of entries) {
      const canvas = target.querySelector("canvas");
      if (canvas && !canvas.hidden) sizeEditorGameImage(canvas, canvas.width, canvas.height);
    }
  });
  for (const canvas of [elements.unitPreviewImage, elements.pilotPreviewImage]) {
    const panel = canvas.closest(".editor-visual");
    if (panel) previewResizeObserver.observe(panel);
  }
}

const workflowZones = new Map(
  [...document.querySelectorAll("[data-workflow-zone]")].map((node) => [node.dataset.workflowZone, node]),
);
const WORKFLOW_ZONE_STATES = Object.freeze([
  "is-pending",
  "is-active",
  "is-busy",
  "is-complete",
  "is-prepared",
  "is-verifying",
  "is-error",
]);

// 원본을 아직 고르지 않았거나 다시 골라야 할 때의 기본 안내.
const SOURCE_BUTTON_LABEL = "원본 폴더 선택";
const SOURCE_WAIT_APPLY_HINT = "데스크톱은 원본 폴더에 새 BIN/CUE를 만들고, 모바일은 검증 후 다운로드를 준비합니다.";
// 같은 이름의 결과가 폴더에 있어 쓰지 않았을 때. 패치 실행은 그 파일을 옮긴 뒤에만 새로 만든다.
const OUTPUT_CONFLICT_APPLY_HINT = "기존 파일을 다른 폴더로 옮기면 새로 만들 수 있습니다.";

// Optional Final output fixes (see the output-switch listeners below).
const OUTPUT_SWITCH_KEYS=Object.freeze(['dictionaryPortraits','titleLogo']);
const OUTPUT_SWITCH_IDS=Object.freeze({dictionaryPortraits:'dictionaryPortrait',titleLogo:'titleLogo'});
// Until then an edited BIN goes by a name of its own (editor-provenance.mjs), which is the hash of no file; one that is
// saved as it was opened keeps the name its blocks gave it.
const isLocalImageId = (value) => /^(?:0{32}[0-9a-f]{32}|b10cb10c[0-9a-f]{56})$/.test(value);
let outputHashJob = null;
const state = {
  // 한글 패치가 기본이다. 에디터는 같은 게임·버전·폰트 선택을 쓰지만 자기 폴더 카드와 세션을 따로 가진다.
  // 모드 막대는 보기 전환일 뿐이라 어느 쪽 상태도 전환으로 지워지지 않는다.
  mode: "editor",
  // applyPatch가 폴더 권한·출력 파일을 기다리는 동안 켜진다.
  applyStarting: false,
  workflowStage: "setup",
  workflowDestination: null,
  workflowSetupReturnTarget: null,
  workflowStockSelection: null,
  workflowBaseKind: "korean",
  workflowDirectOutput: false,
  workflowOutput: null,
  workflowZipController: null,
  workflowSourceHandles: [],
  workflowCompanionHandles: [],
  editorSourceFallback: null,
  workflowSaving: false,
  editorSetupOpen: false,
  editorDisc: null,
  editorCueTracks: null,
  editorCanonicalSize: null,
  editorIngame: null,
  editorFCampaign: null,
  editorFCampaignOriginal: false,
  // 열린 세션의 출발점: "stock"(정품 원본에 한글패치를 적용) | "patched"(패치본 BIN: 공개 패치본 또는 내 수정본) | null.
  editorOrigin: null,
  editorProvenance: null,
  editorNightlyFull: false,
  editorNightlySrw4: false,
  editorLinkedDisc: false,
  editorBaseReleaseId: null,
  // 에디터가 만들거나 여는 최신 공개 패치. 패치 화면의 선택이 최신 계열이면 그 릴리스 그대로다.
  editorRelease: null,
  editorReleaseCache: new Map(),
  // 에디터 폴더 카드의 상태: idle | working | ready | error. 오류는 그 카드 안에만 보인다.
  editorSource: { status: "idle", name: "", meta: "", failure: null },
  // 정품 원본으로 보이는 폴더를 열 때 쓰는 전용 패치 작업 스레드(원본 확인 → 한글패치 적용). 한글 패치 화면의 작업 스레드와 따로 둔다.
  editorBuild: null,
  editorBuildWorker: null,
  // 폴더를 고른 뒤의 확인·준비 작업이 돌고 있는지(진행 막대가 에디터 폴더 카드 안에 보인다).
  editorActive: false,
  editorInspectContext: null,
  editorTailReferenceBlob: null,
  editorScan: null,
  progressOwner: "patch",
  fileSystemSupported: detectFileSystemSupport(),
  availability: "loading",
  games: new Map(),
  selectedGameId: null,
  stockProfiles: new Map(),
  releaseRows: [],
  visibleReleaseRows: [],
  release: null,
  releaseLoadSequence: 0,
  patchNotesReleaseId: null,
  renderedPatchNotesReleaseId: null,
  sourceHandle: null,
  sourceHandles: [],
  sourceFile: null,
  sourceFormat: null,
  sourcePrepared: false,
  preparationToken: null,
  outputHandle: null,
  cueHandle: null,
  outputDirectoryHandle: null,
  outputMode: null,
  downloadFallbackReady: false,
  downloadPlan: null,
  downloadArtifacts: null,
  patchCompleted: false,
  // 데스크톱에서 원본 폴더에 검증된 BIN을 저장했다. 이 원본·릴리스로는 폴더에 다시
  // 쓰지 않고, 같은 결과는 브라우저 다운로드로만 다시 받는다.
  directoryOutputSaved: false,
  directoryCueSaved: false,
  // 같은 이름의 결과가 폴더에 이미 있어 쓰지 않았다. 덮어쓰지 않고 다운로드를 권한다.
  outputNameConflict: false,
  // 원본 폴더에 같은 이름의 기존 결과가 있다({ bin, cue }: "present" | "empty" | "unknown" | "absent").
  // 다운로드를 시작해도 남아, 받은 파일을 원본 폴더 밖에 두고 기존 파일은 지우지 않게
  // 안내한다. 안내는 폴더에 실제로 있는 파일만 부른다.
  existingFolderOutput: null,
  // 폴더를 그대로 둔 채 받던 다운로드가 실패했다. 오류 안내가 폴더 상태를 말하므로
  // 버튼 옆 안내는 버튼이 할 일만 말한다.
  folderDownloadFailed: false,
  // 검증된 BIN은 폴더에 저장했지만 CUE 자동 저장이 실패했다. 폴더 상태는 오류 안내나
  // 중단 안내가 말하므로 버튼 옆 안내는 버튼이 할 일만 말한다.
  cueSaveFailed: false,
  // 데스크톱에서 원본 폴더에 쓰지 못해 다운로드로 바꿨다. 권한이 막혀 폴더 목록을 읽지
  // 못했다면 앞서 저장한 결과가 폴더에 있어도 알 수 없으므로, 받은 두 파일은 원본 폴더
  // 밖에 두게 하고 이전 파일을 지우라고 하지 않는다.
  desktopDownloadFallback: false,
  // 폴더 저장 뒤 원본 준비만 풀려 "다운로드로 다시 받기"가 원본 준비부터 다시 하는 중이다.
  // 준비가 끝나면 폴더를 건드리지 않는 다운로드 만들기로 바로 이어간다.
  redownloadAfterPrepare: false,
  cueSaving: false,
  cueSaveSequence: 0,
  editorWorker: null,
  editorBusy: false,
  editorChangeCount: 0,
  editorJobId: null,
  editorCancelJobId: null,
  editorOperation: null,
  editorExportCancelling: false,
  editorSequence: 0,
  editorPreviewSequence: 0,
  editorPreviewRequests: { unit: null, pilot: null },
  editorSessionToken: null,
  editorGameId: null,
  editorTargetHash: null,
  webPortInput: null,
  editorUnits: [],
  editorPilots: [],
  editorWeapons: [],
  editorTerrains: [],
  editorRewards: [],
  editorCollectionRows: [],
  editorDebugRows: [],
  editorCriticalRows: [],
  editorBeamRows: [],
  editorBeamSupported: false,
  editorBeamExplicit: false,
  editorBeamSeenFresh: [],
  editorAliceRows: [],
  editorAliceRecorded: false,
  editorAliceSeated: [],
  editorAliceHeld: false,
  editorAliceSource: null,
  editorCollectionUnlock: false,
  editorCollectionUnlockOriginal: false,
  // Optional Final output fixes; the change list and the presets show them
  // with the collections (outputSwitchRows).
  editorOutputSwitches: {dictionaryPortraits:null,titleLogo:null},
  editorUpgradeCosts: [],
  editorScenario: createScenarioModel(),
  editorPartNames: [],
  editorSaveTitles: [],
  editorUnitAbilityNames: [],
  editorPilotAbilityNames: [],
  // 탭마다 고른 레코드 번호, 지금 목록(검색·미사용 토글 반영)에 보이는 번호들, 좁은 화면의 구역.
  editorSelected: { unit: null, pilot: null, weapon: null },
  editorVisible: { unit: [], pilot: [], weapon: [] },
  editorPage: { unit: "main", pilot: "main", weapon: "main" },
  editorHeroOrigin: null,
  // 기체 특수능력의 조건 플래그 번호 칸은 거의 항상 0이라 기본은 접어 두고, 0이 아닌 값이 있으면 저절로 보인다.
  unitFlagsOpen: false,
  editorTab: "unit",
  editorGlyphSource:null,editorGlyphBaseHash:null,editorGlyphSeed:[],editorGlyphEntries:[],editorGlyphMap:new Map(),editorGlyphRows:[],editorGlyphExplicit:'',editorGlyphReserved:new Set(),editorSaveNameTexts:new Map(),editorGlyphNotice:'',
  editorEditRevision: 0,
  editorExportedRevision: 0,
  showUnused: { unit: false, pilot: false, weapon: false },
  editorPilotAliases: [],
  editorDownloadUrls: [],
  worker: null,
  busy: false,
  operation: null,
  jobId: null,
};

const EDITOR_TYPES = Object.freeze(["unit", "pilot", "weapon"]);
// 목록의 <div role="option"> 노드와 번호로 찾는 행 표. 세션이 바뀔 때마다 다시 만든다.
const optionNodes = { unit: new Map(), pilot: new Map(), weapon: new Map() };
const rowIndexMaps = { unit: new Map(), pilot: new Map(), weapon: new Map() };
const listNeedsBuild = { unit: false, pilot: false, weapon: false };
const EDITOR_UI = Object.freeze({
  unit: Object.freeze({
    panel: elements.unitEditorPanel, search: elements.unitSearch, list: elements.unitRecordList,
    count: elements.unitListCount, heading: elements.unitStatsHeading, position: elements.unitPosition,
    prev: elements.unitPrevButton, next: elements.unitNextButton, form: elements.unitStatsForm,
    noun: "기체", counter: "대", fallbackTitle: "기체",
  }),
  pilot: Object.freeze({
    panel: elements.pilotEditorPanel, search: elements.pilotSearch, list: elements.pilotRecordList,
    count: elements.pilotListCount, heading: elements.pilotStatsHeading, position: elements.pilotPosition,
    prev: elements.pilotPrevButton, next: elements.pilotNextButton, form: elements.pilotStatsForm,
    noun: "파일럿", counter: "명", fallbackTitle: "파일럿",
  }),
  weapon: Object.freeze({
    panel: elements.weaponEditorPanel, search: elements.weaponSearch, list: elements.weaponRecordList,
    count: elements.weaponListCount, heading: elements.weaponStatsHeading, position: elements.weaponPosition,
    prev: elements.weaponPrevButton, next: elements.weaponNextButton, form: elements.weaponStatsForm,
    noun: "무기", counter: "개", fallbackTitle: "무기",
  }),
});

const TERRAIN_NAMES = Object.freeze({ air: "공중", ground: "지상", sea: "바다", space: "우주" });
// 지형 적응 전체(한 바이트)를 되돌리는 단추. 네 칸을 따로 되돌리지 않는다.
const weaponTerrainReset = document.createElement("button");
buildTerrainGrid(elements.unitTerrainGrid, "unit");
buildTerrainGrid(elements.pilotTerrainGrid, "pilot");
buildTerrainGrid(elements.weaponTerrainGrid, "weapon");

elements.gameSelect.addEventListener("change", handleGameChange);
elements.releaseSelect.addEventListener("change", handleReleaseChange);
elements.fontSelect.addEventListener("change", handleFontChange);
let patchImageSession = null;
let patchNotesSlideIndex = 0;
let patchNotesCarouselWidth = 0;

elements.patchNotesToggle.addEventListener("click", openPatchNotes);
elements.patchNotesPrevious.addEventListener("click", () => movePatchNotesSlide(-1));
elements.patchNotesNext.addEventListener("click", () => movePatchNotesSlide(1));
elements.patchNotesList.addEventListener("scroll", () => syncPatchNotesCarousel(), { passive: true });
if (typeof ResizeObserver === "function") {
  const carouselResize = new ResizeObserver(() => syncPatchNotesCarousel());
  carouselResize.observe(elements.patchNotesBody);
  carouselResize.observe(elements.patchNotesList);
}
window.addEventListener("resize", () => syncPatchNotesCarousel(true));

elements.patchNotesClose.addEventListener("click", () => closePatchNotes({ restoreFocus: true }));
elements.patchNotesDialog.addEventListener("close", handlePatchNotesDialogClosed);
elements.patchImageClose.addEventListener("click", closePatchImage);
elements.patchImageZoom.addEventListener("click", togglePatchImageZoom);
elements.patchImageDialog.addEventListener("cancel", (event) => {
  event.preventDefault();
  closePatchImage();
});
elements.patchImageDialog.addEventListener("close", finishPatchImageClose);
elements.patchImageDialog.addEventListener("click", (event) => {
  if (event.target === elements.patchImageDialog || event.target === elements.patchImageStage) closePatchImage();
});
elements.sourceButton.addEventListener("click", () => chooseSource());
elements.patchButton.addEventListener("click", applyPatch);
elements.redownloadButton.addEventListener("click", startFolderSafeDownload);
function markEditorDownloadRequested(event) {
  if (!event.defaultPrevented && state.editorSessionToken && !state.workflowDirectOutput && state.workflowOutput && state.editorDownloadUrls.length) {
    state.editorExportedRevision = state.editorEditRevision;
  }
}
elements.editorDownloadBinLink.addEventListener("click", markEditorDownloadRequested);
elements.editorDownloadZipLink.addEventListener("click", markEditorDownloadRequested);
elements.cancelButton.addEventListener("click", cancelActiveJob);
elements.cueButton.addEventListener("click", saveCueFile);
elements.modePatchButton.addEventListener("click", () => setMode("patch"));
elements.modeEditorButton.addEventListener("click", () => setMode("editor"));
let saveNameAuthority=null,savePilotAuthority=null;
let saveCatalogSnapshot=null,saveCatalogPreparation=null,saveInputCatalog=null;
const saveEditor = createSaveEditor(() => ({ inputCatalog:saveInputCatalog,revision:state.editorEditRevision,outputHash:saveCatalogSnapshot?.token===state.editorSessionToken&&saveCatalogSnapshot?.revision===state.editorEditRevision?saveCatalogSnapshot.view.targetHash:null, verified: Boolean(state.editorSessionToken) && !anyJobBusy(), scalarOnly:scalarNightly(), gameId: state.editorGameId, pilots: saveCatalogSnapshot?.token===state.editorSessionToken?saveCatalogSnapshot.view.pilots:state.editorPilots, units: saveCatalogSnapshot?.token===state.editorSessionToken?saveCatalogSnapshot.view.units:state.editorUnits.filter(row=>!row.pendingConstruction), weapons: state.editorWeapons, partNames: state.editorPartNames, saveTitles: state.editorSaveTitles, sessionToken: state.editorSessionToken, saveNameSupport:state.editorSaveNameSupport, savePilotSupport:saveCatalogSnapshot?.token===state.editorSessionToken?saveCatalogSnapshot.pilotSupport:null, savePilotCatalog:saveCatalogSnapshot?.token===state.editorSessionToken?saveCatalogSnapshot.view.savePilotCatalog:null, preview: requestSaveEditorPreview, glyphMap:state.editorGlyphMap,glyphPending:state.editorGlyphRows.some(row=>row.characters!==row.original.characters),encodeText:encodeEditorInput,syncSaveGlyphTexts:texts=>{state.editorSaveNameTexts=new Map(texts);try{const plan=editorGlyphPlan(),changed=JSON.stringify(plan.entries)!==JSON.stringify(state.editorGlyphEntries);commitEditorGlyphPlan(plan);if(changed)updateEditorStatus('glyph',state.editorGlyphRows[0]);}catch(error){showEditorError('추가 글자를 적용할 수 없습니다',koreanMessage(error,TEXT_REFUSED));}},reserveGlyphCodes:codes=>{state.editorGlyphReserved=new Set(codes);} }), {prepare:()=>prepareWorkflow('save-editor'),verifyOutputCatalog:prepareSaveEditorCatalog,prepareGameBundle:prepareSaveGameBundle});
let srw4SourceJob=null,srw4ImportUndo=null,srw4BaseMapIcons=null,srw4BasePending=false;
let fCampaignSourceJob=null;
const fCampaignSourcePanel=createFCampaignSourcePanel(byId('fCampaignSourcePanel'),{
 context:()=>({available:PUBLIC_EDITOR_FEATURES.fCampaignImport&&state.editorGameId==='srwf-final'&&/-c$/.test(state.editorBaseReleaseId??'')&&state.workflowBaseKind==='korean',ready:Boolean(state.editorSessionToken)&&!anyJobBusy()}),
 connect:connectEditorFCampaignSource,cancel:cancelEditorOperation,
});
let optionalFWorker=null, optionalFState=null, optionalFJob=null, optionalFOriginal=null, optionalFDeadline=null, optionalFEarly=null;
let optionalFFileFallback=false, optionalFReader=null, optionalFFolderChoice=null;
const optionalFFullSize=578512032;
const optionalPhases={
 'patch-download':'F 연동 패치 받는 중','patch-parse':'F 연동 패치 검사 중',
 'source-verify':'완결편 원본 검사 중','donor-verify':'F 연동 파일 검사 중',
 'source-apply':'F 연동 BIN 만드는 중',ending:'F 엔딩 영상 확인 중',inspect:'F 연동 결과 검사 중'
};
function stopOptionalF(message){
 optionalFWorker?.terminate();optionalFWorker=null;
 // Losing a worker must not change the next save to a standalone image.
 // Keep the clean base until the user unlinks F or replaces this session.
 if(optionalFState)optionalFState.needsRecovery=true;
 if(!optionalFJob)return;
 const wasExport=optionalFJob.exporting;
 finishOptionalF();
 optionalFStatus(message);
 if(wasExport)showEditorError('F 연동판 저장이 중단됐습니다',message);
}
function watchOptionalF(){
 clearTimeout(optionalFDeadline);
 const job=optionalFJob,seconds=job.exporting?120:40;
 optionalFDeadline=setTimeout(()=>{
  if(optionalFJob===job)stopOptionalF(`이 단계에서 ${seconds}초 동안 파일 처리 응답이 없어 중단했습니다. 완결편 편집은 그대로 유지됩니다.`);
 },seconds*1000);
}
function optionalFSource(){return state.workflowStockSelection?.blob??optionalFOriginal;}
function mountedSoloEditor(){return Boolean(soloTargetStem(state.editorBaseTargetHash))&&state.editorProvenance==="nightly-linked";}
// Every v0.4 disc has its own CUE, ZIP and F link. Only a BIN of an older v0.4
// build is limited to numbers; the current builds edit everything v0.3 does.
function scalarNightly(){return state.editorProvenance==="nightly-linked"&&!state.editorNightlyFull;}
// A full session names the clean build it is based on, with Fourth inside or not.
function nightlyRevisionHash(){
  const base=state.editorBaseTargetHash;
  if(!state.editorNightlyFull||!state.editorNightlySrw4||nightlySrw4Installed(base))return base;
  return soloTargetStem(base)?SOLO_SRW4_HASH:LINKED_SRW4_HASH;
}
// True when this editor session finished the F link: its save builds the
// F-linked image (the EXPORT branch checks the same token).
function optionalFLinked(){return Boolean(optionalFState)&&optionalFState.token===state.editorSessionToken;}
// The F link takes up to two picks: stock Final first when the session was not
// opened from it (e.g. a reopened standalone BIN), then F. The button and the
// help line name the pick the next press opens.
function optionalFActionLabel(){
  if(optionalFLinked())return 'F 연동 해제';
  if(optionalFNeedsSource())return '① 완결편 원본 고르기';
  return optionalFOriginal?'② F 본편 고르기':'F 본편 고르기';
}
const optionalFNeed=()=>nightlyVideoOnlyDonor?`${nightlyDonorHint}이 필요합니다.`
  :'F 본편 정품(Rev B 21M) Track 1 또는 F 정품 전체 트랙 합본 BIN이 필요합니다. 기존 F 연동 BIN은 F 본편 원본 대신 쓸 수 없습니다.';
function optionalFHelpText(){
  if(optionalFLinked())return `F 연동을 확인했습니다. 저장하면 F부터 또는 완결편부터 시작할 수 있습니다.${aliceMissing()&&aliceComesWithF()?' F 연동판에는 ALICE도 함께 탑니다.':''}`;
  if(optionalFNeedsSource())return `먼저 편집하기 전의 완결편 원본을 고른 뒤, F 본편 원본을 고릅니다. 완결편은 11M 합본 또는 10M·11M의 CUE와 BIN 3개를 선택하세요. ${optionalFNeed()}`;
  return `F 본편 원본이 들어 있는 폴더를 고르세요. ${optionalFNeed()} 연결한 뒤 저장하면 F부터 또는 완결편부터 시작할 수 있습니다.`;
}
// Only a linked, fully editable image that lacks the movie needs a donor.
// Keep it on this disc's session so changing the input also clears the choice.
function canAddEnding(){
  return state.editorNightlyFull && state.editorLinkedDisc && state.editorInputSize===NIGHTLY.target.size
    && state.editorDisc && !state.editorDisc.hasEnding;
}
function endingDonor(){return canAddEnding()?state.editorDisc.endingDonor:null;}
function refreshEndingSupplement(){
  const enabled=Boolean(canAddEnding());
  const selected=enabled&&Boolean(endingDonor()||state.editorDisc.endingMessage);
  byId('workflowEndingNote').hidden=!enabled||selected;
  byId('endingSupplement').hidden=!enabled;
  byId('endingSupplementButton').disabled=!enabled||anyJobBusy();
  byId('endingSupplementButton').textContent=selected?'선택 해제':'F 원본 선택';
  byId('endingSupplementStatus').textContent=enabled?(state.editorDisc.endingMessage||
    (endingDonor()?'F 원본 선택됨 · 저장할 때 검증합니다.':'선택 사항 · Rev B 21M Track 1 또는 전체 트랙 합본 BIN')):'';
}
function chooseEndingDonor(file){
  if(!canAddEnding()||anyJobBusy())return;
  const valid=!file||file.size===NIGHTLY.descriptor.donorSize||file.size===optionalFFullSize;
  state.editorDisc.endingDonor=file&&valid?trimOptionalFDonor(file):null;
  state.editorDisc.endingMessage=valid?'':'F 본편 원본의 크기가 다릅니다. 선택 해제 후 Rev B 21M Track 1 또는 전체 트랙 합본 BIN을 골라 주세요.';
  invalidateEditorDownloads();
  noteEditorEdit();
  updateControls();
}
byId('endingSupplementButton').addEventListener('click',()=>{
  if(!canAddEnding()||anyJobBusy())return;
  if(endingDonor()||state.editorDisc.endingMessage)chooseEndingDonor(null);
  else byId('endingSupplementFile').click();
});
byId('endingSupplementFile').addEventListener('change',event=>{
  const file=event.target.files?.[0];
  event.target.value='';
  if(file)chooseEndingDonor(file);
});
function refreshOptionalF(){
  refreshEndingSupplement();
  const node=byId('nightlyFChoice');
  const enabled=mountedSoloEditor();
  node.hidden=!enabled;
  const action=byId('nightlyFChoiceOpen');
  action.disabled=!enabled||anyJobBusy();
  action.textContent=optionalFActionLabel();
  byId('nightlyFChoiceHelp').textContent=optionalFHelpText();
  byId('nightlyFChoiceCancel').hidden=!optionalFReader&&(!optionalFJob||optionalFJob.exporting);
}
let optionalFPhase=null;
// role=status announces only the phase; the percent sits beside it, hidden
// from assistive technology, so progress events are not read out each MiB.
function optionalFStatus(message){
  optionalFPhase=null;
  byId('nightlyFChoiceStatus').textContent=message;
  byId('nightlyFChoicePercent').textContent='';
}
function optionalFProgress(phase,percent){
  const label=optionalPhases[phase]??'F 연동 처리 중';
  if(optionalFPhase!==label){
    byId('nightlyFChoiceStatus').textContent=label;
    optionalFPhase=label;
  }
  byId('nightlyFChoicePercent').textContent=Number.isFinite(percent)?` · ${percent}%`:'';
}
function resetOptionalF(){
  clearTimeout(optionalFDeadline);
  optionalFWorker?.terminate();optionalFWorker=null;
  optionalFReader?.abort();optionalFReader=null;
  optionalFFolderChoice=null;
  optionalFState=null;optionalFJob=null;optionalFOriginal=null;optionalFEarly=null;optionalFFileFallback=false;
  optionalFStatus('완결편 단독');
}
function finishOptionalF(){
  clearTimeout(optionalFDeadline);
  optionalFJob=null;
  elements.editorProgressPanel.hidden=true;
  finishEditorOperation();
}
function getOptionalFWorker(){
 if(optionalFWorker)return optionalFWorker;
 const worker=new Worker(new URL('./nightly-f-choice-worker.mjs?v=20261113-alicecopies1&h=5eacc5ab',import.meta.url),{type:'module'});
 worker.addEventListener('message',({data:m})=>{
  const job=optionalFJob;
  if(worker===optionalFWorker&&m.type==='proven'){
   if(optionalFEarly?.id===m.id&&m.source===NIGHTLY.descriptor.sourceSha256)provenFiles.noteProven(optionalFEarly.source,m.source);
   return;
  }
  if(worker!==optionalFWorker||!job||job.id!==m.job||job.token!==state.editorSessionToken)return;
  if(m.type==='progress'){
   if(job.cancelRequested)return;
   watchOptionalF();
   if(job.exporting)updateEditorProgress(m);
   else optionalFProgress(m.phase,m.percent);
   return;
  }
  finishOptionalF();
  if(job.cancelRequested||m.type==='cancelled'){
   setEditorStatus('에디터 작업을 중단했습니다.');
   if(job.exporting)showSaveStopped(SAVE_STOPPED.build);
   announce('BIN/CUE 생성을 중단했습니다.');
   return;
  }
  if(m.type==='error'){
   // The Final original is proven here, so this is where a changed one shows.
   const wrongFinal=!job.exporting&&NIGHTLY_SOURCE_CODES.has(m.code);
   if(wrongFinal){optionalFOriginal=null;updateControls();}
   const message=wrongFinal?'완결편 원본과 일치하지 않습니다. 정품 원본을 다시 골라 주세요. 편집 내용은 그대로 유지됩니다.':m.code==='DONOR_SIZE_MISMATCH'||m.code==='DONOR_HASH_MISMATCH'?(nightlyVideoOnlyDonor?'F 원본이나 연동 BIN을 확인하지 못했습니다.'
    :m.code==='DONOR_SIZE_MISMATCH'?nightlyDonorRejectMessage(job.donorSize??0):NIGHTLY_DONOR_HASH_MESSAGE)+' 기존 편집 내용은 유지됩니다.'
    :/^EDITOR_/.test(m.code)?editorErrorCopy({error:m}).message:koreanMessage(m,friendlyEditorError(m.code).message);
   if(job.exporting)showEditorError('F 연동판을 저장하지 못했습니다',message);
   else optionalFStatus(message);
   return;
  }
  if(m.type==='partial'&&job.edited){
   offerPartialLink(m.left,job.edited);
   updateControls();
   return;
  }
  if(m.type==='connected'&&m.sha256===NIGHTLY.target.sha256){
   // Both files were read whole for this. Whatever needs them again need not prove them again.
   if(m.proven?.source===NIGHTLY.descriptor.sourceSha256)provenFiles.noteProven(job.source,m.proven.source);
   if(m.proven?.donor===NIGHTLY.descriptor.donorSha256)provenFiles.noteProven(job.donor,m.proven.donor);
   optionalFEarly=null;
   optionalFState={token:job.token,sha256:m.sha256,linkedBaseBlob:m.linkedBaseBlob,endingBlob:m.endingBlob};
   clearEditorDownloads();
   optionalFStatus('F 연동 확인 완료 · 저장한 게임에서 시작 지점을 선택합니다.');
   // Said now, not after the disc has been written.
   const over=linkedOverLimits();
   if(over)showEditorError('F 연동판에 다 들어가지 않습니다',over);
  }else if(m.type==='exported'&&job.exporting){
   if(job.revision!==state.editorEditRevision||optionalFState?.token!==job.token)return;
   optionalFState.needsRecovery=false;
   optionalFStatus('F 연동 확인 완료 · 저장한 게임에서 시작 지점을 선택합니다.');
   try{
    installEditorDownload(m.result);
    setEditorStatus('F 연동판 BIN 준비 완료 · 공개 릴리스가 아닙니다');
   }catch(e){showEditorError('F 연동판을 저장하지 못했습니다',koreanMessage(e,'결과 파일을 확인하지 못했습니다.'));}
  }
  updateControls();
 });
 const stopped=()=>{
  if(worker!==optionalFWorker)return;
  stopOptionalF('F 연동 작업이 멈췄습니다. 편집은 그대로 유지되며 다시 시도할 수 있습니다.');
 };
 worker.addEventListener('error',stopped);
 // A message that cannot be deserialized ends the job now instead of waiting
 // for the 40 s or 120 s watchdog.
 worker.addEventListener('messageerror',stopped);
 return optionalFWorker=worker;
}
function runOptionalF(type,payload){
 let worker,id;
 try{worker=getOptionalFWorker();id=globalThis.crypto.randomUUID();}
 catch{
  const message='브라우저가 F 연동 작업을 시작하지 못했습니다. 잠시 뒤 다시 시도해 주세요.';
  if(type==='export')showEditorError('F 연동판을 저장하지 못했습니다',message);
  else optionalFStatus(message);
  return;
 }
 if(type==='export'&&optionalFState?.needsRecovery)payload={...payload,recoverBase:optionalFState.linkedBaseBlob,recoverEnding:optionalFState.endingBlob};
 optionalFJob={id,token:state.editorSessionToken,revision:state.editorEditRevision,exporting:type==='export',donorSize:payload?.donor?.size,edited:payload?.edited,source:payload?.source,donor:payload?.donor};
 state.editorBusy=true;
 if(optionalFJob.exporting){
  elements.editorError.hidden=true;
  showEditorOutputProgress("BIN/CUE를 만들고 있습니다", "F 연동 BIN을 준비합니다.");
 }
 updateControls();
 watchOptionalF();
 try{worker.postMessage({type,job:id,...payload});}
 catch(error){
  finishOptionalF();
  if(type==='export')showEditorError('F 연동판을 저장하지 못했습니다',koreanMessage(error,'파일 생성 작업을 시작하지 못했습니다.'));
  else optionalFStatus(koreanMessage(error,'F 연동 작업을 시작하지 못했습니다. 잠시 뒤 다시 시도해 주세요.'));
 }
}
// The F-link worker opens the clean linked disc while the editor's worker is
// still writing the standalone one. Nothing is reported from there: whatever
// goes wrong is met again when the disc is really written.
function openLinkedAhead(){
 if(optionalFWorker&&!optionalFState?.needsRecovery)optionalFWorker.postMessage({type:'open-ahead',srw4:Boolean(state.editorSrw4Connected||state.editorNightlySrw4)});
}
// A current build is saved as the standalone disc first; the F-link worker
// takes what the editor's worker read back from that file into the linked disc.
function exportLinkedFromSolo(edited,allowPartial=false){
 runOptionalF('export',{edited,allowPartial});
}
function offerPartialLink(left,edited){
 const token=state.editorSessionToken,revision=state.editorEditRevision;
 const label=item=>item.kind?`${item.name}(${fieldTitle(item.kind,item.field,{fieldLabel:(_,field)=>editorFieldLabel(field)})} · ${skipReason(item)})`:`${item.name}(${item.detail})`;
 const shown=left.slice(0,6).map(label).join(', ')+(left.length>6?` 외 ${left.length-6}개`:'');
 showEditorError('F 연동판에 넣을 수 없는 변경이 있습니다',`${shown}. 빼고 저장하면 나머지 변경만 F 연동판에 들어갑니다. 모두 넣으려면 F 연동을 해제하고 완결편 단독으로 저장하세요.`,{
  label:'빼고 저장',
  run:()=>{
   if(anyJobBusy())return;
   if(token!==state.editorSessionToken||revision!==state.editorEditRevision||!optionalFLinked()){elements.editorError.hidden=true;updateControls();return;}
   exportLinkedFromSolo(edited,true);
  },
 });
}
function optionalFNeedsSource(){return !(optionalFSource() instanceof Blob);}
// The same first track for the same file, so that what was found out about it is found again.
const optionalFTracks=new WeakMap();
function trimOptionalFDonor(file){
 if(file.size!==optionalFFullSize)return file;
 if(!optionalFTracks.has(file))optionalFTracks.set(file,file.slice(0,NIGHTLY.descriptor.donorSize));
 return optionalFTracks.get(file);
}
// The link needs its patch and a whole reading of the Final original, and neither depends on the F file. Both start as
// soon as somebody asks for the link, while the F file is still being looked for. Nothing is shown: what goes wrong here
// is met again when the F file is there.
function prepareOptionalF(){
 const source=optionalFSource();
 if(!(source instanceof Blob)||source.size!==NIGHTLY.source.size||!mountedSoloEditor()||optionalFLinked()||optionalFJob)return;
 if(optionalFEarly?.source===source&&optionalFEarly.worker===optionalFWorker)return;
 try{
  const worker=getOptionalFWorker(),id=globalThis.crypto.randomUUID();
  worker.postMessage({type:'prepare',id,source,sourceProven:provenFiles.provenAs(source)});
  optionalFEarly={id,source,worker};
 }catch{optionalFEarly=null;}
}
function connectOptionalF(donor){
 const source=optionalFSource();
 if(!donor||!mountedSoloEditor()||optionalFLinked()||anyJobBusy()||!(source instanceof Blob))return;
 if(!nightlyDonorSizeOk(donor.size)){optionalFStatus(nightlyDonorRejectMessage(donor.size)+' 기존 편집 내용은 유지됩니다.');return;}
 optionalFStatus('F 파일을 검증하고 있습니다.');
 const track=trimOptionalFDonor(donor),early=optionalFEarly?.source===source&&optionalFEarly.worker===optionalFWorker?optionalFEarly.id:undefined;
 runOptionalF('connect',{source,donor:track,early,sourceProven:provenFiles.provenAs(source),donorProven:provenFiles.provenAs(track)});
}
// Reopening a solo BIN must accept the same stock Final representations as
// the main picker, including the pinned 10M CUE and its reversible audio shift.
function normalizeOptionalFStock(selection,folder){
 const {size,profileId}=SOLO.source;
 if(!folder){
  const handles=selection.map(file=>({kind:'file',name:file.name,getFile:async()=>file}));
  return normalizeSelectedSource(handles,size,profileId);
 }
 if(selection.kind==='directory')return normalizeSourceDirectory(selection,size,profileId);
 const direct=selection.filter(file=>{
  const parts=file.webkitRelativePath?.split('/');
  return parts?.length===2&&parts[1]===file.name&&/\.(bin|img|cue)$/i.test(file.name);
 });
 if(!direct.length)throw Object.assign(Error('완결편 원본을 찾지 못했습니다.'),{code:'SOURCE_SET_NOT_FOUND'});
 return normalizeSourceDirectory(editorDirectoryFromFiles(direct),size,profileId);
}
// Hold the same UI lock from folder discovery through verification. A cancelled
// read may still resolve after a second pick, so only its owner may unlock it.
function beginOptionalFRead(){
 const reader=optionalFReader=new AbortController();
 state.editorBusy=true;updateControls();
 return reader;
}
function finishOptionalFRead(reader){
 if(optionalFReader!==reader)return;
 optionalFReader=null;state.editorBusy=false;updateControls();
}
// Linking reads and proves all of the Final original, so a wrong file is only
// turned away early here: by a few of the pinned blocks, the first one included.
async function looksLikeFinalStock(blob,signal,onPercent){
 if(blob.size!==SOLO.source.size)return false;
 // A file that was read whole and found to be the original needs no second look.
 if(provenFiles.provenAs(blob)===SOLO.source.sha256)return true;
 // The browser's own digest, and the table of blocks, are loaded only for somebody who links F.
 const {looksLikePinned,pinnedImage}=await import('./pinned-proof.mjs?v=20261113-alicecopies1&h=b8a57502');
 const image=pinnedImage(SOLO.source.sha256);
 return Boolean(image)&&looksLikePinned(blob,image,{signal,onProgress:({processed,total})=>onPercent(Math.floor(100*processed/total))});
}
async function acceptOptionalFStock(selection,folder=false){
 if(!selection||(!folder&&!selection.length)||!mountedSoloEditor()||optionalFLinked()||anyJobBusy())return;
 const reader=beginOptionalFRead();
 optionalFStatus('완결편 원본을 검증하고 있습니다.');
 try{
  const {blob}=await normalizeOptionalFStock(selection,folder);
  reader.signal.throwIfAborted();
  const matches=await looksLikeFinalStock(blob,reader.signal,percent=>optionalFProgress('source-verify',percent));
  if(reader.signal.aborted)return;
  if(!matches){optionalFStatus('완결편 원본과 일치하지 않습니다. 편집 내용은 그대로 유지됩니다.');return;}
  optionalFOriginal=blob;
  optionalFStatus('완결편 원본 확인 완료. ‘② F 본편 고르기’를 눌러 F 본편 원본을 선택하세요.');
  prepareOptionalF();
 }catch(error){
  if(reader.signal.aborted)return;
  optionalFFileFallback=folder&&['SOURCE_SET_AMBIGUOUS','SOURCE_SET_NOT_FOUND'].includes(error?.code);
  if(optionalFFileFallback){
   const reason=error.code==='SOURCE_SET_AMBIGUOUS'?'완결편 원본 후보가 여러 개입니다.':'폴더에서 완결편 원본을 찾지 못했습니다.';
   optionalFStatus(reason+' ‘① 완결편 원본 고르기’를 다시 눌러 사용할 파일을 직접 선택하세요.');
  }else if(error?.code==='SOURCE_PROFILE_UNSUPPORTED')optionalFStatus('완결편 10M은 원본 CUE와 BIN 3개를 함께 선택해 주세요.');
  else if(typeof error?.code==='string')optionalFStatus(friendlyDiscSourceError(error.code,SOLO.gameId).message);
  else optionalFStatus(koreanMessage(error,'완결편 원본을 읽지 못했습니다. 편집 내용은 그대로 유지됩니다.'));
 }
 finally{finishOptionalFRead(reader);}
}
function optionalFStockInstruction(useFolder){
 optionalFStatus(`F를 연동하려면 먼저 완결편 원본 ${useFolder?'폴더를':'합본(11M) 또는 CUE와 BIN 3개를'} 골라 주세요. 단독 저장과 편집에는 필요 없습니다.`);
}
async function acceptOptionalFFolder(selection, needsSource, token){
 if(!mountedSoloEditor()||optionalFLinked()||anyJobBusy()||token!==state.editorSessionToken)return;
 if(needsSource)return acceptOptionalFStock(selection,true);
 const reader=beginOptionalFRead();
 let selected;
 try{
  optionalFStatus('폴더에서 F 본편 파일을 찾고 있습니다.');
  const files=await directDiscFiles(selection);
  reader.signal.throwIfAborted();
  selected=await selectFolderDisc(files,{
   trackSize:NIGHTLY.descriptor.donorSize,fullSize:optionalFFullSize,
   isAlternate:async file=>{
    if(!nightlyVideoOnlyDonor||file.size<=NIGHTLY.source.size||file.size%2352!==0)return false;
    try{await probeLinkedNightlyDonor(file,NIGHTLY.movies);return true;}catch{return false;}
   }
  });
  if(!selected)throw Object.assign(Error(nightlyVideoOnlyDonor?'이 폴더에 F 본편 Track 1이나 합본 BIN/IMG가 없습니다.'
   :'이 폴더에서 F 본편 정품 Track 1(Rev B 21M)이나 F 전체 트랙 합본 BIN을 찾지 못했습니다. 기존 F 연동 BIN은 F 본편 원본 대신 쓸 수 없습니다.'),{code:'FOLDER_NO_CANDIDATE'});
 }catch(error){
  if(!reader.signal.aborted&&token===state.editorSessionToken){
   // No F candidate, or several: the next press opens the file picker so the
   // person can pick the file directly (and see the per-file wording).
   optionalFFileFallback=error?.code==='FOLDER_AMBIGUOUS'||error?.code==='FOLDER_NO_CANDIDATE';
   optionalFStatus(koreanMessage(error,'폴더를 읽지 못했습니다. 폴더를 다시 골라 주세요.')+(optionalFFileFallback?` ‘${optionalFActionLabel()}’를 다시 누르면 파일 선택 창이 열립니다.`:''));
  }
 }finally{finishOptionalFRead(reader);}
 if(!selected||reader.signal.aborted||token!==state.editorSessionToken||!mountedSoloEditor()||anyJobBusy())return;
 connectOptionalF(selected);
}
const optionalFFolderInput=byId('nightlyFChoiceFolder');
const optionalFFileTokens=new WeakMap();
function optionalFSelectedFile(input,multiple=false){
 const file=multiple?Array.from(input.files??[]):input.files?.[0],token=optionalFFileTokens.get(input);
 input.value='';optionalFFileTokens.delete(input);
 return token===undefined||token===state.editorSessionToken?file:null;
}
byId('nightlyFChoiceOpen').addEventListener('click',async()=>{
 if(!mountedSoloEditor()||anyJobBusy())return;
 if(optionalFLinked()){
  resetOptionalF();clearEditorDownloads();updateControls();
  return;
 }
 const needsSource=optionalFNeedsSource(),token=state.editorSessionToken;
 if(!needsSource)prepareOptionalF();
 if(optionalFFileFallback||!state.fileSystemSupported&&!('webkitdirectory' in optionalFFolderInput)){
  optionalFFileFallback=false;
  if(needsSource)optionalFStockInstruction(false);
  const input=byId(needsSource?'nightlyFChoiceStock':'nightlyFChoiceFile');
  optionalFFileTokens.set(input,token);
  input.click();
  return;
 }
 if(needsSource)optionalFStockInstruction(true);
 if(state.fileSystemSupported){
  let directory;
  try{directory=await pickWorkflowDirectory({id:needsSource?'srwf-final-optional-original':'srwf-f-optional-folder',mode:'read'});}
  catch(error){if(!isPickerCancellation(error)&&token===state.editorSessionToken){optionalFFileFallback=true;optionalFStatus(`폴더를 열지 못했습니다. ‘${optionalFActionLabel()}’를 다시 누르면 파일 선택 창이 열립니다.`);}return;}
  if(directory)await acceptOptionalFFolder(directory,needsSource,token);
  return;
 }
 optionalFFolderChoice={needsSource,token};
 optionalFFolderInput.click();
});
optionalFFolderInput.addEventListener('change',async()=>{
 const choice=optionalFFolderChoice,files=Array.from(optionalFFolderInput.files??[]);
 optionalFFolderChoice=null;optionalFFolderInput.value='';
 if(choice&&files.length)await acceptOptionalFFolder(files,choice.needsSource,choice.token);
});
byId('nightlyFChoiceStock').addEventListener('change',e=>acceptOptionalFStock(optionalFSelectedFile(e.target,true)));
byId('nightlyFChoiceFile').addEventListener('change',e=>connectOptionalF(optionalFSelectedFile(e.target)));
byId('nightlyFChoiceCancel').addEventListener('click',()=>{
 const message='F 연동을 중단했습니다. 완결편 편집은 그대로 유지됩니다.';
 if(optionalFReader){
  const reader=optionalFReader;
  reader.abort();
  finishOptionalFRead(reader);
  optionalFStatus(message);
 }else if(optionalFJob&&!optionalFJob.exporting)stopOptionalF(message);
});
const miscExamples=createMiscExamples({criticalPanel:byId('criticalFixSettings'),debugPanel:byId('debugEntrySettings')});
const srw4SourcePanel=createSrw4SourcePanel(byId('srw4SourcePanel'),{
 nightly:()=>{
   if(state.editorProvenance!=='nightly-linked')return null;
   if(optionalFLinked())return 'linked';
   if(mountedSoloEditor())return 'solo';
   const hash=state.editorBaseTargetHash;
   return hash===NIGHTLY.target.sha256||nightlySrw4GrantsOnLoad(hash)?'linked':'legacy-linked';
 },
 // Match attachNightlyMainSrw4 before asking for a cartridge file.
 unavailableReason:()=>{
   const hash=state.editorBaseTargetHash;
   if(state.editorProvenance!=='nightly-linked'||hash===SOLO.target.sha256||
      hash===NIGHTLY.target.sha256||nightlySrw4Installed(hash))return null;
   return '이전 v0.4 빌드에는 제4차 기체를 추가할 수 없습니다. 메인페이지의 ‘편집 유지하고 최신 v0.4로 옮기기’로 최신판을 만든 뒤 연결하세요. 방금 바꾼 값이 있으면 먼저 BIN으로 저장해 다시 여세요.';
 },
  canConnect:()=>Boolean(state.editorSessionToken)&&!anyJobBusy(),connect:connectEditorSrw4Source,cancel:cancelEditorOperation,
  canUndo:canUndoSrw4Import,undo:undoEditorSrw4Import,
 // ALICE's crew on the F-linked disc that saving gives. That disc ships her: a
 // standalone one only turns her off once it has had her.
 linkedAlice:()=>{
   const row=state.editorAliceRows[0];
   if(!row)return true;
   return row.enabled===1?row.crewEnabled===1:!state.editorLinkedDisc&&row.original.enabled===0&&!state.editorAliceRecorded;
 },
});
const battleTimeline=createBattleTimeline(byId('weaponTimeline'),{textMap:()=>nameMap(state.editorGameId,'weapon',state.editorGlyphMap),pilotTextMap:()=>nameMap(state.editorGameId,'hero',state.editorGlyphMap)});
function syncWeaponPreviewLayout(visible=!byId('weaponAnimationPanel').hidden){
  const map=selectedEditorRow('weapon')?.mapType!=null;
  byId('weaponStatsForm').dataset.mapPreview=String(map);
  battleTimeline.setVisible(visible&&!map);
}
const previewResources=createPreviewResources({getKey:()=>[state.editorSessionToken,state.editorEditRevision],getSource:requestAnimationSource,
  getRuntimeRequirements:()=>({aliceCrew:aliceRequiresNativeRuntime()}),
  getRuntimeManifest:()=>!state.editorSessionToken?null:state.editorGameId==='srwf-f'?'f-current.json':state.editorGameId==='srwf-final'?'current.json':null});
let localEditorSupport=null,localPreviewResources=null;
const reviewSession=()=>Boolean(localEditorSupport?.isTarget(state.editorBaseTargetHash));
const currentPreviewResources=()=>reviewSession()?localPreviewResources:previewResources;
const localPreviewPage=()=>reviewSession()?localEditorSupport.previewPage:null;
let nightlyDonor=null;
let nightlyDonorLabel="";
// The one switch is VIDEO_ONLY_DONOR_FORMATS in patch-core-v3.mjs: only a v3
// linked package can be built from a video-only "existing F-linked BIN".
// v3.1 copies other F bytes too and needs F Track 1 or the F all-tracks image.
// The wording below and the index.html donor label follow the same list.
const nightlyVideoOnlyDonor=VIDEO_ONLY_DONOR_FORMATS.includes(NIGHTLY.descriptor.format);
const nightlyDonorSizeOk=size=>size===NIGHTLY.descriptor.donorSize||(nightlyVideoOnlyDonor
  ?size>NIGHTLY.source.size&&size%2352===0:size===optionalFFullSize);
const nightlyDonorHint=nightlyVideoOnlyDonor?"F 본편 Track 1 또는 기존 F 연동 BIN":"F 본편 정품 Track 1 또는 F 정품 전체 트랙 합본 BIN";
// Wrong-size donor. Under v3.1 a raw BIN larger than stock Final (what the v3
// rule accepted) may be an existing F-linked BIN, but also another edition's
// image: the wording covers both instead of naming one.
function nightlyDonorRejectMessage(size){
 if(nightlyVideoOnlyDonor)return `선택한 파일의 크기가 맞지 않습니다. ${nightlyDonorHint}을 다시 골라 주세요.`;
 const need="F 본편 정품 Track 1(Rev B 21M) 또는 F 정품 전체 트랙 합본 BIN을 골라 주세요.";
 return size>NIGHTLY.source.size&&size%2352===0
  ? `지원하는 F 파일 크기가 아닙니다. 기존 F 연동 BIN이나 다른 판의 이미지는 쓸 수 없습니다. ${need}`
  : `선택한 파일의 크기가 맞지 않습니다. 기존 F 연동 BIN도 쓸 수 없습니다. ${need}`;
}
// Right size, wrong bytes: another edition or a modified image.
const NIGHTLY_DONOR_HASH_MESSAGE=nightlyVideoOnlyDonor?`${nightlyDonorHint}을 확인하지 못했습니다.`
 :"크기는 맞지만 F 본편 Rev B 21M 정품과 내용이 다릅니다. 수정하지 않은 정품을 골라 주세요.";
if(nightlyVideoOnlyDonor)byId("nightlyDonorNeed").textContent=`F 연동에는 ${nightlyDonorHint}이 필요합니다.`;
byId("nightlyFTrackLabel").textContent=nightlyVideoOnlyDonor?"F 본편 Track 1 (Rev B 21M) 또는 기존 F 연동 BIN":"F 본편 Track 1 (Rev B 21M) 또는 F 전체 트랙 합본 BIN";
function setNightlyDonor(file,label){nightlyDonor=file;nightlyDonorLabel=label;}
function activeNightlyDonor(){return byId("nightlyFTrack").files?.[0]??nightlyDonor;}
async function reuseNightlyDonor(handles, signal){
  if (nightlyDonor || !handles?.length) return;
  // Only inspect files in the folder the person explicitly selected.
  // These lightweight checks make a candidate available; the worker hashes
  // original Track 1 or verifies all six linked movie assets before writing.
  const matches=[];
  for (const h of handles.slice(0,32)) {
    if (signal?.aborted || nightlyDonor) return;
    if (h.kind!=="file" || !/\.bin$/i.test(h.name)) continue;
    try {
      const f=await h.getFile();
      if (f.size===NIGHTLY.descriptor.donorSize)matches.push([f,"이 폴더의 F 원본"]);
      else if (!nightlyVideoOnlyDonor) { if (f.size===optionalFFullSize)matches.push([f.slice(0,NIGHTLY.descriptor.donorSize),"이 폴더의 F 합본"]); }
      else if (f.size>NIGHTLY.source.size && f.size%2352===0) {
        await probeLinkedNightlyDonor(f,NIGHTLY.movies);
        matches.push([f,"이 폴더의 F 연동 BIN"]);
      }
    } catch { /* Unrelated file; leave selection unchanged. */ }
  }
  if (!signal?.aborted && !nightlyDonor && matches.length===1) {
    setNightlyDonor(...matches[0]);
    updateControls();
  }
}
// A v0.4 build as the patch worker and the editor take it.
const nightlyRelease=variant=>Object.freeze({...variant,patch:Object.freeze({...variant.patch,url:resolveLocalReference(variant.patch.url,SITE_ROOT_URL).href+'?build='+variant.patch.sha256})});
const NIGHTLY_ROW=Object.freeze({gameId:NIGHTLY.gameId,id:NIGHTLY.id,state:"NIGHTLY",label:"v0.4 Nightly"});
const groupFontReleases=rows=>{
  const groups=groupPublicFontReleases(rows.filter(row=>row!==NIGHTLY_ROW),{reviewIds:new Set(localEditorSupport?.rows?.map(row=>row.id)??[])});
  return rows.includes(NIGHTLY_ROW) ? [{id:NIGHTLY_ROW.id,rows:[NIGHTLY_ROW],revisioned:false},...groups] : groups;
};

// Static review profiles do not change the accepted release index or its defaults.
export function registerLocalEditorSupport(support){
  if(localEditorSupport)throw Error('검수 연결이 이미 등록되어 있습니다.');
  if(typeof support?.isTarget!=='function'||typeof support?.createPreviewResources!=='function')throw Error('로컬 검수 설정이 올바르지 않습니다.');
  localEditorSupport=support;
  localPreviewResources=support.createPreviewResources({getKey:()=>[state.editorSessionToken,state.editorEditRevision],getSource:requestAnimationSource,
    getRuntimeRequirements:()=>({aliceCrew:aliceRequiresNativeRuntime()}),getRuntimeManifest:()=>support.runtimeManifest(state.editorBaseTargetHash)});
}

export async function openLocalEditorFile({file,release,workerUrl,onProgress=()=>{},signal=null}){
  const ownScan=()=>Boolean(signal&&state.editorScan?.signal===signal);
  if(!localEditorSupport||anyJobBusy()&&!ownScan())throw Error('현재 작업이 끝난 뒤 파일을 열어 주세요.');
  const url=new URL(workerUrl,location.href);
  if(url.origin!==location.origin||!localEditorSupport.workerUrls.some(allowed=>new URL(allowed).pathname===url.pathname))throw Error('검수 작업 경로가 올바르지 않습니다.');
  const before=[state.editorSessionToken,state.editorEditRevision],jobId=`local-review-${crypto.randomUUID()}`;
  const worker=new Worker(url,{type:'module',name:'srwf-local-file-inspection'});
  let adopted=false;
  try{
    const message=await new Promise((resolve,reject)=>{
      const timer=setTimeout(()=>finish(Error('파일 검증 시간이 초과됐습니다. 기존 편집은 유지됩니다.')),120000);
      const finish=(error,value)=>{clearTimeout(timer);signal?.removeEventListener('abort',abort);worker.removeEventListener('message',receive);worker.removeEventListener('error',crash);error?reject(error):resolve(value);};
      const abort=()=>finish(new DOMException('폴더 확인을 중단했습니다.','AbortError'));
      const crash=()=>finish(Error('파일 검증을 시작하지 못했습니다. 기존 편집은 유지됩니다.'));
      const receive=({data})=>{if(data?.jobId!==jobId)return;if(data.type==='PROGRESS'){onProgress(data);return;}if(data.type==='INSPECT_COMPLETE')finish(null,data);else if(data.type==='ERROR')finish(Object.assign(Error(friendlyEditorError(data.error?.code,'',data.error?.details).message),{code:data.error?.code}));};
      worker.addEventListener('message',receive);worker.addEventListener('error',crash);
      signal?.addEventListener('abort',abort,{once:true});if(signal?.aborted){abort();return;}
      try{worker.postMessage({type:'INSPECT',jobId,imageBlob:file,descriptor:{gameId:release.gameId,targetSize:file.size,targetSha256:release.target.sha256,imageKind:'local',customOutputReceipts:readEditorOutputReceipts()}});}catch(error){finish(error);}
    });
    signal?.throwIfAborted();
    if(anyJobBusy()&&!ownScan()||before[0]!==state.editorSessionToken||before[1]!==state.editorEditRevision)throw Error('검증 중 현재 편집이 바뀌었습니다. 기존 편집을 유지했으니 다시 열어 주세요.');
    release=localEditorSupport.releaseForTarget?.(message.view?.baseTargetSha256)??release;
    if(!confirmReplaceEditorSession())return false;
    const old=state.editorWorker;
    worker.addEventListener('message',handleEditorWorkerMessage);worker.addEventListener('error',handleEditorWorkerCrash);worker.addEventListener('messageerror',handleEditorWorkerCrash);
    state.editorWorker=worker;state.editorWorkerProfile=localEditorSupport.isTarget(message.view?.baseTargetSha256)?'review':'public';state.editorRelease=release;
    elements.editorError.hidden=true;
    state.editorSource={...state.editorSource,name:file.name,typeLabel:'BIN'};
    const cueTracks=PATCHED_IMAGE_CUE_TRACKS.get(release.target.sha256)??PATCHED_IMAGE_CUE_TRACKS.get('0fb10cbf4332f94c865c0e8d0a0c7234f8f6083bdbbb5a06198cebff871d195d');
    state.editorInspectContext={origin:'patched',release,localImage:true,cueTracks,inputSize:file.size,webPortInput:file};
    state.editorJobId=jobId;state.editorOperation='INSPECT';state.editorBusy=true;state.editorActive=true;
    handleEditorWorkerMessage({data:message});
    if(state.editorSessionToken!==message.view?.sessionToken){state.editorWorker=old;throw Error('검증한 파일의 편집 세션을 열지 못했습니다.');}
    adopted=true;old?.terminate();previewResources.clear();localPreviewResources?.clear();
    return true;
  }finally{if(!adopted)worker.terminate();}
}
function requestPreviewResources(){
  if(!validateEditorForms({report:false}))return Promise.reject(Error(editorValidationIssue||'입력한 편집값을 확인해 주세요.'));
  return currentPreviewResources().get();
}
// Runtime previews need the weapon-preview runtime, which the public site does not carry (editor-public-features.mjs).
function inertAnimationPreview(button,panel){
  button.hidden=true;panel.hidden=true;const none=()=>{};
  return Object.freeze({close:none,hide:none,select:none,refreshChoices:none,show:none,invalidate:none});
}
function createDiscSpritePreview(button,panel){
  const explanation=document.createElement('p');
  explanation.className='battle-preview-explanation';
  explanation.textContent='연결한 디스크의 전투 그림입니다. 동영상 재생이나 아직 저장하지 않은 편집값은 반영하지 않습니다.';
  panel.append(explanation);
  let gallery=null,visible=false,busy=false;
  function getGallery(){
    if(!gallery){
      gallery=createBattlePreview({container:panel,requestPreview:requestDiscSprite});
      gallery.setBusy(busy);
    }
    return gallery;
  }
  function select(){
    if(!visible)return;
    const weapon=selectedEditorRow('weapon'),token=state.editorSessionToken;
    if(!weapon||!token){gallery?.clear();return;}
    const owners=[...new Set((weapon.owners??[]).map(x=>x.unit))]
      .map(unitIndex=>({unitIndex,name:unitNameForOwner(unitIndex)}));
    void getGallery().select({sessionToken:token,gameId:state.editorGameId,weaponIndex:weapon.recordIndex,weaponName:editorRowName(weapon),owners});
  }
  function setVisible(value){
    visible=value;
    panel.hidden=!value;
    button.setAttribute('aria-checked',String(value));
    button.textContent=value?'원본 그림 닫기':'원본 그림 미리보기';
    if(value)select();else gallery?.clear();
    editorLayouts.get('weapon')?.schedule();
  }
  button.addEventListener('click',()=>{if(!button.disabled)setVisible(!visible);});
  return Object.freeze({close:()=>setVisible(false),hide:()=>setVisible(false),show:()=>setVisible(true),select,
    refreshChoices:select,invalidate:select,setBusy(value){if(busy!==value){busy=value;gallery?.setBusy(value);}}});
}
function requestDiscSprite({signal,...request}){
  const worker=state.editorWorker,sessionToken=state.editorSessionToken;
  if(!worker||!sessionToken||signal.aborted)return Promise.reject(new DOMException('Preview cancelled','AbortError'));
  return new Promise((resolve,reject)=>{
    const previewId='sprite-'+(++state.editorPreviewSequence);
    const timer=setTimeout(()=>finish(Error('그림을 읽는 시간이 초과됐습니다.'),null,true),15000);
    function finish(error,result,cancel=false){
      clearTimeout(timer);signal.removeEventListener('abort',abort);worker.removeEventListener('message',receive);
      if(cancel)try{worker.postMessage({type:'SPRITE_PREVIEW_CANCEL',previewId});}catch{}
      if(error)reject(error);else resolve(result);
    }
    function abort(){finish(new DOMException('Preview cancelled','AbortError'),null,true);}
    function receive({data:m}){
      if(m?.previewId!==previewId)return;
      if(state.editorWorker!==worker||state.editorSessionToken!==sessionToken||signal.aborted){abort();return;}
      if(m.type==='SPRITE_PREVIEW_COMPLETE'&&m.sessionToken===sessionToken)finish(null,m.result);
      else finish(Error('연결한 디스크의 그림을 읽지 못했습니다.'));
    }
    signal.addEventListener('abort',abort,{once:true});worker.addEventListener('message',receive);
    try{worker.postMessage({type:'SPRITE_PREVIEW',previewId,sessionToken,request});}catch(error){finish(error);}
  });
}
const animationPreview = !PUBLIC_EDITOR_FEATURES.runtimePreview ? createDiscSpritePreview(byId("weaponAnimationButton"),byId("weaponAnimationPanel")) : createInlineAnimationPreview({
  getPreviewPage:localPreviewPage,
  preferBattleCrop:true,
  onTimeline:message=>battleTimeline.receive(message),
  onVisibility:syncWeaponPreviewLayout,
  button:byId("weaponAnimationButton"), panel:byId("weaponAnimationPanel"),
  getChoices:() => animationChoices(state.editorWeapons,state.editorUnits,state.editorPilots,[...state.editorScenario.pilotAssignments,...state.editorScenario.deployments],state.editorGameId),
  getWeapon:() => selectedEditorRow("weapon")?.recordIndex,
  getPilot:()=>weaponDialogueSource.pilot(),
  onSelection:s=>{if(s.weapon===selectedEditorRow('weapon')?.recordIndex){weaponDialogueSource.setPilot(s.pilot);syncWeaponPreviewLayout();}},
  getSource:requestPreviewResources,
  getRevision:()=>state.editorEditRevision,
});


let unitPreviewWeapon = null;
// Weapon controls stay in their own work area when the player is toggled.
function syncUnitPreviewDetails() {
  const detail=byId('unitWeaponDetail'),home=byId('unitWeaponWorkarea'),form=byId('unitStatsForm');
  if(detail.parentElement!==home){const focused=detail.contains?.(document.activeElement)?document.activeElement:null;home.append(detail);if(focused?.isConnected)focused.focus({preventScroll:true});}
  delete form.dataset.previewDetail;
}
window.addEventListener('resize',()=>requestAnimationFrame(()=>syncUnitPreviewDetails(!byId('unitAnimationPanel').hidden)));
const unitAnimationPreview = !PUBLIC_EDITOR_FEATURES.runtimePreview ? inertAnimationPreview(byId('unitAnimationButton'),byId('unitAnimationPanel')) : createInlineAnimationPreview({
  getPreviewPage:localPreviewPage,
  onVisibility:visible=>{if(!visible)syncUnitPreviewDetails(false);else queueMicrotask(()=>syncUnitPreviewDetails(!byId('unitAnimationPanel').hidden));},
  button: byId('unitAnimationButton'), panel: byId('unitAnimationPanel'),
  getChoices: () => animationChoices(state.editorWeapons, state.editorUnits, state.editorPilots,
    [...state.editorScenario.pilotAssignments, ...state.editorScenario.deployments],state.editorGameId),
  getWeapon: () => unitPreviewWeapon,
  getUnit: () => selectedEditorRow('unit')?.recordIndex,
  getPilot:()=>unitWeaponEditor.dialoguePilot(),
  onSelection:s=>{if(s.weapon===unitPreviewWeapon&&s.unit===selectedEditorRow('unit')?.recordIndex)unitWeaponEditor.setDialoguePilot(s.pilot);},
  getSource:requestPreviewResources,
  getRevision:()=>state.editorEditRevision,
});

function aliceRequiresNativeRuntime() {
  const row=state.editorAliceRows[0];
  return Boolean(row&&row.enabled===1&&row.crewEnabled===1);
}
const ALICE_NATIVE_RUNTIME_NOTICE='ALICE 지원 웹 실행 코드를 확인하지 못했습니다. 페이지를 새로고침한 뒤 다시 시도해 주세요. 현재 편집 내용은 유지됩니다.';
async function requireAliceWebRuntime(kind='preview'){
  if(!aliceRequiresNativeRuntime())return;
  const response=await fetch(kind==='web-port'?'./web-port/runtime/current.json':'./weapon-preview/runtime/current.json',{cache:'no-cache'});
  if(!response.ok)throw Error(ALICE_NATIVE_RUNTIME_NOTICE);
  const manifest=await response.json();
  if(!/^[a-f0-9]{20}$/.test(manifest?.version)||manifest.aliceCrew!==true)throw Error(ALICE_NATIVE_RUNTIME_NOTICE);
}
function requestAnimationSource() {
  if(!validateEditorForms({report:false}))return Promise.reject(Error(editorValidationIssue||'입력한 편집값을 확인해 주세요.'));
  if(!aliceRequiresNativeRuntime())return requestEditorOutputSource();
  return requireAliceWebRuntime().then(()=>requestEditorOutputSource());
}
// Data validation can inspect the authored ALICE overlay without executing it.
// Actual game/weapon execution retains the native-host gate above.
function requestEditorOutputSource({signal,includeSaveCatalog=false}={}) {
  signal?.throwIfAborted();
  if(!state.editorSessionToken)return Promise.reject(Error('검증한 ROM 세션이 없습니다.'));
  const worker = getEditorWorker(), sessionToken = state.editorSessionToken;
  // Campaign/runtime sessions retain a canonical source; their executable
  // output must also be rebuilt when no data field has changed.
  const revision=state.editorEditRevision,request=countEditorChanges()||state.editorBattleComponentsPending||state.editorFCampaign||state.editorIngame?buildEditorExportRequest():null;
  const previewId = `animation-${++state.editorPreviewSequence}`;
  return new Promise((resolve, reject) => {
    let settled=false;
    const timer = setTimeout(() => finish(Error("ROM 연결 시간이 초과됐습니다.")), includeSaveCatalog?120000:30000);
    const abort=()=>finish(signal.reason??new DOMException('검사를 취소했습니다.','AbortError'));
    const receive = (event) => {
      const data=event.data;
      if (data?.previewId !== previewId) return;
      if(!event.isTrusted||event.target!==worker||event.currentTarget!==worker)return;
      if(worker!==state.editorWorker)return finish(Error('ROM 작업 스레드가 바뀌었습니다. 다시 열어 주세요.'));
      if (sessionToken !== state.editorSessionToken) return finish(Error("ROM 세션이 바뀌었습니다. 다시 열어 주세요."));
      if(revision!==state.editorEditRevision)return finish(Error('준비 중 편집값이 바뀌었습니다. 미리보기를 다시 여세요.'));
      if(data.type==='ANIMATION_SOURCE_ERROR'){
        const message=data.errorCode==='EDITOR_OUTPUT_CHECK_FAILED'||data.errorCode==='EDITOR_BATTLE_COMPONENT_INVALID'&&data.details?.component==='hand-points'
          ?friendlyEditorError(data.errorCode,'',data.details).message
          :koreanMessage({message:data.error},'미리보기 ROM을 준비하지 못했습니다.');
        return finish(Error(message));
      }
      if(data.type!=='ANIMATION_SOURCE_COMPLETE')return finish(Error('미리보기 ROM 응답을 확인하지 못했습니다.'));
      const descriptor=data.descriptor;
      if(!(data.blob instanceof Blob)||!descriptor||descriptor.gameId!==state.editorGameId
       ||descriptor.baseTargetSha256!==state.editorBaseTargetHash||descriptor.targetSize!==data.blob.size
       ||!/^[a-f0-9]{64}$/.test(descriptor.targetSha256??'')
       ||(!request&&(descriptor.targetSha256!==state.editorTargetHash||data.blob.size!==state.editorInputSize)))
        return finish(Error('미리보기 ROM 검증 정보를 확인하지 못했습니다.'));
      if(includeSaveCatalog&&(data.saveCatalog?.targetHash!==descriptor.targetSha256||!Array.isArray(data.saveCatalog?.units)))
        return finish(Error('저장할 BIN의 기체 정보를 확인하지 못했습니다.'));
      finish(null,{...data,event});
    };
    function finish(error, value) {
      if(settled)return;settled=true;
      clearTimeout(timer); worker.removeEventListener("message", receive);
      signal?.removeEventListener('abort',abort);
      if(error){
        // Exact preview identity cannot cancel a newer foreground operation.
        try{worker.postMessage({type:'CANCEL',jobId:previewId});}catch{}
        reject(error);return;
      }
      try{
        const source=Object.freeze({blob:value.blob,descriptor:Object.freeze({...value.descriptor})});
        const verified=currentPreviewResources().rememberVerifiedSource(source);
        resolve(includeSaveCatalog?Object.freeze({...verified,saveCatalog:value.saveCatalog,saveOutput:value.saveOutput,event:value.event}):verified);
      }catch(error){reject(error);}
    }
    worker.addEventListener("message", receive);
    signal?.addEventListener('abort',abort,{once:true});
    if(signal?.aborted){abort();return;}
    try{worker.postMessage({ type: "ANIMATION_SOURCE", previewId, sessionToken,revision,...request?{request}:{},...includeSaveCatalog?{includeSaveCatalog:true}:{} });}
    catch(error){finish(error);}
  });
}
elements.setupToggle.addEventListener("click", toggleEditorSetup);
EDITOR_SOURCE.button.addEventListener("click", () => chooseSource());
const editorSourceFiles = byId("editorSourceFiles");
let editorFileSelectionPending = false;
editorSourceFiles.addEventListener("change", async () => {
  const files = editorSourceFiles.files;
  if (!files?.length) return;
  if (!isEditorMode() || !canChooseEditorSource()) { editorSourceFiles.value = ""; return; }
  editorFileSelectionPending = true;
  try {
    const directory = editorDirectoryFromFiles(files);
    editorSourceFiles.value = "";
    updateControls();
    await openEditorFromFolder(directory);
  } catch (error) {
    failEditorSource("파일을 열 수 없습니다", koreanMessage(error, "선택한 파일을 다시 확인해 주세요."));
  } finally {
    editorFileSelectionPending = false;
    editorSourceFiles.value = "";
    updateControls();
  }
});

elements.editorCancelButton.addEventListener("click", cancelEditorOperation);
elements.pilotSkillScheduleButton.addEventListener("click", openPilotSkillDialog);
elements.pilotSkillDialogClose.addEventListener("click", () => elements.pilotSkillDialog.close());
elements.pilotSkillDialog.addEventListener("close", () => {
  closeGameplayHelp();
  if (state.editorTab === "pilot" && !elements.editorWorkspace.hidden && typeof requestAnimationFrame === "function") {
    requestAnimationFrame(() => {
      const target = elements.pilotRuntimeSkills.querySelector(".pilot-runtime-skill") ?? elements.pilotRuntimeSkills.querySelector(".pilot-special-empty");
      if (target) editorLayouts.get("pilot")?.reveal(target);
      elements.pilotSkillScheduleButton.focus({ preventScroll: true });
    });
  }
});
elements.unusedToggle.addEventListener("change", handleUnusedToggle);
elements.unitTabButton.addEventListener("click", () => selectEditorTab("unit"));
elements.pilotTabButton.addEventListener("click", () => selectEditorTab("pilot"));
elements.weaponTabButton.addEventListener("click", () => selectEditorTab("weapon"));
elements.terrainTabButton.addEventListener("click", () => selectEditorTab("terrain"));
elements.rewardTabButton.addEventListener("click", () => selectEditorTab("reward"));
elements.scenarioTabButton.addEventListener("click", () => selectEditorTab("scenario"));
elements.miscTabButton.addEventListener("click", () => selectEditorTab("misc"));
elements.pilotSkillDialog.addEventListener("click", handleSkillDialogClick);
elements.pilotSkillSchedule.addEventListener("input", handleSkillLevelInput);
elements.pilotSkillSchedule.addEventListener("change", handleSkillRankChange);
elements.pilotMentalCommands.addEventListener("change", handleSpiritSelect);
elements.pilotMentalCommands.addEventListener("input", handleSpiritLevelInput);
elements.pilotMentalCommands.addEventListener("click", handleSpiritClick);
elements.pilotSkillAddSelect.addEventListener("change", () => { renderSkillAddRanks(); refreshSkillAddControls(); });
elements.pilotSkillAddRank.addEventListener("change", refreshSkillAddControls);
elements.pilotSkillAddLevel.addEventListener("input", refreshSkillAddControls);
elements.pilotSkillAddLevel.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    event.preventDefault();
    addPilotSkillFromDialog();
  }
});
const pilotSkillPagination = createSkillPagination({
  dialog: elements.pilotSkillDialog,
  schedule: elements.pilotSkillSchedule,
  pager: elements.pilotSkillPager,
  previous: elements.pilotSkillPrevious,
  next: elements.pilotSkillNext,
  position: elements.pilotSkillPagePosition,
});
const editorLayouts = new Map();
const unitWeaponScroller = createUnitWeaponScroller({ list: elements.unitWeaponList });
for (const type of EDITOR_TYPES) {
  const ui = EDITOR_UI[type];
  if (typeof window.matchMedia === "function") editorLayouts.set(type, createEditorLayout(type, ui.panel, ui.form, page => setEditorPage(type, page)));
  ui.search.addEventListener("input", () => { editorSearchTools.searchChanged(type); renderRecordList(type); });
  ui.search.addEventListener("keydown", (event) => {
    if (event.isComposing || event.keyCode === 229) return;
    if (event.key === "Enter") {
      event.preventDefault();
      focusRecordList(type);
    }
  });
  ui.list.addEventListener("click", (event) => handleRecordListClick(type, event));
  ui.list.addEventListener("keydown", (event) => handleRecordListKeydown(type, event));
  ui.prev.addEventListener("click", () => moveEditorSelection(type, { by: -1 }));
  ui.next.addEventListener("click", () => moveEditorSelection(type, { by: 1 }));
  ui.panel.addEventListener("click", (event) => handlePageSwitchClick(type, event));
  ui.form.addEventListener("input", (event) => {
    if (event.target.matches("input[data-editor-field]")) updateEditorRowFromForm(type);
  });
  ui.form.addEventListener("change", (event) => handleEditorFormChange(type, event));
  ui.form.addEventListener("click", (event) => restoreEditorField(type, event));
}
// The secondary editors keep invalid drafts separately from committed rows.
// Invalidate cached output/preview on both rejection and correction, including
// errors such as a reward total where a different input carries the marker.
const invalidDraftOwners=new WeakSet();
function trackSecondaryDraft(event){
  if(!state.editorSessionToken||anyJobBusy())return;
  const target=event.target;
  const owner=['#rewardEditorPanel','#terrainEditorPanel','#scenarioEditorPanel','.editor-cost-dialog'].map(selector=>target?.closest?.(selector)).find(Boolean);
  if(!owner)return;
  const invalid=Boolean(owner.querySelector('[aria-invalid="true"]'))||target.validity?.valid===false;
  if(invalid){invalidDraftOwners.add(owner);invalidateEditorDraft();}
  else if(invalidDraftOwners.has(owner)){invalidDraftOwners.delete(owner);invalidateEditorDraft();}
}
document.addEventListener('input',trackSecondaryDraft);
document.addEventListener('change',trackSecondaryDraft);
elements.unitFlagToggle.addEventListener("click", () => {
  state.unitFlagsOpen = !state.unitFlagsOpen;
  renderUnitSpecialAbilities(selectedEditorRow("unit"));
  editorLayouts.get("unit")?.schedule();
});
elements.unitSpecialAbilities.addEventListener("click", (event) => {
  const button = event.target.closest?.("[data-unit-ability-remove]");
  if (button && !button.disabled) removeSelectedUnitAbility(Number(button.dataset.unitAbilityRemove));
});
elements.unitWeaponList.addEventListener('click', event => {
  const button=event.target.closest?.('[data-unit-weapon-select]');
  if(button&&!button.disabled)unitWeaponEditor.open(Number(button.dataset.unitWeaponSelect));
});
elements.unitWeaponList.addEventListener('keydown', event => {
  if (['ArrowUp','ArrowDown','PageUp','PageDown','Home','End'].includes(event.key)
    && !event.target.closest('select, input, textarea')) event.stopPropagation();
});
elements.unitWeaponSearch.addEventListener('input', () => renderUnitWeapons(selectedEditorRow('unit')));
elements.unitWeaponAddButton.addEventListener('click', addSelectedUnitWeapon);
byId('unitConstructionChoice').addEventListener('change', changeUnitConstruction);
byId('weaponCloneButton').addEventListener('click',cloneSelectedWeapon);
byId('weaponCloneCancel').addEventListener('click',cancelSelectedWeaponClone);
elements.weaponOwnerList.addEventListener("click", (event) => handleJumpClick(event));
elements.pilotHeroTargets.addEventListener("click", handleHeroEditorLink);
elements.pilotHeroReturnButton.addEventListener("click", handleHeroEditorLink);
document.addEventListener("keydown", handleEditorNavigationKey);
elements.editorExportButton.addEventListener("click", () => enterWorkflowSave());
let rememberedLinkedF=null;
const autoCarryover=createAutoCarryoverUI({
 root:byId("autoCarryover"),status:byId("autoCarryoverStatus"),details:byId("autoCarryoverDetails"),
 fInput:byId("autoCarryoverF"),saveInput:byId("autoCarryoverSave"),slot:byId("autoCarryoverSlot"),download:byId("autoCarryoverDownload"),filename:byId("autoCarryoverFilename"),
 filenameValue:byId("autoCarryoverFilenameValue"),filenameFormat:byId("autoCarryoverFilenameFormat"),
 createWorker:()=>new Worker(new URL("./save-srw4-carryover-worker.mjs?v=20261113-alicecopies1&h=2a91d238",import.meta.url),{type:"module",name:"srwf-auto-carryover"})
});
function startAutoCarryover(bin){
 void autoCarryover.start({bin,handles:state.workflowCompanionHandles,rememberedF:rememberedLinkedF});
}
elements.workflowOpenEditor.addEventListener("click", () => prepareWorkflow("editor"));
elements.workflowSkipEditor.addEventListener("click", () => {
  if (!canUpgradeEditorRom() || editorUpgradeCandidate.plain) void prepareWorkflow("save");
  else if (editorUpgradeCandidate.update) void updateOldNightly(editorUpgradeCandidate);
  else void chooseUpgradeOriginal();
});
byId("editorUpgradeFolderButton").addEventListener("click",()=>{void chooseUpgradeOriginal();});
byId("nightlyFTrack").addEventListener("change",updateControls);
elements.workflowSaveButton.addEventListener("click", exportEditorImage);
const editorStorageUI=createEditorStorageUI({added:()=>addedAmounts(),root:elements.editorStorageBudget,status:byId('editorStorageStatus'),list:byId('editorStorageRows'),note:byId('editorStorageNote'),details:byId('editorStorageDetails'),summary:byId('editorStorageSummary')});
elements.editorStorageCheck.addEventListener('click',checkEditorStorage);
elements.workflowFolderSave.addEventListener("click", saveWorkflowFolder);
// The SHA-256 of an edited BIN is taken when its user asks for it. A worker reads the file once; the button shows how far
// it is and a tap on it stops it. A browser that no longer takes the first tap for permission to copy is given a second one.
function stopOutputHash() {
  outputHashJob?.worker.terminate();
  outputHashJob = null;
}
async function copyWorkflowHash(output, again) {
  try {
    await globalThis.navigator.clipboard.writeText(output.fullSha256 ?? output.sha256);
    elements.workflowCopyHash.textContent = "복사 완료";
  } catch {
    elements.workflowCopyHash.textContent = again ? "한 번 더 눌러 복사" : "복사 불가";
  }
}
function hashWorkflowOutput(output) {
  const button = elements.workflowCopyHash;
  let worker;
  try {
    worker = new Worker(new URL("./hash-worker.mjs?v=20261113-alicecopies1&h=33b218bc", import.meta.url), { type: "module", name: "srwf-output-hash" });
  } catch {
    button.textContent = "복사 불가";
    return;
  }
  const job = outputHashJob = { worker };
  const failed = () => {
    if (outputHashJob !== job) return;
    stopOutputHash();
    button.textContent = "복사 불가";
  };
  button.textContent = "계산 중 0% · 중단";
  worker.addEventListener("message", ({ data }) => {
    if (outputHashJob !== job || state.workflowOutput !== output) return;
    if (data?.total > 0 && data.processed >= 0) {
      button.textContent = `계산 중 ${Math.min(100, Math.floor(100 * data.processed / data.total))}% · 중단`;
      return;
    }
    if (typeof data?.sha256 !== "string" || !/^[0-9a-f]{64}$/.test(data.sha256)) { failed(); return; }
    stopOutputHash();
    output.fullSha256 = data.sha256;
    elements.editorDownloadSummary.title += ` · SHA-256 ${data.sha256}`;
    void copyWorkflowHash(output, true);
  });
  worker.addEventListener("error", failed);
  worker.addEventListener("messageerror", failed);
  try { worker.postMessage({ blob: output.bin }); } catch { failed(); }
}
elements.workflowCopyHash.addEventListener("click", () => {
  const output = state.workflowOutput;
  if (!output) return;
  if (outputHashJob) {
    stopOutputHash();
    elements.workflowCopyHash.textContent = "검증값 복사";
  } else if (isLocalImageId(output.sha256) && !output.fullSha256) hashWorkflowOutput(output);
  else void copyWorkflowHash(output, false);
});
elements.workflowBackEditor.addEventListener("click", () => {
  if (pendingNightlyBuild() || (state.workflowDirectOutput && state.release?.nightly)) void prepareWorkflow("editor");
  else navigateWorkflow("editor");
});
elements.workflowBackSetup.addEventListener("click", () => navigateWorkflow("setup", { restoreSetupReturn: true }));
for (const radio of [elements.languageKorean, elements.languageOriginal]) radio.addEventListener("change", () => {
  clearWorkflowDirectOutput();
  updateControls();
});
elements.workflowSaveFeedback.append(elements.editorProgressPanel, elements.editorDownloadActions, elements.editorError);
// The progress has two places on the save card. A build shows it first in the feedback block, above the buttons. The
// capacity check that the reader starts from the list shows it in the list, under the button just pressed: nothing
// above that button changes height, so neither the button nor the page moves while the check runs, and the stylesheet
// keeps the block out of sight for the first moment, so a check that is over at once does not move the rows either.
function placeEditorProgress(inList = false) {
  const panel = elements.editorProgressPanel, slot = elements.editorStorageProgress;
  if (inList) {
    if (panel.parentNode !== slot) slot.append(panel);
  } else if (panel.parentNode === slot) {
    // It leaves the list hidden, so its return is no appearance; whoever shows it next does that afterwards.
    panel.hidden = true;
    elements.workflowSaveFeedback.prepend(panel);
  }
  slot.hidden = !inList;
}
// The save card can be taller than the screen, so the progress, the downloads or an error can appear outside it.
// A block is brought into view once, when it appears; later updates leave the reader's scroll position alone.
// Not an appearance: a block that was shown when the changes began (the second phase of a build hides the progress
// and shows it again in one go) and a block that is gone again a moment later. The moment is a set time, not a count
// of frames: two frames can follow each other within a millisecond. The progress of a capacity check started from the
// list is not in this block at all (placeEditorProgress), so nothing scrolls for it; the room check that runs before
// a build is, and it is brought into view like the build it leads to.
const FEEDBACK_REVEAL_DELAY_MS = 150;
function feedbackToReveal(records, host) {
  const hiddenBefore = new Map();
  for (const record of records) {
    if (record.type === "childList") {
      for (const node of record.addedNodes) if (!hiddenBefore.has(node)) hiddenBefore.set(node, true);
    } else if (!hiddenBefore.has(record.target)) hiddenBefore.set(record.target, record.oldValue !== null);
  }
  return [...hiddenBefore].filter(([node, wasHidden]) => wasHidden && node.nodeType === 1 && node.parentNode === host && !node.hidden)
    .map(([node]) => node).at(-1) ?? null;
}
if (typeof globalThis.MutationObserver === "function") {
  const feedback = elements.workflowSaveFeedback;
  new globalThis.MutationObserver((records) => {
    if (state.workflowStage !== "save") return;
    const node = feedbackToReveal(records, feedback);
    if (!node) return;
    globalThis.setTimeout(() => {
      if (state.workflowStage !== "save" || node.hidden || node.parentNode !== feedback) return;
      const rect = node.getBoundingClientRect();
      if (rect.height === 0 || (rect.top >= 0 && rect.bottom <= globalThis.innerHeight)) return;
      const still = globalThis.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
      node.scrollIntoView({ block: "nearest", behavior: still ? "auto" : "smooth" });
    }, FEEDBACK_REVEAL_DELAY_MS);
  }).observe(feedback, { subtree: true, childList: true, attributes: true, attributeFilter: ["hidden"], attributeOldValue: true });
}
// 아래줄의 변경 수 단추는 바뀐 값 목록을 열고, 편집값 저장·불러오기는 바로 실행한다. 판단은 editor-preset.mjs가 한다.
const editorChanges = createEditorChanges({
  hasSession: () => Boolean(state.editorSessionToken),
  sessionToken: () => state.editorSessionToken,
  canEdit: () => Boolean(state.editorSessionToken) && !anyJobBusy(),
  beforeSave: () => validateEditorForms(),
  beforeApply: () => validateEditorForms({report:false}),
  gameId: () => state.editorGameId,
  nativeIconId: () => state.editorNightlyFull ? nightlySrw4IconId : null,
  // Without the cartridge a v0.4 disc cannot be given Fourth's units.
  nativeReady: () => !state.editorNightlyFull || hasNativeArt(),
  shippedUnits: () => state.editorLinkedDisc ? NIGHTLY_SRW4_ROWS.unit : null,
  // The units and weapons the cartridge adds, as they come.
  cartridgeRows: () => { try { const {units,weapons}=planSrw4UnusedImport(state.editorUnits,state.editorWeapons,state.editorGameId,{iconId:nightlySrw4IconId});return {unit:units,weapon:weapons}; } catch { return null; } },
  aliceDeclined: () => state.editorAliceCrewExplicit && aliceMissing(),
  waitingChanged: () => { setEditorStatus(editorChangeStatus()); updateControls(); },
  limitProblem: async () => (await additionsProblem())?.message ?? null,
  objectiveContext: () => state.editorScenario.objectiveContext,
  validateText:validateEditorText,validateTextBatch:validateEditorTextBatch,
  dialogueSpeakerOptions:()=>state.editorScenario.dialogueSpeakerOptions??[],
  dialogueSpeakerGroup:row=>state.editorScenario.dialogueSpeakerGroup(row),
  setAfterDialogue:(row,json)=>state.editorScenario.setAfterDialogue(row,json),
  setDialogueSpeaker:(row,id)=>state.editorScenario.setDialogueSpeaker(row,id),
  releaseId: () => state.editorBaseReleaseId,
  releaseLabel: (releaseId) => state.releaseRows?.some((row) => row.id === releaseId && row.gameId === state.editorGameId) ? releaseTag(releaseId) : null,
  rows: (kind) => editorRowsFor(kind),
  useStockForPreset: () => scalarNightly(),
  aliases: () => state.editorPilotAliases,
  fields: (kind) => editorFieldsFor(kind),
  fieldLabel: (kind, field) => (kind === "pilot" && field === "hit" ? "명중" : editorFieldLabel(field)),
  rowName: (row) => editorRowName(row),
  abilityName: (id) => (id === 0 ? "없음" : normaliseGameAbilityName(state.editorUnitAbilityNames[id]) || `#${id}`),
  changeCount: () => countEditorChanges(),
  extraChanges:()=>Boolean(state.editorFCampaign)!==state.editorFCampaignOriginal
    ?[{kind:'campaign',name:'F 시나리오 연결',detail:state.editorFCampaign?'F부터 시작 추가 · BIN에 보관 (JSON 제외)':'F 연결 제거 · 기존 편집 유지'}]:[],
  jumpTo: (kind, recordIndex, fields) => focusEditorChange(kind, recordIndex, fields),
  afterApply: records => refreshEditorAfterPreset(records),
  validatePreset:preset=>leaveUnidentified(preset,state.editorBaseReleaseId),
  preparePreset: preset => state.editorScenario.preparePreset(preset),
  announce: (text) => announce(text),
});
// Use the original already selected for the Nightly session to reconstruct the
// authenticated v0.3 baseline. Neither input is written, and no JSON file is needed.
const editorUpgradeRomFile = byId("editorUpgradeRomFile");
const editorUpgradeRomStatus = byId("editorUpgradeRomStatus");
// The candidate whose move to the newest v0.4 runs, or null.
let editorUpgradeRunning = null;
let editorUpgradeCandidate = null;
// From the first press until the new disc is open or refused: the move takes the
// values as they were, so the open session must not change under it. Another
// file that was opened meanwhile is not locked.
const editorMoveRunning=()=>Boolean(state.editorInspectContext?.carry)
  ||Boolean(editorUpgradeRunning)&&editorUpgradeRunning===editorUpgradeCandidate&&editorUpgradeRunning.token===state.editorSessionToken;
let upgradeSaveContext = null;
let upgradeSaveJob = null;
let upgradeSaveFolderFiles = [];
const upgradeSaveDialog = byId("upgradeSaveDialog");
const upgradeSaveStatus = byId("upgradeSaveStatus");
const upgradeSaveSelect = byId("upgradeSaveSelect");
for (const [button,input] of [["upgradeSaveChoose","upgradeSaveFile"],["upgradeSaveChooseFolder","upgradeSaveFolder"]]) {
  byId(button).addEventListener("click",()=>byId(input).click());
  byId(input).addEventListener("change",event=>{
    const files=[...event.target.files];
    event.target.value="";
    if (!files.length) return;
    byId("upgradeSaveSelectLabel").hidden=true;
    if(input==="upgradeSaveFile"){void startUpgradeSave(files[0]);return;}
    upgradeSaveFolderFiles=files.filter(file=>/\.(?:bkr|bcr|sav|srm|brm|ram|bin|dat|gz)$/i.test(file.name)&&file.size>0&&file.size<=8*1024*1024);
    if(upgradeSaveFolderFiles.length>80){
      upgradeSaveFolderFiles=[];
      upgradeSaveStatus.textContent="세이브 후보가 너무 많습니다. 파일을 직접 골라 주세요.";return;
    }
    if(upgradeSaveFolderFiles.length===1){void startUpgradeSave(upgradeSaveFolderFiles[0]);return;}
    if(!upgradeSaveFolderFiles.length){upgradeSaveStatus.textContent="이 폴더에서 세이브 파일을 찾지 못했습니다.";return;}
    upgradeSaveSelect.replaceChildren(new Option("선택해 주세요",""),...upgradeSaveFolderFiles.map((file,i)=>new Option(file.webkitRelativePath||file.name,String(i))));
    byId("upgradeSaveSelectLabel").hidden=false;
    upgradeSaveStatus.textContent="세이브 후보가 여러 개입니다. 이어할 파일을 골라 주세요.";
  });
}
upgradeSaveSelect.addEventListener("change",()=>{if(upgradeSaveSelect.value!=="")void startUpgradeSave(upgradeSaveFolderFiles[Number(upgradeSaveSelect.value)]);});
byId("upgradeSaveSkip").addEventListener("click",()=>{void startUpgradeSave(null);});
byId("upgradeSaveCancel").addEventListener("click",()=>upgradeSaveDialog.close());
async function startUpgradeSave(file){
  const context=upgradeSaveContext;
  if(!context||context.token!==state.editorSessionToken||anyJobBusy()||upgradeSaveJob)return;
  upgradeSaveJob={context,file};
  upgradeSaveDialog.close();
  try{await startEditorOutputJob("EXPORT");}
  finally{if(!state.editorBusy&&upgradeSaveJob?.context===context)upgradeSaveJob=null;}
}
function canUpgradeEditorRom() {
  return Boolean(editorUpgradeCandidate && editorUpgradeCandidate.token===state.editorSessionToken && !state.editorChangeCount);
}
// An older v0.4 image needs nothing else: the worker that has it open makes the
// newest disc of the same kind from it. Only when that patch cannot be fetched
// or does not fit, the move from the original discs is offered below it. The
// first few builds have no patch, so their one button asks for those discs.
const UPGRADE_STAGES = Object.freeze({
  "upgrade-download": {title:"업데이트를 내려받고 있습니다",detail:"이 사이트에 공개된 업데이트 파일의 크기와 SHA-256을 확인합니다."},
  "upgrade-apply": {title:"최신 v0.4로 바꾸고 있습니다",detail:"고른 BIN에 업데이트를 적용하고 결과 전체의 SHA-256을 확인합니다. 원본 파일은 바뀌지 않습니다."},
});
const UPGRADE_FALLBACK_NOTES = Object.freeze({
  NIGHTLY_UPDATE_UNAVAILABLE: "업데이트 파일을 내려받지 못했습니다. 인터넷 연결을 확인한 뒤 같은 단추를 다시 누르거나, 아래 단추로 정품 원본에서 옮기세요.",
  NIGHTLY_UPDATE_UNFIT: "이 BIN에는 업데이트를 바로 적용할 수 없습니다. 아래 단추로 정품 원본에서 옮기세요.",
});
let upgradeDiscJob=null;
function requestUpgradeDisc(){
  const jobId=createJobId();
  state.editorJobId=jobId;state.editorOperation="UPGRADE_DISC";state.editorBusy=true;state.editorActive=true;
  showEditorProgress(UPGRADE_STAGES["upgrade-download"]);
  return new Promise((resolve,reject)=>{
    upgradeDiscJob={resolve,reject};
    try{getEditorWorker().postMessage({type:"UPGRADE_DISC",jobId,sessionToken:state.editorSessionToken});}
    catch(error){upgradeDiscJob=null;finishEditorOperation();reject(error);}
  }).finally(endEditorJob);
}
async function updateOldNightly(candidate){
  if(candidate!==editorUpgradeCandidate||!canUpgradeEditorRom()||editorUpgradeRunning||anyJobBusy())return;
  editorUpgradeRunning=candidate;editorUpgradeRomStatus.textContent="최신 v0.4로 바꾸는 중입니다.";
  try{
    const disc=requestUpgradeDisc();
    updateControls();
    openUpgradedRom(candidate,await disc);
  }catch(error){
    if(candidate!==editorUpgradeCandidate)return;
    const note=Object.hasOwn(UPGRADE_FALLBACK_NOTES,error.code??"")?UPGRADE_FALLBACK_NOTES[error.code]:null;
    if(note){candidate.originals=true;candidate.unfit=error.code==="NIGHTLY_UPDATE_UNFIT";}
    editorUpgradeRomStatus.textContent=note??koreanMessage(error,"최신 v0.4로 바꾸지 못했습니다. 다시 시도해 주세요.");
  }finally{editorUpgradeRunning=null;updateControls();}
}
function refuseEditedMove(){
  showEditorError("v0.4로 옮기지 않았습니다","옮기는 동안 편집값이 바뀌었습니다. 지금 편집값은 그대로 있습니다. 바꾼 값을 되돌리거나, 먼저 저장해서 그 BIN을 다시 연 뒤 옮겨 주세요.");
}
// The clean v0.4 opens as an ordinary session and the edits are put on it
// there, by the same rules as an editor JSON file.
// An in-place Nightly update can include Fourth units. Its size and base
// release alone cannot identify the BIN or its ZIP checksum. Open it by its
// own blocks. Only buildUpgradeBase verifies the plain release target.
function openUpgradedRom(candidate,image,{builtHere=false}={}){
  editorUpgradeRomStatus.textContent="";
  if(candidate!==editorUpgradeCandidate||candidate.token!==state.editorSessionToken){editorUpgradeRomStatus.textContent="그 사이 다른 파일을 열어서 앞의 BIN은 v0.4로 옮기지 않았습니다.";return;}
  if(!canUpgradeEditorRom()){refuseEditedMove();return;}
  if(anyJobBusy()){editorUpgradeRomStatus.textContent="그 사이 다른 작업을 시작해서 v0.4로 옮기지 않았습니다. 그 작업이 끝난 뒤 다시 눌러 주세요.";return;}
  if(!confirmReplaceEditorSession())return;
  state.workflowDestination="editor";
  beginEditorInspection(image,{origin:"patched",localImage:true,builtHere,release:nightlyRelease(candidate.linked?NIGHTLY:SOLO),upgradeFromStable:candidate.saveCatalog,
    carry:candidate.numbers?{numbers:candidate.numbers}:{view:candidate.view}});
}
// Building reads and hashes two whole discs. Slow storage can take minutes, so
// only a worker that stops reporting progress is given up.
const UPGRADE_BUILD_IDLE_MS = 120000;
function buildUpgradeBase(release, sourceFile, donorFile, onProgress = () => {}) {
  const worker = new Worker(new URL("./patch-worker-v3.mjs?v=20261113-alicecopies1&h=627b4062",import.meta.url),{type:"module"});
  const jobId=createJobId(), key=releaseKey(release);
  return new Promise((resolve,reject)=>{
    let timeout=0;
    const alive=()=>{clearTimeout(timeout);timeout=setTimeout(()=>finish(null,Error("v0.4를 만드는 작업이 응답하지 않습니다. 원본 파일이 있는 저장 장치를 확인한 뒤 다시 시도해 주세요.")),UPGRADE_BUILD_IDLE_MS);};
    const finish=(blob,error)=>{clearTimeout(timeout);worker.terminate();error?reject(error):resolve(blob);};
    const send=(data)=>{try{worker.postMessage({jobId,releaseKey:key,...data});}catch(error){finish(null,error);}};
    worker.addEventListener("error",()=>finish(null, Error("Nightly 기준 ROM을 준비하지 못했습니다.")));
    worker.addEventListener("messageerror",()=>finish(null, Error("Nightly 기준 ROM 응답을 읽지 못했습니다.")));
    worker.addEventListener("message",({data:m})=>{
      if(m?.jobId!==jobId)return;
      alive();
      if(m.type==="error"||m.type==="cancelled"){finish(null,Object.assign(Error(upgradeBuildFailure(m.error?.code,donorFile)),{code:m.error?.code}));return;}
      if(m.type==="progress"){onProgress(m);return;}
      if(m.type!=="complete")return;
      const withFCredits=Boolean(donorFile)&&release.target.sha256===NIGHTLY.target.sha256;
      if(m.preparationToken){send({type:"BUILD_PATCH_DOWNLOAD",preparationToken:m.preparationToken,withFCredits});return;}
      const expected=withFCredits?{size:WITH_F_CREDITS_SIZE,sha256:F_CREDITS_HASH}:release.target;
      if(!(m.result?.outputBlob instanceof Blob)||m.result.targetSha256!==expected.sha256||m.result.outputBlob.size!==expected.size){
        finish(null,Error("Nightly 기준 ROM 검증에 실패했습니다."));return;
      }
      if(m.proven?.source&&m.proven.source===release.descriptor.sourceSha256)provenFiles.noteProven(sourceFile,m.proven.source);
      if(donorFile&&m.proven?.donor&&m.proven.donor===release.descriptor.donorSha256)provenFiles.noteProven(donorFile,m.proven.donor);
      finish(m.result.outputBlob);
    });
    alive();
    send({type:"PREPARE_SOURCE",sourceFile,sourceProven:provenFiles.provenAs(sourceFile),...(donorFile?{donorFile,donorProven:provenFiles.provenAs(donorFile)}:{}),patchUrl:release.patch.url,descriptor:release.descriptor});
  });
}
function upgradeBuildFailure(code, donor){
  if(NIGHTLY_DONOR_CODES.has(code))return code==="DONOR_SIZE_MISMATCH"?nightlyDonorRejectMessage(donor?.size??0):NIGHTLY_DONOR_HASH_MESSAGE;
  if(NIGHTLY_SOURCE_CODES.has(code))return "고른 완결편 파일이 정품 원본과 다릅니다. 정품 원본 폴더를 다시 골라 주세요.";
  if(code==="PATCH_FETCH_FAILED")return "v0.4 패치를 내려받지 못했습니다. 인터넷 연결을 확인한 뒤 다시 시도해 주세요.";
  return "정품 원본으로 v0.4를 만들지 못했습니다. 원본 파일을 확인한 뒤 다시 시도해 주세요.";
}
// An F-linked image moves to the F-linked disc of the newest build, which is
// made from both games. An F disc read earlier on this page is used again.
function upgradeDonor(candidate){
  if(!candidate.linked)return null;
  const known=candidate.donor??activeNightlyDonor();
  return known&&nightlyDonorSizeOk(known.size)?trimOptionalFDonor(known):null;
}
const upgradeNeeds=candidate=>!candidate.stock?"final":candidate.linked&&!upgradeDonor(candidate)?"f":null;
function upgradeNeedText(candidate){
  if(upgradeNeeds(candidate)==="f")return " F 본편 정품 원본 폴더를 고르세요.";
  if(!candidate.stock)return candidate.linked&&!upgradeDonor(candidate)?" 완결편 정품 원본 폴더를 고른 뒤 F 본편 정품 원본 폴더를 고르세요.":" 완결편 정품 원본 폴더를 한 번 고르세요.";
  return "";
}
// One folder may hold both games: what is still missing is looked for in it.
async function readUpgradeFolder(candidate, directory){
  const wanted=upgradeNeeds(candidate);
  let missing=null;
  if(!candidate.stock)try{candidate.stock=await normalizeSourceDirectory(directory,SOLO.source.size,SOLO.source.profileId);}
  catch(error){missing=error;}
  if(candidate.linked&&!upgradeDonor(candidate))try{
    candidate.donor=await selectFolderDisc(await directDiscFiles(directory),{trackSize:NIGHTLY.descriptor.donorSize,fullSize:optionalFFullSize});
    if(!candidate.donor&&wanted==="f")throw Error("이 폴더에서 F 본편 정품 Track 1(Rev B 21M)이나 F 전체 트랙 합본 BIN을 찾지 못했습니다.");
  }catch(error){if(wanted==="f")missing=error;}
  if(missing&&upgradeNeeds(candidate)===wanted)throw missing;
}
async function upgradeEditorRom(candidate) {
  if(candidate!==editorUpgradeCandidate || candidate.token!==state.editorSessionToken || editorUpgradeRunning || anyJobBusy())return;
  editorUpgradeRunning=candidate;updateControls();
  try{
    const making=`정품 원본으로 v0.4 ${candidate.linked?"F 연동판":"단독판"}을 만드는 중…`,release=nightlyRelease(candidate.linked?NIGHTLY:SOLO);
    editorUpgradeRomStatus.textContent=making;
    const base=await buildUpgradeBase(release,candidate.stock.blob,upgradeDonor(candidate),message=>{
      const total=Number(message.total),done=Number(message.processed);
      if(total>0&&done>=0)editorUpgradeRomStatus.textContent=`${making} ${Math.min(100,Math.floor(done/total*100))}%`;
    });
    openUpgradedRom(candidate,base,{builtHere:true});
  }catch(error){
    // A disc that is not the original is asked for again at the next press.
    if(NIGHTLY_SOURCE_CODES.has(error.code))candidate.stock=null;
    if(NIGHTLY_DONOR_CODES.has(error.code)){candidate.donor=null;nightlyDonor=null;nightlyDonorLabel="";byId("nightlyFTrack").value="";}
    if(candidate===editorUpgradeCandidate)editorUpgradeRomStatus.textContent=koreanMessage(error,"최신 v0.4로 바꾸지 못했습니다. 고른 파일은 바뀌지 않았습니다. 다시 시도해 주세요.");
  }
  finally{editorUpgradeRunning=null;updateControls();}
}
// The session as the carry module reads it: its rows with what is on screen.
const carryTarget=()=>({gameId:state.editorGameId,srw4Installed:state.editorNightlySrw4,units:state.editorUnits,pilots:state.editorPilots,weapons:state.editorWeapons,upgradeCosts:state.editorUpgradeCosts,
  rewards:state.editorRewards,terrains:state.editorTerrains,scenario:state.editorScenario,collections:editorRowsFor('collection'),debugEntries:state.editorDebugRows,
  criticalFixes:state.editorCriticalRows,exsBeamPoses:state.editorBeamRows,aiPilots:state.editorAliceRows,glyphs:state.editorGlyphRows});
// Numbers of Fourth units wait here until the cartridge adds those units.
let carriedFourth=null;
async function applyCarriedFourth(){
  editorChanges.offerFourth({fileName:"이전 편집 ROM의 제4차 기체"});
  const {token,numbers}=carriedFourth??{};
  if(!numbers||token!==state.editorSessionToken)return;
  try{
    const {carryNightlyNumbers}=await import("./editor-carry.mjs?v=20261113-alicecopies1&h=c8216df0");
    if(token!==state.editorSessionToken)return;
    const {preset,left}=carryNightlyNumbers(numbers,carryTarget());
    editorChanges.offerPreset(preset,{fileName:"이전 편집 ROM의 제4차 기체",leftovers:left});
  }catch(error){
    console.warn("carry failed",error);
    showEditorError("제4차 기체의 이전 수치를 넣지 못했습니다",koreanMessage(error,"기체는 추가했습니다. 수치는 직접 바꿔 주세요."));
  }
}
// The art of Fourth's units comes from the cartridge or from a disc that has it.
const hasNativeArt=()=>state.editorSrw4Connected||state.editorUnits.some(row=>row.original?.srw4Native===true);
const additionRows=()=>({units:state.editorUnits,weapons:state.editorWeapons,glyphs:state.editorGlyphRows});
// What the player put on this disc of the kinds that share a space, with how many
// of each and what the disc takes where one is over it: a save that has no room
// can then say what to take out.
const addedAmounts=(kinds,none="추가한 기체·무기·무장이나 바꾼 이름")=>additionTexts(countAdditions(additionRows(),{linked:state.editorLinkedDisc===true}),{kinds,measured:state.editorNightlyFull===true,disc:optionalFLinked()?"F 연동 전 단독판":"이 판"}).join(", ")||none;
// The F-linked disc is made from the standalone one: what that one has no room
// for stops the save, and only the rest can be left out of the linked disc.
const linkedOverLimits=()=>{
  const over=additionTexts(countAdditions(additionRows(),{linked:true}),{over:true,disc:"F 연동판"}).join(", ");
  const first=additionTexts(countAdditions(additionRows()),{over:true,disc:"단독판"}).join(", ");
  if(first)return `${over?`${over}. `:""}F 연동판은 단독판을 먼저 만들어 옮겨 담는데, 단독판에도 다 들어가지 않습니다: ${first}. 단독판 한도까지 줄여야 F 연동판을 저장할 수 있습니다.`;
  return over?`${over}. 줄이지 않으면 저장할 때 넘는 만큼 빠집니다.`:null;
};
// Right after a move, a link or a loaded file: what would keep this disc from
// being saved, shown and returned, or null. The writer checks the room itself,
// because additions share it.
let roomChecked=null,roomRefusal=null;
async function additionsProblem(){
  const show=(title,message)=>{showEditorError(title,message);return {title,message};};
  const waiting=state.editorUnits.filter(row=>row.srw4Native===true&&!row.original?.srw4Native).length;
  if(waiting&&!hasNativeArt())return show("제4차 원본을 연결해 주세요",`제4차 기체 ${waiting}기를 옮겼습니다. 그림을 다시 넣어야 하므로 기타 탭에서 제4차 카트리지 원본을 연결한 뒤 저장하세요.`);
  const over=optionalFLinked()?linkedOverLimits():null;
  if(over)return show("F 연동판에 다 들어가지 않습니다",over);
  if(scalarNightly()||!bringsAdditions(additionRows())||anyJobBusy())return null;
  roomRefusal=null;
  await new Promise(resolve=>{roomChecked=resolve;void startEditorOutputJob("PREFLIGHT").finally(()=>{if(!state.editorBusy)resolve();});});
  return roomRefusal&&show(roomRefusal.title,roomRefusal.message);
}
// Runs once the clean v0.4 session is open. Everything fits: straight on to the
// save stage. Something cannot follow: stay in the editor with the list.
async function applyCarriedEdits(carry,token){
  let result=null;
  try{
    const {carryLeftovers,carryNightlyNumbers,carryPreset,carrySession}=await import("./editor-carry.mjs?v=20261113-alicecopies1&h=c8216df0");
    if(token!==state.editorSessionToken)return;
    const target=carryTarget();
    const {preset,left,waiting}=carry.numbers?carryNightlyNumbers(carry.numbers,target)
      :{preset:carryPreset(carrySession(carry.view),target),left:carryLeftovers(carry.view)};
    carriedFourth=waiting?{token,numbers:waiting}:null;
    result=editorChanges.offerPreset(preset,{fileName:"이전 편집 ROM",leftovers:left});
  }catch(error){
    console.warn("carry failed",error);
    showEditorError("이전 편집값을 옮기지 못했습니다",koreanMessage(error,"지금 열린 것은 편집하지 않은 v0.4입니다. 이전 편집 ROM은 그대로입니다."));
    return;
  }
  if(!result){announce("따로 확인할 항목이 있습니다. 목록을 확인하고 적용해 주세요.");return;}
  if(await additionsProblem()||token!==state.editorSessionToken)return;
  // The same number as beside it on the save screen.
  const moved=result.applied&&countEditorChanges();
  announce(`${moved?`이전 편집값 ${moved}건을 v0.4에 옮겼습니다.`:"최신 v0.4로 바꿨습니다. 옮길 편집값은 없었습니다."} 새 BIN/CUE를 저장하세요.`);
  navigateWorkflow("save");
}
async function chooseUpgradeOriginal(){
  const candidate=editorUpgradeCandidate;
  if(!candidate||editorUpgradeRunning||anyJobBusy())return;
  if(!upgradeNeeds(candidate))return void upgradeEditorRom(candidate);
  if(!state.fileSystemSupported){editorUpgradeRomFile.click();return;}
  try{
    const dir=await pickWorkflowDirectory(upgradeNeeds(candidate)==="f"?{id:"srwf-f-optional-folder",mode:"read"}:sourceDirectoryPickerOptions());
    if(dir)await acceptUpgradeFolder(candidate,dir);
  }catch(error){
    if(!isPickerCancellation(error)&&candidate===editorUpgradeCandidate)editorUpgradeRomStatus.textContent="정품 원본 폴더를 열 수 없습니다.";
  }
}
async function acceptUpgradeFolder(candidate, directory){
  if(candidate!==editorUpgradeCandidate||candidate.token!==state.editorSessionToken||editorUpgradeRunning||anyJobBusy())return;
  editorUpgradeRunning=candidate;updateControls();
  editorUpgradeRomStatus.textContent="폴더에서 정품 원본을 찾고 있습니다.";
  let ready=false;
  try{
    await readUpgradeFolder(candidate,directory);
    ready=!upgradeNeeds(candidate);
    if(!ready)editorUpgradeRomStatus.textContent=`완결편 원본을 찾았습니다. ${candidate.originals?"아래 ‘정품 원본에서 옮기기’를 한 번 더":"같은 단추를 다시"} 눌러 F 본편 정품 원본 폴더를 고르세요.`;
  }catch(error){editorUpgradeRomStatus.textContent=typeof error?.code==="string"&&error.code.startsWith("SOURCE_")?friendlyDiscSourceError(error.code,SOLO.gameId).message:koreanMessage(error,"정품 원본 폴더를 읽지 못했습니다.");}
  finally{editorUpgradeRunning=null;updateControls();}
  if(ready)await upgradeEditorRom(candidate);
}
editorUpgradeRomFile.addEventListener("change",()=>{
  const files=editorUpgradeRomFile.files;
  if(files?.length&&editorUpgradeCandidate)try{void acceptUpgradeFolder(editorUpgradeCandidate,editorDirectoryFromFiles(files));}
  catch(error){editorUpgradeRomStatus.textContent=koreanMessage(error,"정품 원본 폴더를 읽지 못했습니다.");}
  editorUpgradeRomFile.value="";
});
async function prepareSaveMigrationTarget({signal}={}){
  const sessionToken=state.editorSessionToken,saveNameSupport=state.editorSaveNameSupport,baseTargetSha256=state.editorBaseTargetHash;
  if(!validateEditorForms())throw Error('입력한 편집값을 확인해 주세요.');
  // The owning worker authenticates its actual output with the matching public
  // or review profile. Re-inspecting a review BIN through the public-only core
  // rejects a valid target and repeats a full-disc read on the main thread.
  const source=await requestEditorOutputSource({signal,includeSaveCatalog:true});
  const view=source.saveCatalog;
  if(view.targetHash!==source.descriptor.targetSha256)throw Error('확정한 대상 ROM과 호환 검사 결과가 다릅니다.');
  if(state.editorSessionToken!==sessionToken||view.baseTargetSha256!==baseTargetSha256)throw Error('대상 ROM이 바뀌었습니다. 다시 검사해 주세요.');
  return {...view,sessionToken,saveNameSupport};
}
async function prepareSaveEditorCatalog({signal}={}){
  signal?.throwIfAborted();
  if(!validateEditorForms())throw Error('ROM 편집값을 확인한 뒤 세이브를 열어 주세요.');
  const token=state.editorSessionToken,revision=state.editorEditRevision;
  if(saveCatalogPreparation?.token===token&&saveCatalogPreparation.revision===revision)return saveCatalogPreparation.promise;
  if(!token||anyJobBusy())throw Error('ROM 작업이 끝난 뒤 세이브를 열어 주세요.');
  if(saveCatalogSnapshot?.token===token&&saveCatalogSnapshot.revision===revision)return saveCatalogSnapshot.view;
  if(scalarNightly()){
    const view={targetHash:state.editorTargetHash,gameId:state.editorGameId,pilots:state.editorPilots,units:state.editorUnits};
    saveCatalogSnapshot={token,revision,view,pilotSupport:null};return view;
  }
  const pending={token,revision};
  state.editorSaveCatalogPreparing=true;
  pending.promise=(async()=>{
    const source=await requestEditorOutputSource({signal,includeSaveCatalog:true});
    if(token!==state.editorSessionToken||revision!==state.editorEditRevision)throw Error('ROM 편집 내용이 바뀌었습니다. 세이브를 다시 열어 주세요.');
    const view=source.saveCatalog;
    const pilotSupport=savePilotAuthority?.accept(source.event,{gameId:view.gameId,sessionToken:token,sourceSessionToken:view.sessionToken,targetHash:view.targetHash,baseTargetSha256:view.baseTargetSha256})??null;
    saveCatalogSnapshot={token,revision,view,pilotSupport,blob:source.blob,saveOutput:source.saveOutput};
    return view;
  })().finally(()=>{if(saveCatalogPreparation===pending){saveCatalogPreparation=null;state.editorSaveCatalogPreparing=false;updateControls();}});
  saveCatalogPreparation=pending;updateControls();return pending.promise;
}
function prepareSaveGameBundle({token,revision,outputHash}){
  const snapshot=saveCatalogSnapshot, output=snapshot?.saveOutput;
  if(!snapshot||snapshot.token!==token||snapshot.revision!==revision||token!==state.editorSessionToken
     ||revision!==state.editorEditRevision||snapshot.view.targetHash!==outputHash||outputHash!==output?.sha256
     ||outputHash===state.editorTargetHash||!(snapshot.blob instanceof Blob)
     ||output.receipt?.schema!=='srwf.editor-output-receipt.v1'||output.receipt.sha256!==outputHash||output.receipt.size!==snapshot.blob.size
     ||output.receipt?.gameId!==state.editorGameId||output.receipt?.baseTargetSha256!==state.editorBaseTargetHash)
    throw Error('연결된 게임 파일을 확인하지 못했습니다. 현재 ROM과 편집값을 확인한 뒤 다시 준비하세요.');
  const pair=makeEditorDownloadPair({...output,outputBlob:snapshot.blob});
  rememberEditorOutputReceipt(output.receipt);
  return {...pair,outputHash,verifiedBinCrc32:output.verifiedBinCrc32};
}
function openSaveEditor(){
  return saveEditor.openPrepared(prepareSaveEditorCatalog);
}
function prepareMigrationNameGlyphs(names,{signal,token,revision}={}){
  signal?.throwIfAborted();
  if(!state.editorSessionToken||anyJobBusy())throw Error('ROM 작업이 끝난 뒤 이름 글자를 준비해 주세요.');
  if(token!==state.editorSessionToken||revision!==state.editorEditRevision)throw Error('대상 ROM 또는 편집 내용이 바뀌었습니다. 다시 준비해 주세요.');
  if(!validateEditorForms())throw Error('입력한 편집값을 확인해 주세요.');
  if(!Array.isArray(names)||names.length>32768)throw Error('세이브 이름 목록을 확인할 수 없습니다.');
  if(!state.editorGlyphSource||!state.editorGlyphRows.length)throw Error('현재 ROM에는 확인된 추가 글자 공간이 없습니다. 이 이름을 자동으로 준비할 수 없습니다.');
  const overrides=names.map(entry=>{
    if(!entry||typeof entry.text!=='string'||entry.text.length>64||!['string','number'].includes(typeof entry.key)||typeof entry.field!=='string'||!/^\w{1,32}$/.test(entry.field))throw Error('세이브 이름 항목을 확인할 수 없습니다.');
    return {kind:'save',owner:`save:migration:${entry.key}:${entry.field}`,text:entry.text};
  });
  // Plan the whole batch first. Pool exhaustion never leaves a partial mapping.
  const plan=editorGlyphPlan(overrides),before=new Set(state.editorGlyphEntries.map(entry=>entry.unicode));
  const added=plan.entries.filter(entry=>!before.has(entry.unicode)).map(entry=>entry.unicode);
  signal?.throwIfAborted();
  for(const item of overrides)state.editorSaveNameTexts.set(item.owner,item.text);
  commitEditorGlyphPlan(plan);updateEditorStatus('glyph',state.editorGlyphRows[0]);
  return {token:state.editorSessionToken,revision:state.editorEditRevision,added,total:plan.entries.length};
}
const unitUpgradeUI=createUnitUpgradeUI({session:()=>({gameId:state.editorGameId,sessionToken:state.editorSessionToken,units:state.editorUnits,weapons:state.editorWeapons}),
 canEdit:()=>Boolean(state.editorSessionToken)&&!anyJobBusy(),beforeOpen:()=>validateEditorForms(),beforeApply:()=>validateEditorForms({report:false}),label:editorFieldLabel,
 abilityName:id=>normaliseGameAbilityName(state.editorUnitAbilityNames[id])||`#${id}`,afterApply:()=>refreshEditorAfterPreset(),announce});
const editorPartName = id => {
    const name = normaliseGameAbilityName(state.editorPartNames[id]);
    // Both authenticated stock tables name id 21 リペアキットＳ. The accepted Final translation
    // points this label at a UI sentence; correct the editor label without rewriting accepted bytes.
    return id === 21 && name === "변경할 수 있습니다." ? "리페어 키트 S" : name || `파츠 #${id}`;
};
const costEditor = createCostEditor({
  rows: () => state.editorUpgradeCosts,
  weaponClass: () => selectedEditorRow("weapon")?.upgradeCostClass,
  uses: row => row.type === "unit" ? `모든 기체의 ${row.group} 개조에 적용됩니다.`
    : state.editorWeapons.filter(w => w.upgradeCostClass === row.category && w.editable && w.defaultVisible !== false)
      .slice(0, 2).map(w => editorRowName(w)).join(" · "),
  canEdit: () => Boolean(state.editorSessionToken) && !anyJobBusy(),
  onChange: row => updateEditorStatus("upgrade", row),
});
const weaponNameControl=createWeaponNameControl({encodeText:encodeEditorInput,textOptions:()=>({glyphMap:state.editorGlyphMap}),container:byId('weaponNameControl'),row:()=>selectedEditorRow('weapon'),gameId:()=>state.editorGameId,
  canEdit:()=>Boolean(state.editorSessionToken)&&!anyJobBusy(),onInvalid:invalidateEditorDraft,
  onChange:row=>{refreshRecordOption('weapon',row);EDITOR_UI.weapon.heading.textContent=`${editorRowName(row)} · #${row.recordIndex}`;updateEditorStatus('weapon',row);},
});
const weaponDialogueSource=createWeaponDialogueSource({container:byId('weaponDialogueSource'),row:()=>selectedEditorRow('weapon'),rows:()=>state.editorWeapons,
  canEdit:()=>Boolean(state.editorSessionToken)&&!anyJobBusy(),
  pilotContext:current=>battleDialogueContext(current),readDialogue:requestBattleDialogue,sessionKey:()=>state.editorSessionToken,onPilotChange:()=>animationPreview.select(),
  onChange:row=>{EDITOR_UI.weapon.form.querySelector('[data-editor-field="voiceType"]').value=String(row.voiceType);renderEditorDiff('weapon',row);updateEditorStatus('weapon',row);},
});
const unitWeaponEditor=createUnitWeaponEditor({encodeText:encodeEditorInput,textOptions:()=>({glyphMap:state.editorGlyphMap}),weapons:()=>state.editorWeapons,
  dialoguePilotContext:battleDialogueContext,readDialogue:requestBattleDialogue,sessionKey:()=>state.editorSessionToken,onPilotChange:()=>unitAnimationPreview.select(),
  gameId:()=>state.editorGameId,criticalFixEnabled:criticalFixEnabled,onInvalid:invalidateEditorDraft,
  panel:byId('unitWeaponDetail'),workarea:byId('unitWeaponWorkarea'),
  row:id=>rowIndexMaps.weapon.get(id),name:editorRowName,
  canEdit:()=>Boolean(state.editorSessionToken)&&!anyJobBusy(),help:fieldHelp,
  choices:(field,row)=>field==='requiredSkill'
    ?[...new Set([...(WEAPON_REQUIRED_SKILL_EDIT_IDS[state.editorGameId]??[]),row.original?.requiredSkill].filter(Number.isSafeInteger))].sort((a,b)=>a-b).map(value=>({value,label:requiredSkillLabel(value)}))
    :[...EDITOR_UI.weapon.form.querySelector('[data-editor-field="voiceType"]').options].map(option=>({value:Number(option.value),label:option.textContent})),
  onSelect:row=>{
    if(selectEditorRecord('weapon',row.recordIndex,{scroll:false})===false)return false;
    unitPreviewWeapon=row.recordIndex;unitAnimationPreview.select();return true;
  },
  onChange:row=>{
    if(selectedEditorRow('weapon')?.recordIndex===row.recordIndex)renderEditorRecord('weapon',row);
    refreshRecordOption('weapon',row);updateEditorStatus('weapon',row);
  },
  highlight:id=>highlightUnitWeapon(id),
  openCost:row=>costEditor.focus(50+(row.upgradeCostClass??0)*11),
  reveal:input=>{selectEditorTab('unit',{render:false});setEditorPage('unit','extra');editorLayouts.get('unit')?.reveal(input);},
});
const entityArtwork = createEntityArtwork({
  model: () => state.editorScenario,
  session: () => state.editorSessionToken,
  pilot: id => editorAllRows('pilot').find(row => row.recordIndex === id),
  portrait: id => state.editorWorker ? requestSaveEditorPreview('pilot', id) : null,
});
const rewardEditor = createRewardEditor({
  rows: () => state.editorRewards,
  model: () => state.editorScenario,
  appendArtwork: (...args) => entityArtwork.append(...args),
  partName: editorPartName,
  canEdit: () => Boolean(state.editorSessionToken) && !anyJobBusy(),
  onChange: (row) => updateEditorStatus("reward", row),
  open: () => selectEditorTab("reward", { render: false }),
  openUse: (kind, recordIndex) => {
    selectEditorTab("scenario", { render: false });
    return scenarioEditor.focus(kind, recordIndex, ["rewardSelector"]);
  },
});
const terrainEditor = createTerrainEditor({
  rows: () => state.editorTerrains,
  name: row => normaliseGameAbilityName(row.name) || `지형 #${row.recordIndex}`,
  canEdit: () => Boolean(state.editorSessionToken) && !anyJobBusy(),
  onChange: row => updateEditorStatus("terrain", row),
  open: () => selectEditorTab("terrain", { render: false }),
  examples: id => state.editorScenario.graphics.examples(state.editorScenario, id),
  openMap: target => { selectEditorTab("scenario", { render: false }); scenarioEditor.openCell(target); },
});
const scenarioEditor = createScenarioEditor({
  validateDialogueText:(row,text)=>{invalidateEditorDownloads();return acceptEditorDialogue(row,text);},
  validateDialoguePages:(row,json)=>{invalidateEditorDownloads();return acceptEditorDialogue(row,json,'pagesJson');},
  validateDialogueAfter:(row,json)=>{invalidateEditorDownloads();return acceptEditorDialogue(row,json,'afterDialogueJson');},
  setAfterDialogue:(row,json)=>state.editorScenario.setAfterDialogue(row,json),
  dialogueSpeakerOptions:()=>state.editorScenario.dialogueSpeakerOptions??[],
  validateDialogueSpeaker:(row,id)=>validateScenarioDialogueSpeaker(row,id,{speakerOptions:state.editorScenario.dialogueSpeakerOptions??[]}),
  setDialogueSpeaker:(row,id)=>state.editorScenario.setDialogueSpeaker(row,id),
  model: () => state.editorScenario,
  appendArtwork: (...args) => entityArtwork.append(...args),
  combatRows: kind => kind === 'unit' ? state.editorUnits : state.editorPilots,
  pilotAliases: () => state.editorPilotAliases,
  rewardRows: () => state.editorRewards,
  partName: editorPartName,
  openReward: id => { const target=state.editorRewards.find(row=>row.aliases.includes(id));if(target){selectEditorTab("reward",{render:false});rewardEditor.focus(target.recordIndex);} },
  terrainName: id => normaliseGameAbilityName(state.editorTerrains.find(row => row.recordIndex === id)?.name ?? '') || `지형 #${id}`,
  canEdit: () => Boolean(state.editorSessionToken) && !anyJobBusy(),
  onChange: (kind, row) => {
    if (EDITOR_TYPES.includes(kind)) {
      refreshRecordOption(kind, row);
      if (selectedEditorRow(kind)?.recordIndex === row.recordIndex) renderEditorRecord(kind, row);
    }
    updateEditorStatus(kind, row);
  },
  open: () => selectEditorTab("scenario", { render: false }),
  openTerrain: id => { selectEditorTab("terrain", { render: false }); terrainEditor.focus(id); },
});
const editorSearchTools = createEditorSearchTools({
  session: () => ({ gameId: state.editorGameId, units: state.editorUnits, pilots: state.editorPilots, weapons: state.editorWeapons, pilotAliases: state.editorPilotAliases }),
  token: () => state.editorSessionToken,
  revision: () => state.editorEditRevision,
  canEdit: () => Boolean(state.editorSessionToken) && !anyJobBusy(),
  allRows: (kind) => editorAllRows(kind),
  textRows: (kind) => filterRecords(editorListRows(kind), EDITOR_UI[kind].search.value ?? "", row => recordSearchText(kind, row)),
  visibleRows: (kind) => visibleRecordRows(kind),
  query: (kind) => EDITOR_UI[kind].search.value ?? "",
  isModified: (kind, row) => recordRowIsModified(kind, row),
  rowName: (row) => editorRowName(row),
  choices: (kind, field) => {
    if (kind === "unit") return state.editorUnitAbilityNames.flatMap((name, id) => id > 0 && name ? [{ id, name: normaliseGameAbilityName(name) || `#${id}` }] : []);
    const found = new Map();
    for (const row of state.editorPilots) for (const entry of field === "spirit" ? spiritCatalog(row) : skillCatalog(row)) if (entry.id > 0 && entry.name) found.set(entry.id, { id: entry.id, name: entry.name });
    return [...found.values()].sort((a, b) => a.id - b.id);
  },
  beforeOpen: () => closeGameplayHelp(),
  beforeApply: options => validateEditorForms(options),
  refresh: (kind) => renderRecordList(kind),
  afterApply: () => refreshEditorAfterPreset(),
  announce: (text) => announce(text),
});
window.addEventListener("resize", updatePatchImageWidth);
window.addEventListener("resize", () => { for (const layout of editorLayouts.values()) layout.schedule(); });
if (typeof ResizeObserver === "function") {
  new ResizeObserver(() => { for (const layout of editorLayouts.values()) layout.schedule(); }).observe(elements.editorWorkspace);
}
document.fonts?.ready.then(() => { for (const layout of editorLayouts.values()) layout.schedule(); });
window.addEventListener("beforeunload", warnWhileBusy);
window.addEventListener("pagehide", handlePageHide);


function byId(id) {
  const node = document.getElementById(id);
  if (!node) {
    throw new Error(`Required UI element is missing: ${id}`);
  }
  return node;
}

function supportsReadOnlyEditor() {
  return typeof File === "function" && typeof Blob === "function" &&
    typeof DecompressionStream === "function" && typeof Worker === "function";
}

function detectFileSystemSupport() {
  return Boolean(
    window.isSecureContext
      && typeof window.showDirectoryPicker === "function"
      && typeof FileSystemDirectoryHandle !== "undefined"
      && typeof FileSystemDirectoryHandle.prototype.getFileHandle === "function"
      && typeof FileSystemDirectoryHandle.prototype.entries === "function"
      && typeof DecompressionStream === "function"
      && typeof Worker === "function",
  );
}

function sourceSupportCopy(gameId = state.selectedGameId ?? state.release?.gameId) {
  return SOURCE_SUPPORT_COPY.get(gameId) ?? GENERIC_SOURCE_SUPPORT_COPY;
}

// 새로 만들 BIN의 크기 안내는 선택한 릴리스의 결과 크기(release.target.size)를 따른다.
// v1 릴리스는 결과가 원본과 같은 크기라 기존 문구(579 MB / 520 MB)와 같다.
function outputImageSizeLabel(release, gameId) {
  if (
    release
    && release.gameId === gameId
    && Number.isSafeInteger(release.target?.size)
    && release.target.size > 0
  ) {
    return `${Math.round(release.target.size / 1_000_000)} MB`;
  }
  return sourceSupportCopy(gameId).imageSize;
}

function outputImageSize(gameId = state.selectedGameId ?? state.release?.gameId) {
  return outputImageSizeLabel(state.release, gameId);
}

function showBrowserCompatibility() {
  elements.compatibilityBadge.classList.remove("is-supported", "is-unsupported");
  if (state.fileSystemSupported) {
    elements.compatibilityBadge.classList.add("is-supported");
    elements.compatibilityBadge.lastChild.textContent = " 패치 지원";
    elements.sourceHelp.textContent = "원본 파일이 들어 있는 폴더를 한 번만 고르세요. 합본 IMG/BIN 또는 CUE와 Track 1·2·3 BIN을 자동으로 찾아 가상 결합하며 원본은 변경하지 않습니다.";
    return;
  }
  if (supportsReadOnlyEditor()) {
    elements.compatibilityBadge.classList.add("is-supported");
    elements.compatibilityBadge.lastChild.textContent = " 파일 다운로드 지원";
    elements.compatibilityBadge.title = "원본은 읽기만 하고 새 BIN/CUE를 각 파일로 다운로드합니다.";
    return;
  }

  elements.compatibilityBadge.classList.add("is-unsupported");
  elements.compatibilityBadge.lastChild.textContent = " 파일 처리 미지원";
  const imageSize = outputImageSize();
  // 이 경로는 브라우저가 파일을 통째로 받아 쓰므로 크롬 계열보다 훨씬 느리다.
  elements.sourceHelp.textContent = `이 브라우저에서는 원본 폴더에 약 ${imageSize}의 새 BIN/CUE를 안전하게 만들 수 없습니다.`
    + " 다운로드 방식으로 진행되어 저장이 크게 느려집니다 — PC라면 크롬이나 엣지를 권합니다."
    + " 버튼을 눌러 지원 환경을 확인하세요.";
}

async function loadReleaseIndex() {
  const index = await fetchJsonDocument(RELEASE_INDEX_URL);
  validateReleaseIndex(index);
  state.games = validateGames(index.games);
  state.stockProfiles = validateStockProfiles(index.stock_profiles);
  state.releaseRows = index.releases.map(validateReleaseRow);
  if (new Set(state.releaseRows.map((row) => row.id)).size !== state.releaseRows.length) {
    throw new PatcherError("INDEX_DUPLICATE_RELEASE", "Release ids must be unique");
  }
  validateGameBindings(index.project.status);
  validateFontReleaseGroups();
  const selectable = [...state.games.values()].filter(isSelectableGame);
  replaceGameOptions(selectable);
  const initialGame = selectable.find((game) => game.status === HAS_ACCEPTED_RELEASE)
    ?? selectable[0];
  if (!initialGame) {
    throw new PatcherError("INDEX_STATE_CONFLICT", "At least one public game entry is required");
  }
  await activateGame(initialGame.id);
}

function validateReleaseIndex(index) {
  requireExactOwnKeys(
    index,
    ["$schema", "schema", "project", "games", "stock_profiles", "releases"],
    "release index",
    "INDEX_INVALID",
  );
  if (index.$schema !== INDEX_SCHEMA_REFERENCE) {
    throw new PatcherError("INDEX_SCHEMA_MISMATCH", "Release index must reference the local public schema");
  }
  if (index.schema !== INDEX_SCHEMA) {
    throw new PatcherError("INDEX_SCHEMA_MISMATCH", "Unsupported release index schema");
  }
  requireExactOwnKeys(
    index.project,
    ["id", "status"],
    "release index project",
    "INDEX_INVALID",
  );
  if (index.project.id !== PROJECT_ID) {
    throw new PatcherError("INDEX_PROJECT_MISMATCH", "Unexpected release project");
  }
  if (![NO_ACCEPTED_RELEASE, HAS_ACCEPTED_RELEASE].includes(index.project.status)) {
    throw new PatcherError("INDEX_INVALID", "Release project status is not recognized");
  }
  if (!Array.isArray(index.games) || !Array.isArray(index.stock_profiles) || !Array.isArray(index.releases)) {
    throw new PatcherError("INDEX_INVALID", "Release index arrays are missing");
  }
}

function validateGames(games) {
  if (!Array.isArray(games) || games.length !== PUBLIC_GAME_IDS.size) {
    throw new PatcherError("GAME_CATALOG_INVALID", "The complete public game catalog is required");
  }
  const result = new Map();
  for (const game of games) {
    requireExactOwnKeys(
      game,
      ["id", "label", "status", "defaultReleaseId"],
      "game entry",
      "GAME_CATALOG_INVALID",
    );
    if (!PUBLIC_GAME_IDS.has(game.id) || result.has(game.id)) {
      throw new PatcherError("GAME_CATALOG_INVALID", "Game ids must be known and unique");
    }
    requireBoundedString(game.label, "game label", 160, "GAME_CATALOG_INVALID");
    if (![NO_ACCEPTED_RELEASE, HAS_ACCEPTED_RELEASE].includes(game.status)) {
      throw new PatcherError("GAME_CATALOG_INVALID", "Game release status is invalid");
    }
    if (
      (game.status === NO_ACCEPTED_RELEASE && game.defaultReleaseId !== null)
      || (game.status === HAS_ACCEPTED_RELEASE
        && (typeof game.defaultReleaseId !== "string"
          || !/^[a-z0-9][a-z0-9._-]{0,63}$/.test(game.defaultReleaseId)))
    ) {
      throw new PatcherError("GAME_CATALOG_INVALID", "Game default release conflicts with its status");
    }
    result.set(game.id, Object.freeze({ ...game }));
  }
  return result;
}

function validateStockProfiles(profiles) {
  if (!Array.isArray(profiles)) {
    throw new PatcherError("STOCK_PROFILE_INVALID", "Stock profiles must be an array");
  }
  if (profiles.length !== PINNED_STOCK_PROFILES.size) {
    throw new PatcherError("STOCK_PROFILE_INVALID", "Every currently supported stock profile is required");
  }
  const result = new Map();
  for (const profile of profiles) {
    requireExactOwnKeys(
      profile,
      [
        "gameId",
        "id",
        "label",
        "size",
        "sha256",
        "sectorCount",
        "sectorSize",
        "userDataOffset",
        "userDataSize",
        "track",
      ],
      "stock profile",
      "STOCK_PROFILE_INVALID",
    );
    requireBoundedString(profile.label, "stock profile label", 160, "STOCK_PROFILE_INVALID");
    const pinned = PINNED_STOCK_PROFILES.get(profile.id);
    if (!pinned || result.has(profile.id)) {
      throw new PatcherError("STOCK_PROFILE_INVALID", "Stock profile ids must be pinned and unique");
    }
    for (const key of [
      "gameId",
      "id",
      "size",
      "sha256",
      "sectorCount",
      "sectorSize",
      "userDataOffset",
      "userDataSize",
      "track",
    ]) {
      if (profile[key] !== pinned[key]) {
        throw new PatcherError("STOCK_PROFILE_INVALID", `Stock profile ${key} is not the pinned value`);
      }
    }
    result.set(profile.id, Object.freeze({ ...profile }));
  }
  return result;
}

function validateReleaseRow(row) {
  requireExactOwnKeys(
    row,
    ["gameId", "id", "state", "label", "manifest", "manifestSha256"],
    "release row",
    "RELEASE_ROW_INVALID",
  );
  requireNonEmptyString(row.id, "release id");
  if (!PUBLIC_GAME_IDS.has(row.gameId)) {
    throw new PatcherError("RELEASE_ROW_INVALID", "Release game id is not recognized");
  }
  if (!/^[a-z0-9][a-z0-9._-]{0,63}$/.test(row.id)) {
    throw new PatcherError("RELEASE_ROW_INVALID", "Release id contains unsupported characters");
  }
  if (row.state !== ACCEPTED) {
    throw new PatcherError("RELEASE_NOT_ACCEPTED", "Release row is not accepted");
  }
  requireBoundedString(row.label, "release label", 160, "RELEASE_ROW_INVALID");
  requireRelativeReference(row.manifest, "release manifest");
  if (row.manifest !== expectedManifestReference(row.id)) {
    throw new PatcherError("RELEASE_ROW_INVALID", "Release manifest path is not canonical");
  }
  requireSha256(row.manifestSha256, "release manifest SHA-256");
  return Object.freeze({
    gameId: row.gameId,
    id: row.id,
    state: row.state,
    label: row.label,
    manifest: row.manifest,
    manifestSha256: row.manifestSha256.toLowerCase(),
  });
}

function validateGameBindings(projectStatus) {
  for (const profile of state.stockProfiles.values()) {
    if (!state.games.has(profile.gameId)) {
      throw new PatcherError("GAME_PROFILE_MISMATCH", "A stock profile references an unknown game");
    }
  }
  for (const row of state.releaseRows) {
    if (!state.games.has(row.gameId)) {
      throw new PatcherError("GAME_RELEASE_MISMATCH", "A release references an unknown game");
    }
  }
  let acceptedGameCount = 0;
  for (const game of state.games.values()) {
    const rows = state.releaseRows.filter((row) => row.gameId === game.id);
    if (game.status === NO_ACCEPTED_RELEASE) {
      if (rows.length !== 0 || game.defaultReleaseId !== null) {
        throw new PatcherError("INDEX_STATE_CONFLICT", "An unavailable game cannot have public releases");
      }
      continue;
    }
    acceptedGameCount += 1;
    if (!rows.length || !rows.some((row) => row.id === game.defaultReleaseId)) {
      throw new PatcherError("INDEX_STATE_CONFLICT", "A published game requires its default accepted release");
    }
  }
  const expectedProjectStatus = acceptedGameCount ? HAS_ACCEPTED_RELEASE : NO_ACCEPTED_RELEASE;
  if (projectStatus !== expectedProjectStatus) {
    throw new PatcherError("INDEX_STATE_CONFLICT", "Project status conflicts with per-game release states");
  }
}

/* 폰트 묶음이 모호한 인덱스(같은 버전의 기존 id 와 -a/-b/-c 공존, 같은 폰트
   중복, 묶음 안 label 불일치)는 게임을 고를 때가 아니라 부팅 때 막는다. */
function validateFontReleaseGroups() {
  for (const gameId of state.games.keys()) {
    try {
      groupFontReleases(state.releaseRows.filter((row) => row.gameId === gameId));
    } catch {
      throw new PatcherError("INDEX_STATE_CONFLICT", "Font release groups are ambiguous");
    }
  }
}

function replaceGameOptions(games) {
  const options = games.map((game) => {
    const option = document.createElement("option");
    option.value = game.id;
    option.textContent = game.status === HAS_ACCEPTED_RELEASE
      ? game.label
      : `${game.label} · 준비 중`;
    return option;
  });
  elements.gameSelect.replaceChildren(...options);
}

/* 목록은 언제나 최신이 위다. 인덱스에 새 행을 어디에 넣든 화면 순서가
   흔들리지 않도록, 표시 순서는 여기서 정한다. 날짜는 릴리스 id 에 박혀
   있다(`srwf-f-20260823-v0-3`). 날짜가 같으면 폰트 접미사(-a/-b/-c)를 뗀
   버전 id 로 내림차순, 같은 버전 안에서는 폰트 a·b·c 순으로 둔다.
   접미사째로 비교하면 같은 날 핫픽스(`-v0-4-1-a`)가 `-v0-4-a` 아래로 간다. */
const RELEASE_DATE_PATTERN = /-(\d{8})-/;

function releaseSortKey(row) {
  const matched = RELEASE_DATE_PATTERN.exec(row.id);
  return matched ? matched[1] : "";
}

function sortReleasesNewestFirst(rows) {
  return [...rows].sort((left, right) => {
    const leftDate = releaseSortKey(left);
    const rightDate = releaseSortKey(right);
    if (leftDate !== rightDate) {
      return rightDate.localeCompare(leftDate);
    }
    const leftIdentity = fontReleaseIdentity(left);
    const rightIdentity = fontReleaseIdentity(right);
    if (leftIdentity.groupId !== rightIdentity.groupId) {
      return rightIdentity.groupId.localeCompare(leftIdentity.groupId);
    }
    return (leftIdentity.revision ?? "").localeCompare(rightIdentity.revision ?? "");
  });
}

function replaceReleaseOptions(rows) {
  const options = groupFontReleases(rows).map((group) => {
    const option = document.createElement("option");
    option.value = group.id;
    option.textContent = group.rows[0].label;
    return option;
  });
  elements.releaseSelect.replaceChildren(...options);
}

function selectedFontGroup() {
  return groupFontReleases(state.visibleReleaseRows)
    .find((group) => group.id === elements.releaseSelect.value);
}

function replaceFontOptions(row = null) {
  const identity = row ? fontReleaseIdentity(row) : null;
  const group = row ? groupFontReleases(state.visibleReleaseRows)
    .find((candidate) => candidate.id === identity.groupId) : null;
  const options = FONT_REVISIONS.map((font) => {
    const option = document.createElement("option");
    option.value = font.id;
    option.disabled = !selectFontRelease(group, font.id);
    option.textContent = `${font.label}${option.disabled ? " · 미등록" : ""}`;
    return option;
  });
  if (!identity?.revision) {
    const placeholder = document.createElement("option");
    placeholder.value = "";
    placeholder.textContent = row ? "이 버전은 폰트 선택을 지원하지 않습니다" : "폰트 릴리스 확인 대기";
    options.unshift(placeholder);
  }
  elements.fontSelect.replaceChildren(...options);
  elements.fontSelect.value = identity?.revision ?? "";
  replaceFontPreviews(row);
  // 폰트별 릴리스가 없는 게임에서는 칸 자체를 뺀다. 한 화면 레이아웃이라
  // 쓸 수 없는 선택 칸이 카드 높이를 먹으면 패치 노트 버튼이 밀려 잘린다.
  elements.fontSelector.hidden = row===NIGHTLY_ROW || !groupFontReleases(state.visibleReleaseRows)
    .some((candidate) => candidate.revisioned);
}

function replaceFontPreviews(row = null) {
  const identity = row ? fontReleaseIdentity(row) : null;
  const group = row ? groupFontReleases(state.visibleReleaseRows)
    .find((candidate) => candidate.id === identity.groupId) : null;
  const show = Boolean(group?.revisioned);
  elements.fontPreview.hidden = !show;
  elements.fontHelp.hidden = show;
  elements.fontSelector.classList.toggle("is-visual", show);
  elements.fontSelect.tabIndex = show ? -1 : 0;
  if (show) {
    elements.fontSelect.setAttribute("aria-hidden", "true");
  } else {
    elements.fontSelect.removeAttribute("aria-hidden");
  }
  if (!show) {
    elements.fontPreview.replaceChildren();
    return;
  }
  const previewsDisabled = elements.fontSelect.disabled;
  elements.fontPreview.replaceChildren(...FONT_REVISIONS.map((font) => {
    const available = Boolean(selectFontRelease(group, font.id));
    const selected = identity?.revision === font.id;
    const button = document.createElement("button");
    button.type = "button";
    button.className = "font-preview";
    button.dataset.font = font.id;
    button.dataset.available = available ? "true" : "false";
    button.disabled = !available || previewsDisabled;
    button.setAttribute("aria-pressed", selected ? "true" : "false");
    button.setAttribute("aria-label", `${font.shortLabel} · ${FONT_PREVIEW_SAMPLE.text}`);
    button.title = available ? font.shortLabel : `${font.shortLabel} · 미등록`;
    const image = document.createElement("img");
    const imageUrl = new URL(fontPreviewSrc(font, FONT_PREVIEW_SAMPLE.id), SITE_ROOT_URL);
    imageUrl.searchParams.set("v", STATIC_ASSET_REVISION);
    image.src = imageUrl.href;
    image.alt = "";
    image.width = FONT_PREVIEW_SAMPLE.width;
    image.height = FONT_PREVIEW_SAMPLE.height;
    image.decoding = "async";
    const caption = document.createElement("span");
    caption.textContent = available ? font.shortLabel : `${font.shortLabel} · 미등록`;
    caption.title = caption.textContent;
    button.append(image, caption);
    button.addEventListener("click", () => {
      if (button.disabled || elements.fontSelect.disabled) return;
      if (elements.fontSelect.value === font.id) return;
      elements.fontSelect.value = font.id;
      handleFontChange();
    });
    return button;
  }));
}

async function handleReleaseChange() {
  if (state.busy || state.cueSaving || state.availability === "loading") return;
  if (!confirmSelectionChange()) {
    if (state.release) elements.releaseSelect.value = fontReleaseIdentity(state.release).groupId;
    return;
  }
  const group = selectedFontGroup();
  const chosenFont = elements.fontSelect.value;
  const defaultReleaseId = state.games.get(state.selectedGameId)?.defaultReleaseId;
  // 고른 폰트가 새 버전에 없으면 게임 기본값, 그다음 a·b·c 순으로 대신한다.
  const row = selectFontRelease(group, chosenFont)
    ?? group?.rows.find((candidate) => candidate.id === defaultReleaseId)
    ?? FONT_REVISIONS.map((font) => selectFontRelease(group, font.id)).find(Boolean)
    ?? group?.rows[0];
  if (!row) return;
  try {
    const loaded = await loadSelectedRelease(row);
    const loadedFont = fontReleaseIdentity(row).revision;
    if (loaded && chosenFont && loadedFont && loadedFont !== chosenFont) {
      const label = FONT_REVISIONS.find((font) => font.id === loadedFont)?.label ?? loadedFont;
      announce(`고른 폰트가 이 버전에는 없어 ${label}(으)로 불러왔습니다.`);
    }
  } catch (error) {
    handleIndexFailure(error);
  }
}

async function handleFontChange() {
  if (state.busy || state.cueSaving || state.availability !== "ready") return;
  if (!confirmSelectionChange()) {
    replaceFontOptions(state.release);
    return;
  }
  const row = selectFontRelease(selectedFontGroup(), elements.fontSelect.value);
  if (!row) {
    replaceFontOptions(state.release);
    return;
  }
  try {
    await loadSelectedRelease(row);
  } catch (error) {
    handleIndexFailure(error);
  }
}

async function handleGameChange() {
  if (!confirmSelectionChange()) {
    elements.gameSelect.value = state.selectedGameId;
    return;
  }
  try {
    await activateGame(elements.gameSelect.value);
  } catch (error) {
    handleIndexFailure(error);
  }
}

async function activateGame(gameId) {
  const game = state.games.get(gameId);
  if (!game) {
    throw new PatcherError("GAME_CATALOG_INVALID", "Selected game is not in the public catalog");
  }
  if (!isSelectableGame(game)) {
    throw new PatcherError("GAME_CATALOG_INVALID", "Selected game is not offered right now");
  }
  invalidateReleaseLoad();
  state.selectedGameId = game.id;
  elements.gameSelect.value = game.id;
  state.visibleReleaseRows = sortReleasesNewestFirst(
    [...state.releaseRows,NIGHTLY_ROW,...(localEditorSupport?.isCompatible(game,state.stockProfiles)?localEditorSupport.rows:[])].filter((row) => row.gameId === game.id),
  );
  resetFileWorkflow();
  if (game.status === NO_ACCEPTED_RELEASE) {
    showPreparingState();
    announce(`${game.label}은 현재 공개 패치를 준비 중입니다.`);
    return;
  }
  const defaultRow = state.visibleReleaseRows.find((row) => row.id === game.defaultReleaseId);
  if (!defaultRow) {
    throw new PatcherError("INDEX_STATE_CONFLICT", "Selected game default release is missing");
  }
  replaceReleaseOptions(state.visibleReleaseRows);
  const loaded = await loadSelectedRelease(defaultRow);
  if (loaded && state.selectedGameId === game.id) {
    announce(`${game.label}, 공개 버전 ${groupFontReleases(state.visibleReleaseRows).length}개를 불러왔습니다.`);
  }
}

async function loadSelectedRelease(row) {
  const sequence = ++state.releaseLoadSequence;
  resetFileWorkflow();
  state.availability = "loading";
  setWorkflowPhase("release");
  setZoneState("release", "busy", { busy: true });
  elements.releaseSelect.disabled = true;
  elements.fontSelect.disabled = true;
  elements.releaseState.textContent = "검증 중";
  elements.releaseState.classList.remove("is-ready");
  updateControls();

  let release;
  try {
    if (row===NIGHTLY_ROW) {
      const stock=state.stockProfiles.get(NIGHTLY.source.profileId);
      if(stock?.id!==NIGHTLY.source.profileId||stock.sha256!==NIGHTLY.source.sha256||stock.size!==NIGHTLY.source.size)throw new PatcherError("SOURCE_PROFILE_MISMATCH","Invalid Nightly source");
      release=nightlyRelease(SOLO);
    } else {
      const manifestUrl = resolveLocalReference(row.manifest, SITE_ROOT_URL);
      const manifest = await fetchJsonDocument(manifestUrl, row.manifestSha256);
      release = normalizeReleaseManifest(manifest, row, manifestUrl);
    }
  } catch (error) {
    if (sequence !== state.releaseLoadSequence) {
      return false;
    }
    throw error;
  }

  if (sequence !== state.releaseLoadSequence) {
    return false;
  }

  state.release = release;
  state.availability = "ready";
  elements.releaseSelect.value = fontReleaseIdentity(row).groupId;
  replaceFontOptions(row);
  elements.releaseState.textContent = release.nightly ? "Nightly" : release.review ? "검수본" : "ACCEPTED";
  elements.releaseState.classList.add("is-ready");
  elements.sourceProfile.textContent = state.stockProfiles.get(release.source.profileId)?.label ?? "검증된 정품 원본";
  elements.targetName.textContent = release.target.filename;
  elements.publishedAt.textContent = formatPublishedAt(release.publishedAt);
  renderPatchNotesForRelease(release.id);
  // No directory enumeration or remembered donor in the default solo path.
  showIdleSourceCopy();

  setWorkflowPhase("source");
  updateControls();
  return true;
}

function invalidateReleaseLoad() {
  state.releaseLoadSequence += 1;
}

function normalizeReleaseManifest(manifest, row, _manifestUrl, stockProfiles = state.stockProfiles) {
  requireExactOwnKeys(
    manifest,
    ["schema", "id", "state", "version", "title", "publishedAt", "source", "target", "patch", "provenance"],
    "release manifest",
  );
  const review = localEditorSupport?.isReviewRow(row) === true;
  if (manifest.schema !== (review ? "srwf-kor.review-release.v1" : RELEASE_SCHEMA)) {
    throw new PatcherError("RELEASE_SCHEMA_MISMATCH", "Unsupported release manifest schema");
  }
  if (
    typeof manifest.id !== "string"
    || !/^[a-z0-9][a-z0-9._-]{0,63}$/.test(manifest.id)
    || manifest.id !== row.id
    || manifest.state !== (review ? "REVIEW" : ACCEPTED)
  ) {
    throw new PatcherError("RELEASE_IDENTITY_MISMATCH", "Release identity or state does not match its index row");
  }

  if (typeof manifest.version !== "string" || !/^[A-Za-z0-9][A-Za-z0-9._-]{0,31}$/.test(manifest.version)) {
    throw new PatcherError("MANIFEST_INVALID", "Release version does not match the public schema");
  }
  requireBoundedString(manifest.title, "release title", 160);
  if (!isRfc3339DateTime(manifest.publishedAt)) {
    throw new PatcherError("MANIFEST_INVALID", "Release publication date must be an RFC 3339 date-time");
  }

  requireExactOwnKeys(manifest.source, ["profileId", "size", "sha256"], "release source");
  requireExactOwnKeys(manifest.target, ["filename", "cueFilename", "size", "sha256"], "release target");
  requireExactOwnKeys(
    manifest.patch,
    ["format", "url", "size", "sha256", "recordCount", "bodyUncompressedSize"],
    "release patch",
  );
  requireExactOwnKeys(
    manifest.provenance,
    (review ? ["buildReceiptSha256"] : ["v5Commit", "buildReceiptSha256", "acceptanceReceiptSha256"]),
    "release provenance",
  );

  requireNonEmptyString(manifest.source.profileId, "source profile id");
  requireSafeSize(manifest.source.size, "source size");
  requireSha256(manifest.source.sha256, "source SHA-256");
  const stockProfile = stockProfiles.get(manifest.source.profileId);
  if (
    !stockProfile
    || stockProfile.gameId !== row.gameId
    || manifest.source.size !== stockProfile.size
    || manifest.source.sha256 !== stockProfile.sha256
  ) {
    throw new PatcherError("SOURCE_PROFILE_MISMATCH", "Release source does not match a pinned stock profile");
  }
  requireSafeFilename(manifest.target.filename, "target filename");
  if (!BIN_FILENAME_PATTERN.test(manifest.target.filename)) {
    throw new PatcherError("MANIFEST_INVALID", "Target BIN filename is not canonical");
  }
  requireSafeFilename(manifest.target.cueFilename, "target CUE filename");
  if (!CUE_FILENAME_PATTERN.test(manifest.target.cueFilename)) {
    throw new PatcherError("MANIFEST_INVALID", "Target CUE filename is not canonical");
  }
  const growthFormat = manifest.patch.format === PATCH_FORMAT_V2;
  if (growthFormat) {
    requireGrowthTargetSize(manifest.target.size, stockProfile);
  } else if (manifest.target.size !== stockProfile.size) {
    throw new PatcherError("MANIFEST_INVALID", "Target size must match the pinned stock image size");
  }
  requireSha256(manifest.target.sha256, "target SHA-256");

  const formatRules = SUPPORTED_PATCH_FORMATS.get(manifest.patch.format);
  if (!formatRules) {
    throw new PatcherError("PATCH_FORMAT_UNSUPPORTED", "Unsupported patch format");
  }
  requireRelativeReference(manifest.patch.url, "patch URL");
  if (manifest.patch.url !== (review ? `editor-review/${row.id}.srwfp` : expectedPatchReference(row.id))) {
    throw new PatcherError("MANIFEST_INVALID", "Patch URL is not canonical");
  }
  requireIntegerInRange(manifest.patch.size, formatRules.minPatchBytes, MAX_PATCH_BYTES, "patch size");
  requireSha256(manifest.patch.sha256, "patch SHA-256");
  requireIntegerInRange(manifest.patch.recordCount, 1, MAX_PATCH_RECORDS, "patch record count");
  requireIntegerInRange(
    manifest.patch.bodyUncompressedSize,
    formatRules.minPatchBodyBytes,
    MAX_PATCH_BODY_BYTES,
    "patch body size",
  );
  if (manifest.patch.bodyUncompressedSize < manifest.patch.recordCount * formatRules.minRecordBodyBytes) {
    throw new PatcherError("MANIFEST_INVALID", "Patch body is too small for its declared non-empty records");
  }
  if (!review && (typeof manifest.provenance.v5Commit !== "string" || !/^(?:[0-9a-f]{40}|[0-9a-f]{64})$/.test(manifest.provenance.v5Commit))) {
    throw new PatcherError("PROVENANCE_INVALID", "Build commit provenance is missing or invalid");
  }
  requireSha256(manifest.provenance.buildReceiptSha256, "build receipt SHA-256");
  if (!review) requireSha256(manifest.provenance.acceptanceReceiptSha256, "acceptance receipt SHA-256");

  const patchUrl = resolveLocalReference(manifest.patch.url, SITE_ROOT_URL);
  return Object.freeze({
    gameId: row.gameId,
    id: manifest.id,
    ...(review ? {review:true} : {}),
    version: manifest.version,
    title: manifest.title,
    publishedAt: manifest.publishedAt,
    source: Object.freeze({
      profileId: manifest.source.profileId,
      size: manifest.source.size,
      sha256: manifest.source.sha256.toLowerCase(),
    }),
    target: Object.freeze({
      filename: manifest.target.filename,
      cueFilename: manifest.target.cueFilename ?? null,
      size: manifest.target.size,
      sha256: manifest.target.sha256.toLowerCase(),
    }),
    patch: Object.freeze({
      format: manifest.patch.format,
      url: patchUrl.href,
      size: manifest.patch.size,
      sha256: manifest.patch.sha256.toLowerCase(),
      recordCount: manifest.patch.recordCount,
      bodyUncompressedSize: manifest.patch.bodyUncompressedSize,
    }),
    descriptor: Object.freeze({
      patchSize: manifest.patch.size,
      patchSha256: manifest.patch.sha256.toLowerCase(),
      sourceSize: manifest.source.size,
      sourceSha256: manifest.source.sha256.toLowerCase(),
      targetSize: manifest.target.size,
      targetSha256: manifest.target.sha256.toLowerCase(),
      recordCount: manifest.patch.recordCount,
      bodyUncompressedSize: manifest.patch.bodyUncompressedSize,
      // v1 descriptor는 기존 8개 키 그대로다. v2만 format을 더해 9개 키가 되고,
      // 워커는 이 모양으로 형식을 고른다.
      ...(growthFormat ? { format: PATCH_FORMAT_V2 } : {}),
    }),
  });
}

function requireGrowthTargetSize(size, stockProfile) {
  requireSafeSize(size, "target size");
  if (
    size <= stockProfile.size
    || size % CD_SECTOR_BYTES !== 0
    || size - stockProfile.size > MAX_V2_GROWTH_BYTES
    || size / CD_SECTOR_BYTES > MAX_V2_TARGET_SECTORS
  ) {
    throw new PatcherError(
      "MANIFEST_INVALID",
      "A v2 target must be larger than the pinned stock image, sector-aligned, and within the growth limits",
    );
  }
}

async function fetchJsonDocument(url, expectedSha256 = null, timeoutMs = MANIFEST_FETCH_TIMEOUT_MS) {
  assertSameOrigin(url);
  if (!Number.isFinite(timeoutMs) || timeoutMs <= 0) {
    throw new TypeError("timeoutMs must be a positive finite number");
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);
  let bytes;
  try {
    const response = await fetch(url, {
      cache: "no-store",
      credentials: "same-origin",
      redirect: "error",
      referrerPolicy: "no-referrer",
      signal: controller.signal,
    });
    if (!response.ok) {
      throw new PatcherError("MANIFEST_FETCH_FAILED", `Manifest request failed with ${response.status}`);
    }

    const contentLength = Number(response.headers.get("content-length"));
    if (Number.isFinite(contentLength) && contentLength > MAX_MANIFEST_BYTES) {
      throw new PatcherError("MANIFEST_TOO_LARGE", "Manifest exceeds the size limit");
    }
    bytes = new Uint8Array(await response.arrayBuffer());
  } catch (error) {
    if (error instanceof PatcherError) {
      throw error;
    }
    if (controller.signal.aborted) {
      throw new PatcherError("MANIFEST_FETCH_TIMEOUT", "Manifest request timed out");
    }
    throw new PatcherError("MANIFEST_FETCH_FAILED", "Manifest request failed");
  } finally {
    clearTimeout(timeoutId);
  }

  if (bytes.byteLength > MAX_MANIFEST_BYTES) {
    throw new PatcherError("MANIFEST_TOO_LARGE", "Manifest exceeds the size limit");
  }
  if (expectedSha256 && sha256Hex(bytes) !== expectedSha256.toLowerCase()) {
    throw new PatcherError("MANIFEST_HASH_MISMATCH", "Release manifest SHA-256 mismatch");
  }

  let text;
  try {
    text = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    throw new PatcherError("MANIFEST_ENCODING_INVALID", "Manifest is not valid UTF-8");
  }

  try {
    return JSON.parse(text);
  } catch {
    throw new PatcherError("MANIFEST_JSON_INVALID", "Manifest is not valid JSON");
  }
}

function showPreparingState() {
  state.availability = "preparing";
  state.visibleReleaseRows = [];
  state.release = null;
  resetFileWorkflow({ editor: "all" });

  const option = document.createElement("option");
  option.textContent = "공개 패치 준비 중";
  elements.releaseSelect.replaceChildren(option);
  replaceFontOptions();
  elements.releaseState.textContent = "준비 중";
  elements.releaseState.classList.remove("is-ready");
  elements.sourceProfile.textContent = "—";
  elements.targetName.textContent = "—";
  elements.publishedAt.textContent = "—";
  elements.applyHint.textContent = "검증과 승인을 마친 공개 패치가 등록되면 사용할 수 있습니다.";
  elements.sourceState.textContent = "준비 중";
  elements.applyState.textContent = "릴리스 대기";
  setWorkflowPhase("release");
  updateControls();
}

function handleIndexFailure(error) {
  console.error("Release metadata could not be loaded", error);
  invalidateReleaseLoad();
  state.availability = "error";
  state.games = new Map();
  state.selectedGameId = null;
  state.releaseRows = [];
  state.visibleReleaseRows = [];
  state.release = null;
  resetFileWorkflow({ editor: "all" });

  const option = document.createElement("option");
  option.textContent = "릴리스 정보를 사용할 수 없음";
  elements.releaseSelect.replaceChildren(option);
  replaceFontOptions();
  const gameOption = document.createElement("option");
  gameOption.textContent = "게임 정보를 사용할 수 없음";
  elements.gameSelect.replaceChildren(gameOption);
  elements.releaseState.textContent = "차단됨";
  elements.releaseState.classList.remove("is-ready");
  elements.sourceProfile.textContent = "—";
  elements.targetName.textContent = "—";
  elements.publishedAt.textContent = "—";
  const serverUnavailable = new Set([
    "MANIFEST_FETCH_FAILED",
    "MANIFEST_FETCH_TIMEOUT",
  ]).has(error?.code);
  elements.applyHint.textContent = serverUnavailable
    ? "로컬 미리보기 서버를 다시 실행하고 페이지를 새로고침해 주세요."
    : "릴리스 명세를 안전하게 확인하지 못해 패치를 차단했습니다.";
  showError(
    serverUnavailable ? "릴리스 목록을 불러올 수 없습니다" : "릴리스 무결성을 확인할 수 없습니다",
    serverUnavailable
      ? "로컬 미리보기 서버 연결이 끊겼습니다. 서버를 실행한 뒤 페이지를 새로고침해 주세요."
      : "안전을 위해 파일 선택과 패치 실행을 잠갔습니다. 잠시 후 페이지를 다시 열어 주세요.",
  );
  elements.applyState.textContent = "차단됨";
  setWorkflowPhase("release");
  setZoneState("release", "error");
  updateControls();
}

// ---- 작업 방식: 한글 패치(기본) / 에디터 --------------------------------------------------------------
// 맨 위의 막대는 보기 전환일 뿐이다. 두 모드는 게임·버전·폰트 선택만 나눠 쓰고, 고른 폴더·진행 상태·완료 화면(한글 패치)과
// 폴더 줄·편집 세션(에디터)은 각자 가진다. 어느 쪽이 작업 중이어도 모드를 바꿔 볼 수 있고 작업은 계속된다.
// 새 작업은 하나가 끝난 뒤에만 시작한다(작업 스레드가 하나씩 일하고 진행 막대도 한 번에 하나만 보인다).
function isEditorMode() {
  return state.mode === "editor";
}

function patchSideBusy() {
  return state.busy || state.cueSaving;
}

function editorSideBusy() {
  return state.editorBusy || state.editorActive || Boolean(state.workflowZipController);
}

function anyJobBusy() {
  return patchSideBusy() || editorSideBusy() || state.workflowSaving || state.editorSaveCatalogPreparing===true;
}

function setMode(mode) {
  if (mode !== "patch" && mode !== "editor") return;
  if (mode === state.mode) return;
  state.mode = mode;
  updateControls();
  announce(mode === "editor"
    ? (state.editorSessionToken
      ? "에디터입니다. 편집하던 내용이 그대로 남아 있습니다."
      : "에디터입니다. 정품 원본 폴더 또는 패치본 폴더를 고르세요.")
    : "한글 패치입니다. 정품 원본 폴더를 고르세요.");
}

// 공개 릴리스 번호("srwf-final-20261005-v0-3-c")에서 버전과 폰트를 읽는다.
function releaseVersionParts(releaseId) {
  const match = /-v(\d+)-(\d+)(?:-(\d+))?(?:-([abc]))?$/.exec(typeof releaseId === "string" ? releaseId : "");
  if (!match) return null;
  return Object.freeze({
    version: `v${match[1]}.${match[2]}${match[3] ? `.${match[3]}` : ""}`,
    font: match[4] ?? null,
  });
}

// "v0.5(폰트 a)". 폰트가 없는 버전은 "v0.5".
function releaseTag(releaseId) {
  if(releaseId===NIGHTLY.id)return NIGHTLY.version;
  const parts = releaseVersionParts(releaseId);
  if (!parts) return "확인된 공개 패치";
  return parts.font ? `${parts.version}(폰트 ${parts.font})` : parts.version;
}

// 에디터는 항상 게임의 최신 공개 패치 계열만 연다. 패치 화면이 다른 버전을 고르고 있어도 그 선택은 건드리지 않고
// (한글 패치 쪽 상태가 모드 전환으로 지워지면 안 된다), 최신 계열에서 같은 폰트(없으면 기본 폰트)의 릴리스를 따로 쓴다.
function editorLatestRow() {
  const game = state.games.get(state.selectedGameId);
  const defaultRow = state.visibleReleaseRows.find((row) => row.id === game?.defaultReleaseId);
  if (!defaultRow) return null;
  const latestGroup = groupFontReleases(state.visibleReleaseRows)
    .find((group) => group.id === fontReleaseIdentity(defaultRow).groupId);
  return selectFontRelease(latestGroup, elements.fontSelect.value) ?? defaultRow;
}

async function resolveEditorRelease() {
  // Folder recognition stays independent of the patch dropdown. Unknown
  // personal v0.3 files still need the accepted engine after choosing v0.4.
  if (state.release && !state.release.review && !state.release.nightly) return state.release;
  const row = editorLatestRow();
  if (!row) {
    throw new PatcherError("INDEX_STATE_CONFLICT", "The latest public release is unavailable");
  }
  if (state.release?.id === row.id) return state.release;
  if (!state.editorReleaseCache.has(row.id)) {
    const manifestUrl = resolveLocalReference(row.manifest, SITE_ROOT_URL);
    const manifest = await fetchJsonDocument(manifestUrl, row.manifestSha256);
    state.editorReleaseCache.set(row.id, normalizeReleaseManifest(manifest, row, manifestUrl));
  }
  return state.editorReleaseCache.get(row.id);
}

function toggleEditorSetup() {
  navigateWorkflow(state.workflowStage === "setup" ? "editor" : "setup");
}

// 모드 막대의 "에디터" 단추는 세션에 수정한 값이 있는 동안 몇 건인지 보여 준다(다른 모드에 있어도 보인다).
function renderEditorModeLabel() {
  const count = state.editorSessionToken ? state.editorChangeCount : 0;
  elements.modeEditorButton.textContent = count > 0 ? `에디터 · 수정 ${count}건` : "에디터";
}

function markModeBusy(button, busy, name) {
  button.dataset.busy = String(busy);
  if (busy) button.setAttribute("aria-label", `${name}, 작업이 계속 진행 중입니다`);
  else button.removeAttribute("aria-label");
}

// 열려 있는 편집 세션의 출처를 한 줄로 말한다. 몇 번째 수정본인지는 알 수 없으므로 차수는 말하지 않는다.
function editorOriginText() {
  if (!state.editorSessionToken || !state.editorOrigin) return null;
  if(reviewSession())return `${localEditorSupport.label(state.editorBaseTargetHash)} · 검수본`;
  if (state.workflowBaseKind === "stock") return state.editorProvenance === "stock"
    ? "정품 원본 · 원본 언어 유지" : "원본 언어 편집본 · 기존 변경값 유지";
  const parts = releaseVersionParts(state.editorBaseReleaseId);
  const tag = releaseTag(state.editorBaseReleaseId);
  if (state.editorOrigin === "stock") return `정품 원본 → 한글패치 ${tag} 적용 → 첫 편집`;
  if (state.editorProvenance === "accepted") return `공개 한글 패치본 ${tag} → 편집`;
  if (state.editorProvenance === "nightly-linked") {
    const version = nightlyRevisionLabel(nightlyRevisionHash());
    if(state.editorDisc?.srw4Base)return `${version} · 미편집 BIN → 편집`;
    return state.editorDisc?.kind === "nightly" ? `공개 한글 패치본 ${version} → 편집` : `수치가 조정된 BIN(기반 ${version}) → 이어서 편집`;
  }
  const base = parts ? `${parts.version}${parts.font ? ` 폰트 ${parts.font}` : ""}` : tag;
  return `수치가 조정된 BIN(기반 ${base}) → 이어서 편집`;
}

// Describe the authenticated session/output, never a filename's apparent version
// or a patch setting that has not actually been applied yet.
function editorOutputBaseText() {
  if(mountedSoloEditor()||state.workflowDirectOutput&&state.release?.solo)return `${NIGHTLY.version} 한글 패치 · ${optionalFLinked()?"F 연동":"완결편 단독"}`;
  if (state.workflowDirectOutput && state.release?.nightly) return `${NIGHTLY.version} 한글 패치`;
  const base = releaseVersionParts(state.workflowDirectOutput ? state.release?.id : state.editorBaseReleaseId);
  return !state.workflowDirectOutput && state.workflowBaseKind === "stock" ? "원본 언어"
    : `${base ? `${base.version}${base.font ? ` ${base.font}` : ""}` : releaseTag(state.editorBaseReleaseId)} 한글 패치`;
}

function renderEditorFallbackNotice() {
  const fallback = state.editorSessionToken && state.editorSourceFallback;
  const text = fallback
    ? `열지 않은 파일: ${fallback.rejectedName} · ${fallback.reason}\n선택된 ${fallback.selectedKind}: ${fallback.selectedName}\n현재 출력 기반: ${editorGameLabel(state.editorGameId)} · ${editorOutputBaseText()}. 열지 않은 BIN의 변경 내용은 이 출력에 포함되지 않습니다.`
    : "";
  for (const id of ["editorSourceFallback", "workflowSaveFallback"]) {
    const notice = byId(id);
    notice.hidden = !fallback;
    notice.textContent = text;
  }
}

const detectedGameName = (gameId) => (gameId === "srwf-final" ? "완결편" : "F");
let editorScreenShown = false;
const editorScrollSaved = new Map();
let releaseChipBackup = null;
let editorNavigationSession = null;

function editorPreparationChoice() {
  return state.workflowStockSelection
    ? JSON.stringify([elements.languageKorean.checked, state.release?.id, state.release?.target?.sha256])
    : 'loaded-image';
}

function rememberEditorNavigationSession() {
  editorNavigationSession = {
    token: state.editorSessionToken,
    worker: state.editorWorker,
    units: state.editorUnits,
    choice: editorPreparationChoice(),
  };
}

function canResumeEditorNavigationSession() {
  return Boolean(state.editorSessionToken && editorNavigationSession
    && editorNavigationSession.token === state.editorSessionToken
    && editorNavigationSession.worker === state.editorWorker
    && editorNavigationSession.units === state.editorUnits
    && editorNavigationSession.choice === editorPreparationChoice());
}

// 편집 화면이 숨겨지기 직전(다른 모드·설정 화면)에 스크롤한 칸(목록 등)의 위치를 적어 두었다가 다시 보일 때 되돌린다.
function saveEditorScroll() {
  editorScrollSaved.clear();
  if (typeof elements.editorWorkspace.querySelectorAll !== "function") return;
  for (const node of elements.editorWorkspace.querySelectorAll("*")) {
    if (node.scrollTop > 0) editorScrollSaved.set(node, node.scrollTop);
  }
}

function restoreEditorScroll() {
  if (editorScrollSaved.size === 0) {
    revealSelectedOption(state.editorTab);
    return;
  }
  for (const [node, top] of editorScrollSaved) {
    if (node.isConnected !== false) node.scrollTop = top;
  }
  editorScrollSaved.clear();
}

// 패치본으로 연 세션에서는 게임·버전·폰트 칸이 파일에서 감지한 값의 읽기 전용 표시가 된다.
function renderReleaseDetected(detected) {
  elements.releaseRegion.classList.toggle("is-detected", detected);
  elements.releaseDetected.hidden = !detected;
  if (detected) {
    const parts = releaseVersionParts(state.editorBaseReleaseId);
    const version = parts ? ` ${parts.version}` : "";
    const font = parts?.font ? ` · 폰트 ${parts.font}` : "";
    elements.detectedValue.textContent = reviewSession()
      ? `감지됨 · ${localEditorSupport.label(state.editorBaseTargetHash)}`
      : `감지됨 · ${detectedGameName(state.editorGameId)}${version}${font}`;
    elements.detectedLabel.textContent = "파일에서 감지한 값";
    elements.detectedNote.textContent = state.workflowBaseKind === "stock" ? "원본 언어와 기존 편집값을 유지합니다." : "현재 한글 패치와 기존 편집값을 유지합니다. 폰트를 바꾸려면 정품 원본에서 시작하세요.";
    // 선택한 공개 릴리스의 "ACCEPTED" 표시를 개인 수정본 옆에 둘 수 없다.
    releaseChipBackup ??= {
      text: elements.releaseState.textContent,
      ready: elements.releaseState.classList.contains("is-ready"),
    };
    elements.releaseState.textContent = "감지됨";
    elements.releaseState.classList.remove("is-ready");
  } else if (releaseChipBackup) {
    elements.releaseState.textContent = releaseChipBackup.text;
    elements.releaseState.classList.toggle("is-ready", releaseChipBackup.ready);
    releaseChipBackup = null;
  }
}

function focusWorkflowStage(stage, { returnTarget = null } = {}) {
  if (stage === "save") {
    const target = !elements.workflowSaveButton.hidden && !elements.workflowSaveButton.disabled
      ? elements.workflowSaveButton
      : !elements.editorDownloadActions.hidden
        ? state.workflowOutput?.zip ? elements.editorDownloadZipLink : elements.editorDownloadBinLink
        : elements.workflowSaveRegion;
    target?.focus?.({ preventScroll: true });
    return;
  }
  if (stage === "editor") {
    const tabButton = elements[`${state.editorTab}TabButton`] ?? elements.unitTabButton;
    tabButton?.focus?.({ preventScroll: true });
    return;
  }
  if (stage === "setup") {
    const loaded = Boolean(state.editorSessionToken) && !elements.editorWorkspace.hidden;
    const restoreSkip = returnTarget === "skip-editor"
      && !EDITOR_ENTRY.region.hidden
      && isEditorNodeVisible(elements.workflowSkipEditor, EDITOR_ENTRY.region);
    const target = loaded
      ? (restoreSkip
          ? elements.workflowSkipEditor
          : (!elements.workflowOpenEditor.disabled ? elements.workflowOpenEditor : elements.workflowSkipEditor))
      : EDITOR_SOURCE.button;
    if (restoreSkip && target) {
      const rect = target.getBoundingClientRect?.();
      const viewHeight = globalThis.window?.innerHeight ?? 0;
      const viewWidth = globalThis.window?.innerWidth ?? 0;
      const outOfView = Boolean(
        rect && (rect.height > 0 || rect.width > 0)
        && ((viewHeight > 0 && (rect.top < 0 || rect.bottom > viewHeight))
          || (viewWidth > 0 && (rect.left < 0 || rect.right > viewWidth))),
      );
      if (outOfView) target.scrollIntoView?.({ block: "center", inline: "nearest", behavior: "instant" });
      target.focus?.({ preventScroll: !outOfView });
      return;
    }
    target?.focus?.({ preventScroll: true });
  }
}

// 모드·화면에 따라 같은 DOM을 다시 배치한다. 보이는 영역은 CSS가 body 의 data 속성으로 고른다.
function navigateWorkflow(stage, { setupReturnTarget = null, restoreSetupReturn = false } = {}) {
  if (anyJobBusy()) return;
  if (stage !== "setup" && (!state.editorSessionToken || elements.editorWorkspace.hidden)) return;
  if (stage === 'save-editor') { void openSaveEditor(); return; }
  const previousStage = state.workflowStage;
  const returnTarget = stage === "setup" && restoreSetupReturn && previousStage === "save"
    ? state.workflowSetupReturnTarget
    : null;
  if (stage === 'setup' && ['editor', 'save'].includes(previousStage)
    && !pendingNightlyBuild() && !(state.workflowDirectOutput && state.release?.nightly)) rememberEditorNavigationSession();
  state.workflowStage = stage;
  state.editorSetupOpen = stage !== "editor";
  state.workflowSetupReturnTarget = stage === "save" ? setupReturnTarget : null;
  if (stage === 'editor') rememberEditorNavigationSession();
  updateControls();
  if (stage === "editor") editorLayouts.get(state.editorTab)?.schedule();
  // The card goes to the top at once: an animated scroll here would still be running when the build that starts on
  // entry shows its progress, and the scroll towards that block would cut it short.
  if (stage === "save") elements.workflowSaveRegion.scrollIntoView?.({block: "start", behavior: "instant"});
  // The setup step would otherwise open wherever the save step had been scrolled to.
  if (stage === "setup" && previousStage === "save") globalThis.scrollTo?.({top: 0, behavior: "instant"});
  focusWorkflowStage(stage, { returnTarget });
}

function selectedReleaseEditable() {
  return state.release?.nightly === true || state.release?.review === true || state.release?.id.replace(/-[abc]$/, "") === state.games.get(state.release?.gameId)?.defaultReleaseId?.replace(/-[abc]$/, "");
}

function workflowPreparationAction() {
  if (canResumeEditorNavigationSession()) return "resume";
  const selection = state.workflowStockSelection;
  if (selection) {
    const korean = elements.languageKorean.checked;
    const rebuild = korean && (state.workflowBaseKind === "stock" || state.editorBaseReleaseId !== state.release?.id);
    const restore = !korean && state.workflowBaseKind !== "stock";
    if (rebuild) return "rebuild";
    if (restore) return "restore";
  }
  return "keep";
}

function workflowSaveKeepsCurrentEdits() {
  const loaded = Boolean(state.editorSessionToken) && !elements.editorWorkspace.hidden;
  if (!loaded || state.editorChangeCount <= 0) return false;
  const stock = Boolean(state.workflowStockSelection);
  const editable = !stock || !elements.languageKorean.checked || selectedReleaseEditable();
  if (!editable) return false;
  const action = workflowPreparationAction();
  return action === "resume" || action === "keep";
}

function pendingNightlyBuild() {
  return Boolean(state.workflowStage === "save" && !state.workflowDirectOutput
    && state.workflowStockSelection && elements.languageKorean.checked && state.release?.nightly
    && (state.workflowBaseKind === "stock" || state.editorBaseReleaseId !== state.release.id));
}

// Saving and ZIP progress refresh the UI repeatedly. Only scan the editor
// tables when the save screen first needs this revision's total.
let nightlySaveCount = null;
function nightlySaveChanges(preparingNightly) {
  const fromEditor = !preparingNightly && !state.workflowDirectOutput && state.editorProvenance === "nightly-linked";
  const {editorSessionToken: token, editorEditRevision: revision} = state;
  if (fromEditor && !state.editorNightlyFull && (nightlySaveCount?.token !== token || nightlySaveCount.revision !== revision)) {
    nightlySaveCount = {token, revision, total: nightlyEditsFrom("nightlyStock")?.length};
  }
  const current = fromEditor ? state.editorChangeCount : 0;
  if (fromEditor && state.editorNightlyFull) return `${state.editorDisc?.kind === "personal" ? "편집 유지 · " : ""}변경 ${current.toLocaleString()}건`;
  const total = fromEditor ? nightlySaveCount.total : 0;
  const saved = total == null ? "저장본 건수 모름" : `저장본 ${total.toLocaleString()}건`;
  return `${saved} · 변경 ${current.toLocaleString()}건`;
}

function enterWorkflowSave({ setupReturnTarget = null } = {}) {
  navigateWorkflow("save", { setupReturnTarget });
  if (state.workflowStage !== "save" || elements.workflowSaveButton.disabled) return;
  if (pendingNightlyBuild() || state.editorProvenance === "nightly-linked") {
    void exportEditorImage();
    if (editorSideBusy()) elements.workflowSaveRegion.focus?.({ preventScroll: true });
  }
}

async function prepareWorkflow(destination) {
  if (anyJobBusy() || !state.editorSessionToken || elements.editorWorkspace.hidden || !state.release || state.availability !== "ready") return;
  if (destination === 'editor' && !await requestEditorNotice()) return;
  if (anyJobBusy() || !state.editorSessionToken) return;
  const setupReturnTarget = destination === "save" ? "skip-editor" : null;
  // Returning from the main page resumes the authenticated worker and its
  // pending imports/edits. Only an explicit settings change prepares a new base.
  const action = workflowPreparationAction();
  if (action === "rebuild" || action === "restore") {
    if (action === "rebuild" && ["editor", "save-editor"].includes(destination) && !selectedReleaseEditable()) return;
    if (!confirmReplaceEditorSession()) return;
    if (action === "rebuild" && destination === "save" && state.release.nightly) {
      if (!state.release.solo && !activeNightlyDonor()) return;
      // An earlier native or edited output belongs to the old base. Its
      // links would suppress the first save and its ZIP could be retried.
      if (!state.workflowDirectOutput || state.workflowOutput?.sha256 !== state.release.target.sha256) {
        clearEditorDownloads();
        state.workflowDirectOutput = false;
      }
      enterWorkflowSave({ setupReturnTarget });
      return;
    }
    const result = action === "rebuild" && destination === "editor" && state.workflowDirectOutput
      && state.workflowOutput?.sha256 === state.release.target.sha256 ? state.workflowOutput : null;
    state.workflowDestination = destination;
    startEditorJob("prepare");
    if (result) {
      beginEditorInspection(result.bin, {verifiedTargetSha256:result.sha256, origin:"stock", release:state.release});
      return;
    }
    const selection = state.workflowStockSelection;
    if (action === "rebuild") beginEditorBuild({release: state.release, selection, plan: null});
    else beginEditorInspection(selection.blob, {localImage: true, origin: "native", release: state.release, plan: {stock: selection}});
    return;
  }
  if (destination === "save") enterWorkflowSave({ setupReturnTarget });
  else navigateWorkflow(destination, { setupReturnTarget });
}

function syncModeUi() {
  // INSPECT installs rows before revealing the workspace. A failed install
  // must not expose navigation merely because its token was already assigned.
  const loaded = Boolean(state.editorSessionToken) && !elements.editorWorkspace.hidden;
  const stock = Boolean(state.workflowStockSelection);
  // Folder structure identifies an original-image candidate before its whole
  // hash and editor tables are ready. Show the settings now; only the language
  // preference can change until inspection authenticates the image.
  const pendingStock = state.editorBusy && state.editorOperation === "INSPECT"
    && state.editorInspectContext?.origin === "native"
    && Boolean(state.editorInspectContext.plan?.stock);
  const stockChoices = (loaded && stock) || pendingStock;
  const setupGameId = pendingStock ? state.editorInspectContext.release?.gameId
    : loaded ? state.editorGameId : null;
  // Only a verified original can change the patch settings. Derived images keep their existing base.
  const skipPatchSettings = loaded && !stock && !pendingStock;
  const stage = state.workflowStage;
  const screenShown = loaded && stage === "editor";
  if (editorScreenShown && !screenShown) saveEditorScroll();
  document.body.dataset.mode = "editor";
  document.body.dataset.patchSettings = skipPatchSettings ? "skip" : "choose";
  document.body.dataset.view = screenShown ? "editor" : stage === "save" ? "save" : "setup";
  EDITOR_SOURCE.region.hidden = screenShown || stage === "save";
  EDITOR_ENTRY.region.hidden = screenShown || stage === "save";
  elements.editorRegion.hidden = !screenShown;
  elements.workflowSaveRegion.hidden = stage !== "save";
  const errorHost = screenShown ? elements.editorFeedback : stage === 'save' ? byId("workflowSaveFeedback") : byId("workflowSetupFeedback");
  if (elements.editorError.parentNode !== errorHost) errorHost.append(elements.editorError);
  elements.releaseRegion.hidden = screenShown || stage === "save" || skipPatchSettings;
  elements.workflowPatchHeading.textContent = setupGameId
    ? `2. ${setupGameId === "srwf-final" ? "F완결편" : "F"} 한글 패치 설정`
    : "2. 한글 패치 설정";
  elements.workflowEditorHeading.textContent = `${skipPatchSettings ? 2 : 3}. 게임 데이터 편집`;
  elements.workflowSaveHeading.textContent = `${skipPatchSettings ? 3 : 4}. BIN/CUE 저장`;
  elements.workflowDetectedSummary.hidden = !skipPatchSettings;
  if (skipPatchSettings) {
    const base = releaseVersionParts(state.editorBaseReleaseId);
    elements.workflowDetectedSummary.textContent = reviewSession() ? `${localEditorSupport.label(state.editorBaseTargetHash)} · 검수본` : state.workflowBaseKind === "stock" ? "원본 언어 편집본 · 기존 변경값 유지"
      : state.editorDisc?.srw4Base ? nightlyRevisionLabel(nightlyRevisionHash())
      : `${base?.version ?? releaseTag(state.editorBaseReleaseId)}${base?.font ? ` · 폰트 ${base.font}` : ""} · ${state.editorProvenance === "accepted" || state.editorDisc?.kind === "nightly" ? "한글 패치본" : "개인 편집본"}`;
    elements.workflowDetectedSummary.title = editorOriginText() ?? "";
  }
  elements.modeSummary.hidden = !loaded || stage === "setup";
  elements.setupToggle.hidden = !screenShown;
  if (loaded) {
    const base = releaseVersionParts(state.workflowDirectOutput ? state.release.id : state.editorBaseReleaseId);
    const version = base ? `${base.version}${base.font ? ` ${base.font}` : ""}` : "";
    const language = reviewSession() ? localEditorSupport.label(state.editorBaseTargetHash) : state.workflowDirectOutput ? "한글 패치"
      : state.editorDisc?.srw4Base ? nightlyRevisionLabel(nightlyRevisionHash())
      : state.editorProvenance === "nightly-linked" ? `${nightlyRevisionLabel(nightlyRevisionHash())} · ${state.editorDisc?.kind === "nightly" ? "한글 패치" : "개인 편집본"}`
      : state.workflowBaseKind === "stock" ? state.editorProvenance === "stock" ? "원본 언어" : "원본 언어 · 편집본"
        : `${version} · ${state.editorProvenance === "accepted" ? "한글 패치" : "개인 편집본"}`;
    const origin = stage === "save" && state.editorProvenance === "nightly-linked" && !state.workflowDirectOutput
      ? "입력 BIN" : detectedGameName(state.editorGameId);
    elements.originLine.textContent = `${origin} · ${language}`;
    elements.originLine.title = editorOriginText() ?? "";
    elements.setupToggle.setAttribute("aria-expanded", String(stage === "setup"));
    elements.setupToggleText.textContent = stage === "setup" ? "편집 화면으로" : "메인페이지로";
    elements.setupToggleShort.textContent = stage === "setup" ? "편집" : "메인페이지로";
  }
  const moving = editorMoveRunning(), busy = anyJobBusy() || moving;
  elements.editorWorkspace.inert = moving;
  const korean = elements.languageKorean.checked;
  const editable = !stock || !korean || selectedReleaseEditable();
  const readyDetails = loaded && !pendingStock;
  const showStockBrief = readyDetails && !skipPatchSettings;
  elements.workflowSessionBrief.hidden = !showStockBrief;
  if (showStockBrief) {
    const gameName = detectedGameName(state.editorGameId);
    const selectedParts = releaseVersionParts(state.release?.id);
    const selectedVer = selectedParts ? `${selectedParts.version}${selectedParts.font ? ` · 폰트 ${selectedParts.font}` : ""}` : "";
    elements.workflowSessionBrief.textContent = !korean
      ? `${gameName} 정품 원본 · 원본 언어 유지`
      : !editable
        ? `${gameName} 정품 원본 · ${selectedVer || "이전 승인 버전"} (편집 없이 저장 전용)`
        : `${gameName} 정품 원본 · ${selectedVer ? `${selectedVer} 한글 패치 적용` : "한글 패치 적용"}`;
    elements.workflowSessionBrief.title = editorOriginText() ?? "";
  }
  elements.workflowStatusStrip.hidden = elements.workflowDetectedSummary.hidden && elements.workflowSessionBrief.hidden;
  elements.workflowPatchState.textContent = pendingStock ? "원본 확인 중" : !loaded ? "파일 대기" : busy ? "준비 중" : stock ? "선택됨" : "감지됨";
  elements.workflowPatchState.className = pendingStock ? "zone-state is-working" : loaded ? "zone-state is-complete" : "zone-state";
  elements.workflowEntryDetails.hidden = !readyDetails;
  if (!readyDetails) elements.workflowEntryDetails.open = false;
  elements.workflowEntryOrigin.textContent = !readyDetails ? ""
    : stock && korean && state.workflowBaseKind === "stock"
      ? (editable
        ? "정품 원본 확인 완료 · 편집 또는 저장 단계로 이동할 때 선택한 한글 패치를 적용합니다."
        : "정품 원본 확인 완료 · 선택한 이전 승인 버전은 편집 없이 BIN/CUE 저장만 지원합니다.")
      : (editorOriginText() ?? "");
  elements.workflowEditorFacts.hidden = !readyDetails;
  for (const [element, rows] of [[elements.workflowUnitCount, state.editorUnits], [elements.workflowPilotCount, state.editorPilots], [elements.workflowWeaponCount, state.editorWeapons]]) {
    element.textContent = `${rows.filter(row => row.editable && !row.readOnlyReason).length.toLocaleString()}개`;
  }
  elements.workflowLanguage.hidden = loaded && !stock && !pendingStock;
  elements.releaseRegion.dataset.patchChoices = String(stockChoices && korean);
  for (const radio of [elements.languageKorean, elements.languageOriginal]) radio.disabled = !stockChoices || (busy && !pendingStock);
  if (loaded && !stock && !pendingStock) {
    elements.languageOriginal.checked = state.workflowBaseKind === "stock";
    elements.languageKorean.checked = state.workflowBaseKind !== "stock";
  }
  elements.workflowLanguageNote.textContent = pendingStock ? "원본 확인 중 · 적용 여부를 미리 선택하세요."
    : !loaded ? "파일을 열면 한글화 여부를 선택할 수 있습니다."
    : stock ? (korean ? editable ? "한글 패치 적용 후 편집하거나 바로 저장합니다." : "이전 버전은 편집 없이 패치만 저장합니다." : "한글 패치 없이 데이터만 편집합니다.")
    : "파일 언어와 기존 변경값을 유지합니다.";
  elements.workflowOpenEditor.textContent = setupGameId === "srwf-final" ? "F완결편 롬 에디터 열기" : "F 롬 에디터 열기";
  elements.workflowOpenEditor.disabled = !loaded || busy || !editable;
  elements.workflowOpenEditorDesc.textContent = loaded && !editable
    ? "이전 승인 버전은 편집 미지원 (저장만 가능)"
    : "기체·파일럿·무기·맵 수치 편집";
  const saveEntry = byId("saveEditorOpen");
  if (saveEntry) {
    saveEntry.textContent = setupGameId === "srwf-final" ? "F완결편 세이브 데이터 열기" : "F 세이브 데이터 열기";
    saveEntry.hidden = !loaded || pendingStock;
    saveEntry.disabled = !loaded || busy || !editable;
    elements.saveEditorAction.hidden = saveEntry.hidden;
    elements.saveEditorOpenDesc.textContent = loaded && !editable
      ? "이전 승인 버전은 세이브 편집 미지원"
      : "세이브 레벨·자금·개조·파츠 편집";
  }
  const keepsCurrentEdits = workflowSaveKeepsCurrentEdits();
  const nightly=stockChoices && korean && state.release?.nightly === true;
  byId("nightlyNotice").hidden=!nightly;
  const donor=activeNightlyDonor();
  const donorMatchesSize=nightlyDonorSizeOk(donor?.size);
  const donorFromSession=Boolean(nightlyDonor)&&!byId("nightlyFTrack").files?.[0];
  byId("nightlyFTrackRow").hidden=donorFromSession||state.release?.solo===true;
  const donorRequiredText = "F 연동은 롬 에디터의 기타에서 선택할 수 있습니다.";
  // The notice above already says the default is the Final solo build and
  // where the F link lives; the status line only reports a finished link.
  byId("nightlyFileStatus").textContent = !nightly ? "" : state.release?.solo ? (optionalFLinked() ? "F 연동 확인됨 · 저장하면 F 연동 BIN/CUE를 만듭니다." : "") : !donor ? donorRequiredText
    : donorMatchesSize ? (donorFromSession ? nightlyDonorLabel + " 재사용" : "F 파일 선택됨") + " · 저장 전에 검증합니다."
    : nightlyDonorRejectMessage(donor.size);
  byId("nightlyFTrack").disabled=busy;
  byId("workflowRomAction").hidden=false;
  if((nightly||state.editorProvenance==="nightly-linked") && loaded){
    const requireDonor=nightly&&!state.release.solo&&state.editorProvenance!=="nightly-linked";
    elements.workflowOpenEditor.disabled=busy||(requireDonor&&!donorMatchesSize);
    if(saveEntry)saveEntry.disabled=busy||(requireDonor&&!donorMatchesSize);
    elements.workflowOpenEditorDesc.textContent=(scalarNightly()?"이전 v0.4 빌드라 기체·파일럿·무기 수치와 이동 후 사용(P)만 편집합니다."
        +(mountedSoloEditor()?"":" 여기서 바꾼 수치는 F 편과, F에서 완결편으로 넘어간 뒤에는 적용되지 않습니다. 최신 v0.4에서는 모두 적용됩니다.")
      :"기체·파일럿·무기·개조비·지형·맵 배치 편집")
      +((nightly&&state.release.solo)||mountedSoloEditor()?" (F 연동: 기타 탭)":"");
    if(scalarNightly())elements.saveEditorOpenDesc.textContent="자금·총 턴·파일럿 레벨/경험치 편집";
  }
  if(nightly){
    elements.workflowLanguageNote.textContent=state.release.solo&&!optionalFLinked()?"완결편 단독 BIN/CUE · Mona12(c) 고정":"F 연동 BIN/CUE · Mona12(c) 고정";
    elements.workflowSessionBrief.textContent="F 완결편 정품 원본 · v0.4 Nightly";
    elements.workflowEditorHeading.textContent="3. 게임 데이터 편집";
  }
  // A v0.3 image without edits has nothing to keep: it saves as it is, and the
  // button below makes the v0.4 disc in its place.
  const upgradable=loaded&&canUpgradeEditorRom(),upgradeCustom=upgradable&&!editorUpgradeCandidate.plain;
  elements.workflowSkipEditor.disabled = !loaded || busy || (upgradable && Boolean(editorUpgradeRunning)) || (upgradeCustom ? editorUpgradeCandidate.unfit === true : (nightly && !state.release.solo && !donorMatchesSize));
  elements.workflowSkipEditor.textContent = upgradeCustom ? (editorUpgradeCandidate.view ? "편집 유지하고 v0.4로 저장" : "편집 유지하고 최신 v0.4로 옮기기") : keepsCurrentEdits ? "현재 편집 포함 저장" : "편집 없이 저장";
  const fromOriginals = upgradable && editorUpgradeCandidate.originals === true;
  byId("editorUpgradeFolderAction").hidden = !fromOriginals;
  byId("editorUpgradeFolderButton").disabled = busy || Boolean(editorUpgradeRunning);
  if (fromOriginals) byId("editorUpgradeFolderButton").textContent = editorUpgradeCandidate.plain ? "v0.4로 바꾸기" : "정품 원본에서 옮기기";
  if (fromOriginals) byId("editorUpgradeFolderDesc").textContent = editorUpgradeCandidate.plain ? `최신 v0.4 단독판을 정품 원본으로 새로 만듭니다.${upgradeNeedText(editorUpgradeCandidate)}` : `최신 ${editorUpgradeCandidate.linked?"F 연동판":"단독판"}을 정품 원본으로 새로 만들어 옮깁니다.${upgradeNeedText(editorUpgradeCandidate)}`
    + (editorUpgradeCandidate.numbers?.srw4Installed ? " 제4차 기체는 옮긴 뒤 기타 탭에서 제4차 카트리지 원본을 연결해야 합니다." : "");
  const makesNightlyOutput = nightly || state.editorProvenance === "nightly-linked";
  // A solo session linked to F in the misc tab saves the F-linked image
  // (see the EXPORT branch), so the wording follows the F link, not the release.
  const soloSession = (nightly && state.release.solo) || mountedSoloEditor();
  const nightlyKind = !soloSession ? "" : optionalFLinked() ? "F 연동 " : "완결편 단독 ";
  const saveDestination = makesNightlyOutput ? `${nightlyKind}BIN/CUE ZIP 저장` : "BIN/CUE 저장 단계로 이동";
  elements.workflowSkipEditorDesc.textContent = upgradeCustom
    ? editorUpgradeCandidate.view?"추가 편집 없이 기존 값을 v0.4 단독판에 옮깁니다."+upgradeNeedText(editorUpgradeCandidate)
      :!editorUpgradeCandidate.update?`초기 v0.4 빌드라 최신 ${editorUpgradeCandidate.linked?"F 연동판":"단독판"}을 정품 원본으로 새로 만들어 바꾼 수치를 옮깁니다. 최신 빌드에서는 v0.3과 같은 항목을 모두 편집합니다.${upgradeNeedText(editorUpgradeCandidate)}`
      :`고른 BIN만으로 최신 ${editorUpgradeCandidate.linked?"F 연동판":"단독판"}${editorUpgradeCandidate.numbers.srw4Installed?"(제4차 기체 포함)":""}을 만들어 바꾼 수치를 옮깁니다. 최신 빌드에서는 v0.3과 같은 항목을 모두 편집합니다.`
    : loaded && !editable
    ? "선택한 이전 버전 패치 저장 단계로 이동"
    : keepsCurrentEdits
      ? `변경 ${state.editorChangeCount.toLocaleString()}건 포함 · ${saveDestination}`
      : makesNightlyOutput ? saveDestination : "편집 없이 BIN/CUE 저장 단계로 이동";
  const preparingNightly = pendingNightlyBuild();
  elements.workflowSaveButton.disabled = !loaded || busy || (preparingNightly && !state.release.solo && !donorMatchesSize) || state.editorDownloadUrls.length > 0;
  const creatingOutput = state.editorBusy && (state.editorOperation === "EXPORT" || optionalFJob?.exporting)
    || preparingNightly && state.workflowDestination === "save" && state.editorActive || state.workflowZipController;
  elements.workflowSaveButton.hidden = state.editorDownloadUrls.length > 0 || Boolean(creatingOutput);
  if (creatingOutput || stage !== "save" || !loaded) elements.workflowSaveStopped.hidden = true;
  elements.workflowSaveButton.textContent = state.workflowOutput?.zip ? "BIN/CUE ZIP 다시 만들기" : "BIN/CUE 만들기";
  // A numbers-only session cannot run out of room; its capacity check would
  // build and hash a whole BIN only to discard it.
  elements.editorStorageBudget.hidden=!loaded||state.workflowDirectOutput||preparingNightly||scalarNightly();
  elements.editorStorageCheck.disabled=!loaded||busy;
  elements.workflowFolderSave.hidden = !state.workflowOutput || !state.fileSystemSupported;
  elements.workflowFolderSave.disabled = busy;
  elements.workflowBackEditor.disabled = busy || (state.workflowDirectOutput && !state.release?.nightly) || (preparingNightly && !state.release.solo && !donorMatchesSize);
  elements.workflowBackSetup.disabled = busy;
  const saveLanguage = preparingNightly ? (state.release.solo&&!optionalFLinked()?"v0.4 Nightly · 완결편 단독":"v0.4 Nightly · F 연동 예정") : editorOutputBaseText().replace(/^v0\.4 Nightly 한글 패치(?=$| ·)/, "v0.4 Nightly") + (
    (!mountedSoloEditor()&&state.editorProvenance === "nightly-linked") || state.workflowDirectOutput && state.release?.nightly && !state.release.solo ? " · F 연동" : ""
  );
  const srw4 = state.editorProvenance === "nightly-linked" && (state.editorSrw4Connected || state.editorNightlySrw4
    || Boolean(nightlySrw4Installed(state.editorBaseTargetHash)));
  const saveMode = srw4 ? saveLanguage + " · 제4차 연동" + (state.editorBaseTargetHash===BROKEN_SRW4_HASH?" · 1화 멈춤 자동 수정":"") : saveLanguage;
  const savingNightly = loaded && stage === "save" && makesNightlyOutput;
  const changes = savingNightly ? nightlySaveChanges(preparingNightly) : `변경 ${state.editorChangeCount.toLocaleString()}건`;
  // Edits that still wait in their list are in no file made now.
  const waitingEdits = loaded ? editorChanges.waiting() : null;
  elements.workflowSaveSummary.textContent = loaded ? `${saveMode} · ${waitingEdits ?? changes}` : "파일 대기";
  elements.workflowSaveSummary.title = loaded ? `${editorGameLabel(state.editorGameId)} · ${saveMode} · ${waitingEdits ?? (savingNightly ? changes : "이번 " + changes)}` : "";
  if (waitingEdits) {
    elements.workflowSaveButton.textContent = "옮길 편집값 확인하기";
    elements.workflowSkipEditorDesc.textContent = `${waitingEdits} 저장하기 전에 목록에서 적용할지 정합니다.`;
  }
  const intro = savingNightly ? (scalarNightly() ? scalarNightlySaveIntro : nightlySaveIntro) : standardSaveIntro;
  if (workflowSaveIntro.textContent !== intro) workflowSaveIntro.textContent = intro;
  renderEditorFallbackNotice();
  renderReleaseDetected(loaded && !stock);
  renderEditorSource();
  if(nightly && loaded)byId("editorSourceMeta").textContent="F 완결편 정품 원본 · 그대로 보존";
  renderWaitNotes();
  if (screenShown && !editorScreenShown) restoreEditorScroll();
  editorScreenShown = screenShown;
}

function showIdleSourceCopy() {
  elements.sourceState.textContent = "선택 대기";
  elements.sourceState.className = "zone-state";
  elements.applyState.textContent = "원본 대기";
  elements.applyState.className = "zone-state";
  elements.applyHint.textContent = SOURCE_WAIT_APPLY_HINT;
}

// 에디터에서 쓰는 파일 상태 문구. 정확히 공개 해시와 같은 파일만 "일치"라고 하고,
// 개인 수정본은 어떤 공개 버전에서 파생됐는지만 알려 준다.
function nightlyRevisionLabel(hash) {
  if(hash===BROKEN_SRW4_HASH)return 'v0.4 Nightly · F·제4차 구판 · 저장 시 1화 멈춤 수정';
  if(nightlySrw4Installed(hash)?.aliceEnabled===false)return 'v0.4 Nightly · 완결편 단독 · 제4차 연동'+(hash===SOLO_SRW4_HASH?'':' · 이전판');
  if(nightlySrw4Installed(hash)?.aliceEnabled)return 'v0.4 Nightly · F 연동 · 제4차 편성'+(hash===LINKED_SRW4_HASH?'':' · 이전판');
  if(soloTargetStem(hash))return hash===SOLO.target.sha256?"v0.4 Nightly · 완결편 단독 HUD 수정판":"v0.4 Nightly · 이전 완결편 단독";
  if (hash === NIGHTLY.target.sha256) {
    const revision = /-(r\d+)\.bin$/i.exec(NIGHTLY.target.filename)?.[1];
    return revision ? `${NIGHTLY.version} · ${revision}` : NIGHTLY.version;
  }
  return nightlyBuildStem(hash) ? `${NIGHTLY.version} · 이전판` : NIGHTLY.version;
}

function editorDiscDescription(disc = state.editorDisc) {
  if (!disc) return null;
  if(state.editorProvenance==='nightly-linked'&&state.editorBaseTargetHash===BROKEN_SRW4_HASH){
    return {chip:'F·제4차 구판 확인',chipClass:'zone-state is-personal',check:'i',checkClass:'file-check is-personal',
      meta:'BIN/CUE를 저장하면 편집값을 유지하고 슈퍼계 1화 시작 전 멈춤을 수정합니다. 원본 파일은 그대로입니다.'};
  }
  if(canAddEnding())return {chip:'F 연동판 확인',chipClass:'zone-state is-complete',check:'✓',checkClass:'file-check',
    meta:'F 엔딩 영상 미포함 · 편집 → 기타에서 F 원본만 추가할 수 있습니다.'};
  if(disc.menuOnlyCredits)return {chip:'F 엔딩 영상 확인',chipClass:'zone-state is-complete',check:'✓',checkClass:'file-check',
    meta:'BIN/CUE를 다시 저장하면 F 클리어 후 제작진 영상이 자동 재생됩니다. 원본 ROM은 다시 고르지 않아도 됩니다.'};
  if(disc.hasEnding)return {chip:'F 엔딩 자동 재생 포함',chipClass:'zone-state is-complete',check:'✓',checkClass:'file-check',
    meta:nightlyRevisionLabel(nightlyRevisionHash())+(disc.srw4Base||disc.kind==="nightly"?' · 미편집 BIN 해시 일치':' · 개인 편집본')};
  if(disc.srw4Base)return {chip:'제4차 연동판 확인',chipClass:'zone-state is-complete',check:'✓',checkClass:'file-check',
    meta:`${nightlyRevisionLabel(nightlyRevisionHash())} · 미편집 BIN 해시 일치`};
  if(reviewSession())return {chip:localEditorSupport.label(state.editorBaseTargetHash),chipClass:'zone-state is-personal',check:'i',checkClass:'file-check is-personal',meta:state.editorProvenance==='private-candidate'?'검수본 원본 해시 확인':'검수본 기반 편집 BIN 확인'};
  if (disc.kind === "native") return {chip: state.editorProvenance === "stock" ? "정품 원본 확인" : "원본 언어 편집본", chipClass: "zone-state is-complete", check: "✓", checkClass: "file-check", meta: "원본 언어 유지 · 기존 변경값 유지"};
  const tag = releaseTag(disc.baseReleaseId);
  const parts = releaseVersionParts(disc.baseReleaseId);
  const base = parts ? `${parts.version}${parts.font ? ` 폰트 ${parts.font}` : ""}` : tag;
  if(disc.kind==="nightly")return {chip:"한글 패치본으로 확인",chipClass:"zone-state is-complete",check:"✓",checkClass:"file-check",meta:`${soloTargetStem(state.editorBaseTargetHash)?"":"공개 "}${nightlyRevisionLabel(state.editorBaseTargetHash)} · 전체 SHA-256 일치`};
  if (disc.kind === "personal") {
    return {
      chip: "수치 조정된 BIN으로 확인",
      chipClass: "zone-state is-personal",
      check: "i",
      checkClass: "file-check is-personal",
      meta: `수치가 조정된 BIN · 기반 ${base} · 공개 해시와 다름`,
    };
  }
  if (disc.kind === "accepted") {
    return {
      chip: "공개 한글 패치본으로 확인",
      chipClass: "zone-state is-complete",
      check: "✓",
      checkClass: "file-check",
      meta: `공개 패치 ${tag}와 전체 SHA-256 일치`,
    };
  }
  return {
    chip: "정품 원본으로 확인",
    chipClass: "zone-state is-complete",
    check: "✓",
    checkClass: "file-check",
    meta: `정품 원본 전체 SHA-256 일치 · 한글패치 ${tag} 적용 · 원본 보존`,
  };
}

// After a stop the progress is gone and only the make button is left. The save card says what happened until the next
// build starts, a notice takes its place or the reader leaves the step.
const SAVE_STOPPED = Object.freeze({
  build: "BIN/CUE 생성을 중단했습니다. 다시 만들 수 있습니다.",
  zip: "ZIP 묶기를 중단했습니다. 다시 만들 수 있습니다.",
});
function showSaveStopped(text) {
  elements.workflowSaveStopped.textContent = text;
  elements.workflowSaveStopped.hidden = state.workflowStage !== "save";
}

function setEditorStatus(text) {
  const glyph=state.editorGlyphRows[0];
  if(glyph&&glyph.characters!==glyph.original.characters)text+=` · 추가 글자 ${[...glyph.characters].length}개 · 새 글자: 갈무리11`;
  elements.editorState.textContent = text;
  // 상태 줄은 바뀐 값 목록을 여는 단추 안에 있으므로, 낭독은 따로 둔 상태 영역이 맡는다.
  const live = document.getElementById("editorStateLive");
  if (live) live.textContent = text;
}

// ---- 에디터 폴더 카드: 정품 원본 또는 패치본 -------------------------------------------------------------
// 폴더를 고른 뒤의 확인·준비(폴더 훑기, 전체 해시, 한글패치 적용, 편집 데이터 읽기)는 이 카드 안에서 진행 막대·단계 문구·중단 버튼과
// 오류를 보인다. 진행 막대는 하나뿐이라(작업도 하나씩이다) 일을 시작한 카드의 칸으로 옮겨 가며, 칸은 높이를 미리 잡아 두어
// 막대가 나타나도 카드가 움직이지 않는다.
const SOURCE_CHIP_IDLE = "선택 대기";
const PATCH_BUSY_NOTE = "한글 패치 작업이 끝나면 폴더를 고를 수 있습니다. 작업은 계속 진행 중입니다.";
const EDITOR_BUSY_NOTE = "에디터에서 편집 데이터를 준비하는 중입니다. 끝나면 폴더를 고를 수 있습니다.";

function idleEditorSource() {
  return { status: "idle", chip: null, chipClass: null, name: "", meta: "", typeLabel: null, check: "…", checkClass: null, failure: null };
}

function setEditorSource(patch) {
  state.editorSource = { ...state.editorSource, ...patch };
}

function canChooseEditorSource() {
  return !editorFileSelectionPending && state.availability === "ready" && Boolean(state.release) && !anyJobBusy();
}

// 폴더 카드의 설명. 버전과 폰트는 박아 두지 않고 게임의 최신 공개 패치(고른 폰트)에서 읽는다. 문장마다 한 줄이다.
function editorSourceHelpText() {
  if (!state.fileSystemSupported) return "원본·패치·편집 파일 선택 (다중 트랙은 CUE·BIN 함께)";
  return "원본·패치·편집 폴더 선택 (기기 안에서만 처리)";
}

const EDITOR_SOURCE_ZONE = Object.freeze({ idle: "active", working: "busy", ready: "complete", error: "error" });

function renderEditorSource() {
  const ui = EDITOR_SOURCE;
  const card = state.editorSource;
  ui.state.textContent = card.chip ?? SOURCE_CHIP_IDLE;
  ui.state.className = card.chipClass ?? "zone-state";
  ui.selection.hidden = !card.name;
  ui.name.textContent = card.name;
  ui.name.title = card.name;
  ui.meta.textContent = card.meta;
  ui.meta.title = card.meta;
  ui.check.textContent = card.check;
  ui.check.className = card.checkClass ?? "file-check";
  ui.selection.classList.toggle("is-verifying", card.status === "working");
  const type = ui.selection.querySelector?.(".file-type");
  if (type && card.typeLabel) type.textContent = card.typeLabel;
  ui.error.hidden = !card.failure;
  if (card.failure) {
    ui.errorTitle.textContent = card.failure.title;
    ui.errorMessage.textContent = card.failure.message;
  }
  ui.button.disabled = !canChooseEditorSource();
  ui.help.textContent = editorSourceHelpText();
  if (!state.fileSystemSupported) {
    ui.buttonText.textContent = card.name ? "다른 파일 고르기" : "파일 고르기";
    byId("editor-source-heading").textContent = "1. 게임 파일 열기";
  }
  const zone = EDITOR_SOURCE_ZONE[card.status];
  ui.region.classList.remove(...WORKFLOW_ZONE_STATES);
  ui.region.classList.add(`is-${zone}`);
  ui.region.dataset.state = zone;
  ui.region.setAttribute("aria-busy", String(card.status === "working"));
  // 세 번째 카드: 열려 있는 파일이 있으면 그 출처를, 없으면 안내를 보인다.
  const entry = EDITOR_ENTRY;
  const opened = Boolean(state.editorSessionToken);
  entry.region.dataset.sessionReady = String(opened);
  entry.state.textContent = opened ? "준비됨" : card.status === "working" ? "확인 중" : "파일 대기";
  entry.state.className = opened ? "zone-state is-complete" : card.status === "working" ? "zone-state is-working" : "zone-state";
  entry.note.textContent = opened
    ? (workflowSaveKeepsCurrentEdits()
      ? "롬 편집·세이브 편집을 이어서 열거나 현재 편집을 포함한 BIN/CUE 저장 단계로 이동할 수 있습니다."
      : "롬 편집·세이브 편집을 열거나 편집 없이 BIN/CUE 저장 단계로 이동할 수 있습니다.")
    : "파일 확인 후 롬 편집·세이브 편집을 열거나 편집 없이 저장 단계로 이동할 수 있습니다.";
  const entryZone = opened ? "complete" : card.status === "working" ? "busy" : "pending";
  entry.region.classList.remove(...WORKFLOW_ZONE_STATES);
  entry.region.classList.add(`is-${entryZone}`);
  entry.region.dataset.state = entryZone;
}

// 한쪽 모드가 일하는 동안 다른 모드를 보면 "기다려 달라"는 안내를 그 모드의 폴더 카드에 보인다(작업은 계속된다).
function renderWaitNotes() {
  const patchBusy = patchSideBusy();
  const editorBusy = editorSideBusy();
  elements.sourceWait.hidden = !editorBusy;
  elements.sourceWait.textContent = editorBusy ? EDITOR_BUSY_NOTE : "";
  EDITOR_SOURCE.wait.hidden = !patchBusy;
  EDITOR_SOURCE.wait.textContent = patchBusy ? PATCH_BUSY_NOTE : "";
}

// 진행 막대를 일을 시작한 카드의 칸으로 옮긴다. owner: "source"(한글 패치의 원본 카드) | "patch"(패치 카드) | "editor"(에디터의 폴더 카드).
function placeProgress(owner) {
  state.progressOwner = owner;
  const host = owner === "patch"
    ? elements.patchFeedback
    : owner === "source" ? elements.sourceFeedback
      : state.workflowStage === "save" ? byId("workflowSaveFeedback") : EDITOR_SOURCE.feedback;
  if (typeof host.prepend === "function" && elements.progressPanel.parentNode !== host) {
    host.prepend(elements.progressPanel);
  }
}

function setProgressValue(processed, total) {
  if (!Number.isFinite(processed) || !Number.isFinite(total) || total <= 0) {
    elements.progressBar.removeAttribute("value");
    elements.progressPercent.textContent = "진행 중";
    return;
  }
  const percent = Math.max(0, Math.min(100, (processed / total) * 100));
  elements.progressBar.value = percent;
  elements.progressPercent.textContent = `${Math.floor(percent)}%`;
}

function showEditorProgress({ title, detail, percent = null }) {
  placeProgress("editor");
  delete elements.progressPanel.dataset.phase;
  elements.progressPanel.hidden = false;
  elements.progressPanel.setAttribute("aria-busy", "true");
  elements.progressKicker.textContent = "";
  elements.progressTitle.textContent = title;
  elements.progressDetail.textContent = detail;
  if (percent === null) {
    elements.progressBar.removeAttribute("value");
    elements.progressPercent.textContent = "진행 중";
  } else {
    setProgressValue(percent, 100);
  }
  elements.cancelButton.hidden = false;
  elements.cancelButton.disabled = false;
  elements.cancelButton.textContent = "중단";
}

function hideProgress() {
  elements.progressPanel.hidden = true;
  elements.progressPanel.setAttribute("aria-busy", "false");
  elements.cancelButton.hidden = true;
  elements.cancelButton.disabled = false;
  elements.cancelButton.textContent = "중단";
}

const EDITOR_STAGES = Object.freeze({
  scan: { title: "게임 파일을 확인하고 있습니다", detail: "정품 원본인지, 한글패치를 적용한 BIN인지 파일 구성과 크기로 알아봅니다. 파일은 이 기기 안에서만 읽습니다." },
  prepare: { title: "한글패치 데이터를 준비하고 있습니다", detail: "이 사이트에 공개된 패치 데이터의 크기와 SHA-256을 확인합니다." },
  build: { title: "원본을 확인하며 한글패치를 적용하고 있습니다", detail: "전체 SHA-256과 바뀌는 구간을 한 번의 읽기로 확인하며 편집용 결과를 메모리에 만듭니다." },
  verify: { title: "적용 결과를 확인하고 있습니다", detail: "결과 전체의 크기와 SHA-256이 공개 명세와 같은지 확인합니다." },
  inspect: { title: "편집 데이터 읽는 중", detail: "기체·파일럿·무기 표를 읽어 편집 화면을 준비합니다." },
});

// 폴더를 고른 뒤 시작하는 확인·준비 작업의 처음과 끝. 시작하면 에디터 폴더 카드가 "확인 중"이 된다.
function startEditorJob(stage, {keepSource = false} = {}) {
  pendingTailReference = null;
  EDITOR_TAIL_REFERENCE.picker.hidden = true;
  state.editorActive = true;
  state.editorScan = new AbortController();
  if (!keepSource) setEditorSource({ ...idleEditorSource(), status: "working", chip: "확인 중", chipClass: "zone-state is-working" });
  elements.editorError.hidden = true;
  showEditorProgress(EDITOR_STAGES[stage]);
  updateControls();
}

// The Nightly build worker only reads originals and creates an in-memory output.
let nightlyBuildTimeout = null;
const freshlyVerifiedSoloImages = new WeakSet();
function clearNightlyBuildTimeout() {
  clearTimeout(nightlyBuildTimeout);
  nightlyBuildTimeout = null;
}
function keepNightlyBuildAlive(build) {
  if (!build?.release?.nightly) return;
  clearNightlyBuildTimeout();
  nightlyBuildTimeout = setTimeout(() => {
    if (state.editorBuild === build) stopNightlyBuild("파일 처리가 멈췄습니다", "파일 읽기나 패치 처리에 응답이 없어 중단했습니다. 파일은 유지됐으니 다시 시도해 주세요.");
  }, 120_000);
}
function stopNightlyBuild(title, message) {
  state.workflowDestination = null;
  endEditorJob();
  showEditorError(title, message);
  updateControls();
  announce(`${title}. ${message}`);
}
function terminateEditorBuildWorker() {
  clearNightlyBuildTimeout();
  const worker = state.editorBuildWorker;
  state.editorBuildWorker = null;
  if (!worker) return;
  try {
    worker.terminate();
  } catch {
    // A worker that has already stopped needs no cleanup.
  }
}

function endEditorJob() {
  if (state.editorInspectContext?.carry) editorUpgradeRomStatus.textContent = "";
  state.editorActive = false;
  state.editorScan = null;
  state.editorBuild = null;
  state.editorInspectContext = null;
  terminateEditorBuildWorker();
  hideProgress();
}

function failEditorSource(title, message) {
  state.workflowDestination = null;
  state.workflowSetupReturnTarget = null;
  endEditorJob();
  setEditorSource({
    status: "error",
    chip: "사용할 수 없음",
    chipClass: "zone-state is-error",
    check: state.editorSource.name ? "×" : "…",
    checkClass: "file-check is-error",
    failure: { title, message },
  });
  updateControls();
  announce(`${title}. ${message}`);
}

// 사용자가 중단했거나 확인이 끝나기 전에 멈췄다. 이미 열려 있는 편집 세션은 그대로다.
function cancelEditorSource() {
  state.workflowDestination = null;
  state.workflowSetupReturnTarget = null;
  endEditorJob();
  setEditorSource({ ...idleEditorSource(), chip: "중단함", chipClass: "zone-state" });
  updateControls();
  announce("확인을 중단했습니다.");
}

// 작업이 끝나고 세션이 이 폴더의 것이 됐다. description 은 무엇으로 알아봤는지(정품 원본·공개 패치본·내 수정본)를 말한다.
function markEditorSourceReady(description, { name, typeLabel, note = "" }) {
  state.editorSource = {
    status: "ready",
    chip: description.chip,
    chipClass: description.chipClass,
    name,
    meta: note ? `${description.meta} · ${note}` : description.meta,
    typeLabel,
    check: description.check,
    checkClass: description.checkClass,
    failure: null,
  };
}

function cancelActiveJob() {
  if (state.busy) {
    cancelCurrentOperation();
  } else if (state.editorBuild) {
    cancelEditorBuild();
  } else if (state.editorScan && !state.editorScan.signal.aborted) {
    state.editorScan.abort();
  } else if (state.editorBusy && ["INSPECT", "UPGRADE_DISC"].includes(state.editorOperation)) {
    cancelEditorOperation();
  }
}

// 저장하지 않은 수정이 있는 세션을 지우는 동작 앞에서만 묻는다.
const EDITOR_DISCARD_PROMPT = "저장하지 않은 수정이 있습니다. 계속하면 수정한 값이 사라집니다. 계속할까요?";

function discardNeedsConfirmation({ hasSession, changeCount, editRevision, exportedRevision }) {
  return Boolean(hasSession) && changeCount > 0 && editRevision !== exportedRevision;
}

function sessionHasUnsavedEdits() {
  if (saveEditor.hasUnsavedEdits() || editorChanges.waiting()) return true;
  if (state.editorSessionToken && hasUnappliedEditorDraft()) return true;
  return discardNeedsConfirmation({
    hasSession: Boolean(state.editorSessionToken),
    changeCount: countEditorChanges(),
    editRevision: state.editorEditRevision,
    exportedRevision: state.editorExportedRevision,
  });
}

function hasUnappliedEditorDraft() {
  return costEditor.hasInvalidDraft() || terrainEditor.hasInvalidDraft() || rewardEditor.hasInvalidDraft()
    || Boolean(document.querySelector('[aria-invalid="true"]'));
}

function askToDiscard() {
  const ask = globalThis.confirm;
  const waiting = editorChanges.waiting();
  return typeof ask !== "function" || ask.call(globalThis, waiting ? `${waiting} ${EDITOR_DISCARD_PROMPT}` : EDITOR_DISCARD_PROMPT);
}

// 에디터에서 다른 폴더를 골랐다: 수정한 값이 있는 세션을 대신하게 된다(폴더를 고른 뒤에 묻는다).
function confirmReplaceEditorSession() {
  return !sessionHasUnsavedEdits() || askToDiscard();
}

// 설정 선택만으로 편집값을 지우지 않는다. 실제로 다른 기반을 만드는 prepareWorkflow에서 확인한다.
function confirmSelectionChange() {
  return true;
}

// ---- 폴더 고르기: 입구 하나 ---------------------------------------------------------------------------
// 한글 패치 모드에서 이 폴더가 이미 한글패치를 적용한(또는 수정한) 파일이라는 것을 알았을 때의 안내. 한글 패치는 수정하지 않은
// 정품 원본에서만 만들 수 있고, 그 파일은 에디터에서 열 수 있다.
const NOT_STOCK_COPY = Object.freeze([
  "정품 원본이 아닙니다",
  "선택한 파일은 수정하지 않은 정품 원본과 내용이 다릅니다. 이미 한글패치를 적용했거나 수정한 파일이거나, 다른 판 또는 손상된 파일일 수 있습니다. 한글 패치는 정품 원본에서만 만들 수 있습니다. 한글패치가 적용된 BIN을 편집하려면 위의 [에디터]를 누르고 같은 폴더를 고르세요.",
]);

// 크기만으로도 알 수 있는 경우(완결편은 한글패치 결과가 원본보다 커진다)의 안내.
const PATCHED_SIZE_COPY = Object.freeze([
  "정품 원본이 아닙니다",
  "이 폴더의 BIN은 이미 한글패치를 적용했거나 수정한 파일입니다(정품 원본과 크기가 다릅니다). 한글 패치는 정품 원본에서만 만들 수 있습니다. 이 파일을 편집하려면 위의 [에디터]를 누르고 같은 폴더를 고르세요.",
]);

// 한글 패치 모드에서 정품 원본이 아닌 폴더에 한글패치 결과 크기의 BIN이 들어 있는지 알아본다(안내용). 원본과 결과의 크기가 같은 게임(F)은
// 크기로 알 수 없어 원본 확인 뒤의 전체 내용 비교가 대신한다.
async function folderHoldsPatchedImage(directoryHandle, release) {
  if (release.target.size === release.source.size) return false;
  try {
    for await (const [name, handle] of directoryHandle.entries()) {
      if (handle.kind !== "file" || !/\.(bin|img|iso)$/i.test(name)) continue;
      const file = await handle.getFile();
      if (file.size === release.target.size) return true;
    }
  } catch {
    // 안내는 덧붙이는 정보일 뿐이라 폴더를 더 읽지 못하면 일반 안내만 보인다.
  }
  return false;
}

// 입력 폴더는 읽기 권한으로, 출력 폴더는 쓰기 권한으로 연다.
async function pickWorkflowDirectory(options) {
  return window.showDirectoryPicker(options);
}

async function saveWorkflowFolder() {
  if (!state.workflowOutput || anyJobBusy() || !state.fileSystemSupported) return;
  const output = state.workflowOutput;
  const revision = state.editorEditRevision;
  const session = state.editorSessionToken;
  const editorOutput = Boolean(session) && !state.workflowDirectOutput;
  let directory;
  let closedFiles = 0, binDigests = [];
  if(autoCarryover.pending()){
    elements.workflowFolderStatus.hidden=false;
    elements.workflowFolderStatus.textContent="4차 연동 세이브를 확인하고 있습니다. 잠시 뒤 다시 저장해 주세요.";
    return;
  }
  const companions=[autoCarryover.result(),output.companion].filter(Boolean);
  const downloadHint=output.zip?"ZIP으로 받을 수 있습니다.":"BIN과 CUE를 각각 다운로드할 수 있습니다.";
  state.workflowSaving = true;
  updateControls();
  try {
    directory = await pickWorkflowDirectory({ id: "srwf-editor-output", mode: "readwrite" });
  } catch (error) {
    if (!isPickerCancellation(error)) {
      elements.workflowFolderStatus.hidden = false;
      elements.workflowFolderStatus.textContent = `저장 폴더를 열지 못했습니다. ${downloadHint}`;
    }
    state.workflowSaving = false;
    updateControls();
    return;
  }
  elements.workflowFolderStatus.hidden = false;
  elements.workflowFolderStatus.textContent = "BIN/CUE를 저장하고 기록한 파일을 검증하고 있습니다.";
  try {
    await ensureDirectoryWritePermission(directory);
    const bin = await createUnusedFileHandle(directory, output.imageName, [output.cueName], true, state.workflowSourceHandles);
    const cue = await createUnusedFileHandle(directory, output.cueName, [], true, state.workflowSourceHandles);
    const files=[[bin,output.bin],[cue,output.cue]];
    for(const companion of companions)files.push([await createUnusedFileHandle(directory,companion.name,[],false,state.workflowSourceHandles),companion.blob]);
    for (const [handle, blob] of files) {
      let writable;
      try {
        writable = await handle.createWritable({ keepExistingData: false });
        if (handle === bin) binDigests = await writeDigested(writable, blob);
        else await writable.write(blob);
        await writable.close();
        writable = null;
        closedFiles += 1;
      } finally {
        if (writable) await writable.abort().catch(() => {});
      }
    }
    // What went in, piece by piece, against what the folder holds now.
    if (!await holdsDigested(await bin.getFile(), output.bin.size, binDigests)
      || await (await cue.getFile()).text() !== await output.cue.text()) {
      throw new PatcherError("WORKFLOW_OUTPUT_MISMATCH", "Saved BIN/CUE differs");
    }
    if (editorOutput && state.workflowOutput === output && state.editorSessionToken === session && state.editorEditRevision === revision) {
      state.editorExportedRevision = revision;
    }
    for(const [handle,blob] of files.slice(2)){
      const actual=new Uint8Array(await (await handle.getFile()).arrayBuffer());
      const expected=new Uint8Array(await blob.arrayBuffer());
      if(actual.length!==expected.length||actual.some((v,i)=>v!==expected[i]))throw new PatcherError("WORKFLOW_OUTPUT_MISMATCH","Saved companion differs");
    }
    elements.workflowFolderStatus.textContent = output.companion ? "BIN/CUE와 세이브 사본을 폴더에 저장했습니다."
      : companions.length ? "BIN/CUE와 4차 연동 승계용 사본을 폴더에 저장했습니다." : "BIN과 CUE 두 파일을 폴더에 저장했습니다. 전체 파일 검증을 통과했습니다.";
  } catch (error) {
    const reason = error?.code === "OUTPUT_SOURCE_CONFLICT" ? "입력 파일과 이름이 같습니다. 다른 폴더를 선택하세요."
      : error?.code === "WORKFLOW_OUTPUT_MISMATCH" ? "기록된 BIN/CUE가 검증된 결과와 다릅니다."
        : error?.code === "OUTPUT_NAME_EXISTS" ? "같은 이름의 세이브 파일이 이미 있습니다. 다른 폴더를 선택하세요."
        : error?.code === "OUTPUT_PERMISSION_DENIED" || error?.name === "NotAllowedError" ? "폴더 쓰기 권한을 허용하세요."
          : error?.name === "QuotaExceededError" ? "저장 공간이 부족합니다."
            : "파일을 기록하거나 다시 확인하지 못했습니다.";
    const partial = closedFiles === 1 ? "BIN은 기록됐지만 CUE 저장을 완료하지 못했습니다." : "폴더 저장 또는 검증을 완료하지 못했습니다.";
    elements.workflowFolderStatus.textContent = `${partial} ${reason} ${downloadHint}`;
  } finally {
    state.workflowSaving = false;
    updateControls();
  }
}

async function chooseSource() {
  const forEditor = isEditorMode();
  if (forEditor ? !canChooseEditorSource() : !canChooseSource()) {
    return;
  }
  if (!state.fileSystemSupported) {
    if (forEditor) {
      if (supportsReadOnlyEditor()) editorSourceFiles.click();
      else failEditorSource("이 브라우저에서는 게임 파일을 검증할 수 없습니다", "파일 처리를 지원하는 최신 Chrome·Edge 또는 Safari에서 다시 열어 주세요.");
    } else {
      clearMessages();
      showUnsupportedBrowser();
    }
    return;
  }

  let directoryHandle;
  try {
    directoryHandle = await pickWorkflowDirectory(sourceDirectoryPickerOptions());
  } catch (error) {
    if (!isPickerCancellation(error)) {
      if (forEditor) {
        failEditorSource("폴더를 열 수 없습니다", "브라우저가 표시하는 폴더 접근 권한을 허용한 뒤 다시 선택해 주세요.");
      } else if (state.sourcePrepared) {
        announce("새 원본 폴더를 열지 못했습니다. 기존 원본 선택은 그대로 유지합니다.");
      } else {
        clearMessages();
        showError("원본 폴더를 열 수 없습니다", "브라우저가 표시하는 폴더 접근 권한을 허용한 뒤 다시 선택해 주세요.");
        elements.sourceState.textContent = "열기 실패";
        elements.sourceState.className = "zone-state is-error";
        setZoneState("source", "error");
      }
    }
    return;
  }

  if (!directoryHandle) {
    return;
  }

  if (forEditor) {
    await openEditorFromFolder(directoryHandle);
    return;
  }

  let selection;
  try {
    selection = await normalizeSourceDirectory(
      directoryHandle,
      state.release.source.size,
      state.release.source.profileId,
    );
  } catch (error) {
    const friendly = await folderHoldsPatchedImage(directoryHandle, state.release)
      ? { title: PATCHED_SIZE_COPY[0], message: PATCHED_SIZE_COPY[1] }
      : friendlyDiscSourceError(error?.code);
    if (state.sourcePrepared) {
      showError(friendly.title, `${friendly.message} 기존에 확인한 원본 선택은 그대로 유지됩니다.`);
      announce("새 원본 파일 구성을 사용할 수 없어 기존 원본 선택을 유지했습니다.");
    } else {
      clearMessages();
      showSourceError(friendly.title, friendly.message);
      elements.sourceState.textContent = "선택 확인 필요";
      elements.sourceState.className = "zone-state is-error";
      setZoneState("source", "error");
    }
    updateControls();
    return;
  }

  clearMessages();
  resetPreparedSource();
  state.sourceHandle = selection.anchorHandle;
  state.sourceHandles = [...selection.handles];
  state.sourceFile = selection.blob;
  state.sourceFormat = selection.format;
  state.outputDirectoryHandle = directoryHandle;
  showSelectedSourceName(selection);
  elements.sourceSelection.hidden = false;
  elements.sourceSelection.classList.add("is-verifying");
  elements.sourceName.textContent = selection.format === "cue-bin"
    ? `${selection.displayName} + BIN 3개`
    : selection.displayName;
  elements.sourceMeta.textContent = sourceSelectionMeta(selection, "선택 확인");
  const sourceType = elements.sourceSelection.querySelector?.(".file-type");
  if (sourceType) {
    sourceType.textContent = selection.format === "cue-bin" ? "CUE+BIN" : "RAW";
  }
  elements.sourceCheck.textContent = "…";
  elements.sourceState.textContent = selection.format === "cue-bin" ? "4개 파일 확인 중" : "파일 확인 중";
  elements.sourceState.className = "zone-state is-working";
  setZoneState("source", "busy", { busy: true });

  if (selection.blob.size !== state.release.source.size) {
    elements.sourceSelection.classList.remove("is-verifying");
    elements.sourceCheck.textContent = "×";
    elements.sourceState.textContent = "불일치";
    elements.sourceState.className = "zone-state is-error";
    showSourceError(
      "원본 크기가 일치하지 않습니다",
      `이 릴리스는 정규화 후 ${formatBytes(state.release.source.size)}인 원본만 지원합니다. 다른 IMG/BIN 또는 CUE+BIN 세트를 선택해 주세요.`,
    );
    setWorkflowPhase("source");
    setZoneState("source", "error");
    updateControls();
    return;
  }

  // 크기만 맞은 파일이 정품 원본으로 통과하지 않도록, 폴더를 고르는 이 단계에서 원본 전체의 SHA-256을 확인한다
  // (이미 한글패치를 적용했거나 수정한 같은 크기의 BIN도 여기서 걸러진다).
  beginWorkerOperation("PREPARE_SOURCE", {
    sourceFile: selection.blob,
    sourceProven: provenFiles.provenAs(selection.blob),
    releaseKey: releaseKey(state.release),
    patchUrl: state.release.patch.url,
    descriptor: state.release.descriptor,
    verifySource: true,
  });
}

// ---- 에디터: 고른 폴더의 종류를 페이지가 알아낸다 ---------------------------------------------------------
// 같은 폴더 선택창 하나로 정품 원본, 공개 한글 패치본, 내 수정본을 모두 받는다. 종류는 사용자가 말하지 않고 파일이 말한다:
//  1) 폴더를 이름·크기·CUE로 훑어 정품 원본 세트와 한글패치가 적용된 BIN 후보를 찾고,
//  2) 후보를 하나씩 전체 SHA-256으로 확인한다(정품 원본은 한글패치를 적용하는 길에서, 패치본은 편집 작업에서).
// 일반 공개판에서는 정품 원본 세트와 패치본이 따로 들어 있으면 패치본을 먼저, 열 수 없으면 정품 원본으로 시작한다. 합본 BIN 하나가
// 두 후보를 겸하는 게임(F: 원본과 결과의 크기가 같다)은 정품 원본으로 확인되는지 먼저 보고 아니면 패치본으로 읽는다.
async function readEditorFolder(directoryHandle, release, signal) {
  let stock = null;
  let stockError = null;
  let upgradeStock = null;
  try {
    const selection = await normalizeSourceDirectory(directoryHandle, release.source.size, release.source.profileId);
    if (selection.blob.size === release.source.size) stock = selection;
    else stockError = { code: "SOURCE_SIZE_MISMATCH" };
  } catch (error) {
    stockError = error;
  }
  signal.throwIfAborted();
  let patched = null;
  let patchedError = null;
  let tracks = null;
  try {
    const linked=[],solo=[],stable=[];
    if(release.gameId==="srwf-final"){
      let seen=0;
      for await(const handle of directoryHandle.values()){
        signal.throwIfAborted();
        if(++seen>256)throw Error("파일이 너무 많습니다. 사용할 BIN/CUE만 있는 폴더를 골라 주세요.");
        if(handle.kind!=="file"||!(/\.(?:bin|img)$/i.test(handle.name)))continue;
        const f=await handle.getFile();
        if(isLinkedSize(f.size))linked.push(f);
        else if(f.size===SOLO.target.size)solo.push(f);
        else if(f.size===521680656)stable.push(handle);
      }
    }
    // 나이틀리는 원본과 크기가 달라 구분된다. 조합이나 검증이 실패해도 원본을 대신 열어 편집을 초기화하지 않는다.
    // 같은 폴더의 원본은 이전 빌드를 최신으로 옮길 때만 쓴다.
    if (linked.length || solo.length) {upgradeStock = stock; stock = null;}
    if(linked.length&&solo.length)throw Error("단독 BIN과 F 연동 BIN을 따로 선택해 주세요.");
    if(solo.length||linked.length){
      patched=await chooseNightlyEditorFiles(solo.length?solo:linked,{signal,prefer:[NIGHTLY.target.sha256,SOLO.target.sha256]});
    }else{
      const patchedDirectory = stable.length && stock ? {
        async *values(){for await(const handle of directoryHandle.values()){
          if(stable.some(candidate=>candidate.name===handle.name)||/\.cue$/i.test(handle.name))yield handle;
        }}
      } : directoryHandle;
      const file = await findPatchedEditorImage(patchedDirectory, release, {
        signal,onCueTracks:(value)=>{tracks=value;},
      });
      if(file)patched={file,tracks};
    }
  } catch (error) {
    if (error?.name === "AbortError") throw error;
    patchedError = error;
  }
  return { stock, stockError, patched, patchedError, upgradeStock };
}

// 정품 원본 세트도 패치본도 쓸 수 없을 때, 폴더에서 읽은 이유를 정확한 한국어로 말한다.
function editorFolderFailure({ stockError, patchedError }, release) {
  if (patchedError) {
    return { title: "BIN을 열 수 없습니다", message: friendlyDirectoryError(patchedError) };
  }
  const code = stockError?.code;
  if (code === "SOURCE_SET_AMBIGUOUS") {
    return {
      title: "편집할 파일이 두 개 이상입니다",
      message: "같은 크기의 BIN이 여러 개 들어 있어 어느 쪽을 열지 알 수 없습니다. 열고 싶은 BIN(과 CUE)만 둔 폴더를 골라 주세요.",
    };
  }
  const generic = new Set(["SOURCE_SET_NOT_FOUND", "SOURCE_FILE_COUNT_INVALID", "SOURCE_SIZE_MISMATCH", undefined]);
  if (!generic.has(code)) return friendlyDiscSourceError(code, release.gameId);
  return {
    title: "편집할 파일을 찾지 못했습니다",
    message: "선택한 게임의 정품 원본(합본 BIN 또는 CUE와 Track 1·2·3 BIN)이나 한글패치를 적용한 BIN이 이 폴더에 없습니다. 게임·버전 선택과 폴더가 맞는지 확인해 주세요.",
  };
}

async function chooseFolderGame() {
  return new Promise(resolve => {
    const dialog = document.createElement("dialog");
    dialog.className = "pilot-skill-dialog";
    const shell = document.createElement("div");
    shell.className = "pilot-skill-dialog-shell";
    const title = document.createElement("h2");
    title.id = "folderGameChoiceTitle";
    title.textContent = "어떤 게임을 열까요?";
    dialog.setAttribute("aria-labelledby", title.id);
    const note = document.createElement("p");
    note.textContent = "이 폴더에서 F와 F 완결편을 찾았습니다. 사용할 게임을 선택하세요.";
    shell.append(title, note);
    const finish = value => { dialog.close(); dialog.remove(); resolve(value); };
    for (const [id, label] of [["srwf-f", "슈퍼로봇대전 F"], ["srwf-final", "슈퍼로봇대전 F 완결편"], [null, "취소"]]) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "source-picker-button";
      button.textContent = label;
      button.addEventListener("click", () => finish(id));
      shell.append(button);
    }
    dialog.addEventListener("cancel", event => { event.preventDefault(); finish(null); });
    dialog.append(shell);
    document.body.append(dialog);
    dialog.showModal();
  });
}

async function openEditorFromFolder(directoryHandle) {
  let companionHandles=[];
  const previous = state.editorSource;
  const upgradeStock = state.editorGameId==="srwf-final" && state.workflowStockSelection?.blob?.size===SOLO.source.size
    ? state.workflowStockSelection : null;
  const sourceHandles = [];
  try {
    const found = new Set();
    const imageGames = new Map();
    let count = 0;
    for await (const handle of directoryHandle.values()) {
      if (++count > 256) throw new Error("파일이 너무 많습니다. 사용할 게임 파일만 있는 폴더를 고르세요.");
      if (handle.kind !== "file") continue;
      sourceHandles.push(handle);
      if (!/\.(bin|img)$/i.test(handle.name)) continue;
      const file = await handle.getFile();
      const header = new TextDecoder("ascii").decode(await file.slice(16,112).arrayBuffer());
      if (!header.startsWith("SEGA SEGASATURN")) continue;
      const f = header.includes("T-20610G"), final = header.includes("T-20612G");
      if (f !== final) {
        const gameId = final ? "srwf-final" : "srwf-f";
        found.add(gameId);
        imageGames.set(handle.name.toLowerCase(), gameId);
      }
    }
    companionHandles = sourceHandles.slice();
    const game = found.size > 1 ? await chooseFolderGame() : [...found][0];
    if (found.size > 1) {
      if (!game) return;
      directoryHandle = await directoryForGame(directoryHandle, sourceHandles, imageGames, game);
      sourceHandles.splice(0, sourceHandles.length);
      for await (const handle of directoryHandle.values()) sourceHandles.push(handle);
    }
    if (game && game !== state.selectedGameId) await activateGame(game);
  } catch (error) {
    failEditorSource("게임 폴더를 확인하지 못했습니다", koreanMessage(error, "폴더의 파일을 읽지 못했습니다. 접근 권한을 확인한 뒤 다시 고르세요."));
    return;
  }
  startEditorJob("scan");
  const controller = state.editorScan;
  if(localEditorSupport?.findReviewFolder&&state.selectedGameId==='srwf-final'){
    try{
      const onProgress=progress=>showEditorProgress({...EDITOR_STAGES.scan,percent:progress.total?progress.processed/progress.total*100:null});
      const review=await localEditorSupport.findReviewFolder(directoryHandle,{signal:controller.signal,onProgress});
      if(review){
        try{
          const opened=await openLocalEditorFile({...review,signal:controller.signal,onProgress});
          if(opened){state.workflowSourceHandles=sourceHandles;state.workflowCompanionHandles=companionHandles;return;}
          endEditorJob();state.editorSource=previous;updateControls();return;
        }catch(error){
          if(!review.probeOnly||error.name==='AbortError')throw error;
          console.error('검수 BIN 세션을 열지 못했습니다.',error);
        }
      }
    }catch(error){
      if(error.name==='AbortError'){cancelEditorSource();return;}
      failEditorSource('폴더를 확인하지 못했습니다',koreanMessage(error,'폴더의 파일을 읽지 못했습니다. 접근 권한을 확인한 뒤 다시 고르세요.'));return;
    }
  }
  let release;
  try {
    release = await resolveEditorRelease();
  } catch (error) {
    console.error("The latest release could not be loaded", error);
    failEditorSource("공개 패치 정보를 불러오지 못했습니다", "공개 버전 목록을 다시 불러온 뒤 시도해 주세요.");
    return;
  }
  let folder;
  try {
    if (controller.signal.aborted) throw new DOMException("aborted", "AbortError");
    folder = await readEditorFolder(directoryHandle, release, controller.signal);
    if(release.gameId==="srwf-final"&&[NIGHTLY.target.size,WITH_F_CREDITS_SIZE,SOLO.target.size].includes(folder.patched?.file.size)){
      release=nightlyRelease(folder.patched.file.size===SOLO.target.size?SOLO:NIGHTLY);
    }
  } catch (error) {
    if (error?.name === "AbortError") {
      cancelEditorSource();
      return;
    }
    failEditorSource("폴더를 확인하지 못했습니다", friendlyDirectoryError(error));
    return;
  }
  if (controller.signal.aborted) {
    cancelEditorSource();
    return;
  }
  const { stock, patched } = folder;
  if (!stock && !patched) {
    const failure = editorFolderFailure(folder, release);
    failEditorSource(failure.title, failure.message);
    return;
  }
  // Returning from a review image must also restore the public editor engine.
  if(patched&&localEditorSupport&&reviewSession()){
    try{
      const opened=await openLocalEditorFile({file:patched.file,release,workerUrl:new URL('./editor-worker.mjs?v=20261113-alicecopies1&h=ae080c4f',import.meta.url).href,signal:controller.signal,
        onProgress:progress=>showEditorProgress({...EDITOR_STAGES.inspect,percent:progress.total?progress.processed/progress.total*100:null})});
      if(opened){state.workflowSourceHandles=sourceHandles;state.workflowCompanionHandles=companionHandles;return;}
      endEditorJob();state.editorSource=previous;updateControls();return;
    }catch(error){if(error.name==='AbortError'){cancelEditorSource();return;}if(!stock){failEditorSource('BIN을 열 수 없습니다',koreanMessage(error,'선택한 파일을 다시 확인해 주세요.'));return;}}
  }
  // A usable file was found, so it would replace the open session: only now, and only if there are unsaved edits, is it asked.
  // (A folder that is refused never touches the session, so it is never asked about.) Declining leaves the card as it was.
  if (!confirmReplaceEditorSession()) {
    endEditorJob();
    state.editorSource = previous;
    updateControls();
    return;
  }
  state.editorRelease = release;
  runEditorAttempt({ release, stock, patched, order: stock && patched?.file.size===521680656 && release.gameId==="srwf-final" ? ["patched","stock"] : editorAttemptOrder(stock, patched), next: 0, note: "", sourceHandles, companionHandles, upgradeStock: folder.upgradeStock ?? upgradeStock });
}

// 어느 후보를 먼저 열지. 합본 BIN 하나(원본과 결과의 크기가 같은 게임)는 두 후보를 겸하므로 정품 원본으로 확인되는지 먼저 보고 아니면
// 패치본으로 읽는다. 정품 원본 세트(CUE와 트랙 BIN)와 패치본 BIN이 따로 있으면 이어서 편집할 수 있는 패치본이 먼저다.
function editorAttemptOrder(stock, patched) {
  if (!stock || !patched) return [stock ? "stock" : "patched"];
  return stock.format === "cue-bin" ? ["patched", "stock"] : ["stock", "patched"];
}

// 계획에 남은 다음 후보를 연다. 후보가 거부되면 다음 후보로 넘어가고, 더 없으면 마지막 후보의 이유를 보인다.
function runEditorAttempt(plan) {
  const kind = plan.order[plan.next];
  plan.next += 1;
  state.editorScan = null;
  if (kind === "stock") {
    const selection = plan.stock;
    setEditorSource({
      name: selection.format === "cue-bin" ? `${selection.displayName} + BIN 3개` : selection.displayName,
      meta: sourceSelectionMeta(selection, "선택 확인"),
      typeLabel: selection.format === "cue-bin" ? "CUE+BIN" : "RAW",
      chip: selection.format === "cue-bin" ? "4개 파일 확인 중" : "파일 확인 중",
    });
    beginEditorInspection(selection.blob, {localImage: true, origin: "native", release: plan.release, plan});
    return;
  }
  const { file, tracks } = plan.patched;
  setEditorSource({
    name: file.name,
    meta: `${file.size.toLocaleString("ko-KR")} B · 확인 중`,
    typeLabel: "BIN",
    chip: "파일 확인 중",
  });
  beginEditorInspection(file, { localImage: true, origin: "patched", release: plan.release, cueTracks: tracks, plan });
}

// 다음 후보가 있으면 이유와 함께 그쪽으로 넘어가고 true.
function continueEditorPlan(plan, note) {
  if (!plan || plan.next >= plan.order.length) return false;
  plan.note = note;
  // Pending evidence belongs to this attempt only. Commit it to the open
  // session after the selected stock image passes INSPECT_COMPLETE checks.
  if (note && plan.order[plan.next] === "stock" && plan.patched?.file?.name) {
    plan.fallback = { rejectedName: plan.patched.file.name, reason: note };
  }
  endEditorJob();
  state.editorActive = true;
  state.editorScan = null;
  showEditorProgress(EDITOR_STAGES.scan);
  updateControls();
  runEditorAttempt(plan);
  return true;
}

function createEditorBuildWorker(release) {
  return new Worker(new URL(release.nightly ? "./patch-worker-v3.mjs?v=20261113-alicecopies1&h=627b4062" : `./patch-worker.mjs?v=${STATIC_ASSET_REVISION}&h=db6651f6`, import.meta.url), {
    type: "module",
    name: "srwf-local-editor-build",
  });
}
// An original was recognised and a release is chosen that it will be patched to: whichever button comes next, the patch
// is needed. Its worker starts fetching it now, so the press on the button no longer waits for the network. Nothing is
// shown or reported; the build takes the worker over, or loads the patch itself if this one is gone.
function dropEditorBuildAhead() {
  state.editorBuildAhead?.worker.terminate();
  state.editorBuildAhead = null;
}
// The patches of F v0.5 are 70 MB. Somebody on a phone's data who still changes the font or the release must not pay for two.
const AHEAD_PATCH_MAX = 32 * 1024 * 1024;
function loadEditorBuildPatchAhead() {
  const release = state.release, stock = state.workflowStockSelection?.blob;
  const key = release && state.availability === "ready" && stock instanceof Blob && stock.size === release.source.size
    && Boolean(state.editorSessionToken) && !state.editorBuild && !state.editorBuildWorker
    && !(release.descriptor?.patchSize > AHEAD_PATCH_MAX)
    && (release.solo || !release.nightly || nightlyDonorSizeOk(activeNightlyDonor()?.size))
    && !(state.workflowDirectOutput && state.workflowOutput?.sha256 === release.target.sha256)
    && workflowPreparationAction() === "rebuild" ? releaseKey(release) : null;
  if (state.editorBuildAhead && state.editorBuildAhead.key !== key) dropEditorBuildAhead();
  if (!key || state.editorBuildAhead) return;
  // Once for a file and a release: a worker that was used or given up is not started again behind the user's back.
  const tried = (state.editorBuildAheadTried ??= new WeakMap()).get(stock) ?? new Set();
  if (tried.has(key)) return;
  state.editorBuildAheadTried.set(stock, tried.add(key));
  try {
    const worker = createEditorBuildWorker(release);
    // A worker that fails to load reports it once, possibly long before a build listens. Such a worker is given up
    // without a word, so that the build starts a fresh one instead of waiting for an answer that never comes.
    const lost = () => { if (state.editorBuildAhead?.worker === worker) dropEditorBuildAhead(); };
    worker.addEventListener("error", lost);
    worker.addEventListener("messageerror", lost);
    worker.postMessage({ type: "LOAD_PATCH_AHEAD", releaseKey: key, patchUrl: release.patch.url, descriptor: release.descriptor });
    state.editorBuildAhead = { key, worker };
  } catch {
    // The build starts its own worker and says what it meets.
  }
}

function getEditorBuildWorker(release) {
  if (state.editorBuildWorker) return state.editorBuildWorker;
  const ahead = state.editorBuildAhead?.key === releaseKey(release) ? state.editorBuildAhead.worker : null;
  if (ahead) state.editorBuildAhead = null;
  else dropEditorBuildAhead();
  const worker = ahead ?? createEditorBuildWorker(release);
  worker.addEventListener("message", handleEditorBuildMessage);
  worker.addEventListener("error", handleEditorBuildCrash);
  worker.addEventListener("messageerror", handleEditorBuildCrash);
  state.editorBuildWorker = worker;
  return worker;
}

function beginEditorBuild({ release, selection, plan }) {
  let worker;
  let downloadPlan;
  try {
    downloadPlan = createDownloadOutputPlan(release.target.filename, release.target.cueFilename);
    worker = getEditorBuildWorker(release);
  } catch (error) {
    console.error("The editor build could not start", error);
    reportEditorBuildFailure(release, "한글패치 적용을 시작하지 못했습니다", "브라우저가 파일 작업을 시작하지 못했습니다. 잠시 뒤 다시 시도해 주세요.");
    return;
  }
  const jobId = createJobId();
  const donor = release.nightly && !release.solo ? activeNightlyDonor() : null;
  state.editorBuild = { jobId, step: "prepare", release, selection, plan, output: downloadPlan, donor };
  keepNightlyBuildAlive(state.editorBuild);
  showEditorProgress(EDITOR_STAGES.prepare);
  updateControls();
  try {
    worker.postMessage({
      type: "PREPARE_SOURCE",
      jobId,
      sourceFile: selection.blob,
      sourceProven: provenFiles.provenAs(selection.blob),
      ...(donor ? {donorFile:donor, donorProven: provenFiles.provenAs(donor)} : {}),
      releaseKey: releaseKey(release),
      patchUrl: release.patch.url,
      descriptor: release.descriptor,
    });
  } catch (error) {
    console.error("The editor build message failed", error);
    reportEditorBuildFailure(release, "한글패치 적용을 시작하지 못했습니다", "브라우저가 파일 작업을 시작하지 못했습니다. 잠시 뒤 다시 시도해 주세요.");
  }
}

function cancelEditorBuild() {
  const build = state.editorBuild;
  if (!build || !state.editorBuildWorker) return;
  if(build.release.nightly){stopNightlyBuild("파일 처리를 중단했습니다","선택한 파일과 기존 편집은 그대로 유지됩니다.");return;}
  elements.cancelButton.disabled = true;
  elements.cancelButton.textContent = "중단 중…";
  // A "complete" already on its way must not start the next step.
  build.cancelRequested = true;
  state.editorBuildWorker.postMessage({ type: "CANCEL", jobId: build.jobId });
}

function handleEditorBuildMessage(event) {
  const message = event.data;
  const build = state.editorBuild;
  if (!message || !build || message.jobId !== build.jobId) return;
  if (build.cancelRequested && (message.type === "complete" || message.type === "cancelled")) {
    if (message.type === "complete") terminateEditorBuildWorker();
    cancelEditorSource();
    return;
  }
  keepNightlyBuildAlive(build);
  if (message.type === "phase") {
    const patchSize = build.release.patch?.size;
    const stages = {
      "patch-download": {
        title: "한글 패치 받는 중",
        detail: Number.isSafeInteger(patchSize) && patchSize > 0
          ? `${editorGameLabel(build.release.gameId)} ${releaseTag(build.release.id)} · ${formatBytes(patchSize)}`
          : "이 사이트에 공개된 패치 데이터를 받고 있습니다.",
      },
      "patch-parse": {
        title: "한글 패치 검사 중",
        detail: "패치 파일의 해시와 변경 항목을 확인합니다.",
      },
      "source-verify": { title: "완결편 원본 검사 중", detail: "선택한 완결편 파일의 모든 바이트가 공개 원본과 일치하는지 확인합니다." },
      "donor-verify": { title: "F 연동 파일 검사 중", detail: nightlyVideoOnlyDonor ? "F 원본 또는 기존 연동 BIN의 영상 데이터를 확인합니다." : "F 본편 Track 1의 모든 바이트가 정품과 일치하는지 확인합니다." },
      "source-apply": build.release.solo
        ? { title: "완결편 한글 패치 적용 중", detail: "원본 검사를 마쳤습니다. 패치를 적용한 BIN을 만들면서 결과 해시도 확인합니다." }
        : EDITOR_STAGES.build,
      "output-verify": EDITOR_STAGES.verify,
    };
    if (Object.hasOwn(stages, message.phase)) showEditorProgress(stages[message.phase]);
    return;
  }
  if (message.type === "progress") {
    setProgressValue(message.processed, message.total);
    return;
  }
  if (message.type === "cancelled") {
    cancelEditorSource();
    return;
  }
  if (message.type === "error") {
    failEditorBuild(message.error?.code, build.release);
    return;
  }
  if (message.type !== "complete") return;
  if (build.step === "prepare") {
    build.step = "build";
    build.token = message.preparationToken;
    showEditorProgress({ ...EDITOR_STAGES.build, percent: 0 });
    try {
      state.editorBuildWorker.postMessage({
        type: "BUILD_PATCH_DOWNLOAD",
        jobId: build.jobId,
        preparationToken: message.preparationToken,
        releaseKey: releaseKey(build.release),
        imageName: build.output.imageName,
        cueName: build.output.cueName,
      });
    } catch (error) {
      console.error("The editor build message failed", error);
      failEditorBuild("WORKER_MESSAGE_FAILED", build.release);
    }
    return;
  }
  const { release } = build;
  const result = message.result;
  if (!(result?.outputBlob instanceof Blob)
    || result.targetSha256 !== release.target.sha256
    || result.outputBlob.size !== release.target.size) {
    failEditorBuild("DOWNLOAD_RESULT_INVALID", release);
    return;
  }
  if (release.solo) freshlyVerifiedSoloImages.add(result.outputBlob);
  // The worker read the originals whole for this. Whatever needs them again need not prove them again.
  const proven = message.proven ?? {};
  if (proven.source && proven.source === release.descriptor?.sourceSha256 && build.selection?.blob) provenFiles.noteProven(build.selection.blob, proven.source);
  if (proven.donor && proven.donor === release.descriptor?.donorSha256 && build.donor) provenFiles.noteProven(build.donor, proven.donor);
  if (state.workflowDestination === "save" && (release.nightly || !selectedReleaseEditable())) {
    try {
      const cue = new Blob([buildPatchedImageCue(release.target.filename, release.target.sha256)], {type:"application/x-cue;charset=utf-8"});
      installWorkflowOutput({
        bin: result.outputBlob, cue, imageName: release.target.filename,
        cueName: release.target.cueFilename, sha256: result.targetSha256,
      }, { zip: release.nightly === true });
    } catch {
      failEditorBuild("DOWNLOAD_LINK_FAILED", release);
      return;
    }
    terminateEditorBuildWorker();
    endEditorJob();
    const description = editorDiscDescription();
    if (description) {
      const selection = build.selection ?? state.workflowStockSelection;
      const name = selection
        ? (selection.format === "cue-bin" ? `${selection.displayName} + BIN 3개` : selection.displayName)
        : state.editorSource.name;
      const typeLabel = selection
        ? (selection.format === "cue-bin" ? "CUE+BIN" : "RAW")
        : state.editorSource.typeLabel;
      markEditorSourceReady(description, { name, typeLabel });
    } else {
      state.editorSource = idleEditorSource();
    }
    elements.editorDownloadSummary.textContent = `${formatBytes(result.outputBlob.size)} · 전체 검증 완료`;
    elements.editorDownloadSummary.title = `${releaseTag(release.id)} · 패치 결과 전체 SHA-256 일치 · ${result.targetSha256}`;
    if(release.nightly&&!release.solo)startAutoCarryover(result.outputBlob);
    state.workflowDirectOutput = true;
    state.workflowStage = "save";
    state.workflowSetupReturnTarget = "skip-editor";
    state.workflowDestination = null;
    state.editorSetupOpen = true;
    if (state.workflowOutput.zip) void prepareNightlyZip(state.workflowOutput);
    updateControls();
    return;
  }
  const { plan } = build;
  terminateEditorBuildWorker();
  state.editorBuild = null;
  state.editorRelease = release;
  beginEditorInspection(result.outputBlob, {
    verifiedTargetSha256: result.targetSha256,
    origin: "stock",
    release,
    plan,
  });
}

// 패치 엔진이 "받은 원본이 공개 명세의 원본이 아니다"라고 알리는 코드들. 정품 원본으로 확인되지 않았다는 같은 말이다.
const SOURCE_MISMATCH_CODES = new Set([
  "SOURCE_SIZE_MISMATCH", "SOURCE_HASH_MISMATCH", "NON_DIFFERING_BYTE", "PREIMAGE_MISMATCH", "COPY_SOURCE_MISMATCH",
]);

// Linked Nightly: the patch engine tells the stock Final (SOURCE_*) and the F
// file (DONOR_*) apart. Only an F-file failure clears the chosen F file; a
// Final failure keeps it. Patch-data failures (NON_DIFFERING_BYTE, PREIMAGE,
// COPY_SOURCE) are not a disc problem and get the patch-data wording.
const NIGHTLY_SOURCE_CODES = new Set(["SOURCE_SIZE_MISMATCH", "SOURCE_HASH_MISMATCH"]);
const NIGHTLY_DONOR_CODES = new Set(["DONOR_SIZE_MISMATCH", "DONOR_HASH_MISMATCH"]);

function failEditorBuild(code, release) {
  const linkedNightly = release?.nightly && !release.solo;
  if(linkedNightly && (NIGHTLY_SOURCE_CODES.has(code)||NIGHTLY_DONOR_CODES.has(code))){
    const donorFailed = NIGHTLY_DONOR_CODES.has(code);
    const donor = activeNightlyDonor();
    const donorSize = donor?.size ?? 0;
    if(donorFailed){nightlyDonor=null;nightlyDonorLabel="";byId("nightlyFTrack").value="";}
    if(state.workflowStage==="save" && !state.workflowDirectOutput) {
      state.workflowStage="setup";
      state.editorSetupOpen=true;
    }
    if(nightlyVideoOnlyDonor){
      failEditorSource("Nightly 원본을 확인해 주세요","완결편 정품 원본과, 영상이 확인되는 기존 F 연동 BIN 또는 F 원본 Track 1을 선택하세요.");return;
    }
    if(!donorFailed){
      failEditorSource("완결편 원본을 확인해 주세요","선택한 완결편 파일이 수정하지 않은 정품 원본과 다릅니다. 완결편 정품 원본 폴더를 다시 골라 주세요. 고른 F 파일은 그대로 둡니다.");return;
    }
    failEditorSource("F 파일을 확인해 주세요",code!=="DONOR_SIZE_MISMATCH"?NIGHTLY_DONOR_HASH_MESSAGE
      :donor?nightlyDonorRejectMessage(donorSize):`F 파일이 선택되지 않았습니다. ${nightlyDonorHint}을 골라 주세요.`);return;
  }
  if (linkedNightly && SOURCE_MISMATCH_CODES.has(code)) {
    // Both images pass their full checks before any record is applied, so a
    // part mismatch afterwards is a patch-data problem, not the user's disc.
    // A legacy video-only linked BIN is not fully checked: keep the disc wording.
    const donorFullyChecked = !nightlyVideoOnlyDonor || activeNightlyDonor()?.size === release?.descriptor?.donorSize;
    if (donorFullyChecked && (code === "PREIMAGE_MISMATCH" || code === "COPY_SOURCE_MISMATCH")) {
      reportEditorBuildFailure(release, "패치 데이터 검증에 실패했습니다",
        "완결편 원본과 F 파일은 정품 확인을 통과했습니다. 공개된 패치 데이터가 정품 원본과 맞지 않아 작업을 차단했습니다. 고른 파일 문제가 아니므로 그대로 두셔도 됩니다. 사이트 쪽 문제이니 잠시 뒤 다시 시도해 주세요.");
      return;
    }
    const friendly = friendlyWorkerError(code, release?.gameId);
    reportEditorBuildFailure(release, friendly.title, friendly.message);
    return;
  }
  if (SOURCE_MISMATCH_CODES.has(code)) {
    // 합본 BIN 하나가 정품 원본이 아니면 한글패치를 적용한 파일일 수 있다: 같은 파일을 패치본으로 읽어 본다.
    if (continueEditorPlan(state.editorBuild?.plan, "")) return;
    failEditorSource("정품 원본이 아닙니다", "선택한 파일이 수정하지 않은 정품 원본과 다릅니다. 정품 원본 디스크 이미지가 든 폴더를 다시 골라 주세요.");
    return;
  }
  const friendly = friendlyWorkerError(code, release?.gameId);
  reportEditorBuildFailure(release, friendly.title, friendly.message);
}

function reportEditorBuildFailure(release, title, message) {
  if (!release?.nightly || state.workflowStage !== "save" || state.workflowDestination !== "save") {
    failEditorSource(title, message);
    return;
  }
  // The output is not ready, but the chosen game and donor are still valid
  // inputs. Keep them and show the error beside the same save button.
  state.workflowDestination = null;
  endEditorJob();
  showEditorError(title, message);
  updateControls();
}

function handleEditorBuildCrash(event) {
  console.error("The editor build worker stopped unexpectedly", event);
  if (!state.editorBuild) return;
  failEditorBuild("WORKER_STOPPED", state.editorBuild.release);
}

function sourceDirectoryPickerOptions(navigatorLike = globalThis.navigator, mode = state.mode) {
  // 에디터는 폴더를 읽기만 하므로 쓰기 권한을 묻지 않는다. 한글 패치는 결과를 원본 폴더에 저장하므로 쓰기 권한을 함께 묻는다.
  return Object.freeze({
    id: "srwf-stock-directory",
    mode: mode === "editor" || prefersDownloadOutput(navigatorLike) ? "read" : "readwrite",
  });
}

function prefersDownloadOutput(navigatorLike = globalThis.navigator) {
  if (navigatorLike?.userAgentData?.mobile === true) {
    return true;
  }
  const userAgent = typeof navigatorLike?.userAgent === "string"
    ? navigatorLike.userAgent
    : "";
  return /Android|SamsungBrowser|Mobile/i.test(userAgent);
}

async function applyPatch() {
  // 폴더 저장을 마친 뒤의 주 버튼은 완료 표시일 뿐이다. 같은 폴더에 다시 쓰지 않는다.
  if (state.directoryOutputSaved || !canApplyPatch()) {
    return;
  }
  const mobileDownload = prefersDownloadOutput();
  if (state.downloadFallbackReady || mobileDownload) {
    startPatchDownloadFallback({ reason: mobileDownload ? "mobile" : "retry" });
    return;
  }
  clearMessages();
  // 폴더를 다시 확인한다. 기존 결과가 그대로면 아래에서 다시 표시된다.
  state.outputNameConflict = false;
  state.existingFolderOutput = null;
  state.folderDownloadFailed = false;
  state.desktopDownloadFallback = false;
  setWorkflowPhase("patch");
  elements.applyState.textContent = "새 BIN 준비";
  elements.applyState.className = "zone-state is-working";
  // 권한 확인과 폴더 목록을 기다리는 동안 앞선 충돌의 "다운로드로 받기"가 눌리지 않는
  // 버튼으로 남지 않도록 바로 거둔다. 그동안 패치·원본 버튼도 잠가 두 번째 실행이
  // 방금 만든 출력 파일과 부딪히지 않게 한다(state.busy는 워커 작업부터 켜진다).
  state.applyStarting = true;
  updateControls();

  const outputDirectoryHandle = state.outputDirectoryHandle;
  let outputHandle;
  try {
    if (!outputDirectoryHandle) {
      throw new PatcherError("OUTPUT_DIRECTORY_MISSING", "The selected source directory is unavailable");
    }
    await ensureDirectoryWritePermission(outputDirectoryHandle);
    const ownedRetryHandle = !state.patchCompleted && state.outputMode === "directory"
      ? state.outputHandle
      : null;
    outputHandle = await getOrCreateOwnedOutputHandle(
      outputDirectoryHandle,
      state.release.target.filename,
      state.release.target.cueFilename ? [state.release.target.cueFilename] : [],
      ownedRetryHandle,
    );
    state.applyStarting = false;
  } catch (error) {
    state.applyStarting = false;
    if (canOfferDownloadFallback(error)) {
      startPatchDownloadFallback({ reason: "provider" });
      return;
    }
    // 기존 파일은 덮어쓰지 않는다. 대신 폴더를 건드리지 않는 다운로드를 함께 제안한다.
    state.outputNameConflict = error?.code === "OUTPUT_NAME_EXISTS";
    state.existingFolderOutput = state.outputNameConflict
      ? describeExistingOutputs(error.existingOutputs)
      : null;
    const friendly = friendlyOutputCreationError(error);
    showError(friendly.title, friendly.message);
    if (state.outputNameConflict) {
      // "패치 실행 시 폴더를 다시 묻지 않습니다" 같은 준비 안내가 충돌 옆에 남지 않게 한다.
      elements.applyHint.textContent = OUTPUT_CONFLICT_APPLY_HINT;
    }
    elements.applyState.textContent = "저장 준비 실패";
    elements.applyState.className = "zone-state is-error";
    setWorkflowPhase("patch");
    setZoneState("patch", "error");
    updateControls();
    return;
  }

  if (outputHandle !== state.outputHandle) {
    state.cueHandle = null;
  }
  state.outputHandle = outputHandle;
  state.outputMode = "directory";
  state.downloadPlan = null;
  state.patchCompleted = false;
  announce(`${outputHandle.name} 저장을 확인했습니다. 원본 검증과 패치를 시작합니다.`);
  elements.applyHint.textContent = "원본을 검증하며 새 BIN을 만들고 있습니다. 이 탭을 닫거나 다른 앱으로 전환하지 마세요.";
  beginWorkerOperation("APPLY_PATCH", {
    preparationToken: state.preparationToken,
    releaseKey: releaseKey(state.release),
    outputHandle: state.outputHandle,
  });
}

function startPatchDownloadFallback({ reason = "retry" } = {}) {
  if (!canApplyPatch()) {
    return;
  }
  const plan = createDownloadOutputPlan(
    state.release.target.filename,
    state.release.target.cueFilename,
  );
  clearMessages();
  clearDownloadArtifacts();
  state.downloadFallbackReady = true;
  state.outputHandle = null;
  state.cueHandle = null;
  state.outputMode = "download";
  state.downloadPlan = plan;
  state.patchCompleted = false;
  state.outputNameConflict = false;
  state.folderDownloadFailed = false;
  if (reason === "provider") {
    state.desktopDownloadFallback = true;
  }
  elements.applyState.textContent = "다운로드 패치 준비";
  elements.applyState.className = "zone-state is-working";
  elements.applyHint.textContent = reason === "provider"
    ? "폴더의 새 파일 생성이 차단되어 브라우저 다운로드 방식으로 자동 전환했습니다. 원본을 검증하며 BIN을 만들고 있습니다."
    : reason === "mobile"
      ? "모바일 저장 호환성을 위해 브라우저 다운로드 방식으로 원본을 검증하며 BIN/CUE를 만들고 있습니다. 이 탭을 닫거나 다른 앱으로 전환하지 마세요."
      : reason === "folder-kept"
        ? `${folderKeptLead()}, 원본을 다시 검증하며 브라우저 다운로드용 BIN/CUE를 만들고 있습니다. 이 탭을 닫거나 다른 앱으로 전환하지 마세요.`
        : "원본 선택을 유지한 채 브라우저 다운로드용 BIN/CUE를 다시 만들고 있습니다. 이 탭을 닫거나 다른 앱으로 전환하지 마세요.";
  announce(reason === "provider"
    ? "폴더 저장이 차단되어 다운로드 방식으로 자동 전환했습니다. 원본 검증과 패치를 계속합니다."
    : reason === "mobile"
      ? "모바일 저장 호환성을 위해 브라우저 다운로드 방식으로 원본 검증과 패치를 시작합니다."
      : reason === "folder-kept"
        ? `${folderKeptLead()} 브라우저 다운로드용 BIN/CUE를 만들기 시작합니다.`
        : "브라우저 다운로드용 패치를 다시 만들기 시작합니다.");
  beginWorkerOperation("BUILD_PATCH_DOWNLOAD", {
    preparationToken: state.preparationToken,
    releaseKey: releaseKey(state.release),
    imageName: plan.imageName,
    cueName: plan.cueName,
  });
}

// 데스크톱 폴더 저장 뒤(또는 같은 이름 파일이 있어 저장하지 않았을 때) 같은 BIN/CUE를
// 브라우저 다운로드로 받는다. 모바일과 같은 BUILD_PATCH_DOWNLOAD 검증 경로만 쓰며
// 폴더 핸들은 열지도, 쓰지도 않는다.
function startFolderSafeDownload() {
  if (!canStartFolderSafeDownload()) {
    return undefined;
  }
  if (!canApplyPatch()) {
    return reprepareSourceForRedownload();
  }
  startPatchDownloadFallback({ reason: "folder-kept" });
  return undefined;
}

function canStartFolderSafeDownload() {
  if (!(state.directoryOutputSaved || state.outputNameConflict) || state.redownloadAfterPrepare) {
    return false;
  }
  return Boolean(canApplyPatch() || (sourceFolderHasOutput() && canReprepareSource()));
}

// 원본 폴더에 결과가 있는 채로 작업 공간의 원본 준비만 풀렸다(작업 중단, 원본을 읽지
// 못함 등). 고른 원본 파일 핸들은 페이지에 남아 있으므로 원본 폴더를 다시 고르지 않고
// 같은 원본을 다시 읽어 준비부터 다시 할 수 있다. 다시 고르면 폴더의 같은 이름 결과
// 때문에 "패치 실행"이 충돌로 이어진다.
function canReprepareSource() {
  return Boolean(
    canChooseSource()
    && state.fileSystemSupported
    && !state.sourcePrepared
    && state.sourceFile
    && state.sourceHandle
    && state.sourceHandles.length > 0
    && state.outputDirectoryHandle,
  );
}

async function reprepareSourceForRedownload() {
  const handles = state.sourceHandles;
  const release = state.release;
  clearMessages();
  clearDownloadArtifacts();
  state.redownloadAfterPrepare = true;
  state.folderDownloadFailed = false;
  elements.sourceSelection.classList.add("is-verifying");
  elements.sourceCheck.textContent = "…";
  elements.sourceMeta.textContent = sourceSelectionMeta(state, "선택 확인");
  elements.sourceState.textContent = "파일 확인 중";
  elements.sourceState.className = "zone-state is-working";
  elements.applyState.textContent = "다운로드 패치 준비";
  elements.applyState.className = "zone-state is-working";
  elements.applyHint.textContent = `${folderKeptLead()}, 원본을 다시 읽어 다운로드를 준비하고 있습니다.`;
  announce(`${folderKeptLead()} 원본을 다시 읽습니다.`);
  updateControls();
  // 페이지가 들고 있는 파일 스냅숏은 원본이 옮겨졌다 돌아왔거나 바뀐 뒤에는 다시 읽히지
  // 않는다. 같은 파일 핸들에서 새로 읽어야 다시 받기를 눌렀을 때 실제로 다시 시도한다.
  let selection;
  try {
    selection = await normalizeSelectedSource(
      [...handles],
      release.source.size,
      release.source.profileId,
    );
  } catch (error) {
    if (!state.redownloadAfterPrepare || state.sourceHandles !== handles || state.release !== release) {
      return;
    }
    state.redownloadAfterPrepare = false;
    // 파일을 읽지 못했으면 "읽지 못함", 읽었는데 크기·구성이 다르면 원본 불일치다. 워커가
    // 알린 불일치와 같은 안내를 쓴다(저장한 적이 없으면 원본이 "달라졌다"고 하지 않는다).
    const unreadable = !error?.code || SOURCE_READ_FAILURE_CODES.has(error.code);
    showFolderKeptDownloadFailure(error?.code, {
      needsPreparation: true,
      sourceIssue: unreadable ? "unreadable" : "changed",
    });
    return;
  }
  // 다시 읽는 사이에 원본을 새로 고르거나 버전·폰트를 바꿨다면 그 선택을 따른다.
  if (!state.redownloadAfterPrepare || state.sourceHandles !== handles || state.release !== release) {
    return;
  }
  state.sourceFile = selection.blob;
  beginWorkerOperation("PREPARE_SOURCE", {
    sourceFile: selection.blob,
    releaseKey: releaseKey(release),
    patchUrl: release.patch.url,
    descriptor: release.descriptor,
  });
}

// 이 페이지가 원본 폴더에 실제로 저장한 결과만 부른다. CUE 자동 저장이 실패했다면
// 폴더에는 BIN뿐이다. 저장하지 않았다면(같은 이름 충돌) 폴더에 있던 기존 파일이다.
function savedFolderOutputTopic() {
  return state.directoryCueSaved ? "원본 폴더에 저장한 BIN/CUE는" : "원본 폴더에 저장한 BIN은";
}

// 원본 폴더에 남겨 두어야 할 결과. 저장한 것이 없으면 같은 이름 충돌 때 폴더에 실제로
// 있던 내용이 있는 파일만 부르고, 그런 파일이 없으면 null이다(빈 파일은 부르지 않는다).
function folderKeptOutputTopic() {
  if (state.directoryOutputSaved) {
    return savedFolderOutputTopic();
  }
  const kept = keptExistingOutputNames(state.existingFolderOutput);
  return kept ? `원본 폴더의 기존 ${kept}${topicParticle(kept)}` : null;
}

function folderKeptLead() {
  const topic = folderKeptOutputTopic();
  return topic ? `${topic} 그대로 두고` : "원본 폴더는 그대로 두고";
}

// 다운로드로 받을 결과. 폴더에 온전한 BIN/CUE가 있을 때만 "같은 BIN/CUE"라고 부른다.
function folderDownloadObject() {
  if (state.directoryOutputSaved) {
    return state.directoryCueSaved ? "같은 BIN/CUE를" : "같은 BIN과 CUE를";
  }
  return existingOutputIsCompletePair(state.existingFolderOutput) ? "같은 BIN/CUE를" : "BIN과 CUE를";
}

// 원본 폴더에 같은 이름의 결과가 있다(이 페이지가 저장했거나 이전부터 있었다). 이때
// 다운로드 안내의 "같은 폴더"나 "이전 파일 삭제"는 원본 폴더의 그 파일을 가리킬 수 있다.
function sourceFolderHasOutput() {
  return Boolean(state.directoryOutputSaved || state.existingFolderOutput);
}

// 받은 두 파일을 원본 폴더 밖 한곳에 두게 한다. 원본 폴더에 같은 이름의 결과가 있거나,
// 데스크톱 폴더 저장이 막혀 다운로드로 바꿔 폴더에 무엇이 있는지 장담할 수 없을 때다.
// 이때 "같은 폴더"나 "이전 다운로드 삭제"는 원본 폴더의 검증된 결과를 가리킬 수 있다.
function keepDownloadsOutsideSourceFolder() {
  return sourceFolderHasOutput() || state.desktopDownloadFallback;
}

// 같은 이름 충돌 때 폴더 목록에서 확인한 기존 결과. "present"는 내용이 있는 파일,
// "empty"는 CUE 쓰기 실패처럼 만들다 만 0바이트 파일, "unknown"은 있지만 크기를 읽지
// 못한 파일이다. 목록이 없으면 무엇이 있는지 모르므로 둘 다 "unknown"이다.
function describeExistingOutputs(existingOutputs) {
  if (!Array.isArray(existingOutputs)) {
    return Object.freeze({ bin: "unknown", cue: "unknown" });
  }
  const kindFor = (extension) => {
    const entry = existingOutputs.find((item) => (
      typeof item?.name === "string" && item.name.toLocaleLowerCase("en-US").endsWith(extension)
    ));
    if (!entry) return "absent";
    if (entry.size === 0) return "empty";
    return Number.isSafeInteger(entry.size) && entry.size > 0 ? "present" : "unknown";
  };
  return Object.freeze({ bin: kindFor(".bin"), cue: kindFor(".cue") });
}

// 그대로 써도 된다고 말할 수 있는 것은 내용을 확인한 BIN과 CUE가 함께 있을 때뿐이다.
function existingOutputIsCompletePair(existing) {
  return existing?.bin === "present" && existing?.cue === "present";
}

// 지우지 말고 그대로 두라고 할 파일. 크기를 읽지 못한 파일도 앞서 검증한 결과일 수 있어
// 함께 지킨다. 빈 파일은 부르지 않는다.
function keptExistingOutputNames(existing) {
  if (!existing) return null;
  const kept = (kind) => kind === "present" || kind === "unknown";
  if (kept(existing.bin) && kept(existing.cue)) return "BIN/CUE";
  if (kept(existing.bin)) return "BIN";
  if (kept(existing.cue)) return "CUE";
  return null;
}

// "BIN은", "CUE는", "BIN과 빈 CUE는"처럼 끝 글자의 받침에 맞춘다.
function topicParticle(names) {
  return names.endsWith("BIN") ? "은" : "는";
}

// 원본 파일을 더 읽을 수 없는 경우. 옮겨졌거나 바뀐 파일의 스냅숏은 브라우저가
// NotReadableError/NotFoundError로 거부한다.
const SOURCE_READ_FAILURE_CODES = new Set([
  "BAD_BLOB_STREAM",
  "SOURCE_FILE_INVALID",
  "SOURCE_FILE_READ_FAILED",
  "SOURCE_HANDLE_INVALID",
]);

function isSourceReadFailure(error, operation) {
  if (SOURCE_READ_FAILURE_CODES.has(error?.code)) {
    return true;
  }
  return (operation === "BUILD_PATCH_DOWNLOAD" || operation === "PREPARE_SOURCE")
    && (error?.name === "NotReadableError" || error?.name === "NotFoundError");
}

// 원본 폴더에 결과를 둔 채 받던 다운로드만 실패했을 때의 안내. 폴더 상태와 원인은 여기서
// 말하고, 무엇을 누를지는 버튼 옆 안내가 말한다. 원본 불일치("changed")는 저장할 때 목표
// SHA-256까지 확인한 원본이면 "달라졌다"고, 같은 이름 충돌이라 끝까지 검증한 적이 없는
// 원본이면 공개 명세와 다르다고만 말한다.
function folderKeptDownloadFailureCopy(code, { sourceIssue = null } = {}) {
  const saved = state.directoryOutputSaved;
  const cause = sourceIssue === "unreadable"
    ? "원본 파일을 읽지 못해 "
    : sourceIssue === "changed"
      ? (saved ? "원본이 달라져 " : "고른 원본이 공개 명세와 달라 ")
      : "";
  const failure = `${cause}다운로드용 파일${saved ? "만" : "을"} 만들지 못했습니다.`;
  const keptTopic = folderKeptOutputTopic();
  const folder = saved
    ? ` ${keptTopic} 이미 검증을 마쳤고 그대로입니다.`
    : keptTopic ? ` ${keptTopic} 그대로입니다.` : "";
  const tip = sourceIssue === "unreadable"
    ? " 원본을 원래 자리에 되돌린 뒤 다시 받아 주세요."
    : sourceIssue === "changed"
      ? (saved ? " 정품 원본을 원래 자리에 되돌린 뒤 다시 받아 주세요." : " 정품 원본인지 확인해 주세요.")
      : code === "DOWNLOAD_LINK_FAILED"
        ? " 브라우저 메모리를 확보한 뒤 다시 받아 주세요."
        : code === "PATCH_FETCH_FAILED"
          ? " 네트워크 연결을 확인한 뒤 다시 받아 주세요."
          : "";
  return Object.freeze({
    title: saved ? "다운로드로 다시 받지 못했습니다" : "다운로드로 받지 못했습니다",
    message: `${failure}${folder}${tip}`,
  });
}

function createDownloadOutputPlan(desiredImageName, desiredCueName) {
  requireSafeFilename(desiredImageName, "download target filename");
  if (!BIN_FILENAME_PATTERN.test(desiredImageName)) {
    throw new PatcherError("OUTPUT_NAME_INVALID", "Download target must be a canonical BIN filename");
  }
  requireSafeFilename(desiredCueName, "download CUE filename");
  if (!CUE_FILENAME_PATTERN.test(desiredCueName)) {
    throw new PatcherError("OUTPUT_NAME_INVALID", "Download target must include a canonical CUE filename");
  }
  const plan = Object.freeze({
    imageName: desiredImageName,
    cueName: desiredCueName,
  });
  if (plan.imageName.slice(0, -4) !== plan.cueName.slice(0, -4)) {
    throw new PatcherError("OUTPUT_NAME_INVALID", "Download BIN and CUE basenames must match");
  }
  return plan;
}

function installDownloadArtifacts(result, expectedPlan, expectedSize, targetSha256) {
  if (
    !result
    || !(result.outputBlob instanceof Blob)
    || result.targetSha256 !== targetSha256
    || !Number.isSafeInteger(expectedSize)
    || result.outputBlob.size !== expectedSize
    || !expectedPlan
    || result.imageName !== expectedPlan.imageName
    || result.cueName !== expectedPlan.cueName
    || !BIN_FILENAME_PATTERN.test(result.imageName ?? "")
    || !CUE_FILENAME_PATTERN.test(result.cueName ?? "")
    || result.imageName.slice(0, -4) !== result.cueName.slice(0, -4)
  ) {
    throw new PatcherError(
      "DOWNLOAD_RESULT_INVALID",
      "The verified download result does not match the requested target",
    );
  }
  if (
    typeof globalThis.URL?.createObjectURL !== "function"
    || typeof globalThis.URL?.revokeObjectURL !== "function"
  ) {
    throw new PatcherError("DOWNLOAD_LINK_FAILED", "Blob download URLs are unavailable");
  }

  clearDownloadArtifacts();
  let binUrl = null;
  let cueUrl = null;
  try {
    binUrl = globalThis.URL.createObjectURL(result.outputBlob);
    const cueBlob = new Blob(
      [buildPatchedImageCue(result.imageName, targetSha256)],
      { type: "application/x-cue;charset=utf-8" },
    );
    cueUrl = globalThis.URL.createObjectURL(cueBlob);
  } catch (error) {
    if (binUrl) globalThis.URL.revokeObjectURL(binUrl);
    if (cueUrl) globalThis.URL.revokeObjectURL(cueUrl);
    throw new PatcherError("DOWNLOAD_LINK_FAILED", error?.message ?? "Blob download URLs could not be created");
  }

  state.downloadArtifacts = Object.freeze({
    binUrl,
    cueUrl,
    imageName: result.imageName,
    cueName: result.cueName,
    outputBlob: result.outputBlob,
    verifiedTargetSha256: result.targetSha256,
  });
  elements.downloadBinLink.setAttribute("href", binUrl);
  elements.downloadBinLink.setAttribute("download", result.imageName);
  elements.downloadCueLink.setAttribute("href", cueUrl);
  elements.downloadCueLink.setAttribute("download", result.cueName);
  // 원본 폴더에 같은 이름의 결과가 있으면(방금 저장했거나 이전부터 있던 것) "같은 폴더"나
  // "이전 파일 삭제"가 그 파일을 가리킬 수 있다. 폴더 저장이 막혀 다운로드로 바꾼 데스크톱도
  // 폴더에 무엇이 있는지 장담할 수 없다. 받은 두 파일은 원본 폴더 밖 한곳에 두고 원본
  // 폴더의 파일은 지우지 않게 한다.
  const keptTopic = folderKeptOutputTopic();
  elements.downloadHelp.textContent = keepDownloadsOutsideSourceFolder()
    ? `두 파일은 다운로드 폴더처럼 원본 폴더가 아닌 한곳에 함께 두세요. 다운로드 폴더에 같은 이름의 이전 다운로드가 있으면 먼저 지워 이름 뒤에 (1)이 붙지 않게 해 주세요.${keptTopic ? ` ${keptTopic} 지우지 마세요.` : ""}`
    : "두 파일을 각각 내려받아 같은 폴더에 두세요. 같은 이름의 이전 다운로드가 있으면 먼저 삭제해 이름 뒤에 (1)이 붙지 않게 해 주세요.";
  elements.downloadActions.hidden = false;
}

function clearDownloadArtifacts() {
  const artifacts = state.downloadArtifacts;
  state.downloadArtifacts = null;
  if (artifacts && typeof globalThis.URL?.revokeObjectURL === "function") {
    for (const url of [artifacts.binUrl, artifacts.cueUrl]) {
      if (typeof url === "string") {
        try {
          globalThis.URL.revokeObjectURL(url);
        } catch {
          // Object URL cleanup is best-effort during reset or navigation.
        }
      }
    }
  }
  elements.downloadBinLink.removeAttribute("href");
  elements.downloadBinLink.removeAttribute("download");
  elements.downloadCueLink.removeAttribute("href");
  elements.downloadCueLink.removeAttribute("download");
  elements.downloadActions.hidden = true;
}

function clearEditorDownloads() {
  stopOutputHash();
  if (state.workflowZipController) {
    state.workflowZipController.abort();
    state.workflowZipController = null;
    hideWorkflowZipProgress();
  }
  autoCarryover.clear();
  for (const url of state.editorDownloadUrls) {
    try {
      globalThis.URL.revokeObjectURL(url);
    } catch {
      // Temporary editor downloads are cleaned up best-effort during reset.
    }
  }
  state.editorDownloadUrls = [];
  state.workflowOutput = null;
  elements.workflowFolderSave.hidden = true;
  elements.workflowFolderStatus.hidden = true;
  elements.workflowFolderStatus.textContent = "";
  elements.editorDownloadBinLink.removeAttribute("href");
  elements.editorDownloadBinLink.removeAttribute("download");
  elements.editorDownloadBinLink.removeAttribute("title");
  elements.editorDownloadCueLink.removeAttribute("href");
  elements.editorDownloadCueLink.removeAttribute("download");
  elements.editorDownloadCueLink.removeAttribute("title");
  elements.editorDownloadZipLink.removeAttribute("href");
  elements.editorDownloadZipLink.removeAttribute("download");
  elements.editorDownloadZipLink.hidden = true;
  elements.editorDownloadActions.hidden = true;
  elements.editorDownloadSummary.textContent = "";
  elements.editorDownloadSummary.title = "";
  elements.workflowCopyHash.textContent = "검증값 복사";
}

function clearWorkflowDirectOutput() {
  if (!state.workflowDirectOutput) return;
  clearEditorDownloads();
  state.workflowDirectOutput = false;
  state.workflowSetupReturnTarget = null;
  editorNavigationSession = null;
  if (state.workflowStage === "save") {
    state.workflowStage = "setup";
    state.editorSetupOpen = true;
  }
}

// 에디터 쪽 상태를 처음으로 되돌린다: 열린 세션, 폴더 카드, 진행 중인 확인 작업. 게임·버전·폰트를 바꾸거나 페이지가 막혔을 때만 쓴다
// (모드 전환은 지우지 않는다).
function clearEditorState() {
  editorNavigationSession = null;
  resetOptionalF();
  clearEditorOwnedDraftMarkers();
  weaponNameControl.reset();unitWeaponEditor.reset();
  previewResources.clear();
  aliceCrewEditor.reset();
  state.editorGlyphSource=null;state.editorGlyphBaseHash=null;state.editorGlyphSeed=[];state.editorGlyphEntries=[];state.editorGlyphMap=new Map();state.editorGlyphRows=[];state.editorGlyphExplicit='';state.editorGlyphReserved=new Set();state.editorSaveNameTexts=new Map();state.editorGlyphNotice='';
  animationPreview.close();
  unitAnimationPreview.close();
  editorSearchTools.reset();
  state.workflowStage = "setup";
  state.workflowStockSelection = null;
  state.workflowDirectOutput = false;
  state.workflowDestination = null;
  state.workflowSetupReturnTarget = null;
  state.workflowBaseKind = "korean";
  if (state.editorActive) endEditorJob();
  state.workflowSourceHandles = [];
  state.workflowCompanionHandles = [];
  state.editorSourceFallback = null;
  state.editorSource = idleEditorSource();
  state.editorOrigin = null;
  state.editorProvenance = null;
  state.editorNightlyFull = false;state.editorNightlySrw4 = false;state.editorLinkedDisc = false;
  state.editorBaseReleaseId = null;
  state.editorRelease = null;
  state.editorChangeCount = 0;
  nightlySaveCount = null;
  editorScrollSaved.clear();
  state.editorDisc = null;
  state.editorCueTracks = null;
  state.editorSetupOpen = false;
  saveNameAuthority?.clear();
  savePilotAuthority?.clear();
  if (state.editorWorker) {
    try {
      state.editorWorker.postMessage({ type: "RESET" });
      state.editorWorker.terminate();
    } catch {
      // A worker that has already stopped needs no further cleanup.
    }
  }
  state.editorWorker = null;
  state.editorBusy = false;
  state.editorJobId = null;
  state.editorOperation = null;
  state.editorExportCancelling = false;
  state.editorSequence += 1;
  state.editorSessionToken = null;
  state.editorSaveNameSupport = null;
  saveNameAuthority?.clear();
  state.editorPreviewRequests = { unit: null, pilot: null };
  state.editorGameId = null;
  state.editorTargetHash = null;
  state.webPortInput = null;
  state.editorUnits = [];
  state.editorPilots = [];
  state.editorWeapons = [];
  state.editorRewards = [];
  state.editorUpgradeCosts = [];
  state.editorTerrains = [];
  state.editorCriticalRows = [];
  state.editorBeamRows = [];state.editorBeamSupported=false;state.editorBeamExplicit=false;state.editorBeamSeenFresh=[];
  syncExSBeamPoseControls();
  syncCriticalFixControls();
  state.editorScenario = createScenarioModel();
  state.editorPartNames = [];
  state.editorSaveTitles = [];
  state.editorPilotAliases = [];
  state.showUnused = { unit: false, pilot: false, weapon: false };
  state.editorUnitAbilityNames = [];
  state.editorPilotAbilityNames = [];
  state.editorSelected = { unit: null, pilot: null, weapon: null };
  state.editorVisible = { unit: [], pilot: [], weapon: [] };
  state.editorPage = { unit: "main", pilot: "main", weapon: "main" };
  clearEditorDownloads();
  placeEditorProgress(false);
  elements.editorProgressPanel.hidden = true;
  elements.editorProgressPanel.setAttribute("aria-busy", "false");
  elements.editorCancelButton.hidden = true;
  elements.editorCancelButton.disabled = true;
  elements.editorError.hidden = true;
  elements.editorWorkspace.hidden = true;
  elements.workflowEntryDetails.open = false;
  setEditorStatus("변경 없음");
  for (const type of EDITOR_TYPES) {
    const ui = EDITOR_UI[type];
    ui.list.replaceChildren();
    ui.search.value = "";
    ui.heading.textContent = ui.fallbackTitle;
    ui.heading.removeAttribute?.("title");
    ui.count.textContent = "";
    ui.position.textContent = "0 / 0";
    ui.panel.dataset.page = "main";
  }
  optionNodes.unit.clear();
  optionNodes.pilot.clear();
  optionNodes.weapon.clear();
  elements.unitWeaponList.replaceChildren();
  elements.weaponOwnerList.replaceChildren();
  elements.pilotMentalCommands.replaceChildren();
  renderSpiritRoom(null);
  elements.unitSpecialAbilities.replaceChildren();
  elements.pilotRuntimeSkills.replaceChildren();
  elements.pilotSkillSchedule.replaceChildren();
  if (elements.pilotSkillDialog.open) elements.pilotSkillDialog.close();
  for (const input of [
    ...elements.unitStatsForm.querySelectorAll("input"),
    ...elements.pilotStatsForm.querySelectorAll("input"),
    ...elements.weaponStatsForm.querySelectorAll("input"),
  ]) {
    input.setCustomValidity("");
    input.value = "";
  }
  updateControls();
}

function canOfferDownloadFallback(error) {
  if (
    typeof Blob !== "function"
    || typeof globalThis.URL?.createObjectURL !== "function"
    || typeof globalThis.URL?.revokeObjectURL !== "function"
  ) {
    return false;
  }
  if ([
    "OUTPUT_NAME_INVALID",
    "OUTPUT_NAME_EXISTS",
    "OUTPUT_SOURCE_CONFLICT",
    "OUTPUT_DIRECTORY_MISSING",
    "MANIFEST_INVALID",
  ].includes(error?.code)) {
    return false;
  }
  const providerCodes = new Set([
    "OUTPUT_DIRECTORY_READ_FAILED",
    "OUTPUT_HANDLE_INVALID",
    "OUTPUT_PERMISSION_DENIED",
    "OUTPUT_PROVIDER_FAILED",
    "OUTPUT_QUOTA_EXCEEDED",
  ]);
  const providerNames = new Set([
    "AbortError",
    "InvalidModificationError",
    "InvalidStateError",
    "NoModificationAllowedError",
    "NotAllowedError",
    "NotFoundError",
    "NotReadableError",
    "OperationError",
    "QuotaExceededError",
    "SecurityError",
    "UnknownError",
  ]);
  return providerCodes.has(error?.code) || providerNames.has(error?.name);
}

async function ensureDirectoryWritePermission(directoryHandle) {
  if (!directoryHandle || typeof directoryHandle.getFileHandle !== "function") {
    throw new PatcherError("OUTPUT_DIRECTORY_MISSING", "The selected source directory is unavailable");
  }

  // A read/write directory picker normally grants both permissions at once.
  // Android document providers can return a readable handle first and defer
  // the edit grant, so explicitly settle that grant while this function still
  // runs from the user's Patch button activation.  Older implementations that
  // do not expose the permission methods fall through to the real create call.
  const descriptor = { mode: "readwrite" };
  if (typeof directoryHandle.requestPermission === "function") {
    let permissionPromise;
    try {
      // Invoke before the first await so browsers that require transient user
      // activation see the original Patch-button click.
      permissionPromise = directoryHandle.requestPermission(descriptor);
    } catch (error) {
      if (error?.name === "TypeError") return;
      throw error;
    }
    let permission;
    try {
      permission = await permissionPromise;
    } catch (error) {
      if (error?.name === "TypeError") return;
      throw error;
    }
    if (permission !== "granted") {
      throw new PatcherError("OUTPUT_PERMISSION_DENIED", "Read/write permission was not granted");
    }
    return;
  }

  if (typeof directoryHandle.queryPermission === "function") {
    let permission;
    try {
      permission = await directoryHandle.queryPermission(descriptor);
    } catch (error) {
      if (error?.name === "TypeError") return;
      throw error;
    }
    if (permission !== "granted") {
      throw new PatcherError("OUTPUT_PERMISSION_DENIED", "Read/write permission was not granted");
    }
  }
}

async function requireDistinctOutputEntry(handle, sourceHandles) {
  for (const source of sourceHandles ?? []) {
    if (handle === source || (typeof handle.isSameEntry === "function" && await handle.isSameEntry(source))) {
      throw new PatcherError("OUTPUT_SOURCE_CONFLICT", "An output is the currently selected source");
    }
  }
}

async function createUnusedFileHandle(directoryHandle, desiredName, alsoRequireUnused = [], replaceExisting = false, sourceHandles = state.sourceHandles) {
  requireSafeFilename(desiredName, "output filename");
  if (!Array.isArray(alsoRequireUnused)) {
    throw new PatcherError("OUTPUT_NAME_INVALID", "Companion output filenames must be an array");
  }
  const requiredNames = [desiredName, ...alsoRequireUnused];
  for (const name of requiredNames) {
    requireSafeFilename(name, "output filename");
  }
  if (new Set(requiredNames.map((name) => name.toLocaleLowerCase("en-US"))).size !== requiredNames.length) {
    throw new PatcherError("OUTPUT_NAME_INVALID", "Output filenames must be distinct");
  }
  const existingEntries = new Map();
  if (typeof directoryHandle?.entries === "function") {
    try {
      for await (const [name, entryHandle] of directoryHandle.entries()) {
        if (typeof name === "string") {
          existingEntries.set(name.toLocaleLowerCase("en-US"), { name, handle: entryHandle });
        }
      }
    } catch (error) {
      throw new PatcherError("OUTPUT_DIRECTORY_READ_FAILED", error?.message ?? "Output directory listing failed");
    }
  }
  const conflicts = requiredNames
    .map((name) => existingEntries.get(name.toLocaleLowerCase("en-US")))
    .filter(Boolean);
  if (!replaceExisting && conflicts.length === 0) {
    for (const name of requiredNames) {
      try {
        const handle = await directoryHandle.getFileHandle(name, { create: false });
        conflicts.push({ name, handle });
      } catch (error) {
        if (error?.name === "TypeMismatchError") {
          conflicts.push({ name, handle: null });
        } else if (error?.name !== "NotFoundError") {
          throw error;
        }
      }
    }
  }
  if (replaceExisting && conflicts.length > 0) {
    for (const { handle } of conflicts) {
      if (handle.kind !== "file") throw new PatcherError("OUTPUT_NAME_EXISTS", "An output name belongs to a directory");
      await requireDistinctOutputEntry(handle, sourceHandles);
    }
  }
  if (!replaceExisting && conflicts.length > 0) {
    const error = new PatcherError("OUTPUT_NAME_EXISTS", "The fixed output filename already exists");
    // 안내가 폴더에 실제로 있는 파일만 부르도록 이름과 크기를 알린다. 크기는 기존 파일의
    // 메타데이터만 읽으며, 기존 파일은 쓰기 대상으로 열지 않는다.
    error.existingOutputs = Object.freeze(await Promise.all(conflicts.map(async ({ name, handle }) => (
      Object.freeze({ name, size: await existingEntrySize(handle) })
    ))));
    throw error;
  }
  const listedHandle = existingEntries.get(desiredName.toLocaleLowerCase("en-US"))?.handle;
  const handle = listedHandle ?? await directoryHandle.getFileHandle(desiredName, { create: true });
  if (!handle || handle.name !== desiredName || typeof handle.createWritable !== "function") {
    throw new PatcherError("OUTPUT_HANDLE_INVALID", "Created output is not the requested writable file");
  }
  // A directory iterator can miss an existing file that getFileHandle returns.
  if (!listedHandle) await requireDistinctOutputEntry(handle, sourceHandles);
  return handle;
}

// 같은 이름의 기존 결과가 CUE 쓰기 실패 등으로 남은 빈 파일인지 가리는 데만 쓴다.
// 읽지 못하면 null(내용이 있다고 본다)이다.
async function existingEntrySize(handle) {
  if (handle?.kind === "directory" || typeof handle?.getFile !== "function") {
    return null;
  }
  try {
    const file = await handle.getFile();
    return Number.isSafeInteger(file?.size) ? file.size : null;
  } catch {
    return null;
  }
}

async function getOrCreateOwnedOutputHandle(
  directoryHandle,
  desiredName,
  alsoRequireUnused = [],
  ownedHandle = null,
) {
  if (ownedHandle !== null) {
    requireSafeFilename(desiredName, "output filename");
    if (
      !ownedHandle
      || ownedHandle.name !== desiredName
      || typeof ownedHandle.createWritable !== "function"
    ) {
      throw new PatcherError("OUTPUT_HANDLE_INVALID", "The session-owned output handle is invalid");
    }
    await requireDistinctOutputEntry(ownedHandle, state.sourceHandles);
    return ownedHandle;
  }
  return createUnusedFileHandle(directoryHandle, desiredName, alsoRequireUnused, true);
}

async function saveCueFile() {
  const cueFilename = state.release?.target.cueFilename;
  const targetSha256 = state.release?.target.sha256;
  const outputHandle = state.outputHandle;
  const outputDirectoryHandle = state.outputDirectoryHandle;
  if (
    !cueFilename
    || !targetSha256
    || !state.patchCompleted
    || !outputHandle
    || !outputDirectoryHandle
    || state.outputMode !== "directory"
    || state.cueSaving
  ) {
    return;
  }

  const cueSaveSequence = ++state.cueSaveSequence;
  state.cueSaving = true;
  elements.cueButton.disabled = true;
  elements.cueButton.hidden = true;
  elements.cueAction.hidden = false;
  elements.cueStatus.textContent = "패치 BIN과 같은 폴더에 CUE를 만들고 있습니다.";
  updateControls();
  try {
    // Build the CUE text first: a release without a pinned layout must not
    // leave an empty CUE behind. Check the save is still current before the
    // file is created (files are never deleted here).
    buildPatchedImageCue(outputHandle.name, targetSha256);
    if (
      state.cueSaveSequence !== cueSaveSequence
      || !state.patchCompleted
      || state.outputHandle !== outputHandle
    ) {
      return;
    }
    const cueHandle = await getOrCreateOwnedOutputHandle(
      outputDirectoryHandle,
      cueFilename,
      [],
      state.cueHandle,
    );
    if (
      state.cueSaveSequence !== cueSaveSequence
      || !state.patchCompleted
      || state.outputHandle !== outputHandle
    ) {
      return;
    }
    state.cueHandle = cueHandle;
    const savedCueHandle = await writeCueFile(
      outputDirectoryHandle,
      cueFilename,
      outputHandle.name,
      targetSha256,
      cueHandle,
    );
    if (
      state.cueSaveSequence === cueSaveSequence
      && state.patchCompleted
      && state.outputHandle === outputHandle
    ) {
      state.directoryCueSaved = true;
      state.cueSaveFailed = false;
      // The CUE is committed. Revoke the retry privilege so the page never
      // reopens this entry.
      state.cueHandle = null;
      elements.errorPanel.hidden = true;
      elements.successPanel.hidden = false;
      elements.successTitle.textContent = "한국어 패치 BIN/CUE 저장을 완료했습니다";
      elements.cueButton.disabled = true;
      elements.cueButton.hidden = true;
      elements.cueStatus.textContent = `${savedCueHandle.name}도 자동으로 저장했습니다.`;
      announce(`${savedCueHandle.name}도 패치 BIN과 같은 폴더에 자동으로 저장했습니다.`);
    }
  } catch (error) {
    if (
      state.cueSaveSequence === cueSaveSequence
      && state.patchCompleted
      && state.outputHandle === outputHandle
    ) {
      showCueFailure();
    }
  } finally {
    if (state.cueSaveSequence === cueSaveSequence) {
      state.cueSaving = false;
      updateControls();
    }
  }
}

/* 패치 결과 CUE 는 결과 BIN 의 실제 트랙 구성을 그대로 적는다. 에뮬레이터는
   트랙을 하나로 뭉뚱그려도 대개 읽지만, CD-R 로 구울 때는 CUE 가 곧 디스크 TOC
   라서 오디오 구간은 오디오 트랙으로 적어야 한다. 트랙 경계는 빌드가 한글
   데이터를 어디까지 옮겨 넣었느냐에 따라 릴리스마다 달라지므로, 승인된 결과
   이미지의 SHA-256 에 묶어 둔다. 새 릴리스는 결과 이미지에서 확인한 구성을 여기에
   더해야 CUE 가 만들어진다(빠뜨리면 계약 테스트가 실패한다). */
// g93a/b/c 전체 이미지에서 확인한 섹터 경계. CD-R 실기 검수와는 별개다.
const F_V04_CUE_TRACKS = Object.freeze([
  "TRACK 01 MODE1/2352",
  "INDEX 01 00:00:00",
  "TRACK 02 MODE2/2352",
  "INDEX 00 22:34:18",
  "INDEX 01 22:36:18",
  "TRACK 03 MODE1/2352",
  "INDEX 01 54:15:41",
  "TRACK 04 AUDIO",
  "INDEX 01 54:26:37",
]);
const NIGHTLY_CUE_TRACKS = Object.freeze(["TRACK 01 MODE1/2352","INDEX 01 00:00:00","TRACK 02 MODE2/2352","INDEX 00 17:03:64","INDEX 01 17:06:64","TRACK 03 AUDIO","INDEX 00 56:59:20","INDEX 01 57:01:20","TRACK 04 MODE1/2352","INDEX 01 57:21:20"]);
const PATCHED_IMAGE_CUE_TRACKS = new Map([
  ["b2a67ed2a409c95de7226d33f2ab934012e93199afb7284bb710c81b6f0223b9", F_V04_CUE_TRACKS],
  ["85b9cbf349c421d621f3a6e6819d94f9ee1405137430046469562a2176e798a3", F_V04_CUE_TRACKS],
  ["75555116f784115e7104c593fd990491ae182b9493d9f159201e17b3e3d88202", F_V04_CUE_TRACKS],
  ["b882fec4d79b866bc5ff162fdf460e0eedf5b7b31033f7048f8cce9f3ffe357c", Object.freeze(["TRACK 01 MODE1/2352", "INDEX 01 00:00:00", "TRACK 02 MODE2/2352", "INDEX 00 17:03:64", "INDEX 01 17:06:64", "TRACK 03 AUDIO", "INDEX 00 48:55:28", "INDEX 01 48:57:28"])],
  ["7a80036d11f66b0afd1110b5e34b1b673228ad5ac9350d6967e2f36716ed43e2", Object.freeze(["TRACK 01 MODE1/2352", "INDEX 01 00:00:00", "TRACK 02 MODE2/2352", "INDEX 00 17:03:64", "INDEX 01 17:06:64", "TRACK 03 AUDIO", "INDEX 00 48:55:28", "INDEX 01 48:57:28"])],
  ["118450235e03d664241d926e2f02f87438670074d51827a953c0be1132d0b547", Object.freeze(["TRACK 01 MODE1/2352", "INDEX 01 00:00:00", "TRACK 02 MODE2/2352", "INDEX 00 17:03:64", "INDEX 01 17:06:64", "TRACK 03 AUDIO", "INDEX 00 48:55:28", "INDEX 01 48:57:28"])],
  ["fd8df11fc7a933cea000d40695325fb290900c72b64f8b316e18b06afee8d73e", Object.freeze(["TRACK 01 MODE1/2352", "INDEX 01 00:00:00", "TRACK 02 MODE2/2352", "INDEX 00 17:03:64", "INDEX 01 17:06:64", "TRACK 03 AUDIO", "INDEX 00 48:55:28", "INDEX 01 48:57:28"])],
  ["9d22ab0ac45e2f8a3728c18825ddd2ea96035704a2ef56b291e077e93e885e23", Object.freeze(["TRACK 01 MODE1/2352", "INDEX 01 00:00:00", "TRACK 02 MODE2/2352", "INDEX 00 17:03:64", "INDEX 01 17:06:64", "TRACK 03 AUDIO", "INDEX 00 48:55:28", "INDEX 01 48:57:28"])],
  ["0fb10cbf4332f94c865c0e8d0a0c7234f8f6083bdbbb5a06198cebff871d195d", Object.freeze(["TRACK 01 MODE1/2352", "INDEX 01 00:00:00", "TRACK 02 MODE2/2352", "INDEX 00 17:03:64", "INDEX 01 17:06:64", "TRACK 03 AUDIO", "INDEX 00 48:55:28", "INDEX 01 48:57:28"])],
  ["f3292551e827ac66d4406a2994350342d9084a5d24a121a70185029fba574a3e", F_V04_CUE_TRACKS],
  ["fe713fcab98279f8f6ffe6da45c145bcf75ab70ebe7361e733b71559b94f8589", F_V04_CUE_TRACKS],
  ["5489ed4e2d980a0010ecffba3801621b88cf20d7aa317811eddcd37eff13fe5f", F_V04_CUE_TRACKS],
]);

// `sessionTracks` 는 에디터 한 세션만을 위한 구성이다(사용자 폴더의 CUE 또는 기반 공개 버전의 구성).
// 승인 릴리스의 고정 구성 표는 이 함수가 읽기만 한다.
function buildPatchedImageCue(imageName, targetSha256, sessionTracks = null) {
  requireSafeFilename(imageName, "CUE image filename");
  if (!BIN_FILENAME_PATTERN.test(imageName)) {
    throw new PatcherError("CUE_IMAGE_INVALID", "CUE image filename must be a safe BIN basename");
  }
  const tracks = sessionTracks ?? (soloTargetStem(targetSha256) ? SOLO_CUE_TRACKS : targetSha256===NIGHTLY.target.sha256 ? NIGHTLY_CUE_TRACKS : PATCHED_IMAGE_CUE_TRACKS.get(targetSha256));
  if (!tracks) {
    throw new PatcherError("CUE_LAYOUT_MISSING", "The accepted target image has no pinned CUE track layout");
  }
  return `FILE "${imageName}" BINARY\r\n`
    + tracks.map((line) => `${line.startsWith("TRACK") ? "  " : "    "}${line}\r\n`).join("");
}

async function writeCueFile(
  directoryHandle,
  desiredName,
  imageName,
  targetSha256,
  ownedHandle = null,
) {
  // Build first so a release without a pinned layout never leaves an empty CUE behind.
  const cueText = buildPatchedImageCue(imageName, targetSha256);
  const cueHandle = await getOrCreateOwnedOutputHandle(
    directoryHandle,
    desiredName,
    [],
    ownedHandle,
  );
  let writable = null;
  try {
    writable = await cueHandle.createWritable({ keepExistingData: false });
    await writable.write(cueText);
    await writable.close();
    writable = null;
    return cueHandle;
  } catch (error) {
    if (writable) {
      try {
        await writable.abort(error);
      } catch {
        // Preserve the original CUE write or close failure.
      }
    }
    throw error;
  }
}

// 폴더에는 검증된 BIN만 있다. 한 화면에서 같은 말을 되풀이하지 않도록 오류 안내는 폴더
// 상태를, 성공 안내는 BIN 검증 결과를, 두 버튼 옆 안내는 각 버튼이 할 일만 말한다.
// 오류 안내와 성공 안내는 같은 자리에 겹쳐 있어 성공 안내가 위에 보이므로(오류 안내는
// 스크린 리더에 읽힌다), CUE를 저장하지 못했다는 사실은 눈에 보이는 CUE 줄이 직접 말한다.
function showCueFailure() {
  state.cueSaveFailed = true;
  showError("CUE 파일만 저장하지 못했습니다", "원본 폴더에 저장한 BIN은 그대로입니다.");
  // 다시 보이는 성공 안내도 BIN만 말한다.
  elements.successTitle.textContent = "한국어 패치 BIN을 만들었습니다";
  elements.successPanel.hidden = false;
  elements.cueAction.hidden = false;
  elements.cueButton.hidden = false;
  elements.cueButton.disabled = false;
  elements.cueStatus.textContent = "CUE는 자동으로 저장하지 못했습니다. 버튼을 누르면 CUE만 원본 폴더에 다시 저장합니다.";
}

function beginWorkerOperation(type, payload) {
  if (state.busy) {
    return;
  }
  let worker;
  try {
    worker = getPatchWorker();
  } catch (error) {
    finishBusyState();
    handleOperationFailure(
      { code: "WORKER_MESSAGE_FAILED", message: error?.message },
      type,
    );
    return;
  }
  const jobId = createJobId();
  state.busy = true;
  state.operation = type;
  state.jobId = jobId;
  // 폴더를 고른 뒤 시작하는 원본 확인은 원본 카드 안에서, 패치 실행·다운로드 만들기는 패치 카드 안에서 진행을 보인다.
  placeProgress(type === "PREPARE_SOURCE" ? "source" : "patch");
  if (type === "PREPARE_SOURCE") {
    setWorkflowPhase("source");
    setZoneState("source", "busy", { busy: true });
    elements.sourceState.textContent = "파일 확인 중";
    elements.sourceState.className = "zone-state is-working";
  } else {
    setWorkflowPhase("patch");
    setZoneState("source", "verifying", { busy: true });
    setZoneState("patch", "busy", { busy: true });
    elements.sourceState.textContent = "SHA-256 검증 중";
    elements.sourceState.className = "zone-state is-working";
    // 다운로드 만들기는 부른 쪽이 붙인 "다운로드 패치 준비"를 둔다. 폴더 저장을 마친 뒤
    // 선택 사항으로 다시 받을 때 "✓ 패치 완료" 옆에 "패치 실행 중"이 뜨지 않게 한다.
    if (type !== "BUILD_PATCH_DOWNLOAD") {
      elements.applyState.textContent = "패치 실행 중";
      elements.applyState.className = "zone-state is-working";
    }
  }
  elements.progressPanel.setAttribute("aria-busy", "true");
  elements.cancelButton.hidden = false;
  elements.cancelButton.disabled = false;
  elements.cancelButton.textContent = "중단";
  showInitialProgress(type);
  updateControls();

  try {
    worker.postMessage({ type, jobId, ...payload });
  } catch (error) {
    finishBusyState();
    handleOperationFailure({ code: "WORKER_MESSAGE_FAILED", message: error?.message }, type);
  }
}

function getPatchWorker() {
  if (state.worker) {
    return state.worker;
  }

  const worker = new Worker(new URL(`./patch-worker.mjs?v=${STATIC_ASSET_REVISION}&h=db6651f6`, import.meta.url), {
    type: "module",
    name: "srwf-local-patcher",
  });
  worker.addEventListener("message", handleWorkerMessage);
  worker.addEventListener("error", handleWorkerCrash);
  worker.addEventListener("messageerror", handleWorkerCrash);
  state.worker = worker;
  return worker;
}

function handleWorkerMessage(event) {
  const message = event.data;
  if (!message || message.jobId !== state.jobId) {
    return;
  }

  if (message.type === "phase") {
    showProgressPhase(message.phase);
    return;
  }
  if (message.type === "progress") {
    updateProgress(message.phase, message.processed, message.total);
    return;
  }
  if (message.type === "complete") {
    handleOperationComplete(message);
    return;
  }
  if (message.type === "cancelled") {
    const operation = state.operation;
    finishBusyState();
    elements.progressPanel.hidden = true;
    elements.applyHint.textContent = "작업을 중단했습니다. 출력 파일에는 변경을 확정하지 않았습니다.";
    state.patchCompleted = false;
    const redownloadPrepare = operation === "PREPARE_SOURCE" && state.redownloadAfterPrepare;
    state.redownloadAfterPrepare = false;
    state.folderDownloadFailed = false;
    if (operation === "PREPARE_SOURCE") {
      state.sourcePrepared = false;
      state.preparationToken = null;
      elements.sourceSelection.classList.remove("is-verifying");
      elements.sourceCheck.textContent = "—";
      elements.sourceState.textContent = "준비 중단";
      elements.sourceState.className = "zone-state";
      if (redownloadPrepare && sourceFolderHasOutput()) {
        // 다운로드로 받으려고 원본을 준비하던 중에 멈췄다. 원본 폴더의 결과(저장했다면 완료
        // 표시도)는 그대로이며, 다운로드 버튼이 다시 원본을 읽어 준비부터 한다.
        const topic = folderKeptOutputTopic();
        if (state.directoryOutputSaved) {
          elements.applyState.textContent = "패치 완료";
          elements.applyState.className = "zone-state is-complete";
        } else {
          state.outputNameConflict = true;
          elements.applyState.textContent = "다운로드 재시도";
          elements.applyState.className = "zone-state is-ready";
        }
        elements.applyHint.textContent = `다운로드 받기를 중단했습니다.${topic ? ` ${topic} 그대로입니다.` : ""}`;
        setWorkflowPhase("patch");
      } else {
        elements.applyState.textContent = "원본 대기";
        elements.applyState.className = "zone-state";
        setWorkflowPhase("source");
      }
    } else {
      void discardUncommittedOutput();
      elements.sourceState.textContent = "크기 일치";
      elements.sourceState.className = "zone-state is-prepared";
      if (operation === "BUILD_PATCH_DOWNLOAD") {
        state.downloadFallbackReady = true;
        state.downloadPlan = null;
        state.outputMode = null;
        if (state.directoryOutputSaved) {
          // 폴더 저장을 마친 뒤 받던 다운로드만 멈췄다. 완료 표시와 다시 받기 버튼은 그대로다.
          elements.applyState.textContent = "패치 완료";
          elements.applyState.className = "zone-state is-complete";
          elements.applyHint.textContent = `다운로드 받기를 중단했습니다. ${savedFolderOutputTopic()} 그대로입니다.`;
        } else {
          elements.applyState.textContent = "다운로드 재시도";
          elements.applyState.className = "zone-state is-ready";
          elements.applyHint.textContent = "다운로드 파일 생성을 중단했습니다. 원본 선택과 패치 준비는 유지되므로 다시 만들 수 있습니다.";
        }
      } else {
        elements.applyState.textContent = "다시 실행 가능";
        elements.applyState.className = "zone-state";
      }
      setWorkflowPhase("patch");
    }
    updateControls();
    announce("작업을 중단했습니다.");
    return;
  }
  if (message.type === "error") {
    const operation = state.operation;
    finishBusyState();
    handleOperationFailure(message.error ?? {}, operation);
  }
}

function getEditorWorker(release = null) {
  const profile=release ? (localEditorSupport?.isTarget(release.target.sha256) ? 'review' : 'public') : state.editorWorkerProfile??'public';
  if(state.editorWorker&&state.editorWorkerProfile&&state.editorWorkerProfile!==profile){saveNameAuthority?.clear();savePilotAuthority?.clear();state.editorWorker.terminate();state.editorWorker=null;}
  if (state.editorWorker) return state.editorWorker;
  state.editorWorkerProfile=profile;
  const worker = new Worker(
    profile==='review'?localEditorSupport.workerUrl:new URL(`./editor-worker.mjs?v=${STATIC_ASSET_REVISION}&h=ae080c4f`, import.meta.url),
    { type: "module", name: "srwf-local-data-editor" },
  );
  saveNameAuthority?.dispose();savePilotAuthority?.dispose();
  saveNameAuthority=createSaveNameAuthority(worker);savePilotAuthority=createSavePilotAuthority(worker);
  worker.addEventListener("message", handleEditorWorkerMessage);
  worker.addEventListener("error", handleEditorWorkerCrash);
  worker.addEventListener("messageerror", handleEditorWorkerCrash);
  state.editorWorker = worker;
  return worker;
}

const EDITOR_OUTPUT_RECEIPTS_KEY = "srwf.editor.output.receipts.v1";
function readEditorOutputReceipts() {
  const sessionReceipts = state.editorOutputReceipts ?? [];
  try {
    const saved = JSON.parse(globalThis.localStorage?.getItem(EDITOR_OUTPUT_RECEIPTS_KEY) ?? "[]");
    if (!Array.isArray(saved)) return sessionReceipts;
    return [...sessionReceipts, ...saved].filter(receipt => receipt?.schema === "srwf.editor-output-receipt.v1").slice(0, 128);
  } catch { return sessionReceipts; }
}
function rememberEditorOutputReceipt(receipt) {
  // A name of the page's own says nothing about a file that is picked later.
  if (isLocalImageId(receipt.sha256)) return;
  const previous = readEditorOutputReceipts().filter(item => item.sha256 !== receipt.sha256);
  state.editorOutputReceipts = [receipt, ...previous].slice(0, 128);
  try { globalThis.localStorage?.setItem(EDITOR_OUTPUT_RECEIPTS_KEY, JSON.stringify(state.editorOutputReceipts)); }
  catch { /* The current session still owns its export receipt. */ }
}
// 편집용으로 읽을 BIN 하나를 편집 작업 스레드에 맡긴다. 지금 열려 있는 세션(있다면)은 새 BIN이 열릴 때까지 그대로이고,
// 새 BIN이 거부되면 그대로 남는다. origin: "stock"(정품 원본에 한글패치를 적용한 결과) | "patched"(폴더에서 찾은 패치본).
function connectEditorFCampaignSource(sourceBlob){
 if(sourceBlob instanceof Blob && sourceBlob.size===578512032)
  setNightlyDonor(sourceBlob.slice(0,NIGHTLY.descriptor.donorSize),"앞서 연결한 F 정품 원본");
 if(!state.editorSessionToken||anyJobBusy())return Promise.reject(Error('ROM을 먼저 열고 진행 중인 작업을 마쳐 주세요.'));
 if(!validateEditorForms({report:false}))return Promise.reject(Error(`${editorValidationIssue} 편집값을 확인한 뒤 다시 연결해 주세요.`));
 const type=sourceBlob?'F_CAMPAIGN_CONNECT':'F_CAMPAIGN_DISCONNECT',jobId=`f-campaign-${Date.now()}-${++state.editorSequence}`;
 state.editorJobId=jobId;state.editorOperation=type;state.editorBusy=true;
 return new Promise((resolve,reject)=>{
  fCampaignSourceJob={resolve:catalog=>{state.editorFCampaign=catalog;updateEditorStatus('campaign');resolve(catalog);},reject};
  updateControls();
  try{getEditorWorker().postMessage({type,jobId,sessionToken:state.editorSessionToken,sourceBlob});}
  catch(error){fCampaignSourceJob=null;finishEditorOperation();reject(error);}
 });
}

function connectEditorSrw4Source(sourceBlob) {
  if(!state.editorSessionToken||anyJobBusy())return Promise.reject(new Error('ROM을 먼저 열고 진행 중인 작업을 마쳐 주세요.'));
  if(sourceBlob&&!validateEditorForms({report:false}))return Promise.reject(new Error(`${editorValidationIssue} 편집 화면에서 수정하거나 복원한 뒤 다시 연결해 주세요.`));
  // The F-linked disc already holds the units; connecting only adds their stages.
  const nightly=scalarNightly()||state.editorLinkedDisc;
  let importPlan=null;try{if(sourceBlob&&!nightly)importPlan=planSrw4UnusedImport(state.editorUnits,state.editorWeapons,state.editorGameId,state.editorNightlyFull?{iconId:nightlySrw4IconId}:{});}catch(error){return Promise.reject(error);}
  const undo=!srw4ImportUndo&&importPlan?.units.some(row=>row.srw4Native&&!state.editorUnits.find(u=>u.recordIndex===row.recordIndex)?.srw4Native)
    ?{transaction:captureSrw4Import({units:state.editorUnits,weapons:state.editorWeapons},importPlan),mapIcons:state.editorScenario.mapIcons,pending:state.editorBattleComponentsPending,beamBefore:state.editorBeamRows[0]?.enabled,beamExplicitBefore:state.editorBeamExplicit}:null;
  const revision=state.editorEditRevision;
  const type=sourceBlob?'SRW4_CONNECT':'SRW4_DISCONNECT';
  const jobId=`srw4-${Date.now()}-${++state.editorSequence}`;
  state.editorJobId=jobId;state.editorOperation=type;state.editorBusy=true;
  return new Promise((resolve,reject)=>{
    srw4SourceJob={resolve:catalog=>{try{if(importPlan){if(state.editorEditRevision!==revision||!catalog?.importReady)throw Error('검증 중 편집값이 바뀌어 기체 추가를 적용하지 않았습니다.');if(undo)srw4ImportUndo=undo;commitSrw4UnusedImport(importPlan,catalog);}state.editorSrw4Connected=Boolean(sourceBlob&&catalog?.importReady);
      if(nightly){
        state.editorBattleComponentsPending=state.editorSrw4Connected;
        invalidateEditorDraft();
      }
      resolve(catalog);if(importPlan)void (importPlan.added.length?applyCarriedFourth():Promise.resolve()).then(additionsProblem);}catch(error){reject(error);}},reject};updateControls();
    const restorations=importPlan?.units.flatMap(row=>{const preset=row.pendingConstruction??row.construction?.preset;return preset?[{recordIndex:row.recordIndex,preset}]:[];});
    const linkedPreviewBlob=nightly&&sourceBlob&&optionalFState?.token===state.editorSessionToken?optionalFState.linkedBaseBlob:undefined;
    try{getEditorWorker().postMessage({type,jobId,sessionToken:state.editorSessionToken,sourceBlob,linkedPreviewBlob,...importPlan?{restorations}:{}});}
    catch(error){srw4SourceJob=null;finishEditorOperation();reject(error);}
  });
}

function applySrw4EditorRows(plan,mapIcons,pending){
  for(const next of plan.units){const row=state.editorUnits.find(u=>u.recordIndex===next.recordIndex);searchTextCache.delete(row);replaceUnitRow(row,next);}
  for(const next of plan.weapons){const row=state.editorWeapons.find(w=>w.recordIndex===next.recordIndex);searchTextCache.delete(row);replaceUnitRow(row,next);}
  state.editorScenario=Object.freeze({...state.editorScenario,mapIcons});
  state.editorBattleComponentsPending=pending;
  optionNodes.unit.clear();optionNodes.weapon.clear();listNeedsBuild.unit=true;listNeedsBuild.weapon=true;rebuildEditorRowIndex();refreshUnitWeaponOwnership();
  const target=state.editorUnits.find(u=>u.recordIndex===plan.added?.[0])??selectedEditorRow('unit');
  if(selectedEditorRow('unit')?.editable===false)state.editorSelected.unit=state.editorUnits.find(u=>u.construction)?.recordIndex??state.editorUnits.find(u=>u.editable&&u.defaultVisible)?.recordIndex??null;
  // A linked existing unit may gain locked transformation fields. Refresh
  // its controls before validation reads them back into the changed row.
  renderEditorRecord('unit',selectedEditorRow('unit'));
  renderEditorRecord('weapon',selectedEditorRow('weapon'));
  updateEditorStatus('unit',target);animationPreview.refreshChoices();unitAnimationPreview.refreshChoices();
}
function commitSrw4UnusedImport(plan,catalog){
  applySrw4EditorRows(plan,catalog.targetMapIcons,true);
  // The verified fourth-game import owns the Ex-S beam setup; no separate
  // user-facing switch is needed. Never enable it for a shared/missing cannon.
  syncExSBeamPoseControls();
  const beam=state.editorBeamRows[0];
  if(beam?.canEnable){beam.enabled=1;state.editorBeamExplicit=false;syncExSBeamPoseControls();updateEditorStatus('beam',beam);}
  catalog.beamApplied=beam?.canEnable===true&&beam.enabled===1;
  catalog.addedUnitCount=plan.added.length;
  const roots=state.editorUnits.filter(row=>row.constructionGroup==='ex-s-cruiser'&&row.constructionGroupRoot===row.recordIndex);
  const pairPresent=roots.length===1&&state.editorUnits.some(row=>row.constructionGroup==='ex-s-cruiser'&&row.constructionGroupRoot===roots[0].recordIndex&&row.recordIndex!==roots[0].recordIndex);
  if(pairPresent||state.editorUnits.some(u=>u.construction?.preset==='s-gundam')){
    const marker=connectDefaultAlice(state.editorAliceRows[0],roots[0]?.recordIndex??state.editorUnits.find(u=>u.construction?.preset==='s-gundam').recordIndex,{explicitChoice:state.editorAliceHeld||state.editorAliceCrewExplicit});
    if(marker&&!state.editorAliceConstructionDefault)state.editorAliceConstructionDefault=marker;
    syncAlicePilotView();optionNodes.pilot.clear();listNeedsBuild.pilot=true;
  }
  updateEditorStatus('alice');
  catalog.aliceRegistered=state.editorAliceRows[0]?.enabled===1;
  catalog.aliceHint=catalog.aliceRegistered?'ALICE 연결됨':state.editorAliceRows.length?'ALICE는 타지 않습니다. 파일럿 탭에서 등록할 수 있습니다.':'이 BIN에는 ALICE를 등록할 수 없습니다.';
  announce(`제4차 Rev 1 검증 완료 · 기체 ${plan.added.length}형태 추가 · 블러드템플 F 아이콘 #62 연결. BIN 저장 시 적용됩니다.`);
}
function canUndoSrw4Import(){
  if(scalarNightly()||state.editorLinkedDisc)return false;
  if(srw4ImportUndo)return true;
  const forms=state.editorUnits.filter(row=>row.srw4Native);
  return forms.length>=5&&forms.every(row=>row.pendingConstruction&&row.constructionSource&&!row.constructionSource.construction);
}
async function undoEditorSrw4Import(){
  if(!validateEditorForms({report:false}))throw Error(`${editorValidationIssue} 편집 화면에서 수정하거나 복원한 뒤 가져오기를 취소해 주세요.`);
  const undo=srw4ImportUndo??{transaction:pendingSrw4Import(state.editorUnits,state.editorWeapons),mapIcons:srw4BaseMapIcons,pending:srw4BasePending};
  if(!undo.transaction)throw Error('현재 세션에서 가져온 구성만 취소할 수 있습니다. 이미 저장된 BIN의 구성은 그대로 유지됩니다.');
  const plan=rollbackSrw4Import(undo.transaction,{units:state.editorUnits,weapons:state.editorWeapons});
  await connectEditorSrw4Source(null);
  applySrw4EditorRows(plan,undo.mapIcons,undo.pending||plan.units.some(row=>row.pendingConstruction));
  withdrawAliceProposal();optionNodes.pilot.clear();listNeedsBuild.pilot=true;
  if(undo.beamBefore!==undefined&&state.editorBeamRows[0]?.enabled===1){state.editorBeamRows[0].enabled=undo.beamBefore;state.editorBeamExplicit=undo.beamExplicitBefore===true;syncExSBeamPoseControls();updateEditorStatus('beam',state.editorBeamRows[0]);}
  // ALICE went with the units: count again, so that every place shows one number.
  updateEditorStatus('alice');
  srw4ImportUndo=null;srw4SourcePanel.refresh();
  announce(`제4차 가져오기 취소 · 이번에 추가한 ${plan.removed}형태 제거 · 기존 기체와 개인 편집 유지${plan.keptWeapons.length?' · 다른 기체가 사용하는 추가 무장은 유지':''}.`);
  return null;
}

function beginEditorInspection(imageBlob, {
  verifiedTargetSha256 = null,
  localImage = false,
  origin = localImage ? "patched" : "stock",
  release = state.editorRelease ?? state.release,
  cueTracks = null,
  plan = null,
  tailReferenceBlob = null,
  upgradeFromStable = null,
  carry = null,
  builtHere = false,
} = {}) {
  if (!release || !(imageBlob instanceof Blob) || state.editorBusy) return;
  const defaultId = state.games.get(release.gameId)?.defaultReleaseId;
  if (origin !== "native" && !localImage && !release.review && !release.nightly && release.id.replace(/-[abc]$/, "") !== defaultId?.replace(/-[abc]$/, "")) {
    failEditorSource("이전 버전은 편집할 수 없습니다", "정품 원본 폴더를 고르면 최신 공개 패치를 적용해 에디터를 엽니다.");
    return;
  }
  const canReusePatchVerification = verifiedTargetSha256 === release.target.sha256
    && imageBlob.size === release.target.size
    && (!release.solo || (!localImage && origin === "stock" && freshlyVerifiedSoloImages.has(imageBlob)));
  pendingTailReference = null;
  EDITOR_TAIL_REFERENCE.picker.hidden = true;
  state.editorInspectContext = { origin, release, localImage, cueTracks, plan, upgradeFromStable, carry, inputSize: imageBlob.size, webPortInput:imageBlob, tailReferenceBlob,
    retryOptions: {verifiedTargetSha256, localImage, origin, release, cueTracks, plan} };
  state.editorActive = true;
  elements.editorError.hidden = true;
  state.editorSequence += 1;
  const jobId = `editor-${Date.now()}-${state.editorSequence}-${Math.random().toString(16).slice(2, 10)}`;
  state.editorJobId = jobId;
  state.editorOperation = "INSPECT";
  state.editorScan = null;
  state.editorBusy = true;
  showEditorProgress(canReusePatchVerification ? EDITOR_STAGES.inspect : INSPECT_STAGES["target-hash"]);
  updateControls();
  try {
    getEditorWorker(release).postMessage({
      type: "INSPECT",
      jobId,
      imageBlob,
      // A virtual CUE image can span multiple Android document-provider files.
      ...(origin === "native" && plan?.stock?.format === "cue-bin" ? { readInSlices: true } : {}),
      descriptor: Object.freeze({
        gameId: release.gameId,
        targetSize: localImage ? imageBlob.size : release.target.size,
        targetSha256: release.target.sha256,
        ...(localImage ? { imageKind: "local", customOutputReceipts: readEditorOutputReceipts() } : {}),
        ...(canReusePatchVerification ? { verifiedPatchTargetSha256: verifiedTargetSha256 } : {}),
        // Made and proven on this page a moment ago, though it opens like a picked file.
        ...(builtHere ? { builtTargetSha256: release.target.sha256 } : {}),
      }),
      tailReferenceBlob,
    });
  } catch (error) {
    finishEditorOperation();
    failEditorSource("에디터를 시작하지 못했습니다", koreanMessage(error, "선택한 BIN을 편집 작업에 전달하지 못했습니다."));
  }
}

// 편집 세션이 사라졌을 때(오류·작업 스레드 종료) 화면에 남은 편집 데이터를 모두 치운다.
function dropEditorSession() {
  editorNavigationSession = null;
  saveCatalogSnapshot=null;saveCatalogPreparation=null;state.editorSaveCatalogPreparing=false;saveInputCatalog=null;
  if(fCampaignSourceJob){fCampaignSourceJob.reject(new DOMException('ROM 세션이 닫혔습니다.','AbortError'));fCampaignSourceJob=null;}
  resetOptionalF();
  state.editorFCampaign=null;state.editorFCampaignOriginal=false;state.editorCanonicalSize=null;state.editorIngame=null;fCampaignSourcePanel.reset();
  if(srw4SourceJob){srw4SourceJob.reject(new DOMException('ROM 세션이 닫혔습니다.','AbortError'));srw4SourceJob=null;}
  srw4SourcePanel.reset();state.editorSrw4Connected=false;
  srw4ImportUndo=null;srw4BaseMapIcons=null;
  if(upgradeDiscJob){upgradeDiscJob.reject(new DOMException('ROM 세션이 닫혔습니다.','AbortError'));upgradeDiscJob=null;}
  state.editorTailReferenceBlob = null;
  previewResources.clear();
  localPreviewResources?.clear();
  animationPreview.close();
  unitAnimationPreview.close();
  state.editorSessionToken = null;
  state.editorSourceFallback = null;
  state.editorSaveNameSupport = null;
  saveNameAuthority?.clear();
  state.editorPreviewRequests = { unit: null, pilot: null };
  state.editorGameId = null;
  state.editorTargetHash = null;
  state.webPortInput = null;
  state.editorUnits = [];
  state.editorPilots = [];
  state.editorWeapons = [];
  state.editorRewards = [];
  state.editorUpgradeCosts = [];
  state.editorTerrains = [];
  state.editorCriticalRows = [];
  state.editorBeamRows = [];state.editorBeamSupported=false;state.editorBeamExplicit=false;state.editorBeamSeenFresh=[];
  syncExSBeamPoseControls();
  syncCriticalFixControls();
  state.editorScenario = createScenarioModel();
  state.editorPartNames = [];
  state.editorSaveTitles = [];
  state.editorPilotAliases = [];
  state.editorDisc = null;
  state.editorOrigin = null;
  state.editorProvenance = null;
  state.editorNightlyFull = false;state.editorNightlySrw4 = false;state.editorLinkedDisc = false;
  state.editorBaseReleaseId = null;
  state.editorChangeCount = 0;
  state.editorSetupOpen = false;
  state.editorSelected = { unit: null, pilot: null, weapon: null };
  state.editorVisible = { unit: [], pilot: [], weapon: [] };
  if (state.editorSource.status === "ready") state.editorSource = idleEditorSource();
  editorScrollSaved.clear();
  editorChanges.reset();
  editorSearchTools.reset();
  for (const type of EDITOR_TYPES) {
    optionNodes[type].clear();
    rowIndexMaps[type].clear();
  }
  elements.editorWorkspace.hidden = true;
  elements.workflowEntryDetails.open = false;
}

// 편집 작업 스레드의 INSPECT 단계 문구. 처음에는 전체 해시를 읽고, 개인 수정본이면 바뀐 범위를 따로 확인한다.
const INSPECT_STAGES = Object.freeze({
  "target-hash": {
    title: "게임 파일 확인 중",
    detail: "전체 SHA-256으로 정품 원본·패치본·개인 편집본을 구분합니다.",
  },
  "editor-data": EDITOR_STAGES.inspect,
  "scenario-data": {
    title: "맵 데이터 확인 중",
    detail: "편집할 데이터의 구조와 디스크 오류 여부를 확인합니다.",
  },
  "custom-provenance": {
    title: "수정한 파일의 변경 범위를 확인하고 있습니다",
    detail: "편집할 수 있는 수치 밖의 게임 데이터와 디스크 영역이 공개 패치와 같은지 검사합니다.",
  },
});

function handleEditorWorkerMessage(event) {
  const message = event.data;
  if (!message) return;
  if (message.type === "PREVIEW_COMPLETE" || message.type === "PREVIEW_ERROR") {
    if (!isCurrentEditorPreview(state.editorPreviewRequests, message)) return;
    renderEditorPreview(message);
    return;
  }
  if (message.jobId !== state.editorJobId) return;
  const stopping = state.editorCancelJobId === message.jobId;
  // CANCEL can cross an already posted completion. Keep the worker session
  // until its reply, but never publish that output or prepare its ZIP.
  const cancellingExport = state.editorOperation === "EXPORT" && state.editorExportCancelling;
  if (cancellingExport && (message.type === "PROGRESS" || message.type === "STORAGE_BUDGET")) return;
  if(state.editorOperation?.startsWith('F_CAMPAIGN_')&&fCampaignSourceJob){
    if(message.type==='PROGRESS'){fCampaignSourcePanel.progress(message);return;}
    if(['F_CAMPAIGN_SOURCE_COMPLETE','ERROR','CANCELLED'].includes(message.type)){
      const job=fCampaignSourceJob;fCampaignSourceJob=null;finishEditorOperation();
      if(message.type==='F_CAMPAIGN_SOURCE_COMPLETE')job.resolve(message.catalog);
      else job.reject(message.type==='CANCELLED'?new DOMException('F 연결을 중단했습니다.','AbortError'):Object.assign(Error(friendlyEditorError(message.error?.code,'',message.error?.details).message),{code:message.error?.code,details:message.error?.details}));
      updateControls();return;
    }
  }
  if (state.editorOperation?.startsWith('SRW4_') && srw4SourceJob) {
    if(message.type==='PROGRESS'){srw4SourcePanel.progress(message);return;}
    if(['SRW4_SOURCE_COMPLETE','ERROR','CANCELLED'].includes(message.type)){
      const job=srw4SourceJob;srw4SourceJob=null;finishEditorOperation();
      if(message.type==='SRW4_SOURCE_COMPLETE')job.resolve(message.catalog);
      else {
        const error=message.error;
        // The cartridge readers write for the screen; anything else gets the text of its code.
        const room=spaceRefusal(error?.code,error?.details);
        const text=room?`제4차 기체를 추가하지 않았습니다. ${room[1]}`:koreanMessage(error,friendlyEditorError(error?.code,'',error?.details).message);
        job.reject(message.type==='CANCELLED'?new DOMException('자료 확인을 중단했습니다.','AbortError'):Object.assign(new Error(text),{code:error?.code}));
      }
      return;
    }
  }
  if (upgradeDiscJob && ["UPGRADE_DISC_COMPLETE", "ERROR", "CANCELLED"].includes(message.type)) {
    const job=upgradeDiscJob;upgradeDiscJob=null;finishEditorOperation();
    // A finished disc that crossed the request to stop is not opened either.
    if(stopping||message.type==="CANCELLED")job.reject(new DOMException("업데이트를 중단했습니다.","AbortError"));
    else if(message.type==="UPGRADE_DISC_COMPLETE"&&message.outputBlob instanceof Blob)job.resolve(message.outputBlob);
    else job.reject(Object.assign(Error(editorErrorCopy(message).message),{code:message.error?.code}));
    return;
  }
  if (message.type === "PROGRESS") {
    // It would turn the stop button on again.
    if (!stopping) updateEditorProgress(message);
    return;
  }
  if (message.type === 'LINKED_EDITS') {
    if (!stopping && !cancellingExport && state.editorOperation === 'EXPORT' && optionalFLinked()) openLinkedAhead();
    return;
  }
  if (message.type === 'LINKED_DEFAULT') {
    const saving = state.editorOperation === 'EXPORT';
    const current = !stopping && !cancellingExport && (saving || state.editorOperation === 'PREFLIGHT' && roomChecked)
      && message.sessionToken === state.editorSessionToken && message.revision === state.editorEditRevision
      && mountedSoloEditor() && optionalFLinked() && message.srw4 === state.editorSrw4Connected;
    finishEditorOperation();
    elements.editorProgressPanel.hidden = true;
    if (!saving) editorStorageUI.invalidate();
    if (!current) {
      if (saving) showSaveStopped(SAVE_STOPPED.build);
    } else if (saving) {
      // The linked worker still verifies the F base and every changed Fourth block.
      runOptionalF('export',{edits:[],srw4Enabled:message.srw4});
      return;
    } else setEditorStatus(editorChangeStatus());
    updateControls();
    return;
  }
  if(message.type==='STORAGE_BUDGET'){
    try{editorStorageUI.show(message.budget,state.editorEditRevision);}catch{editorStorageUI.failed();}
    return;
  }
  if(message.type==='PREFLIGHT_COMPLETE'){
    finishEditorOperation();elements.editorProgressPanel.hidden=true;setEditorStatus(editorChangeStatus());
    try{editorStorageUI.show(message.budget,state.editorEditRevision);if(!message.budget.canExport)roomRefusal=roomOver(message.budget.rows);if(Array.isArray(message.safetyWarnings)&&message.safetyWarnings.length)setEditorStatus(`공간 검사 완료 · 주의: ${message.safetyWarnings.join(' ')}`);}catch(error){editorStorageUI.failed();showEditorError('공간 결과를 읽지 못했습니다',error.message);}
    updateControls();return;
  }
  if (message.type === "CANCELLED" || (cancellingExport && message.type === "EXPORT_COMPLETE")) {
    const operation = state.editorOperation;
    if(operation==="EXPORT"){upgradeSaveJob=null;optionalFWorker?.postMessage({type:'drop-ahead'});}
    if(operation==='PREFLIGHT')editorStorageUI.cancelled();
    finishEditorOperation();
    elements.editorProgressPanel.hidden = true;
    if (operation === "INSPECT" && state.editorInspectContext) {
      const { edited } = state.editorInspectContext;
      cancelEditorSource();
      if (edited) refuseEditedMove();
      return;
    }
    setEditorStatus("에디터 작업을 중단했습니다.");
    if (operation === "EXPORT") showSaveStopped(SAVE_STOPPED.build);
    updateControls();
    return;
  }
  if (message.type === "ERROR") {
    const operation = state.editorOperation;
    if(operation==="EXPORT"&&message.error?.code==="EDITOR_F_ENDING_SOURCE_INVALID"&&endingDonor()){
      state.editorDisc.endingDonor=null;
      state.editorDisc.endingMessage="원본 검증 실패 · 선택 해제 후 F 본편 Rev B 21M을 골라 주세요.";
    }
    if(operation==="EXPORT"){upgradeSaveJob=null;optionalFWorker?.postMessage({type:'drop-ahead'});}
    if(operation==='PREFLIGHT')editorStorageUI.failed();
    const context = state.editorInspectContext;
    finishEditorOperation();
    elements.editorProgressPanel.hidden = true;
    if (message.error?.code === "EDITOR_SESSION_MISSING") {
      dropEditorSession();
    }
    const friendly = editorErrorCopy(message);
    if (operation === "PREFLIGHT") roomRefusal = friendly;
    if (operation === "INSPECT" && context) {
      if (["EDITOR_TSR_REFERENCE_REQUIRED", "EDITOR_TSR_REFERENCE_MISMATCH"].includes(message.error?.code)) {
        const pending = {imageBlob: context.webPortInput, options: context.retryOptions};
        failEditorSource(friendly.title, friendly.message);
        pendingTailReference = pending;
        EDITOR_TAIL_REFERENCE.picker.hidden = false;
        return;
      }
      // 폴더에 정품 원본도 함께 있으면, 열 수 없는 패치본(이전 버전·확인되지 않은 수정 등) 대신 정품 원본으로 시작한다.
      if (context.origin === "native" && continueEditorPlan(context.plan, "")) return;
      if (context.origin === "patched"
        && Object.hasOwn(PATCHED_FALLBACK_NOTES, message.error?.code)
        && continueEditorPlan(context.plan, PATCHED_FALLBACK_NOTES[message.error.code])) {
        return;
      }
      // 열려 있던 세션은 그대로다. 거부된 파일의 이유는 에디터 폴더 카드 안에 보인다.
      failEditorSource(friendly.title, friendly.message);
      return;
    }
    showEditorError(friendly.title, friendly.message);
    updateControls();
    return;
  }
  if (message.type === "INSPECT_COMPLETE") {
    const context = state.editorInspectContext ?? {};
    const release = context.release ?? state.release;
    finishEditorOperation();
    const view = message.view;
    // The worker read this file whole and found it to be an original or a published BIN. The patch and save workers get
    // that with the file and do not prove it again.
    if (SHA256_PATTERN.test(message.proven ?? "") && context.webPortInput instanceof Blob) provenFiles.noteProven(context.webPortInput, message.proven);
    const fromStock = context.origin === "stock";
    const native = view?.baseImageKind === "stock" || view?.provenanceMode === "stock";
    // "공개 패치 일치"는 편집 코어가 공개 해시와 같다고 확인한 이미지에만 붙인다. 정품 원본에서 만든 결과는 고른 릴리스의 해시와
    // 같아야 하고, 패치본 폴더의 BIN은 이 페이지가 가진 공개 BIN 표(CUE 구성 표)에도 있어야 한다.
    const isPublic = view?.provenanceMode === "accepted";
    const isNightly = view?.provenanceMode==="nightly-linked" && release?.nightly
      && (fromStock ? view?.baseTargetSha256===release.target.sha256
        : context.localImage && nightlyBuildStem(view?.baseTargetSha256)!==null);
    const withEnding = isNightly && !fromStock && context.inputSize === WITH_F_CREDITS_SIZE && view.hasFCredits === true;
    const menuOnlyCredits = withEnding && view.menuOnlyCredits === true;
    const acceptedHash = withEnding ? (view.baseTargetSha256 === NIGHTLY.target.sha256 ? (menuOnlyCredits ? MENU_ONLY_HASH : F_CREDITS_HASH)
      : view.baseTargetSha256 === LINKED_SRW4_HASH ? (menuOnlyCredits ? MENU_ONLY_FOURTH_HASH : F_CREDITS_FOURTH_HASH) : null)
      : isNightly ? view.baseTargetSha256 : release?.target.sha256;
    const isCleanNightly = isNightly && !view.srw4Installed && view.acceptedReleaseMatch && view.targetHash === acceptedHash;
    const isReview = localEditorSupport?.isTarget(view?.baseTargetSha256) && view?.provenanceMode === "private-candidate";
    if (!view
      || typeof view.sessionToken !== "string"
      || !Array.isArray(view.units)
      || !Array.isArray(view.pilots)
      || !Array.isArray(view.weapons)
      || view.units.length === 0
      || view.pilots.length === 0
      || view.weapons.length === 0
      || view.unitCount !== view.units.length
      || view.pilotCount !== view.pilots.length
      || view.weaponCount !== view.weapons.length
      || !SHA256_PATTERN.test(view.targetHash)
      || !SHA256_PATTERN.test(view.baseTargetSha256 ?? "")
      || typeof view.acceptedReleaseMatch !== "boolean"
      || (isPublic && view.targetHash !== view.baseTargetSha256)
      || (view.provenanceMode==="nightly-linked" && !isNightly)
      || (view.acceptedReleaseMatch && view.targetHash !== acceptedHash)
      || (fromStock && ((!isPublic && !isReview && !isNightly) || view.targetHash !== release?.target.sha256))
      || (!fromStock && isPublic && !PATCHED_IMAGE_CUE_TRACKS.has(view.targetHash))
      || view.gameId !== release?.gameId) {
      failEditorSource("데이터 목록이 올바르지 않습니다", "검증 결과가 선택한 릴리스와 맞지 않아 에디터를 잠갔습니다.");
      return;
    }
    // Validate the output geometry before replacing the active session's
    // identity. A rejected layout must leave the previous editor usable.
    let cueTracks;
    try { cueTracks = resolveEditorCueTracks(view, context.cueTracks ?? null); }
    catch (error) {
      failEditorSource("BIN/CUE 구성을 확인하지 못했습니다", koreanMessage(error, "검증된 트랙 구성이 아니어서 에디터를 열지 않았습니다."));
      return;
    }
    if(context.carry){
      // The new version is reflected only after accepting the migrated image,
      // so a rejected upgrade cannot silently replace the v0.3 session.
      // The Nightly row stands for the solo build; F is linked in the editor.
      state.release=nightlyRelease(SOLO);
      elements.releaseSelect.value=fontReleaseIdentity(NIGHTLY_ROW).groupId;
      replaceFontOptions(NIGHTLY_ROW);
      elements.releaseState.textContent="Nightly";
      elements.targetName.textContent=release.target.filename;
      elements.publishedAt.textContent=formatPublishedAt(release.publishedAt);
      renderPatchNotesForRelease(release.id);
    }
    // A refused or cancelled replacement must keep the existing F link.
    // Only a fully accepted inspection takes ownership of the editor.
    resetOptionalF();
    clearEditorDownloads();
    state.editorLocalImage = Boolean(context.localImage);
    state.editorInputSize = context.inputSize;
    state.editorTailReferenceBlob = context.tailReferenceBlob ?? null;
    state.editorCanonicalSize=view.campaignCanonicalSize??view.ingameCanonicalSize??context.inputSize;
    state.editorSaveNameSupport = saveNameAuthority?.accept(event) ?? null;
    state.editorSessionToken = view.sessionToken;
    state.editorGameId = view.gameId;
    state.editorTargetHash = view.targetHash;
    state.webPortInput = context.webPortInput;
    state.editorBaseTargetHash = view.baseTargetSha256;
    state.editorBaseReleaseId = view.baseReleaseId;
    state.editorOrigin = fromStock ? "stock" : native ? "native" : "patched";
    state.workflowBaseKind = native ? "stock" : "korean";
    const rawStock = context.plan?.patched?.file;
    const exactStockSelection = context.plan?.stock ?? (rawStock ? {blob: rawStock, displayName: rawStock.name, format: "raw", fileCount: 1} : null);
    state.workflowStockSelection = fromStock ? state.workflowStockSelection : view.provenanceMode === "stock" ? exactStockSelection : null;
    state.workflowDirectOutput = false;
    if (Array.isArray(context.plan?.order)) {
      state.editorSourceFallback = context.plan.fallback
        ? Object.freeze({ ...context.plan.fallback, selectedName: state.editorSource.name,
          selectedKind: view.provenanceMode === "stock" ? "정품 원본" : native ? "원본 언어 편집본" : isPublic ? "공개 한글 패치본" : "개인 편집본" }) : null;
    }
    if (context.plan?.sourceHandles) {
      state.workflowSourceHandles = context.plan.sourceHandles;
      state.workflowCompanionHandles = context.plan.companionHandles ?? context.plan.sourceHandles;
    }
    if (view.gameId==="srwf-f" && view.provenanceMode==="stock" && state.workflowStockSelection?.blob instanceof Blob) {
      const f=state.workflowStockSelection.blob;
      if(f.size===578512032)setNightlyDonor(f.slice(0,NIGHTLY.descriptor.donorSize),"앞서 연 F 정품 원본");
    }
    state.editorProvenance = view.provenanceMode;
    state.editorNightlyFull = isNightly && view.nightlyFull === true;
    state.editorNightlySrw4 = isNightly && Boolean(view.srw4Installed);
    state.editorLinkedDisc = view.linkedDisc === true;
    // 이 세션의 CUE 트랙 구성. 폴더에서 읽은 사용자의 CUE가 있으면 그것을, 없으면 기반 공개
    // 버전에 고정된 구성을 쓴다. 고정 표(PATCHED_IMAGE_CUE_TRACKS)는 절대 바꾸지 않는다.
    state.editorCueTracks = cueTracks;
    const isUpgradeSource = view.gameId==="srwf-final" && !native && !fromStock && !isNightly
      && /^srwf-final-20261005-v0-3-[abc]$/.test(view.baseReleaseId ?? "");
    // An image of an earlier v0.4 build only opens for its numbers. The
    // current build takes those numbers and edits everything.
    const isOldNightly = isNightly && view.nightlyFull !== true;
    upgradeSaveContext = context.upgradeFromStable ? {token:view.sessionToken,source:context.upgradeFromStable} : null;
    editorUpgradeCandidate = isUpgradeSource || isOldNightly ? {
      token:view.sessionToken,view:isUpgradeSource?view:null,numbers:isOldNightly?view:null,update:isOldNightly&&!BUILDS_WITHOUT_UPDATE.includes(view.baseTargetSha256),saveCatalog:isUpgradeSource?view:null,linked:isOldNightly&&context.inputSize===NIGHTLY.target.size,
      stock:context.plan?.stock??context.plan?.upgradeStock??null,donor:null,plain:isUpgradeSource&&isPublic,originals:isUpgradeSource&&isPublic
    } : null;
    if(editorUpgradeCandidate?.linked)void reuseNightlyDonor(state.workflowSourceHandles);
    editorUpgradeRomStatus.textContent="";
    state.editorDisc = {
      kind: isCleanNightly ? "nightly" : native ? "native" : fromStock ? "stock" : isPublic ? "accepted" : "personal",
      srw4Base: Boolean(isNightly && (nightlySrw4Installed(view.targetHash) ||
        (withEnding && view.acceptedReleaseMatch && view.baseTargetSha256 === LINKED_SRW4_HASH))),
      menuOnlyCredits,
      hasEnding: withEnding,
      baseReleaseId: view.baseReleaseId,
    };
    if(view.gameId==="srwf-f" && view.srw4Installed && context.plan?.patched?.file instanceof Blob)
      rememberedLinkedF=context.plan.patched.file;
    installEditorRows(view);
    const note = context.plan?.note ?? "";
    endEditorJob();
    markEditorSourceReady(editorDiscDescription(), {
      name: state.editorSource.name,
      typeLabel: state.editorSource.typeLabel,
      note,
    });
    const destination = state.workflowDestination;
    const openSaveEditor = destination === 'save-editor';
    state.workflowStage = openSaveEditor ? 'setup' : destination ?? "setup";
    state.editorSetupOpen = state.workflowStage !== "editor";
    state.workflowSetupReturnTarget = destination === "save" ? "skip-editor" : null;
    state.workflowDestination = null;
    if (state.workflowStage === 'editor' || openSaveEditor) rememberEditorNavigationSession();
    elements.editorWorkspace.hidden = false;
    elements.editorWorkspace.dataset.provenance = view.provenanceMode;
    elements.editorWorkspace.dataset.baseReleaseId = view.baseReleaseId;
    elements.editorError.hidden = true;
    // 전체 개수는 목록마다 아래 줄이 말해 주므로 되풀이하지 않는다(좁은 화면의 아래 줄에 잘리지 않고 들어가게).
    setEditorStatus(`${editorGameLabel(view.gameId)} · ${reviewSession() ? localEditorSupport.label(state.editorBaseTargetHash) : native ? "원본 언어 유지" : (isPublic||isCleanNightly) ? "공개 패치 해시 일치" : state.editorDisc.srw4Base ? "제4차 연동판 해시 일치" : `개인 BIN · ${isNightly ? nightlyRevisionLabel(nightlyRevisionHash()) : releaseTag(view.baseReleaseId)} 기반`}`);
    selectEditorTab("unit", { render: false });
    updateControls();
    const readyAnnouncement = state.workflowStage === "editor" ? "에디터를 열었습니다." : "게임 파일을 확인했습니다.";
    announce(`${readyAnnouncement} ${editorOriginText() ?? ""}`);
    if (context.carry) void applyCarriedEdits(context.carry,view.sessionToken);
    if (openSaveEditor) void saveEditor.openPrepared(prepareSaveEditorCatalog);
    return;
  }
  if (message.type === "EXPORT_COMPLETE") {
    const upgrade=upgradeSaveJob;
    upgradeSaveJob=null;
    if(upgrade?.context.token===state.editorSessionToken){
      void completeUpgradeSave(message.result,upgrade);
      return;
    }
    finishEditorOperation();
    elements.editorProgressPanel.hidden = true;
    if(mountedSoloEditor()&&optionalFLinked()){
      exportLinkedFromSolo({blob:message.result?.outputBlob,sha256:message.result?.sha256,view:message.result?.view});
      return;
    }
    try {
      installEditorDownload(message.result);
      setEditorStatus(message.result?.safetyWarnings?.length?`수치가 조정된 BIN 준비 완료 · 주의: ${message.result.safetyWarnings.join(' ')}`:"수치가 조정된 BIN 준비 완료 · 공개 릴리스가 아닙니다");
    } catch (error) {
      showEditorError("수정본 다운로드를 준비하지 못했습니다", koreanMessage(error, "결과 파일을 확인하지 못했습니다."));
    }
    updateControls();
  }
}

// 폴더에 패치본과 정품 원본이 함께 있을 때 패치본을 열 수 없는 이유(이전 버전이거나 어느 쪽도 아닌 수정 파일)가 이것이면 정품 원본으로 넘어간다.
const PATCHED_FALLBACK_NOTES = Object.freeze({
  EDITOR_REVISION_OUTDATED: "지원하는 편집 기반보다 이전 버전으로 확인됐습니다.",
  EDITOR_CUSTOM_PROVENANCE: "지원하는 편집 기반으로 확인되지 않은 수정 파일입니다.",
});

// 검사를 마친 보기(view)의 표를 화면 상태에 넣고 세 목록을 그린다. 테스트도 같은 길로 행을 넣는다.
function glyphCharacters(entries){return [...new Set(entries.map(entry=>entry.unicode))].sort().join('');}
function installEditorGlyphs(view){
 state.editorGlyphSource=view.glyphSource??null;state.editorGlyphBaseHash=view.baseTargetSha256??null;
 state.editorGlyphSeed=(view.glyphEntries??[]).map(entry=>({...entry}));state.editorGlyphEntries=[...state.editorGlyphSeed];
 state.editorGlyphMap=new Map([...view.glyphMap??[],...state.editorGlyphSeed.map(entry=>[entry.code,entry.unicode])]);
 state.editorGlyphExplicit='';state.editorGlyphReserved=new Set();state.editorSaveNameTexts=new Map();state.editorGlyphRows=[];
 if(!state.editorGlyphSource)return;
 try{const tools=editorReviewSupport.glyphTools(state.editorGlyphBaseHash),pool=tools.glyphPool(state.editorGlyphSource,{gameId:state.editorGameId,baseSha256:state.editorGlyphBaseHash});
  const characters=glyphCharacters(state.editorGlyphSeed),identities=tools.glyphPoolIdentities(state.editorGameId),identity=identities.get(state.editorGlyphBaseHash);
  state.editorGlyphRows=[{recordIndex:1,name:'추가 글자 · 갈무리11',identity,identityAliases:[...identities.values()].filter(value=>value!==identity),editable:true,characters,original:Object.freeze({characters}),capacity:pool.length}];
 }catch{/* Original-language images have no approved Hangul allocation pool. */}
}
function editorGlyphPlan(overrides=[]){
 const records=new Map();
 for(const row of state.editorWeapons)if(row.name!==row.original?.name)records.set(`weapon:${row.recordIndex}`,row.name);
 for(const row of state.editorScenario.dialogues??[])if(row.pagesJson||row.text!==row.original?.text)records.set(`dialogue:${row.recordIndex}`,row.pagesJson?JSON.parse(row.pagesJson).join(''):row.text);
 for(const row of state.editorScenario.dialogues??[])if(row.afterDialogueJson)records.set(`dialogue:${row.recordIndex}:after`,afterDialogueText(row.afterDialogueJson));
 for(const [owner,text]of state.editorSaveNameTexts)records.set(owner,text);
 let explicit=state.editorGlyphExplicit;
 for(const item of overrides){if(item.kind==='dialogue'&&item.field==='speakerId')continue;if(item.kind==='glyph')explicit=item.text;else if(item.kind==='dialogue'&&item.field==='afterDialogueJson'){const group=state.editorScenario.dialogueSpeakerGroup(item.row);for(const member of group.length?group:[item.row])records.set(`dialogue:${member?.recordIndex}:after`,afterDialogueText(item.text));}else records.set(item.owner??`${item.kind}:${item.row?.recordIndex}`,item.field==='pagesJson'?(item.text?JSON.parse(item.text).join(''):item.row?.text??''):item.text);}
 const texts=[...records.values(),explicit].filter(Boolean);
 if(!state.editorGlyphSource||!state.editorGlyphRows.length)return {entries:state.editorGlyphSeed,glyphMap:new Map(state.editorGlyphMap),fontNotice:''};
 const fixedCharacters=new Set([...explicit]);
 for(const [owner,text]of records)if(owner.startsWith('save:'))for(const ch of text)fixedCharacters.add(ch);
 const fixed=new Map(state.editorGlyphSeed.map(entry=>[entry.code,entry]));
 for(const entry of state.editorGlyphEntries)if(fixedCharacters.has(entry.unicode))fixed.set(entry.code,entry);
 return editorReviewSupport.glyphTools(state.editorGlyphBaseHash).planGlyphAdditions(state.editorGlyphSource,texts,{gameId:state.editorGameId,baseSha256:state.editorGlyphBaseHash,glyphMap:nameMap(state.editorGameId),reservedCodes:state.editorGlyphReserved,existingEntries:[...fixed.values()]});
}
function commitEditorGlyphPlan(plan){
 state.editorGlyphEntries=plan.entries;state.editorGlyphMap.clear();for(const [code,text]of plan.glyphMap)state.editorGlyphMap.set(code,text);
 state.editorGlyphNotice=plan.fontNotice??'';if(state.editorGlyphRows[0])state.editorGlyphRows[0].characters=glyphCharacters(plan.entries);
}
function validateEditorText(kind,row,text,field){
 if(kind==='dialogue'&&field==='speakerId')return validateScenarioDialogueSpeaker(row,text,{speakerOptions:state.editorScenario.dialogueSpeakerOptions??[]});
 try{const plan=editorGlyphPlan([{kind,row,text,field}]);
  if(kind==='dialogue'){
   const options={gameId:state.editorGameId,glyphMap:plan.glyphMap,speakerOptions:state.editorScenario.dialogueSpeakerOptions??[]};
   if(field==='afterDialogueJson'){const group=state.editorScenario.dialogueSpeakerGroup(row);if(!group.length)return {valid:false,message:'대사를 찾을 수 없습니다.'};for(const member of group){const result=validateScenarioAfterDialogue(member,text,options);if(!result.valid)return result;}return validateScenarioAfterDialogue(row,text,options);}
   return (field==='pagesJson'?validateScenarioDialoguePages:validateScenarioDialogueText)(row,text,options);
  }
  if(kind==='glyph')return {valid:true,message:'',bytes:0};
  if(row?.nameEditable!==true)return {valid:false,message:'이 이름은 읽기 전용입니다.'};
  return {valid:true,message:'',bytes:encodeEditorText(text,{gameId:state.editorGameId,maxBytes:32,glyphMap:plan.glyphMap}).length};
 }catch(error){return {valid:false,message:koreanMessage(error,TEXT_REFUSED),bytes:null};}
}
const TEXT_REFUSED='이 글자들은 넣을 수 없습니다. 글자를 줄이거나 다른 글자로 바꿔 주세요.';
function validateEditorTextBatch(texts){try{editorGlyphPlan(texts);return {valid:true};}catch(error){return {valid:false,message:koreanMessage(error,TEXT_REFUSED)};}}
function acceptEditorDialogue(row,text,field){
 const result=validateEditorText('dialogue',row,text,field);if(!result.valid)return result;
 const plan=editorGlyphPlan([{kind:'dialogue',row,text,field}]);commitEditorGlyphPlan(plan);return {...result,addedGlyphs:plan.entries.length};
}
function encodeEditorInput(text,{kind='weapon',maxBytes=32,owner}={}){
 const metrics=editorTextMetrics(text,{gameId:state.editorGameId,kind,glyphMap:state.editorGlyphMap});
 if(metrics.byteLength+1>maxBytes)throw Error(`종료 문자를 포함해 ${maxBytes}바이트까지 입력하세요.`);
 const plan=editorGlyphPlan([{kind,owner,text}]);
 const bytes=encodeEditorText(text,{gameId:state.editorGameId,kind,maxBytes,glyphMap:plan.glyphMap});
 if(owner?.startsWith('save:'))state.editorSaveNameTexts.set(owner,text);
 commitEditorGlyphPlan(plan);
 if(owner?.startsWith('save:'))updateEditorStatus('glyph',state.editorGlyphRows[0]);
 return bytes;
}

function syncAlicePilotView() {
  const enabled=state.editorAliceRows[0]?.enabled===1,source=state.editorAliceSource;
  if(!enabled)aliceCrewEditor.reset();
  const row=state.editorPilots.find(item=>item.recordIndex===399);
  if(source&&row){const next=decorateAlicePilot(source,enabled);for(const key of Object.keys(row))delete row[key];Object.assign(row,next,{aliceCrewEnabled:state.editorAliceRows[0]?.crewEnabled===1});searchTextCache.delete(row);}
  const button=byId('alicePilotToggle');button.hidden=!state.editorAliceRows.length;
  button.textContent=enabled?'ALICE 등록 취소':'ALICE 등록';button.disabled=state.editorBusy;
  // Units that came without her: the pilot tab and the save stage say so. Who
  // declined her here knows.
  byId('aliceOffer').hidden=!aliceMissing();byId('aliceOfferButton').disabled=state.editorBusy;
  syncAliceSaveNote();
}
// The published disc with Fourth's units, joined as it is, gives the published
// linked disc: she rides there.
const aliceComesWithF=()=>optionalFLinked()&&Boolean(state.editorDisc?.srw4Base)&&!countEditorChanges();
function syncAliceSaveNote(){byId('workflowSaveAlice').hidden=!aliceMissing()||state.editorAliceCrewExplicit||aliceComesWithF();}
const aliceMissing=()=>state.editorAliceRows[0]?.enabled===0&&state.editorUnits.some(isAliceUnit);
// Who she rides when the disc is saved: the writer makes the same choice.
function aliceRiders(){
  const row=state.editorAliceRows[0];
  return row?.enabled===1&&row.crewEnabled===1?aliceSeats(state.editorUnits,state.editorAliceSeated):[];
}
// Takes the proposal back once no S or Ex-S of this session is left. A choice on
// the opened disc, or one made here, stays as long as a unit can carry her.
function withdrawAliceProposal(){
  const marker=state.editorAliceConstructionDefault,hasPair=state.editorUnits.some(row=>isAliceUnit(row)&&(!marker||Boolean(row.pendingConstruction)));
  cancelDefaultAlice(state.editorAliceRows[0],marker,{hasPair});
  if(!hasPair)state.editorAliceConstructionDefault=null;
  syncAlicePilotView();
}
function toggleAlicePilot(){
  if(!state.editorSessionToken||state.editorBusy||!state.editorAliceRows.length)return;
  if(!validateEditorForms())return;
  const row=state.editorAliceRows[0];
  if(row.enabled){
    // Cancelled: of a registration made here nothing stays behind as a change.
    if(row.original.enabled)row.enabled=0;else Object.assign(row,row.original);
    state.editorAliceCrewExplicit=true;state.editorAliceConstructionDefault=null;
  }else{row.enabled=1;row.crewEnabled=row.original.enabled?row.original.crewEnabled:Number(state.editorUnits.some(isAliceUnit));}
  refreshEditorAfterPreset();
  if(row.enabled===1){EDITOR_UI.pilot.search.value='ALICE';state.editorSelected.pilot=399;listNeedsBuild.pilot=true;selectEditorTab('pilot');}
}
byId('alicePilotToggle').addEventListener('click',toggleAlicePilot);
byId('aliceOfferButton').addEventListener('click',toggleAlicePilot);
const aliceCrewEditor=createAliceCrewEditor({root:byId('aliceCrewSettings'),getRow:()=>state.editorAliceRows[0],isBusy:()=>state.editorBusy,
 canConnect:()=>state.editorUnits.some(isAliceUnit),getUnits:aliceUnitNames,
 getChoices:()=>[...new Map(state.editorPilots.flatMap(row=>spiritCatalog(row)).filter(e=>e.id>=1&&e.id<=30).map(e=>[e.id,e])).values()].sort((a,b)=>a.id-b.id),
 onInvalid:invalidateEditorDraft,
 onReveal:()=>{selectEditorTab('pilot',{render:false});selectEditorRecord('pilot',399);setEditorPage('pilot','main');editorLayouts.get('pilot')?.schedule();},
 onChange:(row,field)=>{if(field==='crewEnabled')state.editorAliceCrewExplicit=true;syncAlicePilotView();updateEditorStatus('alice',row);}});

function syncExSBeamPoseControls() {
 const row=state.editorBeamRows[0],supported=state.editorBeamSupported&&['srwf-f','srwf-final'].includes(state.editorGameId);
 const eligible=Boolean(row)&&supported&&exSBeamCloneIds(state.editorUnits,state.editorWeapons).length>0;
 const fresh=freshExSBeamCloneIds(state.editorUnits,state.editorWeapons);
 if(row){
  row.editable=eligible||supported&&row.original.enabled===1;row.sourceAvailable=supported;row.canEnable=eligible;row.forcePreset=eligible&&fresh.length>0;
  // Without its cannon the pose goes; with the cannon back it returns, as nothing on the page could turn it on.
  if(!eligible&&row.original.enabled===1){row.withdrawn||=row.enabled===1;row.enabled=0;}
  else if(eligible&&row.withdrawn){row.withdrawn=false;row.enabled=1;}
  if(eligible&&fresh.some(id=>!state.editorBeamSeenFresh.includes(id))&&!state.editorBeamExplicit)row.enabled=1;
  if(!eligible&&row.original.enabled===0){row.enabled=0;state.editorBeamExplicit=false;}
 }
 state.editorBeamSeenFresh=fresh;
 const editable=Boolean(state.editorSessionToken)&&!anyJobBusy()&&row?.editable===true;
 byId('exsBeamPoseToggle').checked=row?.enabled===1;
 byId('exsBeamPoseToggle').disabled=!editable;byId('exsBeamPoseReset').disabled=!editable||!eligible;
 byId('exsBeamPoseStatus').textContent=row?.enabled===1?'ON':'OFF';
 byId('exsBeamPoseStatus').classList.toggle('is-enabled',row?.enabled===1);
 byId('exsBeamPoseUnsupported').hidden=eligible;
 byId('exsBeamPoseUnsupported').textContent=!eligible&&row?.original.enabled===1?'무장 연결이 없어 연출 보정을 OFF로 저장합니다. Ex-S에 4연장빔캐논을 다시 연결하면 켤 수 있습니다.':'Ex-S건담에 독립 4연장빔캐논을 추가하면 사용할 수 있습니다.';
}

function syncCriticalFixControls() {
  const row=state.editorCriticalRows[0];
  const nightly=state.editorProvenance==='nightly-linked';
  const editable=Boolean(state.editorSessionToken)&&!anyJobBusy()&&row?.editable===true&&['srwf-f','srwf-final'].includes(state.editorGameId);
  byId('criticalFixSettings').hidden=nightly&&!row;
  byId('criticalFixHelp').textContent='표시된 보정값을 실제 판정에 적용합니다. 아군·적군 공통.'
    +(nightly&&row?' 설정이 담긴 세이브를 불러오기 전까지의 기본값이며, 불러온 뒤에는 세이브의 설정을 따릅니다. 전투 맵에서 Y+START로 여는 설정에서도 바꿀 수 있습니다.':'');
  byId('criticalFixToggle').checked=criticalFixEnabled()===true;
  byId('criticalFixToggle').disabled=!editable;
  byId('criticalFixReset').disabled=!editable;
  byId('criticalFixStatus').textContent=row?(row.enabled===1?'ON':'OFF'):'확인 불가';
  byId('criticalFixStatus').classList.toggle('is-enabled',criticalFixEnabled()===true);
  byId('criticalFixUnsupported').hidden=Boolean(row);
  renderWeaponCriticalApplied(selectedEditorRow('weapon'));
}

function criticalFixEnabled(){
 const row=state.editorCriticalRows[0];
 return ['srwf-f','srwf-final'].includes(state.editorGameId)&&[0,1].includes(row?.enabled)?row.enabled===1:null;
}

function renderWeaponCriticalApplied(record){
 const output=byId('weaponCriticalActual');
 if(!output)return;
 const stateValue=criticalFixEnabled(),code=record?.statsValid===false?null:record?.critical;
 output.textContent=criticalAppliedText(code,stateValue);
 const values=criticalValues(code,stateValue);
 output.classList.toggle('is-different',values?.actual!==null&&values?.actual!==undefined&&values.display!==values.actual);
 output.dataset.criticalFixState=stateValue===null?'unknown':stateValue?'on':'off';
 output.title=`오류 수정 ${stateValue===null?'상태 미확인':stateValue?'ON':'OFF'} · 무기 보정값이며 최종 크리티컬 발생률이 아닙니다.`;
 output.setAttribute('aria-label',`${output.textContent}. ${output.title}`);
}

function renderWeaponCriticalControl(control,record,value,locked){
 const choices=criticalChoices(value,record?.original?.critical),signature=JSON.stringify(choices);
 if(control.dataset.criticalChoices!==signature){
  control.replaceChildren(...choices.map(choice=>{const option=document.createElement('option');option.value=String(choice.value);option.textContent=choice.label;return option;}));
  control.dataset.criticalChoices=signature;
 }
 control.value=value===null?'':String(value);
 control.disabled=locked||!criticalValues(value);
 renderWeaponCriticalApplied(record);
}

function validCriticalControl(type,control,value,row){
 return type!=='weapon'||control.dataset.editorField!=='critical'
  ||criticalChoices(row?.critical,row?.original?.critical).some(choice=>choice.value===value);
}

function installEditorRows(view) {
  editorNavigationSession = null;
  saveCatalogSnapshot=null;saveCatalogPreparation=null;state.editorSaveCatalogPreparing=false;
  saveInputCatalog=Object.freeze({gameId:view.gameId,units:structuredClone(view.units),savePilotCatalog:structuredClone(view.savePilotCatalog)});
  state.editorFCampaign=view.fCampaign??null;state.editorFCampaignOriginal=Boolean(view.fCampaign);
  state.editorIngame=view.ingame??null;
  fCampaignSourcePanel.restore(state.editorFCampaign);
  clearEditorOwnedDraftMarkers();
  weaponNameControl.reset();
  srw4SourcePanel.reset(view.srw4Installed);state.editorSrw4Connected=false;
  aliceCrewEditor.reset();
  srw4ImportUndo=null;
  state.editorAliceConstructionDefault=null;
  state.editorAliceCrewExplicit=false;
  editorStorageUI.reset(view.storageRecovery?.message);
  state.editorBattleComponentsPending=view.battleComponents?.pending===true||view.aliceFaceRepairPending===true;
  // The F-linked disc ships the Fourth art, so nothing of it is prepared here.
  state.editorBattleComponentsAvailable=!!view.battleComponents||view.linkedDisc===true;
  state.editorCollectionUnlock=state.editorCollectionUnlockOriginal=view.collectionUnlock===true;
  state.editorCollectionRows=view.gameId==='srwf-final'&&!(view.provenanceMode==='nightly-linked'&&!view.nightlyFull)?(view.collections??[collectionEditorRow(state.editorCollectionUnlock)]).map(row=>({...row,original:{...row.original}})):[];
  byId('collectionUnlock').checked=state.editorCollectionUnlock;
  byId('collectionUnlockSettings').hidden=view.gameId!=='srwf-final'||view.provenanceMode==='nightly-linked'&&!view.nightlyFull;
  byId('collectionUnlockNote').textContent=view.linkedDisc===true?'F 연동판은 켜진 상태로 나옵니다. 끄면 게임에서 연 항목만 보입니다. 이미 저장한 기록은 남을 수 있습니다.':'완결편 BIN에 적용 · 해금 후 저장한 기록은 남을 수 있습니다.';
  byId('nightlyLimits').hidden=view.nightlyFull!==true;
  byId('nightlyLimitsText').textContent=nightlyRoomText(view.linkedDisc===true);
  for(const key of OUTPUT_SWITCH_KEYS){
   const source=view.gameId==='srwf-final'&&view[key]?.available===true?view[key]:null;
   state.editorOutputSwitches[key]=source?{enabled:source.enabled===true,original:source.enabled===true}:null;
  }
  byId('titleLogoNote').textContent=view.nightlyFull===true
   ?`v0.4는 보정한 로고가 처음부터 들어 있습니다. 끄면 v0.3의 원래 로고로 돌아갑니다.${view.linkedDisc===true?' 이때 테두리도 빨간색에서 푸른색으로 바뀝니다.':''}`
   :'완결편 BIN에 적용 · 기본은 꺼짐입니다. F 원본 시나리오를 연결하면 그 설정을 따릅니다.';
  // The game's own list leaves the default protagonists out; the v0.4 switch
  // adds them to it.
  byId('dictionaryPortraitLabel').textContent=view.nightlyFull===true?'인물사전에 숨은 주인공 8명 표시':'숨은 주인공 초상·추가 사전 항목 표시';
  byId('dictionaryPortraitNote').textContent=view.nightlyFull!==true?'완결편 BIN에 적용 · 기본은 꺼짐입니다. 저장된 파일럿 자료는 바뀌지 않습니다.'
   :`인물사전 목록 끝에 기본 주인공 8명을 넣고, 목록 맨 앞 내 주인공 항목의 얼굴이 다른 인물로 나오는 것을 바로잡습니다. ${view.linkedDisc===true?'제4차 기체 7종과 ALICE 항목은 이 연동판에 이미 들어 있습니다.'
    :'제4차 기체를 넣은 BIN에서는 로봇대도감에 그 기체도, ALICE를 등록한 BIN에서는 인물사전에 ALICE도 나옵니다. 사전 메뉴가 잠겨 있으면 위의 전체 열람을 함께 켜세요.'}`;
  syncOutputSwitchControls();
  state.editorDebugRows=view.gameId==='srwf-final'&&view.debugEntry?.available===true
    ? (view.debugEntries??[]).map(row=>({...row,original:{...row.original}})) : [];
  // v0.4 has the same correction as a setting inside the game. The switch here
  // sets what that setting starts with.
  state.editorCriticalRows=['srwf-f','srwf-final'].includes(view.gameId)&&view.criticalFix?.available===true
    ? (view.criticalFixes??[]).map(row=>({...row,original:{...row.original}})) : [];
  state.editorBeamRows=['srwf-f','srwf-final'].includes(view.gameId)
    ? (view.exsBeamPoses??[]).map(row=>({...row,original:{...row.original}})) : [];
  state.editorBeamSupported=view.exsBeamPose?.supported===true||view.exsBeamPose?.available===true;
  state.editorBeamExplicit=false;state.editorBeamSeenFresh=[];
  syncCriticalFixControls();
  byId('debugEntrySettings').hidden=state.editorDebugRows.length!==1;
  byId('debugEntry').checked=state.editorDebugRows[0]?.enabled===1;
  byId('debugEntry').disabled=!state.editorSessionToken||state.editorBusy||!state.editorDebugRows.length;
  byId('debugEntryReset').disabled=!state.editorSessionToken||state.editorBusy||!state.editorDebugRows.length;
  elements.miscTabButton.hidden=false;
  elements.miscTabButton.disabled=false;
  elements.miscTabButton.title='';

  unitWeaponEditor.reset();
  state.editorHeroOrigin = null;
  editorSearchTools.reset();
  state.editorUnitAbilityNames = Array.isArray(view.unitAbilityNames) ? view.unitAbilityNames : [];
  state.editorPilotAbilityNames = Array.isArray(view.pilotAbilityNames) ? view.pilotAbilityNames : [];
  state.editorUnits = prepareEditorRows(view.units, "unit");
  const constructionSlots=new Set(view.unitRestorationSlots??[]);
  for(const row of state.editorUnits)row.restorationEligible=constructionSlots.has(row.recordIndex);
  state.editorPilots = prepareEditorRows(view.pilots, "pilot");
  state.editorAliceRows=view.alice?.available?[aliceEditorRow(view.alice)]:[];
  state.editorAliceRecorded=view.alice?.version>=4;
  const sourceAlice=state.editorPilots.find(row=>row.recordIndex===399);
  state.editorAliceSource=sourceAlice?{...sourceAlice,aliceIdentity:false}:null;
  if(view.alice?.enabled&&state.editorAliceSource)Object.assign(state.editorAliceSource,{name:'',shortName:'',statsValid:true,recordKind:'unused-filler',defaultVisible:false,readOnlyReason:'unused-filler',nameStatus:'empty',imageIndex:null,faceId:0});
  // The first S or Ex-S brings ALICE. A disc that came with one and without her
  // stays that way until the player registers her.
  state.editorAliceHeld=state.editorUnits.some(isAliceUnit);
  state.editorAliceSeated=view.alice?.enabled&&view.alice.crew?.enabled?view.alice.crew.unitIds:[];
  syncAlicePilotView();
  syncPilotExpansionBudget(state.editorPilots);
  state.editorWeapons = prepareEditorRows(view.weapons, "weapon");
  syncExSBeamPoseControls();
  const voiceSelect=EDITOR_UI.weapon.form.querySelector('[data-editor-field="voiceType"]');
  if(voiceSelect){voiceSelect.replaceChildren(...Array.from({length:64},(_,id)=>{
    const option=document.createElement('option'),names=[...new Set(state.editorWeapons.filter(row=>row.voiceType===id&&row.name).map(row=>row.name))];
    option.value=String(id);option.textContent=`#${id}${names.length?' · '+names.slice(0,2).join(' / '):' · 참고 무기 없음'}`;
    option.title=`대사 유형 ${id}${names.length?' · '+names.join(' / '):''}`;return option;
  }));}
  state.editorUpgradeCosts = prepareEditorRows(view.upgradeCosts ?? [], "upgrade");
  costEditor.reset();
  state.editorTerrains = prepareEditorRows(view.terrains ?? [], "terrain");
  state.editorRewards = prepareEditorRows(view.rewards ?? [], "reward");
  state.editorPartNames = view.partNames ?? [];
  state.editorSaveTitles = view.saveTitles ?? [];
  state.editorPilotAliases = Array.isArray(view.pilotAliases) ? view.pilotAliases : [];
  state.editorScenario = createScenarioModel(view);
  srw4BaseMapIcons=state.editorScenario.mapIcons;srw4BasePending=state.editorBattleComponentsPending;
  installEditorGlyphs(view);
  terrainEditor.reset();
  rewardEditor.reset();
  scenarioEditor.reset();
  state.showUnused = { unit: false, pilot: false, weapon: false };
  state.editorEditRevision = 0;
  state.editorExportedRevision = 0;
  state.editorChangeCount = 0;
  state.editorSetupOpen = false;
  state.editorSelected = { unit: null, pilot: null, weapon: null };
  state.editorPage = { unit: "main", pilot: "main", weapon: "main" };
  state.editorTab = "unit";
  editorScrollSaved.clear();
  editorChanges.reset();
  elements.workflowEntryDetails.open = false;
  rebuildEditorRowIndex();
  for (const type of EDITOR_TYPES) {
    optionNodes[type].clear();
    EDITOR_UI[type].search.value = "";
    EDITOR_UI[type].panel.dataset.page = "main";
    renderRecordList(type, { build: type === "unit" });
  }
}

// 에디터에서 만든 BIN에 붙일 CUE 트랙 구성. 사용자 폴더의 CUE를 우선하고, 없으면 기반 공개 버전의
// 고정 구성을 쓴다. 어느 쪽이든 읽기만 하며 고정 표에는 쓰지 않는다.
function stockEditorCueTracks(gameId) {
  const profile = [...PINNED_STOCK_PROFILES.values()].find(item => item.gameId === gameId);
  const set = discSetForExpectedSize(profile.size, profile.id);
  let frames = 0;
  const time = value => `${String(Math.floor(value / 4500)).padStart(2,"0")}:${String(Math.floor(value / 75) % 60).padStart(2,"0")}:${String(value % 75).padStart(2,"0")}`;
  const lines = [];
  for (const track of set.tracks) {
    lines.push(`TRACK ${String(track.number).padStart(2,"0")} ${track.mode}`);
    for (const [index, stamp] of track.indexes) {
      const [m, sec, f] = stamp.split(":").map(Number);
      lines.push(`INDEX ${String(index).padStart(2,"0")} ${time(frames + m * 4500 + sec * 75 + f)}`);
    }
    frames += track.size / 2352;
  }
  return Object.freeze(lines);
}

function resolveEditorCueTracks(view, folderTracks) {
  if(view.provenanceMode==="nightly-linked")return soloTargetStem(view.baseTargetSha256)?SOLO_CUE_TRACKS:NIGHTLY_CUE_TRACKS;
  if(view.ingame)return ingameCanonicalTracks(view);
  if(view.fCampaign)return campaignCanonicalTracks(view);
  if (view.baseImageKind === "stock" || view.provenanceMode === "stock") return stockEditorCueTracks(view.gameId);
  if (folderTracks) return Object.freeze([...folderTracks]);
  const pinned = PATCHED_IMAGE_CUE_TRACKS.get(view.baseTargetSha256)
    ?? PATCHED_IMAGE_CUE_TRACKS.get(view.targetHash)
    ?? PATCHED_IMAGE_CUE_TRACKS.get(state.release?.target.sha256)
    ?? (localEditorSupport?.isTarget(view.baseTargetSha256)?PATCHED_IMAGE_CUE_TRACKS.get("0fb10cbf4332f94c865c0e8d0a0c7234f8f6083bdbbb5a06198cebff871d195d"):null);
  return pinned ? Object.freeze([...pinned]) : null;
}

function updateEditorProgress(message) {
  const total = Number.isSafeInteger(message.total) && message.total > 0 ? message.total : 1;
  const processed = Number.isSafeInteger(message.processed) && message.processed >= 0
    ? Math.min(message.processed, total)
    : 0;
  const percent = Math.min(100, Math.floor((processed * 100) / total));
  if (state.editorOperation === "INSPECT" && state.editorInspectContext) {
    const stage = Object.hasOwn(INSPECT_STAGES, message.phase)
      ? INSPECT_STAGES[message.phase]
      : EDITOR_STAGES.inspect;
    showEditorProgress({ ...stage, percent: message.indeterminate === true ? null : percent });
    return;
  }
  if (state.editorOperation === "UPGRADE_DISC") {
    const stage = UPGRADE_STAGES[message.phase === "upgrade-download" ? message.phase : "upgrade-apply"];
    showEditorProgress({ ...stage, percent: message.indeterminate === true ? null : percent });
    return;
  }
  setEditorOutputProgressValue(message.indeterminate === true ? null : percent);
  const phases = {
    compress: ["수정한 게임 데이터를 다시 압축하고 있습니다", "새 게임 데이터가 원래 파일 자리에 들어가는지 확인합니다."],
    "output-hash": ["개인 수정 BIN을 확인하고 있습니다", "수정한 결과 전체의 SHA-256을 계산합니다."],
    "ending-source": ["F 엔딩 영상을 확인하고 있습니다", "F 원본 Track 1을 검사하면서 제작진 영상을 읽습니다."],
    "output-check": ["저장할 BIN을 다시 열어 확인하고 있습니다", "바꾼 값이 파일에 그대로 들어 있는지 대조합니다."],
    "linked-recovery": ["F 연동 BIN을 다시 확인하고 있습니다", "저장을 재개하기 전에 보관한 연동 BIN의 전체 SHA-256을 확인합니다."],
    "srw4-source": ["제4차 ROM을 확인하고 있습니다", "연결한 ROM과 적용할 기체 자료를 검사합니다."],
    "srw4-roster": ["제4차 기체 편성을 적용하고 있습니다", "연동판에 제4차 기체 편성과 지급 조건을 저장합니다."],
    "srw4-output": ["제4차 적용 결과를 확인하고 있습니다", "바뀐 구간을 검수본과 대조합니다."],
    "linked-read": ["F 연동판에 넣을 편집값을 읽고 있습니다", "완결편 편집본과 F 연동 BIN을 비교합니다."],
    "nightly-edits": ["BIN/CUE를 만들고 있습니다", "검증된 F 연동 BIN에 편집값을 반영합니다."],
  };
  const [title, detail] = Object.hasOwn(phases, message.phase)
    ? phases[message.phase]
    : ["수정 데이터를 반영하고 있습니다", "기기 안에서 데이터를 처리합니다."];
  elements.editorProgressTitle.textContent = title;
  elements.editorProgressDetail.textContent = detail;
}

function setEditorOutputProgressValue(percent) {
  if (percent === null) {
    elements.editorProgressBar.removeAttribute("value");
    elements.editorProgressPercent.textContent = "진행 중";
  } else {
    elements.editorProgressBar.value = percent;
    elements.editorProgressPercent.textContent = `${percent}%`;
  }
}

function showEditorOutputProgress(title, detail, percent = null, { inList = false } = {}) {
  placeEditorProgress(inList);
  elements.editorProgressTitle.textContent = title;
  elements.editorProgressDetail.textContent = detail;
  setEditorOutputProgressValue(percent);
  elements.editorProgressPanel.hidden = false;
  elements.editorProgressPanel.setAttribute("aria-busy", "true");
  elements.editorCancelButton.hidden = false;
  elements.editorCancelButton.disabled = false;
}

function finishEditorOperation() {
  // Whatever a stopped job answered, its request is not under way any more.
  if (state.editorCancelJobId !== null && state.editorCancelJobId === state.editorJobId) setEditorStatus("에디터 작업을 중단했습니다.");
  state.editorCancelJobId = null;
  state.editorBusy = false;
  state.editorJobId = null;
  state.editorOperation = null;
  state.editorExportCancelling = false;
  roomChecked?.();
  roomChecked = null;
  placeEditorProgress(false);
  elements.editorProgressPanel.setAttribute("aria-busy", "false");
  elements.editorCancelButton.hidden = true;
  elements.editorCancelButton.disabled = true;
  updateControls();
}

function cancelEditorOperation() {
  if (state.workflowZipController) {
    elements.editorCancelButton.disabled = true;
    state.workflowZipController.abort();
    return;
  }
  if (optionalFJob?.exporting) {
    if (optionalFJob.cancelRequested) return;
    optionalFJob.cancelRequested = true;
    elements.editorCancelButton.disabled = true;
    elements.editorProgressDetail.textContent = "생성을 중단하고 있습니다.";
    optionalFWorker.postMessage({ type: "cancel" });
    return;
  }
  if (!state.editorBusy || !state.editorWorker || !state.editorJobId) return;
  if (state.editorExportCancelling) return;
  if (state.editorOperation === "EXPORT") {
    state.editorExportCancelling = true;
    elements.editorProgressDetail.textContent = "생성을 중단하고 있습니다.";
  }
  state.editorCancelJobId = state.editorJobId;
  elements.editorCancelButton.disabled = true;
  elements.cancelButton.disabled = true;
  elements.cancelButton.textContent = "중단 중…";
  if (state.editorOperation === "UPGRADE_DISC") editorUpgradeRomStatus.textContent = "중단하는 중입니다.";
  setEditorStatus("중단 요청을 보내고 있습니다.");
  state.editorWorker.postMessage({ type: "CANCEL", jobId: state.editorJobId });
}

function handleEditorWorkerCrash(event) {
  const wasBusy = state.editorBusy;
  const operation = state.editorOperation;
  const context = state.editorInspectContext;
  saveNameAuthority?.clear();
  savePilotAuthority?.clear();
  state.editorWorker?.terminate();
  state.editorWorker = null;
  dropEditorSession();
  if (wasBusy) {
    finishEditorOperation();
    elements.editorProgressPanel.hidden = true;
    if (context && operation === "INSPECT") {
      failEditorSource("에디터가 중단되었습니다", koreanMessage(event, "브라우저 작업이 응답하지 않았습니다."));
      return;
    }
    showEditorError("에디터가 중단되었습니다", koreanMessage(event, "브라우저 작업이 응답하지 않았습니다."));
  }
  updateControls();
}

const NO_ROOM = "넣을 자리가 모자랍니다";
const overBy = (details) => (["usedBytes", "limitBytes"].every((key) => Number.isSafeInteger(details?.[key]) && details[key] >= 0) && details.usedBytes > details.limitBytes
  ? ` (${details.usedBytes.toLocaleString("ko-KR")}바이트를 쓰는데 ${details.limitBytes.toLocaleString("ko-KR")}바이트까지 들어가서 ${(details.usedBytes - details.limitBytes).toLocaleString("ko-KR")}바이트 넘습니다)` : "");
// Named by its heading: the panel is the last one of that tab.
const seeLimits = () => (state.editorNightlyFull ? ` 기타 탭의 ‘${byId("nightlyLimitsHeading").textContent}’에서 한도를 볼 수 있습니다.` : "");
// Each refusal for lack of room, as the title and the text of the notice.
const SPACE_REASONS = new Set(["unit-region-capacity", "f-unit-inline-capacity", "final-unit-inline-capacity", "f-inline-aux-capacity", "final-inline-aux-capacity", "stat-window-capacity", "f-cd-transient-tail"]);
function spaceRefusal(code, details) {
  if (code === "EDITOR_BATTLE_COMPONENT_INVALID" && details?.component === "hand-points" && details.reason === "capacity") {
    return [NO_ROOM, `${addedAmounts(["unit"], "추가한 기체")}의 무기 연출 정보가 정해진 자리를 넘었습니다${overBy(details)}. S건담과 Ex-S건담은 다른 기체보다 자리를 훨씬 많이 씁니다. 더 넣은 기체를 줄여 주세요.${seeLimits()} 파일은 만들지 않았습니다.`];
  }
  if (code === "EDITOR_STORAGE_INVALID" && (SPACE_REASONS.has(details?.reason) || Number.isSafeInteger(details?.decodedBytes) && Number.isSafeInteger(details?.maximumBytes))) {
    const size = Number.isSafeInteger(details.decodedBytes) ? { usedBytes: details.decodedBytes, limitBytes: details.maximumBytes } : details;
    return [NO_ROOM, `지금 이 BIN에 넣은 것: ${addedAmounts()}. 모두 같은 자리를 나눠 쓰는데 그 자리를 넘었습니다${overBy(size)}. 이 가운데 일부를 줄인 뒤 다시 저장해 주세요.${seeLimits()} 파일은 만들지 않았습니다.`];
  }
  if (code === "EDITOR_STAT_TABLES_FULL") {
    const who = details ? detailRecordName(details) : null;
    return [NO_ROOM, `F 편이 쓰는 능력치 표에 남은 자리가 없습니다${who ? `(${who}에서 넘쳤습니다)` : ""}. 기체에 추가한 무장이나 파일럿에 늘린 특수능력·정신기를 줄인 뒤 다시 저장해 주세요. 파일은 만들지 않았습니다.`];
  }
  if (code === "EDITOR_GLYPH_POOL_EXHAUSTED") {
    return [NO_ROOM, `${addedAmounts(["glyph"], "새로 만든 글자")}가 글꼴의 빈 자리보다 많습니다. 무기 이름과 대사에서 글꼴에 없는 글자를 줄여 주세요.${seeLimits()} 파일은 만들지 않았습니다.`];
  }
  return null;
}
// 수정한 게임 데이터는 디스크가 그 파일에 이미 내어 준 공간 안에만 들어갈 수 있다. 숫자는 편집 코어가 준다.
function editorGrowthMessage(details) {
  const advice = `수정본은 만들지 않았습니다. 지금 이 BIN에 넣은 것: ${addedAmounts()}. 이 가운데 일부를 줄이거나 바꾼 수치를 원래 값으로 되돌린 뒤 다시 시도해 주세요. 서로 다른 값으로 바꾼 칸이 많을수록 압축한 크기가 늘어납니다.`;
  const needed = details?.packedBytes;
  const allowed = details?.writableBytes;
  if (!Number.isSafeInteger(needed) || !Number.isSafeInteger(allowed) || needed <= allowed) {
    return `수정한 값을 압축하면 게임 데이터 파일의 허용 공간보다 큽니다. ${advice}`;
  }
  const format = (value) => value.toLocaleString("ko-KR");
  return `수정한 값을 압축하면 ${format(needed)}바이트가 되어, 게임 데이터 파일의 허용 공간 ${format(allowed)}바이트를 ${format(needed - allowed)}바이트 넘습니다. ${advice}`;
}

// The room check found a part that is over its limit: the same words as the refusal of the save.
function roomOver(rows) {
  const { id, usedBytes, limitBytes } = rows.find((row) => row.remainingBytes < 0) ?? {};
  return id === "tsr-disk" ? friendlyEditorError("EDITOR_TSR_GROWTH_UNSUPPORTED", "", { packedBytes: usedBytes, writableBytes: limitBytes })
    : friendlyEditorError("EDITOR_STORAGE_INVALID", "", { decodedBytes: usedBytes, maximumBytes: limitBytes });
}

// The copy for an ERROR message of the editor worker; the numbers the worker forwards (how far an export overshoots its
// slot) are what let the message say by how much.
function editorErrorCopy(message) {
  return friendlyEditorError(message.error?.code, message.error?.message, message.error?.details);
}

// 편집 코어와 워커가 내는 모든 EDITOR_* 코드의 안내문. 영어 원문은 화면에 내지 않는다. 새 코드를 추가하면
// 계약 테스트(코드 목록을 소스에서 읽어 이 표와 맞춰 본다)가 이 표에 문구가 없다고 알려 준다.
const EDITOR_ERROR_COPY = Object.freeze({
  EDITOR_CAMPAIGN_TARGET_INVALID: ["이 완결편 기반에는 F를 연결할 수 없습니다", "현재 완결편 파일의 글꼴·대본·실행 코드가 지원하는 기반과 맞지 않습니다. 지원하는 기반에서 편집 내용을 가져와 주세요."],
  EDITOR_SAVE_CATALOG_INVALID: ["세이브에 연결할 게임 정보가 맞지 않습니다", "현재 편집 결과와 세이브용 기체·파일럿 목록이 일치하지 않습니다. 진행 중인 작업을 마친 뒤 다시 연결해 주세요."],
  EDITOR_COLLECTION_UNSUPPORTED: ["도감 해금을 적용할 수 없습니다", "도감 해금 코드가 지원하는 완결편 실행 파일과 다릅니다. 지원하는 최신 한글 패치 기반 BIN을 다시 선택해 주세요."],
  EDITOR_MIGRATION_IDENTITY: ["이전 편집의 항목을 식별할 수 없습니다", "레코드를 구분하는 정보가 없는 예전 형식의 파일이라 다른 버전에는 넣을 수 없습니다. 이 파일을 저장했던 버전에서 불러와 BIN으로 저장한 뒤, 그 BIN을 다시 열어 새 버전으로 옮겨 주세요."],
  EDITOR_ROSTER_LEVEL_INVALID: ["로스터 초기 레벨을 저장할 수 없습니다", "초기 구성·인계를 포함해 확인된 로스터 생성 지점의 초기 레벨만 1~99로 입력할 수 있습니다. 대상 BIN과 로스터 정보를 확인해 주세요."],
  EDITOR_ROSTER_CATALOG_INVALID: ["합류 정보를 해석할 수 없습니다", "시나리오 명령과 원본 참조를 확인하지 못했습니다."],
  EDITOR_DIALOGUE_INVALID: ["대사를 저장할 수 없습니다", "본문의 바이트 한도와 보호 토큰을 확인해 주세요."],
  EDITOR_DIALOGUE_SPEAKERS_INVALID: ["대사 화자를 저장할 수 없습니다", "현재 롬에서 확인된 파일럿 중 원래 표정을 표시할 수 있는 초상화를 선택해 주세요."],
  EDITOR_GLYPH_INVALID: ["추가 글자를 저장할 수 없습니다", "글꼴 데이터가 현재 게임과 맞지 않거나 지원하지 않는 글자입니다."],
  EDITOR_TITLE_LOGO_INVALID: ["타이틀 로고를 적용할 수 없습니다", "로고 데이터가 확인된 원본이나 보정본과 다릅니다. 편집 파일을 보존하고 기반 버전을 확인해 주세요."],
  EDITOR_DICTIONARY_PORTRAIT_INVALID: ["인물사전 초상화를 적용할 수 없습니다", "사전 데이터와 초상화 연결이 확인된 원본이나 보정본과 다릅니다. 편집 파일을 보존하고 기반 버전을 확인해 주세요."],
  EDITOR_DICTIONARY_ADDITIONS_INVALID: ["추가 도감을 적용할 수 없습니다", "추가 기체 또는 인공지능 파일럿의 연결과 도감 데이터가 일치하지 않습니다. 편집 파일을 보존하고 원본 연결 상태를 확인해 주세요."],
  EDITOR_GLYPH_BASE_UNSUPPORTED: ["이 게임 파일은 글자 추가를 지원하지 않습니다", "최신 한글 패치 기반 파일을 선택해 주세요."],
  EDITOR_GLYPH_POOL_EXHAUSTED: ["추가 글자 공간이 부족합니다", "추가한 서로 다른 글자 수를 줄여 주세요. 사용 중인 글자 칸은 덮어쓰지 않습니다."],
  EDITOR_WEAPON_CLONE_INVALID: ["무기를 복제할 수 없습니다", "빈 무기 레코드나 복제 원본이 현재 롬과 맞지 않습니다. 복제한 무기의 이름도 확인해 주세요."],
  EDITOR_CONSTRUCTION_WEAPON_FULL: ["독립 무기 자리가 부족합니다", "스마트건과 인컴을 따로 구성할 빈 무기 레코드가 부족합니다. 기존 무기는 덮어쓰지 않았습니다."],
  EDITOR_BUSY: ["이미 다른 작업이 진행 중입니다", "진행 중인 확인이나 저장이 끝난 뒤 다시 시도해 주세요."],
  EDITOR_JOB_INVALID: ["작업을 시작하지 못했습니다", "페이지를 새로 고친 뒤 처음부터 다시 시도해 주세요."],
  EDITOR_FAILED: ["에디터 작업을 완료하지 못했습니다", "저장된 파일은 없고, 고른 원본도 바뀌지 않았습니다. 마지막에 바꾼 항목을 되돌린 뒤 다시 시도해 주세요. 그래도 안 되면 편집값을 저장해 두고 BIN을 다시 열어 주세요."],
  EDITOR_F_ENDING_SOURCE_INVALID: ["F 원본을 확인하지 못했습니다", "기타 → F 엔딩 제작진에서 선택을 해제한 뒤 F 본편 개정판 B(21M)의 1번 트랙 또는 전체 트랙 합본 BIN을 골라 주세요. 기존 편집 내용은 그대로입니다."],
  EDITOR_IMAGE_F_CREDITS_INVALID: ["F 엔딩 영상을 확인하지 못했습니다", "영상이나 목록이 손상됐습니다. 완결편 원본을 열고 F 원본을 다시 연동해 주세요."],
  EDITOR_IMAGE_INVALID: ["선택한 BIN이 비어 있습니다", "내용이 있는 BIN 파일을 골라 주세요."],
  EDITOR_RELEASE_INVALID: ["공개 버전 정보를 확인할 수 없습니다", "게임과 패치 버전을 다시 고른 뒤 시도해 주세요."],
  EDITOR_GAME_MISMATCH: ["선택한 게임의 디스크가 아닙니다", "위에서 고른 게임과 폴더 안 디스크의 게임이 같은지 확인해 주세요."],
  EDITOR_TARGET_SIZE_MISMATCH: ["BIN 크기가 맞지 않습니다", "위에서 선택한 공개 버전의 BIN을 골라 주세요."],
  EDITOR_TARGET_HASH_MISMATCH: ["공개 패치 BIN이 아닙니다", "선택한 게임·버전의 공개 패치 결과와 전체 SHA-256이 일치하지 않습니다. 원본 게임은 폴더를 고르면 최신 패치를 적용한 뒤 편집할 수 있습니다."],
  EDITOR_REVISION_OUTDATED: ["이전 버전은 편집할 수 없습니다", "원본 게임 또는 최신 공개 패치 기반 BIN/CUE만 사용할 수 있습니다. 원본 폴더를 선택하면 최신 패치를 적용해 에디터를 엽니다."],
  EDITOR_CUSTOM_PROVENANCE: ["확인되지 않은 수정 BIN입니다", "이 브라우저의 에디터 출력 기록 또는 공개 패치와 비교한 편집 영역 검사가 필요합니다. 원본에서 패치를 만들거나, 이 에디터로 만든 BIN/CUE가 든 폴더를 선택해 주세요."],
  EDITOR_STAT_TABLES_INVALID: ["F·완결편 능력치 표를 확인하지 못했습니다", "v0.4가 F 편과 완결편에서 따로 쓰는 능력치 표의 구조가 확인된 형식과 다릅니다. 수정본을 만들지 않았습니다. 최신 v0.4 BIN인지 확인해 주세요."],
  EDITOR_STAT_TABLES_FULL: ["F·완결편 능력치 표에 남은 자리가 없습니다", "늘린 무장·특수능력·정신기 수를 줄인 뒤 다시 저장해 주세요. 수정본은 만들지 않았습니다."],
  SRW4_SOURCE_INVALID: ["제4차 원본을 확인하지 못했습니다", "가져온 제4차 기체·무기를 저장하려면 제4차 원본을 다시 연결해 주세요. 저장에서 빼려면 기타 → 제4차에서 ‘가져오기 취소’를 누르세요."],
  EDITOR_SRW4_MAP_INVALID: ["추가 기체 아이콘을 확인하지 못했습니다", "원본 아이콘이나 저장된 복원 기록이 맞지 않아 편집을 멈췄습니다. 검증된 원본에서 다시 편집해 주세요."],
  EDITOR_SRW4_START_INVALID: ["새 게임 초기 편성을 확인하지 못했습니다", "초기 편성과 추가 기체의 구성이 맞지 않아 저장을 멈췄습니다. 지원되는 완결편 원본에서 다시 연결해 주세요."],
  EDITOR_SRW4_START_ROSTER_INVALID: ["새 게임 등록 구성이 맞지 않습니다", "기본 기체와 변형 연결 또는 초기화 명령을 확인하지 못했습니다. 지원되는 완결편 원본에서 다시 편집해 주세요."],
  EDITOR_SRW4_RETENTION_INVALID: ["후속 편성의 기체 보존을 확인하지 못했습니다", "추가 기체와 후속 편성 명령이 맞지 않아 저장을 멈췄습니다. 지원되는 완결편 원본에서 다시 편집해 주세요."],
  EDITOR_SRW4_DEPARTURE_INVALID: ["파일럿 이탈 시 기체 보존을 확인하지 못했습니다", "추가 기체와 파일럿 이탈 명령이 맞지 않아 저장을 멈췄습니다. 지원되는 완결편 원본에서 다시 편집해 주세요."],
  EDITOR_IMAGE_READ_FAILED: ["BIN을 끝까지 읽지 못했습니다", "파일 접근을 허용하고 다른 앱에서 사용 중이지 않은지 확인해 주세요."],
  EDITOR_ISO_NOT_FOUND: ["디스크의 파일 목록을 찾지 못했습니다", "지원하는 공개 패치 BIN인지 확인해 주세요."],
  EDITOR_ISO_MALFORMED: ["디스크 구조가 올바르지 않습니다", "디스크의 파일 목록이 규칙과 맞지 않아 편집을 멈췄습니다. 공개 패치 BIN이거나 이 에디터로 만든 BIN인지 확인해 주세요."],
  EDITOR_ISO_UNSUPPORTED: ["지원하지 않는 디스크 구조입니다", "이 에디터가 안전하게 다룰 수 없는 디스크 구조라서 편집을 멈췄습니다."],
  EDITOR_MEDIA_NOT_FOUND: ["편집 데이터를 찾지 못했습니다", "그림·시나리오·맵 파일 중 필요한 데이터를 찾지 못했습니다. 지원하는 원본 또는 최신 공개 패치 BIN인지 확인해 주세요."],
  EDITOR_TSR_NOT_FOUND: ["게임 데이터 파일을 찾지 못했습니다", "이 공개 패치 BIN에서는 편집할 게임 데이터 파일의 위치를 찾을 수 없습니다."],
  EDITOR_TSR_AMBIGUOUS: ["게임 데이터 파일이 여러 개입니다", "잘못된 게임 데이터를 만들지 않도록 편집을 멈췄습니다."],
  EDITOR_TSR_SIZE_UNSUPPORTED: ["게임 데이터 크기를 지원하지 않습니다", "선택한 공개 패치 BIN의 게임 데이터 크기가 지원 범위를 벗어납니다."],
  EDITOR_TSR_MALFORMED: ["게임 데이터 형식이 맞지 않습니다", "게임 데이터가 너무 짧거나 손상되어 읽을 수 없습니다."],
  EDITOR_TSR_DECOMPRESS_FAILED: ["게임 데이터 압축을 해석하지 못했습니다", "공개 패치 BIN의 게임 데이터가 지원하는 형식인지 확인해 주세요."],
  EDITOR_TSR_STRUCTURE_UNSUPPORTED: ["게임 데이터 형식이 맞지 않습니다", "선택한 이미지의 기체·파일럿·무기 표 구조를 안전하게 해석하지 못했습니다."],
  EDITOR_TSR_COMPRESS_FAILED: ["수정 데이터를 압축하지 못했습니다", "수정한 게임 데이터의 크기가 지원 범위를 벗어났습니다. 수정본은 만들지 않았습니다."],
  EDITOR_TSR_ROUNDTRIP_FAILED: ["수정 데이터 압축 확인에 실패했습니다", "결과를 저장하지 않았습니다. 다른 값으로 다시 시도해 주세요."],
  EDITOR_TSR_GROWTH_UNSUPPORTED: ["수정 데이터가 원래 공간보다 큽니다", null],
  EDITOR_TSR_REFERENCE_REQUIRED: ["편집 전 기준 BIN이 필요합니다", "이 편집본의 기존 데이터와 시나리오 배치를 확인하려면 같은 게임·버전·글꼴의 편집 전 BIN을 선택해 주세요. 파일은 기기 안에서만 확인합니다."],
  EDITOR_TSR_REFERENCE_MISMATCH: ["기준 BIN이 일치하지 않습니다", "이 편집본과 같은 게임·버전·글꼴의 편집 전 BIN을 다시 선택해 주세요."],
  EDITOR_PRIVATE_VARIANT_MISMATCH: ["검수 글꼴과 BIN이 다릅니다", "선택한 a·b·c 글꼴에 해당하는 v0.4 검수 BIN을 선택해 주세요."],
  EDITOR_LOADOUT_INVALID: ["기체 무장 교체를 적용할 수 없습니다", "기존 무장 칸과 무기 번호를 확인해 주세요. 읽을 수 없는 무장 목록은 변경할 수 없습니다."],
  EDITOR_WEAPON_NAME_INVALID: ["무기 이름을 저장할 수 없습니다", "편집 가능한 무기와 현재 글꼴에 있는 글자인지 확인해 주세요. 이름이 허용 길이를 넘거나 확장 데이터가 손상되면 저장할 수 없습니다."],
  EDITOR_UI_LABEL_INVALID: ["전투 표시 문구가 원본과 다릅니다", "전투 표시 문구가 확인된 공개 패치와 달라 수정본을 만들지 않았습니다. 원본에서 최신 패치를 다시 만든 뒤 편집 내용을 가져와 주세요."],
  EDITOR_UNIT_RESTORATION_INVALID: ["미사용 기체를 추가할 수 없습니다", "추가할 기체의 빈 슬롯과 무장 구성을 확인해 주세요. 현재 이미지와 맞지 않거나 손상된 복원 데이터는 적용할 수 없습니다."],
  EDITOR_UNIT_UPGRADE_INVALID: ["추가 기체를 갱신할 수 없습니다", "비교 창을 다시 열어 갱신할 항목과 기존 무장 수를 확인해 주세요. 변경 전 값이 맞는 항목만 적용할 수 있습니다."],
  EDITOR_BATTLE_COMPONENT_INVALID: ["전투 데이터를 확인하지 못했습니다", "기체 그림·무기 부착 좌표·연출 데이터 검사에 실패했습니다. 파일에는 변경을 적용하지 않았습니다."],
  EDITOR_CRITICAL_FIX_UNSUPPORTED: ["크리티컬 보정 오류 수정을 적용할 수 없습니다", "이 이미지의 크리티컬 판정 코드를 확인하지 못했습니다. 지원하는 원본이나 최신 공개 패치에서 다시 편집해 주세요."],
  EDITOR_DEBUG_ENTRY_UNSUPPORTED: ["디버그 메뉴를 적용할 수 없습니다", "이 기반 이미지의 디버그 메뉴 실행 코드를 확인하지 못했습니다. 지원하는 원본이나 최신 공개 패치에서 다시 편집해 주세요."],
  EDITOR_MAP_ICON_PACKED_INVALID: ["기체 아이콘 압축을 확인하지 못했습니다", "아이콘 압축 데이터의 원본 복원이나 저장 공간 확인에 실패했습니다. 기존 파일은 변경하지 않았습니다."],
  EDITOR_MAP_ICON_PATCH_INVALID: ["기체 아이콘을 적용할 수 없습니다", "검증한 원본 자료와 아이콘·기체 연결이 맞는지 확인해 주세요. 사용 중인 그림이나 팔레트를 덮어쓰는 변경은 저장하지 않습니다."],
  EDITOR_MAP_ICON_UNIT_INVALID: ["기체 아이콘 연결이 맞지 않습니다", "선택한 기체의 현재 아이콘 번호와 독립된 데이터 자리인지 확인해 주세요. 다른 기체까지 함께 바뀌는 연결은 적용하지 않습니다."],
  EDITOR_AIRCRAFT_GRAPHIC_COLLISION: ["기체 그림 자리가 겹칩니다", "추가하려는 두 기체가 같은 전투 그림 자리를 사용합니다. 겹치는 구성을 하나 취소한 뒤 다시 적용해 주세요."],
  EDITOR_ALICE_INVALID: ["ALICE를 저장하지 못했습니다", "ALICE를 태울 기체나 ALICE의 얼굴·정신기 정보를 이 BIN에서 확인하지 못했습니다. 파일은 만들지 않았습니다. 파일럿 탭에서 ALICE 등록을 취소하고 저장하거나, BIN을 다시 열어 처음부터 시도해 주세요."],
  EDITOR_ALICE_F_INVALID: ["F 앨리스 구성을 확인할 수 없습니다", "F 앨리스 출력은 검증한 최신 F v0.5 a/b/c의 리비전 1 구성에서만 만듭니다. 설치 상태·데이터·시나리오 구성이 맞지 않으면 수정본을 만들지 않습니다."],
  EDITOR_ALICE_F_DEPARTURE_INVALID: ["F 출격 이탈 데이터를 확인할 수 없습니다", "F용 앨리스의 출격·이탈 데이터 구조가 확인된 상태와 다릅니다. 수정본을 만들지 않았습니다."],
  EDITOR_ALICE_F_FIRST_CLEAR_INVALID: ["F 첫 클리어 구성을 확인할 수 없습니다", "F의 두 경로와 일곱 정의로 짝지은 첫 클리어 구성이 맞지 않거나 다른 스토리 편집과 충돌합니다. 충돌한 편집은 버리지 않고 수정본 생성을 멈춥니다."],
  EDITOR_ALICE_F_SCENARIO_INVALID: ["F 시나리오 데이터를 확인할 수 없습니다", "F용 앨리스의 시나리오 데이터 구조가 확인된 상태와 다릅니다. 수정본을 만들지 않았습니다."],
  EDITOR_TSR_TAIL_FOREIGN: ["게임 데이터 뒤의 여백이 원본과 다릅니다", "수정본의 게임 데이터 뒤 공간에 0도 아니고 공개 패치에서 남은 값도 아닌 바이트가 있어 열지 않았습니다. 원본에서 최신 패치를 다시 만들어 주세요."],
  EDITOR_SECTOR_CHECKSUM: ["디스크 섹터 검증에 실패했습니다", "원본 이미지의 섹터 무결성을 확인할 수 없어 수정본을 만들지 않았습니다."],
  EDITOR_SECTOR_UNSUPPORTED: ["지원하지 않는 섹터 형식입니다", "게임 데이터가 지원하는 데이터 섹터 형식인지 확인하지 못했습니다. 지원하는 원본 또는 최신 공개 패치 BIN인지 확인해 주세요."],
  EDITOR_ECC_INTERNAL: ["섹터 검사값을 만들지 못했습니다", "수정본의 디스크 섹터 검사값을 계산하는 중 문제가 생겨 결과를 만들지 않았습니다."],
  EDITOR_DATA_MALFORMED: ["데이터 위치가 올바르지 않습니다", "디스크 안에서 데이터 위치를 확인할 수 없어 수정본을 만들지 않았습니다."],
  EDITOR_EDIT_INVALID: ["수정 요청을 받아들일 수 없습니다", "고친 내용이 현재 열린 데이터와 맞지 않거나 읽기 전용 레코드를 바꾸려 해서 수정본을 만들지 않았습니다. 읽기 전용 레코드는 목록에서 이유가 안내됩니다. 디스크를 다시 열어 처음부터 시도해 주세요."],
  EDITOR_VALUE_OUT_OF_RANGE: ["허용 범위를 벗어난 값이 있습니다", "저장할 수 없는 크기의 값이 있어 수정본을 만들지 않았습니다. 지형 적응도는 A~E에 해당하는 0~4만 저장할 수 있고, 게임 화면에 숫자로 나오는 칸은 그 칸 폭을 넘을 수 없습니다(EN·운동성·한계반응·소비 EN 999, 이동력·사거리 99, 공격력 9999, 명중 보정 −99~99). 넘으면 숫자가 깨지거나, v0.3에서는 게임이 멈추고 세이브가 지워질 수 있습니다. 다른 칸도 칸마다 정해진 범위 안이어야 합니다. 값을 확인한 뒤 다시 시도해 주세요."],
  EDITOR_PREVIEW_INVALID: ["그림을 불러오지 못했습니다", "선택한 항목의 그림 정보를 확인할 수 없습니다. 다른 항목을 골랐다가 다시 선택해 주세요."],
  EDITOR_OUTPUT_INTERNAL: ["만든 이미지 확인에 실패했습니다", "수정본을 다시 읽어 확인하는 단계에서 문제가 생겨 결과를 제공하지 않았습니다. 디스크를 다시 열어 처음부터 시도해 주세요."],
  EDITOR_OUTPUT_CHECK_FAILED: ["편집을 저장하지 않았습니다", "만든 BIN을 다시 열어 확인하는 단계를 통과하지 못했습니다."],
  EDITOR_STORAGE_INVALID: ["편집 데이터를 안전하게 저장할 수 없습니다", "추가한 기체·무기·무장이나 바꾼 이름을 게임 데이터에 넣지 못했습니다. 마지막에 추가한 것부터 줄인 뒤 다시 저장해 주세요. 파일은 만들지 않았습니다."],
  EDITOR_EXPORT_SAFETY_INVALID: ["편집 내용을 확인하지 못했습니다", "지금 연 디스크와 편집 내용이 맞지 않아 저장하지 않았습니다. 편집값을 저장해 두고 BIN을 다시 열어 주세요."],
  EDITOR_OUTPUT_STORAGE_INVALID: ["만든 BIN의 자리를 확인하지 못했습니다", "바뀐 데이터가 들어갈 자리를 다시 확인하지 못해 새 파일을 만들지 않았습니다. 앞서 받은 파일은 그대로입니다. 마지막에 추가한 항목을 줄인 뒤 다시 저장해 주세요."],
  EDITOR_OUTPUT_RECEIPT_INVALID: ["만든 BIN을 확인하지 못했습니다", "만든 파일의 검사값이 맞지 않아 내려받기를 준비하지 않았습니다. BIN을 다시 열어 저장해 주세요."],
  EDITOR_OUTPUT_ALLOCATION_INVALID: ["바뀐 데이터의 자리가 겹칩니다", "기체·시나리오·전투 데이터가 서로 같은 자리를 쓰게 되어 파일을 만들지 않았습니다. 마지막에 바꾼 항목을 되돌리고 다시 저장해 주세요."],
  EDITOR_OUTPUT_STRUCTURE_INVALID: ["만든 게임 데이터를 확인하지 못했습니다", "기체·파일럿·무기의 연결이 맞지 않아 파일을 만들지 않았습니다. 마지막에 바꾼 기체·무기를 되돌리고 다시 저장해 주세요."],
  EDITOR_SESSION_MISSING: ["에디터 세션이 만료되었습니다", "디스크를 다시 열어 주세요."],
  EDITOR_COST_INVALID: ["개조 비용을 저장할 수 없습니다", "금액 범위와 입력 단위를 확인하세요."],
  EDITOR_TERRAIN_INVALID: ["지형 효과를 반영할 수 없습니다", "명중·방어 보정은 -100~100, HP·EN 회복은 0~100의 정수여야 합니다. 지형 표의 구조도 확인해주세요."],
  EDITOR_REWARD_INVALID: ["격추 보상을 반영할 수 없습니다", "파츠와 확률을 확인해주세요. 확률 합계는 100% 이하여야 하며, 보상 표의 항목 수는 유지해야 합니다."],
  EDITOR_REQUEST_INVALID: ["시나리오 수정 요청이 올바르지 않습니다", "현재 열린 맵과 기체 배치에 맞는 수정값인지 확인해주세요."],
  EDITOR_SCENARIO_INVALID: ["시나리오 데이터를 해석하지 못했습니다", "지원하는 원본 또는 최신 공개 패치 기반 BIN인지 확인해주세요. 시나리오의 구조와 공유 관계는 유지해야 합니다."],
  EDITOR_DEPLOYMENT_INVALID: ["기체·이벤트 편집값을 반영할 수 없습니다", "좌표는 해당 맵 안에, 턴 조건은 1~99 안에 있어야 합니다. 확인된 등장 좌표·격추 보상·턴 비교값만 수정할 수 있습니다."],
  EDITOR_EVENT_CRITERIA_INVALID: ["사건 조건을 반영할 수 없습니다", "확인된 사건에 턴 조건을 1~99로 입력해주세요. 조건은 최대 3개이며 모두 충족 또는 하나라도 충족으로 조합합니다."],
  EDITOR_EVENT_PHASE_INVALID: ["사건의 페이즈를 바꿀 수 없습니다", "확인된 완결편 사건에서 아군 시작 또는 적군 시작을 선택해주세요. 아군 시작은 2~99턴의 같음 조건 한 개만 지원합니다."],
  EDITOR_OBJECTIVE_INVALID: ["작전 목적 조건을 반영할 수 없습니다", "지원하는 목적 구조와 0~98의 추가 턴 제한인지 확인해주세요. 저장된 목적 코드나 문구가 달라진 BIN은 열 수 없습니다."],
  EDITOR_REINFORCEMENT_INVALID: ["새 증원을 반영할 수 없습니다", "지원하는 파일럿·기체·레벨과 발동·등장 좌표인지 확인해주세요. 저장된 생성 코드나 행동 참조가 달라진 이미지는 열 수 없습니다."],
  EDITOR_REINFORCEMENT_OBJECTIVE_CONFLICT: ["증원과 승패 조건이 충돌합니다", "현재는 같은 시나리오에서 새 증원과 승패 조건·제한 턴 변경을 함께 저장할 수 없습니다. 둘 중 하나를 원복해주세요."],
  EDITOR_REINFORCEMENT_PAIR_INVALID: ["증원 대상을 사용할 수 없습니다", "선택한 파일럿과 기체가 이 시나리오에서 지원되는지 확인해주세요. 사용 불가 대상은 선택 목록의 안내를 확인해주세요."],
  EDITOR_SPAWN_CAPACITY_INVALID: ["증원 실행 코드를 확인할 수 없습니다", "증원 실행 코드가 지원하는 원본과 다르거나 일부만 적용되어 있습니다. 지원하는 롬을 다시 열어 편집해주세요."],
  EDITOR_UNIT_REWARD_INVALID: ["기체 입수 설정을 반영할 수 없습니다", "선택한 기체와 입수 조건이 지원되는지 확인해주세요. 원래 사건 구조가 다른 시나리오에는 적용할 수 없습니다."],
  EDITOR_MAP_INVALID: ["맵 타일을 반영할 수 없습니다", "해당 맵의 범위와 그래픽 묶음에 맞는 타일인지 확인해주세요."],
  EDITOR_SCENARIO_RUNTIME_CAPACITY: ["시나리오 실행 공간이 부족합니다", "수정한 시나리오가 게임의 실행 공간을 넘습니다. 변경을 줄여 다시 저장해주세요. 이 상태에서는 파일을 내보내지 않습니다."],
  EDITOR_SCENARIO_GROWTH_UNSUPPORTED: ["시나리오가 원래 공간에 들어가지 않습니다", "압축한 수정 내용이 해당 시나리오의 공간보다 큽니다. 변경을 줄여 다시 저장해주세요."],
  EDITOR_MAP_GROWTH_UNSUPPORTED: ["맵이 원래 공간에 들어가지 않습니다", "압축한 수정 타일이 해당 맵의 공간보다 큽니다. 변경을 줄여 다시 저장해주세요."],
});
// The v0.4 workers write these sentences for the screen, in Korean and with the
// reason in them. Only their titles are kept here.
const NIGHTLY_ERROR_COPY = Object.freeze({
  NIGHTLY_EDITOR_FAILED: ["v0.4 편집 작업을 완료하지 못했습니다", "저장된 파일은 없고, 고른 원본도 바뀌지 않았습니다. 파일을 다시 골라 처음부터 시도해 주세요."],
  NIGHTLY_BUILD_UNSUPPORTED: ["지원하지 않는 v0.4 빌드입니다", "정품 원본 폴더를 골라 최신 v0.4를 새로 만들어 주세요."],
  NIGHTLY_BASE_UNKNOWN: ["확인되지 않은 v0.4 BIN입니다", "이 에디터로 만든 v0.4 BIN이거나 편집하지 않은 v0.4 BIN인지 확인해 주세요."],
  NIGHTLY_RECONSTRUCTION_MISMATCH: ["공개된 v0.4 BIN으로 확인되지 않습니다", "공개된 v0.4 빌드이거나 거기서 수치만 바꾼 BIN이어야 합니다. 다른 도구로 고쳤거나 파일이 손상됐을 수 있습니다. 저장했을 때의 BIN을 그대로 골라 주세요."],
  NIGHTLY_MIGRATION_BLOCKED: ["편집값을 옮기지 못했습니다", "편집값을 새 빌드에서 확인하지 못했습니다. 원본 BIN은 그대로입니다."],
  NIGHTLY_MIGRATION_READ_FAILED: ["파일을 읽지 못했습니다", "저장 장치 연결을 확인하고 파일을 다시 골라 주세요. 원본 BIN은 그대로입니다."],
  EDITOR_LINKED_UNSUPPORTED: ["F 연동판에는 넣을 수 없는 변경이 있습니다", "해당 변경을 되돌리거나 완결편 단독으로 저장해 주세요."],
});
const EDITOR_ERROR_FALLBACK = Object.freeze(["에디터 작업을 완료하지 못했습니다", "저장된 파일은 없고, 고른 원본도 바뀌지 않았습니다. 마지막에 바꾼 항목을 되돌린 뒤 다시 시도해 주세요. 그래도 안 되면 편집값을 저장해 두고 BIN을 다시 열어 주세요."]);

// `fallback`(워커가 보낸 영어 문장)은 받아도 화면에 쓰지 않는다. 모르는 코드도 한국어 문구로 막는다.
function friendlyEditorError(code, _fallback = "", details = null) {
  if(Object.hasOwn(NIGHTLY_ERROR_COPY,code)||/^NIGHTLY_[A-Z_]+$/.test(code??"")){
    const [title,message]=NIGHTLY_ERROR_COPY[code]??NIGHTLY_ERROR_COPY.NIGHTLY_EDITOR_FAILED;
    return Object.freeze({title,message:/[가-힣]/.test(_fallback)?_fallback:message});
  }
  const room=spaceRefusal(code,details);
  if(room)return Object.freeze({title:room[0],message:room[1]});
  const entry = Object.hasOwn(EDITOR_ERROR_COPY, code) ? EDITOR_ERROR_COPY[code] : EDITOR_ERROR_FALLBACK;
  const [title, message] = entry;
  const specific = code === "EDITOR_EDIT_INVALID" || code === "EDITOR_VALUE_OUT_OF_RANGE"
    ? editorDetailMessage(details)
    : null;
  const attachment=code==='EDITOR_BATTLE_COMPONENT_INVALID'&&details?.component==='hand-points'
    ?details.reason==='source-mismatch'
      ?'무기 부착 좌표의 기준 데이터를 지원하는 원본과 대조하지 못했습니다. 파일에는 변경을 적용하지 않았습니다.'
      :'무기 부착 좌표의 표·연결·복원 기록이 지원하는 구조와 일치하지 않습니다. 파일에는 변경을 적용하지 않았습니다.'
    :null;
  const unitNumbers=code==='EDITOR_UNIT_RESTORATION_INVALID'&&details?.reason==='filler-donor'?UNIT_NUMBERS_USED:null;
  const fStorage=code==='EDITOR_GLYPH_INVALID'&&details?.reason==='f-cd-transient-tail'
    ?'이 F에는 새로 만든 글자를 더 넣을 자리가 없습니다. 이름과 대사에서 글꼴에 없는 글자를 줄여 주세요. 파일은 만들지 않았습니다.':code==='EDITOR_STORAGE_INVALID'&&details?.reason==='f-installer-overwrite'
    ?'F를 처음 켤 때 원래 값으로 돌아가는 항목이라 저장할 수 없습니다. 파일은 만들지 않았습니다.':null;
  return Object.freeze({
    title,
    message: code === "EDITOR_TSR_GROWTH_UNSUPPORTED" ? editorGrowthMessage(details)
      : code === "EDITOR_OUTPUT_CHECK_FAILED" ? editorOutputCheckMessage(details) : attachment ?? fStorage ?? unitNumbers ?? specific ?? message,
  });
}

// 만든 파일을 다시 열어 보고 내주지 않은 경우. 무엇이 어긋났는지와 이어서 할 일을 말한다.
function editorOutputCheckMessage(details) {
  const who = details?.reason === "missing" ? detailRecordName(details) : null;
  // The file did not open at all: that names no edit, so the first thing to try is making it again.
  if (details?.reason === "unreadable") {
    // The browser refused the memory the check asked for: nothing is wrong with the edits or the file.
    if (details.cause === "RangeError") return "기기 메모리가 모자라 만든 BIN을 다시 열어 확인하지 못했습니다. 그래서 BIN은 드리지 않았고, 화면의 편집값은 그대로 남아 있습니다. 다른 탭과 앱을 닫고 ‘BIN/CUE 만들기’를 다시 눌러 주세요. 그래도 안 되면 ‘편집값 저장’으로 편집을 보관한 뒤 PC에서 불러와 저장해 주세요.";
    const mark = typeof details.cause === "string" && details.cause ? ` (확인 표지 ${details.cause})` : "";
    return `만든 BIN을 다시 열어 확인하는 단계를 마치지 못했습니다${mark}. 그래서 BIN은 드리지 않았고, 화면의 편집값은 그대로 남아 있습니다. 먼저 ‘BIN/CUE 만들기’를 한 번 더 눌러 주세요. 다른 앱으로 넘어가지 말고 화면을 켜 둔 채 기다리면 도움이 됩니다. 같은 안내가 또 나오면 마지막에 바꾼 항목부터 원래 값으로 되돌린 뒤 다시 저장해 주세요. 지금까지의 편집은 ‘편집값 저장’으로 보관할 수 있습니다.`;
  }
  const cause = details?.reason === "unasked" ? "바꾸지 않은 값이 만든 BIN에서 달라졌습니다."
    : who ? `${who}의 변경이 만든 BIN에서 그대로 읽히지 않았습니다.`
    : details?.reason === "missing" ? "바꾼 값 일부가 만든 BIN에서 그대로 읽히지 않았습니다."
      : "만든 BIN이 에디터에서 다시 열리지 않았습니다.";
  return `${cause} 그래서 BIN은 드리지 않았고, 화면의 편집값은 그대로 남아 있습니다. ${who ? "이 항목이나 " : ""}마지막에 바꾼 항목부터 원래 값으로 되돌린 뒤 다시 저장해 주세요. 지금까지의 편집은 ‘편집값 저장’으로 보관할 수 있습니다.`;
}

const DETAIL_KIND_NOUN = Object.freeze({ unit: "기체", pilot: "파일럿", weapon: "무기" });
const TERRAIN_FIELDS = new Set(["ground", "sea", "air", "space"]);

function detailRecordName(details) {
  const noun = DETAIL_KIND_NOUN[details.kind];
  if (!noun || !Number.isSafeInteger(details.recordIndex)) return null;
  const row = rowIndexMaps[details.kind]?.get(details.recordIndex);
  return `${noun} #${details.recordIndex}${row ? `(${editorRowName(row)})` : ""}`;
}

// 저장 단계가 거부한 이유를 어느 레코드의 어느 칸인지까지 말한다. 필요한 숫자가 오지 않으면 null(일반 안내문을 쓴다).
// 워커는 kind·field·reason·cause 네 키의 짧은 표지와 정수만 보낸다. 영어 문장은 오지도 않고 쓰지도 않는다.
function editorDetailMessage(details) {
  if (!details || typeof details !== "object") return null;
  const who = detailRecordName(details);
  const subject = who ? `${who}의 ` : "";
  const integer = (key) => (Number.isSafeInteger(details[key]) ? details[key] : null);
  const tail = " 수정본은 만들지 않았습니다.";
  if (details.reason === "locked-ability") return `${subject}게임 구조에 연결된 특수능력은 바꾸거나 숨길 수 없습니다.${tail}`;
  if (details.reason === "read-only") {
    const table = details.field === "spirits" && Object.hasOwn(SPIRIT_REASON_COPY, details.cause) ? SPIRIT_REASON_COPY : SKILL_REASON_COPY;
    const cause = Object.hasOwn(table, details.cause) ? `${table[details.cause]} ` : "";
    return `${who ?? "선택한 레코드"}는 ${cause}읽기 전용이라 바꿀 수 없습니다.${tail}`;
  }
  if (details.reason === "reads-as-template") {
    return `${subject}수치와 목록을 이대로 저장하면 머리부 없는 목록 템플릿처럼 읽히게 됩니다. 값을 조금 바꿔 주세요.${tail}`;
  }
  if (details.field === "spirits") {
    const note = " 정신커맨드 칸에서 고쳐 주세요.";
    switch (details.reason) {
      case "capacity":
        if (integer("capacity") === null || integer("requested") === null) return null;
        return `${subject}정신커맨드와 특수능력이 함께 쓰는 자리를 넘었습니다. 이 기록에는 모두 ${details.capacity}칸이 있는데 ${details.requested}칸을 쓰려 했습니다.${tail}${note}`;
      case "spirit-slots":
        if (integer("limit") === null) return null;
        return `${subject}정신커맨드는 ${details.limit}칸까지입니다.${tail}${note}`;
      case "spirit-id":
        if (integer("spiritId") === null || integer("minimum") === null || integer("maximum") === null) return null;
        return `${details.spiritId}번은 넣을 수 없는 정신커맨드 번호입니다(${details.minimum}~${details.maximum}번만 쓸 수 있습니다).${tail}${note}`;
      case "spirit-level":
        if (integer("minimum") === null || integer("maximum") === null) return null;
        return `새로 넣거나 바꾼 정신커맨드 습득 레벨은 ${details.minimum}~${details.maximum}이어야 합니다${integer("level") === null ? "" : `(지금 ${details.level})`}.${tail}${note}`;
      case "duplicate-spirit":
        return `${subject}정신커맨드 목록에 같은 정신커맨드${integer("spiritId") === null ? "" : `(번호 ${details.spiritId})`}가 원래보다 많이 들어 있습니다.${tail}${note}`;
      case "event-gated":
        return `${subject}이벤트 조건이 붙은 정신커맨드는 원래 칸에 그대로 두어야 합니다.${tail}${note}`;
      case "spirit-minimum":
        if (integer("minimum") === null) return null;
        return `${subject}정신커맨드를 ${details.minimum}개 이상 남겨야 합니다.${tail}${note}`;
      case "byte-value":
        return `정신커맨드 번호와 습득 레벨은 0~255의 정수여야 합니다.${tail}${note}`;
      default:
        return null;
    }
  }
  if (details.field === "specialAbilities") {
    const note = " 특수능력 편집 창에서 목록을 고쳐 주세요.";
    switch (details.reason) {
      case "capacity":
        if (integer("capacity") === null || integer("requested") === null) return null;
        return `${subject}특수능력이 들어갈 자리를 넘었습니다. 이 레코드에는 최대 ${details.capacity}개가 들어가는데 ${details.requested}개를 넣으려 했습니다.${tail}${note}`;
      case "too-many-skills":
        if (integer("consumers") === null || integer("limit") === null) return null;
        return `${subject}특수능력이 서로 다른 ${details.consumers}가지입니다. 한 파일럿이 동시에 쓰는 능력은 ${details.limit}가지까지(같은 계열은 하나)입니다.${tail}${note}`;
      case "duplicate-skill":
        return `${subject}특수능력 목록에 같은 능력${integer("skillId") === null ? "" : `(번호 ${details.skillId})`}이 두 번 들어 있습니다.${tail}${note}`;
      case "skill-id":
        if (integer("skillId") === null || integer("minimum") === null || integer("maximum") === null) return null;
        return `${details.skillId}번은 이 게임에서 쓸 수 없는 특수능력 번호입니다(${details.minimum}~${details.maximum}번만 쓸 수 있습니다).${tail}${note}`;
      case "skill-level":
        if (integer("minimum") === null || integer("maximum") === null) return null;
        return `새로 넣거나 바꾼 습득 레벨은 ${details.minimum}~${details.maximum}이어야 합니다${integer("level") === null ? "" : `(지금 ${details.level})`}.${tail}${note}`;
      case "byte-value":
        return `특수능력 번호와 습득 레벨은 0~255의 정수여야 합니다.${tail}${note}`;
      default:
        return null;
    }
  }
  if (details.field === "ammo" && details.reason === "no-ammo-counter") {
    return `${subject}탄수는 바꿀 수 없습니다. 탄수를 세지 않는 무기(EN을 쓰거나 제한 없음)라서 0으로 둡니다.${tail}`;
  }
  if (details.field === "ammo" && details.reason === "ammo-counter-required" && integer("minimum") !== null && integer("maximum") !== null) {
    return `${subject}탄수는 ${details.minimum}~${details.maximum}이어야 합니다. 0으로 바꾸면 이 무기를 쓸 수 없게 됩니다.${tail}`;
  }
  if (details.field === "requiredSkill" && details.reason === "skill-not-allowed") {
    return `${subject}필요 기능은 없음, 뉴타입·성전사 레벨, 번호 78 이후의 단일 능력 중에서만 고를 수 있습니다.${tail}`;
  }
  if (EDITOR_FLAG_FIELDS.has(details.field)) {
    return `${subject}${editorFieldLabel(details.field)}은 있음 또는 없음만 저장할 수 있습니다.${tail}`;
  }
  if (typeof details.field === "string" && integer("minimum") !== null && integer("maximum") !== null) {
    if (TERRAIN_FIELDS.has(details.field) || details.field === "terrain") {
      return `${subject}지형 적응도는 A~E에 해당하는 ${details.minimum}~${details.maximum}만 저장할 수 있습니다(무기는 칸마다 A~-).${tail}`;
    }
    return `${subject}${editorFieldLabel(details.field)} 값은 ${details.minimum}~${details.maximum} 사이여야 합니다.${tail}`;
  }
  return null;
}

// 브라우저와 워커가 던지는 예외 문장은 영어다. 화면에는 우리가 쓴 한국어 문장만 그대로 내고, 나머지는 안내문으로 바꾼다.
function koreanMessage(error, fallback) {
  const message = typeof error?.message === "string" ? error.message : "";
  return /[가-힣]/.test(message) ? message : fallback;
}

// 폴더를 훑는 중 브라우저가 던지는 오류(파일이 사라짐, 읽기 거부 등)의 안내문.
function friendlyDirectoryError(error) {
  const own = koreanMessage(error, "");
  if (own) return own;
  switch (error?.name) {
    case "NotFoundError":
      return "폴더 안의 파일을 찾을 수 없습니다. 파일을 옮기거나 지우지 않았는지 확인하고 폴더를 다시 골라 주세요.";
    case "NotReadableError":
      return "폴더의 파일을 읽을 수 없습니다. 다른 앱이 쓰고 있지 않은지 확인한 뒤 다시 시도해 주세요.";
    case "NotAllowedError":
    case "SecurityError":
      return "브라우저의 폴더 읽기 권한을 확인해 주세요.";
    default:
      return "폴더의 파일 구성을 확인한 뒤 다시 시도해 주세요.";
  }
}

function showEditorError(title, message, action = null) {
  // 안내문과 닫기 버튼. 편집 화면에서는 이 영역이 화면 위에 겹쳐 뜨므로 직접 닫을 수 있어야 한다.
  const text = document.createElement("span");
  text.className = "editor-error-text";
  text.textContent = `${title} · ${message}`;
  const close = document.createElement("button");
  close.type = "button";
  close.className = "editor-error-close";
  close.textContent = "닫기";
  close.setAttribute("aria-label", "오류 안내 닫기");
  close.addEventListener("click", () => {
    elements.editorError.hidden = true;
    updateControls();
  });
  if (action) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "editor-error-close";
    button.textContent = action.label;
    button.addEventListener("click", action.run);
    elements.editorError.replaceChildren(text, button, close);
  } else elements.editorError.replaceChildren(text, close);
  elements.editorError.hidden = false;
  // A notice is the news now; the line about an earlier stop would only sit beside it.
  elements.workflowSaveStopped.hidden = true;
  setEditorStatus(title);
}

function editorGameLabel(gameId) {
  return gameId === "srwf-final" ? "F 완결편" : "슈퍼로봇대전 F";
}

function editorRowsFor(type) {
  if(type==='beam')return state.editorBeamRows;
  if(type==='critical')return state.editorCriticalRows;
  if(type==='debug')return state.editorDebugRows;
  if(type==='alice')return state.editorAliceRows;
  if(type==='collection')return [...state.editorCollectionRows,...outputSwitchRows(state.editorOutputSwitches)];
  if(type==='glyph')return state.editorGlyphRows;
  if (["deployment", "event", "objective", "reinforcement", "roster", "dialogue", "map"].includes(type)) return state.editorScenario.rows(type);
  if (type === "unit") return state.editorUnits;
  if (type === "pilot") return state.editorPilots;
  if (type === "upgrade") return state.editorUpgradeCosts;
  if (type === "terrain") return state.editorTerrains;
  if (type === "reward") return state.editorRewards;
  return state.editorWeapons;
}

// 지금 고른 레코드의 저장 대상 행(읽기 전용 별칭 사본은 저장 대상이 아니라서 null).
function selectedEditorRow(type) {
  const index = state.editorSelected[type];
  return Number.isSafeInteger(index) ? rowIndexMaps[type].get(index) ?? null : null;
}

function editorFieldsFor(type) { return sessionFieldsFor(type); }

function prepareEditorRows(rows, type) {
  return prepareSessionRows(rows, type, {scalar:scalarNightly()});
}
function editorFieldLabel(field) {
  if (isUnitWeaponField(field)) return `무장 ${Number(field.slice(6))}`;
  const labels = {
    name:"무기명",text:"대사",characters:"추가 글자",
    ...MAP_TERRAIN_LABELS,
    part1: "파츠 1", chance1: "확률 1", part2: "파츠 2", chance2: "확률 2",
    x: "X 좌표", y: "Y 좌표", rewardSelector: "격추 보상 표", turn: "발동 턴", deadline: "추가 턴 제한", objectivePriority:"동시 판정 우선",victoryJoin:"승리 조건 조합",defeatJoin:"패배 조건 조합",
    eventPhase:"사건 검사 페이즈",eventJoin:"사건 조건 조합",eventRule1:"사건 조건 1",eventRule2:"사건 조건 2",eventRule3:"사건 조건 3",
    victoryRule1:"승리 조건 1",victoryRule2:"승리 조건 2",victoryRule3:"승리 조건 3",defeatRule1:"패배 조건 1",defeatRule2:"패배 조건 2",defeatRule3:"패배 조건 3", enabled: "증원 사용", templateOffset: "증원 기체", tileId: "타일 번호",
    cost: "개조 비용", killMoney: "격추 자금", killExp: "기체 기본 EXP", partSlots: "파츠 칸", hp: "HP", en: "EN", armor: "장갑", move: "이동력", speed: "운동성", limit: "한계 반응",
    ground: "지상", sea: "바다", air: "공중", space: "우주",
    attack: "공격력", hit: "명중 보정", critical: "크리티컬 보정", minRange: "최소 사거리",
    maxRange: "최대 사거리", terrain: "지형", energy: "소비 EN",
    ammo: "탄수", requiredMorale: "필요 기력", requiredSkill: "필요 기능",voiceType:'공격 대사 유형', postMove: "이동 후 사용 (P)", shield: "실드", parry: "베어내기 가능",
    atk: "격투", shot: "사격", agi: "회피", tech: "기량", cnt: "반응", mp: "정신 포인트",
    exp: "파일럿 기본 EXP", attackGrowth: "격투 성장 보정", shotGrowth: "사격 성장 보정",
    hitGrowth: "명중 성장 보정", techGrowth: "기량 성장 보정", agiGrowth: "회피 성장 보정",
    cntGrowth: "반응 성장 보정", mindGrowth: "정신 성장 보정", syncGrowth: "동조 성장 보정",
    ability1: "특수능력 1", ability2: "특수능력 2", ability3: "특수능력 3", ability4: "특수능력 4",
    abilityValue1: "특수능력 1 조건 플래그 번호", abilityValue2: "특수능력 2 조건 플래그 번호",
    abilityValue3: "특수능력 3 조건 플래그 번호", abilityValue4: "특수능력 4 조건 플래그 번호",
  };
  return labels[field] ?? field;
}

// ---- 레코드 종류: 목록 표시, 읽기 전용, 안내 -----------------------------------------------------
// 행 모델(recordKind·editable·readOnlyReason·defaultVisible)은 편집 코어가 정한다. 화면은 그대로 따른다.
const RECORD_KIND_NOTES = Object.freeze({
  "unused-filler": ["미사용 레코드", "이름도 쓰임도 없는 빈 레코드라서 수정할 수 없습니다."],
  "nonstandard-tail": [
    "비표준 레코드 (머리부 없음)",
    "파일럿 능력치가 아니라 정신기·특수능력 목록만 들어 있는 블록입니다. 능력치와 얼굴 그림이 없고 수정할 수 없습니다.",
  ],
  "hero-slot": [
    "주인공 자리 레코드",
    "게임이 실행 중에 다른 레코드에서 다시 만들어 쓰는 자리라서 여기를 고쳐도 반영되지 않습니다. 수정할 수 없습니다.",
  ],
  "unterminated-tail": [
    "목록 끝을 확인할 수 없는 레코드",
    "정신기·특수능력 목록의 끝이 규칙과 달라 안전하게 고칠 수 없습니다.",
  ],
});

const BLANK_NAME_STATUSES = new Set(["empty", "placeholder-dashes", "no-name-cell"]);

// [0, 1, 312, 313] -> "0, 1, 312–313"
function formatIdRanges(ids) {
  const sorted = [...new Set(ids)].sort((left, right) => left - right);
  const parts = [];
  for (let index = 0; index < sorted.length;) {
    let end = index;
    while (end + 1 < sorted.length && sorted[end + 1] === sorted[end] + 1) end += 1;
    parts.push(end - index >= 1 ? `${sorted[index]}–${sorted[end]}` : String(sorted[index]));
    index = end + 1;
  }
  return parts.join(", ");
}

function isLockedRecord(record) {
  return Boolean(record) && record.editable === false;
}

// 목록과 머리글에 쓰는 이름. 이름이 없는 행은 막연히 미지정이라 하지 않고 행의 종류로 구분한다.
function editorRowName(row) {
  if (row.role === "hero-head") return `기본 능력치 ${row.recordIndex - 303}`;
  if (row.recordKind === "hero-list-template") return `${row.recordIndex % 2 ? "저력" : "뉴타입·실드"} 습득표`;
  if (row.recordKind === "unused-filler") return "미사용 레코드";
  if (row.recordKind === "nonstandard-tail") return "비표준 레코드 (머리부 없음)";
  // 주인공 자리의 표 이름은 자리표시 숫자열이라 이름으로 보여 주지 않는다.
  if (row.recordKind === "hero-slot") return "주인공 자리 레코드";
  if (row.name) return row.name;
  // 이름칸이 비어 있는 것과, 칸은 있으나 글자를 읽지 못한 것은 다르다.
  const blank = row.nameStatus === undefined || row.nameStatus === "decoded" || BLANK_NAME_STATUSES.has(row.nameStatus);
  return blank ? "이름 없음" : "이름을 읽지 못함";
}

// 중복 제거로 번호가 사라진 파일럿(312–319 등)은 같은 레코드를 쓰는 소유자 행의 읽기 전용 사본으로 보여 준다.
// 이 사본은 목록·화면에만 쓰고 저장 요청에는 들어가지 않는다.
function pilotAliasDisplayRows() {
  return state.editorPilotAliases.flatMap((alias) => {
    const owner = state.editorPilots.find((row) => row.recordIndex === alias.aliasOf);
    if (!owner) return [];
    return [Object.freeze({
      ...owner,
      ...alias,
      recordIndex: alias.recordIndex,
      name: alias.name,
      nameStatus: alias.nameStatus,
      aliasView: true,
      aliasOf: alias.aliasOf,
      aliasGroupIds: alias.aliasGroupIds,
      previewIndex: alias.heroIdentity ? alias.recordIndex : owner.recordIndex,
      editable: false,
      readOnlyReason: "alias-group",
      recordKind: "alias-group",
      defaultVisible: true,
    })];
  });
}

// 목록이 다룰 수 있는 모든 행(저장 대상 + 읽기 전용 별칭).
function editorAllRows(type) {
  const rows = editorRowsFor(type);
  if (type !== "pilot" || state.editorPilotAliases.length === 0) return rows;
  return [...rows, ...pilotAliasDisplayRows()].sort((left, right) => left.recordIndex - right.recordIndex);
}

// 목록에 보일 행. 미사용 레코드(defaultVisible=false)는 토글을 켰을 때만 보인다.
function selectListRows(rows, showUnused) {
  return rows.filter((row) => row.defaultVisible !== false || showUnused);
}

function editorListRows(type) {
  return selectListRows(editorAllRows(type), state.showUnused[type]);
}

function syncUnusedToggle() {
  const type = state.editorTab;
  if (["reward", "terrain", "scenario", "misc"].includes(type)) { elements.unusedToggleLabel.hidden = true; elements.editorRecordNotice.hidden = true; return; }
  const unused = editorAllRows(type).filter((row) => row.defaultVisible === false).length;
  elements.unusedToggleLabel.hidden = unused === 0;
  elements.unusedToggle.checked = state.showUnused[type];
  elements.unusedToggleText.textContent = `미사용 레코드 표시 (${formatEditorValue(unused)})`;
}

function handleUnusedToggle() {
  state.showUnused[state.editorTab] = elements.unusedToggle.checked;
  renderRecordList(state.editorTab);
}

const aliceUnitName=row=>`${editorRowName(row)} #${row.recordIndex}`;
function aliceUnitNames(){
  const riders=aliceRiders(),units=state.editorUnits.filter(isAliceUnit);
  return {seats:ALICE_SEATS,riding:units.filter(row=>riders.includes(row.recordIndex)).map(aliceUnitName),alone:units.filter(row=>!riders.includes(row.recordIndex)).map(aliceUnitName)};
}
// Her unit without her: with her places taken, or on a disc without ALICE.
function aliceUnitNote(row){
  if(!isAliceUnit(row)||!state.editorAliceRows.length||aliceRiders().includes(row.recordIndex))return null;
  const {riding}=aliceUnitNames();
  return {title:'ALICE가 타지 않는 기체',body:riding.length
    ?`ALICE는 G크루저까지 합쳐 ${ALICE_SEATS}형태에만 탑니다. 지금은 ${riding.join(', ')}에 타므로 이 기체는 ALICE 없이 나옵니다. 그대로 저장해도 됩니다.`
    :'ALICE가 타도록 정하지 않아 ALICE 없이 나옵니다. 태우려면 파일럿 탭에서 ALICE를 등록하고 동승을 켜세요.'};
}

// 레코드 위에 놓는 안내. 읽기 전용 이유, 미완성 레코드, 게임이 읽지 않는 값을 짧은 한 줄과 자세히 보기로 나눈다.
function editorRecordNotes(type, row) {
  if (!row) return [];
  if(row.aliceIdentity)return [{tone:'info',title:'ALICE 서브파일럿',body:row.aliceCrewEnabled?'기존 주파일럿을 유지하며 Ex-S·G크루저에 동승합니다. 정신기와 SP는 별도 설정을 사용합니다.':'초상은 글자 없이 유지합니다. 아래에서 변형 기체 동승과 정신기를 설정할 수 있습니다.'}];
  const notes = [];
  const alone=type==='unit'?aliceUnitNote(row):null;
  if(alone)notes.push({tone:'info',...alone});
  if(type==='unit'&&row.construction){
    const p=unitConstructionPreset(row.construction.preset);
    const donor=state.editorUnits.find(unit=>unit.recordIndex===p?.donor);
    const version=row.construction.loadoutVersion??0,researched=version>=1;
    notes.push({tone:'info',title:version===2?'설정 응용 구성 · 기체별 능력치·무장':`남은 그래픽으로 구성 · 능력치 ${donor?.name||`기체 #${p?.donor}`} / 무장 ${researched?'설정 응용':'기존 복제'}`,body:(row.srw4Native?(['g-cruiser','s-g-cruiser'].includes(p.id)?'전투 본체와 맵 아이콘은 검증한 제4차 Rev 1 원본을 사용합니다. ':'전투 본체는 F 원본, 맵 아이콘은 '+(p.id==='blood-temple'?'F 원본 #62':'검증한 제4차 Rev 1 원본')+'을 사용합니다. '):'')+'원래 완성된 기체 스펙을 복구한 것이 아닙니다. '+(version===2?UNIT_CONCEPTS[p.id].note:researched?p.loadout.note:'기존 개인 편집본의 무장 구성을 유지합니다. 새 제안 구성은 추가한 기체 구성 갱신에서 선택 적용할 수 있습니다.')+(state.editorBattleComponentsAvailable?(row.srw4Native?' 기존 F 무장 연출과 부품 연결을 미리보기·BIN 저장에 함께 적용합니다.':' 총·검 부품과 손 위치, S/Ex-S의 총구·허리 포구·인컴 발사 위치 보정도 미리보기·BIN 저장에 함께 적용합니다.'):'')+' 수치와 무장을 수정할 수 있으며, 수정 BIN을 다시 열면 세이브의 보유 기체 추가에도 사용할 수 있습니다.'});
  }
  if (isLockedRecord(row)) {
    if(row.heroIdentity){
      notes.push({tone:'readonly',title:'주인공 이름·초상화',body:'이 항목은 이름과 참고 초상화만 보여 줍니다. 능력치·정신기·특수능력은 주인공 원본 편집에서 고칩니다.'});
    } else if (row.recordKind === "alias-group") {
      const ids = row.aliasGroupIds?.length ? row.aliasGroupIds : [row.aliasOf ?? row.recordIndex, ...(row.aliasIds ?? [])];
      const names = state.editorPilotAliases
        .filter((alias) => ids.includes(alias.recordIndex))
        .map((alias) => `${alias.recordIndex} ${alias.name || "이름 없음"}`);
      const owner = row.aliasOf ?? row.recordIndex;
      notes.push({
        tone: "readonly",
        title: "여러 ID가 공유하는 레코드",
        body: `파일럿 ID ${formatIdRanges(ids)}(${ids.length}개)가 레코드 #${owner} 하나를 함께 씁니다. `
          + "이 레코드를 고치면 이 ID들이 모두 바뀌므로 수정할 수 없습니다."
          + (names.length ? ` 같은 레코드를 쓰는 ID: ${names.join(", ")}.` : ""),
      });
    } else {
      // 코어가 목록 모양 때문에 잠근 행(번호 중복, 끝 표시 이상 등)은 특수능력 창과 같은 이유 문장으로 말한다.
      const reason = row.readOnlyReason ?? row.recordKind;
      const [title, body] = RECORD_KIND_NOTES[reason]
        ?? ["수정할 수 없는 레코드", Object.hasOwn(SKILL_REASON_COPY, reason)
          ? `이 레코드는 ${SKILL_REASON_COPY[reason]} 안전하게 고칠 수 없어 읽기 전용으로만 보여 줍니다.`
          : "이 레코드는 안전하게 고칠 수 없어 읽기 전용으로만 보여 줍니다."];
      notes.push({ tone: "readonly", title, body });
    }
  }
  if (row.recordKind === "named-template-stub") {
    notes.push({
      tone: "info",
      title: "미완성 기본값 레코드",
      body: "원본에서 능력치가 채워지지 않은 기본값 상태의 레코드입니다. 이름이 있어 목록에 두었고 수정할 수 있습니다.",
    });
  }
  if(type==='weapon'&&row.weaponClone)notes.push({tone:'info',title:'독립 복제 무기',body:`무기 #${row.weaponClone.sourceRecordIndex}의 연출·개조 분류를 복제했습니다. 이 무기 번호의 이름·수치·공격 대사는 원본과 별도로 적용됩니다.`});
  if (type === "pilot" && row.extraSpirits?.length) {
    const extra = row.extraSpirits
      .map((entry) => `${entry.name} Lv ${entry.level}`)
      .join(", ");
    notes.push({
      tone: "info",
      title: "게임이 읽지 않는 정신기 쌍",
      body: `정신기 여섯 칸을 넘는 쌍(${extra})이 레코드에 더 들어 있습니다. 게임이 읽지 않는 값이라 읽기 전용으로만 보여 줍니다.`,
    });
  }
  return notes;
}

function renderEditorRecordNotice(type, row) {
  const wide = row && !row.aliceIdentity ? screenOverflowNote(type, row) : null;
  const notes = [...(wide ? [wide] : []), ...editorRecordNotes(type, row)];
  elements.editorRecordNotice.hidden = notes.length === 0;
  elements.editorRecordNotice.replaceChildren(...notes.map((note) => {
    const item = document.createElement("details");
    item.className = `notice-item is-${note.tone}`;
    const summary = document.createElement("summary");
    const badge = document.createElement("span");
    badge.className = "notice-badge";
    badge.textContent = note.tone === "readonly" ? "읽기 전용" : note.tone === "warn" ? "주의" : "안내";
    const title = document.createElement("span");
    title.className = "notice-title";
    title.textContent = note.title;
    summary.append(badge, title);
    const body = document.createElement("p");
    body.className = "notice-body";
    body.textContent = note.body;
    if (note.action) {
      const button = document.createElement("button");
      button.type = "button"; button.className = "record-tool"; button.textContent = note.action.label;
      button.disabled = !state.editorSessionToken || anyJobBusy();
      button.addEventListener("click", note.action.run);
      body.append(" ", button);
    }
    item.append(summary, body);
    // 누른 직후(그리기 전)와 다른 방법으로 열렸을 때 모두 자리를 맞춘다.
    summary.addEventListener("click", () => requestAnimationFrame(() => fitRecordNote(item)));
    item.addEventListener("toggle", () => fitRecordNote(item));
    return item;
  }));
}

// 설명은 배지 바로 아래에 뜬다. 배지가 줄 오른쪽 끝에 있으면 설명이 화면 밖으로 나가므로, 나간 만큼만 왼쪽으로
// 당긴다(왼쪽 끝을 넘기지는 않는다). left..right 는 당기기 전 설명의 좌우, width 는 화면 너비.
function recordNoteShift(left, right, width, edge = 12) {
  return Math.min(0, Math.max(edge - left, width - edge - right));
}

function fitRecordNote(item) {
  const body = item.querySelector(".notice-body");
  if (!body) return;
  body.style.removeProperty("--notice-shift");
  if (!item.open) return;
  const box = body.getBoundingClientRect();
  const shift = Math.floor(recordNoteShift(box.left, box.right, document.documentElement.clientWidth));
  if (shift < 0) body.style.setProperty("--notice-shift", `${shift}px`);
}
window.addEventListener("resize", () => {
  for (const item of elements.editorRecordNotice?.querySelectorAll("details[open]") ?? []) fitRecordNote(item);
});

// ---- 레코드 목록: 검색, 선택, 이전·다음, 방향키 -----------------------------------------------------
// 목록은 탭마다 스크롤되는 listbox 하나다. 선택한 레코드 번호는 state.editorSelected 에만 두고, 목록에 보이는
// 번호(검색·미사용 토글 반영)는 state.editorVisible 에 둔다. 이전·다음과 방향키는 이 보이는 목록 안에서만 움직인다.

function rebuildEditorRowIndex() {
  for (const type of EDITOR_TYPES) {
    const map = rowIndexMaps[type];
    map.clear();
    for (const row of editorRowsFor(type)) map.set(row.recordIndex, row);
  }
}

function findEditorDisplayRow(type, recordIndex) {
  const own = rowIndexMaps[type].get(recordIndex);
  if (own) return own;
  if (type !== "pilot") return null;
  return pilotAliasDisplayRows().find((candidate) => candidate.recordIndex === recordIndex) ?? null;
}

// 검색에 쓰는 글자(이름, 번호, 짧은 이름, 무기는 사용 기체 이름까지). 행마다 한 번만 만든다.
const searchTextCache = new WeakMap();
function recordSearchText(type, row) {
  let text = searchTextCache.get(row);
  if (text === undefined) {
    const parts = [editorRowName(row), row.name, row.shortName, `#${row.recordIndex}`];
    if (type === "weapon") parts.push(...weaponOwnerNames(row));
    text = normalizeSearch(parts.filter(Boolean).join(" "));
    searchTextCache.set(row, text);
  }
  return text;
}

function visibleRecordRows(type) {
  return editorSearchTools.filterRows(type, filterRecords(editorListRows(type), EDITOR_UI[type].search.value ?? "", (row) => recordSearchText(type, row)));
}

function recordRowIsModified(type, row) {
  const original = row.original;
  if (!original) return false;
  if (editorFieldsFor(type).some((field) => row[field] !== original[field])) return true;
  if(type==='weapon'&&row.pendingWeaponClone)return true;
  if(type==='unit'&&((row.weaponAdditions?.length??0)>0||row.pendingConstruction))return true;
  return type === "pilot" && (pilotSkillsChanged(row) || pilotSpiritsChanged(row));
}

function buildRecordOption(type, row, selected) {
  const option = document.createElement("div");
  const locked = isLockedRecord(row);
  const modified = recordRowIsModified(type, row);
  const name = editorRowName(row);
  option.id = `${type}-option-${row.recordIndex}`;
  option.className = "record-option";
  option.setAttribute("role", "option");
  option.setAttribute("aria-selected", String(selected));
  option.dataset.recordIndex = String(row.recordIndex);
  option.classList.toggle("is-selected", selected);
  option.classList.toggle("is-read-only", locked);
  option.classList.toggle("is-modified", modified);
  const spoken = [name, `번호 ${row.recordIndex}`];
  const nameCell = document.createElement("span");
  nameCell.className = "record-option-name";
  nameCell.textContent = name;
  const metaCell = document.createElement("span");
  metaCell.className = "record-option-meta";
  const meta = [`#${row.recordIndex}`];
  if (row.aliasView && !row.heroIdentity) meta.push("공유");
  if (type === "weapon") {
    const owners = weaponOwnerSummary(row);
    if (owners) meta.push(owners);
    spoken.push(owners, `공격 ${row.attack}`, `사정거리 ${row.minRange}에서 ${row.maxRange}`, `명중 보정 ${row.hit}`);
  }
  if (locked) {
    if(!row.heroIdentity)meta.push("읽기 전용");
    spoken.push("읽기 전용");
  }
  metaCell.textContent = meta.join(" · ");
  option.append(nameCell);
  if (type === "weapon") {
    for (const [cls, text] of [
      ["is-attack", formatEditorValue(row.attack)],
      ["is-range", `${row.minRange}–${row.maxRange}`],
      ["is-hit", row.hit > 0 ? `+${row.hit}` : String(row.hit)],
    ]) {
      const cell = document.createElement("span");
      cell.className = `record-option-stat ${cls}`;
      cell.textContent = text;
      option.append(cell);
    }
  }
  option.append(metaCell);
  if (modified) {
    const dot = document.createElement("span");
    dot.className = "record-option-dot";
    dot.setAttribute("aria-hidden", "true");
    dot.textContent = "●";
    option.append(dot);
    spoken.push("수정됨");
  }
  option.setAttribute("aria-label", spoken.filter(Boolean).join(", "));
  return option;
}

function updateRecordCount(type, shown) {
  const ui = EDITOR_UI[type];
  const total = editorListRows(type).length;
  const all = `${formatEditorValue(total)}${ui.counter}`;
  if (editorSearchTools.isAppliedView(type)) ui.count.textContent = `적용 항목 ${formatEditorValue(shown)}${ui.counter}`;
  else if (ui.search.value.trim() === "" && !editorSearchTools.isFiltered(type)) ui.count.textContent = `${ui.noun} 전체 ${all}`;
  else ui.count.textContent = `결과 ${formatEditorValue(shown)}${ui.counter}`;
  ui.count.setAttribute("aria-label", `${ui.noun} 전체 ${all} 중 현재 목록 ${shown}${ui.counter}`);
  editorSearchTools.sync(type);
}

function setOptionSelected(option, selected) {
  option.setAttribute("aria-selected", String(selected));
  option.classList.toggle("is-selected", selected);
}

function syncSelectedRecordOption(type, { scroll = true } = {}) {
  const ui = EDITOR_UI[type];
  const selected = state.editorSelected[type];
  const option = selected === null ? null : optionNodes[type].get(selected);
  if (option && option.parentNode === ui.list) {
    setOptionSelected(option, true);
    ui.list.setAttribute("aria-activedescendant", option.id);
    if (scroll) revealSelectedOption(type);
    return option;
  }
  ui.list.removeAttribute("aria-activedescendant");
  return null;
}

// 목록을 다시 그린다(검색어·미사용 토글·세션이 바뀔 때). 줄(노드)은 레코드마다 한 번 만들어 계속 쓰므로 검색을 지우거나 토글을
// 되돌릴 때 천 줄이 넘는 무기 목록도 새로 만들지 않는다. 고른 레코드가 보이지 않게 되면 첫 항목을 고른다.
// 화면에 없는 탭은 줄을 만들지 않고 보이는 번호와 선택만 정해 둔다(탭을 처음 열 때 만든다).
function renderRecordList(type, { build = true, retainSelection = false } = {}) {
  const ui = EDITOR_UI[type];
  const rows = visibleRecordRows(type);
  const selected = state.editorSelected[type];
  state.editorVisible[type] = rows.map((row) => row.recordIndex);
  listNeedsBuild[type] = !build;
  if (build) {
    const nodes = optionNodes[type];
    const children = rows.map((row) => {
      let option = nodes.get(row.recordIndex);
      if (!option) {
        option = buildRecordOption(type, row, false);
        nodes.set(row.recordIndex, option);
      }
      const shouldSelect = row.recordIndex === selected;
      if (option.getAttribute("aria-selected") !== String(shouldSelect)) {
        setOptionSelected(option, shouldSelect);
      }
      return option;
    });
    // Reuse the currently mounted list when the query matches the same rows in the same order.
    const mounted = ui.list.children;
    if (mounted.length !== children.length || children.some((option, index) => mounted[index] !== option)) {
      const before = Array.from(mounted);
      const narrowing = children.length > 0 && children.length < before.length;
      const widening = before.length > 0 && children.length > before.length;
      const short = narrowing ? children : before;
      const long = narrowing ? before : children;
      const start = short.length ? long.indexOf(short[0]) : -1;
      const contiguous = (narrowing || widening) && start >= 0
        && short.every((option, index) => long[start + index] === option)
        && typeof document.createRange === "function";
      if (contiguous && narrowing) {
        const discard = (from, to) => {
          if (to <= from) return;
          const range = document.createRange();
          range.setStart(ui.list, from);
          range.setEnd(ui.list, to);
          range.deleteContents();
        };
        discard(start + short.length, long.length);
        discard(0, start);
      } else if (contiguous && widening) {
        const add = (nodes, anchor) => {
          if (!nodes.length) return;
          const fragment = document.createDocumentFragment();
          for (const node of nodes) fragment.append(node);
          ui.list.insertBefore(fragment, anchor);
        };
        add(long.slice(0, start), before[0]);
        add(long.slice(start + short.length), null);
      } else {
        ui.list.replaceChildren(...children);
      }
    }
  } else {
    ui.list.replaceChildren();
  }
  updateRecordCount(type, rows.length);
  if (rows.length === 0) {
    ui.list.removeAttribute("aria-activedescendant");
    refreshRecordBar(type);
    return;
  }
  if (!state.editorVisible[type].includes(selected) && !retainSelection) {
    if (selectEditorRecord(type, rows[0].recordIndex, {report:false}) === false) {
      ui.list.removeAttribute("aria-activedescendant");
      refreshRecordBar(type);
    }
    return;
  }
  syncSelectedRecordOption(type);
  refreshRecordBar(type);
}
// 고른 항목 하나만 다시 만들어 끼운다(값을 고쳐 "수정됨" 표시나 무기 수치가 바뀔 때).
function refreshRecordOption(type, row) {
  if (!row) return;
  const nodes = optionNodes[type];
  const old = nodes.get(row.recordIndex);
  if (!old) return;
  const fresh = buildRecordOption(type, row, row.recordIndex === state.editorSelected[type]);
  old.replaceWith?.(fresh);
  nodes.set(row.recordIndex, fresh);
}

function revealSelectedOption(type) {
  const ui = EDITOR_UI[type];
  if (!ui || !optionNodes[type]) return;
  const option = optionNodes[type].get(state.editorSelected[type]);
  if (!option || !ui.list.clientHeight) return;
  ui.list.scrollTop = scrollTopToReveal(ui.list.scrollTop, ui.list.clientHeight, option.offsetTop, option.offsetHeight);
}

// 제목줄의 "n / 전체"와 이전·다음 버튼 상태. 고른 레코드가 검색에 가려져 있으면 위치는 "- / 전체"다.
function refreshRecordBar(type) {
  const ui = EDITOR_UI[type];
  const visible = state.editorVisible[type];
  const position = visible.indexOf(state.editorSelected[type]);
  ui.position.textContent = positionLabel(visible.length, position);
  ui.prev.disabled = !canStep(visible.length, position, -1);
  ui.next.disabled = !canStep(visible.length, position, 1);
}

function selectEditorRecord(type, recordIndex = state.editorSelected[type], { scroll = true, report = true } = {}) {
  if(type==='weapon'&&recordIndex!==state.editorSelected.weapon&&!weaponNameControl.validate({report:false})){
    if(report){if(state.editorTab!=='weapon')selectEditorTab('weapon',{render:false});editorLayouts.get('weapon')?.reveal(weaponNameControl.input);weaponNameControl.validate({report:true});}
    return false;
  }
  if(type==='unit'&&recordIndex!==state.editorSelected.unit&&!unitWeaponEditor.validate({report}))return false;
  const invalid = editorOwnedInvalidControl(type);
  if (invalid) {
    if (recordIndex !== state.editorSelected[type]) { if (report) reportEditorOwnedInvalid(type, invalid); return false; }
    return true; // Re-entering the tab must not redraw and discard its draft.
  }
  closeGameplayHelp();
  const record = Number.isSafeInteger(recordIndex) ? findEditorDisplayRow(type, recordIndex) : null;
  const previous = state.editorSelected[type];
  state.editorSelected[type] = record ? record.recordIndex : null;
  if (previous !== state.editorSelected[type]) {
    const before = optionNodes[type].get(previous);
    if (before) setOptionSelected(before, false);
  }
  syncSelectedRecordOption(type, { scroll });
  refreshRecordBar(type);
  renderEditorRecord(type, record);
  if (type === "weapon" && previous !== record?.recordIndex) animationPreview.select();
  return true;
}

function recordListPageSize(type) {
  const list = EDITOR_UI[type].list;
  const first = optionNodes[type].values().next().value;
  const rowHeight = first?.offsetHeight || 0;
  return rowHeight > 0 && list.clientHeight > 0 ? Math.max(1, Math.floor(list.clientHeight / rowHeight)) : 8;
}

// move: { by: ±1 } | { page: ±1 } | { to: "first" | "last" }. 움직였으면 true.
function moveEditorSelection(type, move, pageSize = recordListPageSize(type)) {
  const visible = state.editorVisible[type];
  const current = visible.indexOf(state.editorSelected[type]);
  const target = stepPosition(visible.length, current, move, pageSize);
  if (target === null) {
    if (visible.length > 0) {
      const direction = move.to ? (move.to === "first" ? -1 : 1) : (move.page ?? move.by) > 0 ? 1 : -1;
      announce(direction < 0 ? "첫 번째 항목입니다." : "마지막 항목입니다.");
    }
    return false;
  }
  if (selectEditorRecord(type, visible[target]) === false) return false;
  const row = findEditorDisplayRow(type, visible[target]);
  if (row) announce(`${editorRowName(row)}, 번호 ${row.recordIndex}, ${visible.length}개 중 ${target + 1}번째`);
  return true;
}

function handleEditorNavigationKey(event) {
  if (!isEditorMode() || !state.editorSessionToken || state.editorSetupOpen) return;
  if (elements.editorWorkspace.hidden || elements.pilotSkillDialog.open || editorChanges.isOpen() || editorSearchTools.isOpen()) return;
  const type = state.editorTab;
  if (!EDITOR_TYPES.includes(type)) return;
  const navigation = navigationFor(event, recordListPageSize(type));
  if (!navigation) return;
  event.preventDefault();
  moveEditorSelection(type, navigation.move, navigation.pageSize);
}

const DETAIL_EDITABLE_SELECTORS = Object.freeze({
  unit: Object.freeze([".unit-vitals-panel [data-editor-field]"]),
  pilot: Object.freeze([
    "#aliceCrewSettings input, #aliceCrewSettings select",
    ".pilot-points-panel [data-editor-field]",
    ".pilot-combat-panel [data-editor-field]",
    "#pilotHeroLinks button",
  ]),
  weapon: Object.freeze([
    "#weaponNameControl input",
    ".weapon-detail-grid [data-editor-field]",
    ".weapon-detail-tools button",
  ]),
});

const DETAIL_NAMED_GROUP_SELECTORS = Object.freeze({
  unit: Object.freeze([".unit-vitals-grid[tabindex='0'][aria-label]"]),
  pilot: Object.freeze([
    ".pilot-points-grid[tabindex='0'][aria-label]",
    ".pilot-combat-grid[tabindex='0'][aria-label]",
  ]),
  weapon: Object.freeze([".weapon-detail-grid[tabindex='0'][aria-label]"]),
});

function isEditorNodeVisible(node, boundary = null) {
  if (!node || node.disabled) return false;
  const page = boundary?.dataset?.page;
  const checkSections = Boolean(boundary && page && !boundary.hasAttribute("data-auto-pages") && typeof globalThis.getComputedStyle !== "function");
  for (let current = node; current && current !== boundary; current = current.parentNode) {
    if (current.hidden || current.getAttribute?.("aria-hidden") === "true") return false;
    if (current.style?.display === "none" || current.style?.visibility === "hidden") return false;
    if (checkSections) {
      const section = current.dataset?.editorSection;
      if (section && section !== "list" && section !== page) return false;
    }
    if (typeof globalThis.getComputedStyle === "function" && typeof current.getAttribute === "function") {
      const style = globalThis.getComputedStyle(current);
      if (style?.display === "none" || style?.visibility === "hidden") return false;
    }
  }
  if (typeof node.getClientRects === "function" && typeof globalThis.getComputedStyle === "function") {
    return node.getClientRects().length > 0;
  }
  return true;
}

function isRecordListHidden(type) {
  const ui = EDITOR_UI[type];
  const pane = ui.list.closest?.(".record-pane") ?? ui.list;
  if (!isEditorNodeVisible(pane, ui.panel) || !isEditorNodeVisible(ui.list, ui.panel)) return true;
  if (typeof globalThis.getComputedStyle !== "function" && ui.panel.dataset.page !== "list") {
    return Boolean(window.matchMedia?.(PHONE_LAYOUT_QUERY)?.matches);
  }
  return false;
}

function isEditorDetailHidden(type) {
  const ui = EDITOR_UI[type];
  const shell = ui.panel.querySelector(".game-screen-shell");
  if (!shell || !isEditorNodeVisible(shell, ui.panel)) return true;
  if (typeof globalThis.getComputedStyle !== "function" && ui.panel.dataset.page === "list") {
    return Boolean(window.matchMedia?.(PHONE_LAYOUT_QUERY)?.matches);
  }
  return false;
}

function firstVisibleTarget(root, selectors, boundary) {
  for (const selector of selectors) {
    for (const candidate of root.querySelectorAll(selector)) {
      if (isEditorNodeVisible(candidate, boundary)) return candidate;
    }
  }
  return null;
}

function focusEditorDetail(type) {
  const ui = EDITOR_UI[type];
  const shell = ui.panel.querySelector(".game-screen-shell");
  if (!shell || !isEditorNodeVisible(shell, ui.panel)) return null;
  const target =
    firstVisibleTarget(shell, [
      ...(DETAIL_EDITABLE_SELECTORS[type] ?? []),
      "[data-editor-field]",
      ...(DETAIL_NAMED_GROUP_SELECTORS[type] ?? []),
      "input, select, textarea, button",
      "[tabindex='0'][aria-label]",
    ], ui.panel)
    ?? [
      ui.panel.querySelector(`[data-editor-page="${ui.panel.dataset.page ?? "main"}"]`),
      ui.next,
      ui.prev,
      ui.panel.querySelector('[data-editor-page="list"]'),
    ].find((candidate) => isEditorNodeVisible(candidate, ui.panel))
    ?? (isEditorNodeVisible(ui.heading, ui.panel) ? ui.heading : null);
  if (!target) return null;
  if (target === ui.heading && !target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
  target.focus?.({ preventScroll: true });
  return target;
}

function focusRecordList(type, { syncSelection = false } = {}) {
  const ui = EDITOR_UI[type];
  if (syncSelection) {
    if (listNeedsBuild[type]) renderRecordList(type);
    syncSelectedRecordOption(type);
  }
  if (!isRecordListHidden(type)) ui.list.focus?.({ preventScroll: true });
}

function openRecordFromList(type, recordIndex) {
  if (selectEditorRecord(type, recordIndex, { scroll: false }) === false) return false;
  setEditorPage(type, "main");
  if (isRecordListHidden(type)) focusEditorDetail(type);
  else focusRecordList(type);
  return true;
}

function handleRecordListClick(type, event) {
  const option = event.target.closest?.("[data-record-index]");
  if (!option) return;
  openRecordFromList(type, Number(option.dataset.recordIndex));
}

function handleRecordListKeydown(type, event) {
  if (!event || event.defaultPrevented || event.repeat || event.key !== "Enter") return;
  if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  if (event.isComposing || event.keyCode === 229) return;
  const ui = EDITOR_UI[type];
  if (event.target !== ui.list || document.activeElement !== ui.list) return;
  if (!isEditorMode() || !state.editorSessionToken || state.editorSetupOpen) return;
  if (elements.editorRegion.hidden || elements.editorWorkspace.hidden || ui.panel.hidden || state.editorTab !== type) return;
  if (
    elements.pilotSkillDialog.open
    || editorChanges.isOpen()
    || editorSearchTools.isOpen()
    || document.querySelector?.("dialog[open]")
  ) return;
  if (ui.panel.dataset.page !== "list" || isRecordListHidden(type) || !isEditorDetailHidden(type)) return;
  const selected = state.editorSelected[type];
  if (!Number.isSafeInteger(selected) || !state.editorVisible[type].includes(selected)) return;
  const option = optionNodes[type].get(selected);
  if (!option || option.parentNode !== ui.list) return;
  event.preventDefault();
  openRecordFromList(type, selected);
}

// 좁은 화면에서는 목록과 두 구역 중 하나만 보인다. 넓은 화면은 이 값을 쓰지 않고 모두 보여 준다.
function handlePageSwitchClick(type, event) {
  const button = event.target.closest?.("[data-editor-page]");
  if (button) setEditorPage(type, button.dataset.editorPage, { focusList: button.dataset.editorPage === "list" });
}

function setEditorPage(type, page, { focusList = false } = {}) {
  const ui = EDITOR_UI[type];
  const previousPage = ui.panel.dataset.page;
  state.editorPage[type] = page;
  ui.panel.dataset.page = page;
  editorLayouts.get(type)?.select(page);
  if (previousPage === "list" && page !== "list") editorLayouts.get(type)?.schedule();
  for (const button of ui.panel.querySelectorAll("[data-editor-page]")) {
    button.setAttribute("aria-pressed", String(button.dataset.editorPage === page));
    if (button.dataset.editorPage === page) keepPageButtonInView(button);
  }
  if (page === "list") {
    if (focusList) focusRecordList(type, { syncSelection: true });
    else revealSelectedOption(type);
  }
}

// 쪽 버튼이 한 줄에 다 들어가지 않아 줄이 옆으로 스크롤될 때, 고른 쪽의 버튼이 줄 안에 보이게 옆으로만 움직인다.
function keepPageButtonInView(button) {
  const row = button.closest?.(".editor-page-switch");
  if (!row || !(row.scrollWidth > row.clientWidth)) return;
  const item = button.getBoundingClientRect(), box = row.getBoundingClientRect();
  if (item.left < box.left) row.scrollLeft -= box.left - item.left;
  else if (item.right > box.right) row.scrollLeft += item.right - box.right;
}

// 다른 레코드로 건너뛴다(무기의 사용 기체, 기체의 무기). 검색이나 미사용 토글에 가려져 있으면 풀어 준다.
function jumpToEditorRecord(type, recordIndex) {
  const row = findEditorDisplayRow(type, recordIndex);
  if (!row) return false;
  if (state.editorTab !== type) selectEditorTab(type, { render: false });
  if (selectEditorRecord(type, recordIndex, {scroll:false}) === false) return false;
  if (row.defaultVisible === false && !state.showUnused[type]) {
    state.showUnused[type] = true;
    syncUnusedToggle();
  }
  const ui = EDITOR_UI[type];
  if (!visibleRecordRows(type).some((candidate) => candidate.recordIndex === recordIndex)) { ui.search.value = ""; editorSearchTools.clear(type); }
  renderRecordList(type);
  setEditorPage(type, "main");
  announce(`${editorRowName(row)}, 번호 ${row.recordIndex}로 이동했습니다.`);
  return true;
}

function handleJumpClick(event) {
  const target = event.target.closest?.("[data-jump-type]");
  if (!target) return;
  jumpToEditorRecord(target.dataset.jumpType, Number(target.dataset.jumpIndex));
}

function heroSourceSlot(record) {
  if (record?.role === "hero-head") return 303;
  if (record?.recordKind === "hero-list-template") return record.recordIndex >= 310 ? 302 : 303;
  return null;
}

function renderPilotHeroNavigation(record) {
  const slot = record?.recordKind === "hero-slot";
  const identity = record?.heroIdentity === true;
  const source = heroSourceSlot(record);
  const panel = EDITOR_UI.pilot.panel, form = EDITOR_UI.pilot.form;
  const combatHeading=byId('pilotCombatHeading');
  if(combatHeading){combatHeading.textContent=record?.role==='hero-head'?'기본 능력치 · ROM 기준값':'능력';
    combatHeading.title=record?.role==='hero-head'?'이 ROM 원본의 수치입니다. 현재 세이브 레벨에서 계산된 능력치와 구분하세요.':'';}
  elements.pilotHeroLinks.hidden = !slot && !identity && source === null;
  if(identity)elements.pilotHeroLinks.dataset.source='identity';
  else if (source !== null) elements.pilotHeroLinks.dataset.source = record.role === "hero-head" ? "head" : "list";
  else delete elements.pilotHeroLinks.dataset.source;
  form.hidden = Boolean(slot);
  if (slot) panel.dataset.heroView = "slot";
  else delete panel.dataset.heroView;
  if(identity)form.dataset.heroSource='identity';
  else if (source !== null) form.dataset.heroSource = record.role === "hero-head" ? "head" : "list";
  else delete form.dataset.heroSource;
  elements.pilotHeroTargets.replaceChildren();
  elements.pilotHeroLinksNote.textContent = "";
  elements.pilotHeroLinksNote.removeAttribute("title");
  elements.pilotHeroReturnButton.hidden = !source;
  if (!slot && !identity && source === null) return;
  // The selected game's name tables use other pilots' placeholder names here.
  elements.pilotHeroLinksTitle.textContent = slot ? "실제 주인공 편집" : "주인공 원본";
  const makeButton = (recordIndex, label, section, detail, values) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "pilot-hero-target";
    button.textContent = label;
    if(values){const meta=document.createElement('small');meta.className='pilot-hero-target-values';meta.textContent=values;button.append(meta);}
    button.dataset.heroTarget = String(recordIndex);
    button.dataset.heroSection = section;
    button.title = detail ?? label;
    button.disabled = !findEditorDisplayRow("pilot", recordIndex);
    return button;
  };
  const group = (label, buttons) => {
    const section = document.createElement("section");
    section.className = "pilot-hero-target-group";
    const heading = document.createElement("h4");
    heading.textContent = label;
    const choices = document.createElement("div");
    choices.className = "pilot-hero-target-grid";
    choices.append(...buttons);
    section.append(heading, choices);
    elements.pilotHeroTargets.append(section);
  };
  if(identity){
    elements.pilotHeroLinksTitle.textContent='주인공 이름·초상화 참고';
    elements.pilotHeroTargets.append(makeButton(303,'주인공 원본 편집','sources'),makeButton(302,'302번 슬롯 원본','sources'));
    elements.pilotHeroLinksNote.textContent='독립된 능력치 레코드가 아닙니다.';
    return;
  }
  if (slot) {
    if (record.recordIndex === 303) {
      group("기본 능력치", [304, 305, 306, 307].map(id => {
        const row=findEditorDisplayRow('pilot',id);
        return makeButton(id,`기본 능력치 ${id-303}`,"stats",
          `선택 정보에 따라 가져오는 ROM 원본 #${id}. 정신기·특수능력은 별도 원본입니다.`,
          row?`격투 ${row.atk} · 사격 ${row.shot}`:null);
      }));
    } else {
      group("능력치 연결 미확인", [makeButton(303, "#303 능력치 원본", "sources",
        "#302의 능력치 공급원은 아직 확인하지 못했습니다. 확인된 다른 주인공 자리 #303의 능력치 원본을 볼 수 있습니다.")]);
    }
    const first = record.recordIndex === 302 ? 310 : 308;
    group("정신기·특수능력 원본", [
      makeButton(first, `뉴타입·실드 #${first}`, "lists", "뉴타입·실드·베어내기와 기본 정신커맨드를 편집합니다."),
      makeButton(first + 1, `저력 #${first + 1}`, "lists", "저력·베어내기와 기본 정신커맨드를 편집합니다."),
    ]);
    elements.pilotHeroLinksNote.textContent = "이 자리 대신 원본을 고칩니다.";
    elements.pilotHeroLinksNote.title = record.recordIndex === 302
      ? "게임이 선택 정보에 따라 정신기·특수능력 습득표를 이 자리로 복사합니다. 능력치 공급원은 미확인입니다. 생일 등에 따른 이후 덮어쓰기 경로까지 확인한 것은 아닙니다."
      : "게임이 선택 정보에 따라 원본 능력치와 습득표를 복사해 이 자리를 구성합니다. 생일 등에 따른 이후 덮어쓰기 경로까지 확인한 것은 아닙니다.";
    return;
  }
  state.editorHeroOrigin = source;
  elements.pilotHeroReturnButton.dataset.heroTarget = String(source);
  elements.pilotHeroReturnButton.dataset.heroSection = "sources";
  if (record.role === "hero-head") {
    const listId = 308 + record.recordIndex % 2;
    elements.pilotHeroTargets.append(makeButton(listId, "정신·특수", "lists", "이 능력치 원본과 같은 선택 정보로 가져오는 습득표를 엽니다."));
    elements.pilotHeroLinksNote.textContent = "정신기·특수능력은 별도 원본";
  }
}

function handleHeroEditorLink(event) {
  const button = event.target.closest?.("[data-hero-target]");
  if (!button || button.disabled) return false;
  const recordIndex = Number(button.dataset.heroTarget);
  const record = findEditorDisplayRow("pilot", recordIndex);
  if (!record || (record.recordKind !== "hero-slot" && heroSourceSlot(record) === null)) return false;
  const fields = button.dataset.heroSection === "stats" ? ["atk"]
    : button.dataset.heroSection === "lists" ? ["spirits"] : [];
  if (record.recordKind === "hero-slot") state.editorHeroOrigin = recordIndex;
  else state.editorHeroOrigin = heroSourceSlot(record);
  const moved = fields.length ? focusEditorChange("pilot", recordIndex, fields) : jumpToEditorRecord("pilot", recordIndex);
  if (moved && fields.length) requestAnimationFrame(() => {
    if (state.editorSelected.pilot !== recordIndex) return;
    const target = fields[0] === "spirits"
      ? EDITOR_UI.pilot.form.querySelector(".pilot-mental-slot select")
      : EDITOR_UI.pilot.form.querySelector('[data-editor-field="atk"]');
    editorLayouts.get("pilot")?.reveal(target);
    target?.focus?.({ preventScroll: true });
  });
  if (moved && !fields.length) elements.pilotHeroTargets.querySelector("[data-hero-target]")?.focus?.({ preventScroll: true });
  return moved;
}

// ---- 지형 적응도: 게임 화면처럼 공·육·해·우 알파벳 ---------------------------------------------------------
// 저장값은 정수 그대로다(기체·파일럿 0..4, 무기는 2비트 네 칸을 한 바이트로 묶은 값). 화면만 글자로 보여 준다.

function buildTerrainGrid(container, kind) {
  const choices = kind === "weapon" ? WEAPON_GRADE_CHOICES : GRADE_CHOICES;
  const fields = TERRAIN_SCREEN_ORDER.map((key) => {
    const label = document.createElement("label");
    label.className = "terrain-field";
    const name = document.createElement("span");
    name.className = "editor-field-name";
    name.textContent = TERRAIN_LABELS[key];
    name.title = TERRAIN_NAMES[key];
    const select = document.createElement("select");
    select.className = "terrain-select";
    select.setAttribute("aria-label", `${TERRAIN_NAMES[key]} 지형 적응도`);
    if (kind === "weapon") {
      select.dataset.weaponTerrain = key;
    } else {
      select.dataset.editorField = key;
      select.dataset.gradeKind = kind;
    }
    // 칸에는 게임 화면처럼 글자만 보이고, 글자의 배율은 아래 한 줄 범례와 선택지의 낭독 이름이 알려 준다.
    for (const choice of choices) {
      const option = document.createElement("option");
      option.value = String(choice.value);
      option.textContent = choice.letter;
      option.setAttribute("aria-label", choice.label);
      select.append(option);
    }
    label.append(name, select);
    return label;
  });
  container.replaceChildren(...fields);
  // 글자마다의 배율은 제목줄 오른쪽에 한 줄로 둔다(자리가 모자라면 제목 아래로 내려간다).
  const heading = elements[`${kind}TerrainHeading`];
  let legend = heading?.querySelector?.(".terrain-legend");
  if (heading && !legend) {
    legend = document.createElement("span");
    legend.className = "terrain-legend";
    heading.append(legend);
  }
  if (legend) legend.textContent = choices.map((choice) => choice.label).join(" · ");
  if (kind === "weapon") {
    weaponTerrainReset.type = "button";
    weaponTerrainReset.className = "editor-diff-reset is-empty";
    weaponTerrainReset.dataset.editorResetField = "terrain";
    elements.weaponTerrainHeading.append(weaponTerrainReset);
  }
}

// 되돌리기 단추의 상태: 바뀐 값이 있을 때만 누를 수 있고, 원래 값과 지금 값을 알려 준다.
function applyResetButtonState(reset, label, original, current, changed, format = formatEditorValue) {
  reset.disabled = !changed;
  reset.classList.toggle("is-empty", !changed);
  reset.setAttribute("aria-hidden", String(!changed));
  if (changed) {
    reset.textContent = "↶";
    reset.setAttribute(
      "aria-label",
      `${label} 불러온 값 ${format(original)}, 현재 값 ${format(current)}. 누르면 불러온 값으로 되돌립니다.`,
    );
    reset.title = `불러온 값으로 되돌리기 (${format(current)} → ${format(original)})`;
  } else {
    reset.textContent = "변경 없음";
    reset.removeAttribute("aria-label");
    reset.removeAttribute("title");
  }
}

// 목록에 없는 저장값(파일럿 표 꼬리 블록의 4 초과 값)은 "?n"으로 보이고 고칠 수 없다.
function setGradeSelectValue(select, value) {
  for (const option of [...select.options]) {
    if (option.dataset.extra) option.remove();
  }
  if (value === null) {
    select.value = "";
    select.selectedIndex = -1;
    return;
  }
  if (![...select.options].some((option) => Number(option.value) === value)) {
    const extra = document.createElement("option");
    extra.value = String(value);
    extra.textContent = `?${value}`;
    extra.dataset.extra = "1";
    select.append(extra);
  }
  select.value = String(value);
}

function terrainHeadingFor(type) {
  return type === "unit" ? elements.unitTerrainHeading : type === "pilot" ? elements.pilotTerrainHeading : elements.weaponTerrainHeading;
}

function renderWeaponTerrain(record) {
  const stats = Boolean(record) && record.statsValid !== false && Number.isSafeInteger(record.terrain);
  const parts = stats ? splitWeaponTerrain(record.terrain) : null;
  const original = stats && record.original && Number.isSafeInteger(record.original.terrain)
    ? splitWeaponTerrain(record.original.terrain)
    : null;
  for (const select of elements.weaponTerrainGrid.querySelectorAll("select")) {
    const key = select.dataset.weaponTerrain;
    select.value = parts ? String(parts[key]) : "";
    if (!parts) select.selectedIndex = -1;
    select.disabled = !record || isLockedRecord(record) || (scalarNightly() && !record.nightlyEditableFields?.includes("terrain"));
    const changed = Boolean(parts && original && parts[key] !== original[key]);
    select.classList.toggle("is-modified", changed);
    select.closest?.("label")?.classList.toggle("is-modified", changed);
  }
  const changed = Boolean(record?.original) && record.terrain !== record.original.terrain;
  applyResetButtonState(weaponTerrainReset, "지형 적응", record?.original?.terrain, record?.terrain, changed, weaponGradeLetters);
}

function weaponGradeLetters(byte) {
  return Number.isSafeInteger(byte) ? TERRAIN_SCREEN_ORDER.map((key) => splitWeaponTerrainLetter(byte, key)).join("") : "";
}

function splitWeaponTerrainLetter(byte, key) {
  const choice = WEAPON_GRADE_CHOICES.find((candidate) => candidate.value === splitWeaponTerrain(byte)[key]);
  return choice?.letter ?? "?";
}

function handleEditorFormChange(type, event) {
  const target = event.target;
  if (type === "weapon" && target.dataset?.weaponTerrain) {
    updateWeaponTerrainFromForm();
    return;
  }
  if (!target.matches?.("select[data-editor-field]")) return;
  if (type === "unit" && /^ability[1-4]$/.test(target.dataset.editorField ?? "") && target.value === "0") {
    const slot = Number(target.dataset.editorField.slice(-1)) - 1;
    if (selectedEditorRow("unit")?.[target.dataset.editorField]) {
      removeSelectedUnitAbility(slot);
      return;
    }
  }
  updateEditorRowFromForm(type);
  if (type === "unit" && /^ability\d$/.test(target.dataset.editorField ?? "")) {
    renderUnitSpecialAbilities(selectedEditorRow("unit"));
  }
}

function updateWeaponTerrainFromForm() {
  const row = selectedEditorRow("weapon");
  if (!row) return;
  const parts = {};
  for (const select of elements.weaponTerrainGrid.querySelectorAll("select")) {
    parts[select.dataset.weaponTerrain] = Number(select.value);
  }
  row.terrain = joinWeaponTerrain(parts);
  renderWeaponTerrain(row);
  refreshRecordOption("weapon", row);
  updateEditorStatus("weapon", row);
}

// 지형 도움말: 칸마다 어떤 글자가 어느 정도로 확인됐는지는 도움말 카드가 보여 준다.
function ensureTerrainHelp(type) {
  const heading = terrainHeadingFor(type);
  if (heading.dataset.helpBound) return;
  heading.dataset.helpBound = "1";
  const help = gameplayHelpButton(() => terrainHelpInfo(type));
  // 무기 제목줄에는 되돌리기 단추가 먼저 와 있다. 정보 단추는 글자 끝에 붙도록 그 앞에 끼운다.
  if (type === "weapon" && weaponTerrainReset.parentNode === heading) heading.insertBefore(help, weaponTerrainReset);
  else heading.append(help);
}

// ---- 기체의 무기 목록, 무기의 사용 기체 ---------------------------------------------------------------------

const WEAPON_LIST_PROBLEMS = Object.freeze({
  "record-too-short": "기체 레코드가 무기 목록을 담기에는 짧습니다",
  "count-out-of-range": "기록된 무기 수가 16개를 넘습니다",
  unterminated: "목록의 끝 표시가 없습니다",
  "count-mismatch": "기록된 무기 수와 실제 항목 수가 다릅니다",
  "length-mismatch": "레코드 길이가 목록 길이와 맞지 않습니다",
  "index-out-of-range": "무기 표 밖의 번호가 들어 있습니다",
  "no-weapon-table": "무기 표를 읽지 못했습니다",
});

function unitNameForOwner(unitIndex) {
  const unit = rowIndexMaps.unit.get(unitIndex);
  return unit ? editorRowName(unit) : `기체 #${unitIndex}`;
}

function weaponOwnerUnits(row) {
  return row.ownerUnits ?? [...new Set((row.owners ?? []).map((owner) => owner.unit))];
}

function weaponOwnerNames(row) {
  return row.ownerNames ?? weaponOwnerUnits(row).map(unitNameForOwner);
}

// 목록 한 줄에 쓰는 사용 기체 요약. 연결을 읽지 못한 경우를 "없음"과 섞어 말하지 않는다.
function weaponOwnerSummary(row) {
  const units = weaponOwnerUnits(row);
  const ownership = row.ownership ?? (units.length > 0 ? "owned" : "unknown");
  if (ownership === "owned" && units.length > 0) {
    const first = unitNameForOwner(units[0]);
    return units.length === 1 ? `사용 기체 ${first}` : `사용 기체 ${first} 외 ${units.length - 1}대`;
  }
  if (ownership === "unowned") return "사용 기체 없음";
  if (ownership === "unverified") return "사용 기체 확인 불가";
  return "";
}

function jumpButton(type, index, className) {
  const wrapper = document.createElement("div");
  wrapper.setAttribute("role", "listitem");
  const button = document.createElement("button");
  button.type = "button";
  button.className = className;
  button.dataset.jumpType = type;
  button.dataset.jumpIndex = String(index);
  wrapper.append(button);
  return { wrapper, button };
}

function textSpan(className, text) {
  const span = document.createElement("span");
  span.className = className;
  span.textContent = text;
  return span;
}

const CRUISER_PRESETS=Object.freeze(['g-cruiser','s-g-cruiser']);
const SRW4_CRUISER_REQUIRED='G크루저 변형은 제4차 일본판 Rev 1 원본의 그림만 사용합니다. 기타 → 제4차에서 원본을 연결해 주세요.';
// One empty number has to stay: it is the pattern the others are restored from.
function freeUnitRows(){
  const empty=state.editorUnits.filter(row=>!row.construction&&row.recordKind==='unused-filler'),free=empty.filter(row=>row.restorationEligible);
  return free.slice(0,empty.length-1);
}
const UNIT_NUMBERS_USED='이 디스크에 추가할 수 있는 기체를 모두 추가했습니다. 다른 기체를 넣으려면 저장하지 않은 추가를 취소해 주세요.';
function hasSrw4CruiserSource(){return state.editorSrw4Connected===true||state.editorUnits.some(row=>row.srw4Native===true);}
function renderUnitConstructionChoice() {
  const select=byId('unitConstructionChoice');
  select.hidden=scalarNightly();
  const canCreate=freeUnitRows().length>0;
  const current=selectedEditorRow('unit');
  const canUpgrade=state.editorUnits.some(row=>row.construction&&row.editable!==false);
  // G-Cruiser art comes only from the connected 4th SRW Rev 1 source (기타 → 제4차); no drawn art is shipped.
  const rev1=hasSrw4CruiserSource();
  const disabled=!state.editorSessionToken||anyJobBusy()||!canCreate&&!canUpgrade&&!current?.pendingConstruction;
  const signature=`${canCreate}:${canUpgrade}:${Boolean(current?.pendingConstruction)}:${current?.pendingConstructionUpgrade}:${disabled}:${rev1}`;
  if(select.dataset.constructionState===signature)return;
  select.dataset.constructionState=signature;
  select.replaceChildren(...[['',!canCreate?'빈 기체 번호 없음':canUpgrade?'＋ 추가 / 갱신':'＋ 기체 추가'],
    ...UNIT_CONSTRUCTION_VISIBLE_PRESETS.map(p=>[p.id,(p.id==='g-cruiser'?'Ex-S / G크루저 변형':p.id==='s-g-cruiser'?'S건담 / G크루저 변형':p.name)+(CRUISER_PRESETS.includes(p.id)&&!rev1?' · 제4차 Rev 1 연결 필요':'')]),...(canUpgrade?[['upgrade','추가한 기체 구성 갱신…']]:[]),...(current?.pendingConstruction?[['cancel',current.pendingConstructionUpgrade!==undefined?'현재 갱신 취소':'현재 추가 취소']]:[])].map(([value,text])=>{
      const option=document.createElement('option');option.value=value;option.textContent=text;
      option.disabled=value!==''&&value!=='cancel'&&value!=='upgrade'&&(!canCreate||CRUISER_PRESETS.includes(value)&&!rev1);return option;
    }));
  select.value='';select.disabled=disabled;
  select.title=!canCreate?UNIT_NUMBERS_USED:canUpgrade?'미사용 기체 추가 · 이미 추가한 기체의 능력치·무장 비교 후 선택 갱신':'남은 그래픽으로 빈 자리에 기체 구성 · 기체별 능력치·무장과 독립 스마트건·인컴 적용';
}
function changeUnitConstruction() {
  const select=byId('unitConstructionChoice'),value=select.value;select.value='';
  if(!state.editorSessionToken||anyJobBusy()||!value)return;
  if(!validateEditorForms())return;
  if(value==='upgrade'){unitUpgradeUI.open();return;}
  let target;
  if(value==='cancel'){
    target=selectedEditorRow('unit');
    const group=target?.constructionGroup,rootId=target?.constructionGroupRoot,cancelledPreset=target?.construction?.preset??target?.pendingConstruction;
    const pair=['ex-s-cruiser','s-cruiser'].includes(group)?state.editorUnits.filter(u=>u.constructionGroup===group&&u.pendingConstruction&&u.constructionGroupRoot===rootId):[];
    const leaving=[...new Set([target,...pair])];
    if(breaksSrw4Set(state.editorUnits,leaving)){
      announce('제4차 7형태는 묶음으로 취소해야 합니다. 기타 → 제4차 → 가져오기 취소를 사용해 주세요.');return;
    }
    if(!cancelUnitConstruction(target,{spare:true}))return;
    for(const row of pair)if(row!==target)cancelUnitConstruction(row,{spare:true});
    if(['ex-s-cruiser','s-cruiser'].includes(group)||['s-gundam','ex-s-gundam'].includes(cancelledPreset))withdrawAliceProposal();
    pruneConstructionWeaponClones(state.editorUnits,state.editorWeapons);
  }else{
    const free=freeUnitRows();target=free[0];
    if(free.length<(CRUISER_PRESETS.includes(value)?2:1)){announce(UNIT_NUMBERS_USED);return;}
    const p=unitConstructionPreset(value),donor=state.editorUnits.find(row=>row.recordIndex===p?.donor);
    if(!target||!p||!UNIT_CONSTRUCTION_VISIBLE_PRESETS.some(item=>item.id===value))return;
    if(CRUISER_PRESETS.includes(value)&&!hasSrw4CruiserSource()){announce(SRW4_CRUISER_REQUIRED);return;}
    try{
      if(['g-cruiser','s-g-cruiser'].includes(value)&&!state.editorBattleComponentsAvailable)throw new RangeError('새 전투 그림 원본을 확인할 수 없습니다.');
      const plan=value==='s-g-cruiser'?planSCruiserConstruction(state.editorUnits,state.editorWeapons,state.editorGameId):value==='g-cruiser'?planExSCruiserConstruction(state.editorUnits,state.editorWeapons,state.editorGameId):planConceptUnitConstruction(target,state.editorUnits,state.editorWeapons,value,state.editorGameId);
      for(const update of plan.weaponUpdates)replaceUnitRow(update.target,update.row);
      if(plan.units){for(const row of plan.units)replaceUnitRow(state.editorUnits.find(u=>u.recordIndex===row.recordIndex),row);target=state.editorUnits.find(u=>u.recordIndex===plan.units[1].recordIndex);}
      else replaceUnitRow(target,plan.unit);
      if(isAliceUnit({preset:value})){
        const marker=connectDefaultAlice(state.editorAliceRows[0],plan.units?.[0]?.recordIndex??target.recordIndex,{explicitChoice:state.editorAliceHeld||state.editorAliceCrewExplicit});if(marker&&!state.editorAliceConstructionDefault)state.editorAliceConstructionDefault=marker;syncAlicePilotView();
      }
    }catch(error){announce(error.code==='EDITOR_CONSTRUCTION_WEAPON_FULL'?error.message:'이 파일에서는 해당 기체를 구성할 수 없습니다.');return;}
  }
  searchTextCache.delete(target);optionNodes.unit.clear();optionNodes.weapon.clear();
  if(value==='cancel'||isAliceUnit({preset:value})){optionNodes.pilot.clear();listNeedsBuild.pilot=true;}
  rebuildEditorRowIndex();
  refreshUnitWeaponOwnership();
  if(value==='cancel'){
    state.editorSelected.unit=null;renderRecordList('unit');renderEditorRecord('unit',selectedEditorRow('unit'));
  }else jumpToEditorRecord('unit',target.recordIndex);
  updateEditorStatus('unit',target);
  animationPreview.refreshChoices();unitAnimationPreview.select();
  announce(value==='cancel'?'새 기체 추가를 취소했습니다.':`${target.name} #${target.recordIndex} 구성 · 수치와 무장을 수정할 수 있습니다.${isAliceUnit(target)&&state.editorAliceRows.length?aliceRiders().includes(target.recordIndex)?' ALICE가 함께 탑니다. 파일럿 탭에서 바꿀 수 있습니다.':' ALICE는 타지 않습니다.':''}`);
}

const WEAPON_NUMBERS_USED='이 디스크에 추가할 수 있는 독립 무기를 모두 추가했습니다. 저장하지 않은 복제를 취소하면 다시 쓸 수 있습니다.';
// An older v0.4 build opens for its numbers only: units and weapon copies come
// with the move to the newest one, so their controls do not stand there spent.
function renderWeaponCloneControls(){
 byId('weaponCloneButton').hidden=scalarNightly();
 const row=selectedEditorRow('weapon'),free=state.editorWeapons.filter(r=>r.cloneEligible&&!r.weaponClone),busy=anyJobBusy(),button=byId('weaponCloneButton'),cancel=byId('weaponCloneCancel');
 button.disabled=busy||!state.editorSessionToken||!row?.editable||Boolean(row.weaponClone);
 button.title=free.length?`선택한 무기를 별도 번호에 복제 · 남은 빈 번호 ${free.length}개`:WEAPON_NUMBERS_USED;
 cancel.hidden=!row?.pendingWeaponClone;cancel.disabled=busy;
}
// Same dialog as the editor notice (editor-notice.mjs): asked before every clone.
function confirmWeaponClone(source){
 return new Promise(resolve=>{
  const dialog=document.createElement('dialog');dialog.className='editor-notice';
  dialog.setAttribute('aria-labelledby','weaponCloneNoticeTitle');dialog.setAttribute('aria-describedby','weaponCloneNoticeText');
  const title=document.createElement('h2');title.id='weaponCloneNoticeTitle';title.textContent='무기 독립 복제';
  const text=document.createElement('p');text.id='weaponCloneNoticeText';
  text.textContent=`선택한 무기(${editorRowName(source)} #${source.recordIndex})를 빈 무기 번호에 복제합니다. 복제한 번호는 BIN으로 저장한 뒤에는 지울 수 없습니다. 저장하기 전에는 「복제 취소」로 되돌릴 수 있습니다.`;
  const actions=document.createElement('div');actions.className='editor-notice-actions';
  const cancel=document.createElement('button'),accept=document.createElement('button');
  cancel.type=accept.type='button';cancel.textContent='취소';accept.textContent='복제';accept.className='is-primary';
  const finish=agreed=>{dialog.close();dialog.remove();resolve(agreed);};
  cancel.addEventListener('click',()=>finish(false));accept.addEventListener('click',()=>finish(true));
  dialog.addEventListener('cancel',event=>{event.preventDefault();finish(false);});
  actions.append(cancel,accept);dialog.append(title,text,actions);document.body.append(dialog);dialog.showModal();cancel.focus();
 });
}
async function cloneSelectedWeapon(){
 const source=selectedEditorRow('weapon');let target=state.editorWeapons.find(r=>r.cloneEligible&&!r.weaponClone);
 if(!byId('weaponCloneButton').disabled&&source&&!target){announce(WEAPON_NUMBERS_USED);return;}
 if(byId('weaponCloneButton').disabled||!source||!target||!weaponNameControl.validate({report:true}))return;
 if(!validateEditorForms())return;
 if(!await confirmWeaponClone(source))return;
 // The session may have changed while the dialog was open.
 if(selectedEditorRow('weapon')!==source)return;target=state.editorWeapons.find(r=>r.cloneEligible&&!r.weaponClone);
 if(byId('weaponCloneButton').disabled||!target)return;
 try{replaceUnitRow(target,createWeaponCloneRow(target,source,state.editorGameId));}
 catch(error){showEditorError('무기를 복제할 수 없습니다',koreanMessage(error,'이 무기는 복제할 수 없습니다. 다른 무기를 골라 주세요.'));return;}
 searchTextCache.delete(target);optionNodes.weapon.clear();rebuildEditorRowIndex();refreshUnitWeaponOwnership();
 jumpToEditorRecord('weapon',target.recordIndex);updateEditorStatus('weapon',target);unitAnimationPreview.refreshChoices();announce(`무기 #${source.recordIndex} → #${target.recordIndex} 독립 복제. 이름과 수치를 바꾼 뒤 기체 무장에 추가할 수 있습니다.`);
}
function cancelSelectedWeaponClone(){
 const row=selectedEditorRow('weapon');if(byId('weaponCloneCancel').disabled||!row?.pendingWeaponClone)return;
 if(!validateEditorForms())return;
 const used=[...planUnitLoadouts(state.editorUnits,state.editorWeapons).values()].some(list=>list.entries.some(e=>e.weaponIndex===row.recordIndex));
 if(used){announce('이 복제 무기를 쓰는 기체 무장을 먼저 다른 무기로 바꾸거나 추가를 취소해 주세요.');return;}
 const source=row.weaponClone.sourceRecordIndex;if(!cancelWeaponClone(row))return;
 searchTextCache.delete(row);optionNodes.weapon.clear();rebuildEditorRowIndex();refreshUnitWeaponOwnership();jumpToEditorRecord('weapon',source);updateEditorStatus('weapon',row);unitAnimationPreview.refreshChoices();
}

function renderUnitWeapons(record) {
  const list = record ? pendingUnitWeapons(record, state.editorWeapons,state.editorUnits) : null;
  const container = elements.unitWeaponList;
  container.setAttribute("aria-label", record ? `${editorRowName(record)} 기체 무장` : "기체 무장");
  const entries = list && list.status !== "unknown" && !list.placeholder ? list.entries : [];
  if(!entries.some(entry=>entry.weaponIndex===unitPreviewWeapon))unitPreviewWeapon=entries[0]?.weaponIndex??null;
  unitWeaponEditor.context(record?.recordIndex??null,entries.map(entry=>entry.weaponIndex));
  elements.unitWeaponSearch.hidden = !record || record.editable === false || list?.status !== 'known' || list.placeholder;
  elements.unitWeaponToolbar.hidden=elements.unitWeaponSearch.hidden;
  const query = normalizeSearch(elements.unitWeaponSearch.value).replace(/^#/, '');
  const previousAdd=elements.unitWeaponAddChoice.value;
  elements.unitWeaponAddChoice.replaceChildren(...state.editorWeapons.filter(candidate=>!query||normalizeSearch(`${editorRowName(candidate)} ${candidate.recordIndex}`).includes(query)).map(candidate=>{
    const option=document.createElement('option');option.value=String(candidate.recordIndex);option.textContent=`#${candidate.recordIndex} ${editorRowName(candidate)}${candidate.ownership==='unowned'?' · 미연결':''}`;return option;
  }));
  if([...elements.unitWeaponAddChoice.options].some(option=>option.value===previousAdd))elements.unitWeaponAddChoice.value=previousAdd;
  const canAdd=(record?.weaponAdditionLimit??0)>(record?.weaponAdditions?.length??0)&&!elements.unitWeaponSearch.hidden;
  elements.unitWeaponAddChoice.disabled=!canAdd;
  elements.unitWeaponAddButton.disabled=!canAdd||!elements.unitWeaponAddChoice.options.length;
  elements.unitWeaponAddButton.title=canAdd?'선택한 무기를 새 개조 슬롯에 추가합니다.':'한 기체의 무장은 최대 16개입니다. 원래 목록이 불명확한 기체는 추가할 수 없습니다.';
  if (!entries.some(entry => entry.weaponIndex === unitPreviewWeapon)) unitPreviewWeapon = entries[0]?.weaponIndex ?? null;
  byId('unitAnimationButton').disabled = !entries.length || state.editorBusy;
  const items = entries.map((entry) => {
    const weapon = rowIndexMaps.weapon.get(entry.weaponIndex) ?? null;
    const name = weapon ? editorRowName(weapon) : `무기 #${entry.weaponIndex}`;
    const { wrapper, button } = jumpButton("weapon", entry.weaponIndex, "unit-weapon-entry");
    delete button.dataset.jumpType;delete button.dataset.jumpIndex;
    button.dataset.unitWeaponSelect=String(entry.weaponIndex);
    wrapper.classList.add('unit-weapon-row');
    if (!weapon) button.disabled = true;
    const flags = [];
    if (entry.requiresInvestment) flags.push("추가 투자 필요");
    if (entry.requiresFlag) flags.push(`조건 플래그 ${entry.flagNumber}`);
    const stats = weapon ? `공격 ${formatEditorValue(weapon.attack)} · 사정 ${weapon.minRange}–${weapon.maxRange}` : "무기 표에서 찾을 수 없음";
    button.title = `무장 ${entry.entryIndex + 1} · 개조 슬롯 ${entry.slot} · 누르면 이 무장 영역에서 무기 수치를 수정합니다. 같은 무기 번호를 쓰는 모든 기체에 적용됩니다.`;
    button.setAttribute(
      "aria-label",
      `무장 ${entry.entryIndex + 1}, 개조 슬롯 ${entry.slot}, ${name}, ${stats}${flags.length ? `, ${flags.join(", ")}` : ""}. 이곳에서 무기 수치 수정.`,
    );
    button.append(
      textSpan("weapon-entry-slot", `무장 ${entry.entryIndex + 1} · 개조 슬롯 ${entry.slot}`),
      textSpan("weapon-entry-name", name),
      textSpan("weapon-entry-stats", stats),
    );
    if (flags.length) button.append(textSpan("weapon-entry-flags", flags.join(" · ")));
    if (record?.editable !== false && list?.status === 'known' && !list.placeholder) {
      const field = entry.added ? `addition${entry.additionIndex+1}` : UNIT_WEAPON_FIELDS[entry.entryIndex];
      const controls = document.createElement('div');
      controls.className = 'unit-weapon-edit';
      const choice = document.createElement('select');
      choice.setAttribute('aria-label', `무장 ${entry.entryIndex + 1} 교체 · 개조 슬롯 ${entry.slot}`);
      choice.dataset.unitWeaponField = field;
      for (const candidate of state.editorWeapons) {
        if (candidate.recordIndex !== entry.weaponIndex && query && !normalizeSearch(`${editorRowName(candidate)} ${candidate.recordIndex}`).includes(query)) continue;
        const option = document.createElement('option');
        option.value = String(candidate.recordIndex);
        option.textContent = `#${candidate.recordIndex} ${editorRowName(candidate)}${candidate.ownership === 'unowned' ? ' · 미연결' : ''}`;
        choice.append(option);
      }
      choice.value = String(entry.weaponIndex);
      const reset = document.createElement('button');
      reset.type = 'button'; reset.textContent = entry.added?'×':'↶';
      reset.setAttribute('aria-label',entry.added?`추가 무장 ${entry.additionIndex+1} 삭제`:`무장 ${entry.entryIndex + 1} 원래 무기로 되돌리기`);
      reset.disabled = !entry.added&&record[field] === record.original?.[field];
      const apply = value => {
        if(!unitWeaponEditor.validate({report:true})){choice.value=String(entry.weaponIndex);return;}
        const candidate={...record,weaponAdditions:[...(record.weaponAdditions??[])]};
        if(entry.added){if(value===null)candidate.weaponAdditions.splice(entry.additionIndex,1);else candidate.weaponAdditions[entry.additionIndex]=value;}else candidate[field]=value;
        try{pendingUnitWeapons(candidate,state.editorWeapons,state.editorUnits);}catch{choice.value=String(entry.weaponIndex);announce('변형·합체 기체와 공유하는 개조 또는 잔탄 칸이 부족합니다.');return;}
        if(entry.added){if(value===null)record.weaponAdditions.splice(entry.additionIndex,1);else record.weaponAdditions[entry.additionIndex]=value;}
        else record[field] = value;
        refreshUnitWeaponOwnership();
        renderUnitWeapons(record);
        refreshRecordOption('unit',record);
        unitWeaponScroller.refresh({ focusField: field });
        updateEditorStatus('unit', record);
        container.querySelector(`[data-unit-weapon-field="${field}"]`)?.focus({ preventScroll: true });
      };
      choice.addEventListener('change', () => {
        const id = Number(choice.value);
        if (!state.editorWeapons.some(row => row.recordIndex === id)) return;
        apply(id);
      });
      reset.addEventListener('click', () => apply(entry.added?null:record.original[field]));
      controls.append(choice, reset);
      wrapper.append(controls);
      wrapper.classList.toggle('is-modified', entry.added||record[field] !== record.original?.[field]);
    }
    if (!PUBLIC_EDITOR_FEATURES.runtimePreview) return wrapper;
    const preview = document.createElement('button');
    preview.type = 'button'; preview.className = 'unit-slot-preview'; preview.textContent = '▶';
    preview.setAttribute('aria-label', `${name} 연출 미리보기`);
    preview.title = `${name} 연출 미리보기`;
    preview.disabled = !weapon || state.editorBusy;
    preview.addEventListener('click', () => {
      unitPreviewWeapon = entry.weaponIndex;
      unitAnimationPreview.select(); unitAnimationPreview.show();
    });
    wrapper.append(preview);
    return wrapper;
  });
  container.replaceChildren(...items);
  highlightUnitWeapon(unitWeaponEditor.selected());
  const note = elements.unitWeaponNote;
  note.classList.remove("is-caution");
  if (!record) {
    note.textContent = "";
  } else if (!list) {
    note.textContent = "기체 무장 정보를 받지 못했습니다.";
    note.classList.add("is-caution");
  } else if (list.status === "known" && list.placeholder) {
    note.textContent = "무기 정보가 없는 자리 채움 레코드입니다.";
  } else if (list.status === "known") {
    note.textContent = entries.length === 0
      ? "등록된 무기가 없습니다."
      : "선택해 편집 · 개조 슬롯·조건 유지 · 최대 16개";
  } else if (list.status === "inconsistent") {
    note.textContent = `주의: 기록된 무기 수(${list.declaredCount}개)와 목록에 실제로 있는 항목 수(${list.terminatedCount}개)가 달라 어느 쪽이 맞는지 확인하지 못했습니다. 목록 끝 표시 앞의 항목만 보여 줍니다.`;
    note.classList.add("is-caution");
  } else {
    const reasons = (list.problems ?? []).map((problem) => WEAPON_LIST_PROBLEMS[problem] ?? "알 수 없는 문제");
    note.textContent = `주의: 기체 무장을 안전하게 읽지 못해 보여 주지 않습니다${reasons.length ? ` (${reasons.join(", ")})` : ""}.`;
    note.classList.add("is-caution");
  }
  note.title = note.textContent;
  const count = list && list.status !== "unknown" && !list.placeholder ? String(entries.length) : "";
  elements.unitWeaponTotal.textContent = count ? `${count}개` : "";
  elements.unitWeaponPageCount.textContent = count;
  unitWeaponScroller.refresh({ recordKey: record?.recordIndex ?? null });
  unitAnimationPreview.select();
}

function highlightUnitWeapon(id) {
  for(const button of elements.unitWeaponList.querySelectorAll('[data-unit-weapon-select]')) {
    const selected=id!==null&&Number(button.dataset.unitWeaponSelect)===id;
    button.setAttribute('aria-pressed',String(selected));button.closest('.unit-weapon-row').classList.toggle('is-selected',selected);
    const weapon=rowIndexMaps.weapon.get(Number(button.dataset.unitWeaponSelect));
    const stats=button.querySelector('.weapon-entry-stats');
    if(stats&&weapon)stats.textContent=`공격 ${formatEditorValue(weapon.attack)} · 사정 ${weapon.minRange}–${weapon.maxRange}`;
  }
}

function addSelectedUnitWeapon(){
  const row=selectedEditorRow('unit'),id=Number(elements.unitWeaponAddChoice.value);
  if(!row||row.editable===false||elements.unitWeaponAddButton.disabled||state.editorBusy)return;
  if(!unitWeaponEditor.validate({report:true}))return;
  const wanted=[...(row.weaponAdditions??[]),id];
  if(wanted.length>(row.weaponAdditionLimit??0))return;
  try{pendingUnitWeapons({...row,weaponAdditions:wanted},state.editorWeapons,state.editorUnits);}catch{announce('변형·합체 기체와 공유하는 개조 또는 잔탄 칸이 부족합니다.');return;}
  row.weaponAdditions=wanted;refreshUnitWeaponOwnership();renderUnitWeapons(row);refreshRecordOption('unit',row);updateEditorStatus('unit',row);
  const field=`addition${wanted.length}`;unitWeaponScroller.refresh({focusField:field});
  elements.unitWeaponList.querySelector(`[data-unit-weapon-field="${field}"]`)?.focus({preventScroll:true});
}

function refreshUnitWeaponOwnership() {
  const plans=planUnitLoadouts(state.editorUnits,state.editorWeapons);
  const linkage = unitsOfWeapon(state.editorUnits.map(row => ({ ...row, weaponList:plans.get(row.recordIndex) })));
  for (const row of state.editorWeapons) {
    const next=weaponOwnership(row.recordIndex, linkage);
    const changed=row.ownership!==next.ownership||JSON.stringify(row.owners)!==JSON.stringify(next.owners)||JSON.stringify(row.unverifiedOwnerUnits)!==JSON.stringify(next.unverifiedOwnerUnits);
    Object.assign(row,next);
    if(changed){searchTextCache.delete(row);refreshRecordOption('weapon',row);}
  }
  listNeedsBuild.weapon = true;
}

function renderWeaponOwners(record) {
  const container = elements.weaponOwnerList;
  const note = elements.weaponOwnerNote;
  note.classList.remove("is-caution");
  if (!record) {
    container.replaceChildren();
    note.textContent = "";
    elements.weaponOwnerCount.textContent = "";
    return;
  }
  const ownership = record.ownership ?? "unknown";
  const slotsByUnit = new Map();
  for (const owner of record.owners ?? []) {
    const slots = slotsByUnit.get(owner.unit) ?? [];
    if (!slots.includes(owner.slot)) slots.push(owner.slot);
    slotsByUnit.set(owner.unit, slots);
  }
  const unverified = ownership === "unverified" ? record.unverifiedOwnerUnits ?? [] : [];
  const chips = [
    ...[...slotsByUnit].map(([unit, slots]) => ({ unit, slots, unverified: false })),
    ...unverified.map((unit) => ({ unit, slots: [], unverified: true })),
  ].map((chip) => {
    const { wrapper, button } = jumpButton("unit", chip.unit, `owner-chip${chip.unverified ? " is-unverified" : ""}`);
    const name = unitNameForOwner(chip.unit);
    const detail = chip.unverified ? "확인 불가" : `개조 슬롯 ${chip.slots.join(", ")}`;
    button.setAttribute("aria-label", `${name}, 번호 ${chip.unit}, ${detail}. 누르면 이 기체로 이동합니다.`);
    button.title = "누르면 이 기체로 이동합니다.";
    entityArtwork.append(button, { unitId: chip.unit }, { pilot: false });
    button.append(textSpan("owner-chip-name", name), textSpan("owner-chip-meta", `#${chip.unit} · ${detail}`));
    return wrapper;
  });
  container.replaceChildren(...chips);
  container.setAttribute("aria-label", `${editorRowName(record)}를 가진 기체 목록`);
  if (ownership === "owned") {
    note.textContent = "아래 기체의 무장에 이 무기가 들어 있습니다. 누르면 그 기체로 이동합니다.";
  } else if (ownership === "unowned") {
    note.textContent = "어떤 기체의 무장에도 들어 있지 않습니다. 사용 기체가 없는 무기 데이터입니다.";
  } else if (ownership === "unverified") {
    note.textContent = "주의: 이 무기를 담은 것으로 보이는 기체가 있으나 그 기체의 무장을 안전하게 읽지 못해 사용 기체를 확정하지 못했습니다.";
    note.classList.add("is-caution");
  } else {
    note.textContent = "기체 연결 정보를 읽지 못했습니다.";
    note.classList.add("is-caution");
  }
  elements.weaponOwnerCount.textContent = ownership === "owned" ? `${slotsByUnit.size}대` : "";
}

// ---- 무기 사용 조건(탄수·필요 기력·필요 기능)과 기체의 실드·베어내기 가능 --------------------------------------
// 편집 코어가 행에 싣는 값을 그대로 쓴다. 실드·베어내기 가능은 참·거짓이고 선택칸에서는 "1"(있음)과 "0"(없음)이다.
// 행에 값이 없으면(이 칸을 모르는 코어) 칸을 잠근다.
const EDITOR_FLAG_FIELDS = new Set(["shield", "parry", "postMove"]);
const OPTIONAL_EDITOR_FIELDS = new Set(["killMoney", "partSlots", "shield", "parry", "ammo", "requiredMorale", "requiredSkill", "postMove"]);
const FIELD_RULE_FACTS = Object.freeze({
  ammo: "weaponAmmo", requiredMorale: "weaponRequiredMorale", requiredSkill: "weaponRequiredSkill", shield: "unitShield", parry: "unitParry",
});

function isEditorValue(value) {
  return typeof value === "boolean" || Number.isSafeInteger(value);
}

function readEditorControl(control) {
  if (EDITOR_FLAG_FIELDS.has(control.dataset.editorField)) {
    return control.value === "1" ? true : control.value === "0" ? false : null;
  }
  return control.tagName === "SELECT"
    ? (control.value === "" ? Number.NaN : Number(control.value))
    : control.valueAsNumber;
}

function editorControlText(field, value) {
  if (EDITOR_FLAG_FIELDS.has(field)) return value === true ? "1" : value === false ? "0" : "";
  return isEditorValue(value) ? String(value) : "";
}

function formatEditorFieldValue(field, value) {
  if (typeof value === "boolean") return field === "postMove" ? (value ? "가능" : "불가") : (value ? "있음" : "없음");
  if (field === 'critical') return criticalPercentLabel(criticalValues(value)?.display);
  if (field === "requiredSkill" && Number.isSafeInteger(value)) return requiredSkillLabel(value);
  if (field === "requiredMorale" && value === 0) return "없음";
  return formatEditorValue(value);
}

// 필요 기능의 이름은 열린 이미지의 파일럿 능력 이름표(번호 − 32)에서 읽는다.
function pilotSkillNameFor(id) {
  const name = state.editorPilotAbilityNames[id - 32];
  return id > 32 && typeof name === "string" && name.trim() ? normaliseGameAbilityName(name) : null;
}

function requiredSkillLabel(id) {
  if (id === 0) return "없음";
  const name = pilotSkillNameFor(id) ?? `능력 #${id}`;
  const family = factsPilotSkillFamily(state.editorGameId, id);
  return family === "newtype" || family === "holy-warrior" ? `${name} 이상` : name;
}

// 게임이 실제로 보는 조건(뉴타입은 같은 레벨 이상의 강화인간도 통과).
function requiredSkillRuleText(id) {
  if (id === 0) return "조건 없음";
  const name = pilotSkillNameFor(id) ?? `능력 #${id}`;
  const family = factsPilotSkillFamily(state.editorGameId, id);
  if (family === "newtype") return `${name} 이상 또는 ${pilotSkillNameFor(id + 9) ?? `능력 #${id + 9}`} 이상`;
  if (family === "holy-warrior") return `${name} 이상`;
  return `${name}이(가) 있어야 함`;
}

function fillRequiredSkillSelect(select, record, value) {
  const allowed = Object.hasOwn(WEAPON_REQUIRED_SKILL_EDIT_IDS, state.editorGameId) ? WEAPON_REQUIRED_SKILL_EDIT_IDS[state.editorGameId] : [];
  // 목록 밖의 저장값(원래 값)도 보이게 하고 그대로 둘 수 있게 한다.
  const ids = [...new Set([...allowed, record?.original?.requiredSkill, value].filter(Number.isSafeInteger))].sort((a, b) => a - b);
  select.replaceChildren(...ids.map((id) => {
    const option = document.createElement("option");
    option.value = String(id);
    option.textContent = allowed.includes(id) ? requiredSkillLabel(id) : `${requiredSkillLabel(id)} (원래 값)`;
    return option;
  }));
  select.value = value === null ? "" : String(value);
  select.title = value === null ? "" : requiredSkillRuleText(value);
  return allowed.length > 0;
}

// 있음/없음 선택칸의 두 선택지(처음 그릴 때 한 번 만든다).
function ensureFlagOptions(select) {
  if (select.options.length === 2) return;
  const labels = select.dataset.editorField === "postMove" ? [["0", "불가"], ["1", "가능"]] : [["0", "없음"], ["1", "있음"]];
  select.replaceChildren(...labels.map(([value, text]) => {
    const option = document.createElement("option");
    option.value = value;
    option.textContent = text;
    return option;
  }));
}

// 탄수가 0인 무기(탄수를 세지 않음)는 입력칸 대신 정보로 보인다. 나머지 칸은 레코드가 잠겼거나 값이 없을 때만 잠긴다.
function renderUseConditionControl(control, record, value, locked) {
  const field = control.dataset.editorField;
  let enabled = !locked && value !== null;
  if (EDITOR_FLAG_FIELDS.has(field)) ensureFlagOptions(control);
  if (field === "requiredSkill") enabled = fillRequiredSkillSelect(control, record, value) && enabled;
  else control.value = editorControlText(field, value);
  if (field === "ammo") {
    const info = control.closest("label")?.querySelector(".editor-field-info") ?? null;
    const counted = value !== null && value > 0;
    control.hidden = !counted && info !== null;
    if (info) {
      info.hidden = counted;
      info.textContent = value === null ? "" : "없음";
      info.title = value === null ? "" : "탄수를 세지 않는 무기입니다(EN을 쓰거나 제한 없음).";
    }
    enabled = enabled && counted && record?.ammoEditable !== false;
  }
  control.disabled = !enabled;
}

// ---- 레코드 그리기 -------------------------------------------------------------------------------------------

function isEditableGradeValue(value) {
  return Number.isInteger(value) && value >= 0 && value <= 4;
}

// 습득표에서 달라진 항목 수: 새로 들어온 능력, 빠진 능력, 습득 레벨이 바뀐 능력을 번호로 센다(특수능력 창의 되돌리기 단추와 같은 셈).
// 같은 능력이 모두 남아 있고 순서만 바뀌었으면 저장되는 내용은 달라지므로 1로 센다.
function skillChangeCount(row) {
  const current = row.specialAbilities ?? [];
  const original = row.originalSkillEntries ?? [];
  const diff = skillDiff(current, original);
  const counted = diff.added.length + diff.removed.length + diff.changed.length;
  return counted === 0 && !sameSkillList(current, original) ? 1 : counted;
}

function pilotSkillsChanged(row) {
  return !sameSkillList(row.specialAbilities ?? [], row.originalSkillEntries ?? []);
}

// 정신커맨드 여섯 칸의 변경: row.spirits와 열었을 때의 row.original.spirits를 비교한다.
function pilotSpiritsChanged(row) {
  return Array.isArray(row.spirits) && Array.isArray(row.original?.spirits) && !sameSkillList(row.spirits, row.original.spirits);
}


function renderEditorRecord(type, record) {
  closeGameplayHelp();
  const ui = EDITOR_UI[type];
  const locked = isLockedRecord(record) || !record;
  // 머리부가 없는 비표준 블록의 숫자는 능력치가 아니라 목록 바이트이므로 빈칸으로 둔다.
  const showStats = Boolean(record) && record.statsValid !== false;
  for (const control of ui.form.querySelectorAll("[data-editor-field]")) {
    const field = control.dataset.editorField;
    if (record?.recordIndex === state.editorSelected[type] && control.getAttribute('aria-invalid') === 'true') continue;
    control.setCustomValidity?.("");
    const value = showStats && isEditorValue(record[field]) ? record[field] : null;
    if (control.dataset.gradeKind) {
      setGradeSelectValue(control, value);
      control.disabled = locked || !showStats || (value !== null && !isEditableGradeValue(value));
    } else if (type==='weapon'&&field==='critical') {
      renderWeaponCriticalControl(control,record,value,locked);
    } else if (OPTIONAL_EDITOR_FIELDS.has(field)) {
      renderUseConditionControl(control, record, value, locked);
    } else {
      control.value = value === null ? "" : String(value);
      control.disabled = locked || !showStats;
    }
    if(scalarNightly()&&!record?.nightlyEditableFields?.includes(field))control.disabled=true;
  }
  ui.heading.textContent = record ? `${editorRowName(record)} · #${record.recordIndex}` : ui.fallbackTitle;
  // 좁은 칸에서 이름이 줄임표로 끝나도 전체 이름을 말풍선으로 볼 수 있다.
  ui.heading.title = ui.heading.textContent;
  renderEditorRecordNotice(type, record);
  ensureTerrainHelp(type);
  if (type === "unit") {
    renderUnitConstructionChoice();
    renderUnitSpecialAbilities(record);
    renderUnitWeapons(record);
  }
  if (type === "pilot") {
    renderPilotHeroNavigation(record);
    if (!elements.pilotMentalCommands.querySelector('[data-spirit-level][aria-invalid="true"]')) renderPilotMentalCommands(record);
    renderPilotRuntimeSkills(record);
    if (!elements.pilotSkillSchedule.querySelector('[data-skill-level][aria-invalid="true"]')) renderPilotSkillSchedule(record);
    renderPilotSkillButton(record);
  }
  if (type === "weapon") {
    renderWeaponCloneControls();
    weaponDialogueSource.refresh();
    battleTimeline.select(record?.recordIndex);
    weaponNameControl.refresh();
    renderWeaponTerrain(record);
    renderWeaponOwners(record);
  }
  renderEditorDiff(type, record);
  requestEditorPreview(type, record);
  editorLayouts.get(type)?.schedule();
}

const eventConditionRefreshers = new WeakMap();
let helpPanel = null, helpAnchor = null, helpPinned = false, helpHideTimer = null;
function closeGameplayHelp() {
  clearTimeout(helpHideTimer);
  if (helpAnchor) helpAnchor.setAttribute("aria-expanded", "false");
  helpPanel?.hidePopover?.();
  if (helpPanel) helpPanel.hidden = true;
  helpAnchor = null; helpPinned = false;
}
function showGameplayHelp(button, resolve, pin = false) {
  clearTimeout(helpHideTimer);
  if (!helpPanel) {
    helpPanel = document.createElement("aside");
    helpPanel.id = "editorGameplayHelp";
    helpPanel.className = "editor-gameplay-help";
    helpPanel.setAttribute("popover", "manual");
    helpPanel.setAttribute("role", "dialog");
    helpPanel.setAttribute("aria-label", "게임 효과 설명");
    document.body.append(helpPanel);
    helpPanel.addEventListener("pointerenter", () => clearTimeout(helpHideTimer));
    helpPanel.addEventListener("pointerleave", () => { if (!helpPinned) helpHideTimer = setTimeout(closeGameplayHelp, 180); });
    document.addEventListener("pointerdown", event => {
      if (helpAnchor && !helpPanel.contains(event.target) && !helpAnchor.contains(event.target)) closeGameplayHelp();
    });
    document.addEventListener("keydown", event => { if (event.key === "Escape" && helpAnchor) { event.preventDefault(); closeGameplayHelp(); } });
    window.addEventListener("resize", closeGameplayHelp);
    document.addEventListener("scroll", () => { if (helpAnchor?.isConnected) placeGameplayHelp(helpAnchor); else if (helpAnchor) closeGameplayHelp(); }, true);
  }
  // A modal dialog makes the rest of the document inert. Its help belongs inside that dialog, even in the top layer.
  const dialog = button.closest("dialog");
  const parent = dialog?.open ? dialog : document.body;
  if (helpPanel.parentNode !== parent) {
    helpPanel.hidePopover?.();
    parent.append(helpPanel);
  }
  if (helpAnchor && helpAnchor !== button) helpAnchor.setAttribute("aria-expanded", "false");
  helpAnchor = button; helpPinned = pin;
  const info = resolve();
  button.setAttribute("aria-label", `${info.title} 게임 효과 설명`);
  const close = document.createElement("button"); close.type = "button"; close.className = "editor-help-close"; close.textContent = "×";
  close.setAttribute("aria-label", "설명 닫기"); close.addEventListener("click", () => { const anchor = helpAnchor; closeGameplayHelp(); anchor?.focus(); closeGameplayHelp(); });
  helpPanel.replaceChildren(...buildHelpCard(info), close);
  helpPanel.hidden = false;
  if (!helpPanel.matches(":popover-open")) helpPanel.showPopover?.();
  button.setAttribute("aria-expanded", "true");
  placeGameplayHelp(button);
}

// ---- 도움말 카드: 검증 배지, 수치와 단위, 확인 방법 --------------------------------------------------------
// 사실 표(editor-facts)의 항목은 배지(검증됨/출처 있음/추정/미확인)·한 줄 효과·수치 표·주의·확인 방법으로 보인다.
// 근거 없는 항목은 이름 대신 미확인과 원래 번호만 보여 준다. 사실이 아닌 짧은 설명(칸 이름 풀이)은 글만 보인다.

function badgeChip(badge) {
  const chip = document.createElement("span");
  chip.className = `fact-badge is-${badge}`;
  chip.textContent = FACT_BADGE_LABELS[badge] ?? FACT_BADGE_LABELS.unknown;
  return chip;
}

// 사실 표의 옛 칸 이름을 화면 말투로 바꾼다("보조값"은 효과의 크기가 아니라 조건 플래그 번호다).
function helpParamLabel(label) {
  return String(label).replace("보조값(조건 플래그 번호)", "조건 플래그 번호").replace(/보조값/g, "조건 플래그 번호");
}

function helpParamValue(item) {
  const unit = item.unit ? (String(item.unit).startsWith("%") ? item.unit : ` ${item.unit}`) : "";
  return `${item.value}${unit}`;
}

function buildFactBody(fact) {
  const nodes = [];
  const effect = document.createElement("p");
  effect.className = "help-effect";
  effect.textContent = fact.effect;
  nodes.push(effect);
  if (fact.params?.length) {
    const table = document.createElement("table");
    table.className = "help-params";
    const body = document.createElement("tbody");
    for (const item of fact.params) {
      const row = document.createElement("tr");
      const label = document.createElement("th");
      label.scope = "row";
      label.textContent = helpParamLabel(item.label);
      const value = document.createElement("td");
      value.textContent = helpParamValue(item);
      // 수치 하나가 문장보다 약하거나 강한 근거를 가졌으면 그 수치에 따로 배지를 붙인다.
      if (item.badge && (fact.showParamBadges || item.badge !== fact.badge)) value.append(" ", badgeChip(item.badge));
      if (item.note) {
        const note = document.createElement("small");
        note.className = "help-note";
        note.textContent = `(${helpParamLabel(item.note)})`;
        value.append(" ", note);
      }
      row.append(label, value);
      body.append(row);
    }
    table.append(body);
    nodes.push(table);
  }
  if (fact.cautions?.length) {
    const list = document.createElement("ul");
    list.className = "help-cautions";
    for (const caution of fact.cautions) {
      const item = document.createElement("li");
      item.append(badgeChip(caution.badge), " ", caution.text);
      list.append(item);
    }
    nodes.push(list);
  }
  if (fact.how) {
    const how = document.createElement("p");
    how.className = "help-how";
    const label = document.createElement("b");
    label.textContent = "확인 방법";
    how.append(label, " ", fact.how);
    nodes.push(how);
  }
  return nodes;
}

function buildHelpCard(info) {
  const head = document.createElement("div");
  head.className = "help-head";
  const title = document.createElement("strong");
  title.className = "help-title";
  title.textContent = info.title;
  head.append(title);
  const facts = info.facts?.length ? info.facts : null;
  const badge = info.badge ?? (facts ? weakestBadge(facts.map((fact) => fact.badge)) : null);
  if (badge) head.append(badgeChip(badge));
  const nodes = [head];
  if (info.eventCondition) {
    const condition = info.eventCondition;
    const section = document.createElement("section");
    section.className = "help-event-condition";
    if (facts) {
      const heading = document.createElement("strong");
      heading.className = "help-event-title";
      heading.append(`플래그 ${condition.flag} · ${condition.name} `, badgeChip(condition.badge));
      section.append(heading);
    }
    const text = document.createElement("p");
    text.className = "help-effect";
    text.textContent = condition.text;
    section.append(text);
    for (const item of condition.conditions) {
      const paragraph = document.createElement("p");
      paragraph.className = "help-event-step";
      const when = document.createElement("b");
      when.textContent = item.when;
      paragraph.append(when, document.createElement("br"), item.text);
      section.append(paragraph);
    }
    let note = null;
    if (condition.note) {
      note = document.createElement("small");
      note.className = "help-scope";
      note.textContent = condition.note;
    }
    if (condition.how) {
      const evidence = document.createElement("details");
      evidence.className = "help-event-evidence";
      const summary = document.createElement("summary");
      summary.textContent = "근거 · 확인 범위";
      const how = document.createElement("p");
      how.className = "help-how";
      how.textContent = condition.how;
      const source = document.createElement("a");
      source.href = condition.source;
      source.target = "_blank";
      source.rel = "noopener";
      source.textContent = "조사 근거 보기";
      evidence.append(summary);
      if (note) evidence.append(note);
      evidence.append(how, source);
      section.append(evidence);
    } else if (note) section.append(note);
    nodes.push(section);
  }
  if (facts) {
    for (const fact of facts) {
      // 게임을 정하지 못해 두 게임의 사실이 함께 오면 어느 게임 이야기인지 밝힌다.
      if (facts.length > 1) {
        const game = document.createElement("small");
        game.className = "help-game";
        game.textContent = editorGameLabel(fact.gameId);
        nodes.push(game);
      }
      nodes.push(...buildFactBody(fact));
    }
  } else if (info.text) {
    const detail = document.createElement("p");
    detail.className = "help-effect";
    detail.textContent = info.text;
    nodes.push(detail);
  }
  const scope = document.createElement("small");
  scope.className = "help-scope";
  scope.textContent = state.editorGameId ? `${editorGameLabel(state.editorGameId)} 기준` : "슈퍼로봇대전 F · F 완결편 기준";
  nodes.push(scope);
  return nodes;
}

// 조건 플래그 번호가 0이 아닌 기체 특수능력: 사실 표에 번호와 이벤트 조건을 덧붙인다.
// 번호를 모르는 항목은 이미 원래 번호를 보이고, 사실 표가 그 번호를 이미 적어 둔 항목(원본에 하나뿐인 0이 아닌 번호)은 중복하지 않는다.
function withFlagNumber(info, aux) {
  if (!aux || !info.facts?.length) return info;
  const [fact] = info.facts;
  const eventCondition = eventFlagInfo(fact.gameId ?? state.editorGameId, aux);
  if (fact.synthetic) return { ...info, eventCondition };
  const rule = RULE_FACTS.unitAbilityAux;
  const listed = fact.params.some((item) => /조건 플래그 번호|보조값/.test(item.label));
  const explained = fact.cautions.some((item) => item.text === rule.effect);
  return {
    ...info,
    eventCondition,
    facts: [{
      ...fact,
      params: listed ? fact.params : [...fact.params, { label: "조건 플래그 번호", value: aux, badge: rule.badge, note: "0이면 이벤트 제한 없음" }],
      cautions: explained ? fact.cautions : [...fact.cautions, { badge: rule.badge, text: rule.effect }],
    }],
  };
}

// 지형 적응도 카드: 글자마다 확인된 정도를 따로 보여 준다(기체는 모두 화면 확인, 파일럿 C·D와 무기 C는 추정).
function terrainHelpInfo(type) {
  const kind = type;
  const values = kind === "weapon" ? [3, 2, 1, 0] : [4, 3, 2, 1, 0];
  const params = values.map((value) => {
    const check = gradeVerification(kind, value);
    return { label: check.letter, value: check.percent, unit: "%", badge: check.badge };
  });
  const cautions = [];
  if (kind === "weapon") {
    for (const key of ["ground", "air"]) {
      const position = weaponPositionVerification(key);
      cautions.push({
        badge: position.badge,
        text: `${TERRAIN_NAMES[key]} 칸이 저장 바이트의 어느 비트인지는 무기 종류로 추정했고 화면으로 확인하지 못했습니다.`,
      });
    }
    cautions.push({
      badge: "unknown",
      text: "게임의 무기 목록 화면은 저장값과 달리 '-'로 보여 줄 때가 있습니다(날지 못하는 기체의 격투 무기의 공 칸 등). 에디터는 저장된 값을 그대로 보여 줍니다.",
    });
  } else {
    cautions.push({
      badge: "verified",
      text: "저장값 0은 상태창에서 E, 정보 창에서 -로 보입니다. 에디터는 -로 보여 줍니다.",
    });
    cautions.push({
      badge: "inferred",
      text: "게임은 기체와 파일럿의 등급을 합쳐 공격과 방어에 곱합니다. 어느 두 등급을 합치는지는 화면으로 확인하지 못한 추정입니다.",
    });
    if (kind === "pilot") {
      const caveat = pilotGradeScreenCaveat({ atk: 0, shot: 0, hit: 0, agi: 0, tech: 0, cnt: 0 });
      if (caveat) cautions.push({ badge: caveat.badge, text: caveat.text });
    }
  }
  return {
    title: kind === "weapon" ? "무기 지형 적응" : "지형 적응도",
    facts: [{
      showParamBadges: true,
      badge: weakestBadge(params.map((item) => item.badge)),
      effect: kind === "weapon"
        ? "공·육·해·우 네 지형에서 이 무기가 얼마나 힘을 내는지 정합니다. 네 칸이 한 바이트에 들어 있고 지형마다 고릅니다."
        : "공·육·해·우 네 지형에서 얼마나 힘을 내는지 정합니다. 저장값이 클수록 높고 게임 화면과 같은 순서로 보입니다.",
      params,
      cautions,
      how: "게임 상태 화면과 저장값을 하나씩 맞춰 보고, 실행 파일의 전투 계산 표를 읽었습니다.",
    }],
  };
}
function placeGameplayHelp(button) {
  const width = Math.min(340, window.innerWidth - 24);
  helpPanel.style.width = `${width}px`;
  helpPanel.style.maxHeight = `${window.innerHeight - 24}px`;
  const rect = button.getBoundingClientRect();
  let box = helpPanel.getBoundingClientRect();
  const right = window.innerWidth - rect.right - 20;
  const left = rect.left - 20;
  // Keep the trigger outside the popover: opening on hover must still allow the same button to be clicked.
  if (right >= width || left >= width) {
    helpPanel.style.left = `${right >= width ? rect.right + 8 : rect.left - width - 8}px`;
    helpPanel.style.top = `${Math.max(12, Math.min(rect.top, window.innerHeight - box.height - 12))}px`;
    return;
  }
  const below = window.innerHeight - rect.bottom - 20;
  const above = rect.top - 20;
  const putBelow = box.height <= below || (box.height > above && below >= above);
  helpPanel.style.maxHeight = `${Math.max(0, putBelow ? below : above)}px`;
  box = helpPanel.getBoundingClientRect();
  helpPanel.style.left = `${Math.max(12, Math.min(rect.left, window.innerWidth - width - 12))}px`;
  helpPanel.style.top = `${putBelow ? rect.bottom + 8 : rect.top - box.height - 8}px`;
}
function gameplayHelpButton(resolve) {
  const button = document.createElement("button");
  button.type = "button"; button.className = "editor-help-button"; button.textContent = "i";
  button.setAttribute("aria-label", `${resolve().title} 게임 효과 설명`);
  button.setAttribute("aria-expanded", "false"); button.setAttribute("aria-controls", "editorGameplayHelp");
  button.addEventListener("pointerenter", event => { if (event.pointerType !== "touch") showGameplayHelp(button, resolve, helpAnchor === button && helpPinned); });
  button.addEventListener("pointerleave", () => { if (helpAnchor === button && !helpPinned) helpHideTimer = setTimeout(closeGameplayHelp, 180); });
  button.addEventListener("focus", () => showGameplayHelp(button, resolve));
  button.addEventListener("blur", () => { if (!helpPinned) helpHideTimer = setTimeout(closeGameplayHelp, 180); });
  button.addEventListener("click", event => { event.preventDefault(); event.stopPropagation(); if (helpAnchor === button && helpPinned) closeGameplayHelp(); else showGameplayHelp(button, resolve, true); });
  return button;
}

function normaliseGameAbilityName(name) {
  return String(name ?? "").normalize("NFKC").replace(/\s+/g, " ").trim();
}

function removeSelectedUnitAbility(slot) {
  const record = selectedEditorRow("unit");
  const fields = unitAbilityRemoval(record, slot);
  if (fields) {
    Object.assign(record, fields);
    refreshRecordOption("unit", record);
    updateEditorStatus("unit", record);
  }
  renderUnitSpecialAbilities(record);
  editorLayouts.get("unit")?.schedule();
}

function renderUnitSpecialAbilities(record) {
  if (scalarNightly()) {
    elements.unitSpecialAbilities.replaceChildren();
    return;
  }
  const locked = isLockedRecord(record) || !record;
  const lockedIds = LOCKED_UNIT_ABILITY_IDS;
  const children = Array.from({ length: 4 }, (_, index) => {
    const slot = index + 1;
    const idField = `ability${slot}`;
    const valueField = `abilityValue${slot}`;
    const id = Number.isSafeInteger(record?.[idField]) ? record[idField] : 0;
    const value = Number.isSafeInteger(record?.[valueField]) ? record[valueField] : 0;
    const slotLocked = locked || record?.abilityLocks?.slots?.includes(index);
    const row = document.createElement("div");
    row.className = "unit-special-row";
    if (slotLocked) row.classList.add("is-locked");
    if (id === 0) row.classList.add("is-empty");

    const slotName = document.createElement("span");
    slotName.className = "unit-special-slot-name";
    slotName.textContent = String(slot);

    const abilityLabel = document.createElement("label");
    abilityLabel.className = "unit-special-name-field";
    const abilityFieldName = document.createElement("span");
    abilityFieldName.className = "editor-field-name sr-only";
    abilityFieldName.textContent = `특수능력 ${slot}`;
    const select = document.createElement("select");
    select.dataset.editorField = idField;
    select.setAttribute("aria-label", `특수능력 ${slot} 종류`);
    const emptyOption = document.createElement("option");
    emptyOption.value = "0";
    emptyOption.textContent = id === 0 ? "＋ 추가" : "없음 (삭제)";
    emptyOption.disabled = index > 0 && record?.abilityLocks?.slots?.some((position) => position > index);
    select.append(emptyOption);
    state.editorUnitAbilityNames.forEach((name, nameIndex) => {
      if (nameIndex === 0 || !name) return;
      if (lockedIds.includes(nameIndex) && nameIndex !== id) return;
      const option = document.createElement("option");
      option.value = String(nameIndex);
      option.textContent = normaliseGameAbilityName(name);
      select.append(option);
    });
    if (id > 0 && ![...select.options].some((option) => Number(option.value) === id)) {
      const option = document.createElement("option");
      option.value = String(id);
      option.textContent = `확인 불가 #${id}`;
      select.append(option);
    }
    select.value = String(id);
    select.disabled = slotLocked || (id === 0 && !canAddUnitAbilityAt(record, index));
    if (id === 0 && select.disabled && !slotLocked) select.title = "앞의 빈칸부터 능력을 추가해 주세요.";
    if (slotLocked) { slotName.textContent += " 🔒"; row.title = record?.abilityLocks?.reason ?? "게임 구조와 연결된 능력이므로 고정됩니다."; }
    abilityLabel.append(abilityFieldName, select);

    const valueLabel = document.createElement("label");
    valueLabel.className = "unit-special-value-field";
    const valueName = document.createElement("span");
    valueName.className = "editor-field-name";
    valueName.textContent = "플래그";
    valueName.title = "조건 플래그 번호 (0 = 이벤트 제한 없음)";
    const input = document.createElement("input");
    input.type = "number";
    input.min = "0";
    input.max = "255";
    input.step = "1";
    input.inputMode = "numeric";
    input.dataset.editorField = valueField;
    input.setAttribute("aria-label", `특수능력 ${slot} 조건 플래그 번호 (0이면 이벤트 제한 없음)`);
    input.value = String(value);
    input.disabled = slotLocked;
    valueLabel.append(valueName, input);
    // 번호가 0이 아니면 숨기지 않는다(뜻 있는 값을 가려 두지 않는다). 0이면 토글을 켰을 때만 보이고, 능력이 없는 칸은 늘 숨는다.
    valueLabel.hidden = !(value !== 0 || (state.unitFlagsOpen && id !== 0));
    const flagInfo = () => eventFlagInfo(state.editorGameId, input.value === "" ? null : Number(input.value));
    const flagHelpInfo = () => ({ title: `발동 조건 · 플래그 ${input.value || "?"}`, badge: flagInfo().badge, eventCondition: flagInfo() });
    const flagHelp = gameplayHelpButton(flagHelpInfo);
    flagHelp.setAttribute("aria-label", `특수능력 ${slot} 발동 시나리오와 조건 설명`);
    valueName.append(flagHelp);
    const conditionButton = gameplayHelpButton(flagHelpInfo);
    conditionButton.className = "unit-event-condition";
    const updateCondition = () => {
      const condition = flagInfo();
      conditionButton.textContent = `${condition.summary} ⓘ`;
      conditionButton.hidden = id === 0 || Number(input.value) === 0;
      conditionButton.setAttribute("aria-label", `플래그 ${input.value || "?"} · ${condition.name} · 발동 시나리오와 조건 설명`);
      conditionButton.title = condition.text;
    };
    eventConditionRefreshers.set(input, updateCondition);
    updateCondition();
    input.addEventListener("input", () => { updateCondition(); closeGameplayHelp(); editorLayouts.get("unit")?.schedule(); });
    const help = gameplayHelpButton(() => withFlagNumber(
      gameplayHelp("unit", state.editorUnitAbilityNames[Number(select.value)] || "없음", { gameId: state.editorGameId, id: Number(select.value), aux: Number(input.value) || null }),
      Number(input.value) || null,
    ));
    select.addEventListener("change", () => { help.setAttribute("aria-label", `${select.selectedOptions[0]?.textContent || "특수능력"} 게임 효과 설명`); closeGameplayHelp(); });
    abilityLabel.append(help);
    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "unit-ability-remove";
    remove.dataset.unitAbilityRemove = String(index);
    remove.textContent = "×";
    remove.hidden = id === 0;
    remove.disabled = slotLocked || unitAbilityRemoval(record, index) === null;
    remove.setAttribute("aria-label", `${normaliseGameAbilityName(state.editorUnitAbilityNames[id]) || `특수능력 ${slot}`} 삭제`);
    remove.title = remove.disabled ? "뒤의 고정 능력을 보호하기 위해 이 칸을 삭제할 수 없습니다." : "특수능력 삭제";
    row.append(slotName, abilityLabel, valueLabel, remove, conditionButton);
    return row;
  });
  elements.unitSpecialAbilities.replaceChildren(...children);
  const flagsShown = children.some((row) => row.querySelector?.(".unit-special-value-field")?.hidden === false);
  elements.unitSpecialAbilities.classList.toggle("has-flags", flagsShown);
  elements.unitFlagToggle.setAttribute("aria-pressed", String(state.unitFlagsOpen));
  elements.unitSpecialAbilities.setAttribute(
    "aria-label",
    record ? `${record.name || "선택한 기체"} 특수능력 4개 슬롯` : "기체 특수능력 슬롯",
  );
  renderEditorDiff("unit", record);
  const choice = elements.unitSpecialAbilities.querySelector("select");
  const context = document.createElement("canvas").getContext?.("2d");
  if (choice && context && typeof getComputedStyle === "function") {
    const style = getComputedStyle(choice);
    const size = parseFloat(style.fontSize);
    if (size > 0) {
      context.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
      const widest = Math.max(...[...elements.unitSpecialAbilities.querySelectorAll("option")].map(option => context.measureText(option.textContent).width));
      elements.unitSpecialAbilities.style.setProperty("--ability-text", String(Math.ceil(widest / size * 100) / 100));
    }
  }
}

// 같은 계열(사다리)에서는 가장 높은 단계 하나만 보인다. 계열 표는 게임마다 다르므로 사실 표의 (게임, 번호) 규칙을 쓴다.
function pilotSkillGroupKey(ability) {
  return factsPilotSkillFamily(state.editorGameId, ability.id) ?? ability.name;
}

function renderPilotRuntimeSkills(record) {
  const grouped = new Map();
  const abilities = record?.statsValid === false && record.recordKind !== "hero-list-template"
    ? record.listTemplate?.skills : record?.specialAbilities;
  for (const ability of abilities ?? []) {
    if (!ability.name) continue;
    const family = pilotSkillGroupKey(ability);
    const prior = grouped.get(family);
    if (!prior || ability.id > prior.id) grouped.set(family, ability);
  }
  const skills = [...grouped.values()];
  if (skills.length === 0) {
    const empty = document.createElement("span");
    empty.className = "pilot-special-empty";
    empty.textContent = abilities?.length ? "해석되지 않은 특수능력 코드" : scalarNightly() ? "이 버전에서는 특수능력을 표시하지 않습니다" : "특수능력 없음";
    elements.pilotRuntimeSkills.replaceChildren(empty);
    return;
  }
  const cells = skills.map((ability) => {
    const item = document.createElement("div");
    item.className = "pilot-runtime-skill";
    if (ability.specificSupport) item.classList.add("is-specific-support");
    const name = document.createElement("span");
    name.className = "pilot-runtime-skill-name";
    name.textContent = normaliseGameAbilityName(ability.name);
    name.append(gameplayHelpButton(() => withPilotEventCondition(
      gameplayHelp("pilot", ability.name, { gameId: state.editorGameId, id: ability.id }), ability,
    )));
    item.append(name);
    return item;
  });
  elements.pilotRuntimeSkills.replaceChildren(...cells);
}

// ---- 파일럿 특수능력 편집 창 ---------------------------------------------------------------------------------
// 목록 전체를 한 번에 고친다: 추가·삭제·습득 레벨. 규칙(남은 자리, 서로 다른 능력 4가지, 레벨 1~99, 이벤트 플래그 항목 잠금)은
// editor-skill-list.mjs가 정하고 저장 단계가 다시 검사한다. 코어가 알려 주는 skillEditable이 거짓이면 목록은 보기만 한다.

const SKILL_REASON_COPY = Object.freeze({
  "unused-filler": "미사용 레코드라서",
  "nonstandard-tail": "능력치 머리부가 없는 비표준 레코드라서",
  "alias-group": "여러 ID가 한 레코드를 함께 쓰기 때문에 한 번의 수정이 다른 ID까지 바꾸게 되어서",
  "shared-by-ids": "여러 ID가 한 레코드를 함께 쓰기 때문에 한 번의 수정이 다른 ID까지 바꾸게 되어서",
  "hero-slot": "게임이 실행 중에 다른 레코드에서 다시 만들어 쓰는 주인공 자리라서",
  "hero-head": "게임이 이 기록에서는 능력치만 가져가고 특수능력은 별도 주인공 습득표에서 읽어서",
  "no-capacity": "이 레코드 안에는 능력을 더 넣을 자리가 없어서",
  "unterminated-tail": "목록의 끝 표시가 없거나 그 뒤 바이트가 규칙과 달라서",
  "terminator-level": "목록 끝 표시의 레벨이 규칙과 달라서",
  "skill-id": "게임이 읽지 않는 번호가 들어 있어서",
  "duplicate-skill": "같은 능력이 두 번 들어 있어서",
  "too-many-skills": "서로 다른 능력이 이미 4가지를 넘어서",
  "unknown-game": "이 게임의 능력 번호 범위를 알 수 없어서",
  "spirit-after-skill": "정신커맨드 번호가 능력 뒤에 있어 목록 구조를 안전하게 읽을 수 없어서",
  unsupported: "이 레코드에 특수능력 편집 정보가 없어서",
});

function skillReasonText(reason) {
  return Object.hasOwn(SKILL_REASON_COPY, reason) ? SKILL_REASON_COPY[reason] : "안전하게 고칠 수 없는 레코드라서";
}

// 추가를 막는 이유를 사용자의 말로. null이면 추가할 수 있다.
function skillAddBlockText(code, summary) {
  switch (code) {
    case "read-only": return `${skillReasonText(summary.reason)} 고칠 수 없습니다.`;
    case "no-choice": return "추가할 능력을 고르세요.";
    case "held": return "이미 가진 능력입니다.";
    case "level": return `습득 레벨은 ${SKILL_LEVEL_MIN}~${SKILL_LEVEL_MAX} 사이의 정수여야 합니다.`;
    case "capacity":
    case "missing-removal": return "새 능력을 저장할 공간이 부족합니다. 정신커맨드 6칸과 기존 능력은 유지됩니다.";
    case "invalid-removal": return "신규 능력 추가는 기존 항목을 지우지 않습니다.";
    case "minimum": return "이 파일럿에 필요한 정신커맨드는 남겨야 합니다.";
    case "event-gated": return "이벤트 조건이 있는 항목은 그대로 유지합니다.";
    case "consumers": return `한 파일럿이 동시에 쓰는 능력은 ${summary.limit}가지까지입니다(같은 계열은 하나로 셉니다). 새 계열을 더하려면 먼저 다른 능력을 삭제해 주세요.`;
    default: return "";
  }
}

function pilotRowForSkills() {
  return findEditorDisplayRow("pilot", state.editorSelected.pilot);
}

function skillDisplayName(entry) {
  const name = normaliseGameAbilityName(entry.name);
  return name || `확인 불가 #${entry.id}`;
}

function withPilotEventCondition(info, entry) {
  const flag = entry.eventFlag ?? (entry.level >= 100 ? entry.level - 100 : null);
  return Number.isInteger(flag) ? { ...info, eventCondition: eventFlagInfo(state.editorGameId, flag) } : info;
}

function skillButtonText(record) {
  const count = record?.specialAbilities?.length ?? 0;
  if (!record) return "특수능력 없음";
  if (scalarNightly()) return "표시하지 않음";
  const summary = skillSummary(record, state.editorGameId);
  if (summary.editable) return "추가·삭제";
  return count ? `특수능력 보기 (${count}개)` : "특수능력 없음";
}

function renderPilotSkillButton(record) {
  const count = record?.specialAbilities?.length ?? 0;
  const summary = record ? skillSummary(record, state.editorGameId) : null;
  // 잠긴 행도 목록이 있으면 보기만 연다. 목록이 비었고 고칠 수도 없으면 열 것이 없다.
  elements.pilotSkillScheduleButton.disabled = !record || (count === 0 && !summary?.editable);
  elements.pilotSkillScheduleButton.textContent = skillButtonText(record);
  elements.pilotSkillScheduleButton.title = summary?.editable ? `특수능력 추가·삭제와 습득 레벨 변경 · 남은 자리 ${summary.free}` : skillReasonText(summary?.reason);
}

let skillReplaceIndex = null;
const skillAddUndo = new WeakMap();

function pendingSkillAddUndo(record) {
  const undo = skillAddUndo.get(record);
  return undo && sameSkillList(record.specialAbilities, undo.afterSkills)
    && sameSkillList(record.spirits ?? [], undo.afterSpirits) ? undo : null;
}

function refreshSkillRevertButton(record) {
  const undo = pendingSkillAddUndo(record);
  const diff = skillDiff(record.specialAbilities, record.originalSkillEntries ?? []);
  elements.pilotSkillRevertButton.disabled = !undo && diff.added.length + diff.removed.length + diff.changed.length === 0;
  elements.pilotSkillRevertButton.textContent = undo ? "이번 추가 되돌리기" : "원래 목록으로 되돌리기";
  elements.pilotSkillRevertButton.title = undo ? "이번에 추가한 능력을 되돌립니다."
    : `추가 ${diff.added.length} · 삭제 ${diff.removed.length} · 변경 ${diff.changed.length}`;
}

function skillEditChoices(record = pilotRowForSkills()) {
  return record ? groupedSkillCatalog(record, state.editorGameId, record.specialAbilities, { excludeIndex: skillReplaceIndex }) : [];
}

function selectedSkillChoice() {
  const group = skillEditChoices().find((item) => item.key === elements.pilotSkillAddSelect.value);
  if (!group) return null;
  return group.ranked ? group.choices.find((entry) => entry.id === Number(elements.pilotSkillAddRank.value)) ?? null : group.choices[0];
}

function renderPilotSkillSchedule(record) {
  const gameId = state.editorGameId;
  const summary = record ? skillSummary(record, gameId) : null;
  const list = record?.specialAbilities ?? [];
  const mayChange = Boolean(summary?.editable);
  elements.pilotSkillDialogTitle.textContent = record ? editorRowName(record) : "파일럿 특수능력 편집";
  elements.pilotSkillDialogTitle.title = elements.pilotSkillDialogTitle.textContent;
  if (!record) elements.pilotSkillDialogNote.textContent = "";
  else if (!mayChange) elements.pilotSkillDialogNote.textContent = `${skillReasonText(summary.reason)} 고칠 수 없고 지금 목록만 보여 줍니다.`;
  else {
    const rankNote = document.createElement("span");
    rankNote.textContent = "능력 단계 = 특수능력의 단계";
    const learnNote = document.createElement("span");
    learnNote.textContent = "습득 Lv = 배우는 파일럿 레벨";
    elements.pilotSkillDialogNote.replaceChildren(rankNote, learnNote);
  }
  const original = record?.originalSkillEntries ?? [];
  const originalIds = new Set(original.map((entry) => entry.id));
  const originalLevel = new Map(original.map((entry) => [entry.id, entry.level]));
  const groups = skillGroups(gameId, list).map((group) => {
    const section = document.createElement("section");
    section.className = "pilot-skill-group";
    section.dataset.skillGroup = group.key;
    const header = document.createElement("div");
    header.className = "pilot-skill-group-header";
    const name = document.createElement("strong");
    name.className = "pilot-skill-group-name";
    name.textContent = group.name || skillDisplayName(group.entries[0].entry);
    const highest = group.entries.at(-1).entry;
    const help = gameplayHelpButton(() => withPilotEventCondition(gameplayHelp("pilot", highest.name || "특수능력", { gameId: state.editorGameId, id: highest.id }), highest));
    const count = document.createElement("small");
    count.textContent = group.ranked ? `습득 시점 ${group.entries.length}개` : "단일 능력";
    header.append(name, help, count);
    const columns = document.createElement("div");
    columns.className = "pilot-skill-columns";
    columns.setAttribute("aria-hidden", "true");
    for (const text of ["능력 단계", "습득 Lv", "", ""]) {
      const cell = document.createElement("span"); cell.textContent = text; columns.append(cell);
    }
    const rows = group.entries.map(({ entry, index, rank }) => {
      const item = document.createElement("div");
      item.className = "pilot-skill-row";
      item.dataset.skillIndex = String(index);
      item.setAttribute("role", "listitem");
      const gated = isFlagGated(entry);
      const added = !originalIds.has(entry.id);
      const changed = !added && originalLevel.get(entry.id) !== entry.level;
      item.classList.toggle("is-new", added);
      item.classList.toggle("is-modified", changed);
      item.classList.toggle("is-locked", gated || !mayChange);
      const accessibleName = document.createElement("span");
      accessibleName.className = "pilot-skill-name";
      accessibleName.hidden = true;
      const accessibleText = document.createElement("span"); accessibleText.textContent = skillDisplayName(entry);
      accessibleName.append(accessibleText);
      const rankField = document.createElement("div");
      rankField.className = "pilot-skill-rank-field";
      if (group.ranked) {
        const select = document.createElement("select");
        select.dataset.skillRank = String(index);
        select.setAttribute("aria-label", `${group.name} 능력 단계`);
        const choices = groupedSkillCatalog(record, gameId, list, { excludeIndex: index }).find((candidate) => candidate.key === group.key)?.choices ?? [];
        for (const choice of choices) {
          const option = document.createElement("option"); option.value = String(choice.id); option.textContent = `${choice.rank}단계`; select.append(option);
        }
        if (!choices.some((choice) => choice.id === entry.id)) {
          const option = document.createElement("option"); option.value = String(entry.id); option.textContent = `${rank}단계`; select.append(option);
        }
        select.value = String(entry.id);
        select.disabled = gated || !mayChange;
        rankField.append(select);
      } else rankField.textContent = "—";
      const levelLabel = document.createElement("label");
      levelLabel.className = "pilot-skill-level-field";
      const level = document.createElement("input");
      level.type = "number";
      level.min = String(Math.min(SKILL_LEVEL_MIN, entry.level));
      level.max = String(SKILL_LEVEL_MAX); level.step = "1"; level.inputMode = "numeric";
      level.dataset.skillLevel = String(index); level.value = String(entry.level);
      level.disabled = gated || !mayChange; level.hidden = gated;
      level.setAttribute("aria-label", `${skillDisplayName(entry)} 습득 파일럿 레벨`);
      level.classList.toggle("is-modified", changed);
      levelLabel.append(level);
      if (gated) { const fixed = document.createElement("span"); fixed.textContent = "이벤트"; levelLabel.append(fixed); }
      const replace = document.createElement("button");
      replace.type = "button"; replace.className = "pilot-skill-replace"; replace.dataset.skillReplace = String(index);
      replace.textContent = "교체"; replace.disabled = gated || !mayChange;
      replace.setAttribute("aria-label", `${skillDisplayName(entry)} 다른 능력으로 교체`);
      const remove = document.createElement("button");
      remove.type = "button"; remove.className = "pilot-skill-remove"; remove.dataset.skillRemove = String(index);
      remove.textContent = "삭제"; remove.disabled = gated || !mayChange;
      remove.setAttribute("aria-label", `${skillDisplayName(entry)} 삭제`);
      item.append(accessibleName, rankField, levelLabel, replace, remove);
      const notes = [];
      if (added) notes.push("새로 추가");
      if (gated) { const condition = eventFlagInfo(gameId, entry.eventFlag ?? entry.level - 100); notes.push(`${condition.summary} · 플래그 ${condition.flag} (고정)`); }
      if (entry.ignoredByGame) notes.push("게임이 읽지 않는 번호");
      if (entry.unresolved) notes.push("이름을 읽지 못함");
      if (notes.length) {
        const meta = document.createElement("small"); meta.className = "pilot-skill-meta"; meta.textContent = notes.join(" · ");
        item.append(meta);
      }
      return item;
    });
    section.append(header, columns, ...rows);
    return section;
  });
  if (!groups.length) { const empty = document.createElement("p"); empty.className = "pilot-skill-schedule-empty"; empty.textContent = "특수능력이 없습니다. 아래에서 새 능력을 추가하세요."; groups.push(empty); }
  elements.pilotSkillSchedule.replaceChildren(...groups);
  if (!summary) elements.pilotSkillStatus.textContent = "";
  else if (summary.supported) {
    const storage = document.createElement("span"); storage.textContent = `습득 시점 ${summary.count}개`;
    const kinds = document.createElement("span"); kinds.textContent = `능력 종류 ${summary.consumers}/${summary.limit}`;
    elements.pilotSkillStatus.replaceChildren(storage, kinds);
    elements.pilotSkillStatus.title = "정신커맨드 6칸을 유지합니다. 같은 계열의 여러 습득 시점은 능력 한 종류로 셉니다.";
  } else elements.pilotSkillStatus.textContent = `특수능력 ${list.length}개`;
  const over = Boolean(summary) && summary.consumers > summary.limit;
  elements.pilotSkillWarning.hidden = !over;
  elements.pilotSkillWarning.textContent = over ? `서로 다른 능력이 ${summary.consumers}가지입니다. 한 파일럿이 동시에 쓰는 능력은 ${summary.limit}가지까지(같은 계열은 하나)라서 이 목록은 저장할 수 없습니다. 능력을 삭제해 ${summary.limit}가지 이하로 줄여 주세요.` : "";
  if (record) refreshSkillRevertButton(record);
  renderSkillAddControls(record, summary);
}

function renderSkillAddControls(record, summary) {
  const select = elements.pilotSkillAddSelect;
  const previous = select.value;
  const options = record && summary?.editable ? skillEditChoices(record) : [];
  const placeholder = document.createElement("option"); placeholder.value = "";
  placeholder.textContent = options.length ? "새 능력 선택" : "선택할 수 있는 능력이 없습니다";
  select.replaceChildren(placeholder, ...options.map((group) => {
    const option = document.createElement("option"); option.value = group.key; option.textContent = group.name || `능력 #${group.choices[0].id}`; return option;
  }));
  select.value = options.some((group) => group.key === previous) ? previous : "";
  renderSkillAddRanks();
  refreshSkillAddControls();
}

function renderSkillAddRanks(preferredId = Number(elements.pilotSkillAddRank.value)) {
  const group = skillEditChoices().find((item) => item.key === elements.pilotSkillAddSelect.value);
  const choices = group?.ranked ? group.choices : [];
  elements.pilotSkillAddRankField.hidden = !group?.ranked;
  elements.pilotSkillAddRank.replaceChildren(...choices.map((choice) => {
    const option = document.createElement("option"); option.value = String(choice.id); option.textContent = `${choice.rank}`; return option;
  }));
  elements.pilotSkillAddRank.value = String(choices.some((entry) => entry.id === preferredId) ? preferredId : choices[0]?.id ?? "");
}

function refreshSkillAddControls() {
  syncPilotExpansionBudget(state.editorPilots);
  const record = pilotRowForSkills();
  const summary = record ? skillSummary(record, state.editorGameId) : null;
  const choice = selectedSkillChoice();
  const id = choice?.id ?? Number.NaN;
  const level = elements.pilotSkillAddLevel.value === "" ? Number.NaN : Number(elements.pilotSkillAddLevel.value);
  const replacing = skillReplaceIndex !== null;
  const mayEdit = Boolean(summary?.editable);
  elements.pilotSkillAdd.hidden = false;
  const plan = record && !replacing ? planSkillAdd(record, state.editorGameId, { id, level }) : null;
  let block = !record ? "read-only" : replacing ? skillReplaceBlock(record, state.editorGameId, skillReplaceIndex, id) : plan.block;
  if (block === null && (!Number.isInteger(level) || level < SKILL_LEVEL_MIN || level > SKILL_LEVEL_MAX)) block = "level";
  elements.pilotSkillAddSelect.disabled = !mayEdit;
  elements.pilotSkillAddRank.disabled = !mayEdit;
  elements.pilotSkillAddLevel.disabled = !mayEdit;
  elements.pilotSkillAddButton.disabled = block !== null;
  elements.pilotSkillAddButton.textContent = replacing ? "교체 적용" : "추가";
  elements.pilotSkillAddTarget.hidden = !replacing;
  elements.pilotSkillReplaceTitle.textContent = replacing && record?.specialAbilities[skillReplaceIndex] ? `${skillDisplayName(record.specialAbilities[skillReplaceIndex])} 교체` : "";
  const early = !record ? null : !mayEdit ? "read-only" : !replacing && summary.free <= 0 ? "capacity" : null;
  const code = early ?? (block === "no-choice" ? null : block);
  let hint = code ? skillAddBlockText(code, summary ?? { reason: "unsupported", capacity: 0, limit: 4 }) : "";
  if (!hint && block === null) hint = replacing ? "선택한 항목만 교체합니다." : choice?.rank ? `${choice.rank}단계 · 파일럿 Lv ${level}부터 적용` : "기존 정신기와 능력을 유지하고 추가합니다.";
  if (!hint && block === "no-choice") hint = summary && summary.consumers >= summary.limit ? `서로 다른 능력이 이미 ${summary.limit}가지입니다. 새 계열은 더할 수 없고, 이미 가진 계열의 다른 단계만 더할 수 있습니다.` : "능력을 고르고, 배우는 파일럿 레벨을 설정하세요.";
  if (mayEdit && record.noSpiritInDisc && record.specialAbilities.length === 0 && block === null) hint += " 이 파일럿은 원본에 정신커맨드가 없는 자리 표시 기록입니다. 능력을 넣으면 그 표시가 능력 쌍으로 바뀝니다(표시를 읽는 다른 코드가 있는지는 확인하지 못했습니다).";
  elements.pilotSkillAddHint.textContent = hint;
  elements.pilotSkillAddHint.classList.toggle("is-caution", Boolean(code));
  pilotSkillPagination.refresh();
}

// 목록을 바꾼 뒤 화면 곳곳을 맞춘다: 습득표 창, 능력 요약, 변경 표시, 아래 줄.
function commitSkillList(record, list, message, { addUndo = null } = {}) {
  skillReplaceIndex = null;
  skillAddUndo.delete(record);
  if (addUndo) skillAddUndo.set(record, addUndo);
  record.specialAbilities = list;
  syncPilotExpansionBudget(state.editorPilots);
  renderPilotRuntimeSkills(record);
  renderPilotSkillSchedule(record);
  renderPilotSkillButton(record);
  // 정신커맨드와 같은 자리를 나눠 쓰므로 남은 자리와 추가 칸도 다시 그린다.
  renderPilotMentalCommands(record);
  refreshRecordOption("pilot", record);
  updateEditorStatus("pilot", record);
  if (message) announce(message);
}

// ---- 정신커맨드 칸의 입력 -------------------------------------------------------------------------------------------

// 칸을 다시 그리면 고르던 요소가 새로 만들어지므로, 키보드로 고치던 자리에 초점을 되돌린다.
function commitSpiritList(record, list, message, focusSelector = null) {
  skillAddUndo.delete(record);
  record.spirits = list;
  syncPilotExpansionBudget(state.editorPilots);
  renderPilotMentalCommands(record);
  if (focusSelector) elements.pilotMentalCommands.querySelector(focusSelector)?.focus?.({ preventScroll: true });
  // 특수능력과 같은 자리를 나눠 쓰므로 특수능력 쪽 남은 자리도 맞춘다.
  renderPilotSkillButton(record);
  if (elements.pilotSkillDialog.open) renderPilotSkillSchedule(record);
  refreshRecordOption("pilot", record);
  updateEditorStatus("pilot", record);
  if (message) announce(message);
}

// 칸의 이름 선택(다른 정신커맨드로 바꾸기)과 빈 칸의 '추가' 선택.
function handleSpiritSelect(event) {
  const select = event.target;
  if (select?.tagName !== "SELECT") return;
  const record = selectedEditorRow("pilot");
  if (!record || !Array.isArray(record.spirits)) return;
  const invalid = pilotListInvalidControl();
  if (invalid) {
    if (select.dataset.spiritSlot !== undefined) select.value = String(record.spirits[Number(select.dataset.spiritSlot)]?.id ?? '');
    else if (select.dataset.spiritAdd !== undefined) select.value = '';
    reportEditorOwnedInvalid('pilot', invalid); return;
  }
  if (select.dataset?.spiritAdd !== undefined) {
    if (select.value === "") return;
    const next = addSpirit(record, record.spirits, Number(select.value));
    if (next === record.spirits) {
      renderPilotMentalCommands(record);
      return;
    }
    const added = next.at(-1);
    commitSpiritList(record, next, `정신커맨드 추가 · ${spiritChoiceLabel(added)} Lv ${added.level}`, `input[data-spirit-level="${next.length - 1}"]`);
    return;
  }
  if (select.dataset?.spiritSlot === undefined) return;
  const index = Number(select.dataset.spiritSlot);
  const next = replaceSpirit(record, record.spirits, index, Number(select.value));
  if (next === record.spirits) {
    renderPilotMentalCommands(record);
    return;
  }
  commitSpiritList(record, next, `정신커맨드 ${index + 1}번 칸 · ${spiritChoiceLabel(next[index])}`, `select[data-spirit-slot="${index}"]`);
}

// 습득 레벨: 1~99만 반영한다. 범위 밖 값은 칸에 남기되 반영하지 않고 그렇다고 알린다(다른 파일럿을 고르면 저장값으로 돌아간다).
function handleSpiritLevelInput(event) {
  const input = event.target;
  if (input?.dataset?.spiritLevel === undefined) return;
  const record = selectedEditorRow("pilot");
  const index = Number(input.dataset.spiritLevel);
  if (!record || !Array.isArray(record.spirits) || !Number.isSafeInteger(index) || !record.spirits[index]) return;
  const value = input.value === "" ? Number.NaN : Number(input.value);
  const wasInvalid=input.getAttribute('aria-invalid')==='true';
  input.setCustomValidity("");
  const next = setSpiritLevel(record, record.spirits, index, value, record.original?.spirits ?? []);
  if (next === record.spirits) {
    if (!Number.isInteger(value) || value !== record.spirits[index].level) {
      const message = `습득 레벨은 ${SPIRIT_LEVEL_MIN}~${SPIRIT_LEVEL_MAX}까지 입력할 수 있습니다. ${input.value === "" ? "빈 값" : input.value}은 적용되지 않았습니다.`;
      input.setCustomValidity(message);
      input.setAttribute("aria-invalid", "true");
      invalidateEditorDraft();
      setEditorStatus(`정신커맨드 ${message}`);
    } else if(wasInvalid){input.removeAttribute('aria-invalid');invalidateEditorDraft();setEditorStatus('정신커맨드 습득 레벨을 확인했습니다.');}
    return;
  }
  input.removeAttribute("aria-invalid");
  record.spirits = next;
  skillAddUndo.delete(record);
  if (elements.pilotSkillDialog.open) refreshSkillRevertButton(record);
  const stored = record.original?.spirits?.[index];
  const changed = !stored || stored.id !== next[index].id || stored.level !== next[index].level;
  input.closest?.(".pilot-mental-slot")?.classList.toggle("is-modified", changed);
  refreshRecordOption("pilot", record);
  updateEditorStatus("pilot", record);
}

function handleSpiritClick(event) {
  const button = event.target.closest?.("button");
  if (!button || button.dataset?.spiritRemove === undefined) return;
  const invalid = pilotListInvalidControl();
  if (invalid) { reportEditorOwnedInvalid('pilot', invalid); return; }
  const record = selectedEditorRow("pilot");
  if (!record || !Array.isArray(record.spirits)) return;
  const index = Number(button.dataset.spiritRemove);
  const removed = record.spirits[index];
  const next = removeSpirit(record, record.spirits, index);
  if (next === record.spirits) return;
  const focus = next.length > 0 ? `button[data-spirit-remove="${Math.min(index, next.length - 1)}"]` : "select[data-spirit-add]";
  commitSpiritList(record, next, `정신커맨드 삭제 · ${spiritChoiceLabel(removed)}`, focus);
}

function handleSkillDialogClick(event) {
  const target = event.target.closest?.("button");
  if (!target) return;
  if (target.dataset.skillRemove !== undefined || target.dataset.skillAdd !== undefined || target.dataset.skillRevert !== undefined) {
    const invalid = pilotListInvalidControl();
    if (invalid) { reportEditorOwnedInvalid('pilot', invalid); return; }
  }
  if (target.dataset.skillRemove !== undefined) removePilotSkillAt(Number(target.dataset.skillRemove));
  else if (target.dataset.skillReplace !== undefined) beginPilotSkillReplace(Number(target.dataset.skillReplace));
  else if (target.dataset.skillReplaceCancel !== undefined) {
    const focusIndex = skillReplaceIndex;
    skillReplaceIndex = null;
    const record = pilotRowForSkills();
    renderSkillAddControls(record, record ? skillSummary(record, state.editorGameId) : null);
    pilotSkillPagination.refresh({ focusIndex }).then(() => {
      elements.pilotSkillSchedule.querySelector(`button[data-skill-replace="${focusIndex}"]`)?.focus({ preventScroll: true });
    });
  }
  else if (target.dataset.skillAdd !== undefined) addPilotSkillFromDialog();
  else if (target.dataset.skillRevert !== undefined) revertPilotSkills();
}

function beginPilotSkillReplace(index) {
  const record = pilotRowForSkills();
  const entry = record?.specialAbilities[index];
  if (!entry || record.skillEditable !== true || isFlagGated(entry)) return;
  skillReplaceIndex = index;
  renderSkillAddControls(record, skillSummary(record, state.editorGameId));
  const group = skillEditChoices(record).find((candidate) => candidate.choices.some((choice) => choice.id === entry.id));
  elements.pilotSkillAddSelect.value = group?.key ?? "";
  elements.pilotSkillAddLevel.value = String(entry.level);
  renderSkillAddRanks(entry.id);
  refreshSkillAddControls();
  elements.pilotSkillAddSelect.focus({ preventScroll: true });
}

function handleSkillRankChange(event) {
  const select = event.target;
  if (select.dataset?.skillRank === undefined) return;
  const record = pilotRowForSkills();
  const index = Number(select.dataset.skillRank);
  const invalid = pilotListInvalidControl();
  if (invalid) {
    if (record?.specialAbilities[index]) select.value = String(record.specialAbilities[index].id);
    reportEditorOwnedInvalid('pilot', invalid); return;
  }
  const id = Number(select.value);
  if (!record || skillReplaceBlock(record, state.editorGameId, index, id) !== null) {
    if (record?.specialAbilities[index]) select.value = String(record.specialAbilities[index].id);
    return;
  }
  const next = replaceSkill(record, state.editorGameId, index, id);
  if (next === record.specialAbilities) return;
  commitSkillList(record, next, `${skillDisplayName(next.find((entry) => entry.id === id))}로 단계를 변경했습니다.`);
  const focusIndex = next.findIndex((entry) => entry.id === id);
  pilotSkillPagination.refresh({ focusIndex }).then(() => {
    elements.pilotSkillSchedule.querySelector(`select[data-skill-rank="${focusIndex}"]`)?.focus({ preventScroll: true });
  });
}

function removePilotSkillAt(index) {
  const record = selectedEditorRow("pilot");
  if (!record || record.skillEditable !== true) return;
  const removed = record.specialAbilities[index];
  const next = removeSkill(record.specialAbilities, index);
  if (next === record.specialAbilities) return;
  commitSkillList(record, next, `${skillDisplayName(removed)}을 삭제했습니다. 남은 자리 ${skillSummary(record, state.editorGameId, next).free}`);
  const focusIndex = Math.min(index, next.length - 1);
  if (focusIndex >= 0) pilotSkillPagination.refresh({ focusIndex }).then(() => {
    elements.pilotSkillSchedule.querySelector(`button[data-skill-remove="${focusIndex}"]`)?.focus({ preventScroll: true });
  });
  else elements.pilotSkillAddSelect.focus({ preventScroll: true });
}

function addPilotSkillFromDialog() {
  const invalid = pilotListInvalidControl();
  if (invalid) { reportEditorOwnedInvalid('pilot', invalid); return; }
  const record = selectedEditorRow("pilot");
  if (!record) return;
  const choice = selectedSkillChoice();
  const id = choice?.id;
  const level = elements.pilotSkillAddLevel.value === "" ? Number.NaN : Number(elements.pilotSkillAddLevel.value);
  if (!choice || !Number.isInteger(level) || level < SKILL_LEVEL_MIN || level > SKILL_LEVEL_MAX) return;
  const replacing = skillReplaceIndex !== null;
  let next;
  let addUndo = null;
  if (replacing) {
    if (skillReplaceBlock(record, state.editorGameId, skillReplaceIndex, id) !== null) return;
    next = replaceSkill(record, state.editorGameId, skillReplaceIndex, id);
    next = setLevel(next, next.findIndex((entry) => entry.id === id), level, record.originalSkillEntries ?? []);
  } else {
    const plan = planSkillAdd(record, state.editorGameId, { id, level });
    if (plan.block !== null) return;
    next = plan.skills;
    addUndo = {
        beforeSkills: record.specialAbilities.map((entry) => ({ ...entry })),
        beforeSpirits: (record.spirits ?? []).map((entry) => ({ ...entry })),
        afterSkills: next.map((entry) => ({ ...entry })),
        afterSpirits: plan.spirits.map((entry) => ({ ...entry })),
    };
    if (Array.isArray(record.spirits)) record.spirits = plan.spirits;
  }
  const added = next.find((entry) => entry.id === id);
  commitSkillList(record, next, `${skillDisplayName(added)}${replacing ? "로 교체했습니다." : "을 추가했습니다."} 남은 자리 ${skillSummary(record, state.editorGameId, next).free}`, { addUndo });
  elements.pilotSkillAddSelect.value = "";
  renderSkillAddRanks();
  refreshSkillAddControls();
  const focusIndex = next.findIndex((entry) => entry.id === id);
  pilotSkillPagination.refresh({ focusIndex }).then(() => {
    elements.pilotSkillSchedule.querySelector(`input[data-skill-level="${focusIndex}"]`)?.focus({ preventScroll: true });
  });
}

function handleSkillLevelInput(event) {
  const input = event.target;
  if (input.dataset?.skillLevel === undefined) return;
  const record = selectedEditorRow("pilot");
  const index = Number(input.dataset.skillLevel);
  if (!record || !Number.isSafeInteger(index)) return;
  const value = input.value === "" ? Number.NaN : Number(input.value);
  const wasInvalid=input.getAttribute('aria-invalid')==='true';
  input.setCustomValidity("");
  const next = setLevel(record.specialAbilities, index, value, record.originalSkillEntries ?? []);
  if (next === record.specialAbilities) {
    // 같은 값이면 그대로이고, 범위 밖이면 이유를 알리고 목록은 건드리지 않는다.
    if (!Number.isInteger(value) || (record.specialAbilities[index] && value !== record.specialAbilities[index].level)) {
      input.setCustomValidity(`습득 레벨은 ${SKILL_LEVEL_MIN}부터 ${SKILL_LEVEL_MAX} 사이의 정수여야 합니다.`);
      input.setAttribute("aria-invalid", "true");
      invalidateEditorDraft();
      setEditorStatus("특수능력 습득 레벨의 범위를 확인해 주세요.");
    } else if(wasInvalid){input.removeAttribute('aria-invalid');invalidateEditorDraft();setEditorStatus('특수능력 습득 레벨을 확인했습니다.');}
    return;
  }
  input.removeAttribute("aria-invalid");
  skillAddUndo.delete(record);
  record.specialAbilities = next;
  const original = record.originalSkillEntries ?? [];
  const entry = next[index];
  const before = original.find((candidate) => candidate.id === entry.id);
  const row = input.closest?.(".pilot-skill-row");
  const changed = Boolean(before) && before.level !== entry.level;
  row?.classList.toggle("is-modified", changed);
  input.classList.toggle("is-modified", changed);
  refreshSkillRevertButton(record);
  refreshSkillAddControls();
  renderPilotRuntimeSkills(record);
  refreshRecordOption("pilot", record);
  updateEditorStatus("pilot", record);
}

function revertPilotSkills() {
  const record = selectedEditorRow("pilot");
  if (!record) return;
  const undo = pendingSkillAddUndo(record);
  if (undo) {
    if (Array.isArray(record.spirits)) record.spirits = undo.beforeSpirits.map((entry) => ({ ...entry }));
    commitSkillList(record, undo.beforeSkills.map((entry) => ({ ...entry })), "이번에 추가한 능력을 되돌렸습니다.");
    return;
  }
  commitSkillList(record, (record.originalSkillEntries ?? []).map((entry) => ({ ...entry })), "특수능력 목록을 원래대로 되돌렸습니다.");
}

function openPilotSkillDialog() {
  const record = pilotRowForSkills();
  if (!record) return;
  skillReplaceIndex = null;
  elements.pilotSkillAddSelect.value = "";
  elements.pilotSkillAddLevel.value = String(SKILL_LEVEL_MIN);
  const invalid = elements.pilotSkillSchedule.querySelector('[data-skill-level][aria-invalid="true"]');
  if (!invalid) renderPilotSkillSchedule(record);
  elements.pilotSkillDialog.showModal();
  if (invalid) pilotSkillPagination.refresh({ focusIndex: Number(invalid.dataset.skillLevel) }).then(() => invalid.focus({preventScroll:true}));
  else pilotSkillPagination.refresh({ reset: true });
}

// ---- 정신커맨드 여섯 칸 ----------------------------------------------------------------------------------------
// 코어가 spiritEditable을 참으로 보낸 파일럿은 칸마다 이름 선택, 습득 레벨 칸, 지우기 단추를 둔다. 첫 빈 칸에는 남은 자리가
// 있을 때 '추가' 선택이 있다. 규칙(여섯 칸, 1~30번, 레벨 1~99, 이벤트 조건 칸 잠금, 남겨야 하는 칸 수, 특수능력과 함께 쓰는
// 자리)은 editor-skill-list.mjs가 정하고 저장 단계가 다시 검사한다. 칸은 읽기 전용 칸과 같은 두 줄이라 화면이 길어지지 않는다.

// 고칠 수 없는 이유(문장 끝에 "정신커맨드를 고칠 수 없습니다"가 붙는다). 표에 없는 이유는 특수능력 쪽 문구를 쓴다.
const SPIRIT_REASON_COPY = Object.freeze({
  "no-spirit-block": "F 원본 기록에 정신커맨드 칸이 없고, 게임이 이런 파일럿의 정신커맨드를 어디에서 읽는지 확인되지 않아서",
  "hero-head": "게임이 이 기록에서 능력치만 가져가고 주인공의 정신커맨드는 다른 기록에서 읽어서",
  "no-capacity": "이 기록 안에는 정신커맨드를 넣을 자리가 없어서",
});
// 제목줄에 보이는 짧은 이유.
const SPIRIT_REASON_LABEL = Object.freeze({
  "no-spirit-block": "F 원본에 칸 없음",
  "hero-head": "주인공 능력치 기록",
  "hero-slot": "주인공 자리",
  "nonstandard-tail": "목록 템플릿",
  "alias-group": "여러 ID가 함께 씀",
  "shared-by-ids": "여러 ID가 함께 씀",
  "unused-filler": "미사용 기록",
  "no-capacity": "자리 없음",
});

function spiritReasonText(reason) {
  return Object.hasOwn(SPIRIT_REASON_COPY, reason) ? SPIRIT_REASON_COPY[reason] : skillReasonText(reason);
}

// 정신커맨드 하나의 게임 효과 설명 단추(읽기 전용 칸과 고치는 칸이 함께 쓴다).
function spiritHelpButton(entry) {
  return gameplayHelpButton(() => gameplayHelp("spirit", entry.name, { gameId: state.editorGameId, id: entry.id }));
}

function spiritChoiceLabel(entry) {
  return normaliseGameAbilityName(entry?.name) || `확인 불가 #${entry?.id}`;
}

function spiritRoomHelp(summary, room) {
  const parts = ["정신커맨드는 최대 6개입니다. 특수능력을 추가해도 정신커맨드 6칸은 유지합니다. 비어 있는 칸에서 정신커맨드와 습득 레벨을 선택하세요."];
  if (summary.minimumReason === "keeps-spirit-block") {
    parts.push("F에서는 정신커맨드를 하나 이상 남겨야 합니다. 정신커맨드가 하나도 없는 F 기록을 게임이 어떻게 읽는지는 확인되지 않았습니다.");
  }
  if (summary.minimumReason === "keeps-hero-spirit-slots") {
    parts.push("주인공 원본은 정신커맨드 여섯 칸을 모두 유지합니다. 이름과 습득 레벨을 바꿀 수 있으며 칸은 지울 수 없습니다.");
  }
  if (summary.minimumReason === "extra-spirit-pairs") {
    parts.push("이 기록에는 게임이 읽지 않는 일곱 번째 쌍이 있어 여섯 칸을 모두 채워 둡니다. 칸을 지우면 그 쌍이 여섯 번째 칸이 되기 때문입니다.");
  }
  return parts.join(" ");
}

// 제목줄 오른쪽: 고칠 수 있으면 함께 쓰는 남은 자리, 아니면 짧은 이유. 자세한 설명은 옆의 정보 단추에 있다.
function renderSpiritRoom(record) {
  aliceCrewEditor.render(record);
  const target = elements.pilotSpiritRoom;
  if (!target) return;
  target.parentNode?.querySelector?.(".pilot-spirit-room-help")?.remove?.();
  if(record?.aliceIdentity){
    target.textContent=record.aliceCrewEnabled?'서브파일럿 설정':'동승 선택 가능';
    const button=gameplayHelpButton(()=>({title:'인공지능 서브파일럿',text:'별도 설정에서 동승 여부, 기본 정신 포인트와 정신커맨드를 정합니다.'}));
    button.classList.add('pilot-spirit-room-help');target.parentNode?.append(button);return;
  }
  if (!record || !hasSpiritEditing(record)) {
    target.textContent = "";
    return;
  }
  const summary = spiritSummary(record);
  const room = pairRoom(record);
  let help;
  if (summary.editable && room) {
    target.textContent = `${record.spirits.length}/6`;
    help = { title: "정신커맨드 6칸", text: spiritRoomHelp(summary, room) };
  } else {
    const label = Object.hasOwn(SPIRIT_REASON_LABEL, summary.reason) ? SPIRIT_REASON_LABEL[summary.reason] : "목록 형식이 다름";
    target.textContent = `${label} · 고칠 수 없음`;
    help = { title: "정신커맨드를 고칠 수 없는 이유", text: `${spiritReasonText(summary.reason)} 정신커맨드를 고칠 수 없습니다.` };
  }
  const button = gameplayHelpButton(() => help);
  button.classList.add("pilot-spirit-room-help");
  target.parentNode?.append(button);
}

function spiritOption(entry) {
  const option = document.createElement("option");
  option.value = String(entry.id);
  option.textContent = spiritChoiceLabel(entry);
  return option;
}

// 첫 빈 칸: 남은 자리가 있으면 고르는 즉시 추가되는 선택, 없으면 '자리 없음'.
function spiritAddControl(record, list, summary) {
  const line = document.createElement("span");
  line.className = "pilot-mental-name is-choice";
  if (!summary.canAdd) {
    line.classList.add("is-full");
    line.textContent = "자리 없음";
    line.title = "이 기록에 정신커맨드를 추가할 공간이 없습니다. 기존 목록은 유지합니다.";
    return line;
  }
  const select = document.createElement("select");
  select.dataset.spiritAdd = "";
  select.setAttribute("aria-label", `정신커맨드 추가 · 남은 자리 ${summary.free}칸`);
  const placeholder = document.createElement("option");
  placeholder.value = "";
  placeholder.textContent = "＋ 추가";
  select.append(placeholder, ...spiritOptions(record, list, list.length).map(spiritOption));
  select.value = "";
  line.append(select);
  return line;
}

function renderEditableSpirits(record) {
  const list = record.spirits;
  const original = record.original?.spirits ?? [];
  const summary = spiritSummary(record, list);
  const slots = Array.from({ length: SPIRIT_SLOTS }, (_, index) => {
    const entry = list[index];
    const cell = document.createElement("div");
    cell.className = "pilot-mental-slot is-editable";
    if (!entry) {
      cell.classList.add("is-empty");
      if (index === list.length) cell.append(spiritAddControl(record, list, summary));
      else cell.setAttribute("aria-hidden", "true");
      return cell;
    }
    const stored = original[index];
    cell.classList.toggle("is-modified", !stored || stored.id !== entry.id || stored.level !== entry.level);
    const nameLine = document.createElement("span");
    nameLine.className = "pilot-mental-name";
    const levelLine = document.createElement("span");
    levelLine.className = "pilot-mental-level";
    const help = spiritHelpButton(entry);
    if (isSpiritLocked(entry)) {
      // 이벤트 조건 칸: 바꾸지도, 지우지도, 옮기지도 않는다.
      cell.classList.add("is-locked");
      nameLine.textContent = spiritChoiceLabel(entry);
      nameLine.append(help);
      levelLine.textContent = "이벤트 조건";
      cell.setAttribute("aria-label", `${spiritChoiceLabel(entry)}, 이벤트 조건, 고칠 수 없음`);
      cell.append(nameLine, levelLine);
      return cell;
    }
    nameLine.classList.add("is-choice");
    const select = document.createElement("select");
    select.dataset.spiritSlot = String(index);
    select.setAttribute("aria-label", `정신커맨드 ${index + 1}번 칸`);
    select.append(...spiritOptions(record, list, index).map(spiritOption));
    select.value = String(entry.id);
    nameLine.append(select, help);
    levelLine.classList.add("is-edit");
    const levelField = document.createElement("label");
    const caption = document.createElement("span");
    caption.textContent = "Lv";
    const level = document.createElement("input");
    level.type = "number";
    // 열었을 때의 레벨이 범위 밖이어도(저장값 그대로) 오류가 아니다.
    level.min = String(Math.min(SPIRIT_LEVEL_MIN, entry.level));
    level.max = String(SPIRIT_LEVEL_MAX);
    level.step = "1";
    level.inputMode = "numeric";
    level.dataset.spiritLevel = String(index);
    level.value = String(entry.level);
    level.setAttribute("aria-label", `${spiritChoiceLabel(entry)} 습득 레벨`);
    levelField.append(caption, level);
    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "pilot-mental-remove";
    remove.dataset.spiritRemove = String(index);
    remove.textContent = "×";
    remove.setAttribute("aria-label", `${spiritChoiceLabel(entry)} 지우기`);
    const block = spiritRemoveBlock(record, list, index);
    remove.disabled = block !== null;
    if (block === "minimum") {
      remove.title = summary.minimumReason === "extra-spirit-pairs"
        ? "이 기록은 여섯 칸을 모두 채워 두어야 합니다."
        : "F에서는 정신커맨드를 하나 이상 남겨야 합니다.";
    } else if (block === "event-gated") {
      remove.title = "지우면 이벤트 조건 칸의 자리가 바뀌어서 지울 수 없습니다.";
    }
    levelLine.append(levelField, remove);
    cell.append(nameLine, levelLine);
    return cell;
  });
  elements.pilotMentalCommands.replaceChildren(...slots);
  elements.pilotMentalCommands.setAttribute(
    "aria-label",
    `${record.name || "선택한 파일럿"} 정신커맨드 ${list.length}개와 습득 레벨 · 남은 자리 ${summary.free}칸`,
  );
}

function renderPilotMentalCommands(record) {
  renderSpiritRoom(record);
  if (record && spiritSummary(record).editable) {
    renderEditableSpirits(record);
    return;
  }
  // 머리부 없는 비표준 블록은 목록만 읽기 전용으로 보여 준다.
  const commands = record?.statsValid === false ? record.listTemplate?.spiritCommands : record?.spiritCommands;
  if (record?.noSpiritInDisc) {
    // 정신기 목록이 비어 있는 파일럿. 바이트가 말해 주는 사실만 쓰고 플레이 가능 여부는 말하지 않는다.
    const note = document.createElement("div");
    note.className = "pilot-mental-none";
    note.textContent = "원판 데이터에 정신기 없음";
    elements.pilotMentalCommands.replaceChildren(note);
    elements.pilotMentalCommands.setAttribute(
      "aria-label",
      `${record.name || "선택한 파일럿"}: 원판 데이터에 정신기 없음`,
    );
    return;
  }
  const slots = Array.from({ length: 6 }, (_, index) => {
    const command = commands?.[index];
    const cell = document.createElement("div");
    cell.className = "pilot-mental-slot";
    if (!command) {
      cell.classList.add("is-empty");
      cell.setAttribute("aria-hidden", "true");
      return cell;
    }
    if (command.unresolved) cell.classList.add("is-unresolved");
    const name = document.createElement("span");
    name.className = "pilot-mental-name";
    name.textContent = command.name;
    name.title = command.unresolved ? `정신커맨드 ID ${command.id} 이름 미확인` : command.name;
    const level = document.createElement("span");
    level.className = "pilot-mental-level";
    // 레벨 칸이 99를 넘으면 습득 레벨이 아니라 이벤트 플래그 값이다(레벨 - 100).
    const levelText = Number.isSafeInteger(command.eventFlag) ? `이벤트 ${command.eventFlag}` : `Lv ${command.level}`;
    level.textContent = levelText;
    cell.setAttribute(
      "aria-label",
      command.unresolved
        ? `정신커맨드 ID ${command.id}, 이름 미확인, ${levelText}`
        : `${command.name}, ${levelText}`,
    );
    name.append(spiritHelpButton(command));
    cell.append(name, level);
    return cell;
  });
  elements.pilotMentalCommands.replaceChildren(...slots);
  elements.pilotMentalCommands.setAttribute(
    "aria-label",
    commands?.length
      ? `${record.name || "선택한 파일럿"} 정신커맨드 ${commands.length}개와 습득 레벨`
      : "이 파일럿의 정신커맨드 데이터 없음",
  );
}

function renderEditorDiff(type, record) {
  const form = EDITOR_UI[type].form;
  for (const control of form.querySelectorAll("[data-editor-field]")) {
    const field = control.dataset.editorField;
    const label = control.closest("label");
    if (!label) continue;
    // Help/reset buttons precede the input. Without an explicit association,
    // the label's first labelable control can be a disabled reset button.
    if(!control.id)control.id=`editor-${type}-${field}`;
    label.setAttribute('for',control.id);
    let fieldName = label.querySelector(".editor-field-name");
    if (!fieldName) {
      const labelText = [...label.childNodes].find(
        (node) => node.nodeType === Node.TEXT_NODE && node.textContent.trim(),
      );
      if (labelText) {
        fieldName = document.createElement("span");
        fieldName.className = "editor-field-name";
        const caption = labelText.textContent.trim();
        fieldName.title = caption;
        // 마지막 낱말과 도움말 단추는 한 덩어리로 둔다: 칸이 좁아 줄이 바뀌어도 단추만 다음 줄로 떨어져 글자에 겹치지 않는다.
        const cut = caption.lastIndexOf(" ");
        const tail = document.createElement("span");
        tail.className = "caption-tail";
        tail.textContent = caption.slice(cut + 1);
        fieldName.append(caption.slice(0, cut + 1), tail);
        label.replaceChild(fieldName, labelText);
      }
    }
    // 지형 칸은 제목줄의 도움말 하나가 네 칸을 함께 설명한다. 사용 조건과 실드·베어내기 칸은 사실 표의 카드(검증 배지)를 보인다.
    const rule = Object.hasOwn(FIELD_RULE_FACTS, field) ? RULE_FACTS[FIELD_RULE_FACTS[field]] : null;
    const description = control.dataset.gradeKind || rule ? null : fieldHelp(field);
    eventConditionRefreshers.get(control)?.();
    if ((rule || description) && fieldName && !fieldName.querySelector(".editor-help-button")) {
      (fieldName.querySelector(".caption-tail") ?? fieldName).append(gameplayHelpButton(() => (rule
        ? { title: editorFieldLabel(field), facts: [rule] }
        : { title: editorFieldLabel(field), text: description })));
    }
    const original = record?.original?.[field];
    const current = record?.[field];
    const changed = isEditorValue(original)
      && isEditorValue(current)
      && original !== current;
    control.classList.toggle("is-modified", changed);
    label.classList.toggle("is-modified", changed);
    let reset = label.querySelector(".editor-diff-reset");
    if (!reset) {
      reset = document.createElement("button");
      reset.type = "button";
      reset.className = "editor-diff-reset is-empty";
      reset.dataset.editorResetField = field;
      reset.textContent = "↶";
      label.insertBefore(reset, control);
    }
    const invalid = control.getAttribute('aria-invalid') === 'true';
    applyResetButtonState(reset, editorFieldLabel(field), original, current, changed || invalid,
      control.dataset.gradeKind ? (value) => gradeText(control.dataset.gradeKind, value) : (value) => formatEditorFieldValue(field, value));
    if (invalid) { reset.setAttribute('aria-label', `${editorFieldLabel(field)} 입력을 불러온 값으로 복원`); reset.title = '입력을 불러온 값으로 복원'; }
  }
}

function gradeText(kind, value) {
  const choices = kind === "weapon" ? WEAPON_GRADE_CHOICES : GRADE_CHOICES;
  return choices.find((choice) => choice.value === value)?.letter ?? `?${value}`;
}

const EDITOR_NUMBER_FORMAT = new Intl.NumberFormat("ko-KR");
function formatEditorValue(value) {
  return EDITOR_NUMBER_FORMAT.format(value);
}

function restoreEditorField(type, event) {
  const reset = event.target.closest?.(".editor-diff-reset[data-editor-reset-field]");
  if (!reset) return;
  const field = reset.dataset.editorResetField;
  const row = selectedEditorRow(type);
  if (!row || row.statsValid === false || !Object.hasOwn(row.original ?? {}, field)) return;
  row[field] = row.original[field];
  const input = [...EDITOR_UI[type].form.querySelectorAll("[data-editor-field]")]
    .find((candidate) => candidate.dataset.editorField === field);
  if (input) {
    if (input.dataset.gradeKind) setGradeSelectValue(input, row[field]);
    else input.value = editorControlText(field, row[field]);
    input.setCustomValidity("");
    input.removeAttribute('aria-invalid');
    if (input.getAttribute('aria-describedby')?.startsWith('range-')) input.removeAttribute('aria-describedby');
    input.closest('label')?.querySelector('.editor-range-error')?.remove();
  }
  if (type === "unit") renderUnitSpecialAbilities(row);
  if (type === "pilot") {
    renderPilotRuntimeSkills(row);
    if (!elements.pilotSkillSchedule.querySelector('[data-skill-level][aria-invalid="true"]')) renderPilotSkillSchedule(row);
  }
  renderEditorDiff(type, row);
  if (type === "weapon") {
    renderWeaponTerrain(row);
    const criticalControl=EDITOR_UI.weapon.form.querySelector('[data-editor-field="critical"]');
    if(criticalControl)renderWeaponCriticalControl(criticalControl,row,row.critical,isLockedRecord(row));
  }
  refreshRecordOption(type, row);
  updateEditorStatus(type, row);
}

function isCurrentEditorPreview(requests, message) {
  return (message.kind === "unit" || message.kind === "pilot")
    && typeof message.previewId === "string"
    && requests[message.kind] === message.previewId;
}

function battleDialogueContext(row,unitId=null){
 const choices=animationChoices([],state.editorUnits,state.editorPilots,[...state.editorScenario.pilotAssignments,...state.editorScenario.deployments],state.editorGameId);
 const unit=unitId??row?.ownerUnits?.[0]??row?.owners?.[0]?.unit;
 return {key:`${state.editorSessionToken}:${unit??''}`,pilots:choices.pilots,defaultPilot:animationDefaultPilot(unit,choices)};
}
let dialogueReadToken=null;
const dialogueReadCache=new Map();
function requestBattleDialogue(pilot){
 const token=state.editorSessionToken,worker=state.editorWorker;if(!token||typeof worker?.addEventListener!=='function'||typeof worker?.postMessage!=='function')return Promise.reject(Error('ROM 세션이 없습니다.'));
 if(dialogueReadToken!==token){dialogueReadToken=token;dialogueReadCache.clear();}
 if(dialogueReadCache.has(pilot))return dialogueReadCache.get(pilot);
 const previewId=`battle-dialogue-${++state.editorPreviewSequence}`;
 const promise=new Promise((resolve,reject)=>{
  const timer=setTimeout(()=>{worker.removeEventListener('message',receive);dialogueReadCache.delete(pilot);reject(Error('기존 대사를 읽는 시간이 초과됐습니다.'));},15000);
  function receive(event){const m=event.data;if(m?.previewId!==previewId)return;clearTimeout(timer);worker.removeEventListener('message',receive);
   if(token!==state.editorSessionToken||m.type!=='BATTLE_DIALOGUE_COMPLETE'){dialogueReadCache.delete(pilot);reject(Error(m.error||'대사를 읽지 못했습니다.'));return;}resolve(m.catalog);
  }
  worker.addEventListener('message',receive);worker.postMessage({type:'BATTLE_DIALOGUE',previewId,sessionToken:token,pilot});
 });dialogueReadCache.set(pilot,promise);return promise;
}
let savePreviewToken=null;
const savePreviewCache=new Map();
function requestSaveEditorPreview(kind,recordIndex,{heroFaceId,unitPreset}={}){
  const token=state.editorSessionToken,worker=state.editorWorker;
  if(!token||!worker)return Promise.reject(new Error('ROM 세션이 없습니다.'));
  if(savePreviewToken!==token){savePreviewToken=token;savePreviewCache.clear();}
  // The catalog may describe the output, while this worker still previews
  // the input disc. Resolve pending additions against its verified empty slot.
  if(kind==='unit')unitPreset=state.editorUnits.find(u=>u.recordIndex===recordIndex)?.pendingConstruction??unitPreset;
  const revision=state.editorEditRevision;
  const key=JSON.stringify([revision,kind,recordIndex,heroFaceId,unitPreset]);if(savePreviewCache.has(key))return savePreviewCache.get(key);
  const previewId=`save-preview-${++state.editorPreviewSequence}`;
  const promise=new Promise((resolve,reject)=>{
    const timer=setTimeout(()=>{worker.removeEventListener('message',receive);savePreviewCache.delete(key);reject(new Error('그림을 읽지 못했습니다.'));},15000);
    function receive(event){const m=event.data;if(m?.previewId!==previewId)return;
      worker.removeEventListener('message',receive);clearTimeout(timer);
      if(token!==state.editorSessionToken||revision!==state.editorEditRevision||m.type==='PREVIEW_ERROR'){savePreviewCache.delete(key);reject(new Error('그림을 읽지 못했습니다.'));return;}
      resolve({...m,bounds:m.image?editorVisibleImageBounds(m.image):null});
    }
    worker.addEventListener('message',receive);worker.postMessage({type:'PREVIEW',previewId,sessionToken:token,kind,recordIndex,...heroFaceId===undefined?{}:{heroFaceId},...unitPreset===undefined?{}:{unitPreset}});
  });savePreviewCache.set(key,promise);if(savePreviewCache.size>80)savePreviewCache.delete(savePreviewCache.keys().next().value);return promise;
}

function requestEditorPreview(type, record) {
  if (type === "weapon") return;
  if (type === "unit") {
    const icon = byId('unitPreviewMapIcon');
    const pixels = icon && decodeMapIcon(state.editorScenario?.mapIcons, record?.mapIcon, 'player');
    if (icon) {
      const context = icon.getContext('2d');
      context.clearRect(0, 0, 16, 16);
      icon.hidden = !pixels;
      if (pixels) context.putImageData(new ImageData(pixels, 16, 16), 0, 0);
    }
  }
  const image = type === "unit" ? elements.unitPreviewImage : elements.pilotPreviewImage;
  const caption = type === "unit" ? elements.unitPreviewCaption : elements.pilotPreviewCaption;
  const label = type === "unit" ? "기체" : "파일럿";
  image.hidden = true;
  image.removeAttribute("aria-label");
  caption.hidden = false;
  caption.removeAttribute("title");
  image.getContext("2d").clearRect(0, 0, image.width, image.height);
  image.style.removeProperty("width");
  image.style.removeProperty("height");
  state.editorPreviewRequests[type] = null;
  if (type === "pilot" && record?.recordKind === "hero-slot") {
    caption.textContent = "게임에서 결정";
    caption.title = "주인공 자리의 얼굴은 게임에서 주인공을 선택할 때 결정됩니다. 디스크의 초기 얼굴 번호는 실제 주인공 초상화를 뜻하지 않습니다.";
    return;
  }
  if (record?.statsValid === false && !record?.heroIdentity&&!record?.aliceIdentity) {
    caption.textContent = `${editorRowName(record)} · 공용 습득표 (고정 얼굴 미지정)`;
    return;
  }
  if (!record || !state.editorSessionToken || !state.editorWorker) {
    caption.textContent = `${label} 이미지 없음`;
    return;
  }
  caption.textContent = `${label} 이미지 불러오는 중`;
  const previewId = `preview-${++state.editorPreviewSequence}`;
  state.editorPreviewRequests[type] = previewId;
  state.editorWorker.postMessage({
    type: "PREVIEW",
    previewId,
    sessionToken: state.editorSessionToken,
    kind: type,
    recordIndex: record.previewIndex ?? record.recordIndex,
    ...(type==='unit'&&record.pendingConstruction?{unitPreset:record.pendingConstruction}:{}),
    ...(type==='pilot'&&record.aliceIdentity?{alicePilot:true}:{}),
  });
}

function renderEditorPreview(message) {
  const image = message.kind === "unit" ? elements.unitPreviewImage : elements.pilotPreviewImage;
  const caption = message.kind === "unit" ? elements.unitPreviewCaption : elements.pilotPreviewCaption;
  const record = findEditorDisplayRow(message.kind,message.recordIndex);
  const label = record ? editorRowName(record) : `${message.kind === "unit" ? "기체" : "파일럿"} #${message.recordIndex}`;
  const context = image.getContext("2d");
  context.clearRect(0, 0, image.width, image.height);
  if (message.type === "PREVIEW_COMPLETE" && message.image) {
    const bounds = editorVisibleImageBounds(message.image);
    image.width = bounds.width;
    image.height = bounds.height;
    sizeEditorGameImage(image, bounds.width, bounds.height);
    context.putImageData(
      new ImageData(new Uint8ClampedArray(message.image.pixels), message.image.width, message.image.height),
      -bounds.x,
      -bounds.y,
    );
    image.hidden = false;
    const reference = message.imageSource === "reference";
    caption.hidden = !reference;
    image.setAttribute("aria-label", `${label} ${reference ? record?.heroIdentity ? '주인공 참고 초상화' : "참고 초상화 (원본 얼굴 미지정)" : "실제 게임 이미지"}`);
    caption.textContent = reference ? "참고 초상화" : label;
    if (reference) caption.title = record?.heroIdentity
      ? '이 이름 항목에는 독립된 능력치·얼굴 필드가 없습니다. 같은 ROM의 주인공 얼굴을 참고용으로 표시합니다.'
      : "원본 얼굴 번호는 미지정입니다. 같은 게임 파일 안에서 확인한 참고 초상화를 표시합니다.";
  } else {
    image.hidden = true;
    caption.hidden = false;
    caption.textContent = message.type === "PREVIEW_ERROR"
      ? `${label} · 이미지를 읽지 못했습니다. 다른 항목을 선택한 뒤 다시 선택해 주세요.`
      : message.kind === "pilot" && record?.recordIndex >= 304 && record?.recordIndex <= 307
        ? `${label} · 주인공 공용 데이터 (고정 얼굴 미지정)`
        : `${label} · 원본 레코드에 지정된 그림이 없습니다.`;
  }
  editorLayouts.get(message.kind)?.schedule();
}

function editorVisibleImageBounds({ width, height, pixels }) {
  let left = width, top = height, right = -1, bottom = -1;
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      if (pixels[(y * width + x) * 4 + 3] === 0) continue;
      left = Math.min(left, x); top = Math.min(top, y);
      right = Math.max(right, x); bottom = Math.max(bottom, y);
    }
  }
  if (right < left) return { x: 0, y: 0, width, height };
  return { x: left, y: top, width: right - left + 1, height: bottom - top + 1 };
}

// Largest scale at which a source image fits a box. From three times up the scale is a whole number so sprites keep crisp
// pixels; below that it is the exact fraction, so a portrait grows smoothly with a phone's width instead of jumping.
function fitImageScale(availableWidth, availableHeight, sourceWidth, sourceHeight) {
  if (!(availableWidth > 0 && availableHeight > 0 && sourceWidth > 0 && sourceHeight > 0)) return 0;
  const fit = Math.min(availableWidth / sourceWidth, availableHeight / sourceHeight);
  return fit >= 3 ? Math.floor(fit) : fit;
}

// 그림은 칸이 정해 준 크기에 맞춘다. 칸 크기는 CSS(화면 폭에 따라 변하는 값)가 정하므로 화면이 바뀌면 같이 커진다.
function sizeEditorGameImage(image, sourceWidth, sourceHeight) {
  const cell = image.closest(".editor-visual");
  if (!cell || sourceWidth <= 0 || sourceHeight <= 0) return;
  const padding = getComputedStyle(cell);
  const availableWidth = cell.clientWidth - parseFloat(padding.paddingLeft) - parseFloat(padding.paddingRight);
  const availableHeight = cell.closest('[data-auto-pages]') ? 128
    : cell.clientHeight - parseFloat(padding.paddingTop) - parseFloat(padding.paddingBottom);
  const scale = fitImageScale(availableWidth, availableHeight, sourceWidth, sourceHeight);
  if (scale <= 0) return;
  image.style.width = `${(sourceWidth * scale).toFixed(2)}px`;
  image.style.height = `${(sourceHeight * scale).toFixed(2)}px`;
}

function editorOwnedInvalidControl(type) {
  const form = EDITOR_UI[type]?.form;
  if (!form) return null;
  const input = [...form.querySelectorAll('[aria-invalid="true"]')].find(control =>
    !control.closest('.unit-weapon-detail') && (control.dataset.editorField !== undefined || control.dataset.spiritLevel !== undefined));
  return input ?? (type === 'pilot' ? elements.pilotSkillSchedule.querySelector('[data-skill-level][aria-invalid="true"]') : null);
}

function pilotListInvalidControl() {
  return elements.pilotMentalCommands.querySelector('[data-spirit-level][aria-invalid="true"]')
    ?? elements.pilotSkillSchedule.querySelector('[data-skill-level][aria-invalid="true"]');
}

function clearEditorOwnedDraftMarkers() {
  for (const type of EDITOR_TYPES) for (const input of EDITOR_UI[type].form.querySelectorAll('[aria-invalid="true"]')) {
    if (input.closest('.unit-weapon-detail') || (input.dataset.editorField === undefined && input.dataset.spiritLevel === undefined)) continue;
    input.setCustomValidity(''); input.removeAttribute('aria-invalid');
    if (input.getAttribute('aria-describedby')?.startsWith('range-')) input.removeAttribute('aria-describedby');
    input.closest('label')?.querySelector('.editor-range-error')?.remove();
  }
  for (const input of elements.pilotSkillSchedule.querySelectorAll('[data-skill-level][aria-invalid="true"]')) {
    input.setCustomValidity(''); input.removeAttribute('aria-invalid');
  }
}

function reportEditorOwnedInvalid(type, input) {
  if (state.editorTab !== type) selectEditorTab(type, {render:false});
  if (input.dataset.spiritLevel !== undefined && elements.pilotSkillDialog.open) elements.pilotSkillDialog.close();
  setEditorStatus('적용되지 않은 입력을 수정하거나 복원한 뒤 다른 항목을 선택해 주세요.');
  if (input.dataset.skillLevel !== undefined) {
    if (!elements.pilotSkillDialog.open) elements.pilotSkillDialog.showModal();
    pilotSkillPagination.refresh({focusIndex:Number(input.dataset.skillLevel)}).then(() => {
      input.focus?.({preventScroll:true}); input.reportValidity?.();
    });
    return;
  }
  editorLayouts.get(type)?.reveal(input);
  input.focus?.({preventScroll:true}); input.reportValidity?.();
}

// A number that came with the file may stay, even when its screen field is
// narrower (the writer's rule). editorRecordNotes tells about it.
function keepsLoadedScreenValue(type, field, value, row) {
  return screenFieldLimit(type, field) !== null && Number.isSafeInteger(value) && value === row?.original?.[field];
}
function screenOverflowNote(type, row) {
  const wide = row.statsValid === false ? [] : screenFieldOverflows(type, row);
  if (!wide.length) return null;
  const list = wide.map(({field, value, maximum}) => `${editorFieldLabel(field)} ${value}(최대 ${maximum})`).join(", ");
  const risk = state.editorProvenance === "nightly-linked" ? "게임 화면에서 숫자가 깨져 보일 수 있습니다." : "이 숫자를 그리는 화면에서 게임이 멈추고 세이브가 지워질 수 있습니다.";
  const locked = isLockedRecord(row);
  return {tone: "warn", title: "게임 화면의 숫자 칸보다 긴 값", body: `${list}. ${risk} 불러온 값은 그대로 두었습니다.`,
    action: locked ? null : {label: "범위 안으로 맞추기", run: () => {
      if (!state.editorSessionToken || anyJobBusy()) return;
      for (const {field, fitted} of screenFieldOverflows(type, row)) row[field] = fitted;
      renderEditorRecord(type, row); refreshRecordOption(type, row); updateEditorStatus(type, row);
    }}};
}
function setEditorRangeError(control) {
  const field = control.dataset.editorField;
  const message = field==='critical'?'크리티컬 보정은 목록에서 선택해 주세요. 선택하지 않은 값은 적용되지 않았습니다.'
    : `${editorFieldLabel(field)} 항목은 ${control.min}~${control.max}까지 입력할 수 있습니다. ${control.value || "빈 값"}은 적용되지 않았습니다.`;
  control.setCustomValidity(message); control.setAttribute("aria-invalid", "true");
  const label = control.closest("label");
  if (label) {
    let note = label.querySelector(".editor-range-error");
    if (!note) { note = document.createElement("small"); note.className = "editor-range-error"; note.id = `range-${field}`; label.append(note); }
    note.textContent = message; control.setAttribute("aria-describedby", note.id);
  }
  setEditorStatus(message);
  return message;
}

function updateEditorRowFromForm(type) {
  const row = selectedEditorRow(type);
  if (!row || isLockedRecord(row) || row.statsValid === false) return;
  let valid = true, changed = false, lastError = '';
  for (const control of EDITOR_UI[type].form.querySelectorAll("[data-editor-field]")) {
    // 읽기 전용 레코드의 칸은 고치지 않는다.
    if (control.disabled) continue;
    const field = control.dataset.editorField;
    const value = readEditorControl(control);
    control.setCustomValidity("");
    if (!isEditorValue(value) || !control.validity.valid && !keepsLoadedScreenValue(type,field,value,row) || !validCriticalControl(type,control,value,row)) {
      lastError = setEditorRangeError(control);
      valid = false;
      continue;
    }
    control.removeAttribute("aria-invalid");
    if (control.getAttribute("aria-describedby")?.startsWith("range-")) control.removeAttribute("aria-describedby");
    control.closest("label")?.querySelector(".editor-range-error")?.remove();
    if(row[field]!==value)changed=true;
    row[field] = value;
  }
  if (!valid) {
    if(changed){renderEditorDiff(type,row);refreshRecordOption(type,row);updateEditorStatus(type,row);setEditorStatus(lastError);}
    else {renderEditorDiff(type,row);invalidateEditorDraft();}
  } else {
    renderEditorDiff(type, row);
    refreshRecordOption(type, row);
    updateEditorStatus(type, row);
  }
}

// 값을 고치면 이미 만든 수정본은 더 이상 현재 편집 내용이 아니므로 받기 링크를 치운다.
function invalidateEditorDownloads() {
  if (!state.workflowOutput && state.editorDownloadUrls.length === 0) return;
  clearEditorDownloads();
  updateControls();
}

// The new disc of a move replaces this session as soon as it has been read. An
// edit that still got through stops that reading, and the session stays.
function noteEditorEdit() {
  state.editorEditRevision += 1;
  const context = state.editorInspectContext;
  if (!context?.carry || context.edited) return;
  context.edited = true;
  cancelEditorOperation();
}

// A rejected draft is not written to the row, but it must still invalidate a
// cached preview and output so the visible input is never mistaken for either.
function invalidateEditorDraft() {
  invalidateEditorDownloads();
  noteEditorEdit();
  editorStorageUI.invalidate();
  animationPreview.invalidate();unitAnimationPreview.invalidate();
}

// 지금 세션에서 원래 값과 달라진 칸(기체·파일럿·무기 수치와 습득표, 정신커맨드)의 수.
function countEditorChanges() {
  return ["unit", "pilot", "weapon", "upgrade", "reward", "terrain", "deployment", "event", "objective", "reinforcement", "roster", "dialogue", "glyph", "map", "collection", "alice", "debug", "critical", "beam"].reduce((count, kind) => {
    const fields = editorFieldsFor(kind);
    return count + editorRowsFor(kind).reduce((rowCount, candidate) => {
      const changedFields = fields.filter((field) => candidate[field] !== candidate.original?.[field]).length;
      const changedAbilities = kind === "pilot" && pilotSkillsChanged(candidate) ? skillChangeCount(candidate) : 0;
      const changedSpirits = kind === "pilot" && pilotSpiritsChanged(candidate) ? spiritChangeCount(candidate.spirits, candidate.original.spirits) : 0;
      const addedWeapons=kind==='unit'&&(candidate.weaponAdditions?.length??0)>0?1:0;
      return rowCount + changedFields + changedAbilities + changedSpirits + addedWeapons + (kind==='unit'&&candidate.pendingConstruction||kind==='weapon'&&candidate.pendingWeaponClone?1:0);
    }, 0);
  }, Boolean(state.editorFCampaign)!==state.editorFCampaignOriginal?1:0);
}

// The line on the button that opens the change list. Edits that still wait there come first.
const editorChangeStatus = (selectedName = "") => editorChanges.waiting()
  ?? (state.editorChangeCount === 0 ? "변경 없음" : `변경값 ${state.editorChangeCount}개${selectedName}`);

function updateEditorStatus(type, row = null) {
  syncExSBeamPoseControls();
  if(type==='weapon'||type==='dialogue'){try{commitEditorGlyphPlan(editorGlyphPlan());}catch(error){showEditorError(error);return;}}
  if(type==='weapon'){
    renderWeaponCriticalApplied(selectedEditorRow('weapon'));
    weaponDialogueSource.refresh();
    unitWeaponEditor.refresh();
    highlightUnitWeapon(unitWeaponEditor.selected());
  }
  if(type==='critical'){
    renderWeaponCriticalApplied(selectedEditorRow('weapon'));
    unitWeaponEditor.sync();
  }
  invalidateEditorDownloads();
  noteEditorEdit();
  editorStorageUI.invalidate();
  animationPreview.invalidate();unitAnimationPreview.invalidate();
  const changedCount = countEditorChanges();
  state.editorChangeCount = changedCount;
  renderEditorModeLabel();
  const selected = row ?? (type === "reward" ? rewardEditor.selectedRow() : type === "terrain" ? terrainEditor.selectedRow() : EDITOR_TYPES.includes(type) ? findEditorDisplayRow(type, state.editorSelected[type]) : null);
  const selectedName = selected ? ` · ${editorRowName(selected)}${Number.isInteger(selected.recordIndex) ? ` #${selected.recordIndex}` : ""}` : "";
  setEditorStatus(editorChangeStatus(selectedName));
  editorChanges.refresh();
  for (const kind of EDITOR_TYPES) {
    if (editorSearchTools.hasConditions(kind)) renderRecordList(kind, { build: kind === state.editorTab || !listNeedsBuild[kind], retainSelection: true });
    else editorSearchTools.sync(kind);
  }
}

// 바뀐 값 목록에서 고른 레코드로 가서 바뀐 칸을 표시하고 첫 칸에 초점을 둔다. 좁은 화면은 그 칸이 있는 구역으로 넘긴다.
function focusEditorChange(kind, recordIndex, fields = []) {
  if(kind==='campaign'){selectEditorTab('misc',{render:false});byId('fCampaignSourceOpen')?.focus();return true;}
  if(kind==='beam'){selectEditorTab('misc',{render:false});byId('srw4SourceOpen')?.focus();return true;}
  if(kind==='critical'){
   if(byId('criticalFixSettings').hidden)return false;
   selectEditorTab('misc',{render:false});
   const toggle=byId('criticalFixToggle');
   (toggle.disabled?byId('criticalFixHeading'):toggle).focus();
   return true;
  }
  if(kind==='debug'){selectEditorTab('misc',{render:false});byId('debugEntry').focus();return true;}
  if(kind==='alice'){selectEditorTab('pilot');byId('alicePilotToggle').focus();return true;}
  if(kind==='collection'){selectEditorTab('misc',{render:false});const key=outputSwitchKey(recordIndex);byId(key?`${OUTPUT_SWITCH_IDS[key]}Toggle`:'collectionUnlock').focus();return true;}
  if(kind==='glyph'){elements.editorChangesButton.focus();announce(`추가 글자 ${state.editorGlyphRows[0]?.characters||'없음'} · 새 글자는 갈무리11로 표시됩니다.`);return true;}
  if (kind === 'unit' && fields.includes('killExp')) {
    const placement = state.editorScenario.deployments.find(row => row.unitId === recordIndex && state.editorScenario.mapFor(row.mapIndex));
    if (placement) { selectEditorTab('scenario', { render: false }); return scenarioEditor.focus('deployment', placement.recordIndex, ['killExp']); }
  }
  if (["deployment", "event", "objective", "reinforcement", "roster", "dialogue", "map"].includes(kind)) { selectEditorTab("scenario", { render: false }); return scenarioEditor.focus(kind, recordIndex, fields); }
  if (kind === "upgrade") return costEditor.focus(recordIndex);
  if (kind === "terrain") { selectEditorTab("terrain", { render: false }); return terrainEditor.focus(recordIndex, fields); }
  if (kind === "reward") { selectEditorTab("reward", { render: false }); return rewardEditor.focus(recordIndex, fields); }
  if (!EDITOR_TYPES.includes(kind) || !jumpToEditorRecord(kind, recordIndex)) return false;
  if (kind === "unit" && fields.some((field) => field.startsWith("abilityValue")) && !state.unitFlagsOpen) {
    state.unitFlagsOpen = true;
    renderUnitSpecialAbilities(selectedEditorRow("unit"));
  }
  const form = EDITOR_UI[kind].form;
  const targets = fields.flatMap((field) => {
    if(kind==='unit'&&field==='construction')return [byId('unitConstructionChoice')];
    if(kind==='weapon'&&field==='construction')return [byId('weaponCloneButton')];
    if(kind==='unit'&&field==='weaponAdditions')return [elements.unitWeaponAddChoice];
    if (kind === 'unit' && isUnitWeaponField(field)) return [...form.querySelectorAll(`[data-unit-weapon-field="${field}"]`)];
    if (field === "skills") return kind === "pilot" ? [elements.pilotSkillScheduleButton] : [];
    if (field === "spirits") return kind === "pilot" ? [...form.querySelectorAll(".pilot-mental-slot select")] : [];
    if(kind==='weapon'&&field==='name')return [weaponNameControl.input];
    if (kind === "weapon" && field === "terrain") return [...form.querySelectorAll("select[data-weapon-terrain]")];
    return editorFieldsFor(kind).includes(field) ? [...form.querySelectorAll(`[data-editor-field="${field}"]`)] : [];
  });
  for (const target of targets) target.classList.add("is-change-target");
  setTimeout(() => {
    for (const target of targets) target.classList.remove("is-change-target");
  }, 2400)?.unref?.();
  const section = targets[0]?.closest?.("[data-editor-section]")?.dataset.editorSection;
  if(kind==='unit'&&fields.includes('construction'))setEditorPage(kind,'list');
  if (section && section !== "list") setEditorPage(kind, section);
  editorLayouts.get(kind)?.reveal(targets[0]);
  targets[0]?.focus?.();
  return true;
}

// 불러온 변경 내용을 적용한 뒤: 목록의 수정 표시와 세 탭의 입력칸을 새 값으로 다시 그리고(만들기 단추는 입력칸의 값을 다시 읽는다)
// 변경 수를 센다. 직접 고친 것과 같은 상태가 된다.
function refreshEditorAfterPreset(records=[]) {
  if(records.some(row=>row.kind==='beam'))state.editorBeamExplicit=true;
  syncExSBeamPoseControls();
  // The same for units that a preset or a move brought without her.
  if(records.length&&aliceMissing())state.editorAliceHeld=true;
  syncAlicePilotView();
  byId('collectionUnlock').checked=state.editorCollectionUnlock=state.editorCollectionRows[0]?.enabled===1;
  syncOutputSwitchControls();
  byId('debugEntry').checked=state.editorDebugRows[0]?.enabled===1;
  syncCriticalFixControls();
  if(records.some(row=>row.kind==='glyph'))state.editorGlyphExplicit=state.editorGlyphRows[0]?.characters??'';
  try{commitEditorGlyphPlan(editorGlyphPlan());}catch(error){showEditorError('추가 글자를 적용할 수 없습니다',koreanMessage(error,TEXT_REFUSED));}

  syncPilotExpansionBudget(state.editorPilots);
  refreshUnitWeaponOwnership();
  for(const row of state.editorUnits)searchTextCache.delete(row);
  rebuildEditorRowIndex();
  for (const type of EDITOR_TYPES) {
    optionNodes[type].clear();
    renderRecordList(type, { build: type === state.editorTab || !listNeedsBuild[type] });
    renderEditorRecord(type, findEditorDisplayRow(type, state.editorSelected[type]));
  }
  costEditor.refresh();
  rewardEditor.refresh();
  terrainEditor.refresh();
  scenarioEditor.refresh();
  updateEditorStatus(state.editorTab);
}

let editorValidationIssue = "";
function validateEditorForms({report=true}={}) {
  editorValidationIssue = "";
  if(!unitWeaponEditor.validate({report})){editorValidationIssue='기체 무장의 입력을 확인해 주세요.';return false;}
  if(!weaponNameControl.validate({report:false})){
    editorValidationIssue='무기 이름 입력을 확인해 주세요.';
    if(report){selectEditorTab('weapon',{render:false});editorLayouts.get('weapon')?.reveal(weaponNameControl.input);weaponNameControl.validate({report:true});}
    return false;
  }
  if(!aliceCrewEditor.validate({report})){editorValidationIssue='ALICE 동승 설정의 입력을 확인해 주세요.';return false;}
  for (const type of EDITOR_TYPES) {
    if (!selectedEditorRow(type) || selectedEditorRow(type).statsValid === false) continue;
    const form = EDITOR_UI[type].form;
    for (const input of form.querySelectorAll("[data-editor-field]")) {
      // 읽기 전용 레코드의 칸은 편집하지 않으므로 검사하지 않는다(저장 요청은 원래 값을 그대로 싣는다).
      if (input.disabled) continue;
      const value = readEditorControl(input);
      input.setCustomValidity("");
      if (!isEditorValue(value) || !input.validity.valid && !keepsLoadedScreenValue(type,input.dataset.editorField,value,selectedEditorRow(type)) || !validCriticalControl(type,input,value,selectedEditorRow(type))) {
        setEditorRangeError(input);
        editorValidationIssue = input.validationMessage || `${editorFieldLabel(input.dataset.editorField)} 입력을 확인해 주세요.`;
        if(report){selectEditorTab(type, { render: false });editorLayouts.get(type)?.reveal(input);input.reportValidity();}
        return false;
      }
    }
  }
  for (const input of elements.pilotSkillSchedule.querySelectorAll("input[data-skill-level]")) {
    if (input.disabled || input.validity.valid) continue;
    editorValidationIssue = input.validationMessage || '파일럿 특수능력 레벨을 확인해 주세요.';
    if(report)reportEditorOwnedInvalid("pilot", input);
    return false;
  }
  for (const input of elements.pilotMentalCommands.querySelectorAll("input[data-spirit-level]")) {
    if (input.disabled || input.validity.valid) continue;
    // 다시 그리면 이 칸이 사라지므로 탭만 바꾼다.
    editorValidationIssue = input.validationMessage || '파일럿 정신기 레벨을 확인해 주세요.';
    if(report){if (state.editorTab !== "pilot") selectEditorTab("pilot", { render: false });editorLayouts.get('pilot')?.reveal(input);input.reportValidity();}
    return false;
  }
  for(const [editor,label] of [[costEditor,'개조 비용'],[rewardEditor,'보상'],[terrainEditor,'지형'],[scenarioEditor,'맵']]){
    if(!editor.validate({report})){editorValidationIssue=`${label}의 입력을 확인해 주세요.`;return false;}
  }
  return true;
}

function selectEditorTab(type, { render = true } = {}) {
  if (type !== "weapon") animationPreview.hide();
  if (type !== "unit") unitAnimationPreview.hide();
  const tabs = [
    ["unit", elements.unitTabButton, elements.unitEditorPanel],
    ["pilot", elements.pilotTabButton, elements.pilotEditorPanel],
    ["weapon", elements.weaponTabButton, elements.weaponEditorPanel],
    ["reward", elements.rewardTabButton, elements.rewardEditorPanel],
    ["terrain", elements.terrainTabButton, elements.terrainEditorPanel],
    ["scenario", elements.scenarioTabButton, elements.scenarioEditorPanel],
    ["misc", elements.miscTabButton, elements.miscEditorPanel],
  ];
  for (const [name, button, panel] of tabs) {
    const selected = name === type;
    button.setAttribute("aria-selected", String(selected));
    panel.hidden = !selected;
  }
  state.editorTab = type;
  syncUnusedToggle();
  if (type === "misc") return;
  if (type === "reward") { if (render) rewardEditor.refresh(); return; }
  if (type === "terrain") { if (render) terrainEditor.refresh(); return; }
  if (type === "scenario") {
    if (render && scenarioEditor.validate({report:false})) scenarioEditor.refresh();
    else scenarioEditor.measure();
    return;
  }
  if (listNeedsBuild[type]) renderRecordList(type);
  if (render) selectEditorRecord(type);
  revealSelectedOption(type);
}

// "original" is the reopened file. "nightlyStock" is its verified unedited base.
function nightlyEditsFrom(baseline) {
  const edits = [];
  for (const [kind, rows] of [["unit",state.editorUnits],["pilot",state.editorPilots],["weapon",state.editorWeapons]]) {
    for (const row of rows) for (const field of row.nightlyEditableFields ?? []) {
      if (!Object.hasOwn(row[baseline] ?? {}, field)) return null;
      if (row[field] !== row[baseline][field]) edits.push({kind, id:row.recordIndex, field, value:row[field]});
    }
  }
  return edits;
}

// 저장 요청: 세 표의 모든 행(읽기 전용 행은 원래 값 그대로)과 파일럿마다 원하는 특수능력 목록 전체.
function buildEditorExportRequest() {
  if(scalarNightly()){
    const nightlyEdits = nightlyEditsFrom("original");
    if(!nightlyEdits || countEditorChanges()!==nightlyEdits.length)throw Error("이 버전에서 지원하지 않는 수정이 있습니다. 바뀐 값 목록에서 확인해 주세요.");
    return Object.freeze({sessionToken:state.editorSessionToken,nightlyEdits});
  }
  return buildSessionRequest({
    sessionToken:state.editorSessionToken,scenario:state.editorScenario,
    units:state.editorUnits,pilots:state.editorPilots,weapons:state.editorWeapons,
    upgradeCosts:state.editorUpgradeCosts,terrains:state.editorTerrains,rewards:state.editorRewards,
    glyphEntries:state.editorGlyphEntries,collections:state.editorCollectionRows,switches:state.editorOutputSwitches,
    debugRows:state.editorDebugRows,criticalRows:state.editorCriticalRows,beamRows:state.editorBeamRows,aliceRows:state.editorAliceRows,
  });
}

function checkEditorStorage(){if(scalarNightly())return;return startEditorOutputJob('PREFLIGHT',{inList:true});}
function exportEditorImage(){
  // Never silently fall back to an image without credits after a failed pick.
  if(canAddEnding()&&state.editorDisc.endingMessage){
    showEditorError("F 원본을 확인하지 못했습니다","편집 → 기타 → F 엔딩 제작진에서 선택을 해제하고 다시 시도해 주세요.");
    return;
  }
  // No file is made as if it had the edits that still wait in their list.
  if(editorChanges.waiting()){editorChanges.open();return;}
  if(upgradeSaveContext?.token===state.editorSessionToken&&state.workflowStage==="save"&&!state.workflowOutput&&!optionalFLinked()){
    if(anyJobBusy()||elements.workflowSaveButton.disabled)return;
    upgradeSaveFolderFiles=[];
    byId("upgradeSaveSelectLabel").hidden=true;
    upgradeSaveStatus.textContent="";
    upgradeSaveDialog.showModal();
    return;
  }
  if (state.workflowOutput?.zip && state.editorDownloadUrls.length === 0) {
    return prepareNightlyZip(state.workflowOutput);
  }
  if (pendingNightlyBuild()) {
    if (anyJobBusy() || elements.workflowSaveButton.disabled) return;
    state.workflowDestination = "save";
    startEditorJob("prepare", {keepSource:true});
    beginEditorBuild({release:state.release, selection:state.workflowStockSelection, plan:null});
    return;
  }
  return startEditorOutputJob('EXPORT');
}
function showEditorValidationError(title){
  showEditorError(title, editorValidationIssue, {
    label: "입력 확인하기",
    run: () => {
      elements.editorError.hidden = true;
      navigateWorkflow("editor");
      validateEditorForms({report:true});
    },
  });
}
async function startEditorOutputJob(type, { inList = false } = {}) {
  if (!state.editorSessionToken || !state.release || state.editorBusy) return;
  if (!validateEditorForms({report:false})) {
    showEditorValidationError(type==='PREFLIGHT'?'저장 공간을 확인할 수 없습니다':'저장할 수 없습니다');
    return;
  }
  // Keep a previously verified download while this request is being checked.
  // A failed/cancelled export must not erase it or make it look like this request.
  let request;
  try{request=buildEditorExportRequest();}catch(error){
    showEditorError("편집값을 저장하지 않았습니다",koreanMessage(error,"지원하는 변경값만 저장할 수 있습니다."));return;
  }
  if(type==='EXPORT'&&mountedSoloEditor()&&optionalFLinked()&&scalarNightly()){
   // The linked worker starts with clean bytes, not the reopened solo image.
   // Replay supported values from the authenticated clean baseline even when
   // this particular editor session made no further changes.
   const edits = nightlyEditsFrom("nightlyStock");
   if (!edits) {
    showEditorError('F 연동판을 저장하지 못했습니다','이 편집값의 기준을 확인하지 못했습니다. 단독 편집본은 그대로 유지됩니다.');
    return;
   }
   // The active editor has already verified the exact Rev 1 cartridge. The
   // authenticated F base already carries its matching artwork and assets.
   runOptionalF('export',{edits,srw4Enabled:state.editorSrw4Connected||nightlySrw4Installed(state.editorBaseTargetHash)?.aliceEnabled===false});
   return;
  }
  const jobId = `editor-${Date.now()}-${++state.editorSequence}-${Math.random().toString(16).slice(2, 10)}`;
  state.editorJobId = jobId;
  state.editorOperation = type;
  state.editorBusy = true;
  elements.editorError.hidden = true;
  if(type==='PREFLIGHT')editorStorageUI.pending();
  setEditorStatus(type==='PREFLIGHT'?'저장 공간을 계산하고 있습니다.':"개인 수정 BIN/CUE를 만들고 있습니다.");
  showEditorOutputProgress(type==='PREFLIGHT'?'저장 공간을 계산하고 있습니다':"수정 데이터를 반영하고 있습니다",
    "압축·디스크 무결성 확인 중", 0, { inList });
  updateControls();
  try {
    const linked = !upgradeSaveJob && mountedSoloEditor() && optionalFLinked();
    const forLinkedDisc = type === "EXPORT" && linked;
    // Only the automatic room check after an import. A manual query still computes a budget.
    const checkLinkedRoom = type === "PREFLIGHT" && linked && Boolean(roomChecked);
    getEditorWorker().postMessage({
      type,
      jobId,
      revision:state.editorEditRevision,
      request,
      ...(forLinkedDisc ? { forLinkedDisc } : {}),
      ...(type==="EXPORT"&&endingDonor()?{endingDonor:endingDonor()}:{}),
      ...(forLinkedDisc || checkLinkedRoom ? {linkedFourth:state.editorSrw4Connected,checkLinkedRoom} : {}),
    });
  } catch (error) {
    finishEditorOperation();
    if(type==='PREFLIGHT')editorStorageUI.failed();
    elements.editorProgressPanel.hidden = true;
    showEditorError("수정본을 만들지 못했습니다", koreanMessage(error, "편집 데이터를 워커에 전달하지 못했습니다."));
  }
}

// The build and what is connected to it, so files of different builds cannot be
// mistaken for each other: "-v0.3c", "-v0.4-solo", "-v0.4-F-SRW4".
function editorOutputTag(result){
  const parts=releaseVersionParts(state.editorBaseReleaseId);
  if(state.editorProvenance!=="nightly-linked")return parts?`-${parts.version}${parts.font??""}`:"";
  const srw4=result.srw4Installed===true||Boolean(nightlySrw4Installed(state.editorBaseTargetHash))
    ||state.editorNightlySrw4||state.editorSrw4Connected
    // The F-linked disc always holds Fourth's units; only its base says whether they join.
    ||!isLinkedSize(state.editorInputSize)&&state.editorUnits.some(row=>row.srw4Native===true);
  return `-v0.4-${isLinkedSize(result.size)?"F":"solo"}${srw4?"-SRW4":""}`;
}
function makeEditorDownloadPair(result){
  const timestamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d+Z$/, "Z");
  const suffix = Math.random().toString(16).slice(2, 8).padEnd(6, "0");
  const prefix = state.editorGameId === "srwf-final" ? "SRWFIN" : "SRWF";
  const imageName = `${prefix}-${state.workflowBaseKind === "stock" ? "JP" : `KOR${editorOutputTag(result)}`}-CUSTOM-${timestamp}-${suffix}.bin`;
  const cueName = imageName.slice(0, -4) + ".cue";
  const cueText = result.optionalF ? buildPatchedImageCue(imageName,NIGHTLY.target.sha256) : state.editorIngame
    ?ingameDownloadCue(result,{gameId:state.editorGameId,canonicalSize:state.editorCanonicalSize,enabled:true},imageName)
    :state.editorFCampaign
    ?campaignDownloadCue(result,{gameId:state.editorGameId,canonicalSize:state.editorCanonicalSize,canonicalTracks:state.editorCueTracks,enabled:true},imageName)
    :buildPatchedImageCue(imageName, state.editorTargetHash, state.editorCueTracks);
  const cueBlob = new Blob([cueText], { type: "application/x-cue;charset=utf-8" });
  return {imageName,cueName,bin:result.outputBlob,cueBlob};
}

function installWorkflowOutput(output, { zip = false } = {}) {
  const urls = [];
  if (!zip) {
    try {
      urls.push(globalThis.URL.createObjectURL(output.bin));
      urls.push(globalThis.URL.createObjectURL(output.cue));
    } catch (error) {
      for (const url of urls) globalThis.URL.revokeObjectURL(url);
      throw new PatcherError("EDITOR_DOWNLOAD_FAILED", koreanMessage(error, "다운로드 링크를 만들지 못했습니다."));
    }
  }
  clearEditorDownloads();
  state.workflowOutput = zip ? { ...output, zip: true } : output;
  state.editorDownloadUrls = urls;
  elements.editorDownloadBinLink.hidden = zip;
  elements.editorDownloadCueLink.hidden = zip;
  if (!zip) {
    elements.editorDownloadBinLink.href = urls[0];
    elements.editorDownloadBinLink.download = output.imageName;
    elements.editorDownloadCueLink.href = urls[1];
    elements.editorDownloadCueLink.download = output.cueName;
  }
  elements.workflowOutputMethods.textContent = zip
    ? output.companion ? output.companion.note
      : "ZIP을 풀면 BIN과 CUE가 함께 들어 있습니다."
    : "BIN과 CUE는 이름을 바꾸지 말고 같은 폴더에 두세요.";
  elements.editorDownloadActions.hidden = zip;
}

function hideWorkflowZipProgress() {
  elements.editorProgressPanel.hidden = true;
  elements.editorProgressPanel.setAttribute("aria-busy", "false");
  elements.editorCancelButton.hidden = true;
  elements.editorCancelButton.disabled = true;
}

async function prepareNightlyZip(output) {
  if (anyJobBusy() || output !== state.workflowOutput || state.editorDownloadUrls.length) return;
  const controller = new AbortController();
  const { signal } = controller;
  state.workflowZipController = controller;
  elements.editorError.hidden = true;
  showEditorOutputProgress("BIN과 CUE를 ZIP으로 묶고 있습니다", "준비가 끝나면 ‘BIN/CUE 다운로드’를 눌러 주세요.", 0);
  updateControls();
  try {
    let lastPercent = 0;
    const companions = output.companion ? [output.companion] : [];
    const archive = await (companions.length ? buildSaveZip : buildGameZip)(
      [{ name: output.imageName, blob: output.bin }, { name: output.cueName, blob: output.cue }, ...companions],
      { signal, verifiedBinCrc32: output.verifiedBinCrc32 ?? publishedBinCrc32(output.sha256), onProgress: (processed, total) => {
        const percent = Math.floor(100 * processed / total);
        if (percent !== lastPercent) {
          lastPercent = percent;
          setEditorOutputProgressValue(percent);
        }
      } },
    );
    if (signal.aborted || state.workflowOutput !== output) return;
    const link = elements.editorDownloadZipLink;
    const url = globalThis.URL.createObjectURL(archive);
    state.editorDownloadUrls = [url];
    link.href = url;
    link.download = output.imageName.replace(/\.bin$/i, ".zip");
    link.hidden = false;
    elements.editorDownloadActions.hidden = false;
    announce("ZIP이 준비됐습니다. ‘BIN/CUE 다운로드’를 눌러 주세요.");
  } catch (error) {
    if (!signal.aborted) showEditorError("ZIP을 준비하지 못했습니다", koreanMessage(error, "BIN/CUE ZIP을 다시 만들어 주세요."));
  } finally {
    if (state.workflowZipController === controller) {
      state.workflowZipController = null;
      hideWorkflowZipProgress();
      // Only the stop button leaves this controller in place when it is aborted; a new output or a reset drops it first.
      if (signal.aborted) showSaveStopped(SAVE_STOPPED.zip);
      updateControls();
    }
  }
}

async function completeUpgradeSave(result,{context,file}){
  let companion;
  if(file) {
    const controller=new AbortController();
    state.workflowZipController=controller;
    showEditorOutputProgress("세이브 호환성 확인 중", "원본 세이브는 수정하지 않습니다.");
    updateControls();
    try{
      const {checkUpgradeSaveCatalog}=await import("./nightly-upgrade-save.mjs?v=20261113-alicecopies1&h=4e1d8417");
      companion=await checkUpgradeSaveCatalog(file,context.source,{gameId:state.editorGameId,units:state.editorUnits,pilots:state.editorPilots,weapons:state.editorWeapons,partNames:state.editorPartNames});
      controller.signal.throwIfAborted();
    }catch(error){
      if(context.token!==state.editorSessionToken)return;
      finishEditorOperation();hideWorkflowZipProgress();updateControls();
      upgradeSaveStatus.textContent=koreanMessage(error,"세이브를 확인하지 못했습니다. 다른 파일을 선택하거나 세이브 없이 받아 주세요.");
      if(!controller.signal.aborted)upgradeSaveDialog.showModal();
      return;
    }finally{
      if(state.workflowZipController===controller){
        state.workflowZipController=null;
        // As in prepareNightlyZip: only the stop button leaves this controller in place when it is aborted. The built
        // disc is dropped with the check, so the card says the build was stopped.
        if(controller.signal.aborted)showSaveStopped(SAVE_STOPPED.build);
      }
      updateControls();
    }
  }
  if(context.token!==state.editorSessionToken)return;
  finishEditorOperation();
  hideWorkflowZipProgress();
  try{
    installEditorDownload(result,companion);
    setEditorStatus(companion?.note??"v0.4 단독판 다운로드 준비 완료");
  }catch(error){
    showEditorError("수정본 다운로드를 준비하지 못했습니다", koreanMessage(error,"결과 파일을 확인하지 못했습니다."));
  }
  updateControls();
}
function installEditorDownload(result, companion) {
  const expectedSize=endingDonor()?WITH_F_CREDITS_SIZE:(state.editorCanonicalSize??state.editorInputSize);
  if (!result
    || !(result.outputBlob instanceof Blob)
    || (result.optionalF ? (optionalFState?.token!==state.editorSessionToken||result.size!==WITH_F_CREDITS_SIZE) : (!state.editorFCampaign&&!state.editorIngame&&result.outputBlob.size !== expectedSize))
    || result.size !== result.outputBlob.size
    || !Number.isSafeInteger(result.bytesChanged)
    || result.bytesChanged < 0
    || typeof result.sha256 !== "string"
    || !/^[0-9a-f]{64}$/.test(result.sha256)
    || result.receipt?.schema !== "srwf.editor-output-receipt.v1"
    || result.receipt.sha256 !== result.sha256 || result.receipt.size !== result.size
    || result.receipt.gameId !== state.editorGameId
    || result.receipt.baseTargetSha256 !== (result.optionalF ? NIGHTLY.target.sha256 : state.editorBaseTargetHash)) {
    throw new PatcherError("EDITOR_OUTPUT_INVALID", "수정 BIN 크기 또는 전체 해시가 올바르지 않습니다.");
  }
  if (typeof globalThis.URL?.createObjectURL !== "function"
    || typeof globalThis.URL?.revokeObjectURL !== "function") {
    throw new PatcherError("EDITOR_DOWNLOAD_UNAVAILABLE", "이 브라우저에서는 수정 BIN 다운로드를 만들 수 없습니다.");
  }
  const {imageName,cueName,bin,cueBlob}=makeEditorDownloadPair(result);
  const zip = state.editorProvenance === "nightly-linked";
  installWorkflowOutput({
    bin, cue: cueBlob, imageName, cueName, sha256: result.sha256,
    verifiedBinCrc32: result.verifiedBinCrc32, companion,
  }, { zip });
  const hasLinkedUnits=state.editorUnits.some(row=>row.srw4Native===true);
  // Numeric Nightly rows don't have the stable editor's srw4Native flag, but every F-linked disc holds the units.
  if(state.editorGameId==="srwf-final"&&(hasLinkedUnits||isLinkedSize(result.size)))startAutoCarryover(result.outputBlob);
  if(state.editorGameId==="srwf-f" && hasLinkedUnits)rememberedLinkedF=result.outputBlob;
  rememberEditorOutputReceipt(result.receipt);
  const summary = `${formatBytes(result.size)}${isLocalImageId(result.sha256) ? "" : ` · SHA-256 ${result.sha256}`} · ${state.workflowBaseKind === "stock" ? "원본 언어 유지" : releaseTag(state.editorBaseReleaseId) + " 기반"} · 개인용 BIN · 공개 릴리스가 아닙니다.`;
  elements.editorDownloadSummary.textContent = `${formatBytes(result.size)} · 구조·무결성 검사 완료`;
  elements.editorDownloadSummary.title = summary;
  elements.editorDownloadBinLink.title = summary;
  elements.editorDownloadCueLink.title = summary;
  if (zip) void prepareNightlyZip(state.workflowOutput);
}

function handleOperationComplete(message) {
  const operation = state.operation;
  finishBusyState();
  // The worker read the original whole. Whatever needs it again need not prove it again.
  if (state.sourceFile instanceof Blob && message.proven?.source && message.proven.source === state.release?.descriptor?.sourceSha256) {
    provenFiles.noteProven(state.sourceFile, message.proven.source);
  }
  elements.progressBar.value = 100;
  elements.progressPercent.textContent = "100%";
  elements.progressPanel.hidden = true;

  if (operation === "PREPARE_SOURCE") {
    const redownloadPrepare = state.redownloadAfterPrepare;
    state.redownloadAfterPrepare = false;
    state.sourcePrepared = true;
    state.preparationToken = message.preparationToken;
    elements.sourceSelection.classList.remove("is-verifying");
    if (message.sourceVerified === true) {
      // 폴더를 고른 단계에서 원본 전체의 SHA-256이 공개 명세의 정품 값과 같다고 확인했다.
      elements.sourceCheck.textContent = "✓";
      elements.sourceMeta.textContent = sourceSelectionMeta(state, "전체 SHA-256 일치 · 정품 원본");
      elements.sourceState.textContent = "정품 원본 확인";
    } else {
      elements.sourceCheck.textContent = "→";
      elements.sourceMeta.textContent = sourceSelectionMeta(state, "크기 일치 · 전체 검증 대기");
      elements.sourceState.textContent = "크기 일치";
    }
    elements.sourceState.className = "zone-state is-prepared";
    if (redownloadPrepare && sourceFolderHasOutput()) {
      // 다운로드 버튼이 원본 준비부터 다시 한 경우다. 폴더는 건드리지 않고
      // 같은 검증 경로로 다운로드용 BIN/CUE를 이어서 만든다.
      startPatchDownloadFallback({ reason: "folder-kept" });
      updateControls();
      return;
    }
    elements.applyState.textContent = "실행 가능";
    elements.applyState.className = "zone-state is-ready";
    setWorkflowPhase("patch");
    elements.applyHint.textContent = prefersDownloadOutput()
      ? "원본 읽기 준비가 끝났습니다. 패치 실행 시 전체를 검증한 뒤 BIN/CUE 다운로드를 준비하며 폴더를 다시 묻지 않습니다."
      : "처음 선택한 원본 폴더가 저장 위치로 준비됐습니다. 패치 실행 시 폴더를 다시 묻지 않습니다.";
    updateControls();
    return;
  }

  if (operation === "APPLY_PATCH" || operation === "BUILD_PATCH_DOWNLOAD") {
    const downloadOutput = operation === "BUILD_PATCH_DOWNLOAD";
    if (downloadOutput) {
      try {
        installDownloadArtifacts(
          message.result,
          state.downloadPlan,
          state.release.target.size,
          state.release.target.sha256,
        );
      } catch (error) {
        handleOperationFailure(
          { code: error?.code ?? "DOWNLOAD_RESULT_INVALID", message: error?.message },
          operation,
        );
        return;
      }
      state.downloadFallbackReady = true;
    } else {
      state.directoryOutputSaved = true;
      state.directoryCueSaved = false;
      state.cueSaveFailed = false;
    }
    state.patchCompleted = true;
    elements.sourceSelection.classList.remove("is-verifying");
    elements.sourceCheck.textContent = "✓";
    elements.sourceMeta.textContent = sourceSelectionMeta(state, "전체 SHA-256 일치 · 원본 보존");
    elements.sourceState.textContent = "SHA-256 일치";
    elements.sourceState.className = "zone-state is-complete";
    elements.applyState.textContent = downloadOutput ? "다운로드 준비" : "패치 완료";
    elements.applyState.className = "zone-state is-complete";
    const outputLabel = downloadOutput
      ? state.downloadPlan.imageName
      : (state.outputHandle?.name || state.release.target.filename);
    // 폴더에는 아직 BIN만 있다. CUE 자동 저장이 끝나면 제목을 BIN/CUE로 바꾼다.
    elements.successTitle.textContent = downloadOutput
      ? "검증 완료 · BIN/CUE 다운로드 준비"
      : "한국어 패치 BIN을 만들었습니다";
    // 원본 폴더에 같은 이름의 결과가 있으면(또는 있을 수 있으면) "같은 폴더"는 그 원본
    // 폴더로 읽힐 수 있다. 둘 곳은 바로 아래 다운로드 안내가 원본 폴더와 구분해 알린다.
    const outsideSourceFolder = keepDownloadsOutsideSourceFolder();
    const downloadPlacement = outsideSourceFolder
      ? "아래 BIN과 CUE를 모두 받으세요."
      : "아래 BIN과 CUE를 모두 받아 같은 폴더에 두세요.";
    elements.successMessage.textContent = downloadOutput
      ? `${outputLabel}의 전체 바이트 크기와 SHA-256이 목표값과 일치합니다. ${downloadPlacement}`
      : `${outputLabel}에 기록한 전체 바이트의 크기와 SHA-256이 목표값과 일치합니다.`;
    elements.downloadActions.hidden = !downloadOutput;
    elements.cueAction.hidden = downloadOutput || !state.release.target.cueFilename;
    elements.cueButton.hidden = true;
    elements.cueButton.disabled = true;
    elements.cueButton.textContent = "CUE 파일 다시 저장";
    elements.cueStatus.textContent = "패치 BIN용 CUE를 같은 폴더에 자동으로 저장합니다.";
    elements.successPanel.hidden = false;
    // 같은 원본 폴더·같은 릴리스는 고정 이름 때문에 다시 저장되지 않는다. 새 패치는
    // 다른 버전이나 폰트일 때만 약속한다.
    elements.applyHint.textContent = !downloadOutput
      ? "패치를 마쳤습니다. 다른 버전이나 폰트를 고르면 새로 패치할 수 있습니다."
      : outsideSourceFolder
        ? `${folderKeptOutputTopic() ? `${folderKeptOutputTopic()} 그대로 두세요. ` : ""}아래 두 다운로드는 원본 폴더 밖 한곳에 함께 두세요.`
        : "검증된 BIN/CUE를 준비했습니다. 아래 두 다운로드를 각각 누른 뒤 같은 폴더에 두세요.";
    setWorkflowPhase("complete");
    updateControls();
    announce(
      downloadOutput
        ? `${outputLabel} 패치를 완료했습니다. BIN과 CUE 다운로드 링크를 준비했습니다.`
        : `${outputLabel} 패치를 완료했습니다. 기록한 전체 바이트의 크기와 SHA-256이 목표값과 일치합니다.`,
    );
    if (!downloadOutput) {
      void saveCueFile();
    }
  }
}

function handleOperationFailure(error, operation = state.operation) {
  const friendly = friendlyWorkerError(error?.code);
  elements.progressPanel.hidden = true;
  state.patchCompleted = false;

  const sourceMismatch = new Set([
    "SOURCE_SIZE_MISMATCH",
    "SOURCE_HASH_MISMATCH",
    "NON_DIFFERING_BYTE",
    "PREIMAGE_MISMATCH",
    "COPY_SOURCE_MISMATCH",
  ]).has(error?.code);
  const preparationLost = new Set([
    "PREPARED_SOURCE_MISSING",
    "WORKER_STOPPED",
  ]).has(error?.code);
  if (operation === "APPLY_PATCH" || operation === "BUILD_PATCH_DOWNLOAD") {
    void discardUncommittedOutput();
  }
  const redownloadPrepare = operation === "PREPARE_SOURCE" && state.redownloadAfterPrepare;
  state.redownloadAfterPrepare = false;
  // 원본 폴더에 결과를 둔 채(이 페이지가 저장했거나 같은 이름 파일이 있었다) 받던 다운로드만
  // 실패했다. 폴더 결과와 완료 표시, 다운로드 버튼을 그대로 두고 원본 폴더를 다시 고르게
  // 하지 않는다. 다시 고르면 "패치 실행"이 같은 이름 충돌로 이어지기 때문이다. 원본 준비가
  // 풀렸거나 원본을 읽지 못하면 같은 버튼이 원본 파일을 다시 읽어 준비부터 한다.
  // 저장한 결과는 저장할 때 목표 SHA-256을 확인했으므로 뒤에 원본이 달라져도 그대로 유효하다.
  // 같은 이름 충돌에서 원본이 맞지 않아도 폴더의 기존 결과와 다운로드 버튼은 그대로 둔다.
  // 일반 원본 대기 안내("원본 폴더에 새 BIN/CUE를 만들고")는 다시 고르면 같은 충돌로
  // 돌아오는 폴더에 맞지 않는다. 페이지가 원본을 다시 읽다 찾은 불일치와 같은 안내다.
  const folderKeptDownload = sourceFolderHasOutput()
    && (operation === "BUILD_PATCH_DOWNLOAD" || redownloadPrepare);
  if (folderKeptDownload) {
    const sourceIssue = sourceMismatch
      ? "changed"
      : isSourceReadFailure(error, operation) ? "unreadable" : null;
    showFolderKeptDownloadFailure(error?.code, {
      needsPreparation: preparationLost || redownloadPrepare || sourceIssue !== null,
      sourceIssue,
    });
    return;
  }
  if (operation === "PREPARE_SOURCE" || sourceMismatch || preparationLost) {
    state.sourcePrepared = false;
    state.preparationToken = null;
    state.outputHandle = null;
    state.downloadFallbackReady = false;
    state.downloadPlan = null;
    // 원본을 다시 골라야 하므로 폴더 저장 완료 표시와 다운로드 제안도 거두고, 진행 중이던
    // 작업 안내 대신 원본 대기 안내로 돌린다.
    clearFolderCompletion();
    clearDownloadArtifacts();
    elements.applyHint.textContent = SOURCE_WAIT_APPLY_HINT;
    elements.sourceSelection.classList.remove("is-verifying");
    elements.sourceCheck.textContent = "×";
    elements.sourceState.textContent = sourceMismatch ? "불일치" : "준비 실패";
    elements.sourceState.className = "zone-state is-error";
    elements.applyState.textContent = "원본 확인 필요";
    elements.applyState.className = "zone-state";
    setWorkflowPhase("source");
    setZoneState("source", "error");
  } else {
    elements.applyHint.textContent = "출력 저장을 확정하지 않았습니다. 원인을 확인한 뒤 다시 시도해 주세요.";
    elements.sourceState.textContent = "크기 일치";
    elements.sourceState.className = "zone-state is-prepared";
    elements.applyState.textContent = "실패 · 재시도";
    elements.applyState.className = "zone-state is-error";
    setWorkflowPhase("patch");
    setZoneState("patch", "error");
  }

  const outputProviderFailure = operation === "APPLY_PATCH"
    && new Set([
      "OUTPUT_PROVIDER_FAILED",
      "OUTPUT_PERMISSION_DENIED",
      "OUTPUT_QUOTA_EXCEEDED",
    ]).has(error?.code);
  if (outputProviderFailure && canOfferDownloadFallback(error)) {
    startPatchDownloadFallback({ reason: "provider" });
    return;
  }
  if (operation === "BUILD_PATCH_DOWNLOAD" && !sourceMismatch && !preparationLost) {
    state.downloadFallbackReady = true;
    state.downloadPlan = null;
    state.outputMode = null;
    elements.applyState.textContent = "다운로드 재시도";
    elements.applyState.className = "zone-state is-error";
    elements.applyHint.textContent = "원본 선택과 패치 준비는 유지됩니다. 다운로드 만들기를 다시 눌러 재시도해 주세요.";
    showError(friendly.title, `${friendly.message} 원본을 다시 고를 필요 없이 다운로드 만들기를 재시도할 수 있습니다.`);
    updateControls();
    return;
  }

  // 폴더를 고르는 단계의 원본 확인이 거부한 경우(이미 한글패치를 적용했거나 수정한 같은 크기의 파일 등): 정품 원본이 아니라는 이유를 말한다.
  if (operation === "PREPARE_SOURCE" && sourceMismatch) {
    showSourceError(NOT_STOCK_COPY[0], NOT_STOCK_COPY[1]);
  } else {
    showError(friendly.title, friendly.message);
  }
  updateControls();
}

// 원본 폴더에 결과를 둔 채 받던 다운로드만 실패했을 때. 저장했다면 초록 "패치 완료"를,
// 같은 이름 충돌이었다면 "다운로드로 받기"를 그대로 두고, 일반 패치 실패 문구("출력 저장을
// 확정하지 않았습니다", "원본 폴더를 다시 선택", "다운로드 만들기")를 쓰지 않는다.
// 폴더 상태와 원인은 오류 안내가, 누를 버튼이 할 일은 버튼 옆 안내가 한 번씩만 말한다.
function showFolderKeptDownloadFailure(code, { needsPreparation = false, sourceIssue = null } = {}) {
  const saved = state.directoryOutputSaved;
  state.folderDownloadFailed = true;
  state.downloadPlan = null;
  state.outputMode = null;
  if (saved) {
    state.downloadFallbackReady = true;
  } else {
    // 같은 "다운로드로 받기"로 다시 시도한다. 주 버튼은 폴더를 다시 확인하는 "패치 실행"이다.
    state.downloadFallbackReady = false;
    state.outputNameConflict = true;
  }
  elements.sourceSelection.classList.remove("is-verifying");
  if (needsPreparation) {
    state.sourcePrepared = false;
    state.preparationToken = null;
    elements.sourceCheck.textContent = sourceIssue ? "×" : "—";
    elements.sourceState.textContent = sourceIssue === "changed"
      ? "불일치"
      : sourceIssue === "unreadable" ? "읽기 실패" : "준비 필요";
    elements.sourceState.className = sourceIssue ? "zone-state is-error" : "zone-state";
    // 저장할 때 붙인 "전체 SHA-256 일치 · 원본 보존"이 × 옆에 남지 않게 지금 원본 상태로 바꾼다.
    if (state.sourceFile) {
      elements.sourceMeta.textContent = sourceSelectionMeta(state, sourceIssue === "changed"
        ? (saved ? "저장 뒤 원본이 달라짐" : "공개 명세와 다름")
        : sourceIssue === "unreadable" ? "원본을 읽지 못함" : "다시 준비 필요");
    }
  } else {
    elements.sourceState.textContent = "크기 일치";
    elements.sourceState.className = "zone-state is-prepared";
  }
  elements.applyState.textContent = "다운로드 재시도";
  elements.applyState.className = "zone-state is-error";
  elements.applyHint.textContent = saved ? "패치를 마쳤습니다." : OUTPUT_CONFLICT_APPLY_HINT;
  const copy = folderKeptDownloadFailureCopy(code, { sourceIssue });
  showError(copy.title, copy.message);
  setWorkflowPhase("patch");
  setZoneState("patch", "error");
  if (sourceIssue) {
    setZoneState("source", "error");
  }
  updateControls();
}

function handleWorkerCrash(event) {
  console.error("Patch worker stopped unexpectedly", event);
  state.worker?.terminate();
  state.worker = null;
  if (!state.busy) {
    return;
  }
  const failedOperation = state.operation;
  finishBusyState();
  handleOperationFailure({ code: "WORKER_STOPPED" }, failedOperation);
}

function cancelCurrentOperation() {
  if (!state.busy || !state.worker || !state.jobId) {
    return;
  }
  elements.cancelButton.disabled = true;
  elements.cancelButton.textContent = "중단 중…";
  state.worker.postMessage({ type: "CANCEL", jobId: state.jobId });
}

function showInitialProgress(operation) {
  delete elements.progressPanel.dataset.phase;
  elements.progressPanel.hidden = false;
  elements.progressBar.value = 0;
  elements.progressPercent.textContent = "0%";
  if (operation === "PREPARE_SOURCE") {
    showProgressPhase("patch-download");
  } else {
    showProgressPhase("source-apply");
  }
}

// 막바지에 진행률이 멈춘 듯 보이는 구간의 설명.  이 지점부터는 패처가 아니라
// 브라우저가 약 578MB 를 실제 파일로 확정하는 중이라 진행률을 받아올 수 없다.
const SAVING_DETAIL = "브라우저가 새 BIN 을 디스크에 확정하는 중입니다. "
  + "백신 실시간 검사가 켜져 있거나 외장·네트워크 드라이브에 저장하면 조금 더 걸립니다.";

function showProgressPhase(phase) {
  const copy = {
    "patch-download": ["PATCH DATA", "검증된 패치 데이터를 준비하고 있습니다", "같은 저장소의 패치 데이터만 읽습니다."],
    "patch-parse": ["PATCH VERIFY", "패치 데이터의 무결성을 확인하고 있습니다", "명세에 고정된 크기와 SHA-256을 비교합니다."],
    "source-verify": ["SOURCE VERIFY", "정품 원본인지 전체 내용을 확인하고 있습니다", "원본 전체의 SHA-256을 공개 명세에 고정된 정품 값과 비교합니다. 파일은 이 기기 안에서만 읽습니다."],
    "source-apply": ["VERIFY & BUILD", "원본을 검증하며 새 BIN을 만들고 있습니다", "전체 SHA-256과 변경 구간을 한 번의 읽기로 확인하며 별도 결과를 구성합니다."],
    "output-verify": ["OUTPUT VERIFY", "출력 검증을 마무리하고 있습니다", SAVING_DETAIL],
  }[phase] ?? ["WORKING", "안전하게 처리하고 있습니다", "이 탭을 닫지 마세요."];

  const phaseChanged = elements.progressPanel.dataset.phase !== phase;
  elements.progressPanel.dataset.phase = phase;
  if (phase === "source-verify" && state.operation === "PREPARE_SOURCE") {
    elements.sourceState.textContent = "원본 확인 중";
  }
  elements.progressPanel.hidden = false;
  elements.progressKicker.textContent = copy[0];
  elements.progressTitle.textContent = copy[1];
  elements.progressDetail.textContent = copy[2];
  elements.progressBar.value = 0;
  elements.progressPercent.textContent = "0%";
  if (phaseChanged) {
    announce(`${copy[1]}. ${copy[2]}`);
  }
}

function updateProgress(phase, processed, total) {
  if (phase) {
    const phaseTag = elements.progressPanel.dataset.phase;
    if (phaseTag !== phase) {
      showProgressPhase(phase);
    }
  }
  if (!Number.isFinite(processed) || !Number.isFinite(total) || total <= 0) {
    elements.progressBar.removeAttribute("value");
    elements.progressPercent.textContent = "진행 중";
    return;
  }

  const percent = Math.max(0, Math.min(100, (processed / total) * 100));
  elements.progressBar.value = percent;
  elements.progressPercent.textContent = `${Math.floor(percent)}%`;
  // 막바지에서 진행률이 멈춘 듯 보이는 이유를 그 자리에서 알려 준다.
  // 여기서부터는 브라우저의 파일 쓰기라 패처가 진행률을 받아올 수 없다.
  if (percent >= 98 && elements.progressPanel.dataset.phase !== "source-verify" && elements.progressDetail.textContent !== SAVING_DETAIL) {
    elements.progressDetail.textContent = SAVING_DETAIL;
  }
}

function finishBusyState() {
  state.busy = false;
  state.operation = null;
  state.jobId = null;
  elements.progressPanel.setAttribute("aria-busy", "false");
  elements.cancelButton.hidden = true;
  elements.cancelButton.disabled = false;
  elements.cancelButton.textContent = "중단";
}

const NIGHTLY_PATCH_NOTES = Object.freeze({
  version: NIGHTLY.version,
  items: Object.freeze([]),
  summary: [
    "v0.4 Nightly · 수시 갱신 · 안정판 아님. 플레이 전 세이브 사본을 보관하세요.",
    "",
    "2026.12.28 · 영상 넘기기와 엔딩 다시 보기",
    "- 동영상, 이벤트 데모, 가라오케 재생 중 START를 한 번 누르세요. 옵션에서는 보고 있던 줄로 돌아가고, 시나리오에서는 다음 장면으로 이어집니다. 연속 영상은 한 편씩 넘길 수 있습니다.",
    "- F 마지막 화를 클리어하면 에필로그 뒤에 F 엔딩 제작진 영상이 재생됩니다. 끝까지 보거나 START로 넘기면 같은 계열의 완결편 시나리오로 이어집니다.",
    "- 옵션 → 데모선택에서 ‘완결편 에필로그 A’, ‘완결편 에필로그 B’, ‘완결편 엔딩 제작진’을 다시 볼 수 있습니다. F 연동판은 ‘F 엔딩 제작진’도 지원합니다.",
    "- 데모선택에 ‘F 엔딩 제작진’이 이미 있는 합본은 그 BIN/CUE를 열어 다시 저장하면 자동 재생이 적용됩니다. 영상이 없는 합본은 최신 v0.4로 옮긴 뒤 기타 → F 엔딩 제작진에서 F 원본만 추가할 수 있습니다.",
    "- ‘최후의 사자’ 카오루 장면 중간의 일본어 문장을 한글로 바꾸고 겹치는 자막을 정리했습니다.",
    "- ZIP을 준비한 뒤 ‘BIN/CUE 다운로드’를 누르면 두 파일을 한 번에 받습니다. 자동으로 다운로드하지 않습니다.",
    "",
    "2026.12.27 · 빠른 부팅과 시나리오 START 넘기기",
    "- 타이틀을 띄울 때 그래픽 위치표를 한 번만 읽고, 음악이 끝나길 기다리는 시간을 줄였습니다. 부팅 중에는 패치와 연동 상태가 화면 가운데에 표시됩니다.",
    "- 맵 진입 전, 페이즈 중, 클리어 후에 시나리오 대사가 입력을 기다릴 때 START를 누르면 현재 장면을 빠르게 진행합니다. 선택지가 나오면 자동 넘기기가 끝납니다. 방향키로 고르고 A로 결정하세요. 다음 대사도 넘기려면 START를 다시 누르세요.",
    "- 로딩 개선을 켜면 START로 넘기는 동안 배경 위치표를 재사용합니다. 출격, 전투, 이벤트 처리와 선택은 그대로 진행합니다. 입력 시점에 따라 난수 결과는 달라질 수 있습니다.",
    "- 동영상과 이벤트 데모에 한글 자막을 넣고 시나리오 제목 정렬과 저작권 문구 간격을 다듬었습니다. 패드로 리셋한 뒤에도 대사 넘기기와 자막이 동작하도록 고쳤습니다.",
    "- 이전 빌드에서 옮길 때는 게임 안에서 저장한 뒤 에뮬레이터를 완전히 종료하고 새 CUE로 시작하세요. 이전 빌드의 에뮬레이터 상태 저장을 불러오면 예전 코드가 남을 수 있습니다.",
    "",
    "1. F부터 또는 완결편부터 시작",
    "- 완결편 원본만으로 롬·세이브 에디터를 열고 단독 BIN/CUE를 저장할 수 있습니다. 단독판은 보라색 로고에서 완결편으로 시작합니다.",
    "- F부터 플레이하려면 롬 에디터 → 기타 → F 연동에서 F 본편 원본이 든 폴더를 선택한 뒤 저장하세요. F 본편 정품(Rev B 21M) Track 1 또는 F 전체 트랙 합본 BIN이 필요하고, 기존 F 연동 BIN은 F 본편 원본 대신 쓸 수 없습니다. 연동판은 빨간 로고에서 ‘F부터 하기’ / ‘F완부터 하기’를 선택할 수 있습니다. 파일은 기기 밖으로 나가지 않습니다.",
    "- 단독판: 첫 전투 맵에서 아군·적군 기체색이 켜집니다. Y+L로 맵 HP/EN 설정, Y+R로 기체색 설정을 엽니다. Y+START로 여는 「전투맵 편의 설정」은 연동판과 항목이 다르며, 소속 표식 「표시방법」 창은 단독판에 없습니다.",
    "",
    "2. 편집과 이전 버전 이관",
    "- ‘편집 없이 저장’ 또는 롬 에디터의 ‘BIN/CUE 저장’으로 ZIP을 만듭니다. 준비가 끝나면 ‘BIN/CUE 다운로드’를 눌러 받으세요.",
    "- 롬 에디터에서 v0.3과 같은 항목을 편집합니다. 단독판과 F 연동판 모두 기체·파일럿·무기·개조 비용·지형·격추 보상·맵·배치·이벤트에 무기 이름·독립 복제·무장 추가·기체 추가, 글꼴에 없는 한글, ALICE 서브파일럿까지 지원합니다. F 연동판에서 바꾼 수치는 F 편과 완결편 양쪽에 적용됩니다.",
    "- 롬 에디터 → 기타에서 인물사전 숨은 주인공, 타이틀 로고, 도감·영상 해금, 크리티컬 보정, 디버그 메뉴를 켜고 끕니다. 넣을 수 있는 기체·무기·이름의 수도 같은 곳에 나옵니다.",
    "- 저장한 BIN은 다른 컴퓨터나 브라우저에서도 그대로 다시 열어 이어서 편집할 수 있습니다.",
    "- v0.3 편집본은 BIN 폴더를 열어 한 번에 옮기거나, 내보낸 JSON을 불러와 옮길 수 있습니다. 옮기지 못하는 항목이 있으면 목록으로 알려 줍니다. v0.4 폰트는 Mona12(c) 고정입니다.",
    "- 이전 v0.4에서 편집한 BIN은 그 파일 하나만 고르면 열립니다. ‘편집 유지하고 최신 v0.4로 옮기기’를 누르면 정품 원본 없이 바꾼 수치를 최신 v0.4로 옮기고, 제4차 기체도 그대로 둡니다. 2026-11-28·29의 F 연동 빌드만 정품 원본을 다시 고릅니다.",
    "- 단독판에서 편집한 뒤 F를 연동해 저장하면 편집 내용이 함께 옮겨집니다. 연동판에 자리가 없는 편집은 목록으로 보여 주고, 빼고 저장할지 묻습니다.",
    "- 단독판에 S건담이나 Ex-S건담을 처음 넣으면 ALICE 서브파일럿도 함께 등록됩니다. 두 기체가 이미 든 BIN을 열 때는 ALICE를 따로 넣지 않으며, 파일럿 탭의 ‘ALICE 등록’을 한 번 누르면 탑니다. 같은 탭에서 SP와 정신기를 바꾸거나 등록을 취소할 수 있습니다.",
    "- 롬 에디터 → 기타 → 제4차 ROM 연동에서 일본판 Rev 1 SFC·SMC·ZIP을 연결한 뒤 BIN/CUE를 저장하세요. F부터 시작하면 1화 클리어 뒤, F완결편부터 새로 시작하면 처음 열린 인터미션에서 기본 기체 5대를 사용할 수 있습니다. G크루저 2종은 변형으로 들어갑니다.",
    "- 세이브 에디터도 v0.3과 같습니다. 자금·총 턴 수·파일럿·기체 개조·파츠·이름을 편집하고 파일럿과 기체를 추가합니다. 4차 연동 클리어 세이브는 그대로 불러오지 말고, 지원되는 F 연동 BIN과 함께 완결편 전용 변환 사본을 사용하세요.",
    "",
    "3. 게임 검수 범위",
    "- F 연동판: 인게임 개선 기본 토글 9개 ON. Y+START → L·R로 개선 2쪽을 열고, ‘기체 색’에서 A로 적용 대상을 바꿉니다.",
    "- ‘기체 색’에서 L 또는 R을 길게 누르면 소속 표식의 「표시방법」 창이 열립니다. 방향키로 2×2 → 3×3 → 외곽선 1px → OFF 중 하나를 고르면 바로 적용됩니다. B로 닫아도 선택이 유지됩니다. 기본은 기체 오른쪽 아래 2×2이며, OFF는 표식만 끕니다.",
    "- F 연동판의 전투 설정 창을 두 줄로 정리하고 폭을 줄였습니다. 전투 예고에서 R을 길게 눌러 전투 배속(1~4배)과 음성을 설정합니다. 위아래로 줄을 고르고 A로 변경한 뒤 B로 닫습니다. 음성 ON은 배속과 관계없이 1배속으로 재생합니다. OFF는 음성 재생과 대기 없이 대사와 연출만 보여줍니다.",
    "- F 연동판에서 반격 무기 목록을 처음 열 때 배경이 깨지던 현상과 1화 대사 중 아군·적군 소속 표식의 색이 잘못 나오던 현상을 고쳤습니다.",
    "- F 연동판에서 전투 장면 ON으로 일부 적과 싸울 때 검은 화면에서 멈추던 현상을 고쳤습니다. 전투 장면 OFF로 싸운 뒤 소속 표식과 맵 HP/EN 바가 꺼지고 AT필드 연출이 나오지 않던 현상도 고쳤습니다.",
    "- F 연동판에서 칼바리템플의 지도 아이콘에 섞인 붉은색을 없애고 머리 전체에 금색 명암을 넣었습니다. 제4차를 함께 연동해도 적용됩니다.",
    "- F 연동판에서 맵병기 연출 빠르게를 켜도 음성은 원래 속도로 재생합니다.",
    "- F 연동판: 슈퍼계 3화 대설산오로시 수련에서 메카자우루스가 세 번째에 격추되도록 수정했습니다. 기체색을 ‘전체’로 설정하면 노란 제3세력에도 적용됩니다.",
    "- F 연동판: 77클리어 적 턴, 중단 저장 재개, 마징가 START 스킵, 한글화 엔딩 2편을 각각 검수했습니다. 단독판은 52화 전투 맵 진입과 특정 185화 저장에서 다음 전장으로 넘어갈 때의 BGM 정지 수정을 확인했습니다.",
    "- 단독판·연동판: 적 페이즈 동안 맵 HP/EN 표시를 숨기고, 정신기 이펙트가 첫 프레임부터 기체 위에 나옵니다. F 연동판은 맵 피해 표시를 되살렸습니다.",
    "- 단독판·연동판: 전투 장면 OFF로 싸울 때 공격을 베어내기로 막으면 맵에 새 연출이 나옵니다. 사벨 계열이 아닌 무기는 날아오는 미사일이 두 동강 나고, 사벨 계열 무기는 빔사벨 두 자루가 맞부딪칩니다. 한 전투에서 사벨 계열 무기를 두 번 막으면 두 번 모두 사벨 연출이 나옵니다.",
    "- 단독판: 명중률이 0%인 공격에는 격추예상이 나오지 않습니다. 적 턴에 격추예상이 떠 있을 때 반격 무기 목록을 열면 창 배경이 안 보이던 현상, 연출 속도 설정의 음성 진행에서 A를 누르면 멈추던 문제, 전투 예상창에서 L을 짧게 눌러도 곡이 바뀌지 않고 길게 눌러도 곡 목록이 열리지 않던 문제, 전투나 맵 병기 뒤에 맵 설정 창이 열리지 않을 때가 있던 문제, 3D 장면을 본 뒤 일부 추가 기능이 꺼질 수 있던 문제도 고쳤습니다.",
    "- 단독판: 전투맵 편의 설정 창의 맵병기 연출(원본·A타입·B타입)을 없앴습니다. 맵 병기는 원래 연출로 나옵니다.",
    "- 단독판·연동판: Y+START, Y+L, Y+R 창에서 바꾼 설정이 게임 세이브에 저장되고, 불러오면 그대로 돌아옵니다. 이전 세이브는 한 번 다시 저장한 뒤부터 적용됩니다.",
    "- 그랑존의 맵 병기를 쓴 뒤 단독판은 설정 창 옆에 줄무늬가 보이고 연동판은 창이 열리지 않던 문제를 고쳤습니다.",
    "- 단독판·연동판: 맵의 미사일 베기 연출에 원작 소리를 넣었습니다. 12월 26일 새벽 빌드(save-settings)에서 베어내기 연출이 나오지 않던 문제도 고쳤으니, 그 BIN은 새 빌드로 옮겨 주세요.",
    "- F·제4차 연동판에서 기존 인터미션 일반 저장을 불러오면 기본 5대를 한 번만 받습니다. 제4차 기체나 변형이 하나라도 있으면 지급하지 않습니다. 기체 5대와 필요한 파일럿을 넣을 빈칸이 부족하면 지급을 보류합니다. 받은 뒤 게임에서 다시 일반 저장하세요.",
    "- 슈퍼계 1화 시작 전에 멈추던 F·제4차 구판은 BIN/CUE를 다시 저장하면 해당 오류가 수정됩니다.",
    "- 알려진 점: 맵 시작 이벤트 중에는 원래 기체색으로 보이고, 조작이 가능해지면 고른 기체색이 적용됩니다.",
    "- 알려진 점: 베어내기 연출은 사벨 계열이 아닌 무기면 모두 미사일 그림으로 나옵니다.",
    "- 최종전 승리에서 엔딩까지의 연속 진행과 새턴 실기는 미검증입니다.",
  ].join("\n"),
});

function patchNotesForRelease(releaseId) {
  return releaseId === NIGHTLY.id ? NIGHTLY_PATCH_NOTES : getPatchNotesForRelease(releaseId);
}

function renderPatchNotesForRelease(releaseId) {
  const notes = patchNotesForRelease(releaseId);
  closePatchNotes();
  elements.patchNotesList.replaceChildren();
  state.renderedPatchNotesReleaseId = null;

  if (!notes || !notes.items.every(hasSafePatchNoteImages)) {
    clearPatchNotes();
    return;
  }

  const summaryOnly = releaseId===NIGHTLY.id || isSummaryOnlyPatchNotesRelease(releaseId);
  setPatchNotesPresentation(summaryOnly, releaseId);
  state.patchNotesReleaseId = releaseId;
  elements.patchNotesVersion.textContent = notes.version;
  elements.patchNotesCount.textContent = summaryOnly ? "요약 · 열기" : `${notes.items.length}건 · 열기`;
  elements.patchNotesHeading.textContent = `${notes.version} 패치노트`;
  const entry = byId("patchNotesTimelineLink");
  const day = /^srwf-(?:f|final)-(20261005|20260928|20260915)-/.exec(releaseId)?.[1];
  entry.hidden = !day;
  if (day) entry.href = `./docs/web-editor-notices.html?entry=patcher#day-${day.slice(0, 4)}-${day.slice(4, 6)}-${day.slice(6)}`;
  if (/^\d+\. /m.test(notes.summary)) {
    elements.patchNotesSummary.replaceChildren(...notes.summary.split("\n").map((line, index) => {
      const node = document.createElement(/^\d+\. /.test(line) ? "strong" : "span");
      node.textContent = `${index ? "\n" : ""}${line}`;
      return node;
    }));
  } else {
    elements.patchNotesSummary.textContent = notes.summary;
  }
  if (notes.bgmTables) {
    const intro = document.createElement("p");
    intro.textContent = "파일럿 계열별 BGM — 탑승 기체가 아닌 파일럿 계열을 기준으로 하며, 시작 곡은 파일럿에 따라 다릅니다. F와 완결편에서 실제 등장·사용 가능한 파일럿은 다릅니다.";
    elements.patchNotesSummary.append(intro);
    for (const group of notes.bgmTables) {
      const table = document.createElement("table");
      table.className = "patch-note-bgm-table";
      const caption = document.createElement("caption");
      caption.textContent = group.title;
      table.append(caption);
      for (const [index, cells] of [["파일럿 계열", "배정 BGM"], ...group.rows].entries()) {
        const row = document.createElement("tr");
        cells.forEach((value, column) => {
          const cell = document.createElement(index === 0 || column === 0 ? "th" : "td");
          if (index === 0 || column === 0) cell.setAttribute("scope", index === 0 ? "col" : "row");
          cell.textContent = value;
          row.append(cell);
        });
        table.append(row);
      }
      elements.patchNotesSummary.append(table);
    }
    const foot = document.createElement("p");
    foot.textContent = "- 보스 전용곡이 우선되는 전투에서는 보스곡 → 아군 계열의 곡 → 보스곡 순서로 전환할 수 있습니다.\n- 한 곡만 배정된 계열은 일반 전투에서 L을 눌러도 곡이 바뀌지 않습니다.\n- 선택한 곡은 세이브에 저장되지 않습니다.";
    elements.patchNotesSummary.append(foot);
  }
  elements.patchNotesToggle.disabled = false;
}

function hasSafePatchNoteImages(note) {
  return [note?.asIs?.src, note?.toBe?.src].every(isSafePatchNoteAssetPath);
}

function clearPatchNotes() {
  closePatchNotes();
  setPatchNotesPresentation(false, null);
  state.patchNotesReleaseId = null;
  state.renderedPatchNotesReleaseId = null;
  elements.patchNotesToggle.disabled = true;
  elements.patchNotesToggle.setAttribute("aria-expanded", "false");
  elements.patchNotesVersion.textContent = "—";
  elements.patchNotesCount.textContent = "준비 중";
  elements.patchNotesHeading.textContent = "버전별 패치노트";
  elements.patchNotesSummary.textContent = "선택한 공개 버전의 패치노트를 불러오는 중입니다.";
  elements.patchNotesList.replaceChildren();
}

function openPatchNotes() {
  const releaseId = state.patchNotesReleaseId;
  const notes = patchNotesForRelease(releaseId);
  if (!notes || elements.patchNotesToggle.disabled || !notes.items.every(hasSafePatchNoteImages)) {
    return;
  }

  const summaryOnly = releaseId===NIGHTLY.id || isSummaryOnlyPatchNotesRelease(releaseId);
  setPatchNotesPresentation(summaryOnly, releaseId);
  if (!summaryOnly && state.renderedPatchNotesReleaseId !== releaseId) {
    const fragment = document.createDocumentFragment();
    notes.items.forEach((note, index) => fragment.append(createPatchNoteCard(note, index)));
    elements.patchNotesList.replaceChildren(fragment);
    state.renderedPatchNotesReleaseId = releaseId;
  } else if (summaryOnly) {
    elements.patchNotesList.replaceChildren();
    state.renderedPatchNotesReleaseId = releaseId;
  }

  document.documentElement?.classList?.add("is-patch-notes-open");
  elements.patchNotesToggle.setAttribute("aria-expanded", "true");
  if (typeof elements.patchNotesDialog.showModal === "function") {
    elements.patchNotesDialog.showModal();
  } else {
    elements.patchNotesDialog.setAttribute("open", "");
  }
  syncPatchNotesCarousel(true);
  announce(summaryOnly
    ? `${notes.version} 패치노트 요약을 열었습니다.`
    : `${notes.version} 패치노트 ${notes.items.length}건을 열었습니다.`);
}

function setPatchNotesPresentation(summaryOnly, releaseId) {
  const scrollable = /^srwf-final-20261005-v0-3-[abc]$/.test(releaseId);
  elements.patchNotesNavigation.hidden = !scrollable;
  if (!scrollable) elements.patchNotesList.style?.removeProperty?.("height");
  patchNotesSlideIndex = 0;
  patchNotesCarouselWidth = 0;
  elements.patchNotesDialog.classList.toggle("is-scrollable-notes", scrollable);
  elements.patchNotesDialog.classList.toggle("is-summary-only", summaryOnly);
  elements.patchNotesKicker.hidden = summaryOnly || scrollable;
  elements.patchNotesList.hidden = summaryOnly;
  elements.patchNotesFooter.hidden = summaryOnly || scrollable;
}

function syncPatchNotesCarousel(align = false) {
  const list = elements.patchNotesList;
  if (!/^srwf-final-20261005-v0-3-[abc]$/.test(state.patchNotesReleaseId)
    || !elements.patchNotesDialog.open || !list.clientWidth) return;
  const cards = [...list.children];
  if (!cards.length) return;
  const offsets = cards.map((card) => card.offsetLeft - cards[0].offsetLeft);
  const resized = patchNotesCarouselWidth && Math.abs(list.clientWidth - patchNotesCarouselWidth) > 1;
  patchNotesSlideIndex = Math.min(patchNotesSlideIndex, cards.length - 1);
  if (align || resized) list.scrollLeft = offsets[patchNotesSlideIndex];
  else patchNotesSlideIndex = offsets.reduce((best, left, index) =>
    Math.abs(left - list.scrollLeft) < Math.abs(offsets[best] - list.scrollLeft) ? index : best, 0);
  patchNotesCarouselWidth = list.clientWidth;
  const padding = getComputedStyle(list);
  const height = cards[patchNotesSlideIndex].getBoundingClientRect().height
    + parseFloat(padding.paddingTop) + parseFloat(padding.paddingBottom)
    + list.offsetHeight - list.clientHeight;
  if (Math.abs(parseFloat(list.style.height || "0") - height) > 1) list.style.height = `${height}px`;
  elements.patchNotesPrevious.disabled = patchNotesSlideIndex === 0;
  elements.patchNotesNext.disabled = patchNotesSlideIndex === cards.length - 1;
  if (patchImageSession) elements.patchNotesBody.scrollTop = patchImageSession.bodyTop;
}

function movePatchNotesSlide(direction) {
  syncPatchNotesCarousel();
  const cards = [...elements.patchNotesList.children];
  const index = Math.max(0, Math.min(cards.length - 1, patchNotesSlideIndex + direction));
  elements.patchNotesList.scrollTo({ left: cards[index].offsetLeft - cards[0].offsetLeft, behavior: "smooth" });
}

function createPatchNoteCard(note, index) {
  const card = document.createElement("article");
  card.className = "patch-note-card";
  card.setAttribute("role", "listitem");
  card.setAttribute("aria-label", `${index + 1}. ${note.title}`);

  const headingRow = document.createElement("div");
  headingRow.className = "patch-note-card-heading";
  const heading = document.createElement("h3");
  heading.textContent = note.title;
  const evidence = document.createElement("span");
  evidence.className = `patch-note-evidence is-${note.evidenceType}`;
  evidence.textContent = note.evidenceType === "included"
    ? "공개 릴리스 반영"
    : note.evidenceType === "included-reference"
      ? "공개 릴리스 반영 · 기능 화면 참고"
      : "RAM 변조 참고 시안 · 릴리스 통과 증거 아님";
  headingRow.append(heading);
  if (!/^srwf-final-20261005-v0-3-[abc]$/.test(state.patchNotesReleaseId)) headingRow.append(evidence);

  const comparison = document.createElement("div");
  comparison.className = "patch-note-comparison";
  comparison.style?.setProperty?.("--patch-note-as-is-fr", `${note.asIs.width / note.asIs.height}fr`);
  comparison.style?.setProperty?.("--patch-note-to-be-fr", `${note.toBe.width / note.toBe.height}fr`);
  if (
    note.asIs.width / note.asIs.height >= 4
    && note.toBe.width / note.toBe.height >= 4
  ) {
    comparison.classList.add("is-wide-strip");
    card.classList.add("is-wide-strip-card");
  }
  comparison.append(
    createPatchNoteFigure(note.asIsLabel ?? "AS-IS", note.asIs),
    createPatchNoteFigure(note.toBeLabel ?? "TO-BE", note.toBe),
  );

  const description = document.createElement("p");
  description.className = "patch-note-description";
  description.textContent = note.description;
  card.append(headingRow, comparison);
  // FIN v0.3 explains scope and source distinctions in the note body above.
  if (!/^srwf-final-20261005-v0-3-[abc]$/.test(state.patchNotesReleaseId)) card.append(description);
  return card;
}

function createPatchNoteFigure(label, asset) {
  const figure = document.createElement("figure");
  figure.className = "patch-note-figure";
  figure.style?.setProperty?.("--patch-note-image-ratio", String(asset.width / asset.height));
  const caption = document.createElement("figcaption");
  caption.textContent = label;
  const image = document.createElement("img");
  const imageUrl = new URL(asset.src, SITE_ROOT_URL);
  imageUrl.searchParams.set("v", STATIC_ASSET_REVISION);
  image.src = imageUrl.href;
  image.alt = asset.alt;
  image.width = asset.width;
  image.height = asset.height;
  image.loading = "lazy";
  image.decoding = "async";
  const button = document.createElement("button");
  button.type = "button";
  button.className = "patch-note-image-button";
  button.setAttribute("aria-label", `${asset.alt} · 확대 보기`);
  button.setAttribute("aria-haspopup", "dialog");
  button.setAttribute("aria-controls", "patchImageDialog");
  button.addEventListener("click", () => openPatchImage(asset, label, button));
  button.append(image);
  figure.append(caption, button);
  return figure;
}

function closePatchNotes({ restoreFocus = false } = {}) {
  closePatchImage();
  document.documentElement?.classList?.remove("is-patch-notes-open");
  if (elements.patchNotesDialog.open && typeof elements.patchNotesDialog.close === "function") {
    elements.patchNotesDialog.close();
  } else {
    elements.patchNotesDialog.removeAttribute("open");
  }
  elements.patchNotesToggle.setAttribute("aria-expanded", "false");
  if (restoreFocus && !elements.patchNotesToggle.disabled) {
    elements.patchNotesToggle.focus();
  }
}

function handlePatchNotesDialogClosed() {
  closePatchImage();
  document.documentElement?.classList?.remove("is-patch-notes-open");
  elements.patchNotesToggle.setAttribute("aria-expanded", "false");
}


function openPatchImage(asset, label, opener) {
  if (!elements.patchNotesDialog.open || !isSafePatchNoteAssetPath(asset.src)) return;
  if (elements.patchImageDialog.open) closePatchImage();
  patchImageSession = {
    opener,
    rootLocked: document.documentElement.classList.contains("is-patch-image-open"),
    notesInert: elements.patchNotesDialog.inert,
    left: elements.patchNotesList.scrollLeft,
    top: elements.patchNotesList.scrollTop,
    summaryTop: elements.patchNotesSummary.scrollTop,
    bodyTop: elements.patchNotesBody.scrollTop,
    slideIndex: patchNotesSlideIndex,
    carouselWidth: elements.patchNotesList.clientWidth,
    nativeWidth: asset.width,
    zoomed: false,
  };
  const url = new URL(asset.src, SITE_ROOT_URL);
  url.searchParams.set("v", STATIC_ASSET_REVISION);
  elements.patchImageContent.src = url.href;
  elements.patchImageContent.alt = asset.alt;
  elements.patchImageContent.style.setProperty("--patch-image-width", `${asset.width}px`);
  elements.patchImageZoom.textContent = "＋";
  elements.patchImageZoom.setAttribute("aria-pressed", "false");
  elements.patchImageZoom.setAttribute("aria-label", "이미지 확대");
  elements.patchImageStage.scrollLeft = 0;
  elements.patchImageStage.scrollTop = 0;
  elements.patchImageHeading.textContent = label;
  document.documentElement.classList.add("is-patch-image-open");
  elements.patchNotesDialog.classList.add("is-image-viewing");
  elements.patchNotesDialog.inert = true;
  elements.patchImageDialog.showModal();
  updatePatchImageWidth();
  elements.patchImageClose.focus({ preventScroll: true });
}

function updatePatchImageWidth() {
  const session = patchImageSession;
  if (!session) return;
  const width = Math.max(session.nativeWidth, elements.patchImageStage.clientWidth) * (session.zoomed ? 2 : 1);
  elements.patchImageContent.style.setProperty("--patch-image-width", `${width}px`);
}

function togglePatchImageZoom() {
  const session = patchImageSession;
  if (!session) return;
  const stage = elements.patchImageStage;
  const centerX = (stage.scrollLeft + stage.clientWidth / 2) / stage.scrollWidth;
  const centerY = (stage.scrollTop + stage.clientHeight / 2) / stage.scrollHeight;
  session.zoomed = !session.zoomed;
  updatePatchImageWidth();
  elements.patchImageZoom.textContent = session.zoomed ? "−" : "＋";
  elements.patchImageZoom.setAttribute("aria-pressed", String(session.zoomed));
  elements.patchImageZoom.setAttribute("aria-label", session.zoomed ? "이미지 축소" : "이미지 확대");
  stage.scrollLeft = centerX * stage.scrollWidth - stage.clientWidth / 2;
  stage.scrollTop = centerY * stage.scrollHeight - stage.clientHeight / 2;
}

function closePatchImage() {
  if (elements.patchImageDialog.open) elements.patchImageDialog.close();
  finishPatchImageClose();
}

function finishPatchImageClose() {
  if (elements.patchImageDialog.open) return;
  const session = patchImageSession;
  if (!session) return;
  patchImageSession = null;
  document.documentElement.classList.toggle("is-patch-image-open", session.rootLocked);
  elements.patchNotesDialog.classList.remove("is-image-viewing");
  elements.patchNotesDialog.inert = session.notesInert;
  patchNotesSlideIndex = session.slideIndex;
  syncPatchNotesCarousel(true);
  if (elements.patchNotesList.clientWidth === session.carouselWidth) elements.patchNotesList.scrollLeft = session.left;
  elements.patchNotesList.scrollTop = session.top;
  elements.patchNotesSummary.scrollTop = session.summaryTop;
  elements.patchNotesBody.scrollTop = session.bodyTop;
  elements.patchImageContent.removeAttribute("src");
  if (elements.patchNotesDialog.open && session.opener?.isConnected) session.opener.focus({ preventScroll: true });
}

async function discardUncommittedOutput() {
  if (state.patchCompleted) {
    return;
  }
  // A fixed-name file entry may already exist after createWritable() aborts.
  // Keep only the handle created by this page so a retry can reuse that exact
  // entry without opening or overwriting an unrelated pre-existing file.
  if (state.outputMode === "directory" && state.outputHandle) {
    state.downloadPlan = null;
    return;
  }
  state.outputHandle = null;
  state.cueHandle = null;
  state.outputMode = null;
  state.downloadPlan = null;
}

// 게임·버전·폰트가 바뀌었다(또는 페이지가 막혔다). 정품 원본에서 연 편집 세션과 에디터의 폴더 줄은 이 선택에 묶여 있어 지운다.
// 패치본으로 연 세션은 선택과 무관하므로 그대로 둔다. editor: "all"이면 에디터도 전부 처음으로 돌린다.
function resetFileWorkflow({ editor = "stock" } = {}) {
  if (editor === "all") {
    clearEditorState();
  } else {
    resetEditorSource();
  }
  if (state.busy && state.worker && state.jobId) {
    state.worker.postMessage({ type: "CANCEL", jobId: state.jobId });
  }
  state.worker?.postMessage({ type: "RESET" });
  finishBusyState();
  state.sourceHandle = null;
  state.sourceHandles = [];
  state.sourceFile = null;
  state.sourceFormat = null;
  state.sourcePrepared = false;
  state.preparationToken = null;
  state.outputHandle = null;
  state.cueHandle = null;
  state.outputDirectoryHandle = null;
  state.outputMode = null;
  state.downloadFallbackReady = false;
  state.downloadPlan = null;
  clearDownloadArtifacts();
  state.patchCompleted = false;
  clearFolderCompletion();
  state.cueSaveSequence += 1;
  state.cueSaving = false;
  clearPatchNotes();
  elements.sourceSelection.hidden = true;
  elements.sourceSelection.classList.remove("is-verifying");
  const sourceType = elements.sourceSelection.querySelector?.(".file-type");
  if (sourceType) {
    sourceType.textContent = "RAW";
  }
  resetSourceButtonLabel();
  hideProgress();
  elements.errorPanel.hidden = true;
  elements.sourceError.hidden = true;
  elements.successPanel.hidden = true;
  elements.downloadActions.hidden = true;
  elements.cueAction.hidden = true;
  elements.cueButton.hidden = true;
  elements.cueButton.disabled = false;
  elements.cueButton.textContent = "CUE 파일 다시 저장";
  elements.sourceState.textContent = "선택 대기";
  elements.sourceState.className = "zone-state";
  elements.applyState.textContent = "원본 대기";
  elements.applyState.className = "zone-state";
  for (const zone of workflowZones.values()) {
    zone.classList.remove(...WORKFLOW_ZONE_STATES);
    zone.classList.add("is-pending");
    zone.dataset.state = "pending";
    zone.setAttribute("aria-busy", "false");
    zone.removeAttribute("aria-disabled");
  }
}

// 게임·버전·폰트를 바꾸거나 원본을 다시 고르면 주 버튼은 다시 "패치 실행"이 된다.
function clearFolderCompletion() {
  state.directoryOutputSaved = false;
  state.directoryCueSaved = false;
  state.outputNameConflict = false;
  state.existingFolderOutput = null;
  state.redownloadAfterPrepare = false;
  state.folderDownloadFailed = false;
  state.cueSaveFailed = false;
  state.desktopDownloadFallback = false;
  elements.redownloadAction.hidden = true;
}

// 패치본으로 연 세션은 게임·버전·폰트 선택과 무관하다: 세션은 두고 폴더 카드의 진행 중인 작업과 지난 오류만 거둔다.
function resetEditorSource() {
  clearWorkflowDirectOutput();
  if (state.editorActive) endEditorJob();
  if (state.editorSource.status !== "ready") state.editorSource = idleEditorSource();
}

function resetPreparedSource() {
  if (state.busy && state.worker && state.jobId) {
    state.worker.postMessage({ type: "CANCEL", jobId: state.jobId });
  }
  state.worker?.postMessage({ type: "RESET" });
  finishBusyState();
  state.sourcePrepared = false;
  state.preparationToken = null;
  state.outputHandle = null;
  state.cueHandle = null;
  state.outputDirectoryHandle = null;
  state.outputMode = null;
  state.downloadFallbackReady = false;
  state.downloadPlan = null;
  clearDownloadArtifacts();
  state.patchCompleted = false;
  clearFolderCompletion();
  state.cueSaveSequence += 1;
  state.cueSaving = false;
  elements.errorPanel.hidden = true;
  elements.sourceError.hidden = true;
  elements.successPanel.hidden = true;
  elements.downloadActions.hidden = true;
  elements.cueAction.hidden = true;
  elements.cueButton.hidden = true;
  elements.sourceState.textContent = "선택 대기";
  elements.sourceState.className = "zone-state";
  elements.applyState.textContent = "원본 대기";
  elements.applyState.className = "zone-state";
  elements.applyHint.textContent = SOURCE_WAIT_APPLY_HINT;
  setWorkflowPhase("source");
}

function showSelectedSourceName(selection) {
  const isCueBin = selection.format === "cue-bin";
  const label = isCueBin ? "원본 4개 자동 확인" : `원본 자동 확인 · ${selection.displayName}`;
  const detail = isCueBin
    ? `${selection.displayName}와 CUE가 참조하는 BIN 세 개`
    : selection.displayName;
  elements.sourceButtonText.textContent = label;
  elements.sourceButton.title = `확인됨: ${detail}. 다른 정품 원본 폴더를 선택하려면 누르세요.`;
}

function resetSourceButtonLabel() {
  elements.sourceButtonText.textContent = SOURCE_BUTTON_LABEL;
  elements.sourceButton.removeAttribute("title");
}

function sourceSelectionMeta(source, suffix) {
  const blob = source.blob ?? source.sourceFile;
  const format = source.format ?? source.sourceFormat;
  const fileCount = source.fileCount ?? source.sourceHandles?.length ?? 1;
  const inputDescription = format === "cue-bin"
    ? `${fileCount}개 파일 · CUE 순서로 가상 결합`
    : "단일 raw 파일 · 읽기 전용";
  return `${formatBytes(blob.size)} · ${inputDescription} · ${suffix}`;
}

function updateControls() {
  loadEditorBuildPatchAhead();
  fCampaignSourcePanel.refresh();
  refreshOptionalF();
  syncAliceSaveNote();
  srw4SourcePanel.refresh();
  miscExamples.update(state.editorGameId);
  const releaseReady = state.availability === "ready" && Boolean(state.release);
  const interactionBusy = state.busy || state.cueSaving;
  // 어느 모드의 작업이든 하나라도 돌고 있으면 게임·버전·폰트와 모든 폴더 줄을 잠근다(작업은 하나씩 한다).
  const controlsLocked = anyJobBusy();
  byId("weaponAnimationButton").disabled = !state.editorSessionToken || controlsLocked || !selectedEditorRow('weapon');
  animationPreview.setBusy?.(controlsLocked);
  renderUnitConstructionChoice();
  renderWeaponCloneControls();
  const fileControls = deriveFileControlState({
    releaseReady,
    fileSystemSupported: state.fileSystemSupported,
    sourcePrepared: state.sourcePrepared,
    hasSourceHandle: Boolean(state.sourceHandle),
    hasOutputDirectoryHandle: Boolean(state.outputDirectoryHandle),
    hasPreparationToken: Boolean(state.preparationToken),
    busy: controlsLocked || Boolean(state.applyStarting),
  });
  elements.gameSelect.disabled = Boolean(state.editorSessionToken) || controlsLocked || state.games.size <= 1 || state.availability === "loading";
  elements.releaseSelect.disabled = controlsLocked
    || groupFontReleases(state.visibleReleaseRows).length === 0
    || state.availability === "loading"
    || state.availability === "preparing";
  elements.fontSelect.disabled = controlsLocked || !releaseReady
    || !selectedFontGroup()?.revisioned
    || selectedFontGroup().rows.length <= 1;
  for (const button of elements.fontPreview.querySelectorAll("button")) {
    button.disabled = button.dataset.available !== "true" || elements.fontSelect.disabled;
  }
  elements.patchNotesToggle.disabled = controlsLocked || !state.patchNotesReleaseId;
  elements.sourceButton.disabled = fileControls.sourceDisabled;
  // 폴더 저장을 마치면 주 버튼은 "패치 완료"로 잠근다. 다시 누르면 같은 이름 충돌만
  // 나므로 실행할 수 없게 하되, 회색 비활성 대신 완료 색(is-complete)으로 보인다.
  const folderSaved = state.directoryOutputSaved;
  elements.patchButton.disabled = fileControls.patchDisabled || folderSaved;
  elements.patchButton.classList.toggle("is-complete", folderSaved);
  elements.patchButtonIcon.textContent = folderSaved ? "✓" : "→";
  elements.patchButtonText.textContent = folderSaved
    ? "패치 완료"
    : state.downloadFallbackReady
      ? (state.patchCompleted ? "다운로드 다시 만들기" : "다운로드 만들기")
      : "패치 실행";
  updateFolderSafeDownloadOffer(interactionBusy);
  // After the Fourth source is accepted a capacity check can still be
  // running. Match the click guards until that worker has finished.
  elements.setupToggle.disabled = controlsLocked;
  byId('alicePilotToggle').disabled = controlsLocked;
  byId('aliceOfferButton').disabled = controlsLocked;
  elements.editorExportButton.disabled = !state.editorSessionToken || controlsLocked;
  // 받을 수 있는 결과가 있는 동안에는 그 결과가 현재 편집 내용이다. 값을 고치면 결과를 치우고 버튼이 돌아온다.
  elements.editorExportButton.hidden = false;
  elements.editorExportButton.textContent = state.editorDownloadUrls.length > 0 ? "BIN/CUE 결과" : "BIN/CUE 저장";
  elements.editorCancelButton.disabled = state.workflowZipController
    ? state.workflowZipController.signal.aborted : !state.editorBusy || state.editorExportCancelling || Boolean(optionalFJob?.cancelRequested);
  byId('debugEntry').disabled=!state.editorSessionToken||controlsLocked||!state.editorDebugRows.length;
  byId('debugEntryReset').disabled=!state.editorSessionToken||controlsLocked||!state.editorDebugRows.length;
  syncOutputSwitchControls(controlsLocked);
  syncCriticalFixControls();
  syncExSBeamPoseControls();
  editorChanges.refresh();
  syncModeUi();
  for (const kind of EDITOR_TYPES) editorSearchTools.sync(kind);
  costEditor.sync();
  unitWeaponEditor.sync();
  weaponDialogueSource.sync();
  rewardEditor.sync();
  terrainEditor.sync();
  scenarioEditor.sync();

  if (releaseReady && !state.fileSystemSupported) {
    elements.applyHint.textContent = "Android Chrome 132 이상 또는 데스크톱 Chrome·Edge에서 안전한 파일 저장을 지원합니다.";
  }
}

// 주 버튼 바로 아래의 짧은 안내와 보조 버튼. 폴더에는 손대지 않고 같은 BIN/CUE를
// 브라우저 다운로드로 받는 길이며, 작업 중이거나 다운로드 링크가 이미 있으면 숨긴다.
function updateFolderSafeDownloadOffer(interactionBusy) {
  const offered = (state.directoryOutputSaved || state.outputNameConflict)
    && !interactionBusy
    && !state.redownloadAfterPrepare
    && !state.downloadArtifacts;
  elements.redownloadAction.hidden = !offered;
  elements.redownloadButton.disabled = !offered || !canStartFolderSafeDownload();
  elements.redownloadButtonText.textContent = state.directoryOutputSaved
    ? "다운로드로 다시 받기"
    : "다운로드로 받기";
  elements.redownloadHelp.textContent = folderSafeDownloadHelp();
}

// 다운로드 버튼 옆 안내. 폴더에 실제로 있는 결과만 부르고, 실패 안내(다시 받기 실패,
// CUE 자동 저장 실패)가 폴더 상태를 이미 말하고 있으면 버튼이 할 일만 말한다.
function folderSafeDownloadHelp() {
  const object = folderDownloadObject();
  if (state.folderDownloadFailed || state.cueSaveFailed) {
    return canApplyPatch()
      ? `버튼을 누르면 ${object} 브라우저 다운로드로 ${state.directoryOutputSaved && state.directoryCueSaved ? "다시 " : ""}받습니다.`
      : `버튼을 누르면 원본을 다시 읽어 ${object} 받습니다.`;
  }
  if (!state.directoryOutputSaved) {
    return `원본 폴더는 그대로 두고 ${object} 브라우저 다운로드로 받습니다.`;
  }
  return state.directoryCueSaved
    ? "원본 폴더에 BIN/CUE를 저장했습니다. 버튼을 누르면 같은 BIN/CUE를 브라우저 다운로드로 다시 받습니다."
    : "원본 폴더에 BIN만 저장했습니다. 버튼을 누르면 같은 BIN과 CUE를 브라우저 다운로드로 받습니다.";
}

function deriveFileControlState({
  releaseReady,
  fileSystemSupported,
  sourcePrepared,
  hasSourceHandle,
  hasOutputDirectoryHandle = hasSourceHandle,
  hasPreparationToken,
  busy,
}) {
  return Object.freeze({
    sourceDisabled: !releaseReady || busy,
    patchDisabled: !releaseReady
      || !fileSystemSupported
      || !sourcePrepared
      || !hasSourceHandle
      || !hasOutputDirectoryHandle
      || !hasPreparationToken
      || busy,
  });
}

function canChooseSource() {
  return state.availability === "ready"
    && state.release
    && !state.busy && !state.cueSaving && !state.applyStarting
    && !editorSideBusy();
}

function canApplyPatch() {
  return canChooseSource()
    && state.fileSystemSupported
    && state.sourcePrepared
    && state.sourceHandle
    && state.outputDirectoryHandle
    && state.preparationToken;
}

function showUnsupportedBrowser() {
  const imageSize = outputImageSize();
  const message = `이 브라우저에는 원본 폴더에 약 ${imageSize}의 새 BIN/CUE를 안전하게 만들 파일 API가 없습니다. Android Chrome 132 이상 또는 데스크톱 Chrome·Edge에서 이 페이지를 열어 주세요.`;
  elements.sourceHelp.textContent = message;
  elements.sourceState.textContent = "환경 확인";
  elements.sourceState.className = "zone-state is-error";
  elements.applyHint.textContent = message;
  elements.applyState.textContent = "사용 불가";
  elements.applyState.className = "zone-state";
  showError("이 기기에서는 패치 파일을 안전하게 저장할 수 없습니다", message);
  setWorkflowPhase("source");
  setZoneState("source", "error");
  updateControls();
  announce(message);
}

function setWorkflowPhase(current) {
  const states = {
    release: { release: "active", source: "pending", patch: "pending" },
    source: { release: "complete", source: "active", patch: "pending" },
    patch: { release: "complete", source: "prepared", patch: "active" },
    complete: { release: "complete", source: "complete", patch: "complete" },
  }[current];
  if (!states) {
    throw new Error(`Unknown workflow phase: ${current}`);
  }
  for (const [name, zoneState] of Object.entries(states)) {
    setZoneState(name, zoneState);
  }
}

function setZoneState(name, zoneState, { busy = false } = {}) {
  const zone = workflowZones.get(name);
  if (!zone || !WORKFLOW_ZONE_STATES.includes(`is-${zoneState}`)) {
    throw new Error(`Unknown workflow zone state: ${name}/${zoneState}`);
  }
  zone.classList.remove(...WORKFLOW_ZONE_STATES);
  zone.classList.add(`is-${zoneState}`);
  zone.dataset.state = zoneState;
  zone.hidden = false;
  zone.setAttribute("aria-busy", String(busy));
  zone.removeAttribute("aria-disabled");
}

function clearMessages() {
  elements.errorPanel.hidden = true;
  elements.successPanel.hidden = true;
  elements.sourceError.hidden = true;
}

function showError(title, message) {
  elements.errorTitle.textContent = title;
  elements.errorMessage.textContent = message;
  elements.errorPanel.hidden = false;
  elements.successPanel.hidden = true;
  elements.sourceError.hidden = true;
}

// 폴더를 고르는 단계의 확인(구성·크기·정품 원본 여부)이 거부한 이유는 폴더를 고른 그 카드 안에 보인다. 패치 카드는 패치 실행의 결과만 말한다.
function showSourceError(title, message) {
  elements.sourceErrorTitle.textContent = title;
  elements.sourceErrorMessage.textContent = message;
  elements.sourceError.hidden = false;
  elements.errorPanel.hidden = true;
  elements.successPanel.hidden = true;
}

function friendlyOutputCreationError(error, gameId) {
  const code = error?.code;
  const name = error?.name;
  const imageSize = outputImageSize(gameId);
  if (
    code === "OUTPUT_PERMISSION_DENIED"
    || name === "NotAllowedError"
    || name === "SecurityError"
  ) {
    return Object.freeze({
      title: "폴더 편집 권한이 필요합니다",
      message: "패치 실행 버튼을 다시 누른 뒤 삼성 브라우저가 표시하는 파일 편집 권한을 허용해 주세요. 폴더를 다시 고를 필요는 없습니다.",
    });
  }
  if (name === "QuotaExceededError") {
    return Object.freeze({
      title: "새 패치 BIN을 만들 공간이 부족합니다",
      message: `선택한 저장공간에 최소 ${imageSize}보다 넉넉한 여유 공간을 확보한 뒤 다시 실행해 주세요.`,
    });
  }
  if (
    name === "InvalidStateError"
    || name === "NotReadableError"
    || name === "NoModificationAllowedError"
    || name === "UnknownError"
  ) {
    return Object.freeze({
      title: "브라우저가 새 파일 생성을 완료하지 못했습니다",
      message: "원본이나 폴더 선택 문제는 아닙니다. 삼성 브라우저 또는 안드로이드 파일 공급자가 이 폴더의 새 파일 생성을 거부했습니다.",
    });
  }
  if (code === "OUTPUT_DIRECTORY_MISSING") {
    return Object.freeze({
      title: "선택한 원본 폴더 연결이 끊겼습니다",
      message: "페이지를 다시 연 경우에만 원본 폴더를 한 번 다시 선택해 주세요.",
    });
  }
  if (code === "OUTPUT_DIRECTORY_READ_FAILED") {
    return Object.freeze({
      title: "출력 파일 이름을 안전하게 확인하지 못했습니다",
      message: "원본 폴더의 파일 목록을 다시 읽을 수 없어 기존 파일 보호를 위해 생성을 중단했습니다.",
    });
  }
  if (code === "OUTPUT_SOURCE_CONFLICT") return { title: "원본 파일은 교체하지 않습니다", message: "결과 이름이 지금 읽는 원본과 같습니다. 다른 폴더에서 작업하거나 다운로드로 받으세요." };
  if (code === "OUTPUT_NAME_EXISTS") {
    return Object.freeze({
      title: "같은 이름의 패치 파일이 이미 있습니다",
      message: outputNameConflictMessage(describeExistingOutputs(error?.existingOutputs)),
    });
  }
  return Object.freeze({
    title: "새 패치 BIN을 만들 수 없습니다",
    message: "브라우저가 선택한 폴더에 새 파일을 만들지 못했습니다. 원본 선택은 유지되므로 패치 실행을 다시 시도해 주세요.",
  });
}

// 기존 파일은 앞서 검증을 마친 결과일 수 있으므로 지우라고 하지 않는다. 폴더에 실제로 있는
// 파일만 부르며, BIN과 내용 있는 CUE를 함께 확인했을 때만 그대로 써도 된다고 말한다. BIN만
// 있거나, CUE가 비어 있거나(CUE 쓰기 실패), 크기를 읽지 못했으면 두 파일을 함께 다운로드로
// 받게 한다.
function outputNameConflictMessage(existing) {
  if (existingOutputIsCompletePair(existing)) {
    return "원본 폴더의 기존 BIN/CUE는 덮어쓰지 않습니다. 앞서 패치를 마친 결과라면 그대로 쓰면 됩니다.";
  }
  const label = (kind, name) => {
    if (kind === "present" || kind === "unknown") return `기존 ${name}`;
    return kind === "empty" ? `빈 ${name}` : null;
  };
  const bin = label(existing?.bin, "BIN");
  const cue = label(existing?.cue, "CUE");
  const names = bin === "기존 BIN" && cue === "기존 CUE"
    ? "기존 BIN/CUE"
    : [bin, cue].filter(Boolean).join("과 ");
  const subject = names ? `${names}${topicParticle(names)}` : "같은 이름 파일은";
  return `원본 폴더의 ${subject} 덮어쓰지 않습니다. ‘다운로드로 받기’로 BIN과 CUE를 함께 받으세요.`;
}

function friendlyDiscSourceError(code, gameId) {
  const { gameLabel, stockLabel, imageSize } = sourceSupportCopy(gameId);
  const errors = {
    SOURCE_DIRECTORY_INVALID: [
      "선택한 폴더를 열 수 없습니다",
      "원본 파일이 바로 들어 있는 일반 폴더를 선택해 주세요.",
    ],
    SOURCE_DIRECTORY_READ_FAILED: [
      "원본 폴더를 읽을 수 없습니다",
      "삼성 브라우저의 폴더 접근 권한을 허용한 뒤 원본 폴더를 다시 선택해 주세요.",
    ],
    SOURCE_DIRECTORY_TOO_MANY_ENTRIES: [
      "선택한 폴더에 파일이 너무 많습니다",
      "원본 IMG/BIN 또는 CUE와 Track 1·2·3 BIN만 둔 별도 폴더를 선택해 주세요.",
    ],
    SOURCE_SET_AMBIGUOUS: [
      "패치할 원본이 두 개 이상 발견됐습니다",
      `${imageSize} 크기의 원본 IMG/BIN은 하나만 남긴 폴더를 선택해 주세요. 기존 패치 결과는 다른 폴더로 옮겨 주세요.`,
    ],
    SOURCE_SET_NOT_FOUND: [
      "지원하는 원본을 폴더에서 찾지 못했습니다",
      `${stockLabel}의 합본 IMG/BIN 또는 원래 이름의 CUE와 Track 1·2·3 BIN이 바로 들어 있는 폴더를 선택해 주세요.`,
    ],
    SOURCE_FILE_COUNT_INVALID: [
      "원본 파일 수를 확인해 주세요",
      "합본 IMG/BIN 하나 또는 CUE 한 개와 BIN 세 개가 바로 들어 있는 폴더를 선택해 주세요.",
    ],
    SOURCE_HANDLE_INVALID: [
      "원본 파일을 열 수 없습니다",
      "원본 폴더 안의 파일이 이동되거나 변경되지 않았는지 확인한 뒤 폴더를 다시 선택해 주세요.",
    ],
    SOURCE_NAME_DUPLICATE: [
      "파일 이름이 중복됩니다",
      "대소문자만 다른 중복 파일을 정리한 뒤 원본 폴더를 다시 선택해 주세요.",
    ],
    SOURCE_FILE_INVALID: [
      "원본 파일을 읽을 수 없습니다",
      "파일이 이동되거나 변경되지 않았는지 확인한 뒤 원본 폴더를 다시 선택해 주세요.",
    ],
    SOURCE_FILE_READ_FAILED: [
      "원본 파일을 읽을 수 없습니다",
      "브라우저의 폴더 접근 권한을 확인한 뒤 원본 폴더를 다시 선택해 주세요.",
    ],
    SOURCE_FORMAT_UNSUPPORTED: [
      "지원하지 않는 디스크 이미지입니다",
      "raw IMG/BIN 또는 압축을 푼 CUE와 BIN 세 개가 든 폴더를 선택해 주세요. 일반 ISO와 CHD는 아직 지원하지 않습니다.",
    ],
    SOURCE_SIZE_MISMATCH: [
      "원본 크기가 일치하지 않습니다",
      `${stockLabel}의 단일 raw IMG/BIN인지 확인해 주세요.`,
    ],
    SOURCE_PROFILE_UNSUPPORTED: [
      "선택한 패치와 원본 구성이 다릅니다",
      `${gameLabel}용 ${stockLabel} CUE와 BIN 세 개가 든 폴더를 선택해 주세요.`,
    ],
    SOURCE_SET_INVALID: [
      "원본 네 파일을 모두 선택해 주세요",
      "압축을 푼 CUE 한 개와 Track 1·2·3 BIN 세 개가 바로 들어 있는 폴더를 선택해 주세요.",
    ],
    CUE_NAME_MISMATCH: [
      "지원하는 원본 CUE가 아닙니다",
      `압축을 푼 파일 이름을 바꾸지 말고 ${stockLabel} CUE와 BIN 세 개가 든 폴더를 선택해 주세요.`,
    ],
    CUE_SIZE_INVALID: [
      "CUE 파일을 읽을 수 없습니다",
      "비어 있거나 비정상적으로 큰 CUE입니다. 원본 압축을 다시 풀어 선택해 주세요.",
    ],
    CUE_ENCODING_INVALID: [
      "CUE 문자 형식을 읽을 수 없습니다",
      "원본 CUE를 수정하지 말고 압축에서 다시 풀어 BIN 세 개와 함께 선택해 주세요.",
    ],
    CUE_REFERENCE_MISSING: [
      "CUE가 참조하는 BIN이 빠졌습니다",
      "CUE와 Track 1·2·3 BIN이 모두 바로 들어 있는 원본 폴더를 선택해 주세요.",
    ],
    TRACK_SIZE_MISMATCH: [
      "BIN 트랙 크기가 일치하지 않습니다",
      `${gameLabel}용 ${stockLabel}의 수정하지 않은 Track 1·2·3 BIN인지 확인해 주세요.`,
    ],
  };
  const cueStructureCodes = new Set([
    "CUE_LAYOUT_INVALID",
    "CUE_CATALOG_INVALID",
    "CUE_FILE_INVALID",
    "CUE_FILE_MISMATCH",
    "CUE_TRACK_INVALID",
    "CUE_TRACK_MISMATCH",
    "CUE_INDEX_INVALID",
    "CUE_INDEX_MISMATCH",
  ]);
  const [title, message] = errors[code]
    ?? (cueStructureCodes.has(code)
      ? [
        "CUE 트랙 구성이 지원 원본과 다릅니다",
        `${stockLabel} 원본 CUE를 수정하지 말고 Track 1·2·3 BIN과 함께 둔 폴더를 다시 선택해 주세요.`,
      ]
      : [
        "원본 파일 구성을 확인할 수 없습니다",
        "합본 IMG/BIN 한 개 또는 CUE와 BIN 세 개가 바로 들어 있는 원본 폴더를 다시 선택해 주세요.",
      ]);
  return Object.freeze({ title, message });
}

function friendlyWorkerError(code, gameId) {
  const imageSize = outputImageSize(gameId);
  const errors = {
    SOURCE_SIZE_MISMATCH: ["원본 크기가 일치하지 않습니다", "지원하는 정품 원본 IMG/BIN 또는 CUE+BIN 구성인지 확인해 주세요."],
    SOURCE_HASH_MISMATCH: ["지원하는 원본이 아닙니다", "전체 SHA-256이 공개 명세와 다릅니다. 원본을 수정하지 않은 정품 이미지인지 확인해 주세요."],
    SOURCE_FILE_INVALID: ["원본 파일을 읽을 수 없습니다", "원본 IMG/BIN 또는 CUE와 BIN 세 개가 든 폴더를 다시 선택해 주세요."],
    BAD_BLOB_STREAM: ["원본 파일을 끝까지 읽을 수 없습니다", "파일이 이동·변경되지 않았는지 확인한 뒤 원본 폴더를 다시 선택해 주세요."],
    SOURCE_READ_FAILED: ["원본 파일을 끝까지 읽을 수 없습니다", "파일이 이동·변경되지 않았는지 확인한 뒤 원본 폴더를 다시 선택해 주세요."],
    PATCH_SIZE_MISMATCH: ["패치 데이터 검증에 실패했습니다", "배포된 패치 데이터의 크기가 명세와 달라 작업을 차단했습니다."],
    PATCH_HASH_MISMATCH: ["패치 데이터 검증에 실패했습니다", "배포된 패치 데이터의 SHA-256이 명세와 달라 작업을 차단했습니다."],
    PATCH_PARSE_FAILED: ["패치 데이터를 읽을 수 없습니다", "공개 패치 형식을 안전하게 확인하지 못해 작업을 차단했습니다."],
    PATCH_TOO_LARGE: ["패치 데이터가 허용 범위를 벗어났습니다", "공개 패치의 안전 한도를 넘어 작업을 차단했습니다."],
    NON_DIFFERING_BYTE: ["패치 데이터 정책 검증에 실패했습니다", "변경되지 않는 바이트가 패치 레코드에 포함되어 있어 작업을 차단했습니다."],
    PREIMAGE_MISMATCH: ["원본 부분 검증에 실패했습니다", "패치할 영역의 원본 데이터가 공개 명세와 달라 작업을 차단했습니다."],
    COPY_SOURCE_MISMATCH: ["원본 부분 검증에 실패했습니다", "위치만 옮겨 쓸 원본 구간의 데이터가 공개 명세와 달라 작업을 차단했습니다."],
    PATCH_FORMAT_MISMATCH: ["패치 형식이 명세와 다릅니다", "공개 릴리스 명세가 가리키는 패치 형식과 패치 데이터의 형식이 달라 작업을 차단했습니다."],
    DOWNLOAD_BLOB_SIZE_MISMATCH: ["다운로드 결과 검증에 실패했습니다", "조립한 BIN의 크기가 목표값과 달라 다운로드를 만들지 않았습니다."],
    DESCRIPTOR_MISMATCH: ["패치 명세와 데이터가 다릅니다", "공개 릴리스 명세와 패치 본문이 일치하지 않아 작업을 차단했습니다."],
    BAD_DESCRIPTOR: ["패치 명세가 올바르지 않습니다", "공개 릴리스 명세와 패치 본문을 함께 확인할 수 없어 작업을 차단했습니다."],
    PATCH_DESCRIPTOR_INVALID: ["패치 명세가 올바르지 않습니다", "공개 릴리스 명세가 안전 한도와 일치하지 않아 작업을 차단했습니다."],
    PATCH_CACHE_MISMATCH: ["패치 명세와 캐시가 일치하지 않습니다", "이전에 확인한 패치 데이터가 현재 릴리스 명세와 달라 작업을 차단했습니다. 페이지를 새로 연 뒤 다시 시도해 주세요."],
    OUTPUT_SIZE_MISMATCH: ["출력 데이터 검증에 실패했습니다", "기록할 전체 바이트의 크기가 목표값과 달라 저장을 확정하지 않았습니다."],
    TARGET_SIZE_MISMATCH: ["출력 데이터 검증에 실패했습니다", "기록할 전체 바이트의 크기가 목표값과 달라 저장을 확정하지 않았습니다."],
    TARGET_HASH_MISMATCH: ["출력 데이터 검증에 실패했습니다", "기록할 전체 바이트의 SHA-256이 목표값과 달라 저장을 확정하지 않았습니다."],
    PATCH_FETCH_FAILED: ["패치 데이터를 불러오지 못했습니다", "네트워크 연결을 확인한 뒤 다시 시도해 주세요. 원본 파일은 전송되지 않았습니다."],
    EXTERNAL_URL_REJECTED: ["외부 패치 주소를 차단했습니다", "패치 데이터는 이 사이트와 같은 출처에서만 읽을 수 있습니다."],
    OUTPUT_HANDLE_INVALID: ["출력 파일을 사용할 수 없습니다", "새 BIN 저장 위치를 다시 선택해 주세요."],
    OUTPUT_PERMISSION_DENIED: ["출력 파일을 열 수 없습니다", "선택한 위치의 쓰기 권한을 확인하거나 다른 위치를 선택해 주세요."],
    OUTPUT_QUOTA_EXCEEDED: ["저장 공간이 부족합니다", `약 ${imageSize}의 새 BIN을 만들 수 있도록 여유 공간을 확보한 뒤 다시 시도해 주세요.`],
    OUTPUT_PROVIDER_FAILED: ["브라우저가 출력 파일을 열지 못했습니다", "원본 문제는 아닙니다. 이 저장 위치의 안드로이드 파일 공급자가 새 파일 쓰기를 완료하지 못했습니다."],
    PREPARED_SOURCE_MISSING: ["원본 준비 상태가 만료되었습니다", "원본 폴더를 다시 선택해 패치 준비부터 진행해 주세요."],
    WORKER_BUSY: ["이전 파일 작업이 아직 끝나지 않았습니다", "잠시 기다린 뒤 다시 시도하거나 페이지를 새로 열어 주세요."],
    WORKER_MESSAGE_INVALID: ["파일 작업 요청을 확인할 수 없습니다", "페이지를 새로 연 뒤 원본 선택부터 다시 진행해 주세요."],
    WORKER_MESSAGE_FAILED: ["이 브라우저에서 파일 작업을 시작할 수 없습니다", "데스크톱 Chrome 또는 Edge 최신 버전에서 다시 시도해 주세요."],
    WORKER_STOPPED: ["로컬 패치 작업이 중단되었습니다", "출력 저장을 확정하지 않았습니다. 페이지를 새로 연 뒤 다시 시도해 주세요."],
    DOWNLOAD_RESULT_INVALID: ["다운로드 결과 검증에 실패했습니다", "완성된 BIN의 크기나 파일 이름이 요청한 공개 릴리스와 달라 다운로드를 차단했습니다."],
    DOWNLOAD_LINK_FAILED: ["다운로드 링크를 만들 수 없습니다", "원본 선택과 패치 준비는 유지됩니다. 브라우저 메모리를 확보한 뒤 다운로드 만들기를 다시 시도해 주세요."],
    UNSUPPORTED_BROWSER: ["이 브라우저에서는 패치 데이터를 열 수 없습니다", "DecompressionStream을 지원하는 데스크톱 Chrome 또는 Edge 최신 버전에서 다시 시도해 주세요."],
  };

  const malformedPatchCodes = new Set([
    "TRUNCATED_HEADER",
    "BAD_MAGIC",
    "BAD_ZLIB_BODY",
    "BODY_SIZE_MISMATCH",
    "BODY_TOO_LARGE",
    "EMPTY_RECORD",
    "UNSORTED_RECORD",
    "OVERLAPPING_RECORD",
    "NON_MAXIMAL_RECORDS",
    "RECORD_OUT_OF_RANGE",
    "TRAILING_BODY_DATA",
    "TRUNCATED_RECORD",
    "TOO_MANY_RECORDS",
    "SIZE_CHANGE_UNSUPPORTED",
    "UNSAFE_INTEGER",
    "UNTRUSTED_PATCH_OBJECT",
    // srwf.sparse-byte-delta.v2 구조 오류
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
  ]);
  const internalFailureCodes = new Set([
    "INTERNAL_RECORD_STATE",
    "PATCH_OPERATION_FAILED",
    "DOWNLOAD_ASSEMBLY_INVALID",
  ]);
  const fallback = internalFailureCodes.has(code)
    ? [
      "로컬 패치 작업을 완료하지 못했습니다",
      "내부 검증 상태를 안전하게 유지할 수 없어 출력 저장을 확정하지 않았습니다. 페이지를 새로 연 뒤 다시 시도해 주세요.",
    ]
    : [
      "패치 작업을 완료하지 못했습니다",
      "안전을 위해 출력 저장을 확정하지 않았습니다. 파일 권한과 여유 공간을 확인한 뒤 다시 시도해 주세요.",
    ];
  const [title, message] = errors[code]
    ?? (malformedPatchCodes.has(code)
      ? ["패치 데이터 형식이 올바르지 않습니다", "공개 패치의 구조를 안전하게 확인하지 못해 작업을 차단했습니다."]
      : fallback);
  return { title, message };
}

function resolveLocalReference(reference, baseUrl) {
  requireRelativeReference(reference, "local URL");
  const resolved = new URL(reference, baseUrl);
  assertSameOrigin(resolved);
  return resolved;
}

function expectedManifestReference(releaseId) {
  return `releases/${releaseId}.json`;
}

function expectedPatchReference(releaseId) {
  return `patches/${releaseId}.srwfp`;
}

function requireRelativeReference(value, label) {
  requireNonEmptyString(value, label);
  const segments = value.split("/");
  if (
    /^[a-z][a-z0-9+.-]*:/i.test(value)
    || value.startsWith("/")
    || value.includes("\\")
    || value.includes("?")
    || value.includes("#")
    || value.includes("%")
    || segments.some((segment) => segment === "" || segment === "." || segment === "..")
  ) {
    throw new PatcherError("EXTERNAL_URL_REJECTED", `${label} must be a same-origin relative reference`);
  }
}

function assertSameOrigin(url) {
  if (url.origin !== window.location.origin) {
    throw new PatcherError("EXTERNAL_URL_REJECTED", "External URLs are not allowed");
  }
}

function requireExactOwnKeys(value, expectedKeys, label, code = "MANIFEST_INVALID") {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new PatcherError(code, `${label} must be an object`);
  }
  const expected = new Set(expectedKeys);
  const actual = Reflect.ownKeys(value);
  if (
    actual.length !== expected.size
    || actual.some((key) => typeof key !== "string" || !expected.has(key))
  ) {
    throw new PatcherError(code, `${label} keys do not match the public schema`);
  }
}

function requireNonEmptyString(value, label) {
  if (typeof value !== "string" || value.trim() === "") {
    throw new PatcherError("MANIFEST_INVALID", `${label} must be a non-empty string`);
  }
}

function requireBoundedString(value, label, maximum, code = "MANIFEST_INVALID") {
  if (
    typeof value !== "string"
    || value.trim() === ""
    || [...value].length > maximum
  ) {
    throw new PatcherError(code, `${label} must be 1-${maximum} non-blank characters`);
  }
}

function requireSha256(value, label) {
  if (typeof value !== "string" || !SHA256_PATTERN.test(value)) {
    throw new PatcherError("MANIFEST_INVALID", `${label} must be a SHA-256 hex digest`);
  }
}

function requireIntegerInRange(value, minimum, maximum, label) {
  if (!Number.isSafeInteger(value) || value < minimum || value > maximum) {
    throw new PatcherError("MANIFEST_INVALID", `${label} is outside the public safety limits`);
  }
}

function requireSafeSize(value, label) {
  if (!Number.isSafeInteger(value) || value <= 0) {
    throw new PatcherError("MANIFEST_INVALID", `${label} must be a positive safe integer`);
  }
}

function requireSafeFilename(value, label) {
  requireNonEmptyString(value, label);
  if (value === "." || value === ".." || /["/\\\0\r\n]/.test(value)) {
    throw new PatcherError("MANIFEST_INVALID", `${label} must be a plain filename`);
  }
}

function isRfc3339DateTime(value) {
  if (typeof value !== "string") {
    return false;
  }
  const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})(?:\.\d+)?(Z|[+-](\d{2}):(\d{2}))$/.exec(value);
  if (!match) {
    return false;
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const hour = Number(match[4]);
  const minute = Number(match[5]);
  const second = Number(match[6]);
  const offsetHour = match[7] === "Z" ? 0 : Number(match[8]);
  const offsetMinute = match[7] === "Z" ? 0 : Number(match[9]);
  const leapYear = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
  const daysInMonth = [31, leapYear ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

  return year >= 1
    && month >= 1
    && month <= 12
    && day >= 1
    && day <= daysInMonth[month - 1]
    && hour <= 23
    && minute <= 59
    && second <= 59
    && offsetHour <= 23
    && offsetMinute <= 59;
}

function releaseKey(release) {
  return `${release.id}:${release.patch.sha256}`;
}

function formatPublishedAt(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return value;
  }
  return new Intl.DateTimeFormat("ko-KR", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    timeZone: "Asia/Seoul",
  }).format(date);
}

function formatBytes(bytes) {
  const units = ["B", "KB", "MB", "GB"];
  let value = bytes;
  let unitIndex = 0;
  while (value >= 1024 && unitIndex < units.length - 1) {
    value /= 1024;
    unitIndex += 1;
  }
  const digits = unitIndex === 0 || value >= 100 ? 0 : 1;
  return `${value.toFixed(digits)} ${units[unitIndex]}`;
}

function createJobId() {
  if (typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function isPickerCancellation(error) {
  return error?.name === "AbortError";
}

function announce(message) {
  elements.liveRegion.textContent = "";
  requestAnimationFrame(() => {
    elements.liveRegion.textContent = message;
  });
}

function handlePageHide(event) {
  if (!event?.persisted) {
    resetOptionalF();
    clearDownloadArtifacts();
    clearEditorDownloads();
  }
}

function warnWhileBusy(event) {
  if (!state.busy && !state.cueSaving && !editorSideBusy() && !saveEditor.isBusy() && !sessionHasUnsavedEdits()) {
    return;
  }
  event.preventDefault();
  event.returnValue = "";
}

class PatcherError extends Error {
  constructor(code, message) {
    super(message);
    this.name = "PatcherError";
    this.code = code;
  }
}

export const __testHooks = Object.freeze({
  failEditorBuild,
  feedbackToReveal,
  requestAnimationSource,
  prepareSaveMigrationTarget,
  prepareMigrationNameGlyphs,
  getPreviewResources:requestPreviewResources,
  clearPreviewResources:()=>previewResources.clear(),
  state,
  EDITOR_UI,
  saveEditor,
  editorChanges,
  editorSearchTools,
  focusEditorChange,
  refreshEditorAfterPreset,
  buildEditorExportRequest,
  validateEditorForms,
  countEditorChanges,
  updateControls,
  sessionHasUnsavedEdits,
  warnWhileBusy,
  installEditorRows,
  changeUnitConstruction,
  toggleAlicePilot,
  unitUpgradeUI,
  renderUnitConstructionChoice,
  handleEditorWorkerMessage,
  beginEditorInspection,
  updateEditorProgress,
  prepareEditorRows,
  rebuildEditorRowIndex,
  renderRecordList,
  selectEditorTab,
  selectEditorRecord,
  moveEditorSelection,
  handleEditorNavigationKey,
  handleRecordListClick,
  handlePageSwitchClick,
  setEditorPage,
  jumpToEditorRecord,
  handleJumpClick,
  renderPilotHeroNavigation,
  handleHeroEditorLink,
  recordSearchText,
  visibleRecordRows,
  weaponOwnerSummary,
  renderUnitWeapons,
  commitSrw4UnusedImport,
  connectEditorSrw4Source,
  unitWeaponEditor,
  renderWeaponOwners,
  buildTerrainGrid,
  setGradeSelectValue,
  renderWeaponTerrain,
  buildHelpCard,
  terrainHelpInfo,
  withFlagNumber,
  renderPilotRuntimeSkills,
  renderPilotSkillSchedule,
  openPilotSkillDialog,
  SKILL_REASON_COPY,
  RECORD_KIND_NOTES,
  addPilotSkillFromDialog,
  removePilotSkillAt,
  revertPilotSkills,
  handleSkillDialogClick,
  handleSkillLevelInput,
  refreshSkillAddControls,
  skillButtonText,
  renderUnitSpecialAbilities,
  updateWeaponTerrainFromForm,
  handleEditorFormChange,
  fitImageScale,
  skillChangeCount,
  isCurrentEditorPreview,
  sizeEditorGameImage,
  editorVisibleImageBounds,
  HIDDEN_GAME_IDS,
  activateGame,
  applyPatch,
  invalidateEditorDownloads,
  navigateWorkflow,
  prepareWorkflow,
  stockEditorCueTracks,
  saveWorkflowFolder,
  chooseSource,
  startFolderSafeDownload,
  canStartFolderSafeDownload,
  handleFontChange,
  handleReleaseChange,
  beginWorkerOperation,
  buildPatchedImageCue,
  PATCHED_IMAGE_CUE_TRACKS,
  canOfferDownloadFallback,
  clearDownloadArtifacts,
  createDownloadOutputPlan,
  getOrCreateOwnedOutputHandle,
  createUnusedFileHandle,
  detectFileSystemSupport,
  deriveFileControlState,
  ensureDirectoryWritePermission,
  expectedManifestReference,
  expectedPatchReference,
  fetchJsonDocument,
  friendlyDiscSourceError,
  editorErrorCopy,
  editorDetailMessage,
  friendlyDirectoryError,
  friendlyEditorError,
  EDITOR_ERROR_COPY,
  discardNeedsConfirmation,
  releaseTag,
  releaseVersionParts,
  editorOriginText,
  editorDiscDescription,
  editorRecordNotes,
  editorRowName,
  formatIdRanges,
  isLockedRecord,
  koreanMessage,
  renderEditorRecordNotice,
  recordNoteShift,
  failEditorSource,
  endEditorJob,
  renderEditorSource,
  renderReleaseDetected,
  openEditorFromFolder,
  readEditorFolder,
  editorAttemptOrder,
  startEditorJob,
  runEditorAttempt,
  handleEditorBuildMessage,
  failEditorBuild,
  placeProgress,
  showEditorProgress,
  cancelActiveJob,
  anyJobBusy,
  resolveEditorRelease,
  editorLatestRow,
  confirmSelectionChange,
  confirmReplaceEditorSession,
  clearEditorState,
  resetFileWorkflow,
  saveEditorScroll,
  restoreEditorScroll,
  EDITOR_SOURCE,
  EDITOR_ENTRY,
  renderPilotMentalCommands,
  handleSpiritSelect,
  handleSpiritLevelInput,
  handleSpiritClick,
  exportEditorImage,
  countEditorChanges,
  resolveEditorCueTracks,
  selectListRows,
  setMode,
  showEditorError,
  syncModeUi,
  friendlyOutputCreationError,
  friendlyWorkerError,
  handleIndexFailure,
  installDownloadArtifacts,
  isPickerCancellation,
  isRfc3339DateTime,
  normalizeReleaseManifest,
  outputImageSizeLabel,
  clearPatchNotes,
  closePatchNotes,
  openPatchNotes,
  prefersDownloadOutput,
  renderPatchNotesForRelease,
  sourceDirectoryPickerOptions,
  showUnsupportedBrowser,
  setWorkflowPhase,
  setZoneState,
  sourceSelectionMeta,
  validateReleaseIndex,
  validateGames,
  validateReleaseRow,
  validateStockProfiles,
  writeCueFile,
});

// 시작: 위의 상수와 함수가 모두 정의된 뒤에 부른다(const 는 선언 전에 읽을 수 없다).
showBrowserCompatibility();
setWorkflowPhase("release");
setZoneState("release", "busy", { busy: true });
updateControls();
// Metadata loading has its own error path; do not make module evaluation wait
// for the request after the optional top-level isolation setup.
if(editorReviewSupport.rows.length)registerLocalEditorSupport(editorReviewSupport);
if(document.documentElement)document.documentElement.dataset.localEditorAuto='ready';
void loadReleaseIndex().catch(handleIndexFailure);

byId('collectionUnlock').addEventListener('change',event=>{
 if(!state.editorSessionToken||state.editorBusy){event.target.checked=state.editorCollectionUnlock;return;}
 state.editorCollectionUnlock=event.target.checked;if(state.editorCollectionRows[0])state.editorCollectionRows[0].enabled=Number(event.target.checked);updateEditorStatus('collection');
});
byId('collectionUnlockReset').addEventListener('click',()=>{
 if(!state.editorSessionToken||state.editorBusy)return;
 state.editorCollectionUnlock=state.editorCollectionUnlockOriginal;if(state.editorCollectionRows[0])state.editorCollectionRows[0].enabled=Number(state.editorCollectionUnlock);byId('collectionUnlock').checked=state.editorCollectionUnlock;updateEditorStatus('collection');
});
// Hidden-hero dictionary portraits and the title logo: the loaded image's
// state is the original value.
function syncOutputSwitchControls(locked=state.editorBusy){
 for(const key of OUTPUT_SWITCH_KEYS){
  const row=state.editorOutputSwitches[key],id=OUTPUT_SWITCH_IDS[key];
  byId(`${id}Settings`).hidden=!row;
  byId(`${id}Toggle`).checked=row?.enabled===true;
  byId(`${id}Toggle`).disabled=!state.editorSessionToken||locked||!row;
  byId(`${id}Reset`).disabled=!state.editorSessionToken||locked||!row;
 }
}
for(const key of OUTPUT_SWITCH_KEYS){
 const id=OUTPUT_SWITCH_IDS[key];
 byId(`${id}Toggle`).addEventListener('change',event=>{
  const row=state.editorOutputSwitches[key];
  if(!state.editorSessionToken||state.editorBusy||!row){event.target.checked=row?.enabled===true;return;}
  row.enabled=event.target.checked;updateEditorStatus('output-switch');
 });
 byId(`${id}Reset`).addEventListener('click',()=>{
  const row=state.editorOutputSwitches[key];
  if(!state.editorSessionToken||state.editorBusy||!row)return;
  row.enabled=row.original;byId(`${id}Toggle`).checked=row.enabled;updateEditorStatus('output-switch');
 });
}
byId('debugEntry').addEventListener('change',event=>{
 const row=state.editorDebugRows[0];
 if(!state.editorSessionToken||state.editorBusy||!row||row.editable!==true){event.target.checked=row?.enabled===1;return;}
 row.enabled=Number(event.target.checked);updateEditorStatus('debug',row);
});
byId('debugEntryReset').addEventListener('click',()=>{
 const row=state.editorDebugRows[0];
 if(!state.editorSessionToken||state.editorBusy||!row||row.editable!==true)return;
 row.enabled=row.original.enabled;byId('debugEntry').checked=row.enabled===1;updateEditorStatus('debug',row);
});

byId('exsBeamPoseToggle').addEventListener('change',event=>{
 const row=state.editorBeamRows[0];
 if(!state.editorSessionToken||anyJobBusy()||row?.editable!==true||event.target.checked&&row.canEnable!==true){syncExSBeamPoseControls();return;}
 state.editorBeamExplicit=true;row.enabled=Number(event.target.checked);syncExSBeamPoseControls();updateEditorStatus('beam',row);
});
byId('exsBeamPoseReset').addEventListener('click',()=>{
 const row=state.editorBeamRows[0];
 if(!state.editorSessionToken||anyJobBusy()||row?.editable!==true||row.canEnable!==true)return;
 state.editorBeamExplicit=true;row.enabled=row.original.enabled;syncExSBeamPoseControls();updateEditorStatus('beam',row);
});

byId('criticalFixToggle').addEventListener('change',event=>{
 const row=state.editorCriticalRows[0];
 if(!state.editorSessionToken||anyJobBusy()||!row||row.editable!==true||!['srwf-f','srwf-final'].includes(state.editorGameId)){syncCriticalFixControls();return;}
 row.enabled=Number(event.target.checked);syncCriticalFixControls();updateEditorStatus('critical',row);
});
byId('criticalFixReset').addEventListener('click',()=>{
 const row=state.editorCriticalRows[0];
 if(!state.editorSessionToken||anyJobBusy()||!row||row.editable!==true||!['srwf-f','srwf-final'].includes(state.editorGameId))return;
 row.enabled=row.original.enabled;syncCriticalFixControls();updateEditorStatus('critical',row);
});
