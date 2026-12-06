#!/usr/bin/env python3
"""Produce only ordered SHA-256 fingerprints from three locally audited images."""
import argparse
import hashlib
import json
from pathlib import Path
import re

SOURCE_BLOCK = 4 * 1024 * 1024
TARGET_BLOCK = 2 * 1024 * 1024

def block_hashes(path, size, expected):
    total = hashlib.sha256()
    parts = []
    with path.open("rb") as src:
        while block := src.read(size):
            total.update(block)
            parts.append(hashlib.sha256(block).hexdigest())
    if total.hexdigest() != expected:
        raise ValueError(f"Image does not match reviewed pin: {path.name}")
    return parts

def write(source, masked, target, patch, output):
    # This is a reviewed public patch file, not game data. The three local files
    # must match its exact original, intermediate and result fingerprints.
    with patch.open("rb") as f:
        patch_sha = hashlib.file_digest(f, "sha256").hexdigest()
        f.seek(0)
        if f.read(8) != b"SRWFKP3\0":
            raise ValueError("Not a v3 patch")
        data = json.loads(f.read(int.from_bytes(f.read(4), "big")))
    if data["format"] != "srwf.sparse-byte-delta.v3" or any(
        r["disc"] != "final" for r in data["refs"]
    ):
        raise ValueError("Not a Final-only patch")
    s, n = data["sourceSize"], data["targetSize"]
    if [source.stat().st_size, masked.stat().st_size, target.stat().st_size] != [s,n,n]:
        raise ValueError("Unexpected image sizes")
    src = block_hashes(source, SOURCE_BLOCK, data["sourceSha256"])
    mask = block_hashes(masked, TARGET_BLOCK, data["maskedSha256"])
    dst = block_hashes(target, TARGET_BLOCK, data["targetSha256"])
    if len(mask) != data["windowCount"]:
        raise ValueError("Unexpected number of result windows")
    fixed = json.dumps({"patchSha256": patch_sha, "sourceSize":s,"targetSize":n, **{
        k:data[k] for k in ("sourceSha256","maskedSha256","targetSha256")}}, indent=2)
    if not all(re.fullmatch("[a-f0-9]{64}", p) for p in src+mask+dst):
        raise ValueError("Unexpected fingerprint")
    masked_differences = {i:v for i,v in enumerate(mask) if v != dst[i]}
    output.write_text(
        "// Generated review fingerprints only. No game image bytes are included.\n"
        "export const SOLO_INTEGRITY = Object.freeze({\n"
        f"  image: Object.freeze({fixed}),\n"
        f"  sourceBlockBytes: {SOURCE_BLOCK}, targetBlockBytes: {TARGET_BLOCK},\n"
        f"  source: Object.freeze({json.dumps(src, indent=2)}),\n"
        f"  target: Object.freeze({json.dumps(dst, indent=2)}),\n"
        f"  maskedDifferences: Object.freeze({json.dumps(masked_differences, indent=2)}),\n"
        "});\n", encoding="utf-8")

if __name__ == "__main__":
    p=argparse.ArgumentParser(description=__doc__)
    for name in ("source","masked","target","patch","output"):
        p.add_argument(name,type=Path)
    a=p.parse_args()
    write(a.source,a.masked,a.target,a.patch,a.output)
