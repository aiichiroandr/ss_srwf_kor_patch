#!/usr/bin/env python3
"""Assemble the person-list wrapper at 0x2029FC10 (DIC S1, v0.4); no ROM input.

The game builds the person list from its own catalog (section S4) plus the two hero slots 303/302. The eight default
protagonists have finished entries (304..318, the odd ids repeat them) but the catalog never names them, so no save and no
unlock can list them. This wrapper runs the original list function, or the shipped ALICE wrapper, and appends the eight ids.

EXEC table cell 0x060BBFE0 (file 0xB7FE0): 0x2029FC10 = original list, 0x2029FC18 = list with ALICE.
An empty list stays empty, so the option menu keeps its own lock; the completion rate counts the catalog only. The list
buffer holds 511 ids. R8 and PR are saved; no registration bit is read or written."""
import argparse,struct
from pathlib import Path
p=argparse.ArgumentParser(description=__doc__,formatter_class=argparse.RawDescriptionHelpFormatter);p.add_argument('--out',type=Path,required=True);D=p.parse_args().out;D.mkdir(parents=True,exist_ok=True)
BASE=0x2029fc10
code=[('lit',0,0x06085b54),('bra','common'),0x0009,0x0009,   # entry, original list
 ('lit',0,0x2029f8c0),0x0009,                                 # entry + 8, list with ALICE
 'common',0x2f86,0x4f22,0x400b,0x0009,0x6803,                 # push r8,pr ; jsr @r0 ; r8 = result
 ('lit',1,0x060c63ec),0x6011,0x600d,0x2008,('bt','done'),     # r0 = count, 0: leave
 ('lit',2,502),0x3026,('bt','done'),                          # cmp/hi: no room for eight
 0x6303,0x4300,('lit',2,0x060c63f0),0x332c,                   # r3 = &list[count]
 0x7008,0x2101,                                               # count += 8
 0xe04c,0x4008,0xe208,                                        # r0 = 304, r2 = 8
 'loop',0x2301,0x7302,0x4210,('bf/s','loop'),0x7002,          # *r3++ = r0 ; r0 += 2
 'done',0x6083,0x4f26,0x000b,0x68f6]
labels={};n=0
for c in code:
 if isinstance(c,str):labels[c]=n
 else:n+=1
if n%2:code.append(0x0009);n+=1
words=[];pool=[]
for c in code:
 if isinstance(c,str):continue
 i=len(words)
 if isinstance(c,int):words.append(c)
 elif c[0]=='lit':
  if c[2] not in pool:pool.append(c[2])
  target=BASE+2*n+4*pool.index(c[2]);words.append(0xd000|c[1]<<8|(target-((BASE+2*i+4)&~3))//4)
 else:
  d=labels[c[1]]-(i+2);words.append({'bra':0xa000|d&0xfff,'bt':0x8900|d&255,'bf/s':0x8f00|d&255}[c[0]])
out=b''.join(struct.pack('>H',w)for w in words)+b''.join(struct.pack('>I',v)for v in pool)
assert labels['common']==6 and len(out)<=0x80,(labels,len(out))
(D/'hero-list.bin').write_bytes(out);print('hero list wrapper:',len(out),'bytes')
