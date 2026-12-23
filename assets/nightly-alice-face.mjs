// ALICE's portrait on the standalone v0.4 disc, stored as on the F-linked one.
//
// v0.3 adds portrait 342 and moves a longer copy of the FACE.BIN address table
// to the end of TSR.BIN (2,744 bytes). v0.4 has 22 bytes left there. Portrait
// 343 needs no table entry of its own: the cells of number 343 are bytes 8..15
// of the table that follows (TSR root 3), and read as portrait addresses they
// name a fixed range of FACE.BIN. The archive is packed so that ALICE lies in
// exactly that range. The 342 stock streams are kept, only their order changes,
// so the table in TSR.BIN is rewritten in place and nothing grows.
import {ALICE_ART} from './editor-alice-art.mjs?v=20261113-alicecopies1&h=f90e44da';
import {ALICE_FACE_COPIES} from './editor-alice-face-copies.mjs?v=20261113-alicecopies1&h=c0e23222';
import {sha256Hex as hash} from './sha256.mjs?v=20261113-alicecopies1&h=0962fecf';
import {bytesEqual as same,dataView as view} from './editor-bytes.mjs?v=20261113-alicecopies1&h=5af34060';

const COUNT=342,HEADER=COUNT*8,START=175250,END=176598,BACKUP=173774,BACKUP_BYTES=1135;
const ROOT3_BYTES=1040,ROOT3_SHA256='fd470d38f95a631c37b1e01b88966a1c3534cabe373e69c97fc67035f7998fec';
const MAGIC=new TextEncoder().encode('ALCFACE1');
export const NIGHTLY_ALICE_FACE=Object.freeze({faceId:343,sha256:'30244c381bb2af514123c9b7c786166d95b6618240b566b8ebe2dcd40eff88ef'});
function invalid(message='v0.4용 ALICE 초상 파일이 확인된 형식과 다릅니다.'){throw Object.assign(Error(message),{code:'EDITOR_ALICE_INVALID'});}
const need=ok=>{if(!ok)invalid();};
function segment(bytes,id,count){
 const cell=id*8,v=view(bytes),start=cell+v.getInt32(cell),end=cell+4+v.getInt32(cell+4);
 need(start>=count*8&&start<end&&end<=bytes.length);return bytes.subarray(start,end);
}
// The original address table, as differences in base-128 digits: it lies in the
// gap in front of ALICE, so her portrait can be taken out without a second BIN.
function packHeader(source){
 const v=view(source),out=[];let last=HEADER;
 const put=value=>{do{const digit=value%128;value=Math.floor(value/128);out.push(digit+(value?128:0));}while(value);};
 for(let id=0;id<COUNT;id++){
  const cell=id*8,start=cell+v.getInt32(cell),end=cell+4+v.getInt32(cell+4),step=start-last;
  need(start>=HEADER&&start<end&&end<=source.length);put(step>=0?step*2:-step*2-1);put(end-start);last=end;
 }
 return Uint8Array.from(out);
}
function originalHeader(carrier){
 const v=view(carrier),limit=BACKUP+16+BACKUP_BYTES,out=new Uint8Array(HEADER),w=view(out);let at=BACKUP+16,last=HEADER;
 need(same(carrier.subarray(BACKUP,BACKUP+8),MAGIC)&&v.getUint32(BACKUP+8)===BACKUP_BYTES&&v.getUint32(BACKUP+12)===HEADER);
 const get=()=>{let value=0,unit=1,digit;do{need(at<limit);digit=carrier[at++];value+=(digit&127)*unit;unit*=128;}while(digit&128);return value;};
 for(let id=0;id<COUNT;id++){const step=get(),start=last+(step%2?-(step+1)/2:step/2),end=start+get(),cell=id*8;need(start>=HEADER&&start<end);w.setInt32(cell,start-cell);w.setInt32(cell+4,end-cell-4);last=end;}
 need(at===limit);return out;
}
export function isNightlyAliceFace(bytes){return bytes instanceof Uint8Array&&bytes.length===ALICE_ART.faceBytes&&hash(bytes)===NIGHTLY_ALICE_FACE.sha256;}
// `prepared` is the v0.3 archive with ALICE behind the 342 recompressed streams.
export function buildNightlyAliceFace(original,prepared){
 need(hash(original)===ALICE_ART.sourceFaceSha256&&hash(prepared)===ALICE_ART.faceSha256);
 const alice=segment(prepared,COUNT,COUNT+1),byContent=new Map();need(alice.length<=END-START);
 for(let id=0;id<COUNT;id++){const bytes=segment(prepared,id,COUNT+1),key=hash(bytes);byContent.set(key,{bytes,ids:[...(byContent.get(key)?.ids??[]),id]});}
 const [first,...records]=byContent.values(),room=BACKUP-HEADER-first.bytes.length;
 // Streams for the part in front of the backup: an exact subset sum.
 const from=new Int32Array(room+1).fill(-1),by=new Int16Array(room+1).fill(-1);from[0]=0;
 for(const [index,{bytes:{length}}] of records.entries())for(let sum=room;sum>=length;sum--)if(from[sum]<0&&from[sum-length]>=0){from[sum]=sum-length;by[sum]=index;}
 need(from[room]>=0);
 const front=new Set();for(let sum=room;sum;sum=from[sum])front.add(by[sum]);
 const out=new Uint8Array(original.length),v=view(out);
 const place=({bytes,ids},at)=>{out.set(bytes,at);for(const id of ids){v.setInt32(id*8,at-id*8);v.setInt32(id*8+4,at+bytes.length-id*8-4);}return at+bytes.length;};
 let left=place(first,HEADER),right=END;
 records.forEach((record,index)=>{if(front.has(index))left=place(record,left);else right=place(record,right);});
 const backup=packHeader(original);need(left===BACKUP&&right<=out.length&&backup.length===BACKUP_BYTES&&BACKUP+16+backup.length<=START);
 out.set(alice,START);out.set(MAGIC,BACKUP);v.setUint32(BACKUP+8,backup.length);v.setUint32(BACKUP+12,HEADER);out.set(backup,BACKUP+16);
 for(let id=0;id<COUNT;id++)need(same(segment(out,id,COUNT),segment(prepared,id,COUNT+1)));
 need(isNightlyAliceFace(out)&&same(originalHeader(out),original.subarray(0,HEADER)));return out;
}
// Puts the address table that belongs to the archive into TSR.BIN, or the
// original one back: root 2 and the three single entries v0.3 and v0.4 keep
// elsewhere. Both directions check what they replace.
function swapHeader(decoded,carrier,install){
 need(decoded instanceof Uint8Array&&decoded.length>144&&isNightlyAliceFace(carrier));
 const v=view(decoded),[root2,root3,root4]=[2,3,4].map(index=>index*4+v.getInt32(index*4)),stock=originalHeader(carrier),packed=carrier.subarray(0,HEADER);
 const [from,to]=install?[stock,packed]:[packed,stock],cell=(bytes,id)=>bytes.subarray(id*8,id*8+8);
 need(root2>=144&&root3===root2+HEADER&&root4===root3+ROOT3_BYTES&&root4<=decoded.length&&hash(decoded.subarray(root3,root4))===ROOT3_SHA256&&same(decoded.subarray(root2,root3),from));
 const out=decoded.slice();out.set(to,root2);
 for(const {id,at} of ALICE_FACE_COPIES){need(same(decoded.subarray(at,at+8),cell(from,id)));out.set(cell(to,id),at);}
 return out;
}
export const installNightlyAliceHeader=(decoded,carrier)=>swapHeader(decoded,carrier,true);
export const removeNightlyAliceHeader=(decoded,carrier)=>swapHeader(decoded,carrier,false);
