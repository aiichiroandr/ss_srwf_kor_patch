#!/usr/bin/env node
// Regenerates assets/nightly-dictionary-data.mjs, the v0.4 dictionary helpers
// and texts.
//
//   python3 scripts/build_dictionary_additions.py --out <dir>
//   python3 scripts/build_dictionary_header_helpers.py --out <dir>
//   python3 scripts/build_dictionary_header_helpers.py --legacy --out <dir>/legacy
//   python3 scripts/build_dictionary_work_adapter.py --out <dir>
//   python3 scripts/build_dictionary_hero_list.py --out <dir>
//   python3 scripts/build_dictionary_slot_portrait.py --out <dir>
//   node --no-maglev scripts/build-nightly-dictionary-data.cjs <dir> <solo.bin> [--check]
//
// The output holds our own SH-2 helpers and Korean text. The disc only supplies
// the token lengths of two stock streams and the hashes that are pinned; it
// stays outside the repository.
const {openAsBlob,readFileSync,writeFileSync}=require('node:fs');
const {join,resolve}=require('node:path'),{pathToFileURL}=require('node:url');

const nativeFetch=globalThis.fetch;
globalThis.fetch=async(url,options)=>{const file=new URL(url);if(file.protocol!=='file:')return nativeFetch(url,options);file.search='';return new Response(readFileSync(file));};
const [folder,disc,...flags]=process.argv.slice(2);
if(!disc){console.error('usage: build-nightly-dictionary-data.cjs <helper folder> <solo.bin> [--check]');process.exit(2);}
const repo=name=>resolve(__dirname,'..',name),load=name=>import(pathToFileURL(repo(`assets/${name}`)).href),helper=name=>readFileSync(join(folder,name)),base64=bytes=>Buffer.from(bytes).toString('base64url');
const TEXT=JSON.parse(readFileSync(repo('docs/SRW4_DICTIONARY_TEXT.json'),'utf8'));
// Both sections keep the stock 61,602 bytes; ours follow, up to the end of the
// game's 64 KiB buffer at 0x20290000.
const RAM=0x20290000,TAIL=0xf0a2,SIZE=0xffdc,WINDOW=0x19000,STOCK_TITLES=0x2028c0c8;

(async()=>{
const {decodeFramedLz,locateIsoFiles,readCdUserExtent}=await load('editor-core.mjs'),{composeNightlyDictionaryWindow}=await load('nightly-dictionary.mjs'),
 {makeCompressionRecipe}=await load('editor-compression-recipe.mjs'),{encodeEditorText}=await load('editor-text-codec.mjs'),{sha256Hex}=await load('sha256.mjs');
// Dictionary text: 00 is a space, F6 a new line, FF the end. Capitals are wide.
const wide=text=>text.replace(/[A-Z]/g,letter=>String.fromCharCode(letter.charCodeAt(0)+0xfee0)).replaceAll('.','\uff0e');
const line=text=>text.split(' ').flatMap((word,at)=>[...(at?[0]:[]),...encodeEditorText(wide(word),{gameId:'srwf-final'}).subarray(0,-1)]);
const encode=text=>Uint8Array.from([...text.split('\n').flatMap((part,at)=>[...(at?[0xf6]:[]),...line(part)]),0xff]);
// Words per line, filled by hand to the 288 px page of the v0.4 font.
const LINES={alice:[6,7,7,5,3],'s-gundam':[6,5,6,6,3],'s-g-cruiser':[8,5,5,6,1],'ex-s-gundam':[7,6,4,5,4],'g-cruiser':[8,5,5,7,4],
 sirbine:[6,7,6,4],zwauss:[6,8,6,6,1],'blood-temple':[7,6,5,5]};
function page(text,key){
 const words=text.split(' '),lines=LINES[key].map(count=>words.splice(0,count).join(' '));
 if(words.length)throw Error(`lines of ${key}`);
 return encode(lines.join('\n'));
}
function section(){
 const bytes=new Uint8Array(SIZE),used=new Uint8Array(SIZE);
 // Returns the offset behind the data.
 const put=(at,data)=>{
  if(at<TAIL||at+data.length>SIZE||used.subarray(at,at+data.length).some(Boolean))throw Error(`0x${at.toString(16)} is taken`);
  bytes.set(data,at);used.fill(1,at,at+data.length);return at+data.length;
 };
 const word=(at,value)=>put(at,[value>>>24,value>>>16&255,value>>>8&255,value&255]);
 const segments=()=>{
  const out=[];
  for(let from=TAIL;from<SIZE;from++)if(used[from]){let to=from;while(used[to])to++;out.push([from,base64(bytes.subarray(from,to))]);from=to;}
  return out;
 };
 return {put,word,segments};
}
const HEROES=['레난제스 스타로드','이룸가르트 카자하라','헥토르 매디슨','어윈 도스틴','패트리샤 해크먼','그레이스 우리진','미나 라이클링','린 마오',
 '제스','이룸','헥토르','윈','패트','그레이스','미나','린'],DEBUT=encode('제4차 슈퍼로봇대전'),common=helper('common-code.bin');
function persons(){
 const {put,word,segments}=section();
 put(TAIL,[0xff]); // end mark of the pager's own buffer, as shipped
 put(0xf200,helper('work-adapter.bin'));put(0xf240,helper('name-helper.bin'));put(0xf500,helper('face-helper.bin'));
 let at=0xf440;
 HEROES.forEach((name,index)=>{word(0xf400+index*4,RAM+at);at=put(at,encode(name));});
 put(0xf4e0,DEBUT);put(0xf600,common);
 word(0xfa00,1);word(0xfa08,STOCK_TITLES);word(0xfa0c,RAM+0xfb00);
 at=put(put(put(0xfb00,encode(TEXT.works.sentinel)),encode(TEXT.works.dunbine)),DEBUT);
 word(0xfa10,RAM+at);put(at,page(TEXT.alice.text,'alice'));word(0xfa18,0xff);
 put(0xff80,helper('legacy/face-helper.bin'));
 return segments();
}
function robots(){
 const {put,word,segments}=section(),works={sentinel:0xfb00,blood:0xff10};
 put(0xf600,common);word(0xfa00,2);word(0xfa08,STOCK_TITLES);word(0xfa0c,RAM+works.sentinel);word(0xfa14,TEXT.units.length);word(0xfa18,304);
 works.dunbine=put(works.sentinel,encode(TEXT.works.sentinel));
 const last=put(put(works.dunbine,encode(TEXT.works.dunbine)),DEBUT); // the debut title is as shipped, nothing reads it here
 put(works.blood,encode(TEXT.works.blood));
 let at=0xf100;
 TEXT.units.forEach((unit,index)=>{
  const row=0xfa20+index*16;if(index===TEXT.units.length-1)at=last;
  word(row,unit.graphic);word(row+4,RAM+works[unit.work]);word(row+8,RAM+at);at=put(at,page(unit.text,unit.preset));
 });
 return segments();
}

const blob=await openAsBlob(disc),{dic}=await locateIsoFiles(blob,undefined,['DIC.BIN']);
const plain=await readCdUserExtent(blob,dic.extentLba,WINDOW,{}),cells=new DataView(plain.buffer,plain.byteOffset);
const stream=index=>plain.subarray(cells.getUint32(index*8)+index*8,cells.getUint32(index*8+4)+index*8+4),raw=index=>decodeFramedLz(stream(index),0x10000).output;
const tokens=index=>{const {recipe,lastFlag}=makeCompressionRecipe(stream(index),raw(index));return [index,base64(recipe),lastFlag];};
const data={schema:'srwf.nightly-dictionary.v1',windowBytes:WINDOW,sectionBytes:SIZE,tailStart:TAIL,originalRaw:[0,1,2].map(index=>raw(index).length),
 persons:persons(),robots:robots(),heroList:[0xfc10,base64(helper('hero-list.bin'))],slotPortrait:[0xfc80,base64(helper('slot-portrait.bin'))],aliceVoice:base64(encode(TEXT.alice.voice)),stockTokens:[tokens(0),tokens(3)],
 // plain = standalone disc, shipped = F-linked disc, heroes = either with the switch on,
 // listed = either with the switch as first published (the list wrapper alone).
 windows:{plain:sha256Hex(plain),shipped:'612c0a8dc2c90a523e329e64773e0a0884f16df14e6a68438f137a2c6a382d6b',listed:'dc2ae9d044b7cc7a4a717fc25483059b4ebd8af8eafa181e6ce2f7b8aad2f5af'}};
// Our own data has to turn the standalone window into the two published ones exactly.
for(const form of ['shipped','listed'])if(sha256Hex(await composeNightlyDictionaryWindow(plain,form,data))!==data.windows[form])throw Error(`the ${form} window was not reproduced`);
data.windows.heroes=sha256Hex(await composeNightlyDictionaryWindow(plain,'heroes',data));
const text=`// Generated by scripts/build-nightly-dictionary-data.cjs. Do not edit.
// Our own SH-2 helpers and Korean text in the v0.4 character codes, token
// lengths of two stock streams, offsets and hashes. No disc content.
export const NIGHTLY_DICTIONARY_DATA=Object.freeze(${JSON.stringify(data)});
`,output=repo('assets/nightly-dictionary-data.mjs');
if(flags.includes('--check')){
 if(readFileSync(output,'utf8')!==text){console.error('nightly-dictionary-data.mjs is stale');process.exit(1);}
 console.log('nightly-dictionary-data.mjs is current');
}else{writeFileSync(output,text);console.log(`wrote ${text.length} bytes`);}
})().catch(error=>{console.error(error);process.exit(1);});
