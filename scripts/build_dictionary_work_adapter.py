#!/usr/bin/env python3
"""Assemble the person work-title adapter at 0x2029F200 (DIC S1); no ROM input.

EXEC literal 0x0608678C (file 0x8278C) calls it in place of the pointer resolver 0x06004CC8. Only the detail-header
call that returns to 0x0608666C is special: for the pilots 304..319 it answers the authored debut title at
0x2029F4E0; every other call goes on to 0x06004CC8 unchanged. R0 and R1 only."""
import argparse,struct
from pathlib import Path
p=argparse.ArgumentParser(description=__doc__);p.add_argument('--out',type=Path,required=True);D=p.parse_args().out;D.mkdir(parents=True,exist_ok=True)
code=[0x002a,          # sts pr,r0
 (1,0x0608666c),0x3010,0x8b0e, # cmp/eq r1,r0 ; bf native
 (0,0x060c63ea),0x6001,0x600d,0x4000, # list cursor, x2
 (1,0x060c63f0),0x001d,0x600d,        # list[cursor] = pilot id
 0x4009,0x4009,0xe113,0x3010,0x8b02,  # id>>4 == 19 (304..319)
 (0,0x2029f4e0),0x000b,0x0009,        # rts with the title
 (0,0x06004cc8),0x402b,0x0009]        # native resolver
pool=[c[1] for c in code if isinstance(c,tuple)];words=[];k=0
for i,c in enumerate(code):
 if isinstance(c,tuple):
  target=0x2029f200+2*len(code)+4*k;k+=1;pc=0x2029f200+2*i;words.append(0xd000|c[0]<<8|(target-((pc+4)&~3))//4)
 else:words.append(c)
assert len(code)%2==0
(D/'work-adapter.bin').write_bytes(b''.join(struct.pack('>H',w)for w in words)+b''.join(struct.pack('>I',v)for v in pool))
