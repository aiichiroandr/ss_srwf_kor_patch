import {locateIsoFiles,readCdUserExtent,rewriteCdUserExtent} from './editor-core.mjs?v=20261113-alicecopies1&h=7c93f4f5';
import {inspectFinalTitleLogo,setFinalTitleLogo} from './editor-title-logo.mjs?v=20261113-alicecopies1&h=968c6a9e';

// The frame colour of the corrected logo: red on the F-linked v0.4 disc, purple
// on v0.3 and on the standalone v0.4 disc. Both v0.4 discs ship corrected.
const correctedColor=nightly=>nightly==='linked'?'red':'purple';
async function readImage(blob,{gameId,signal,nightly=null}){
 if(gameId!=='srwf-final'||blob.size<8*1024*1024)return null;
 const file=(await locateIsoFiles(blob,signal,['EFFECT.BIN'])).effect;
 if(!file||file.byteLength<1208||file.byteLength>4*1024*1024)return null;
 const bytes=await readCdUserExtent(blob,file.extentLba,file.byteLength,{signal});
 const state=inspectFinalTitleLogo(bytes);
 // A v0.4 disc is either as shipped or switched off, never in the other colour.
 if(!state||nightly&&!['original',correctedColor(nightly)].includes(state.state))return null;
 return {file,bytes,state};
}
async function change(blob,options,color){
 const {signal}=options,image=await readImage(blob,options);
 if(!image||image.state.state===color)return Object.freeze({outputBlob:blob,changedSectors:[],titleLogo:image?{shape:color==='original'?'original':'straight',color}:null});
 const after=setFinalTitleLogo(image.bytes,color,options);
 const written=await rewriteCdUserExtent(blob,image.file,after,{signal});
 return Object.freeze({...written,titleLogo:Object.freeze({shape:color==='original'?'original':'straight',color})});
}
export async function inspectFinalTitleLogoImage(blob,options={}){const image=await readImage(blob,options);return image?{available:true,enabled:image.state.state!=='original',color:image.state.state}:{available:false,enabled:false};}
export function normalizeFinalTitleLogoImage(blob,options={}){return change(blob,options,'original');}
export function applyStandaloneFinalTitleLogoImage(blob,options={}){return change(blob,options,correctedColor(options.nightly));}
// The state the published disc has: original on v0.3, corrected on v0.4. The
// whole-disc hash of a personal image is taken over this form.
export function shippedFinalTitleLogoImage(blob,options={}){return change(blob,options,options.nightly?correctedColor(options.nightly):'original');}
// One file to write for a changed switch, or null when the disc already has it.
export async function planFinalTitleLogoImage(blob,{enabled,...options}){
 const image=await readImage(blob,options),color=enabled?correctedColor(options.nightly):'original';
 return image&&image.state.state!==color?Object.freeze({file:image.file,before:image.bytes,after:setFinalTitleLogo(image.bytes,color,options)}):null;
}
