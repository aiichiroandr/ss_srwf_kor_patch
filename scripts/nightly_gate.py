"""Validate a separately marked SRWFP v3 candidate; never add an ACCEPTED row."""

from pathlib import Path
import hashlib
import json
import re
import struct

META = "assets/nightly-build.mjs"
HEX = re.compile(r"^[0-9a-f]{64}$")
ID = re.compile(r"^srwf-final-\d{8}-v0-4-nightly$")
FMT = "srwf.sparse-byte-delta.v3"
# Linked only: VCDIFF source = stock Final || F Rev B Track 1 (exact, pinned).
# v3 stays accepted for linked so the video-only donor path can be kept by
# re-packaging as v3; the standalone (solo) patch stays v3 only.
FMT_LINKED_COMBINED = "srwf.sparse-byte-delta.v3.1"
LINKED_FORMATS = (FMT, FMT_LINKED_COMBINED)
F_TRACK1_SIZE = 238711536
SECTOR = 2352


def require(ok, label):
    if not ok:
        raise ValueError(label)


def nightly_artifact(root: Path, *, metadata=META):
    if not (root / metadata).is_file():
        return None
    text = (root / metadata).read_text(encoding="utf-8")
    match = re.fullmatch(r"export const NIGHTLY = Object\.freeze\((\{[\s\S]*\})\);\n", text)
    require(match, "Nightly metadata must be a data-only module")
    spec = json.loads(match[1])
    require(spec.get("nightly") is True and spec.get("gameId") == "srwf-final"
            and spec.get("version") == "v0.4 Nightly" and ID.fullmatch(spec.get("id", "")),
            "Nightly does not have an approved channel identity")
    expected = f"patches/{spec['id']}.srwfp"
    patch, d = spec["patch"], spec["descriptor"]
    require(patch["url"] == expected and patch["format"] == d["format"] and d["format"] in LINKED_FORMATS
            and patch["size"] == d["patchSize"] and patch["sha256"] == d["patchSha256"]
            and "standalone" not in d,
            "Nightly descriptor mismatch")
    require(12 < patch["size"] <= 80 * 1024 * 1024, "Nightly patch exceeds the package cap")
    require(all(isinstance(d.get(k), str) and HEX.fullmatch(d[k])
                for k in ["sourceSha256", "donorSha256", "targetSha256", "patchSha256"]),
            "Missing valid hash")
    require(d["sourceSize"] == spec["source"]["size"] == 520408224
            and d["sourceSha256"] == spec["source"]["sha256"] ==
            "ff7192abc112d5c969a0e236f5061fc6853234eedc350525c46c0548c57dfbdb"
            and spec["source"]["profileId"] == "saturn-jp-stock-track01-mode1-2352-ff7192ab",
            "Unpinned Final stock")
    require(d["donorSha256"] == "66fe113b6c0d99dc74c9f32e587466877719ecd67a59a7c1adea1b71f5e5707a"
            and type(d["donorSize"]) is int and 0 < d["donorSize"] <= 783216000
            and d["donorSize"] % SECTOR == 0
            and (d["format"] != FMT_LINKED_COMBINED or d["donorSize"] == F_TRACK1_SIZE
                 and d["sourceSize"] + d["donorSize"] <= 783216000), "Unpinned F stock")
    require(d["targetSha256"] == spec["target"]["sha256"] and
            d["targetSize"] == spec["target"]["size"] and type(d["targetSize"]) is int and
            d["sourceSize"] < d["targetSize"] <= 783216000 and d["targetSize"] % SECTOR == 0,
            "Nightly output identity or geometry mismatch")
    artifact = root / expected
    require(artifact.is_file() and not artifact.is_symlink() and artifact.stat().st_size == patch["size"],
            "Missing exact Nightly patch")
    with artifact.open("rb") as stream:
        h = hashlib.file_digest(stream, "sha256").hexdigest()
        require(h == patch["sha256"], "Nightly asset hash mismatch")
        stream.seek(0)
        raw = stream.read(12)
        require(raw[:8] == b"SRWFKP3\x00", "Not an SRWFP v3 patch")
        n = struct.unpack(">I", raw[8:])[0]
        require(0 < n <= 131072, "Nightly header exceeds the cap")
        stored = json.loads(stream.read(n))
        require(stored["format"] == d["format"] and
                all(stored[k] == d[k] for k in ("sourceSize","sourceSha256","donorSize","donorSha256","targetSize","targetSha256"))
                and stream.read(5) == bytes.fromhex("d6c3c40000"), "Nightly envelope mismatch")
    return expected

SOLO_META = "assets/nightly-solo-build.mjs"
SOLO_PATCH = "patches/srwf-final-20261206-v0-4-nightly-solo.srwfp"

def standalone_nightly_artifact(root: Path):
    if not (root / SOLO_META).is_file():
        return None
    text = (root / SOLO_META).read_text(encoding="utf-8")
    match = re.fullmatch(r"export const SOLO = Object\.freeze\((\{[\s\S]*\})\);\n", text)
    require(match, "Standalone Nightly metadata must be data-only")
    s = json.loads(match[1])
    require(s.get("nightly") is True and s.get("solo") is True and s.get("gameId") == "srwf-final"
            and s.get("version") == "v0.4 Nightly" and ID.fullmatch(s.get("id", ""))
            and s.get("movies") == [], "Standalone Nightly channel mismatch")
    d, p, t = s["descriptor"], s["patch"], s["target"]
    source = s["source"]
    require(source["profileId"] == "saturn-jp-stock-track01-mode1-2352-ff7192ab"
            and source["sha256"] == d["sourceSha256"] == d["donorSha256"]
            == "ff7192abc112d5c969a0e236f5061fc6853234eedc350525c46c0548c57dfbdb"
            and source["size"] == d["sourceSize"] == d["donorSize"] == 520408224
            and d["standalone"] is True, "Solo must require only verified Final stock")
    require(d["targetSize"] == t["size"] == 522435648 and HEX.fullmatch(d["targetSha256"])
            and d["targetSha256"] == t["sha256"], "Standalone target mismatch")
    require(p["url"] == SOLO_PATCH and p["format"] == d["format"] == FMT
            and p["size"] == d["patchSize"] and 12 < p["size"] <= 80 * 1024 * 1024
            and HEX.fullmatch(p["sha256"]) and p["sha256"] == d["patchSha256"],
            "Standalone patch descriptor mismatch")
    f = root / SOLO_PATCH
    require(f.is_file() and not f.is_symlink() and f.stat().st_size == p["size"],
            "Missing exact standalone patch")
    with f.open("rb") as stream:
        require(hashlib.file_digest(stream, "sha256").hexdigest() == p["sha256"],
                "Standalone patch hash mismatch")
        stream.seek(0)
        prefix = stream.read(12)
        require(prefix[:8] == b"SRWFKP3\x00", "Invalid standalone patch format")
        n = struct.unpack(">I", prefix[8:])[0]
        require(0 < n <= 131072, "Standalone patch header exceeds limit")
        data = json.loads(stream.read(n))
        require(all(data[k] == d[k] for k in ("format", "sourceSize", "sourceSha256", "donorSize",
                    "donorSha256", "targetSize", "targetSha256")) and HEX.fullmatch(data["maskedSha256"])
                and stream.read(5) == bytes.fromhex("d6c3c40000"), "Standalone patch envelope mismatch")
        require(data["windowCount"] == (d["targetSize"]+2097151)//2097152, "Invalid solo window count")
        require(isinstance(data["refs"], list) and 0 < len(data["refs"]) <= 4096, "Invalid solo references")
        previous_end = 0
        for r in sorted(data["refs"], key=lambda r: r["targetLba"]):
            keys = {"targetLba", "originLba", "sectors", "bytesInSector", "targetInSector", "originInSector"}
            require(set(r) == keys | {"disc"} and r["disc"] == "final"
                    and all(type(r[k]) is int and r[k] >= 0 for k in keys),
                    "Standalone may only reference the Final original")
            end = r["targetLba"] + r["sectors"]
            require(r["sectors"] > 0 and r["bytesInSector"] > 0 and r["targetLba"] >= previous_end
                    and end * SECTOR <= d["targetSize"]
                    and (r["originLba"] + r["sectors"]) * SECTOR <= d["sourceSize"]
                    and r["targetInSector"] + r["bytesInSector"] <= SECTOR
                    and r["originInSector"] + r["bytesInSector"] <= SECTOR,
                    "Standalone reference outside verified stock or output")
            previous_end = end
    return SOLO_PATCH
