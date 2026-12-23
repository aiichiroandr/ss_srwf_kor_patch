// Added glyphs on the v0.4 discs. Their fonts leave 34 cells blank; those cells
// are the pool and the list at once, so a glyph takes no table room.
import assert from 'node:assert/strict';
import test from 'node:test';
import {DISCS,asset,core,have,openDisc,reopen,requestFor,sessionOf,trust} from './helpers/nightly-golden.mjs';

const {createGlyphEditor,generateHangulGlyph,glyphPool,planGlyphAdditions,readGlyphAdditions}=await asset('editor-glyphs.mjs'),{NIGHTLY_GLYPH_PROFILES}=await asset('nightly-glyph-pools.mjs'),
 {sha256Hex}=await asset('sha256.mjs'),{FINAL_NAME_MAP}=await asset('editor-name-map.mjs'),preset=await asset('editor-preset.mjs');
const gameId='srwf-final',ZERO=sha256Hex(new Uint8Array(32)),shown=entries=>entries.map(entry=>entry.unicode).join('');

// A synthetic font of 2816 cells, three of them blank.
const AT=400,SIZE=2816*32,A='a'.repeat(64),B='b'.repeat(64),cell=code=>AT+(parseInt(code,16)-0xeb00)*32,FREE=['EC00','EC01','EC02'];
function fixture(){
 const source=new Uint8Array(AT+SIZE+50);new DataView(source.buffer).setInt32(144,AT-144);
 for(let i=0;i<SIZE;i++)source[AT+i]=i*7&255;
 for(const code of FREE)source.fill(0,cell(code),cell(code)+32);
 const profile=baseSha256=>({gameId,baseSha256,atlasOffset:AT,atlasBytes:SIZE,atlasSha256:sha256Hex(source.subarray(AT,AT+SIZE)),inline:true,
  cells:FREE.map(code=>({code,zero:true,sha256:ZERO})),baselineEntries:[{code:'EC09',unicode:'툭'}]});
 return {source,profile,tools:createGlyphEditor([profile(A)]),options:{gameId,baseSha256:A}};
}
test('inline glyphs take no room, come back from the pool cells and leave no trace',()=>{
 const {source,tools,options}=fixture(),{entries}=tools.planGlyphAdditions(source,['뷁 툭 힣'],{...options,glyphMap:new Map([['20',' ']])});
 assert.equal(shown(entries),'뷁힣');
 const out=tools.writeGlyphAdditions(source,entries,options).decoded;
 assert.equal(out.length,source.length);
 for(const read of [options,{gameId}]){
  const back=tools.readGlyphAdditions(out,read);
  assert.deepEqual(back.entries,entries);assert.deepEqual(back.decoded,source);assert.equal(back.baseSha256,A);assert.equal(back.glyphMap.get('EC09'),'툭');
 }
 assert.equal(tools.readGlyphAdditions(source,{gameId}).entries.length,0);
 assert.deepEqual(tools.writeGlyphAdditions(source,[],options).decoded,source);
});
test('two discs with one font share the pool, and the lookup names neither',()=>{
 const {source,profile}=fixture(),tools=createGlyphEditor([profile(A),profile(B)]),options={gameId,baseSha256:B},{entries}=tools.planGlyphAdditions(source,['뷁'],options);
 const out=tools.writeGlyphAdditions(source,entries,options).decoded,back=tools.readGlyphAdditions(out,{gameId});
 assert.equal(back.baseSha256,null);assert.deepEqual(back.entries,entries);
 assert.equal(tools.readGlyphAdditions(out,options).baseSha256,B);
});
test('foreign pictures, a changed font, repeated and look-alike syllables are refused',()=>{
 const {source,tools,options}=fixture(),change=edit=>{const out=source.slice();edit(out);return out;};
 assert.throws(()=>tools.readGlyphAdditions(change(out=>{out[cell('EC01')+3]=1;}),options),{code:'EDITOR_GLYPH_INVALID'});
 const other=change(out=>{out[cell('EC05')]^=1;});
 assert.throws(()=>tools.readGlyphAdditions(other,options),{code:'EDITOR_GLYPH_INVALID'});assert.equal(tools.readGlyphAdditions(other,{gameId}).glyphMap.size,0);
 assert.throws(()=>tools.readGlyphAdditions(change(out=>{for(const code of ['EC00','EC01'])out.set(generateHangulGlyph('뷁'),cell(code));}),options),{code:'EDITOR_GLYPH_INVALID'});
 // The bundled font draws these two alike, so only the first can be stored.
 assert.deepEqual(generateHangulGlyph('뚷'),generateHangulGlyph('띃'));
 assert.throws(()=>tools.planGlyphAdditions(source,['띃'],options),/뚷/);assert.equal(tools.planGlyphAdditions(source,['뚷'],options).entries.length,1);
 assert.throws(()=>tools.planGlyphAdditions(source,['뷁힣쫣뷹'],options),{code:'EDITOR_GLYPH_POOL_EXHAUSTED'});
});
test('every current v0.4 build has a pool of 34 blank cells outside the syllables it drew itself',()=>{
 assert.deepEqual(NIGHTLY_GLYPH_PROFILES.map(profile=>profile.baseSha256).sort(),Object.keys(trust.NIGHTLY_EDITOR_TARGETS).sort());
 for(const {cells,baselineEntries,inline} of NIGHTLY_GLYPH_PROFILES){
  const own=new Set(baselineEntries.map(entry=>entry.code));
  assert.ok(inline);assert.equal(cells.length,34);
  for(const item of cells)assert.ok(item.zero&&item.sha256===ZERO&&!own.has(item.code),item.code);
 }
});
test('glyphs of a preset are accepted from another pool of the same game',()=>{
 const {profile}=fixture(),identities=createGlyphEditor([profile(A),profile(B)]).glyphPoolIdentities(gameId),row=extra=>({recordIndex:1,name:'glyph',identity:identities.get(B),editable:true,characters:'',original:{characters:''},...extra});
 const file=preset.parsePreset(preset.serializePreset(preset.buildPreset({gameId,releaseId:null,createdAt:new Date()},{glyph:[{...row(),identity:identities.get(A),characters:'뷁'}]})),{gameId});
 const plan=glyphs=>preset.planPresetApplication(file,{gameId,glyphs,validateText:()=>({valid:true})}).items[0];
 assert.equal(plan([row({identityAliases:[identities.get(A)]})]).status,'apply');
 assert.equal(plan([row({identityAliases:[]})]).reason,'identity-missing');
});

const plan=(view,text)=>planGlyphAdditions(view.glyphSource,[text],{gameId,baseSha256:view.baseTargetSha256,glyphMap:FINAL_NAME_MAP,existingEntries:view.glyphEntries}).entries;
for(const name of DISCS)test(`${name}: added glyphs survive further edits, fill the pool and can be taken out again`,{skip:!have(name)},async()=>{
 const first=await openDisc(name),pool=glyphPool(first.view.glyphSource,{gameId,baseSha256:first.view.baseTargetSha256});
 const one=await reopen(await core.exportEditedImage(first.session,requestFor(sessionOf(first.view),{glyphEntries:plan(first.view,'뷁')}),{}));
 assert.equal(shown(one.view.glyphEntries),'뷁');assert.deepEqual(one.session.decoded,first.session.decoded);
 const known=new Set([...FINAL_NAME_MAP.values(),...first.view.glyphMap.values()]),more=[];
 for(let code=0xb000;more.length<pool.length;code+=37){const text=String.fromCharCode(code);if(!known.has(text)&&text!=='뷁')more.push(text);}
 assert.throws(()=>plan(one.view,more.join('')),{code:'EDITOR_GLYPH_POOL_EXHAUSTED'});
 const s=sessionOf(one.view),entries=plan(one.view,more.slice(1).join(''));s.units.find(row=>row.recordIndex===2).hp+=100;
 const full=await reopen(await core.exportEditedImage(one.session,requestFor(s,{glyphEntries:entries}),{}));
 assert.deepEqual(full.view.glyphEntries,entries);assert.equal(entries.length,34);assert.equal(full.session.statTables.synced,true);
 assert.equal(full.view.units.find(row=>row.recordIndex===2).hp,first.view.units.find(row=>row.recordIndex===2).hp+100);
 const back=sessionOf(full.view);back.units.find(row=>row.recordIndex===2).hp-=100;
 const last=await reopen(await core.exportEditedImage(full.session,requestFor(back,{glyphEntries:[]}),{}));
 assert.equal(last.view.glyphEntries.length,0);assert.deepEqual(last.session.storedDecoded,first.session.storedDecoded);
 const foreign=full.session.storedDecoded.slice();foreign[NIGHTLY_GLYPH_PROFILES[0].atlasOffset+(parseInt(entries[0].code,16)-0xeb00)*32+5]^=0x18;
 assert.throws(()=>readGlyphAdditions(foreign,{gameId}),{code:'EDITOR_GLYPH_INVALID'});
});
test('a glyph added on the standalone disc keeps its cell when F is linked',{skip:!have('solo','linked')},async()=>{
 const {planLinkedCarry}=await asset('nightly-linked-carry.mjs'),{SOLO_TERRAIN_BASE}=await asset('nightly-editor-profiles.mjs'),solo=await openDisc('solo'),linked=await openDisc('linked');
 const edited=await reopen(await core.exportEditedImage(solo.session,requestFor(sessionOf(solo.view),{glyphEntries:plan(solo.view,'뷁')}),{})),moved=planLinkedCarry(edited.view,linked.view,SOLO_TERRAIN_BASE);
 assert.deepEqual(moved.left,[]);
 assert.deepEqual((await reopen(await core.exportEditedImage(linked.session,moved.request,{}))).view.glyphEntries,edited.view.glyphEntries);
});
