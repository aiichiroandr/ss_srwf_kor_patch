import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { PHONE_LAYOUT_QUERY, WEAPON_DESKTOP_QUERY } from '../assets/editor-layout.mjs';

// The phone layout is chosen by the screen, not by its width alone: a phone on its side is wider than 760px on most
// current handsets, and is still too low for the tablet layout. These checks evaluate the real media queries.

const SHEETS = ['style.css', 'editor-runtime.css', 'saturn-theme.css'];
const sheets = Object.fromEntries(await Promise.all(SHEETS.map(async name =>
  [name, await readFile(new URL(`../assets/${name}`, import.meta.url), 'utf8')])));

// Evaluates a width/height media query list. A query that asks about anything else is not a layout split: null.
function matches(query, width, height) {
  let known = true;
  const result = query.split(',').some(term => term.trim().split(/\s+and\s+/).every(feature => {
    const parsed = /^\(\s*(min|max)-(width|height)\s*:\s*([\d.]+)px\s*\)$/.exec(feature.trim());
    if (!parsed) { known = false; return false; }
    const actual = parsed[2] === 'width' ? width : height, limit = Number(parsed[3]);
    return parsed[1] === 'min' ? actual >= limit : actual <= limit;
  }));
  return known ? result : null;
}

function mediaQueries(css) {
  return [...css.matchAll(/@media\s*([^{]+)\{/g)].map(match => match[1].trim());
}

const SIDEWAYS_PHONES = [[640, 360], [760, 360], [762, 360], [800, 360], [844, 390], [915, 412], [932, 430], [960, 480]];
const UPRIGHT_PHONES = [[360, 640], [360, 762], [412, 915]];
const TABLETS_AND_DESKTOPS = [[768, 1024], [1024, 768], [1280, 600], [1280, 720], [1440, 900], [961, 480], [800, 481], [1280, 400]];

test('a phone on its side gets the phone layout whatever its width; tablets and desktops keep theirs', () => {
  for (const [width, height] of [...SIDEWAYS_PHONES, ...UPRIGHT_PHONES]) {
    assert.equal(matches(PHONE_LAYOUT_QUERY, width, height), true, `${width}x${height} is a phone`);
    assert.equal(matches(WEAPON_DESKTOP_QUERY, width, height), false, `${width}x${height} has no desktop weapon workspace`);
  }
  for (const [width, height] of TABLETS_AND_DESKTOPS) {
    assert.equal(matches(PHONE_LAYOUT_QUERY, width, height), false, `${width}x${height} is no phone`);
    assert.equal(matches(WEAPON_DESKTOP_QUERY, width, height), width >= 900, `${width}x${height} keeps the 900px split`);
  }
});

test('the scripts ask the same questions as the stylesheet', () => {
  const squeeze = text => text.replace(/\s+/g, '');
  const queries = mediaQueries(sheets['editor-runtime.css']).map(squeeze);
  assert.ok(queries.includes(squeeze(PHONE_LAYOUT_QUERY)), 'the phone layout query is a stylesheet query');
  assert.ok(queries.includes(squeeze(WEAPON_DESKTOP_QUERY)), 'the desktop weapon workspace query is a stylesheet query');
});

test('every width split treats a short screen up to 960px wide as a phone', () => {
  // The save-file dialog is a window of its own with its own 900px split.
  const ownSplit = query => /\((?:max-width:\s*900px|min-width:\s*901px)\)/.test(query);
  let checked = 0;
  for (const [name, css] of Object.entries(sheets)) {
    for (const query of mediaQueries(css)) {
      if (ownSplit(query)) continue;
      for (const [width, height] of SIDEWAYS_PHONES.filter(([wide]) => wide > 759)) {
        const sideways = matches(query, width, height);
        if (sideways === null) break;
        // Laid out as the widest upright phone layout would be at this height.
        assert.equal(sideways, matches(query, 759, height), `${name}: @media ${query} at ${width}x${height}`);
        checked += 1;
      }
    }
  }
  assert.ok(checked > 100, 'the stylesheets were read');
});

test('the sideways blocks reach every phone on its side and no upright phone', () => {
  const sideways = mediaQueries(sheets['editor-runtime.css']).filter(query => /max-height:\s*480px/.test(query) && /min-width:\s*520px/.test(query));
  assert.ok(sideways.length >= 5);
  for (const query of sideways) {
    // One of them is shared with a tablet rule; only its sideways part is in question on a phone.
    for (const [width, height] of SIDEWAYS_PHONES) assert.equal(matches(query, width, height), true, `@media ${query} at ${width}x${height}`);
    for (const [width, height] of UPRIGHT_PHONES) assert.equal(matches(query, width, height), false, `@media ${query} at ${width}x${height}`);
  }
});

// The text of every block whose media query is a sideways-phone query, joined.
function sidewaysRules(css) {
  let text = '';
  for (const match of css.matchAll(/@media\s*([^{]+)\{/g)) {
    const query = match[1].replace(/\s+/g, '');
    if (query !== '(max-width:960px)and(max-height:480px)and(min-width:520px)') continue;
    let depth = 1, end = match.index + match[0].length;
    for (; depth && end < css.length; end += 1) depth += css[end] === '{' ? 1 : css[end] === '}' ? -1 : 0;
    text += css.slice(match.index + match[0].length, end - 1);
  }
  return text;
}
// Every declaration the sideways blocks give to exactly this selector.
const declarations = (rules, selector) => {
  let text = '';
  for (const rule of rules.replace(/\/\*[\s\S]*?\*\//g, '').split('}')) {
    const [selectors, body] = rule.split('{');
    if (body !== undefined && selectors.trim() === selector) text += body;
  }
  assert.notEqual(text, '', `${selector} has a sideways rule`);
  return text.replace(/\s+/g, '');
};

test('on a sideways phone the map panel scrolls and the boxes inside hand a swipe on to it', () => {
  const rules = sidewaysRules(sheets['editor-runtime.css']);
  assert.match(declarations(rules, '#scenarioEditorPanel'), /overflow-y:auto/);
  // A box that keeps the swipe to itself would hold the finger over a map that is still below the screen.
  assert.match(declarations(rules, '#scenarioEditorPanel :is(.scenario-placement-list,.scenario-map-viewport)'), /overscroll-behavior:auto/);
  // The work area keeps a height of its own instead of being squeezed to nothing under the toolbar.
  assert.match(declarations(rules, '#scenarioEditorPanel .scenario-workarea'), /flex:10max\(\d+px,/);
});

test('on a sideways phone the record bar keeps its room and the page switch scrolls beside it', () => {
  const rules = sidewaysRules(sheets['editor-runtime.css']);
  assert.match(declarations(rules, '.editor-data-panel'), /grid-template-columns:minmax\(var\(--record-bar-room,\d+px\),1fr\)minmax\(0,auto\)/);
  assert.match(declarations(rules, '.editor-page-switch'), /overflow-x:auto/);
  assert.match(declarations(rules, '.editor-page-button'), /flex:00auto/);
});
