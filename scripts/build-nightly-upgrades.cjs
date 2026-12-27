#!/usr/bin/env node
// Builds the four patches that move an older v0.4 disc up to the newest build
// of its own kind, and their index assets/nightly-upgrades.mjs.
//
//   node --no-maglev scripts/build-nightly-upgrades.cjs --new <BIN or folder>... --old <BIN or folder>... [--fresh] [--check]
//
// For a release, --new names the unedited discs of the new build (standalone
// and F-linked, each with and without the Fourth units) and --old those of the
// outgoing build. Positions where still older builds differ come from the
// patches in the repository, so no other disc is needed; without the disc those
// patches lead to, nothing is written. --fresh ignores the patches and needs
// every older build. The first three F-linked builds had no editor and are not
// covered (BUILDS_WITHOUT_UPDATE in nightly-linked-trust.mjs). The new hashes
// must be listed first in nightly-solo-cue.mjs, nightly-linked-trust.mjs and
// nightly-srw4-profile.mjs, and all discs in nightly-build-digests.mjs. The
// discs stay outside the repository.
//
// A patch holds the newest bytes at those positions and nothing else. Packed
// files are compared unpacked, bytes that stand elsewhere in the older disc are
// listed as copies, and sector checksums are left out (nightly-old-upgrade.mjs).
const {openAsBlob,existsSync,readFileSync,readdirSync,statSync,writeFileSync}=require('node:fs');
const {createHash}=require('node:crypto'),{deflateSync}=require('node:zlib');
const {join,resolve}=require('node:path'),{pathToFileURL}=require('node:url');

const root=resolve(__dirname,'..'),index=join(root,'assets/nightly-upgrades.mjs');
// One module instance per file: use the query strings the site itself uses.
const source=['nightly-main-editor.mjs','nightly-migration.mjs','nightly-old-upgrade.mjs','nightly-linked-scenario.mjs'].map(name=>readFileSync(join(root,'assets',name),'utf8')).join('');
const load=name=>import(pathToFileURL(join(root,'assets',name)).href+(source.match(new RegExp(`\\./${name.replaceAll('.','\\.')}(\\?[^'"]*)`))?.[1]??''));
const KINDS=['solo','solo4','linked','linked4'],SECTOR=2352,HEAD=16,DATA=2048;
// Shorter stretches than this are chance: a few instructions or zero bytes.
const COPY=8,STEP=2048;
const sha=bytes=>createHash('sha256').update(bytes).digest('hex');
const hashOf=async blob=>{const hash=createHash('sha256');for(let at=0;at<blob.size;at+=8<<20)hash.update(Buffer.from(await blob.slice(at,at+(8<<20)).arrayBuffer()));return hash.digest('hex');};
const patchUrl=kind=>`patches/srwf-final-v0-4-nightly-up-${kind}.srwfp`;

// ---- positions ----------------------------------------------------------
const runsOf=(hits,from=0)=>{const runs=[];for(let i=0,start=-1;i<=hits.length;i++){if(hits[i]){if(start<0)start=i;}else if(start>=0){runs.push([from+start,from+i]);start=-1;}}return runs;};
const mergeRanges=list=>{const out=[];for(const [from,to] of [...list].sort((a,b)=>a[0]-b[0])){const last=out.at(-1);if(last&&from<=last[1])last[1]=Math.max(last[1],to);else out.push([from,to]);}return out;};
// Stretches of the unpacked data that two packed streams describe with other
// tokens. Outside them the tokens are the same, whatever data they stand for.
function tokenRanges(left,right){
 const same=(a,b)=>a.at===b.at&&a.length===b.length&&a.kind===b.kind&&a.distance===b.distance,ranges=[];
 for(let i=0,j=0;i<left.length||j<right.length;){
  if(left[i]&&right[j]&&same(left[i],right[j])){i++;j++;continue;}
  const from=Math.min(left[i]?.at??Infinity,right[j]?.at??Infinity);
  while(i<left.length&&j<right.length&&!same(left[i],right[j])){if(left[i].at<=right[j].at)i++;else j++;}
  if(i<left.length&&j<right.length)ranges.push([from,right[j].at]);
  else{ranges.push([from,Infinity]);break;}
 }
 return ranges;
}
const number=(out,value)=>{for(;value>127;value=Math.floor(value/128))out.push(value%128|128);out.push(value);};
// The newest tokens inside `ranges`; runs of single bytes give their length.
function makeRecipe({tokens,lastFlag},ranges){
 const out=[];let at=0,i=0;
 for(const [from,to] of ranges){
  const items=[];
  while(i<tokens.length&&tokens[i].at<from)i++;
  const start=tokens[i]?.at??from;
  for(;i<tokens.length&&tokens[i].at<to;i++){
   const {kind,length,distance}=tokens[i],last=items.at(-1);
   if(!kind&&last?.kind===0)last.length++;else items.push({kind,length,distance});
   at=tokens[i].at+length;
  }
  if(!items.length)continue;
  number(out,start-(out.end??0));number(out,items.length);
  for(const {kind,length,distance} of items){number(out,length*4+kind);if(kind)number(out,distance);}
  out.end=at;
 }
 return Uint8Array.from([...out,lastFlag]);
}
function recipeRanges(recipe){
 const ranges=[];let pos=0,at=0;
 const get=()=>{let value=0,scale=1;for(;;scale*=128){const byte=recipe[pos++];value+=(byte&127)*scale;if(byte<128)return value;}};
 while(pos<recipe.length-1){
  const from=at+get();at=from;
  for(let count=get();count>0;count--){const code=get();if(code&3)get();at+=code>>>2;}
  ranges.push([from,at]);
 }
 return ranges;
}

// ---- one kind of disc ----------------------------------------------------
async function describe(disc,tools){
 const files=await tools.locateIsoFiles(disc,undefined,['TSR.BIN','KOM.PAC','SCEDATA.BIN']),{tsr,'kom.pac':kom,scedata}=files;
 const list=[{name:'TSR.BIN',at:tsr.extentLba*DATA,bytes:tsr.byteLength},{name:'KOM.PAC',at:kom.extentLba*DATA,bytes:Math.ceil(kom.byteLength/DATA)*DATA}];
 // The standalone disc keeps its scenarios in MODE2 sectors, which no build has
 // changed so far. A change there stops the comparison below.
 if(new Uint8Array(await disc.slice(scedata.extentLba*SECTOR,(scedata.extentLba+1)*SECTOR).arrayBuffer())[15]!==1)return list;
 const archive=tools.readScenarioArchive(await tools.readDiscData(disc,scedata.extentLba*DATA,scedata.byteLength),'srwf-final');
 for(const {start,end} of archive.bodies)list.push({name:'SCEDATA.BIN',at:scedata.extentLba*DATA+start,bytes:end-start});
 return list;
}
async function build(kind,disc,older,previous,tools){
 const list=await describe(disc,tools),count=disc.size/SECTOR,sectors=new Map(),read=(blob,lba)=>blob.slice(lba*SECTOR,(lba+STEP)*SECTOR).arrayBuffer().then(Buffer.from);
 const inTsr=lba=>lba>=tools.TSR.extentLba&&lba<tools.TSR.extentLba+tools.TSR.byteLength/DATA;
 const hitsAt=lba=>{let hits=sectors.get(lba);if(!hits)sectors.set(lba,hits=new Uint8Array(DATA));return hits;};
 // Packed files some older build stores otherwise; TSR.BIN always leads.
 const files=new Map([[list[0].at,{...list[0]}]]);
 for(const {at,bytes} of previous?.entry.files??[]){
  const known=list.find(file=>file.at===at&&file.bytes===bytes);
  if(!known)throw Error(`${kind}: a packed file moved since the last release`);
  files.set(at,{...known});
 }
 const discs=[];
 for(const {name,blob} of older){
  const changed=new Map();
  for(let lba=0;lba<count;lba+=STEP){
   const [now,then]=await Promise.all([read(disc,lba),read(blob,lba)]);
   if(now.equals(then))continue;
   for(let i=0;i*SECTOR<now.length;i++){
    if(inTsr(lba+i))continue;
    const a=now.subarray(i*SECTOR,(i+1)*SECTOR),b=then.subarray(i*SECTOR,(i+1)*SECTOR);
    if(a.equals(b))continue;
    const {head,from,to}=tools.upgradeSectorLayout(lba+i);
    if(!a.equals(tools.rebuildUpgradeSector(lba+i,a)))throw Error(`${kind}: sector ${lba+i} is not canonical`);
    const hits=Uint8Array.from({length:DATA},(_,k)=>a[head+k]===b[head+k]?0:1);
    if(hits.subarray(0,from).includes(1)||hits.subarray(to).includes(1))throw Error(`${kind}: change outside subtitle padding in sector ${lba+i}`);
    changed.set(lba+i,hits);
   }
  }
  for(const file of list)if(!files.has(file.at))for(let at=file.at;at<file.at+file.bytes;at++)if(changed.get(Math.floor(at/DATA))?.[at%DATA]){files.set(file.at,{...file});break;}
  discs.push({name,blob,changed});
 }
 const packed=[...files.values()].sort((a,b)=>a.at-b.at),covered=at=>packed.some(file=>at>=file.at&&at<file.at+file.bytes);
 for(const {changed} of discs)for(const [lba,hits] of changed)hits.forEach((hit,i)=>{if(hit&&!covered(lba*DATA+i))hitsAt(lba)[i]=1;});
 let size=disc.size;
 for(const file of packed){
  const opened=await tools.openPacked(disc,file);
  Object.assign(file,{opened,unpacked:opened.output.length,start:size,hits:new Uint8Array(opened.output.length),ranges:[],sha256:sha(await tools.readDiscData(disc,file.at,file.bytes))});size+=file.unpacked;
  for(const {blob} of discs){
   const {output,tokens}=await tools.openPacked(blob,file);
   for(let i=0;i<file.unpacked;i++)if(output[i]!==opened.output[i])file.hits[i]=1;
   file.ranges.push(...tokenRanges(tokens,opened.tokens));
  }
 }
 if(previous){
  // Where the outgoing build differed from its own past, this one does too.
  let start=previous.size;
  const parts=previous.entry.files.map(old=>{const part={start,length:old.unpacked,file:files.get(old.at),ranges:recipeRanges(Buffer.from(old.recipe,'base64'))};start+=old.unpacked;return part;});
  for(const {file,ranges} of parts)file.ranges.push(...ranges);
  for(const [offset,length] of previous.positions)for(let at=offset;at<offset+length;at++){
   if(at<previous.size){
    const lba=Math.floor(at/SECTOR),{head,from,to}=tools.upgradeSectorLayout(lba),inside=at%SECTOR-head;
    if(inside<from||inside>=to)throw Error(`${kind}: previous patch position out of bounds in sector ${lba}`);
    hitsAt(lba)[inside]=1;continue;
   }
   const part=parts.find(item=>at<item.start+item.length);
   if(at-part.start<part.file.unpacked)part.file.hits[at-part.start]=1;
  }
 }
 const stretches=[];
 for(const [lba,hits] of [...sectors].sort((a,b)=>a[0]-b[0])){
  const start=lba*SECTOR+tools.upgradeSectorLayout(lba).head;
  const bytes=new Uint8Array(await disc.slice(start,start+DATA).arrayBuffer());
  stretches.push({start,bytes,hits});
 }
 const isPacked=lba=>packed.some(file=>(lba+1)*DATA>file.at&&lba*DATA<file.at+file.bytes);
 for(const {start,opened,hits} of packed)stretches.push({start,bytes:opened.output,hits});
 const copies=[],records=[],find=await copyFinder(disc,stretches,lba=>inTsr(lba)||isPacked(lba));
 for(const {start,bytes,hits} of stretches)for(const [from,to] of runsOf(hits)){
  for(let i=from;i<to;){
   const found=find(start+i),length=found?Math.min(found.end-start,to)-i:0;
   if(found){copies.push([start+i,found.from,length]);i+=length;continue;}
   const last=records.at(-1);
   if(last&&last[0]+last[1].length===start+i&&i>from)last[1].push(bytes[i]);else records.push([start+i,[bytes[i]]]);
   i++;
  }
 }
 const entry={files:packed.map(({name,at,bytes,unpacked,opened,ranges,sha256})=>({name,at,bytes,unpacked,sha256,recipe:Buffer.from(makeRecipe(opened,mergeRanges(ranges))).toString('base64')})),copies};
 return {entry,...await pack(disc,entry,records.map(([offset,bytes])=>[offset,Uint8Array.from(bytes)]),tools)};
}
// Finds, for a listed byte, the longest stretch around it that also stands at
// a place no older build changed.
async function copyFinder(disc,stretches,skip){
 const best=new Map(),windows=new Map(),starts=new Set(),flat=(b,i)=>{for(let k=1;k<COPY;k++)if(b[i+k]!==b[i])return false;return true;};
 const hash=(hi,lo)=>Math.imul(hi,0x9e3779b1)^Math.imul(lo,0x85ebca77),seen=new Uint8Array(1<<22);
 const word=(b,i)=>b[i]<<24|b[i+1]<<16|b[i+2]<<8|b[i+3];
 stretches.forEach(({bytes,hits},id)=>{
  let near=0;
  for(let i=0;i<bytes.length;i++){
   if(hits[i])near=i+1;
   const at=i-COPY+1;
   if(at<0||near<=at||flat(bytes,at))continue;
   const key=hash(word(bytes,at),word(bytes,at+4));
   (windows.get(key)??windows.set(key,[]).get(key)).push([id,at]);seen[key>>>10]=1;starts.add(id*2**24+at);
  }
 });
 const note=(id,from,to,source)=>{
  const {start,hits}=stretches[id];
  for(let i=from;i<to;i++)if(hits[i]&&(best.get(start+i)?.length??0)<to-from)best.set(start+i,{length:to-from,end:start+to,from:source+i-from});
 };
 // One repeated byte is found by its longest run.
 const fills=new Map();
 const scan=(b,low,high,origin)=>{
  if(high-low<COPY)return;
  let hi=word(b,low),lo=word(b,low+4);
  for(let j=low;;){
   if(hi===lo&&flat(b,j)){
    const value=b[j];let end=j+COPY;while(end<high&&b[end]===value)end++;
    if((fills.get(value)?.length??0)<end-j)fills.set(value,{length:end-j,from:origin+j});
    j=Math.max(j+1,end-COPY+1);if(j+COPY>high)return;hi=word(b,j);lo=word(b,j+4);continue;
   }
   const key=hash(hi,lo);
   if(seen[key>>>10])for(const [id,at] of windows.get(key)??[]){
    const text=stretches[id].bytes;let from=at,to=at+COPY,k=0;
    while(k<COPY&&text[at+k]===b[j+k])k++;
    // A match is measured once, from its first listed window.
    if(k<COPY||at>0&&j>low&&text[at-1]===b[j-1]&&starts.has(id*2**24+at-1))continue;
    while(from>0&&j-(at-from)>low&&text[from-1]===b[j-(at-from)-1])from--;
    while(to<text.length&&j+(to-at)<high&&text[to]===b[j+(to-at)])to++;
    note(id,from,to,origin+j-(at-from));
   }
   if(++j+COPY>high)return;
   hi=hi<<8|lo>>>24;lo=lo<<8|b[j+COPY-1];
  }
 };
 const hitsOf=new Map(stretches.filter(({start})=>start<disc.size).map(({start,hits})=>[Math.floor(start/SECTOR),hits]));
 const open=(b,offset,length,hits,origin)=>{let low=0;for(const [from,to] of hits?runsOf(hits):[]){scan(b,offset+low,offset+from,origin);low=to;}scan(b,offset+low,offset+length,origin);};
 for(let lba=0;lba*SECTOR<disc.size;lba+=STEP){
  const b=Buffer.from(await disc.slice(lba*SECTOR,(lba+STEP)*SECTOR).arrayBuffer());
  for(let i=0;i*SECTOR<b.length;i++)if(b[i*SECTOR+15]===1&&b[i*SECTOR+1]===255&&!skip(lba+i))open(b,i*SECTOR+HEAD,DATA,hitsOf.get(lba+i),lba*SECTOR);
 }
 for(const {start,bytes,hits} of stretches)if(start>=disc.size)open(bytes,0,bytes.length,hits,start);
 stretches.forEach(({bytes,hits},id)=>{
  for(let i=0;i<bytes.length;){
   let end=i+1;while(end<bytes.length&&bytes[end]===bytes[i])end++;
   const fill=fills.get(bytes[i]);
   if(end-i>=COPY&&fill)for(const [from,to] of runsOf(hits.subarray(i,end),i))if(to-from>=COPY)for(let at=from;at<to;at+=fill.length)note(id,at,Math.min(to,at+fill.length),fill.from);
   i=end;
  }
 });
 return offset=>best.get(offset);
}
async function pack(disc,entry,records,tools){
 const before=await tools.upgradeSource(disc,entry,records),after=await tools.upgradeSource(disc,{...entry,copies:[]},[]);
 const body=Buffer.concat(records.flatMap(([offset,bytes])=>{const head=Buffer.alloc(44);head.writeBigUInt64BE(BigInt(offset));head.writeUInt32BE(bytes.length,8);createHash('sha256').update(bytes.map(byte=>byte^255)).digest().copy(head,12);return [head,Buffer.from(bytes)];}));
 const head=Buffer.alloc(100),[from,to]=[await hashOf(before),await hashOf(after)];
 head.write('SRWFKP1\0','latin1');head.writeUInt32BE(records.length,8);head.writeBigUInt64BE(BigInt(before.size),12);head.writeBigUInt64BE(BigInt(after.size),20);head.writeBigUInt64BE(BigInt(body.length),28);head.write(from,36,'hex');head.write(to,68,'hex');
 const patch=Buffer.concat([head,deflateSync(body,{level:9})]);
 return {patch,changed:records.reduce((sum,[,bytes])=>sum+bytes.length,0),descriptor:{patchSize:patch.length,patchSha256:sha(patch),sourceSize:before.size,sourceSha256:from,targetSize:after.size,targetSha256:to,recordCount:records.length,bodyUncompressedSize:body.length}};
}

// ---- repository files ----------------------------------------------------
// Recipes are stored once: both F-linked kinds share the scenario files.
function render(kinds){
 const recipes=[...new Set(KINDS.flatMap(kind=>kinds[kind].files.map(({recipe})=>recipe)))],lists=[];
 const text=JSON.stringify({kinds:Object.fromEntries(KINDS.map(kind=>{
  const {target,patch,descriptor,files,copies}=kinds[kind];
  lists.push(files.map(file=>({...file,recipe:recipes.indexOf(file.recipe)})),copies);
  return [kind,{target,patch,descriptor,files:`#${lists.length-2}`,copies:`#${lists.length-1}`}];
 })),recipes},null,1).replace(/"#(\d+)"/g,(_,i)=>JSON.stringify(lists[i]));
 return `// Generated by scripts/build-nightly-upgrades.cjs. Do not edit.
// One patch per kind of disc, from every older v0.4 build that had an editor to
// the newest one.
// Positions, lengths and hashes only: the changed bytes are in the patches.
export const NIGHTLY_UPGRADES=Object.freeze(${text});
`;
}
// What a patch says about itself: every place some older build differs.
async function readPatch(entry,bytes,tools){
 const {records}=await tools.parsePatch(new Uint8Array(bytes),entry.descriptor);
 return {entry,size:entry.descriptor.sourceSize-entry.files.reduce((sum,file)=>sum+file.unpacked,0),
  positions:[...records.map(({offset,length})=>[offset,length]),...entry.copies.map(([to,,length])=>[to,length])]};
}
async function previousOf(kind,tools){
 const path=join(root,patchUrl(kind));
 if(!existsSync(index)||!existsSync(path))throw Error('No earlier patches in the repository: use --fresh with every older build.');
 const {NIGHTLY_UPGRADES}=await load('nightly-upgrades.mjs');
 return readPatch(tools.upgradeEntry(NIGHTLY_UPGRADES,kind),readFileSync(path),tools);
}
async function loadTools(){
 const [core,archive,upgrade,{SOLO},{parsePatch}]=await Promise.all(['editor-core.mjs','editor-scenario-archive.mjs','nightly-old-upgrade.mjs','nightly-solo-build.mjs','patch-core.mjs'].map(load));
 return {...core,...archive,...upgrade,SOLO,parsePatch};
}
// Builds the new patches must start from and that were not given: every older one
// for --fresh, otherwise the one the patches in the repository lead to.
function missingOlder(kind,{target,previous,given,builds}){
 const wanted=previous?[previous.entry.target]:builds.filter(build=>build.kind===kind).map(({sha256})=>sha256);
 return wanted.filter(sha256=>sha256!==target&&!given.includes(sha256));
}
async function main(args){
 const check=args.includes('--check'),fresh=args.includes('--fresh'),named={new:[],old:[]};let at=null;
 for(const arg of args){if(arg==='--new'||arg==='--old')at=arg.slice(2);else if(!arg.startsWith('--')&&at)named[at].push(...statSync(arg).isDirectory()?readdirSync(arg).filter(name=>/\.bin$/i.test(name)).sort().map(name=>join(arg,name)):[arg]);}
 if(!named.new.length){console.error('usage: build-nightly-upgrades.cjs --new <BIN or folder>... --old <BIN or folder>... [--fresh] [--check]');process.exitCode=2;return;}
 const [tools,profile,{NIGHTLY},{NIGHTLY_BUILDS},{BUILDS_WITHOUT_UPDATE}]=await Promise.all([loadTools(),...['nightly-srw4-profile.mjs','nightly-build.mjs','nightly-build-digests.mjs','nightly-linked-trust.mjs'].map(load)]);
 const builds=NIGHTLY_BUILDS.filter(({sha256})=>!BUILDS_WITHOUT_UPDATE.includes(sha256)).map(({sha256,solo})=>({sha256,kind:tools.nightlyKind(solo,Boolean(profile.nightlySrw4Installed(sha256)))}));
 const targets={solo:tools.SOLO.target.sha256,solo4:profile.SOLO_SRW4_HASH,linked:NIGHTLY.target.sha256,linked4:profile.LINKED_SRW4_HASH},discs={},older=Object.fromEntries(KINDS.map(kind=>[kind,[]]));
 for(const [role,paths] of Object.entries(named))for(const path of paths){
  const blob=await openAsBlob(path),sha256=await hashOf(blob),row=builds.find(item=>item.sha256===sha256);
  if(!row)throw Error(`${path} is no published v0.4 build the updates cover`);
  const {kind}=row;
  if(role==='old'){if(sha256!==targets[kind])older[kind].push({name:sha256.slice(0,8),sha256,blob});}
  else if(sha256===targets[kind])discs[kind]=blob;
  else throw Error(`${path} is not the newest ${kind} build`);
 }
 const entries={},patches={},earlier={};
 // Before any work: a patch made without these discs would fit none of them.
 for(const kind of KINDS){
  if(!discs[kind])throw Error(`The newest ${kind} disc is missing.`);
  earlier[kind]=fresh?null:await previousOf(kind,tools);
  const missing=missingOlder(kind,{target:targets[kind],previous:earlier[kind],given:older[kind].map(({sha256})=>sha256),builds});
  if(missing.length)throw Error(`${kind}: name the unedited disc of these builds with --old: ${missing.join(', ')}`);
 }
 for(const kind of KINDS){
  const {entry,patch,descriptor,changed}=await build(kind,discs[kind],older[kind],earlier[kind],tools);
  // The finished patch must take every disc given to the newest one.
  const full={...entry,descriptor};
  for(const {name,blob} of older[kind])if(await hashOf(await tools.upgradeNightlyDisc(blob,new Uint8Array(patch),full))!==targets[kind])throw Error(`${kind}: ${name} does not reach the newest build`);
  patches[kind]=patch;
  entries[kind]={target:targets[kind],patch:{url:patchUrl(kind),size:patch.length,sha256:descriptor.patchSha256,format:'srwf.sparse-byte-delta.v1'},descriptor,...entry};
  console.log(`${kind}: ${older[kind].length} older builds, ${descriptor.recordCount} records with ${changed} bytes, ${entry.copies.length} copies, ${entry.files.length} packed files, ${patch.length} bytes`);
 }
 const files=[[index,Buffer.from(render(entries))],...KINDS.map(kind=>[join(root,patchUrl(kind)),patches[kind]])];
 if(!check){for(const [path,bytes] of files)writeFileSync(path,bytes);console.log('wrote 4 patches and their index; the acceptance record needs the new hashes, once they are approved');}
 else{const stale=files.filter(([path,bytes])=>!existsSync(path)||!readFileSync(path).equals(bytes));if(stale.length){console.error(`stale: ${stale.map(([path])=>path.slice(root.length+1)).join(', ')}`);process.exitCode=1;}else console.log('the patches are current');}
}
module.exports={KINDS,build,loadTools,makeRecipe,missingOlder,patchUrl,readPatch,recipeRanges,render,tokenRanges};
if(require.main===module)main(process.argv.slice(2)).catch(error=>{console.error(error);process.exitCode=1;});
