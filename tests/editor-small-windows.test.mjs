import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import test from 'node:test';
import {PAGED_WINDOW,desktopRecordWindow} from '../assets/editor-layout.mjs';
import {installFakeDom,loadHtml} from './helpers/fake-dom.mjs';

const read=name=>readFile(new URL(`../assets/${name}`,import.meta.url),'utf8');
const css=await read('editor-runtime.css'),previewCss=await read('editor-battle-preview.css');
const rule=(sheet,selector)=>{
 const at=sheet.indexOf(`${selector} {`);
 assert.notEqual(at,-1,`missing rule: ${selector}`);
 return sheet.slice(at,sheet.indexOf('}',at));
};
// Answers the media queries these checks use for a window of the given size.
const windowOf=(width,height)=>query=>query.split(',').some(part=>[...part.matchAll(/\((min|max)-(width|height):\s*(\d+)px\)/g)]
 .every(([,bound,side,px])=>{const size=side==='width'?width:height;return bound==='min'?size>=+px:size<=+px;}));

test('the one-screen unit and pilot layout is used only where the stylesheet does not page the record',()=>{
 // The stylesheet hides every part but the chosen one under this query, and the one-screen layout has no page buttons.
 const paged=css.slice(css.indexOf(`@media ${PAGED_WINDOW} {`));
 assert.notEqual(paged,css.slice(-1),'the stylesheet pages the record under the query the layout script reads');
 const block=paged.slice(0,paged.indexOf('\n}\n'));
 assert.match(block,/\.editor-data-panel:not\(\[data-auto-pages\]\):not\(\[data-page="extra"\]\) \[data-editor-section="extra"\]/);
 assert.match(block,/display:\s*none/);
 for(const [width,height,desktop] of [[1280,560,false],[1280,600,false],[1280,650,false],[1280,719,false],[1280,720,true],[1440,900,true],[1099,900,false],[1100,720,true],[768,1024,false],[360,640,false]]){
  assert.equal(desktopRecordWindow(windowOf(width,height)),desktop,`${width}x${height}`);
  // Either the script lays the whole record out on one screen, or the stylesheet's paging applies: never neither.
  assert.notEqual(desktopRecordWindow(windowOf(width,height)),windowOf(width,height)(PAGED_WINDOW),`${width}x${height} has exactly one layout`);
 }
});

test('boxes with nothing of their own to scroll pass a swipe on to the box behind them',()=>{
 for(const selector of ['.battle-preview-gallery','.battle-preview-picture-frame','#weaponAnimationPanel:has(.battle-preview):not([hidden])'])assert.doesNotMatch(rule(previewCss,selector),/overscroll-behavior/);
 assert.doesNotMatch(rule(css,'.scenario-roster-context'),/overscroll-behavior/);
});

test('modal dialogs keep a swipe from moving the page behind them',()=>{
 for(const selector of ['.save-editor-dialog','.carryover-dialog'])assert.match(rule(css,selector),/overflow:\s*hidden;\s*overscroll-behavior:\s*contain/);
});

test('the save editor introduction scrolls although it is drawn as a panel',()=>{
 // The panel rule comes later in the sheet with the same weight, so the scroll box needs a heavier selector.
 assert.match(rule(css,'\n.game-panel'),/overflow:\s*clip/);
 assert.match(rule(css,'.game-panel.save-empty'),/overflow-y:\s*auto/);
 assert.match(rule(css,'.save-empty'),/justify-content:\s*safe center/);
});

test('page buttons keep a finger-sized width and their row scrolls sideways on a phone',()=>{
 const at=css.indexOf('.editor-page-switch { overflow-x: auto;');
 assert.notEqual(at,-1);
 const block=css.slice(css.lastIndexOf('@media',at),css.indexOf('\n}\n',at));
 assert.match(block,/^@media \(max-width: 760px\)/);
 const width=/\.editor-page-button\s*\{\s*min-width:\s*(\d+)px/.exec(block);
 assert.ok(width&&+width[1]>=44);
});

test('the tutorial scrolls on a phone or a short window and its picture keeps its width',()=>{
 const at=css.indexOf('.user-guide-shell { display: flex; flex-direction: column; overflow-y: auto; }');
 assert.notEqual(at,-1);
 const block=css.slice(css.lastIndexOf('@media',at),css.indexOf('\n}\n',at));
 assert.match(block,/^@media \(max-width: 760px\), \(max-height: 480px\)/);
 assert.match(block,/\.user-guide-shell > \.user-guide-figure\s*\{\s*flex:\s*1 0 auto/);
 assert.match(block,/\.user-guide-figure img\s*\{[^}]*max-height:\s*calc\(100dvh - \d+px\)/);
});

test('a record note opened at the right end of its row is pulled back onto the screen',async()=>{
 const document=installFakeDom();loadHtml(document,await readFile(new URL('../index.html',import.meta.url),'utf8'));
 const previousError=console.error;console.error=()=>{};
 const {__testHooks:hooks}=await import('../assets/app.mjs');
 await new Promise(resolve=>setTimeout(resolve,0));console.error=previousError;
 const shift=hooks.recordNoteShift;
 // Fits where it is: stays under its badge.
 assert.equal(shift(630,1110,1280),0);
 // Sticks out on the right: moved left by what sticks out, keeping the edge gap.
 assert.equal(shift(268,604,360),-256);
 assert.equal(268+shift(268,604,360)+336,360-12);
 assert.equal(shift(636,1116,762),-366);
 // Never pushed past the left edge, even when it is as wide as the screen allows; never moved to the right.
 assert.equal(shift(300,636,348),-288);
 assert.equal(shift(4,200,360),0);
 assert.match(rule(css,'.notice-body'),/left:\s*var\(--notice-shift, 0px\)/);
});
