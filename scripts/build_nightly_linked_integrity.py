#!/usr/bin/env python3
"""Generate bounded verification fingerprints for the reviewed linked Nightly."""
import argparse
import hashlib
import json
from pathlib import Path

DONOR_BLOCK = 4 * 1024 * 1024
TARGET_BLOCK = 2 * 1024 * 1024


def block_hashes(path, size, expected_size, expected_hash):
    total, blocks, n = hashlib.sha256(), [], 0
    with path.open("rb") as stream:
        while block := stream.read(size):
            total.update(block)
            blocks.append(hashlib.sha256(block).hexdigest())
            n += len(block)
    if n != expected_size or total.hexdigest() != expected_hash:
        raise ValueError(f"Unreviewed input: {path.name}")
    return blocks


def generate(donor, masked, target, patch, output):
    with patch.open("rb") as f:
        patch_sha = hashlib.file_digest(f, "sha256").hexdigest()
        f.seek(0)
        if f.read(8) != b"SRWFKP3\0":
            raise ValueError("Not a v3 patch")
        m = json.loads(f.read(int.from_bytes(f.read(4), "big")))
    # v3.1 only changes the VCDIFF source (Final || F Track 1); donor, masked
    # and result fingerprints are computed the same way for both formats.
    if m["format"] not in ("srwf.sparse-byte-delta.v3", "srwf.sparse-byte-delta.v3.1") \
            or not any(r["disc"]=="f" for r in m["refs"]):
        raise ValueError("Not an F-linked patch")
    d = block_hashes(donor, DONOR_BLOCK, m["donorSize"], m["donorSha256"])
    mask = block_hashes(masked, TARGET_BLOCK, m["targetSize"], m["maskedSha256"])
    out = block_hashes(target, TARGET_BLOCK, m["targetSize"], m["targetSha256"])
    if len(out) != m["windowCount"]:
        raise ValueError("Incorrect result window count")
    image = {k:m[k] for k in ("sourceSize", "donorSize", "targetSize", "sourceSha256",
                              "donorSha256", "maskedSha256", "targetSha256")}
    image["patchSha256"] = patch_sha
    pairs = {
        "image": image,
        "donor": d,
        "target": out,
        "maskedDifferences": {i:x for i,x in enumerate(mask) if x != out[i]},
    }
    output.write_text(
        "// Generated review fingerprints only. No game image bytes are included.\n"
        "export const LINKED_INTEGRITY = Object.freeze({\n"
        f"  donorBlockBytes: {DONOR_BLOCK}, targetBlockBytes: {TARGET_BLOCK},\n"
        + "".join(f"  {name}: Object.freeze({json.dumps(value, indent=2)}),\n"
                  for name,value in pairs.items())
        + "});\n", encoding="utf-8"
    )


if __name__ == "__main__":
    command = argparse.ArgumentParser(description=__doc__)
    for name in ("donor", "masked", "target", "patch", "output"):
        command.add_argument(name, type=Path)
    args = command.parse_args()
    generate(args.donor, args.masked, args.target, args.patch, args.output)
