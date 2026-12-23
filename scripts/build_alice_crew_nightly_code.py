#!/usr/bin/env python3
"""Assemble the ALICE crew reconciler for the v0.4 discs (our own SH-2 code).

Same job as scripts/build_alice_crew_multi_code.py, written for v0.4:

* it runs in the free part of the resident C6B block instead of the IP slot,
  which v0.4 uses for its boot loader;
* v0.4 calls the hooked list builders many times per frame, so a pass that
  finds no crewed unit is remembered until the next frame (`seen`);
* the 128 one-byte pilot flags live in a fixed buffer in front of `seen`,
  not on the caller's stack.

No game code is contained: the original allocator, SP initialiser and the two
list builders are call targets only.

  build_alice_crew_nightly_code.py --module assets/nightly-alice-crew-code.mjs [--check]
  build_alice_crew_nightly_code.py --bin crew.bin --unit-ids 430,431,432,433
"""
import argparse, re, struct, sys
from pathlib import Path

BASE = 0x060DC4F0          # C6B.BIN + 0xB70
SEEN = 0x060DC8C0          # last word of the block; the 128 flags end here
SOURCE = r"""
; r1 = 0: called as the actor list builder, 1: as the pilot work builder.
actor:   mov.l r1,@-r15 | bra enter | mov #0,r1
pilot:   mov.l r1,@-r15 | mov #1,r1
enter:   mov.l r2,@-r15 | stc sr,r2 | mov.l r2,@-r15
; Nothing to do for the rest of a frame in which no crewed unit was found.
         mov.l frame,r2 | mov.w @r2,r2 | extu.w r2,r2 | add #1,r2
         mova seen,r0 | mov.l @r0,r0 | cmp/eq r0,r2 | bf full
         mov.l pilotwork,r0 | tst r1,r1 | bf quick | mov.l actorlist,r0
quick:   mov.l @r15+,r2 | ldc r2,sr | mov.l @r15+,r2 | jmp @r0 | mov.l @r15+,r1

full:    mov.l r3,@-r15 | mov.l r4,@-r15 | mov.l r5,@-r15 | mov.l r6,@-r15
         mov.l r7,@-r15 | mov.l r8,@-r15 | mov.l r9,@-r15 | mov.l r10,@-r15
         mov.l r11,@-r15 | mov.l r12,@-r15 | mov.l r13,@-r15 | mov.l r14,@-r15
         sts.l pr,@-r15 | sts.l mach,@-r15 | sts.l macl,@-r15
         mov r1,r13
; r14 = flags[128]: 1 rides a crewed unit, 2 has a co-pilot chain, 4 ALICE in use
         mova seen,r0 | mov #0,r2 | mov.l r2,@r0 | mov r0,r1 | mov #32,r7
clear:   dt r7 | bf/s clear | mov.l r2,@-r1
         mov r1,r14
; r12 = unit table (30 bytes a row), r11 = pilot table (12 bytes a row)
         mov.l units,r0 | mov.l @r0,r12 | tst r12,r12 | bf units_ok | bra leave | nop
units_ok: mov.l pilots,r0 | mov.l @r0,r11 | tst r11,r11 | bf pilots_ok | bra leave | nop
; r2 = smallest crewed unit number, r3 = largest minus smallest
pilots_ok: mova unit0,r0 | mov #-1,r2 | mov #0,r3 | mov #4,r7
bounds:  mov.l @r0+,r1 | tst r1,r1 | bt bounds_next | cmp/hs r2,r1 | bt upper | mov r1,r2
upper:   cmp/hs r1,r3 | bt bounds_next | mov r1,r3
bounds_next: dt r7 | bf bounds | sub r2,r3
         mov #0,r4 | mov #0,r5 | mov r12,r8 | mov #64,r9 | add #64,r9
unit:    mov.w @r8,r0 | sub r2,r0 | cmp/hi r3,r0 | bf in_range
unit_next: dt r9 | bf/s unit | add #30,r8 | bra unlink | nop
in_range: add r2,r0 | tst r0,r0 | bt unit_next
         mov.l unit0,r1 | cmp/eq r1,r0 | bt crewed
         mov.l unit1,r1 | cmp/eq r1,r0 | bt crewed
         mov.l unit2,r1 | cmp/eq r1,r0 | bt crewed
         mov.l unit3,r1 | cmp/eq r1,r0 | bf unit_next
; r4 counts crewed units and changed links, r5 the pilots to serve
crewed:  add #1,r4 | mov #16,r0 | mov.b @(r0,r8),r0 | cmp/eq #-1,r0 | bf unit_next
         mov.b @(15,r8),r0 | cmp/pz r0 | bf unit_next
         mov r0,r6 | mov r6,r10 | add r10,r10 | add r6,r10 | shll2 r10 | add r11,r10
         mov.w @r10,r0 | tst r0,r0 | bt unit_next | mov.l alice,r1 | cmp/eq r1,r0 | bt unit_next
         mov r14,r1 | add r6,r1 | mov.b @r1,r0 | or #1,r0 | mov.b r0,@r1 | add #1,r5 | mov #5,r7
; Follow the co-pilots of this pilot and see whether ALICE is already there.
chain:   mov.w @r10,r0 | mov.l alice,r1 | cmp/eq r1,r0 | bt owned
         mov r14,r1 | add r6,r1 | mov.b @r1,r0 | or #2,r0 | mov.b r0,@r1
         mov.b @(8,r10),r0 | cmp/pz r0 | bf unit_next
         mov r0,r6 | mov r6,r10 | add r10,r10 | add r6,r10 | shll2 r10 | add r11,r10
         dt r7 | bf chain | bra unit_next | nop
owned:   mov.b @(3,r10),r0 | tst #8,r0 | bt unit_next
         mov r14,r1 | add r6,r1 | mov.b @r1,r0 | or #4,r0 | mov.b r0,@r1 | bra unit_next | nop
; A pilot who left a crewed unit gives ALICE back; her row and SP stay.
unlink:  mov r11,r8 | mov r14,r10 | mov #64,r9 | add #64,r9
human:   mov.b @(8,r8),r0 | cmp/pz r0 | bt linked
human_next: add #1,r10 | dt r9 | bf/s human | add #12,r8 | bra remember | nop
linked:  mov r0,r6 | mov.b @r10,r0 | tst #2,r0 | bf human_next
         mov r6,r1 | add r1,r1 | add r6,r1 | shll2 r1 | add r11,r1
         mov.w @r1,r0 | mov.l alice,r6 | cmp/eq r6,r0 | bf human_next
         mov.b @(3,r1),r0 | tst #8,r0 | bt human_next
         mov.b @(8,r1),r0 | mov.b r0,@(8,r8) | bra human_next | add #1,r4
remember: tst r4,r4 | bf attach_all
         mov.l frame,r1 | mov.w @r1,r1 | extu.w r1,r1 | add #1,r1 | mova seen,r0 | mov.l r1,@r0
attach_all: tst r5,r5 | bt leave | mov r11,r8 | mov #0,r9
four:    mov r9,r0 | mov.l @(r0,r14),r0 | mov.l eachflag,r1 | tst r1,r0 | bf one
         add #48,r8 | add #4,r9 | mov r9,r0 | tst #128,r0 | bt four | bra leave | nop
one:     mov r9,r0 | mov.b @(r0,r14),r0 | tst #1,r0 | bf attach
one_next: add #12,r8 | add #1,r9 | mov r9,r0 | tst #3,r0 | bf one | tst #128,r0 | bt four
leave:   mov.l pilotwork,r0 | tst r13,r13 | bf restore | mov.l actorlist,r0
restore: lds.l @r15+,macl | lds.l @r15+,mach | lds.l @r15+,pr
         mov.l @r15+,r14 | mov.l @r15+,r13 | mov.l @r15+,r12 | mov.l @r15+,r11 | mov.l @r15+,r10
         mov.l @r15+,r9 | mov.l @r15+,r8 | mov.l @r15+,r7 | mov.l @r15+,r6 | mov.l @r15+,r5
         mov.l @r15+,r4 | mov.l @r15+,r3 | mov.l @r15+,r2 | ldc r2,sr | mov.l @r15+,r2
         jmp @r0 | mov.l @r15+,r1
; r12 = pilot in the seat, r10 = last row of the co-pilot chain
attach:  mov r8,r12 | mov r8,r10 | mov #5,r7
tail:    mov.w @r10,r0 | mov.l alice,r1 | cmp/eq r1,r0 | bt one_next
         mov.b @(8,r10),r0 | cmp/eq #-1,r0 | bt find_free | cmp/pz r0 | bf one_next
         mov r0,r6 | mov r6,r10 | add r10,r10 | add r6,r10 | shll2 r10 | add r11,r10
         dt r7 | bf tail | bra one_next | nop
; An ALICE row without a human is used again before a new one is made.
find_free: mov r11,r2 | mov #0,r6 | mov #64,r7 | add #64,r7 | mov.l alice,r3
free:    mov.w @r2,r0 | cmp/eq r3,r0 | bf free_next | mov.b @(3,r2),r0 | tst #8,r0 | bt free_next
         mov r6,r0 | mov.b @(r0,r14),r0 | tst #4,r0 | bt link
free_next: add #12,r2 | add #1,r6 | dt r7 | bf free
; New row: the pilot's level and route, full SP, the pilot's morale.
         mov.l alice,r4 | mov r12,r1 | add #2,r1 | mov.b @r1,r5 | extu.b r5,r5
         add #1,r1 | mov.b @r1,r6 | extu.b r6,r6 | shlr2 r6 | shlr2 r6 | mov #3,r0 | and r0,r6
         mov.l createpilot,r0 | jsr @r0 | nop
         extu.b r0,r6 | mov #-1,r3 | extu.b r3,r3 | cmp/eq r3,r6 | bt one_next
         mov r6,r2 | add r2,r2 | add r6,r2 | shll2 r2 | add r11,r2
         mov r12,r1 | add #3,r1 | mov.b @r1,r0 | and #240,r0 | or #8,r0
         mov r2,r1 | add #3,r1 | mov.b r0,@r1
         mov.l r6,@-r15 | mov.l r2,@-r15 | mov r6,r4 | mov.l fillsp,r0 | jsr @r0 | nop
         mov.l @r15+,r2 | mov.l @r15+,r6
         mov r12,r1 | add #9,r1 | mov.b @r1,r0 | mov r2,r1 | add #9,r1 | mov.b r0,@r1
link:    mov r2,r1 | add #8,r1 | mov #-1,r0 | mov.b r0,@r1
         mov r14,r1 | add r6,r1 | mov.b @r1,r0 | or #4,r0 | mov.b r0,@r1
         mov r10,r1 | add #8,r1 | mov.b r6,@r1 | bra one_next | nop

frame:       .long 0x060ffc22
units:       .long 0x060b8568
pilots:      .long 0x060b856c
unit0:       .long UNIT0
unit1:       .long UNIT1
unit2:       .long UNIT2
unit3:       .long UNIT3
alice:       .long 399
createpilot: .long 0x0602d7b4
fillsp:      .long 0x0602c840
actorlist:   .long 0x06053560
pilotwork:   .long 0x0602cbd0
eachflag:    .long 0x01010101
"""
R = r'r(\d+)'
# (pattern, function of the integer groups -> opcode)
FORMS = [(re.compile('^' + p + '$'), f) for p, f in [
 ('nop', lambda: 9), (f'jmp @{R}', lambda n: 0x402B | n << 8), (f'jsr @{R}', lambda n: 0x400B | n << 8),
 (f'mov {R},{R}', lambda m, n: 0x6003 | n << 8 | m << 4), (rf'mov #(-?\d+),{R}', lambda i, n: 0xE000 | n << 8 | s8(i)),
 (rf'add #(-?\d+),{R}', lambda i, n: 0x7000 | n << 8 | s8(i)), (f'add {R},{R}', lambda m, n: 0x300C | n << 8 | m << 4),
 (f'sub {R},{R}', lambda m, n: 0x3008 | n << 8 | m << 4), (f'and {R},{R}', lambda m, n: 0x2009 | n << 8 | m << 4),
 (f'tst {R},{R}', lambda m, n: 0x2008 | n << 8 | m << 4), (f'cmp/eq {R},{R}', lambda m, n: 0x3000 | n << 8 | m << 4),
 (f'cmp/hs {R},{R}', lambda m, n: 0x3002 | n << 8 | m << 4), (f'cmp/hi {R},{R}', lambda m, n: 0x3006 | n << 8 | m << 4),
 (f'cmp/pz {R}', lambda n: 0x4011 | n << 8), (r'cmp/eq #(-?\d+),r0', lambda i: 0x8800 | s8(i)),
 (r'tst #(\d+),r0', lambda i: 0xC800 | i), (r'and #(\d+),r0', lambda i: 0xC900 | i), (r'or #(\d+),r0', lambda i: 0xCB00 | i),
 (f'dt {R}', lambda n: 0x4010 | n << 8), (f'shll2 {R}', lambda n: 0x4008 | n << 8), (f'shlr2 {R}', lambda n: 0x4009 | n << 8),
 (f'extu.b {R},{R}', lambda m, n: 0x600C | n << 8 | m << 4), (f'extu.w {R},{R}', lambda m, n: 0x600D | n << 8 | m << 4),
 (f'stc sr,{R}', lambda n: 0x0002 | n << 8), (f'ldc {R},sr', lambda n: 0x400E | n << 8),
 (r'sts.l pr,@-r15', lambda: 0x4F22), (r'sts.l mach,@-r15', lambda: 0x4F02), (r'sts.l macl,@-r15', lambda: 0x4F12),
 (r'lds.l @r15\+,pr', lambda: 0x4F26), (r'lds.l @r15\+,mach', lambda: 0x4F06), (r'lds.l @r15\+,macl', lambda: 0x4F16),
 *[(rf'mov\.{k} @{R}\+,{R}', lambda m, n, c=c: 0x6004 | c | n << 8 | m << 4) for k, c in (('b', 0), ('w', 1), ('l', 2))],
 *[(rf'mov\.{k} {R},@-{R}', lambda m, n, c=c: 0x2004 | c | n << 8 | m << 4) for k, c in (('b', 0), ('w', 1), ('l', 2))],
 *[(rf'mov\.{k} @{R},{R}', lambda m, n, c=c: 0x6000 | c | n << 8 | m << 4) for k, c in (('b', 0), ('w', 1), ('l', 2))],
 *[(rf'mov\.{k} {R},@{R}', lambda m, n, c=c: 0x2000 | c | n << 8 | m << 4) for k, c in (('b', 0), ('w', 1), ('l', 2))],
 *[(rf'mov\.{k} @\(r0,{R}\),{R}', lambda m, n, c=c: 0x000C | c | n << 8 | m << 4) for k, c in (('b', 0), ('w', 1), ('l', 2))],
 (rf'mov\.b @\((\d+),{R}\),r0', lambda d, m: 0x8400 | m << 4 | u4(d)), (rf'mov\.b r0,@\((\d+),{R}\)', lambda d, n: 0x8000 | n << 4 | u4(d)),
]]
SHORT = {'bt': 0x8900, 'bf': 0x8B00, 'bt/s': 0x8D00, 'bf/s': 0x8F00}
def s8(value):
    if not -128 <= value <= 127: raise SystemExit(f'immediate {value} does not fit')
    return value & 255
def u4(value):
    if not 0 <= value <= 15: raise SystemExit(f'displacement {value} does not fit')
    return value
def assemble(unit_ids):
    values = {f'UNIT{i}': unit_ids[i] if i < len(unit_ids) else 0 for i in range(4)}
    items, labels, at = [], {'seen': SEEN}, BASE
    for line in SOURCE.splitlines():
        line = line.split(';')[0]
        match = re.match(r'^(\w+):(.*)$', line)
        if match: labels[match[1]] = at; line = match[2]
        for op in filter(None, (part.strip() for part in line.split('|'))):
            items.append((at, op)); at += 4 if op.startswith('.long') else 2
    out = bytearray()
    for pc, op in items:
        if op.startswith('.long'):
            if pc % 4: raise SystemExit('unaligned literal')
            word = op.split()[1]; out += struct.pack('>I', values[word] if word in values else int(word, 0)); continue
        name, _, rest = op.partition(' ')
        if name in SHORT or name == 'bra':
            delta = labels[rest] - pc - 4; limit = 2048 if name != 'bra' else 4096
            if delta % 2 or not -limit // 8 * (1 if name != 'bra' else 8) <= delta < limit // 8 * (1 if name != 'bra' else 8): raise SystemExit(f'{op} at {pc:#x} is out of range')
            out += struct.pack('>H', SHORT[name] | delta // 2 & 255 if name in SHORT else 0xA000 | delta // 2 & 4095); continue
        match = re.match(r'^(mov\.l|mova) (\w+),r(\d+)$', op)
        if match and match[2] in labels:
            delta = labels[match[2]] - ((pc & ~3) + 4)
            if delta % 4 or not 0 <= delta <= 1020: raise SystemExit(f'{op} at {pc:#x} is out of range')
            if match[1] == 'mova' and match[3] != '0': raise SystemExit('mova writes r0')
            out += struct.pack('>H', (0xC700 if match[1] == 'mova' else 0xD000 | int(match[3]) << 8) | delta // 4); continue
        for pattern, encode in FORMS:
            match = pattern.match(op)
            if match: out += struct.pack('>H', encode(*map(int, match.groups()))); break
        else: raise SystemExit(f'unknown instruction: {op}')
    if BASE + len(out) > SEEN - 128: raise SystemExit('the code reaches the flag buffer')
    return bytes(out), labels
def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument('--unit-ids', default='1,2,3,4'); parser.add_argument('--bin', type=Path); parser.add_argument('--module', type=Path)
    parser.add_argument('--check', action='store_true')
    args = parser.parse_args(); code, labels = assemble([int(x) for x in args.unit_ids.split(',')])
    if args.bin: args.bin.write_bytes(code)
    if args.module:
        code, labels = assemble([])
        words = ','.join(str(x) for x, in struct.iter_unpack('>H', code)); units = [labels[f'unit{i}'] - BASE for i in range(4)]
        text = ('// Generated by scripts/build_alice_crew_nightly_code.py from our own source; no game instructions.\n'
          f'export const NIGHTLY_ALICE_CREW=Object.freeze({{base:{BASE},entryPilot:{labels["pilot"]},scratchEnd:{SEEN + 4},unitLiterals:Object.freeze({units}),words:Object.freeze([{words}])}});\n')
        if args.check:
            if args.module.read_text() != text: sys.exit(f'{args.module} is stale')
        else: args.module.write_text(text)
    print(f'{len(code)} bytes, entries {labels["actor"]:#x} {labels["pilot"]:#x}, scratch ends {SEEN + 4:#x}')
main()
