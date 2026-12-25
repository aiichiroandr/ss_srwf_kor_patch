// Block fingerprints of the originals and of every published BIN, for assets/pinned-images.mjs.
// They let the site prove a whole disc with the browser's own SHA-256, piece by piece, and put the CRC-32 of a saved
// disc together from the pieces that did not change. Only hashes and checksums are written, never disc bytes.
// usage: node scripts/build-pinned-images.cjs part NAME OUT.json --final DIR --f DIR [--image FILE]
//        node scripts/build-pinned-images.cjs join OUT.json [OUT.json …]   writes assets/pinned-images.mjs
//        node scripts/build-pinned-images.cjs masked NAME OUT.json --final DIR --f DIR [--image FILE]
//        node scripts/build-pinned-images.cjs join-masked OUT.json [OUT.json …]   writes assets/pinned-masked-blocks.mjs
// `masked` is for the personal images of a base: for every set of editable ranges a profile of that base is checked
// under, the hash of each block the ranges touch with those ranges cleared. Each set is first shown to give the
// profile's own hash of the whole disc, so that the blocks say exactly what that hash says.
// NAME is final-stock, f-stock, the id of a release in releases/ or, with --image, one of the v0.4 discs below (earlier-… for the build before).
const {createHash}=require('node:crypto');
const {openAsBlob,readdirSync,readFileSync,writeFileSync}=require('node:fs');
const {join}=require('node:path');
const {crc32}=require('node:zlib');

const ROOT=join(__dirname,'..'),BLOCK=4*1024*1024,[mode,...rest]=process.argv.slice(2);
const NIGHTLY={solo:'c481e8ecab57981affd0926003dc599edd25b3b5453c2b5955eb67c5e1cc1b3e',solo4:'857a5b99b0b1503927ad2afb42b23df26a97223c63d6d5c1b21c2160bd2c69d7',
 linked:'876304efaa1bb882f99ac31c3abb5e289fa6a5bcea0c7ec121f310bb252f8d9e',linked4:'aaac6dc621a474a817fb7ab96c861c8144a6c57aa36c5a8b112cfda6060ec686'};
// The builds of 24 December. Such a disc is what most people bring to be updated, so it is proven by its blocks too.
// (The first builds of 26 December were there for some hours only; such a disc is hashed whole.)
const EARLIER={'earlier-solo':'668ea93e92c84bf8e9c6a0a3426ced273bd441e0256138f9c4826aca954146f0','earlier-solo4':'712bc8d4a5d12952c311f4e621d62366b30ac3805e60221227fdb1ad16f5680e','earlier-linked':'2b93ba27b16cbbb23c8ee9bbe9aaea6a94170f35bd7945bade08b4f3237af004','earlier-linked4':'a6bb39f9222861587624d3bea62814b286dadc2d620a6d9b6633f7e387949a91'};
const release=id=>JSON.parse(readFileSync(join(ROOT,'releases',id+'.json'),'utf8'));
const option=key=>{const i=rest.indexOf(key);return i<0?null:rest[i+1];};
async function imageOf(name){
 const stock=async kind=>{const dir=option(kind==='final'?'--final':'--f');return new Blob(await Promise.all(readdirSync(dir).filter(n=>/\.bin$/i.test(n)).sort().map(n=>openAsBlob(join(dir,n)))));};
 let blob,expected;
 if(name==='final-stock'){blob=await stock('final');expected=release('srwf-final-20261005-v0-3-c').source.sha256;}
 else if(name==='f-stock'){blob=await stock('f');expected=release('srwf-f-20260928-v0-5-c').source.sha256;}
 else if(NIGHTLY[name]??EARLIER[name]){blob=await openAsBlob(option('--image'));expected=NIGHTLY[name]??EARLIER[name];}
 else{
  const m=release(name),v2=m.patch.format.endsWith('.v2'),core=await import(v2?'../assets/patch-core-v2.mjs':'../assets/patch-core.mjs');
  const descriptor={...(v2?{format:m.patch.format}:{}),recordCount:m.patch.recordCount,bodyUncompressedSize:m.patch.bodyUncompressedSize,patchSize:m.patch.size,patchSha256:m.patch.sha256,sourceSize:m.source.size,sourceSha256:m.source.sha256,targetSize:m.target.size,targetSha256:m.target.sha256};
  const plan=await core[v2?'parsePatchV2':'parsePatch'](new Uint8Array(readFileSync(join(ROOT,m.patch.url.replace(/^\.?\//,'')))),descriptor),build=core.buildVerifiedPatchedBlobV2??core.buildVerifiedPatchedBlob;
  const made=await build(await stock(name.startsWith('srwf-f-')?'f':'final'),plan,{});blob=made.outputBlob??made.blob;expected=m.target.sha256;
 }
 return {blob,expected};
}
// Every set of ranges under which the site compares a personal image with this base, and the hash it expects.
async function rangeSets(sha256){
 const asset=name=>import('../assets/'+name),json=value=>JSON.stringify(value);
 const [{PRODUCTION_TRUST},{NIGHTLY_EDITOR_PROFILES},{aliceFaceMasks,aliceFaceRanges},{ALICE_ART},{ALICE_F_FACE_MASK_PINS,aliceFFaceMasks},{linkedRawMasks}]=await Promise.all(
  ['editor-core.mjs','nightly-editor-profiles.mjs','editor-alice.mjs','editor-alice-art.mjs','editor-alice-f-face-masks.mjs','nightly-linked-provenance.mjs'].map(asset));
 const face={extentLba:714,byteLength:ALICE_ART.faceBytes},sets=new Map(),add=(ranges,hash)=>{
  const key=createHash('sha256').update(json(ranges)).digest('hex');
  if(sets.has(key)&&sets.get(key).hash!==hash)throw Error('two hashes for one set of ranges');
  sets.set(key,{ranges,hash});
 };
 for(const profile of [...PRODUCTION_TRUST.profiles,...NIGHTLY_EDITOR_PROFILES]){
  if(profile.baseTargetSha256!==sha256)continue;
  if(profile.nightly==='linked'){add(linkedRawMasks([...profile.files,profile.points.file]),profile.immutableDiscSha256);continue;}
  add(profile.rawMasks,profile.immutableDiscSha256);
  if(profile.aliceDiscSha256)add(aliceFaceRanges(profile.rawMasks,face),profile.aliceDiscSha256);
  const old=profile.gameId==='srwf-final'?aliceFaceMasks(profile,face):null;
  if(old)add(old.masks,old.expected);
  for(const pin of ALICE_F_FACE_MASK_PINS){const made=pin.baseSha256===sha256?aliceFFaceMasks(profile,pin):null;if(made)add(made.masks,made.expected);}
 }
 return sets;
}
async function masked(){
 const [name,out]=rest,{blob,expected}=await imageOf(name),sets=[...(await rangeSets(expected)).entries()].map(([key,set])=>({key,...set,whole:createHash('sha256'),first:0,blocks:[]}));
 const plain=createHash('sha256');
 for(let at=0;at<blob.size;at+=BLOCK){
  const bytes=new Uint8Array(await blob.slice(at,at+BLOCK).arrayBuffer()),end=at+bytes.length;plain.update(bytes);
  for(const set of sets){
   const {ranges}=set;while(set.first<ranges.length&&ranges[set.first][0]+ranges[set.first][1]<=at)set.first++;
   if(!(set.first<ranges.length&&ranges[set.first][0]<end)){set.whole.update(bytes);continue;}
   const copy=bytes.slice();
   for(let i=set.first;i<ranges.length&&ranges[i][0]<end;i++){const [start,length,mask]=ranges[i];for(let b=Math.max(start,at);b<Math.min(start+length,end);b++)copy[b-at]&=~mask;}
   set.whole.update(copy);set.blocks.push([at/BLOCK,createHash('sha256').update(copy).digest('base64url')]);
  }
 }
 if(plain.digest('hex')!==expected)throw Error(`${name} is not the published ${expected}`);
 for(const set of sets)if(set.whole.digest('hex')!==set.hash)throw Error(`${name}: ranges ${set.key} do not give the profile's hash ${set.hash}`);
 writeFileSync(out,JSON.stringify({sha256:expected,sets:Object.fromEntries(sets.map(({key,hash,blocks})=>[key,{hash,blocks}]))}));
 console.log(name,sets.length,'sets of ranges');
}
function joinMasked(){
 const rows=rest.map(f=>JSON.parse(readFileSync(f,'utf8'))).filter(row=>Object.keys(row.sets).length).sort((a,b)=>a.sha256<b.sha256?-1:1);
 writeFileSync(join(ROOT,'assets/pinned-masked-blocks.mjs'),`// Generated by scripts/build-pinned-images.cjs. Do not edit.
// For each published image and each set of editable ranges (named by the SHA-256 of their JSON): what the whole image
// hashes to with those ranges cleared, and the SHA-256 of every 4 MB block the ranges touch, cleared the same way.
export const PINNED_MASKED_BLOCKS=Object.freeze({
${rows.map(row=>` ${JSON.stringify(row.sha256)}:${JSON.stringify(row.sets)},`).join('\n')}
});
`);
 console.log(rows.length,'images');
}
async function part(){
 const [name,out]=rest,{blob,expected}=await imageOf(name);
 const whole=createHash('sha256'),hashes=[],sums=[];
 for(let at=0;at<blob.size;at+=BLOCK){const bytes=new Uint8Array(await blob.slice(at,at+BLOCK).arrayBuffer());whole.update(bytes);hashes.push(createHash('sha256').update(bytes).digest());const sum=Buffer.alloc(4);sum.writeUInt32BE(crc32(bytes));sums.push(sum);}
 const sha256=whole.digest('hex');if(sha256!==expected)throw Error(`${name}: ${sha256} is not the published ${expected}`);
 writeFileSync(out,JSON.stringify({name,size:blob.size,sha256,hashes:Buffer.concat(hashes).toString('base64url'),crcs:Buffer.concat(sums).toString('base64url')}));
 console.log(name,blob.size,sha256);
}
function joinParts(){
 const rows=rest.map(f=>JSON.parse(readFileSync(f,'utf8'))).sort((a,b)=>a.name<b.name?-1:1);
 writeFileSync(join(ROOT,'assets/pinned-images.mjs'),`// Generated by scripts/build-pinned-images.cjs. Do not edit.
// SHA-256 and CRC-32 of every 4 MB block of the originals and of the published BINs. No disc content.
export const PINNED_BLOCK_BYTES=${BLOCK};
export const PINNED_IMAGES=Object.freeze([
${rows.map(r=>` Object.freeze(${JSON.stringify(r)}),`).join('\n')}
]);
`);
 console.log(rows.length,'images');
}
const run={part,join:joinParts,masked,'join-masked':joinMasked}[mode];
if(!run)throw Error('part, join, masked or join-masked');
run();
