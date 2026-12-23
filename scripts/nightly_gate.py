"""Validate the separately marked Nightly payloads; never add an ACCEPTED row."""

from pathlib import Path
import base64
import hashlib
import json
import re
import struct
import zlib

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


# Update patches: from any older v0.4 disc to the newest build of its own kind.
# Exactly one per kind, each named in the owner's acceptance record.
UPGRADE_META = "assets/nightly-upgrades.mjs"
# What scripts/build-nightly-upgrades.cjs writes above the data, to the letter.
UPGRADE_HEAD = """// Generated by scripts/build-nightly-upgrades.cjs. Do not edit.
// One patch per kind of disc, from every older v0.4 build that had an editor to
// the newest one.
// Positions, lengths and hashes only: the changed bytes are in the patches.
export const NIGHTLY_UPGRADES=Object.freeze("""
UPGRADE_ACCEPTANCE = "receipts/srwf-final-v0-4-nightly-up.acceptance.json"
UPGRADE_PATCHES = {kind: f"patches/srwf-final-v0-4-nightly-up-{kind}.srwfp"
                   for kind in ("solo", "solo4", "linked", "linked4")}
UPGRADE_FMT = "srwf.sparse-byte-delta.v1"
UPGRADE_CAP = 128 * 1024
UPGRADE_BODY_CAP = 1024 * 1024
SRW4_META = "assets/nightly-srw4-profile.mjs"
TSR_PLACE = (886 * 2048, 215040)
PACKED_FILES = {"TSR.BIN", "KOM.PAC", "SCEDATA.BIN"}


def is_count(value, low=0):
    return type(value) is int and value >= low


def newest_nightly_builds(root: Path):
    """Size and hash of the newest disc of every kind, from the build pins."""
    def target(path, name):
        match = re.fullmatch(r"export const " + name + r" = Object\.freeze\((\{[\s\S]*\})\);\n",
                             (root / path).read_text(encoding="utf-8"))
        require(match, "Nightly metadata must be a data-only module")
        found = json.loads(match[1])["target"]
        require(is_count(found["size"], 1) and found["size"] % SECTOR == 0 and HEX.fullmatch(found["sha256"]),
                "Invalid newest Nightly target")
        return found["size"], found["sha256"]

    profile = (root / SRW4_META).read_text(encoding="utf-8")

    def fourth(name):
        found = re.findall(r"^export const " + name + r"='([0-9a-f]{64})';$", profile, re.M)
        require(len(found) == 1, f"Missing newest Fourth build: {name}")
        return found[0]

    linked, solo = target(META, "NIGHTLY"), target(SOLO_META, "SOLO")
    return {"solo": solo, "solo4": (solo[0], fourth("SOLO_SRW4_HASH")),
            "linked": linked, "linked4": (linked[0], fourth("LINKED_SRW4_HASH"))}


def check_upgrade_patch(path: Path, d):
    """The v1 container matches its descriptor and carries nothing extra."""
    require(path.is_file() and not path.is_symlink() and path.stat().st_size == d["patchSize"],
            f"Missing exact update patch: {path.name}")
    data = path.read_bytes()
    require(hashlib.sha256(data).hexdigest() == d["patchSha256"], f"Update patch hash mismatch: {path.name}")
    magic, count, source, target, size = struct.unpack(">8sIQQQ", data[:36])
    require(magic == b"SRWFKP1\x00" and (count, source, target, size)
            == (d["recordCount"], d["sourceSize"], d["targetSize"], d["bodyUncompressedSize"])
            and (data[36:68].hex(), data[68:100].hex()) == (d["sourceSha256"], d["targetSha256"]),
            f"Update patch header mismatch: {path.name}")
    stream = zlib.decompressobj()
    try:
        body = stream.decompress(data[100:], size + 1)
    except zlib.error as exc:
        raise ValueError(f"Damaged update patch: {path.name}") from exc
    require(len(body) == size and stream.eof and not stream.unused_data and not stream.unconsumed_tail,
            f"Update patch body mismatch: {path.name}")
    at = previous = 0
    for _ in range(count):
        require(at + 44 < size, f"Truncated update record: {path.name}")
        offset, length = struct.unpack(">QI", body[at:at + 12])
        new = body[at + 44:at + 44 + length]
        # The source holds the inverted byte at every listed position, so a
        # patch can neither carry nor describe a byte of an older disc.
        require(length > 0 and len(new) == length and offset >= previous and offset + length <= source
                and body[at + 12:at + 44] == hashlib.sha256(bytes(b ^ 255 for b in new)).digest(),
                f"Invalid update record: {path.name}")
        at, previous = at + 44 + length, offset + length
    require(at == size, f"Extra data in update patch: {path.name}")


def nightly_upgrade_artifacts(root: Path):
    """The accepted update patches as {path: descriptor}, or None without them."""
    if not (root / UPGRADE_META).is_file():
        return None
    index = (root / UPGRADE_META).read_bytes()
    text = index.decode("utf-8")
    require(text.startswith(UPGRADE_HEAD + "{") and text.endswith("});\n"), "Update metadata must be a data-only module")
    spec = json.loads(text[len(UPGRADE_HEAD):-len(");\n")])
    require(set(spec) == {"kinds", "recipes"} and tuple(spec["kinds"]) == tuple(UPGRADE_PATCHES),
            "Exactly one update patch per kind of Nightly disc is required")
    recipes = spec["recipes"]
    require(isinstance(recipes, list) and all(isinstance(r, str) and 0 < len(r) <= UPGRADE_CAP
            and base64.b64decode(r, validate=True) for r in recipes), "Invalid packing recipe")
    newest, patches, rows, used = newest_nightly_builds(root), {}, [], set()
    for kind, url in UPGRADE_PATCHES.items():
        entry = spec["kinds"][kind]
        require(set(entry) == {"target", "patch", "descriptor", "files", "copies"}, f"Invalid update entry: {kind}")
        patch, d, (size, target) = entry["patch"], entry["descriptor"], newest[kind]
        require(entry["target"] == target, f"The {kind} update does not lead to the newest {kind} build")
        require(set(d) == {"patchSize", "patchSha256", "sourceSize", "sourceSha256", "targetSize", "targetSha256",
                           "recordCount", "bodyUncompressedSize"}
                and all(isinstance(d[k], str) and HEX.fullmatch(d[k]) for k in d if k.endswith("Sha256"))
                and all(is_count(d[k], 1) for k in d if not k.endswith("Sha256"))
                and 100 < d["patchSize"] <= UPGRADE_CAP and d["bodyUncompressedSize"] <= UPGRADE_BODY_CAP
                and patch == {"url": url, "size": d["patchSize"], "sha256": d["patchSha256"], "format": UPGRADE_FMT},
                f"Update patch descriptor mismatch: {kind}")
        files = entry["files"]
        require(isinstance(files, list) and 0 < len(files) <= 64
                and (files[0]["name"], files[0]["at"], files[0]["bytes"]) == ("TSR.BIN", *TSR_PLACE)
                and all(set(f) == {"name", "at", "bytes", "unpacked", "sha256", "recipe"}
                        and f["name"] in PACKED_FILES and is_count(f["at"]) and is_count(f["bytes"], 1)
                        and f["at"] + f["bytes"] <= size // SECTOR * 2048
                        and is_count(f["unpacked"], 1) and f["unpacked"] <= 1024 * 1024
                        and HEX.fullmatch(f["sha256"]) and is_count(f["recipe"]) and f["recipe"] < len(recipes)
                        for f in files), f"Invalid packed file list: {kind}")
        used.update(f["recipe"] for f in files)
        view = size + sum(f["unpacked"] for f in files)
        require(d["sourceSize"] == d["targetSize"] == view and d["sourceSha256"] != d["targetSha256"],
                f"Update patch geometry mismatch: {kind}")
        end = 0
        for to, start, length in entry["copies"]:
            require(is_count(to) and to >= end and is_count(start) and is_count(length, 1)
                    and max(to, start) + length <= view, f"Invalid copy in the {kind} update")
            end = to + length
        check_upgrade_patch(root / url, d)
        patches[url] = d
        rows.append({"kind": kind, "path": url, "size": d["patchSize"], "sha256": d["patchSha256"],
                     "format": UPGRADE_FMT, "sourceSha256": d["sourceSha256"], "targetSha256": d["targetSha256"],
                     "newestBuildSha256": target})
    require(used == set(range(len(recipes))), "Unused packing recipe")
    acceptance = root / UPGRADE_ACCEPTANCE
    require(acceptance.is_file() and not acceptance.is_symlink(), "Update patches have no acceptance record")
    record = json.loads(acceptance.read_text(encoding="utf-8"))
    require(isinstance(record, dict) and set(record) == {"schema", "state", "channel", "acceptedOn", "scope",
            "stableRelease", "gates", "patches", "index", "decisionAuthority"}
            and record["schema"] == "srwf-kor.nightly-update-acceptance.v1"
            and record["state"] == "ACCEPTED_NIGHTLY_UPDATE" and record["channel"] == "v0.4 Nightly"
            and record["stableRelease"] is False
            and record["gates"] == {"exactTarget": "PASS", "hardwareTest": "NOT_CLAIMED",
                                    "longPlayProgression": "NOT_CLAIMED"}
            and isinstance(record["acceptedOn"], str) and re.fullmatch(r"\d{4}-\d{2}-\d{2}", record["acceptedOn"])
            and all(isinstance(record[k], str) and 0 < len(record[k].strip()) <= 160
                    for k in ("scope", "decisionAuthority")), "Invalid update acceptance record")
    require(record["patches"] == rows, "The acceptance record does not name exactly these update patches")
    # The index says how the patches are applied: one wrong copy or recipe would
    # leave every patch intact and refuse every disc.
    require(record["index"] == {"path": UPGRADE_META, "size": len(index), "sha256": hashlib.sha256(index).hexdigest()},
            "The acceptance record does not name this update index")
    return patches
