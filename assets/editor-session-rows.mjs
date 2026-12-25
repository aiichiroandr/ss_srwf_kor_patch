// The editable rows of an opened image and the save request made from them.
// The page and the F-link worker share this, so a value carried to another
// build is judged and written exactly as if it had been typed on the screen.
import {ALICE_EDITOR_FIELDS,aliceCrewRequest} from './editor-alice-crew-data.mjs?v=20261113-alicecopies1&h=2e432af7';
import {EVENT_PHASE_FIELDS} from './editor-scenario-event-phase.mjs?v=20261113-alicecopies1&h=02db7163';
import {CRITERIA_FIELDS} from './editor-scenario-criteria.mjs?v=20261113-alicecopies1&h=689bb12b';
import {TERRAIN_FIELDS} from './editor-terrain.mjs?v=20261113-alicecopies1&h=debf0f56';
import {REWARD_FIELDS} from './editor-rewards.mjs?v=20261113-alicecopies1&h=2d9efdf8';
import {UNIT_WEAPON_FIELDS,isUnitWeaponField,unitWeaponFields} from './editor-loadout.mjs?v=20261113-alicecopies1&h=c6f7809f';
import {skillCatalog,skillRequest,spiritCatalog,spiritRequest} from './editor-skill-list.mjs?v=20261113-alicecopies1&h=30e83c63';

// The title logo and the hidden heroes in the dictionary are switches like the
// collections and share their table: a page that does not know them lists the
// two as missing there, where a table of their own would make it refuse a file.
// The identity names the switch itself, so it is the same on every image.
const OUTPUT_SWITCHES=Object.freeze([
 ['titleLogo',2,'타이틀 로고','collection:1:2ef196d745a582ade6c01bac1e7a1174108e991cc4645136b1719d01fb633463'],
 ['dictionaryPortraits',3,'인물사전 숨은 주인공','collection:1:2cd19ba0de7ccdeb5792f2c00652e10ee75e1e05b38c19090b2a73be5cbd67c9'],
]);
// `switches` holds { enabled, original } for each switch the image has. The rows
// read and set those objects, so there is one value only.
export const outputSwitchRows=switches=>OUTPUT_SWITCHES.flatMap(([key,recordIndex,name,identity])=>{
 const item=switches?.[key];
 return item?[{recordIndex,name,identity,editable:true,get enabled(){return Number(item.enabled);},set enabled(value){item.enabled=value===1;},original:Object.freeze({enabled:Number(item.original)})}]:[];
});
export const outputSwitchKey=recordIndex=>OUTPUT_SWITCHES.find(([,index])=>index===recordIndex)?.[0]??null;

export function sessionFieldsFor(type) {
  if(type==='beam'||type==='critical'||type==='debug'||type==='collection')return ['enabled'];
  if(type==='alice')return ALICE_EDITOR_FIELDS;
  if(type==='glyph')return ['characters'];
  if(type==='roster')return ['initialLevel'];
  if(type==='dialogue')return ['text','pagesJson','speakerId','afterDialogueJson'];
  if (type === "event") return ["turn",...EVENT_PHASE_FIELDS];
  if (type === "objective") return ["deadline",...CRITERIA_FIELDS];
  if (type === "reinforcement") return ["enabled","pilotId","unitId","level","triggerX","triggerY","x","y"];
  if (type === "deployment") return ["x", "y", "rewardSelector"];
  if (type === "map") return ["tileId"];
  if (type === "upgrade") return ["cost"];
  if (type === "terrain") return TERRAIN_FIELDS;
  if (type === "reward") return REWARD_FIELDS;
  if (type === "unit") {
    return [
      "hp", "en", "armor", "move", "speed", "limit", "killMoney", "killExp", "partSlots", "ground", "sea", "air", "space",
      "ability1", "ability2", "ability3", "ability4",
      "abilityValue1", "abilityValue2", "abilityValue3", "abilityValue4",
      "shield", "parry",
      ...UNIT_WEAPON_FIELDS,
    ];
  }
  if (type === "pilot") {
    return [
      "atk", "shot", "agi", "hit", "tech", "cnt", "mp", "exp",
      "attackGrowth", "shotGrowth", "hitGrowth", "techGrowth", "agiGrowth", "cntGrowth",
      "mindGrowth", "syncGrowth", "ground", "sea", "air", "space",
    ];
  }
  return ["name", "attack", "hit", "critical", "minRange", "maxRange", "terrain", "energy", "ammo", "requiredMorale", "requiredSkill",'voiceType', "postMove"];
}

// scalar: a numbers-only build never read the attack line type. An invented 0
// would accept a v0.3 preset's value and then block every save.
export function prepareSessionRows(rows, type, {scalar=false}={}) {
  const fields = sessionFieldsFor(type);
  return rows.map((row) => {
    if (type === 'unit') row = { ...unitWeaponFields(row.weaponList), ...row };
    if(type==='weapon'&&!scalar)row={voiceType:0,...row};
    // 정신커맨드 여섯 칸: 고치는 목록은 row.spirits, 열었을 때의 목록은 row.original.spirits(바뀐 내용은 둘을 비교한다).
    const spirits = type === "pilot" && Array.isArray(row.spirits) ? row.spirits : null;
    return {
      ...row,
      ...(type==='unit'?{weaponAdditions:[]}:{}),
      original: Object.freeze({
        ...Object.fromEntries(fields.map((field) => [field, row[field]])),
        ...(spirits ? { spirits: Object.freeze(spirits.map((entry) => Object.freeze({ ...entry }))) } : {}),
        ...(type==='unit'?{weaponAdditions:Object.freeze([])}:{}),
        ...(type==='unit'&&row.srw4Native===true?{srw4Native:true}:{}),
      }),
      ...(type === "pilot" ? {
        specialAbilities: (row.specialAbilities ?? []).map((ability) => ({ ...ability })),
        // 열었을 때의 목록 전체(이름 포함)와 고를 수 있는 능력 전체. 삭제한 능력도 다시 고를 수 있어야 하므로 지금 목록을 더해 둔다.
        originalSkillEntries: (row.specialAbilities ?? []).map((ability) => Object.freeze({ ...ability })),
        skillChoices: Object.freeze(skillCatalog(row)),
      } : {}),
      ...(spirits ? {
        spirits: spirits.map((entry) => ({ ...entry })),
        spiritChoices: Object.freeze(spiritCatalog(row)),
      } : {}),
    };
  });
}

// 저장 요청: 세 표의 모든 행(읽기 전용 행은 원래 값 그대로)과 파일럿마다 원하는 특수능력 목록 전체.
export function buildSessionRequest({sessionToken,scenario,units,pilots,weapons,upgradeCosts=[],terrains=[],rewards=[],
  glyphEntries=[],collections=[],switches={},debugRows=[],criticalRows=[],beamRows=[],aliceRows=[]}) {
  const unitFields = sessionFieldsFor("unit");
  const pilotFields = sessionFieldsFor("pilot");
  const weaponFields = sessionFieldsFor("weapon");
  return Object.freeze({
    sessionToken,
    deploymentEdits: scenario.exportDeployments(),
    eventEdits: scenario.exportEvents(),
    deadlineEdits: scenario.exportDeadlines(),
    reinforcementEdits: scenario.exportReinforcements(),
    mapEdits: scenario.exportMap(),
    dialogueEdits: scenario.exportDialogues(),
    rosterLevelEdits: scenario.exportRosterLevels(),
    glyphEntries:glyphEntries.map(entry=>({...entry})),
    unitEdits: units.map((row) => ({
      recordIndex: row.recordIndex,
      fields: Object.fromEntries(unitFields.filter(field => !isUnitWeaponField(field) || Number.isInteger(row[field])).map((field) => [field, row[field]])),
    })),
    srw4Native:units.some(row=>row.srw4Native===true),
    unitRestorations: units.filter(row=>row.pendingConstruction).map(row=>({recordIndex:row.recordIndex,preset:row.pendingConstruction,loadoutVersion:row.construction?.loadoutVersion??0,...(row.pendingConstructionUpgrade!==undefined?{previousVersion:row.pendingConstructionUpgrade}:{})})),
    unitWeaponAdditions: units.filter(row=>(row.weaponAdditions?.length??0)>0).map(row=>({recordIndex:row.recordIndex,weapons:[...row.weaponAdditions]})),
    pilotEdits: pilots.map((row) => ({
      recordIndex: row.recordIndex,
      fields: Object.fromEntries(pilotFields.map((field) => [field, row[field]])),
      specialAbilities: skillRequest(row.specialAbilities ?? []),
      ...(Array.isArray(row.spirits) ? { spirits: spiritRequest(row.spirits) } : {}),
    })),
    collectionUnlock: collections.find(row=>!outputSwitchKey(row.recordIndex))?.enabled===1,
    ...Object.fromEntries(collections.filter(row=>outputSwitchKey(row.recordIndex)&&row.enabled!==row.original.enabled).map(row=>[outputSwitchKey(row.recordIndex),row.enabled===1])),
    ...Object.fromEntries(Object.entries(switches).filter(([,value])=>value).map(([key,value])=>[key,value.enabled])),
    ...(debugRows.length?{debugEntry:debugRows[0].enabled===1}:{}),
    ...(criticalRows.length?{criticalFix:criticalRows[0].enabled===1}:{}),
    ...(beamRows[0]?.editable?{exsBeamPose:beamRows[0].enabled===1}:{}),
    alicePilot:aliceRows[0]?.enabled===1,
    ...(aliceRows.length?{aliceCrew:aliceCrewRequest(aliceRows[0])}:{}),
    upgradeCostEdits: upgradeCosts.filter(row => row.cost !== row.original.cost).map(row => ({ recordIndex: row.recordIndex, fields: { cost: row.cost } })),
    terrainEdits: terrains.map(row => ({ recordIndex: row.recordIndex, fields: Object.fromEntries(TERRAIN_FIELDS.map(field => [field, row[field]])) })),
    rewardEdits: rewards.filter(row => row.editable).map(row => ({
      recordIndex: row.recordIndex,
      fields: Object.fromEntries(REWARD_FIELDS.slice(0, row.capacity * 2).map(field => [field, row[field]])),
    })),
    weaponClones:weapons.filter(row=>row.pendingWeaponClone).map(row=>({recordIndex:row.recordIndex,sourceRecordIndex:row.weaponClone.sourceRecordIndex})),
    weaponNameEdits:weapons.filter(row=>row.pendingWeaponClone||row.name!==row.original.name).map(row=>({recordIndex:row.recordIndex,text:row.name})),
    weaponEdits: weapons.map((row) => ({
      recordIndex: row.recordIndex,
      fields: Object.fromEntries(weaponFields.filter(field=>field!=='name' && (field!=='postMove' || typeof row[field]==='boolean')).map((field) => [field, row[field]])),
    })),
  });
}
