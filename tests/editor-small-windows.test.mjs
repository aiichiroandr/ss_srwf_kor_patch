import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import test from 'node:test';
import {PAGED_WINDOW,desktopRecordWindow} from '../assets/editor-layout.mjs';
import {createUserGuide} from '../assets/user-guide.mjs';
import {installFakeDom,loadHtml} from './helpers/fake-dom.mjs';

const read=name=>readFile(new URL(`../assets/${name}`,import.meta.url),'utf8');
const html=await readFile(new URL('../index.html',import.meta.url),'utf8');
// A stylesheet as a list of rules: selectors, declarations, and the at-rules around them. Checks below ask what a
// selector is given and under which condition, so re-wrapping or re-ordering declarations does not change the answer.
function parseCss(text){
 const rules=[],src=text.replace(/\/\*[\s\S]*?\*\//g,'');
 (function walk(from,to,within){
  let at=from;
  while(at<to){
   const open=src.indexOf('{',at);if(open<0||open>=to)return;
   let depth=1,close=open+1;for(;depth&&close<to;close++){if(src[close]==='{')depth++;else if(src[close]==='}')depth--;}
   const prelude=src.slice(at,open).trim().replace(/\s+/g,' '),body=src.slice(open+1,close-1);
   if(/^@(media|container|supports|layer)\b/.test(prelude))walk(open+1,close-1,[...within,prelude]);
   else if(!prelude.startsWith('@')){
    const decls={};for(const part of body.split(';')){const colon=part.indexOf(':');if(colon>0)decls[part.slice(0,colon).trim()]=part.slice(colon+1).trim().replace(/\s+/g,' ');}
    rules.push({selectors:prelude.split(',').map(one=>one.trim()),decls,within});
   }
   at=close;
  }
 })(0,src.length,[]);
 return rules;
}
const css=parseCss(await read('editor-runtime.css')),previewCss=parseCss(await read('editor-battle-preview.css'));
// Every value the sheet gives one property of one selector, with the at-rules each value stands under.
const given=(sheet,selector,property)=>sheet.filter(rule=>rule.selectors.includes(selector)&&property in rule.decls).map(rule=>({value:rule.decls[property],within:rule.within}));
const plain=(sheet,selector,property)=>given(sheet,selector,property).filter(one=>!one.within.length).map(one=>one.value);
// Answers the media queries these checks use for a window of the given size.
const windowOf=(width,height)=>query=>query.replace(/^@media\s*/,'').split(',').some(part=>[...part.matchAll(/\((min|max)-(width|height):\s*(\d+)px\)/g)]
 .every(([,bound,side,px])=>{const size=side==='width'?width:height;return bound==='min'?size>=+px:size<=+px;}));
// The values that reach a window of this size.
const inWindow=(sheet,selector,property,width,height)=>given(sheet,selector,property).filter(one=>one.within.every(windowOf(width,height))).map(one=>one.value);

test('the one-screen unit and pilot layout is used only where the stylesheet does not page the record',async()=>{
 // The stylesheet hides every part but the chosen one under this query, and the one-screen layout has no page buttons.
 const hidden=given(css,'.editor-data-panel:not([data-auto-pages]):not([data-page="extra"]) [data-editor-section="extra"]','display');
 assert.deepEqual(hidden,[{value:'none',within:[`@media ${PAGED_WINDOW}`]}],'the stylesheet pages the record under the query the layout script reads');
 for(const [width,height,desktop] of [[1280,560,false],[1280,600,false],[1280,650,false],[1280,719,false],[1280,720,true],[1440,900,true],[1099,900,false],[1100,720,true],[768,1024,false],[360,640,false]]){
  assert.equal(desktopRecordWindow(windowOf(width,height)),desktop,`${width}x${height}`);
  // Either the script lays the whole record out on one screen, or the stylesheet's paging applies: never neither.
  assert.notEqual(desktopRecordWindow(windowOf(width,height)),windowOf(width,height)(PAGED_WINDOW),`${width}x${height} has exactly one layout`);
 }
 // The layout script names that window once, so its two questions cannot drift apart.
 const source=await read('editor-layout.mjs');
 assert.equal(source.split('(max-height: 719px)').length-1,1);
});

test('boxes with nothing of their own to scroll pass a swipe on to the box behind them',()=>{
 for(const selector of ['.battle-preview-gallery','.battle-preview-picture-frame','#weaponAnimationPanel:has(.battle-preview):not([hidden])']){
  assert.ok(previewCss.some(rule=>rule.selectors.includes(selector)),selector);
  assert.deepEqual(given(previewCss,selector,'overscroll-behavior'),[]);
 }
 assert.ok(css.some(rule=>rule.selectors.includes('.scenario-roster-context')));
 assert.deepEqual(given(css,'.scenario-roster-context','overscroll-behavior'),[]);
});

test('modal dialogs keep a swipe from moving the page behind them',()=>{
 for(const selector of ['.save-editor-dialog','.carryover-dialog']){
  // The property only takes effect on a box that clips or scrolls.
  assert.deepEqual(plain(css,selector,'overflow'),['hidden']);
  assert.deepEqual(plain(css,selector,'overscroll-behavior'),['contain']);
 }
});

test('the save editor introduction scrolls although it is drawn as a panel',()=>{
 // The panel rule has the same weight as the introduction's own and comes later, so the scroll box needs a heavier selector.
 assert.deepEqual(plain(css,'.game-panel','overflow'),['clip']);
 assert.deepEqual(plain(css,'.game-panel.save-empty','overflow-y'),['auto']);
 assert.deepEqual(plain(css,'.save-empty','justify-content'),['safe center']);
});

test('page buttons keep a finger-sized width and their row scrolls sideways on an upright phone',()=>{
 for(const [width,height] of [[360,640],[360,762],[412,915]]){
  assert.deepEqual(inWindow(css,'.editor-page-switch','overflow-x',width,height),['auto'],`${width}x${height}`);
  const widths=inWindow(css,'.editor-page-button','min-width',width,height).map(value=>parseFloat(value));
  assert.ok(Math.max(...widths)>=44,`${width}x${height}`);
 }
 // A desktop window keeps buttons that share the row.
 assert.deepEqual(inWindow(css,'.editor-page-switch','overflow-x',1280,600),[]);
});

test('the tutorial scrolls in a small or short window and its picture keeps its width',()=>{
 for(const [width,height,scrolls] of [[360,640,true],[360,762,true],[412,915,true],[640,360,true],[762,360,true],[915,412,true],[1280,600,true],[1280,719,true],[768,1024,false],[1024,768,false],[1280,720,false],[1440,900,false]]){
  const name=`${width}x${height}`;
  assert.deepEqual(inWindow(css,'.user-guide-shell','overflow-y',width,height),scrolls?['auto']:[],name);
  // The picture takes its natural height there and may not be squeezed; elsewhere it takes the height left over.
  assert.deepEqual(inWindow(css,'.user-guide-shell > .user-guide-figure','flex',width,height),scrolls?['1 0 auto']:[],name);
  assert.equal(inWindow(css,'.user-guide-figure img','max-height',width,height).length,scrolls?1:0,name);
  assert.deepEqual(inWindow(css,'.user-guide-dialog','overscroll-behavior',width,height),scrolls?['contain']:[],name);
 }
});

test('a tutorial step, topic or view opens at its top however far the last one was scrolled',()=>{
 const doc=installFakeDom();loadHtml(doc,html);
 for(const id of ['userGuideRoute','userGuideTopic'])for(const option of doc.getElementById(id).options)option.value=option.getAttribute('value');
 doc.body.dataset.view='setup';
 const guide=createUserGuide(doc),byId=id=>doc.getElementById(id),shell=doc.querySelector('.user-guide-shell');
 guide.open();
 const after=act=>{shell.scrollTop=240;act();return shell.scrollTop;};
 assert.equal(after(()=>byId('userGuideNext').click()),0,'next');
 assert.equal(after(()=>byId('userGuidePrevious').click()),0,'previous');
 assert.equal(after(()=>doc.querySelector('[data-guide-step="2"]').click()),0,'step button');
 assert.equal(after(()=>{byId('userGuideTopic').value='spirits';byId('userGuideTopic').dispatchEvent({type:'change'});}),0,'topic');
 assert.equal(after(()=>byId('userGuideFullMode').click()),0,'full list');
 assert.equal(after(()=>byId('userGuideExampleMode').click()),0,'examples');
});

test('the pilot list count takes a line of its own where its two buttons leave it no room',()=>{
 // The count is never squeezed: it keeps its width in every list footer.
 assert.deepEqual(plain(css,'.record-actions .record-count','white-space'),['nowrap']);
 assert.deepEqual(given(css,'.record-actions .record-count','flex-shrink'),[]);
 const withBoth='.record-actions:has(#alicePilotToggle:not([hidden]))';
 const wrap=given(css,withBoth,'flex-wrap'),line=given(css,`${withBoth} .record-count`,'flex-basis');
 assert.equal(wrap.length,1);assert.equal(wrap[0].value,'wrap');
 assert.deepEqual(line.map(one=>one.value),['100%']);
 // Only in a narrow pane, and the pane the condition names is the pilot list.
 assert.match(wrap[0].within.join(' '),/^@container pilot-list \(max-width: \d+px\)$/);
 assert.deepEqual(line[0].within,wrap[0].within);
 assert.deepEqual(plain(css,'#pilotEditorPanel .record-pane','container-name'),['pilot-list']);
 assert.deepEqual(plain(css,'#pilotEditorPanel .record-pane','container-type'),['inline-size']);
});

test('a record note opened at the right end of its row is pulled back onto the screen',async()=>{
 const document=installFakeDom();loadHtml(document,html);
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
 // The stylesheet places the note by the offset the script sets.
 assert.equal(plain(css,'.notice-body','left').length,1);
 assert.match(plain(css,'.notice-body','left')[0],/^var\(--notice-shift,\s*0(px)?\)$/);
});
