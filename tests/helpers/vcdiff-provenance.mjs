// Value/source provenance of single target bytes in a SRWFKP3 (v3/v3.1) Nightly package,
// shared by the disc-free package guards (nightly-spirit-patch, nightly-popup-cycle).
import assert from 'node:assert/strict';

// RFC 3284 default code table, as in assets/patch-core-v3.mjs. Ops: 0 RUN, 1 ADD, 2 COPY.
const table=[[[0,0,0]]];
for(let i=0;i<=17;i++)table.push([[1,i,0]]);
for(let m=0;m<9;m++)for(let i=0;i<=15;i++)table.push([[2,i?i+3:0,m]]);
for(let m=0;m<9;m++)for(let a=1;a<=4;a++)for(let c=4;c<=(m<6?6:4);c++)table.push([[1,a,0],[2,c,m]]);
for(let m=0;m<9;m++)table.push([[2,4,m],[1,1,0]]);

function reader(b,i=0){
 return {
  get at(){return i;},
  get left(){return b.length-i;},
  byte(){assert.ok(i<b.length,'VCDIFF truncated');return b[i++];},
  take(n){assert.ok(i+n<=b.length,'VCDIFF truncated');return b.subarray(i,(i+=n));},
  int(){let n=0;for(let k=0;k<5;k++){const x=this.byte();n=n*128+(x&127);if(x<128)return n;}assert.fail('VCDIFF integer');},
 };
}

export function parsePackage(bytes){
 assert.equal(new TextDecoder().decode(bytes.subarray(0,8)),'SRWFKP3\0');
 const n=new DataView(bytes.buffer,bytes.byteOffset+8,4).getUint32(0);
 return {header:JSON.parse(new TextDecoder().decode(bytes.subarray(12,12+n))),body:bytes.subarray(12+n)};
}

// Decodes the window that holds target offset `at`. For every byte of it returns
// value (0..255 when it comes from ADD/RUN data, else -1) and source (absolute
// VCDIFF source offset when it comes from a source COPY, else -1).
export function provenance(body,at){
 const r=reader(body);
 assert.deepEqual([...r.take(5)],[0xd6,0xc3,0xc4,0,0],'VCDIFF header with secondary/app data');
 for(let start=0;r.left;){
  const ind=r.byte();
  assert.ok([0,1,4,5].includes(ind),`window indicator ${ind} (VCD_TARGET is not supported here)`);
  const baseSize=ind&1?r.int():0, base=ind&1?r.int():0;
  const x=reader(r.take(r.int())), size=x.int();
  if(at>=start+size){start+=size;continue;}
  assert.equal(x.byte(),0,'compressed VCDIFF sections');
  const dl=x.int(),il=x.int(),al=x.int();if(ind&4)x.take(4);
  const d=reader(x.take(dl)),c=reader(x.take(il)),a=reader(x.take(al));
  assert.equal(x.left,0);
  const value=new Int16Array(size).fill(-1), source=new Float64Array(size).fill(-1);
  const near=[0,0,0,0],same=new Array(768).fill(0);let slot=0,p=0;
  while(c.left)for(const [op,fixed,mode] of table[c.byte()]){
   const k=fixed||c.int();
   assert.ok(p+k<=size,'instruction past window');
   if(op===2){
    const here=baseSize+p, v=mode>=6?same[(mode-6)*256+a.byte()]:a.int();
    const from=mode===0||mode>=6?v:mode===1?here-v:near[mode-2]+v;
    near[slot]=from;slot=(slot+1)%4;same[from%768]=from;
    for(let j=0;j<k;j++){
     const f=from+j;
     if(f<baseSize)source[p+j]=base+f;
     else{const t=f-baseSize;assert.ok(t<p+j,'target COPY reads ahead');value[p+j]=value[t];source[p+j]=source[t];}
    }
   }else if(op===1)d.take(k).forEach((v,j)=>{value[p+j]=v;});
   else value.fill(d.byte(),p,p+k);
   p+=k;
  }
  assert.equal(p,size);assert.equal(d.left+a.left,0);
  return {start,value,source,baseSize,base};
 }
 assert.fail(`no window holds target offset ${at}`);
}
