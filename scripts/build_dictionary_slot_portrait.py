#!/usr/bin/env python3
"""Assemble the portrait chooser for the two protagonist slots at 0x2029FC80 (DIC S1, v0.4); no ROM input.

The person list always names the player's protagonist (pilot 303) and partner (302). The detail header 0x06086608
takes their voice actor and text from the choice in the game state (0x060B8570: +0x4D5/+0x4D6 for 303, +0x4D9/+0x4DA
for 302), but the portrait from the face field of the pilot record in RAM. That field is right for seven of the
eight protagonists. When the first one is the player's protagonist, record 303 is a plain copy of a template whose
face field is 0, the first portrait of FACE.BIN, so the page shows another character; the unpatched game does the
same. This routine reads the choice the header reads and passes the portrait of that protagonist, 0x131 + 2 * choice,
the one the 304..318 pages show. Both slots are computed the same way so that text and portrait cannot disagree.

EXEC literal 0x0608682C (file 0x8282C) calls it in place of 0x2029F500 and it always goes on to 0x2029F500, which
restores the name cells and draws. R0..R2 and, for 302/303 only, the portrait argument R7 are written."""
import argparse,struct
from pathlib import Path
p=argparse.ArgumentParser(description=__doc__,formatter_class=argparse.RawDescriptionHelpFormatter);p.add_argument('--out',type=Path,required=True);D=p.parse_args().out;D.mkdir(parents=True,exist_ok=True)
BASE=0x2029fc80
code=[('lit',0,0x060c63ea),0x6001,0x600d,0x4000,              # list cursor, x2
 ('lit',1,0x060c63f0),0x001d,0x600d,                           # r0 = list[cursor] = pilot id
 ('lit',1,302),0x3018,0xe101,0x3016,('bt','done'),             # r0 = id - 302; above 1: not a slot
 0x6203,('lit',1,0x060b8570),0x6112,                           # r2 = 0 (302) or 1 (303); r1 = game state
 ('lit',0,0x4d9),0x301c,0x4208,0x3028,                         # r0 = &state[0x4D9 - 4 * r2]
 0x6200,0x8401,                                                # r2 = first byte, r0 = second byte
 0x4001,0xc903,                                                # r0 = second >> 1 & 3
 0x4209,0x4209,0xe104,0x2219,0x202b,                           # r0 |= first >> 4 & 4
 0x4000,('lit',7,0x131),0x370c,                                # r7 = 0x131 + 2 * choice
 'done',('lit',0,0x2029f500),0x402b,0x0009]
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
  target=BASE+2*n+4*pool.index(c[2]);d=(target-((BASE+2*i+4)&~3))//4;assert 0<=d<=255;words.append(0xd000|c[1]<<8|d)
 else:
  d=labels[c[1]]-(i+2);assert c[0]=='bt' and 0<=d<128;words.append(0x8900|d)
out=b''.join(struct.pack('>H',w)for w in words)+b''.join(struct.pack('>I',v)for v in pool)
assert len(out)<=0x80,len(out)
(D/'slot-portrait.bin').write_bytes(out);print('slot portrait chooser:',len(out),'bytes')
