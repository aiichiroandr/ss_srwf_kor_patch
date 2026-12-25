// Glyph pools of the v0.4 discs. Metadata only: offsets, hashes and code
// numbers, no game bitmap. Every pool cell is blank on disc and no text, script,
// table or code of any of the four discs names it.
//
// These discs have no room behind their tables for a list of added glyphs, so
// the profile is `inline`: the pool cells themselves are the list. A pool cell
// that is not blank holds one bitmap of the bundled Hangul font, and blanking
// the pool must give back the atlas pinned here.
const ZERO='66687aadf862bd776c8fc18b8e9f8e20089714856ee233b3902a591d0d5f2925';
const CELLS='F326 F32B F334 F335 F343 F344 F346 F347 F34B F34E F34F F353 F35B F373 F376 F377 F37A F37F F383 F38E F38F F392 F39D F39F F3A3 F3A6 F3B0 F3B3 F3B9 F3BA F3BC F3C6 F3C8 F3CA';
// Syllables v0.4 drew itself. The name map of the editor does not know them, so
// without this list they would be drawn a second time into the pool.
const V04='F2EA꿨 F322벙 F327촛 F33B덟 F34D랖 F385꽂 F387껐 F38A花 F38D뼛 F393콧 F396텅 F39E툭 F3A5園 F3B7麗 F3B8\' F3BD퉈 F3C3퉜 F3CC틋 F3FD폈';
const LINKED='F339땡 F348톡 F355땐 F357똥 F358룽 F35A뵌 F35D뺐 F361삽 F363쐰 F366씹 F369앓 F36C왈 F36F쭙 F370켁 F371쾅 F372큽 F378킁 F386곽 F399텼 F3A1퉤 F3B6팸 F3C4햇 F3D3꽝 F3D5넨 F3D9륵';
const cells=Object.freeze(CELLS.split(' ').map(code=>Object.freeze({code,zero:true,sha256:ZERO})));
const known=list=>Object.freeze(list.split(' ').map(item=>Object.freeze({code:item.slice(0,4),unicode:item.slice(4)})));
const profile=(variant,baseSha256,atlasSha256,baselineEntries)=>Object.freeze({gameId:'srwf-final',variant,baseSha256,atlasOffset:321732,atlasBytes:90112,atlasSha256,inline:true,cells,baselineEntries});
const SOLO='8cfaf6d0c85ccbc02fc3b1474571be4e48429cf009aa02635b416527eb1fb0d7';
const F_LINKED='0639cc30bf2210dbfd05eeb4e16b02786efff9e3ba1355215991f87995a28d6c';
const linked=known(`${V04} ${LINKED}`);
export const NIGHTLY_GLYPH_PROFILES=Object.freeze([
 profile('nightly','c481e8ecab57981affd0926003dc599edd25b3b5453c2b5955eb67c5e1cc1b3e',SOLO,known(V04)),
 profile('nightly-linked','876304efaa1bb882f99ac31c3abb5e289fa6a5bcea0c7ec121f310bb252f8d9e',F_LINKED,linked),
 profile('nightly-linked-srw4','aaac6dc621a474a817fb7ab96c861c8144a6c57aa36c5a8b112cfda6060ec686',F_LINKED,linked),
]);
