// Fixed, reversible title edits. This changes only the user's authenticated
// graphic slots; it adds no resource, pointer, record or archive allocation.
import {FINAL_TITLE_LOGO_DATA as DATA} from './editor-title-logo-data.mjs?v=20261113-alicecopies1&h=d4ce02e4';
import {sha256Hex} from './sha256.mjs?v=20261113-alicecopies1&h=0962fecf';
import {base64UrlToBytes,bytesEqual as same} from './editor-bytes.mjs?v=20261113-alicecopies1&h=5af34060';

// Record 96 also contains the credits. The new Nightly changes only the
// spacing on line 3. Its compressed span is independent of the logo colour.
// Require the complete record hash before applying the reversible difference.
const SPACED_CREDITS='32114a0e80ea7da6a6f8cdac342e25d01934e1280eda3eb2d35e1f90fbc835e1';
function toggleSpacing(slot){
 const delta=base64UrlToBytes('s_7G9Mz61EXbLK7MmAD6iOzG9eD2_mgNreaY3bOXe3WIrCpDmaX7CIzdG7kZSkewkb2DmZMBC_pWa4p3FIZ97nL83TLXaA1RTHAgI4dR0LqYnyWtSTYWxe7JR7odlImpptWVszvu-xuQnklY-z3Bv11N2AcMcrOyM66d_IlZgq5NTAIPmjrIso7TXHCkzRTQZpt6o5WgVm96L7OuoqeiR8Nu0j8U4RWB8u9V9c9CnVyoFEfpo0ClJy8yOfmQb50k2x0Kcmx2Nz29YbcLFvIM3idk1ywsBlEUyv0_Vq9Ekdz8wS6JVxia0ANFXUcUyYggyXPmh5S2rSwuFLMyuqPNdKrkoiJoQok47FBen5lQi6UckbpuqqGsUREAHxrLT0eni_Azj8WjpF1wV6Kdg-8tMf5tAkVs-WtX98tatz8Sf4z0EYahzkGZbyCjhNWc2eEP8KQLfdgs0wXs-oww2mYqPlI9TPWXwquCs4JQkf4D4a3Wuvy2l62ONJ_WwrPmxDAT75XW28If9pj_0CqZI-ZWkhHHmZLdMjASzsUQomTif6caC1t-G2dSKEN-6rzFiX9oYBeNNiKZSiZ4d_fT2R80ZQMHQkgAPR7CM11pHXPXSXpWQtc0VFknR6vNvjwg6RSDbrlSUnkJRAmUIsB13uSw7tyRMWs4FQl9lP0Tz5DBta2yd_UQrwlXY8J1gQrdDVCgIHim86LLopnM4W-sqjuR_ixBvfKcOuPDRuq4l9-BmQwWaiKSg4sr-fi9VtB4aNiF838viS_ilRAXifNZS0B0rOIImmmmgau8O94Aell74Bo0ewDElFAwALBpzFAC5TT_mBAT_MQcJTPFNc121-T0koH30tsWogaXQlQxzT4yZbble4VQHbx2vxl2TiVN3AMB5u5wyDplie8aFn2AWt3ACGb6VXfy2vQVcxK-5xFl-NuIB9CkGueRX2ynT0_8UZdBF_oxH5LYTHj90uS6LGrey-WDpd1eTCNyPB-wBT2hkt-hw4p5PUOjVBRDV49kw0UtAb4VycrpjkhAFrD8fSuA7_k-k-VODlSbJsJtM5du2G7oNc2Vw7-URdo5VOuvXL_ytdumZ4zzWkeo-PCVsdw6rP6i_47fLvc71ik9qn-2AS1AXQxlKBfH-zGdbrQZ4ok2EQBAp6dbfuZVR0SF9Nr9xF_Ucqsw3kVic8sSfrNMUFDu5MyAdIu0RVKU24rmvj9xAADB91VukNXcKiZOvdUIcJMA1Ifiv5pNcRY9cBaNsmmQj1VeJ7wXYR8A4HBhzdq6nx2tk2B16SEpUTurCx113ylUv7JMO7EKHW3qbRmvO7MWYByfbXqAjqdzd-2aAuZogiYQ_bur6uVAwA8yGwSaBHE4GZ37iTh8t0BZoufV0xPa5py2zEt_AAcHpQAAedozEvqPnlDqBrfhB3AXwF4d');
 for(let i=0;i<delta.length;i++)slot[1534+i]^=delta[i];
}
function invalid(){const e=Error('완결편 타이틀의 원본 또는 보정 데이터가 일치하지 않습니다.');e.code='EDITOR_TITLE_LOGO_INVALID';throw e;}
function slots(bytes){
 if(!(bytes instanceof Uint8Array)||bytes.length<1208||bytes.length>4*1024*1024)return null;
 const v=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength),table=v.getUint32(0);
 if(![151*8,160*8].includes(table))return null;
 const result=[];
 for(const spec of DATA.records){
  const cell=spec.bank*8,start=cell+v.getUint32(cell),end=cell+4+v.getUint32(cell+4);
  if(start<table||end>bytes.length||end-start!==spec.length)return null;
  result.push({spec,start,end,hash:sha256Hex(bytes.subarray(start,end))});
 }
 if(result[0].end!==result[1].start)return null;
 return result;
}
export function inspectFinalTitleLogo(bytes){
 const rows=slots(bytes);if(!rows)return null;
 for(const state of ['original','purple','red']){
  if(rows.every(({spec,hash})=>state==='original'?hash===spec.originalSha256:
   hash===(spec.shared??spec.variants[state]).sha256||spec.bank===96&&hash===SPACED_CREDITS))
   return Object.freeze({state,shape:state==='original'?'original':'straight'});
 }
 return null;
}
function xorSlot(bytes,spec,state){
 if(state==='original')return;
 const encoded=(spec.shared??spec.variants[state]).xor;
 const stream=base64UrlToBytes(encoded);let at=0,end=0;
 function number(){let n=0,shift=0;for(let i=0;i<4;i++){if(at>=stream.length)invalid();const b=stream[at++];n+=(b&127)*2**shift;if(!(b&128))return n;shift+=7;}invalid();}
 while(at<stream.length){
  const start=end+number(),length=number();end=start+length;
  if(!length||end>bytes.length||at+length>stream.length)invalid();
  for(let i=0;i<length;i++){const b=stream[at++];if(!b)invalid();bytes[start+i]^=b;}
 }
}
export function setFinalTitleLogo(bytes,state,{nightly=false}={}){
 if(!['original','purple','red'].includes(state))invalid();
 const before=inspectFinalTitleLogo(bytes);if(!before)invalid();
 if(before.state===state)return bytes;
 const out=new Uint8Array(bytes),rows=slots(out);
 for(const {spec,start,end,hash}of rows){
  const slot=out.subarray(start,end),spaced=spec.bank===96&&hash===SPACED_CREDITS;
  if(spaced)toggleSpacing(slot);
  xorSlot(slot,spec,before.state);
  if(sha256Hex(slot)!==spec.originalSha256)invalid();
  xorSlot(slot,spec,state);
  if(spec.bank===96&&state!=='original'&&(spaced||nightly)){
   toggleSpacing(slot);
   if(sha256Hex(slot)!==SPACED_CREDITS)invalid();
  }
 }
 if(inspectFinalTitleLogo(out)?.state!==state)invalid();
 // Pointer table and every byte outside the two fixed allocations stay exact.
 if(!same(out.subarray(0,rows[0].start),bytes.subarray(0,rows[0].start))
  ||!same(out.subarray(rows[1].end),bytes.subarray(rows[1].end)))invalid();
 return out;
}
export function campaignTitleLogo(bytes){return setFinalTitleLogo(bytes,'red');}
export function canonicalTitleLogo(bytes){return inspectFinalTitleLogo(bytes)?setFinalTitleLogo(bytes,'original'):bytes;}
