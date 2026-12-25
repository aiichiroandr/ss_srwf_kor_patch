import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { readdir } from 'node:fs/promises';
import { PHONE_LAYOUT_QUERY, SHORT_SCREEN_QUERY, SIDEWAYS_PHONE_QUERY, WEAPON_DESKTOP_QUERY } from '../assets/editor-layout.mjs';

// The phone layout is chosen by the screen, not by its width alone: a phone on its side is wider than 760px on most
// current handsets, and is still too low for the tablet layout. These checks evaluate the real media queries.

const SHEETS = ['style.css', 'editor-runtime.css', 'saturn-theme.css'];
const sheets = Object.fromEntries(await Promise.all(SHEETS.map(async name =>
  [name, await readFile(new URL(`../assets/${name}`, import.meta.url), 'utf8')])));

const TOLERANCE = 1 / 64;
// Evaluates a width/height media query list. A query that asks about anything else is not a layout split: null.
function matches(query, width, height) {
  let known = true;
  const result = query.split(',').some(term => term.trim().split(/\s+and\s+/).every(feature => {
    const parsed = /^\(\s*(min|max)-(width|height)\s*:\s*([\d.]+)px\s*\)$/.exec(feature.trim());
    if (!parsed) { known = false; return false; }
    const actual = parsed[2] === 'width' ? width : height, limit = Number(parsed[3]);
    // A browser takes a size within a hundredth of a pixel or so of the limit as equal to it.
    return parsed[1] === 'min' ? actual >= limit - TOLERANCE : actual <= limit + TOLERANCE;
  }));
  return known ? result : null;
}

function mediaQueries(css) {
  return [...css.matchAll(/@media\s*([^{]+)\{/g)].map(match => match[1].trim());
}

// The widest handsets are about 1000px wide on their side; the limit is the stylesheets' own 1100px step.
const SIDEWAYS_PHONES = [[640, 360], [760, 360], [762, 360], [800, 360], [844, 390], [915, 412], [932, 430], [960, 480], [998, 448], [1099, 480]];
const UPRIGHT_PHONES = [[360, 640], [360, 762], [412, 915]];
const TABLETS_AND_DESKTOPS = [[768, 1024], [1024, 768], [1280, 600], [1280, 720], [1440, 900], [1100, 480], [800, 481], [1280, 400]];

test('a phone on its side gets the phone layout whatever its width; tablets and desktops keep theirs', () => {
  for (const [width, height] of [...SIDEWAYS_PHONES, ...UPRIGHT_PHONES]) {
    assert.equal(matches(PHONE_LAYOUT_QUERY, width, height), true, `${width}x${height} is a phone`);
    assert.equal(matches(WEAPON_DESKTOP_QUERY, width, height), false, `${width}x${height} has no desktop weapon workspace`);
  }
  for (const [width, height] of SIDEWAYS_PHONES) {
    assert.equal(matches(SHORT_SCREEN_QUERY, width, height), true, `${width}x${height} is a short screen`);
    assert.equal(matches(SIDEWAYS_PHONE_QUERY, width, height), true, `${width}x${height} is a phone on its side`);
  }
  for (const [width, height] of UPRIGHT_PHONES) assert.equal(matches(SIDEWAYS_PHONE_QUERY, width, height), false, `${width}x${height} stands upright`);
  for (const [width, height] of TABLETS_AND_DESKTOPS) {
    assert.equal(matches(PHONE_LAYOUT_QUERY, width, height), false, `${width}x${height} is no phone`);
    assert.equal(matches(SIDEWAYS_PHONE_QUERY, width, height), false, `${width}x${height} is no phone on its side`);
    assert.equal(matches(WEAPON_DESKTOP_QUERY, width, height), width >= 900, `${width}x${height} keeps the 900px split`);
  }
});

test('a size between two whole pixels still gets exactly one of the two layouts', () => {
  // A screen is often a fraction of a pixel high or wide (411.43px on a common handset); the finest step is a quarter.
  const desktop = mediaQueries(sheets['editor-runtime.css']).find(query => matches(query, 1440, 900) === true
    && matches(query, 360, 640) === false && matches(query, 1440, 300) === true && matches(query, 800, 900) === true);
  assert.ok(desktop, 'the stylesheet has a plain desktop block');
  for (const [width, height] of [[800, 480.5], [800, 480.25], [1099.5, 400], [1099.75, 480], [760, 480.5], [915.43, 411.43]]) {
    assert.notEqual(matches(PHONE_LAYOUT_QUERY, width, height), matches(desktop, width, height), `${width}x${height}`);
  }
});

test('the scripts ask the same questions as the stylesheet, and ask them in one place', async () => {
  const squeeze = text => text.replace(/\s+/g, '');
  const queries = mediaQueries(sheets['editor-runtime.css']).map(squeeze);
  assert.ok(queries.includes(squeeze(PHONE_LAYOUT_QUERY)), 'the phone layout query is a stylesheet query');
  assert.ok(queries.includes(squeeze(WEAPON_DESKTOP_QUERY)), 'the desktop weapon workspace query is a stylesheet query');
  // The sideways blocks list the same three limits in another order.
  const limits = query => squeeze(query).split('and').sort().join();
  assert.ok(queries.some(query => limits(query) === limits(SIDEWAYS_PHONE_QUERY)), 'the sideways query is a stylesheet query');
  // No other script keeps a copy of the limits: a copy is how the scripts and the stylesheet came apart before.
  const assets = new URL('../assets/', import.meta.url);
  for (const name of (await readdir(assets)).filter(name => name.endsWith('.mjs') && name !== 'editor-layout.mjs')) {
    const source = await readFile(new URL(name, assets), 'utf8');
    assert.doesNotMatch(source, /max-width:\s*760px|max-height:\s*480px|innerHeight\s*<=?\s*48[01]\b/, `${name} has its own phone limits`);
  }
});

test('every width split treats a short screen narrower than 1100px as a phone', () => {
  // A block that lies wholly inside the short screens is a step of the sideways layout itself, not a split.
  const insideShort = query => query.split(',').every(term => /max-height:\s*(?:[1-3]?\d?\d|4[0-7]\d|480)px/.test(term));
  let checked = 0;
  for (const [name, css] of Object.entries(sheets)) {
    for (const query of mediaQueries(css)) {
      if (insideShort(query)) continue;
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
