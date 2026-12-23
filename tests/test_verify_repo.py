#!/usr/bin/env python3
"""Synthetic regression tests for dependency-free release promotion checks."""

from __future__ import annotations

import ctypes
import os
import hashlib
import json
import random
from pathlib import Path
import shutil
import struct
import sys
import tempfile
from typing import Any
import unittest
from unittest.mock import patch as mock_patch
import zlib
from contextlib import contextmanager

sys.dont_write_bytecode = True
PROJECT_ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(PROJECT_ROOT))

from scripts import nightly_gate as gate, verify_repo as verifier  # noqa: E402


@contextmanager
def verifier_root(root: Path):
    original_root = verifier.ROOT
    original_index = verifier.INDEX_PATH
    verifier.ROOT = root
    verifier.INDEX_PATH = root / "manifest/releases.json"
    verifier.errors.clear()
    try:
        yield
    finally:
        verifier.ROOT = original_root
        verifier.INDEX_PATH = original_index
        verifier.errors.clear()


@contextmanager
def public_asset_allowlist(entries: dict[str, str]):
    original = verifier.PUBLIC_ASSET_ALLOWLIST
    verifier.PUBLIC_ASSET_ALLOWLIST = entries
    try:
        yield
    finally:
        verifier.PUBLIC_ASSET_ALLOWLIST = original


def write_json(path: Path, value: object) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(value, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


def copy_schema_files(root: Path) -> None:
    shutil.copytree(PROJECT_ROOT / "schemas", root / "schemas")
    (root / "assets").mkdir()
    shutil.copy2(PROJECT_ROOT / "assets/patch-core.mjs", root / "assets/patch-core.mjs")


def clone_test_file(source, destination):
    """Copy on write on macOS; never link mutable tests to repository files."""
    if sys.platform == "darwin":
        clonefile = ctypes.CDLL(None, use_errno=True).clonefile
        clonefile.argtypes = [ctypes.c_char_p, ctypes.c_char_p, ctypes.c_int]
        clonefile.restype = ctypes.c_int
        if clonefile(os.fsencode(source), os.fsencode(destination), 0) == 0:
            shutil.copystat(source, destination)
            return destination
    return shutil.copy2(source, destination)


def copy_public_release_tree(root: Path) -> None:
    for directory in ("schemas", "manifest", "releases", "receipts", "patches"):
        shutil.copytree(PROJECT_ROOT / directory, root / directory, copy_function=clone_test_file)
    archive = PROJECT_ROOT / verifier.RELEASE_ARCHIVE_PATH
    if archive.is_file():
        destination = root / verifier.RELEASE_ARCHIVE_PATH
        destination.parent.mkdir(parents=True, exist_ok=True)
        clone_test_file(archive, destination)


def synthetic_release_archive() -> dict[str, Any]:
    """Metadata-only fixture; no ZIP, patch, disc, or extracted game bytes."""
    records = []
    entries = []
    for release_id in sorted(verifier.ARCHIVED_RELEASE_IDS):
        artifacts = [{"path":name, "bytes":100,
            "sha256":verifier.WITHDRAWN_RELEASE_ARTIFACT_ALLOWLIST.get(name, hashlib.sha256(name.encode()).hexdigest())}
            for name in sorted(verifier.archived_artifact_paths(release_id))]
        records.append({"id":release_id,
            "gameId":"srwf-final" if release_id.startswith("srwf-final-") else "srwf-f",
            "previousState":"WITHDRAWN" if release_id in verifier.ARCHIVED_WITHDRAWN_IDS else "INDEXED_ACCEPTED",
            "artifacts":artifacts})
        entries.extend(dict(artifact) for artifact in artifacts)
    file_id = "syntheticArchiveFile0123456789"
    return {"schema":"srwf-kor.release-archive.v1",
        "sourceCommit":verifier.RELEASE_ARCHIVE_SOURCE_COMMIT,
        "retainedReleaseIds":sorted(verifier.ARCHIVE_20261011_RETAINED_RELEASE_IDS),
        "archivedReleases":records,
        "backup":{"folderUrl":"https://drive.google.com/drive/folders/syntheticArchiveFolder0123456789",
            "archiveFiles":[{"fileId":file_id, "fileName":"synthetic-release-archive.zip",
                "bytes":4096, "sha256":"a"*64, "md5":"b"*32,
                "url":f"https://drive.google.com/file/d/{file_id}/view",
                "readbackVerified":True, "entries":entries}]}}


def archive_errors(archive: dict[str, Any], *, original_pin: str | None = None,
                   reintroduced: str | None = None) -> list[str]:
    with tempfile.TemporaryDirectory() as directory:
        root = Path(directory)
        destination = root / verifier.RELEASE_ARCHIVE_PATH
        write_json(destination, archive)
        pin = original_pin or hashlib.sha256(destination.read_bytes()).hexdigest()
        if reintroduced is not None:
            artifact = root / reintroduced
            artifact.parent.mkdir(parents=True, exist_ok=True)
            artifact.write_bytes(b"synthetic reintroduction")
        with verifier_root(root), mock_patch.object(verifier, "RELEASE_ARCHIVE_SHA256", pin):
            verifier.validate_release_archive([path for path in root.rglob("*") if path.is_file()])
            return list(verifier.errors)


def png_chunk(chunk_type: bytes, payload: bytes) -> bytes:
    return (
        struct.pack(">I", len(payload))
        + chunk_type
        + payload
        + struct.pack(">I", zlib.crc32(chunk_type + payload) & 0xFFFFFFFF)
    )


def minimal_png() -> bytes:
    ihdr = struct.pack(">IIBBBBB", 1, 1, 8, 6, 0, 0, 0)
    scanline = b"\x00\x00\x00\x00\x00"
    return (
        b"\x89PNG\r\n\x1a\n"
        + png_chunk(b"IHDR", ihdr)
        + png_chunk(b"IDAT", zlib.compress(scanline))
        + png_chunk(b"IEND", b"")
    )


def exact_csp_meta() -> str:
    policy = "; ".join(
        f"{name} {' '.join(values)}"
        for name, values in verifier.REQUIRED_CSP_DIRECTIVES.items()
    )
    return (
        "<html><head><meta http-equiv=\"Content-Security-Policy\" "
        f"content=\"{policy}\"></head><body></body></html>"
    )


def make_patch(
    source: bytes,
    edits: list[tuple[int, bytes]],
    *,
    declared_body_size: int | None = None,
) -> tuple[bytes, bytes, int]:
    target = bytearray(source)
    body_parts: list[bytes] = []
    for offset, replacement in edits:
        target[offset:offset + len(replacement)] = replacement
        preimage = hashlib.sha256(source[offset:offset + len(replacement)]).digest()
        body_parts.append(struct.pack(">QI", offset, len(replacement)))
        body_parts.append(preimage)
        body_parts.append(replacement)
    body = b"".join(body_parts)

    header = bytearray(verifier.PATCH_HEADER_SIZE)
    header[:8] = verifier.PATCH_MAGIC
    struct.pack_into(
        ">IQQQ",
        header,
        8,
        len(edits),
        len(source),
        len(target),
        len(body) if declared_body_size is None else declared_body_size,
    )
    header[36:68] = hashlib.sha256(source).digest()
    header[68:100] = hashlib.sha256(target).digest()
    return bytes(header) + zlib.compress(body), bytes(target), len(body)


def make_structural_patch(source_size: int, edits: list[tuple[int, bytes]]) -> bytes:
    """Build a wire-valid patch without allocating a source-sized fixture."""
    body = b"".join(
        struct.pack(">QI", offset, len(replacement))
        + bytes(32)
        + replacement
        for offset, replacement in edits
    )
    header = bytearray(verifier.PATCH_HEADER_SIZE)
    header[:8] = verifier.PATCH_MAGIC
    struct.pack_into(
        ">IQQQ",
        header,
        8,
        len(edits),
        source_size,
        source_size,
        len(body),
    )
    header[36:68] = bytes.fromhex("11" * 32)
    header[68:100] = bytes.fromhex("22" * 32)
    return bytes(header) + zlib.compress(body)


class SrwfpInspectionTests(unittest.TestCase):
    def setUp(self) -> None:
        verifier.errors.clear()
        self.source = bytes(range(64))
        self.patch, self.target, self.body_size = make_patch(
            self.source,
            [(2, b"\xf0\xf1"), (20, b"\xe0\xe1\xe2")],
        )

    def tearDown(self) -> None:
        verifier.errors.clear()

    def test_bit_reader_matches_individual_bits_and_bounds(self) -> None:
        data = bytes(range(256))
        rng = random.Random(93)
        reader = verifier.DeflateBitReader(data)
        for _ in range(150):
            count = min(rng.choice([0, 1, 2, 3, 7, 8, 9, 13, 16]), len(data) * 8 - reader.bit_offset)
            start = reader.bit_offset
            expected = sum(((data[(start + i) >> 3] >> ((start + i) & 7)) & 1) << i for i in range(count))
            self.assertEqual(reader.peek(count), expected)
            self.assertEqual(reader.bit_offset, start)
            self.assertEqual(reader.read(count), expected)
        reader.bit_offset = len(data) * 8 - 1
        self.assertEqual(reader.read(1), 1)
        self.assertEqual(reader.read(0), 0)
        with self.assertRaises(verifier.SrwfpFormatError):
            reader.read(1)

    def test_bit_reader_window_handles_skips_rewinds_and_wide_reads(self) -> None:
        data = bytes(range(128))
        reader = verifier.DeflateBitReader(data)
        for offset, count in [(0, 9), (61, 15), (503, 16), (7, 80), (1017, 7), (1024, 0)]:
            reader.bit_offset = offset
            expected = sum(
                ((data[(offset + bit) >> 3] >> ((offset + bit) & 7)) & 1) << bit
                for bit in range(count)
            )
            self.assertEqual(reader.read(count), expected)
            self.assertEqual(reader.bit_offset, offset + count)
        reader.bit_offset = 16
        reader.skip_bytes(50)
        self.assertEqual(reader.read(8), data[52])

    def test_fast_huffman_matches_bitwise_decoder_on_valid_and_damaged_streams(self) -> None:
        rng = random.Random(93)
        def outcome(stream, size, window):
            try:
                verifier.inspect_deflate_payload(stream, size, window)
                return True
            except verifier.SrwfpFormatError:
                return False
        for index in range(32):
            raw = bytes(rng.randrange(256) for _ in range(rng.randrange(1, 2048)))
            if index % 2:
                raw = raw[:32] * 64 + raw
            strategy = [zlib.Z_DEFAULT_STRATEGY, zlib.Z_FIXED, zlib.Z_HUFFMAN_ONLY, zlib.Z_RLE][index % 4]
            compressor = zlib.compressobj(index % 10, zlib.DEFLATED, zlib.MAX_WBITS, 8, strategy)
            stream = compressor.compress(raw) + compressor.flush()
            variants = [stream, stream[:-1], stream + b"\x00", stream[:max(6, len(stream) // 2)]]
            for _ in range(4):
                damaged = bytearray(stream)
                damaged[rng.randrange(2, len(stream) - 4)] ^= 1 << rng.randrange(8)
                variants.append(bytes(damaged))
            for variant in variants:
                for window in [256, 32768]:
                    fast = outcome(variant, len(raw), window)
                    with mock_patch.object(verifier, "FAST_HUFFMAN_BITS", 0):
                        slow = outcome(variant, len(raw), window)
                    self.assertEqual(fast, slow, (index, window, len(variant)))

    def test_valid_patch_descriptor_is_exact(self) -> None:
        descriptor = verifier.inspect_srwfp(self.patch)
        self.assertEqual(descriptor["patchSize"], len(self.patch))
        self.assertEqual(descriptor["patchSha256"], hashlib.sha256(self.patch).hexdigest())
        self.assertEqual(descriptor["sourceSize"], len(self.source))
        self.assertEqual(descriptor["sourceSha256"], hashlib.sha256(self.source).hexdigest())
        self.assertEqual(descriptor["targetSize"], len(self.target))
        self.assertEqual(descriptor["targetSha256"], hashlib.sha256(self.target).hexdigest())
        self.assertEqual(descriptor["recordCount"], 2)
        self.assertEqual(descriptor["bodyUncompressedSize"], self.body_size)

    def test_descriptor_cache_rechecks_changed_bytes_limits_and_return_values(self) -> None:
        original_cache = verifier._PATCH_DESCRIPTOR_CACHE
        verifier._PATCH_DESCRIPTOR_CACHE = {}
        self.addCleanup(setattr, verifier, "_PATCH_DESCRIPTOR_CACHE", original_cache)
        with mock_patch.object(verifier, "inspect_srwfp", wraps=verifier.inspect_srwfp) as inspect:
            first = verifier.inspect_srwfp_cached(self.patch)
            first["targetSha256"] = "00" * 32
            second = verifier.inspect_srwfp_cached(bytes(self.patch))
            self.assertEqual(second["targetSha256"], hashlib.sha256(self.target).hexdigest())
            self.assertEqual(inspect.call_count, 1)
            changed = bytearray(self.patch)
            changed[0] ^= 1
            with self.assertRaises(verifier.SrwfpFormatError):
                verifier.inspect_srwfp_cached(bytes(changed))
            with mock_patch.object(verifier, "PATCH_MAX", len(self.patch) - 1):
                with self.assertRaises(verifier.SrwfpFormatError):
                    verifier.inspect_srwfp_cached(self.patch)
            self.assertEqual(inspect.call_count, 3)
        verifier._PATCH_DESCRIPTOR_CACHE.clear()

    def test_malformed_wire_shapes_fail_closed(self) -> None:
        bad_magic = bytearray(self.patch)
        bad_magic[0] ^= 0xff
        with self.assertRaisesRegex(verifier.SrwfpFormatError, "magic"):
            verifier.inspect_srwfp(bytes(bad_magic))

        with self.assertRaisesRegex(verifier.SrwfpFormatError, "trailing compressed"):
            verifier.inspect_srwfp(self.patch + b"\x00")

        adjacent, _, _ = make_patch(self.source, [(2, b"\xf0\xf1"), (4, b"\xe0")])
        with self.assertRaisesRegex(verifier.SrwfpFormatError, "adjacent"):
            verifier.inspect_srwfp(adjacent)

        wrong_size, _, _ = make_patch(
            self.source,
            [(2, b"\xf0\xf1")],
            declared_body_size=999,
        )
        with self.assertRaisesRegex(verifier.SrwfpFormatError, "decompressed body"):
            verifier.inspect_srwfp(wrong_size)

    def test_back_reference_cannot_exceed_advertised_zlib_window(self) -> None:
        block = b"".join(hashlib.sha256(index.to_bytes(2, "big")).digest() for index in range(32))
        source = bytes(len(block) * 2)
        patch, _, _ = make_patch(source, [(0, block + block)])
        forged = bytearray(patch)
        compressed_offset = verifier.PATCH_HEADER_SIZE
        forged[compressed_offset] = 0x08  # DEFLATE with an advertised 256-byte window.
        flags = forged[compressed_offset + 1] & 0xC0
        flags += (-(forged[compressed_offset] << 8 | flags)) % 31
        forged[compressed_offset + 1] = flags

        with self.assertRaisesRegex(verifier.SrwfpFormatError, "advertised zlib window"):
            verifier.inspect_srwfp(bytes(forged))

    def test_sparse_download_capture_windows_merge_before_budgeting(self) -> None:
        chunk = verifier.DOWNLOAD_CAPTURE_CHUNK_BYTES
        edits = [(index * 2, b"\xff") for index in range(33)]
        patch = make_structural_patch(chunk, edits)

        descriptor = verifier.inspect_srwfp(patch)
        self.assertEqual(descriptor["recordCount"], len(edits))

    def test_sparse_download_capture_budget_accepts_boundary_and_rejects_excess(self) -> None:
        chunk = verifier.DOWNLOAD_CAPTURE_CHUNK_BYTES
        maximum_windows = verifier.MAX_DOWNLOAD_CAPTURE_BYTES // chunk

        exact_offsets = [index * 2 * chunk for index in range(maximum_windows)]
        exact_patch = make_structural_patch(
            exact_offsets[-1] + chunk,
            [(offset, b"\xff") for offset in exact_offsets],
        )
        descriptor = verifier.inspect_srwfp(exact_patch)
        self.assertEqual(descriptor["recordCount"], maximum_windows)

        excess_offsets = [index * 2 * chunk for index in range(maximum_windows + 1)]
        excess_patch = make_structural_patch(
            excess_offsets[-1] + chunk,
            [(offset, b"\xff") for offset in excess_offsets],
        )
        with self.assertRaisesRegex(
            verifier.SrwfpFormatError,
            rf"sparse download requires more than {verifier.MAX_DOWNLOAD_CAPTURE_BYTES}",
        ):
            verifier.inspect_srwfp(excess_patch)

    def test_manifest_descriptor_mismatch_is_reported(self) -> None:
        source = {
            "size": len(self.source),
            "sha256": hashlib.sha256(self.source).hexdigest(),
        }
        target = {
            "size": len(self.target),
            "sha256": hashlib.sha256(self.target).hexdigest(),
        }
        patch = {
            "size": len(self.patch),
            "sha256": hashlib.sha256(self.patch).hexdigest(),
            "recordCount": 3,
            "bodyUncompressedSize": self.body_size,
        }
        with tempfile.TemporaryDirectory() as directory:
            path = Path(directory) / "synthetic.srwfp"
            path.write_bytes(self.patch)
            verifier.require_srwfp_descriptor(
                path,
                source=source,
                target=target,
                patch=patch,
                context="synthetic release",
            )
        self.assertTrue(any("recordCount" in error for error in verifier.errors))


class AcceptanceReceiptTests(unittest.TestCase):
    def setUp(self) -> None:
        verifier.errors.clear()
        self.release_id = "v5-r999"
        self.source = {
            "profileId": verifier.STOCK_PROFILE["id"],
            "size": verifier.STOCK_PROFILE["size"],
            "sha256": verifier.STOCK_PROFILE["sha256"],
        }
        self.target = {"sha256": "11" * 32}
        self.patch = {"sha256": "22" * 32}
        self.provenance = {"v5Commit": "33" * 20}
        self.receipt = {
            "schema": "srwf-kor.acceptance-receipt.v1",
            "releaseId": self.release_id,
            "state": "ACCEPTED",
            "acceptedAt": "2026-08-09T12:34:56Z",
            "stockProfileId": verifier.STOCK_PROFILE["id"],
            "sourceSha256": verifier.STOCK_PROFILE["sha256"],
            "targetSha256": self.target["sha256"],
            "patchSha256": self.patch["sha256"],
            "v5Commit": self.provenance["v5Commit"],
            "gates": {
                "staticStructure": "PASS",
                "runtimeConsumption": "PASS",
                "visualLayout": "PASS",
                "longPlayProgression": "PASS",
            },
            "decisionAuthority": "synthetic test authority",
        }

    def tearDown(self) -> None:
        verifier.errors.clear()

    def validate(self, receipt: dict[str, object]) -> None:
        verifier.validate_acceptance_receipt(
            receipt,
            release_id=self.release_id,
            source=self.source,
            target=self.target,
            patch=self.patch,
            provenance=self.provenance,
        )

    def test_complete_receipt_passes(self) -> None:
        self.validate(self.receipt)
        self.assertEqual(verifier.errors, [])

    def test_trial_receipt_may_explicitly_not_claim_long_play(self) -> None:
        trial = dict(self.receipt)
        trial["gates"] = {
            **self.receipt["gates"],
            "longPlayProgression": "NOT_CLAIMED",
        }
        self.validate(trial)
        self.assertEqual(verifier.errors, [])

    def test_final_stock_profile_receipt_passes(self) -> None:
        final_profile = verifier.STOCK_PROFILES_BY_GAME["srwf-final"]
        self.source = {
            "profileId": final_profile["id"],
            "size": final_profile["size"],
            "sha256": final_profile["sha256"],
        }
        final_receipt = {
            **self.receipt,
            "stockProfileId": final_profile["id"],
            "sourceSha256": final_profile["sha256"],
            "gates": {
                **self.receipt["gates"],
                "longPlayProgression": "NOT_CLAIMED",
            },
        }
        self.validate(final_receipt)
        self.assertEqual(verifier.errors, [])

    def test_missing_schema_field_and_failed_gate_are_rejected(self) -> None:
        missing = dict(self.receipt)
        missing.pop("acceptedAt")
        self.validate(missing)
        self.assertTrue(any("missing" in error and "acceptedAt" in error for error in verifier.errors))

        verifier.errors.clear()
        failed = dict(self.receipt)
        failed["gates"] = {**self.receipt["gates"], "visualLayout": "FAIL"}
        self.validate(failed)
        self.assertTrue(any("static/runtime/visual gates must PASS" in error for error in verifier.errors))

        verifier.errors.clear()
        false_long_play = dict(self.receipt)
        false_long_play["gates"] = {
            **self.receipt["gates"],
            "longPlayProgression": "FAIL",
        }
        self.validate(false_long_play)
        self.assertTrue(any("longPlayProgression must be PASS or NOT_CLAIMED" in error for error in verifier.errors))

    def test_commit_id_must_be_full_sha1_or_sha256(self) -> None:
        for length in (40, 64):
            verifier.errors.clear()
            receipt = {**self.receipt, "v5Commit": "3" * length}
            provenance = {"v5Commit": receipt["v5Commit"]}
            verifier.validate_acceptance_receipt(
                receipt,
                release_id=self.release_id,
                source=self.source,
                target=self.target,
                patch=self.patch,
                provenance=provenance,
            )
            self.assertEqual(verifier.errors, [])

        verifier.errors.clear()
        receipt = {**self.receipt, "v5Commit": "3" * 41}
        verifier.validate_acceptance_receipt(
            receipt,
            release_id=self.release_id,
            source=self.source,
            target=self.target,
            patch=self.patch,
            provenance={"v5Commit": receipt["v5Commit"]},
        )
        self.assertTrue(any("v5Commit is invalid" in error for error in verifier.errors))


class RepositoryPolicyTests(unittest.TestCase):
    def test_schema_contract_detects_nested_weakening(self) -> None:
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory).resolve()
            copy_schema_files(root)
            schema_path = root / "schemas/release.schema.json"
            schema = json.loads(schema_path.read_text(encoding="utf-8"))
            schema["properties"]["target"]["additionalProperties"] = True
            schema["properties"]["target"]["properties"]["filename"]["pattern"] = ".*"
            schema["properties"]["provenance"]["properties"]["v5Commit"]["pattern"] = ".*"
            write_json(schema_path, schema)

            with verifier_root(root):
                verifier.validate_schema_documents()
                self.assertTrue(any("out of sync" in error for error in verifier.errors))

    def test_case_variant_orphan_artifacts_are_rejected(self) -> None:
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory).resolve()
            shutil.copytree(PROJECT_ROOT / "schemas", root / "schemas")
            (root / "manifest").mkdir()
            shutil.copy2(PROJECT_ROOT / "manifest/releases.json", root / "manifest/releases.json")
            for name in (
                "patches/unaccepted.SRWFP",
                "releases/candidate.JSON",
                "receipts/candidate.JSON",
            ):
                path = root / name
                path.parent.mkdir(parents=True, exist_ok=True)
                path.write_bytes(b"candidate")

            with verifier_root(root):
                files = [path for path in root.rglob("*") if path.is_file()]
                verifier.validate_index(files)
                joined = "\n".join(verifier.errors)
                self.assertIn("unaccepted or unindexed patch payload is forbidden: patches/unaccepted.SRWFP", joined)
                self.assertIn("unindexed candidate release manifest", joined)
                self.assertIn("unindexed acceptance receipt", joined)

    def test_withdrawn_v01_artifacts_are_byte_immutable_and_unindexed(self) -> None:
        verifier.errors.clear()
        files = verifier.repository_files()
        verifier.validate_withdrawn_release_artifacts(files)
        self.assertEqual(verifier.errors, [])

        index = json.loads((PROJECT_ROOT / "manifest/releases.json").read_text(encoding="utf-8"))
        withdrawn_id = "srwf-f-20260814-v0-1"
        self.assertNotIn(withdrawn_id, {row["id"] for row in index["releases"]})
        self.assertNotIn(
            withdrawn_id,
            {game["defaultReleaseId"] for game in index["games"]},
        )
        for name, expected_sha256 in verifier.WITHDRAWN_RELEASE_ARTIFACT_ALLOWLIST.items():
            archive_path = PROJECT_ROOT / verifier.RELEASE_ARCHIVE_PATH
            if archive_path.is_file():
                archive = json.loads(archive_path.read_text())
                artifacts = {artifact["path"]:artifact for row in archive["archivedReleases"] for artifact in row["artifacts"]}
                self.assertEqual(artifacts[name]["sha256"], expected_sha256)
                self.assertFalse((PROJECT_ROOT / name).exists())
            else:
                self.assertEqual(hashlib.sha256((PROJECT_ROOT / name).read_bytes()).hexdigest(), expected_sha256)

    def test_withdrawn_v01_artifact_tampering_is_rejected(self) -> None:
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory).resolve()
            for name in verifier.WITHDRAWN_RELEASE_ARTIFACT_ALLOWLIST:
                path = root / name
                path.parent.mkdir(parents=True, exist_ok=True)
                path.write_bytes(b"tampered")

            # Legacy transition coverage; the finalized pinned archive path
            # never falls back to accepting restored historical artifacts.
            with verifier_root(root), mock_patch.object(verifier, "RELEASE_ARCHIVE_SHA256", None):
                files = [path for path in root.rglob("*") if path.is_file()]
                verifier.validate_withdrawn_release_artifacts(files)
                self.assertEqual(
                    sum("withdrawn historical artifact hash mismatch" in error for error in verifier.errors),
                    len(verifier.WITHDRAWN_RELEASE_ARTIFACT_ALLOWLIST),
                )

    def test_finalized_archive_cannot_be_removed_even_if_legacy_files_are_restored(self) -> None:
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            for name in verifier.WITHDRAWN_RELEASE_ARTIFACT_ALLOWLIST:
                path = root / name
                path.parent.mkdir(parents=True, exist_ok=True)
                path.write_bytes(b"synthetic restored historical artifact")
            with verifier_root(root), mock_patch.object(verifier, "RELEASE_ARCHIVE_SHA256", "a"*64):
                verifier.validate_withdrawn_release_artifacts([path for path in root.rglob("*") if path.is_file()])
                self.assertIn("release archive: verified archive metadata is missing or not a regular file", verifier.errors)

    def test_verified_archive_covers_every_removed_triplet_without_shipping_game_data(self) -> None:
        archive = synthetic_release_archive()
        archive["backup"]["archiveFiles"][0]["entries"].append({
            "path":"manifest/releases.json", "bytes":50, "sha256":"c"*64})
        self.assertEqual(archive_errors(archive), [])

    def test_archive_metadata_requires_the_pinned_verified_receipt_bytes(self) -> None:
        archive = synthetic_release_archive()
        original = (json.dumps(archive, ensure_ascii=False, indent=2)+"\n").encode()
        pin = hashlib.sha256(original).hexdigest()
        archive["backup"]["archiveFiles"][0]["sha256"] = "d"*64
        self.assertIn("metadata SHA-256", "\n".join(archive_errors(archive, original_pin=pin)))
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            write_json(root / verifier.RELEASE_ARCHIVE_PATH, archive)
            with verifier_root(root), mock_patch.object(verifier, "RELEASE_ARCHIVE_SHA256", None):
                verifier.validate_release_archive([root / verifier.RELEASE_ARCHIVE_PATH])
                self.assertIn("metadata SHA-256", "\n".join(verifier.errors))

    def test_archive_requires_actual_readback_claim_and_complete_matching_entries(self) -> None:
        for fault in ["unverified", "missing", "wrong-sha", "wrong-size", "duplicate"]:
            with self.subTest(fault=fault):
                archive = synthetic_release_archive()
                container = archive["backup"]["archiveFiles"][0]
                if fault == "unverified": container["readbackVerified"] = False
                elif fault == "missing": container["entries"].pop()
                elif fault == "wrong-sha": container["entries"][0]["sha256"] = "d"*64
                elif fault == "wrong-size": container["entries"][0]["bytes"] += 1
                else: container["entries"].append(dict(container["entries"][0]))
                errors = "\n".join(archive_errors(archive))
                self.assertTrue(errors)
                self.assertIn("duplicated" if fault == "duplicate" else "lacks exact verified backup entry", errors)

    def test_archive_historical_sha_and_release_identity_cannot_be_rewritten(self) -> None:
        for fault in ["withdrawal-sha", "retained-id", "archived-id", "duplicate-id", "state", "game", "source"]:
            with self.subTest(fault=fault):
                archive = synthetic_release_archive()
                if fault == "withdrawal-sha":
                    artifact = archive["archivedReleases"][0]["artifacts"][0]
                    artifact["sha256"] = "e"*64
                    for entry in archive["backup"]["archiveFiles"][0]["entries"]:
                        if entry["path"] == artifact["path"]: entry["sha256"] = "e"*64
                elif fault == "retained-id": archive["retainedReleaseIds"][0] = "srwf-f-20260823-v0-3"
                elif fault == "archived-id": archive["archivedReleases"][0]["id"] = "unreviewed-release"
                elif fault == "duplicate-id": archive["archivedReleases"][1] = dict(archive["archivedReleases"][0])
                elif fault == "state": archive["archivedReleases"][0]["previousState"] = "INDEXED_ACCEPTED"
                elif fault == "game": archive["archivedReleases"][0]["gameId"] = "srwf-final"
                else: archive["sourceCommit"] = "f"*40
                errors = "\n".join(archive_errors(archive))
                self.assertTrue(errors)
                if fault == "withdrawal-sha": self.assertIn("original withdrawn artifact SHA-256 changed", errors)

    def test_archived_file_reintroduction_is_rejected_for_all_three_artifact_kinds(self) -> None:
        for name in sorted(verifier.archived_artifact_paths("srwf-f-20260823-v0-3")):
            with self.subTest(path=name):
                errors = "\n".join(archive_errors(synthetic_release_archive(), reintroduced=name))
                self.assertIn(f"archived release artifact must not be reintroduced: {name}", errors)

    def test_november_retirement_requires_exact_readback_and_blocks_reintroduction(self) -> None:
        pristine = json.loads((PROJECT_ROOT / verifier.RETIREMENT_ARCHIVE_PATH).read_text())
        rid = "srwf-final-20260928-v0-2-c"
        retired = f"patches/{rid}.srwfp"
        for fault in ("none", "pin", "readback", "triplet", "reintroduced"):
            with self.subTest(fault=fault), tempfile.TemporaryDirectory() as directory:
                root = Path(directory)
                archive = json.loads(json.dumps(pristine))
                ledger = root / verifier.RETIREMENT_ARCHIVE_PATH
                if fault == "readback":
                    archive["backup"]["readbackVerified"] = False
                elif fault == "triplet":
                    archive["backup"]["entries"] = [entry for entry in archive["backup"]["entries"] if entry["path"] != retired]
                write_json(ledger, archive)
                files = [ledger]
                if fault == "reintroduced":
                    path = root / retired
                    path.parent.mkdir()
                    path.write_bytes(b"synthetic reintroduction")
                    files.append(path)
                pin = "0"*64 if fault == "pin" else hashlib.sha256(ledger.read_bytes()).hexdigest()
                with verifier_root(root), mock_patch.object(verifier, "RETIREMENT_ARCHIVE_SHA256", pin):
                    verifier.validate_retirement_archive(files)
                    if fault == "none":
                        self.assertEqual(verifier.errors, [])
                    elif fault == "reintroduced":
                        self.assertIn(f"archived release artifact must not be reintroduced: {retired}", verifier.errors)
                    else:
                        self.assertTrue(verifier.errors)

    def test_archive_rejects_unsafe_entry_paths_game_files_and_drive_id_mismatch(self) -> None:
        for fault in ["../private.json", "/private.json", "game.bin", "payload.srwfp?upload=1", "url-id", "bool-size"]:
            with self.subTest(fault=fault):
                archive = synthetic_release_archive()
                container = archive["backup"]["archiveFiles"][0]
                if fault == "url-id": container["url"] = "https://drive.google.com/file/d/differentFile0123456789/view"
                elif fault == "bool-size": container["entries"][0]["bytes"] = True
                else: container["entries"][0]["path"] = fault
                self.assertTrue(archive_errors(archive))

    def test_retention_requires_one_complete_family_per_game_and_the_exact_default(self) -> None:
        index = json.loads((PROJECT_ROOT / "manifest/releases.json").read_text())
        releases = [row for row in index["releases"] if row["id"] in verifier.RETAINED_RELEASE_IDS]
        with verifier_root(PROJECT_ROOT):
            verifier.validate_retained_release_families(releases, index["games"])
            self.assertEqual(verifier.errors, [])
        for fault in ["missing-font", "old-family", "duplicate", "wrong-game", "previous-default"]:
            with self.subTest(fault=fault):
                rows = json.loads(json.dumps(releases))
                games = json.loads(json.dumps(index["games"]))
                if fault == "missing-font": rows.pop()
                elif fault == "old-family": rows[0]["id"] = "srwf-final-20260921-v0-1-a"
                elif fault == "duplicate": rows[1] = dict(rows[0])
                elif fault == "wrong-game": rows[0]["gameId"] = "srwf-f"
                else: games[0]["defaultReleaseId"] = "srwf-f-20260928-v0-5-b"
                with verifier_root(PROJECT_ROOT):
                    verifier.validate_retained_release_families(rows, games)
                    self.assertTrue(verifier.errors)

    def test_archived_release_cannot_be_reindexed_even_with_the_old_accepted_state(self) -> None:
        index = json.loads((PROJECT_ROOT / "manifest/releases.json").read_text())
        index["releases"] = [row for row in index["releases"] if row["id"] in verifier.RETAINED_RELEASE_IDS]
        archived_id = "srwf-f-20260823-v0-3"
        index["releases"].append({"id":archived_id, "gameId":"srwf-f", "state":"ACCEPTED",
            "label":"Archived accepted", "manifest":f"releases/{archived_id}.json", "manifestSha256":"a"*64})
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            shutil.copytree(PROJECT_ROOT / "schemas", root / "schemas")
            write_json(root / "manifest/releases.json", index)
            write_json(root / verifier.RELEASE_ARCHIVE_PATH, synthetic_release_archive())
            with verifier_root(root), mock_patch.object(verifier, "validate_release_manifest", return_value=(None,None,None)):
                verifier.validate_index([path for path in root.rglob("*") if path.is_file()])
                self.assertIn(f"archived release must not be indexed: {archived_id}", verifier.errors)

    def test_symbolic_links_are_forbidden(self) -> None:
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory).resolve()
            shutil.copy2(PROJECT_ROOT / ".gitignore", root / ".gitignore")
            target = root / "ordinary.txt"
            target.write_text("ordinary", encoding="utf-8")
            link = root / "linked.txt"
            link.symlink_to(target.name)
            with verifier_root(root):
                verifier.validate_forbidden_artifacts([root / ".gitignore", link])
                self.assertTrue(any("symbolic link is forbidden" in error for error in verifier.errors))

    def test_binary_asset_suffixes_require_real_bounded_containers(self) -> None:
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory).resolve()
            assets = root / "assets"
            assets.mkdir()
            valid_png = assets / "valid.png"
            valid_png.write_bytes(minimal_png())
            disguised = []
            for suffix in sorted(verifier.PUBLIC_ASSET_SUFFIXES):
                path = assets / f"disguised{suffix}"
                path.write_bytes(b"renamed proprietary bytes")
                disguised.append(path)
            allowlist = {
                path.relative_to(root).as_posix(): hashlib.sha256(path.read_bytes()).hexdigest()
                for path in [valid_png, *disguised]
            }
            with verifier_root(root), public_asset_allowlist(allowlist):
                verifier.validate_public_binary_assets([valid_png, *disguised])
                joined = "\n".join(verifier.errors)
                self.assertNotIn("valid.png", joined)
                for path in disguised:
                    self.assertIn(path.name, joined)

    def test_binary_asset_requires_exact_path_and_sha_approval(self) -> None:
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory).resolve()
            path = root / "assets/approved.png"
            path.parent.mkdir()
            path.write_bytes(minimal_png())
            digest = hashlib.sha256(path.read_bytes()).hexdigest()

            with verifier_root(root), public_asset_allowlist({}):
                verifier.validate_public_binary_assets([path])
                self.assertTrue(any("not explicitly path+SHA allowlisted" in error for error in verifier.errors))

            with verifier_root(root), public_asset_allowlist({"assets/approved.png": "0" * 64}):
                verifier.validate_public_binary_assets([path])
                self.assertTrue(any("SHA-256 does not match" in error for error in verifier.errors))

            with verifier_root(root), public_asset_allowlist({"assets/approved.png": digest}):
                verifier.validate_public_binary_assets([path])
                self.assertEqual(verifier.errors, [])

    def test_binary_asset_size_cap_is_enforced_before_parsing(self) -> None:
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory).resolve()
            oversized = root / "assets/oversized.png"
            oversized.parent.mkdir()
            with oversized.open("wb") as handle:
                handle.truncate(verifier.PUBLIC_ASSET_MAX + 1)
            digest = hashlib.sha256(oversized.read_bytes()).hexdigest()
            with verifier_root(root), public_asset_allowlist({"assets/oversized.png": digest}):
                verifier.validate_public_binary_assets([oversized])
                self.assertTrue(any("byte cap" in error for error in verifier.errors))

    def test_binary_asset_aggregate_cap_is_enforced(self) -> None:
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory).resolve()
            assets = root / "assets"
            assets.mkdir()
            paths = [assets / "one.png", assets / "two.png"]
            for path in paths:
                path.write_bytes(minimal_png())
            allowlist = {
                path.relative_to(root).as_posix(): hashlib.sha256(path.read_bytes()).hexdigest()
                for path in paths
            }
            original_cap = verifier.PUBLIC_ASSET_TOTAL_MAX
            with verifier_root(root), public_asset_allowlist(allowlist):
                try:
                    verifier.PUBLIC_ASSET_TOTAL_MAX = sum(path.stat().st_size for path in paths) - 1
                    verifier.validate_public_binary_assets(paths)
                    self.assertTrue(any("repository cap" in error for error in verifier.errors))
                finally:
                    verifier.PUBLIC_ASSET_TOTAL_MAX = original_cap

    def test_all_non_test_web_sources_are_scanned(self) -> None:
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory).resolve()
            (root / "index.html").write_text(exact_csp_meta(), encoding="utf-8")
            write_json(root / "package.json", {
                "private": True,
                "scripts": verifier.EXPECTED_PACKAGE_SCRIPTS,
            })
            sources = {
                "hidden.html": '<img src="//remote.example/image.png">',
                "hidden.htm": '<script src="//remote.example/code.js"></script>',
                "hidden.shtml": '<script src="//remote.example/code.js"></script>',
                "hidden.xhtml": '<script src="//remote.example/code.js"></script>',
                "hidden.svg": '<svg><image href="//remote.example/image.png"/></svg>',
                "hidden.css": '@import url("//remote.example/style.css");',
                "hidden.js": 'new WebSocket("./socket");',
                "hidden.mjs": 'fetch("./collect", { method: `POST` });',
                "loader.mjs": 'import "./tests/fixture.mjs";',
                "loader.html": '<script src="./tests/fixture.mjs"></script>',
                "loader.css": '@import "./\\74 ests/fixture.css";',
                "tests/fixture.mjs": 'fetch("//ignored.example", { method: "POST" });',
            }
            paths = []
            for name, source in sources.items():
                path = root / name
                path.parent.mkdir(parents=True, exist_ok=True)
                path.write_text(source, encoding="utf-8")
                paths.append(path)
            with verifier_root(root):
                verifier.validate_static_site([root / "index.html", root / "package.json", *paths])
                joined = "\n".join(verifier.errors)
                for name in (
                    "hidden.html", "hidden.htm", "hidden.shtml", "hidden.xhtml", "hidden.svg",
                    "hidden.css", "hidden.js", "hidden.mjs",
                ):
                    self.assertIn(name, joined)
                self.assertIn("loader.mjs", joined)
                self.assertIn("loader.html", joined)
                self.assertIn("loader.css", joined)
                self.assertIn("excluded test source", joined)
                self.assertNotIn("tests/fixture.mjs: external/CDN", joined)
                self.assertNotIn("tests/fixture.mjs: upload or network-write", joined)

    def test_svg_namespace_declaration_is_the_only_allowed_svg_url(self) -> None:
        # 표준 SVG 는 namespace 선언 없이는 규격에 맞지 않는다. 그 두 URI 는
        # 브라우저가 절대 가져오지 않는 XML 식별자이므로 예외를 두되, 예외는
        # .svg 파일의 xmlns/xmlns:xlink 속성 형태에만 적용되어야 한다.
        allowed = {
            "plain.svg": '<svg xmlns="http://www.w3.org/2000/svg"><rect width="1" height="1"/></svg>',
            "xlink.svg": (
                '<svg xmlns="http://www.w3.org/2000/svg" '
                'xmlns:xlink="http://www.w3.org/1999/xlink">'
                '<use xlink:href="#local"/></svg>'
            ),
        }
        rejected = {
            # 같은 URI 라도 속성이 xmlns 가 아니면 실제 가져오기 시도다.
            "dereferenced.svg": (
                '<svg xmlns="http://www.w3.org/2000/svg">'
                '<image xlink:href="http://www.w3.org/2000/svg/logo.png"/></svg>'
            ),
            "remote-use.svg": (
                '<svg xmlns="http://www.w3.org/2000/svg">'
                '<use href="https://remote.example/sprite.svg#icon"/></svg>'
            ),
            "protocol-relative.svg": (
                '<svg xmlns="http://www.w3.org/2000/svg">'
                '<image href="//remote.example/image.png"/></svg>'
            ),
            "remote-style.svg": (
                '<svg xmlns="http://www.w3.org/2000/svg"><style>'
                '@import url("https://cdn.example/style.css");</style></svg>'
            ),
            "remote-script.svg": (
                '<svg xmlns="http://www.w3.org/2000/svg">'
                '<script href="https://cdn.example/code.js"/></svg>'
            ),
            # 예외는 .svg 에만 적용된다. 다른 활성 웹 소스는 그대로 걸린다.
            "namespace.html": '<p>http://www.w3.org/2000/svg</p>',
            "namespace.css": '/* xmlns="http://www.w3.org/2000/svg" */',
        }
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory).resolve()
            (root / "index.html").write_text(exact_csp_meta(), encoding="utf-8")
            write_json(root / "package.json", {
                "private": True,
                "scripts": verifier.EXPECTED_PACKAGE_SCRIPTS,
            })
            paths = []
            for name, source in {**allowed, **rejected}.items():
                path = root / name
                path.write_text(source, encoding="utf-8")
                paths.append(path)
            with verifier_root(root):
                verifier.validate_static_site([root / "index.html", root / "package.json", *paths])
                external = [
                    error for error in verifier.errors if "external/CDN URL is forbidden" in error
                ]
                joined = "\n".join(external)
                for name in rejected:
                    self.assertIn(f"{name}: external/CDN URL is forbidden", joined)
                for name in allowed:
                    self.assertNotIn(f"{name}: external/CDN URL is forbidden", joined)

        # 네트워크 쓰기 검사는 원문 그대로 읽어야 한다. namespace 제거가
        # 다른 검사를 가려서는 안 된다.
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory).resolve()
            (root / "index.html").write_text(exact_csp_meta(), encoding="utf-8")
            write_json(root / "package.json", {
                "private": True,
                "scripts": verifier.EXPECTED_PACKAGE_SCRIPTS,
            })
            beacon = root / "beacon.svg"
            beacon.write_text(
                '<svg xmlns="http://www.w3.org/2000/svg">'
                '<script>navigator.sendBeacon("./collect");</script></svg>',
                encoding="utf-8",
            )
            with verifier_root(root):
                verifier.validate_static_site(
                    [root / "index.html", root / "package.json", beacon]
                )
                self.assertIn(
                    "beacon.svg: upload or network-write API is forbidden",
                    "\n".join(verifier.errors),
                )

    def test_csp_requires_one_effective_structured_meta(self) -> None:
        comment_only = f"<html><head><!-- {exact_csp_meta()} --></head><body></body></html>"
        weak_meta_with_policy_comment = (
            "<html><head>"
            "<meta http-equiv=\"Content-Security-Policy\" content=\"default-src *\">"
            f"<!-- {exact_csp_meta()} -->"
            "</head><body></body></html>"
        )
        meta_after_body = f"<html><head></head><body></body>{exact_csp_meta()}</html>"
        for document in (comment_only, weak_meta_with_policy_comment, meta_after_body):
            verifier.errors.clear()
            verifier.validate_index_csp(document)
            self.assertTrue(any("Content-Security-Policy meta" in error for error in verifier.errors))

        verifier.errors.clear()
        verifier.validate_index_csp(exact_csp_meta())
        self.assertEqual(verifier.errors, [])

    def test_relative_references_reject_traversal_and_encoding(self) -> None:
        self.assertTrue(
            verifier.is_safe_relative(
                "releases/v5-r001.json", prefix="releases/", suffix=".json"
            )
        )
        for value in (
            "releases/a/../v5-r001.json",
            "releases//v5-r001.json",
            "releases/%2e%2e/v5-r001.json",
        ):
            self.assertFalse(verifier.is_safe_relative(value, prefix="releases/", suffix=".json"))

    def test_hook_contract_is_exact_and_network_free(self) -> None:
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory).resolve()
            hook = root / ".githooks/pre-commit"
            hook.parent.mkdir()
            hook.write_text("\n".join(verifier.EXPECTED_PRE_COMMIT_LINES) + "\n", encoding="utf-8")
            hook.chmod(0o755)
            with verifier_root(root):
                verifier.validate_pre_commit_hook()
                self.assertEqual(verifier.errors, [])
                hook.write_text(hook.read_text(encoding="utf-8") + "curl https://example.invalid\n")
                verifier.validate_pre_commit_hook()
                self.assertTrue(any("complete local npm test suite" in error for error in verifier.errors))

    def test_complete_synthetic_accepted_release_is_cross_checked(self) -> None:
        release_id = "v5-r999"
        target_hash = "11" * 32
        commit = "33" * 20
        body = struct.pack(">QI", 0, 1) + hashlib.sha256(b"\x00").digest() + b"\xff"
        header = bytearray(verifier.PATCH_HEADER_SIZE)
        header[:8] = verifier.PATCH_MAGIC
        struct.pack_into(
            ">IQQQ",
            header,
            8,
            1,
            verifier.STOCK_PROFILE["size"],
            verifier.STOCK_PROFILE["size"],
            len(body),
        )
        header[36:68] = bytes.fromhex(verifier.STOCK_PROFILE["sha256"])
        header[68:100] = bytes.fromhex(target_hash)
        payload = bytes(header) + zlib.compress(body)

        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory).resolve()
            shutil.copytree(PROJECT_ROOT / "schemas", root / "schemas")
            patch_path = root / f"patches/{release_id}.srwfp"
            patch_path.parent.mkdir()
            patch_path.write_bytes(payload)
            patch_hash = hashlib.sha256(payload).hexdigest()
            receipt = {
                "schema": "srwf-kor.acceptance-receipt.v1",
                "releaseId": release_id,
                "state": "ACCEPTED",
                "acceptedAt": "2026-08-09T12:34:56Z",
                "stockProfileId": verifier.STOCK_PROFILE["id"],
                "sourceSha256": verifier.STOCK_PROFILE["sha256"],
                "targetSha256": target_hash,
                "patchSha256": patch_hash,
                "v5Commit": commit,
                "gates": {
                    "staticStructure": "PASS",
                    "runtimeConsumption": "PASS",
                    "visualLayout": "PASS",
                    "longPlayProgression": "PASS",
                },
                "decisionAuthority": "synthetic test authority",
            }
            receipt_path = root / f"receipts/{release_id}.acceptance.json"
            write_json(receipt_path, receipt)
            release = {
                "schema": "srwf-kor.public-release.v1",
                "id": release_id,
                "state": "ACCEPTED",
                "version": "r999",
                "title": "Synthetic accepted release",
                "publishedAt": "2026-08-09T12:35:00Z",
                "source": {
                    "profileId": verifier.STOCK_PROFILE["id"],
                    "size": verifier.STOCK_PROFILE["size"],
                    "sha256": verifier.STOCK_PROFILE["sha256"],
                },
                "target": {
                    "filename": "SRWF-KOR-r999.bin",
                    "cueFilename": "SRWF-KOR-r999.cue",
                    "size": verifier.STOCK_PROFILE["size"],
                    "sha256": target_hash,
                },
                "patch": {
                    "format": "srwf.sparse-byte-delta.v1",
                    "url": f"patches/{release_id}.srwfp",
                    "size": len(payload),
                    "sha256": patch_hash,
                    "recordCount": 1,
                    "bodyUncompressedSize": len(body),
                },
                "provenance": {
                    "v5Commit": commit,
                    "buildReceiptSha256": "44" * 32,
                    "acceptanceReceiptSha256": hashlib.sha256(receipt_path.read_bytes()).hexdigest(),
                },
            }
            release_path = root / f"releases/{release_id}.json"
            write_json(release_path, release)
            index = {
                "$schema": "../schemas/releases.schema.json",
                "schema": "srwf-kor.public-release-index.v2",
                "project": {"id": "srwf-kor-v5", "status": "HAS_ACCEPTED_RELEASE"},
                "games": [
                    {
                        "id": "srwf-f",
                        "label": "슈퍼로봇대전 F",
                        "status": "HAS_ACCEPTED_RELEASE",
                        "defaultReleaseId": release_id,
                    },
                    {
                        "id": "srwf-final",
                        "label": "슈퍼로봇대전 F 완결편",
                        "status": "NO_ACCEPTED_RELEASE",
                        "defaultReleaseId": None,
                    },
                ],
                "stock_profiles": [{
                    "gameId": "srwf-f",
                    **verifier.STOCK_PROFILE,
                    "label": "Synthetic stock",
                }],
                "releases": [{
                    "gameId": "srwf-f",
                    "id": release_id,
                    "state": "ACCEPTED",
                    "label": "Synthetic accepted release",
                    "manifest": f"releases/{release_id}.json",
                    "manifestSha256": hashlib.sha256(release_path.read_bytes()).hexdigest(),
                }],
            }
            write_json(root / "manifest/releases.json", index)

            with verifier_root(root):
                files = [path for path in root.rglob("*") if path.is_file()]
                verifier.validate_index(files)
                self.assertEqual(verifier.errors, [])

    def test_per_game_default_and_availability_fail_closed(self) -> None:
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory).resolve()
            copy_public_release_tree(root)
            index_path = root / "manifest/releases.json"
            index = json.loads(index_path.read_text(encoding="utf-8"))
            final_game = next(game for game in index["games"] if game["id"] == "srwf-final")
            final_game["status"] = "HAS_ACCEPTED_RELEASE"
            final_game["defaultReleaseId"] = index["releases"][0]["id"]
            index["releases"] = [
                row for row in index["releases"]
                if row["gameId"] != "srwf-final"
            ]
            write_json(index_path, index)

            with verifier_root(root):
                files = [path for path in root.rglob("*") if path.is_file()]
                verifier.validate_index(files)
                joined = "\n".join(verifier.errors)
                self.assertIn("game srwf-final: HAS_ACCEPTED_RELEASE requires at least one release row", joined)
                self.assertIn("defaultReleaseId must reference its own accepted release", joined)

    def test_cross_game_release_and_profile_bindings_fail_closed(self) -> None:
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory).resolve()
            copy_public_release_tree(root)
            index_path = root / "manifest/releases.json"
            index = json.loads(index_path.read_text(encoding="utf-8"))
            index["games"][0]["status"] = "NO_ACCEPTED_RELEASE"
            index["games"][0]["defaultReleaseId"] = None
            index["games"][1]["status"] = "HAS_ACCEPTED_RELEASE"
            index["games"][1]["defaultReleaseId"] = index["releases"][0]["id"]
            for row in index["releases"]:
                row["gameId"] = "srwf-final"
            write_json(index_path, index)

            with verifier_root(root):
                files = [path for path in root.rglob("*") if path.is_file()]
                verifier.validate_index(files)
                joined = "\n".join(verifier.errors)
                self.assertIn("source profile belongs to a different game", joined)

    def test_duplicate_game_or_unpinned_stock_profile_is_rejected(self) -> None:
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory).resolve()
            copy_public_release_tree(root)
            index_path = root / "manifest/releases.json"
            index = json.loads(index_path.read_text(encoding="utf-8"))
            index["games"][1]["id"] = "srwf-f"
            index["stock_profiles"][0]["sha256"] = "00" * 32
            write_json(index_path, index)

            with verifier_root(root):
                files = [path for path in root.rglob("*") if path.is_file()]
                verifier.validate_index(files)
                joined = "\n".join(verifier.errors)
                self.assertIn("duplicate game id", joined)
                self.assertIn("sha256 is not exact", joined)

    def test_font_release_groups_fail_closed_before_publication(self) -> None:
        def row(release_id: str, label: str = "2026.09.09 · v0.4", game_id: str = "srwf-f") -> dict[str, str]:
            return {"gameId": game_id, "id": release_id, "label": label}

        cases = {
            "mixes a legacy id": [row("srwf-f-20260909-v0-4"), row("srwf-f-20260909-v0-4-a")],
            "must share one label": [
                row("srwf-f-20260909-v0-4-a"),
                row("srwf-f-20260909-v0-4-b", "2026.09.09 · v0.4 (설치 비권장)"),
            ],
        }
        for message, rows in cases.items():
            with self.subTest(message=message):
                verifier.errors.clear()
                verifier.validate_font_release_groups(rows)
                self.assertIn(message, "\n".join(verifier.errors))

        verifier.errors.clear()
        verifier.validate_font_release_groups([
            row("srwf-f-20260909-v0-4-a"),
            row("srwf-f-20260909-v0-4-b"),
            row("srwf-f-20260909-v0-4-1-a", "2026.09.09 · v0.4.1"),
            row("srwf-final-20260909-v0-4-a", game_id="srwf-f"),
            row("srwf-final-20260909-v0-1-a", "2026.09.09 · v0.1", "srwf-final"),
        ])
        verifier.validate_font_release_groups(
            json.loads((PROJECT_ROOT / "manifest/releases.json").read_text(encoding="utf-8"))["releases"]
        )
        self.assertEqual(verifier.errors, [])
        verifier.errors.clear()


def v2_replace(offset: int, replacement: bytes, preimage: bytes = bytes(32)) -> bytes:
    return b"\x01" + struct.pack(">QI", offset, len(replacement)) + preimage + replacement


def v2_copy(offset: int, length: int, source_offset: int, digest: bytes = bytes(32)) -> bytes:
    return b"\x02" + struct.pack(">QIQ", offset, length, source_offset) + digest


def v2_literal(offset: int, data: bytes) -> bytes:
    return b"\x03" + struct.pack(">QI", offset, len(data)) + data


def make_v2_patch(
    source_size: int,
    target_size: int,
    records: list[bytes],
    *,
    counts: list[int] | None = None,
    sums: list[int] | None = None,
    body_size: int | None = None,
    magic: bytes = verifier.PATCH_V2_MAGIC,
    body_extra: bytes = b"",
    compressed: bytes | None = None,
    source_sha256: bytes = b"\x11" * 32,
    target_sha256: bytes = b"\x22" * 32,
) -> bytes:
    """Build a wire-level SRWFKP2 payload without any source-sized fixture."""
    body = b"".join(records) + body_extra
    if counts is None:
        counts = [sum(1 for record in records if record[0] == kind) for kind in (1, 2, 3)]
    if sums is None:
        sums = [
            sum(struct.unpack_from(">I", record, 9)[0] for record in records if record[0] == kind)
            for kind in (2, 3)
        ]
    header = bytearray(verifier.PATCH_V2_HEADER_SIZE)
    header[:8] = magic
    struct.pack_into(
        ">IQQQ",
        header,
        8,
        sum(counts),
        source_size,
        target_size,
        len(body) if body_size is None else body_size,
    )
    header[36:68] = source_sha256
    header[68:100] = target_sha256
    struct.pack_into(">IIIQQ", header, 100, *counts, *sums)
    return bytes(header) + (zlib.compress(body, 9) if compressed is None else compressed)


class SrwfpV2InspectionTests(unittest.TestCase):
    """Structural v2 rules; the same shapes as scratchpad v2neg.py and the JS tests."""

    SOURCE = 8192
    TARGET = 9192

    def setUp(self) -> None:
        verifier.errors.clear()
        self.good = [
            v2_replace(100, b"\xaa" * 64),
            v2_replace(6144, b"\xbb" * 1000),
            v2_copy(7144, 2048, 6144),
        ]
        self.good_literal = [
            v2_replace(100, b"\xaa" * 64),
            v2_replace(6144, b"\xbb" * 1000),
            v2_copy(7144, 1856, 6144),
            v2_literal(9000, bytes(range(192))),
        ]

    def tearDown(self) -> None:
        verifier.errors.clear()

    def patch(self, records: list[bytes] | None = None, **options: Any) -> bytes:
        source_size = options.pop("source_size", self.SOURCE)
        target_size = options.pop("target_size", self.TARGET)
        return make_v2_patch(
            source_size, target_size, self.good if records is None else records, **options
        )

    def test_valid_v2_descriptors_are_exact(self) -> None:
        for records, copy_bytes, literal_bytes in (
            (self.good, 2048, 0),
            (self.good_literal, 1856, 192),
        ):
            payload = self.patch(records)
            descriptor = verifier.inspect_srwfp_v2(payload)
            self.assertEqual(descriptor["patchSize"], len(payload))
            self.assertEqual(descriptor["patchSha256"], hashlib.sha256(payload).hexdigest())
            self.assertEqual(descriptor["sourceSize"], self.SOURCE)
            self.assertEqual(descriptor["targetSize"], self.TARGET)
            self.assertEqual(descriptor["sourceSha256"], "11" * 32)
            self.assertEqual(descriptor["targetSha256"], "22" * 32)
            self.assertEqual(descriptor["recordCount"], len(records))
            self.assertEqual(descriptor["bodyUncompressedSize"], len(b"".join(records)))
            self.assertEqual(descriptor["format"], verifier.PATCH_FORMAT_V2)
            self.assertEqual(descriptor["copyBytes"], copy_bytes)
            self.assertEqual(descriptor["literalBytes"], literal_bytes)
            self.assertEqual(verifier.inspect_srwfp_v2_cached(payload), descriptor)

    def test_v1_and_v2_inspectors_never_cross(self) -> None:
        with self.assertRaisesRegex(verifier.SrwfpFormatError, "magic is not SRWFKP1"):
            verifier.inspect_srwfp(self.patch())
        v1_payload, _, _ = make_patch(bytes(range(64)), [(2, b"\xf0\xf1")])
        with self.assertRaisesRegex(verifier.SrwfpFormatError, "magic is not SRWFKP2"):
            verifier.inspect_srwfp_v2(v1_payload + bytes(40))

    def test_structural_negative_cases_fail_closed(self) -> None:
        good = self.good
        body = b"".join(good)
        unknown = b"\x04" + good[0][1:]
        empty = b"\x01" + struct.pack(">QI", 50, 0) + bytes(32)
        unsafe = bytearray(self.patch())
        struct.pack_into(">Q", unsafe, 112, 2**60)
        unsummed = bytearray(self.patch())
        struct.pack_into(">I", unsummed, 8, len(good) + 1)
        cases = {
            "magic is not SRWFKP2": self.patch(magic=verifier.PATCH_MAGIC),
            "shorter than its v2 header": self.patch()[:120],
            "safe integer": bytes(unsafe),
            "non-empty source": self.patch(source_size=0),
            "larger than the source": self.patch(target_size=self.SOURCE),
            "growth exceeds": self.patch(target_size=self.SOURCE + verifier.V2_GROWTH_MAX + 1),
            "body exceeds": self.patch(body_size=verifier.BODY_MAX + 1),
            "COPY record count exceeds": self.patch(counts=[2, 65_537, 0]),
            "do not sum": bytes(unsummed),
            "LITERAL bytes exceed": self.patch(sums=[2048, 1001]),
            "too small for its declared records": self.patch(body_size=46 * 2 + 53 - 1),
            "record kinds do not match": self.patch(counts=[1, 1, 1], sums=[2048, 0]),
            "byte totals": self.patch(sums=[2047, 0]),
            "decompressed body": self.patch(body_size=len(body) - 1),
            "trailing bytes": self.patch(body_extra=b"\x00"),
            "unknown kind": self.patch([unknown, *good[1:]]),
            "zero length": self.patch([empty, *good]),
            "duplicates": self.patch([good[0], v2_replace(100, b"\xaa" * 10), *good[1:]]),
            "not sorted": self.patch([good[1], good[0], good[2]]),
            "overlaps": self.patch([good[0], v2_replace(120, b"\xaa" * 10), *good[1:]]),
            "exceeds the target bounds": self.patch([*good[:2], v2_copy(7144, 2049, 6143)]),
            "REPLACE extends beyond the source": self.patch(
                [*good[:2], v2_replace(8100, b"\xcc" * 100)]
            ),
            "LITERAL bytes inside the source": self.patch(
                [good[0], v2_literal(6144, b"\xbb" * 1000), good[2]]
            ),
            "COPY source range is outside": self.patch([*good[:2], v2_copy(7144, 2048, 6145)]),
            "identity COPY": self.patch(
                [good[0], v2_copy(6144, 64, 6144), v2_replace(6208, b"\xbb" * 936), good[2]]
            ),
            "shorter than 64": self.patch(
                [*good[:2], v2_copy(7144, 63, 6144), v2_copy(7207, 1985, 6207)]
            ),
            "extension gap": self.patch([*good[:2], v2_copy(7144, 2000, 6144)]),
        }
        for message, payload in cases.items():
            with self.subTest(message=message):
                with self.assertRaisesRegex(verifier.SrwfpFormatError, message):
                    verifier.inspect_srwfp_v2(payload)

        with self.assertRaises(verifier.SrwfpFormatError):
            verifier.inspect_srwfp_v2(self.patch(compressed=b"\x78\x9c" + bytes(10)))
        with self.assertRaisesRegex(verifier.SrwfpFormatError, "extension gap"):
            verifier.inspect_srwfp_v2(self.patch([
                *self.good_literal[:3], v2_literal(9001, bytes(191)),
            ]))

    def test_merge_rules_follow_record_kinds(self) -> None:
        merged_messages = {
            "replace": [v2_replace(100, b"\xaa" * 32), v2_replace(132, b"\xaa" * 32), *self.good[1:]],
            "literal": [
                *self.good_literal[:3],
                v2_literal(9000, bytes(100)),
                v2_literal(9100, bytes(92)),
            ],
            "copy": [*self.good[:2], v2_copy(7144, 1024, 6144), v2_copy(8168, 1024, 7168)],
        }
        for kind, records in merged_messages.items():
            with self.subTest(kind=kind):
                with self.assertRaisesRegex(verifier.SrwfpFormatError, "must be merged"):
                    verifier.inspect_srwfp_v2(self.patch(records))
        # Target-adjacent COPY records whose sources are not contiguous are canonical.
        split = [*self.good[:2], v2_copy(7144, 1024, 6144), v2_copy(8168, 1024, 0)]
        self.assertEqual(verifier.inspect_srwfp_v2(self.patch(split))["copyCount"], 2)

    def test_capture_budget_counts_only_carried_bytes(self) -> None:
        chunk = verifier.DOWNLOAD_CAPTURE_CHUNK_BYTES
        maximum_windows = verifier.MAX_DOWNLOAD_CAPTURE_BYTES // chunk

        def budget_patch(windows: int) -> bytes:
            source_size = windows * 2 * chunk
            records = [v2_replace(index * 2 * chunk, b"\xff") for index in range(windows)]
            # A multi-MiB COPY is never captured.
            records.append(v2_copy(source_size, 8 * chunk, 1))
            return make_v2_patch(source_size, source_size + 8 * chunk, records)

        descriptor = verifier.inspect_srwfp_v2(budget_patch(maximum_windows))
        self.assertEqual(descriptor["capturedBytes"], verifier.MAX_DOWNLOAD_CAPTURE_BYTES)
        with self.assertRaisesRegex(
            verifier.SrwfpFormatError,
            rf"sparse download requires more than {verifier.MAX_DOWNLOAD_CAPTURE_BYTES}",
        ):
            verifier.inspect_srwfp_v2(budget_patch(maximum_windows + 1))

    def test_frozen_final_g541_geometry_is_a_valid_v2_shape(self) -> None:
        stock = verifier.STOCK_PROFILES_BY_GAME["srwf-final"]
        target_size = 521_680_656
        copy_target, copy_length, copy_source = 517_799_856, 3_880_800, 516_527_424
        self.assertEqual(target_size % verifier.CD_SECTOR_BYTES, 0)
        self.assertEqual(copy_source + copy_length, stock["size"])
        self.assertEqual(copy_target + copy_length, target_size)
        self.assertEqual(((48 * 60 + 55) * 75 + 28) * verifier.CD_SECTOR_BYTES, copy_target)
        self.assertTrue(verifier.is_v2_growth_target_size(target_size, stock))
        payload = make_v2_patch(
            stock["size"],
            target_size,
            [v2_replace(16 * 2352 + 16 + 80, b"\xff"), v2_copy(copy_target, copy_length, copy_source)],
            source_sha256=bytes.fromhex(stock["sha256"]),
        )
        descriptor = verifier.inspect_srwfp_v2(payload)
        self.assertEqual((descriptor["copyCount"], descriptor["literalCount"]), (1, 0))
        self.assertEqual(descriptor["sourceSha256"], stock["sha256"])

    def test_growth_target_size_rule(self) -> None:
        stock = verifier.STOCK_PROFILES_BY_GAME["srwf-final"]
        size = stock["size"]
        self.assertTrue(verifier.is_v2_growth_target_size(size + 2352, stock))
        self.assertTrue(verifier.is_v2_growth_target_size(size + 28_532 * 2352, stock))
        for invalid in (
            size,
            size - 2352,
            size + 1,
            size + 28_534 * 2352,
            verifier.V2_TARGET_SIZE_MAX + 2352,
            True,
            None,
            float(size + 2352),
        ):
            with self.subTest(size=invalid):
                self.assertFalse(verifier.is_v2_growth_target_size(invalid, stock))
        self.assertFalse(verifier.is_v2_growth_target_size(size + 2352, None))


class SyntheticV2ReleaseTests(unittest.TestCase):
    release_id = "v5-r998"

    def build_tree(
        self,
        root: Path,
        payload: bytes,
        *,
        target_size: int,
        patch_format: str = "srwf.sparse-byte-delta.v2",
        manifest_patch: dict[str, Any] | None = None,
    ) -> None:
        release_id = self.release_id
        target_hash = "11" * 32
        commit = "33" * 20
        shutil.copytree(PROJECT_ROOT / "schemas", root / "schemas")
        patch_path = root / f"patches/{release_id}.srwfp"
        patch_path.parent.mkdir()
        patch_path.write_bytes(payload)
        patch_hash = hashlib.sha256(payload).hexdigest()
        receipt = {
            "schema": "srwf-kor.acceptance-receipt.v1",
            "releaseId": release_id,
            "state": "ACCEPTED",
            "acceptedAt": "2026-09-21T12:34:56Z",
            "stockProfileId": verifier.STOCK_PROFILE["id"],
            "sourceSha256": verifier.STOCK_PROFILE["sha256"],
            "targetSha256": target_hash,
            "patchSha256": patch_hash,
            "v5Commit": commit,
            "gates": {
                "staticStructure": "PASS",
                "runtimeConsumption": "PASS",
                "visualLayout": "PASS",
                "longPlayProgression": "NOT_CLAIMED",
            },
            "decisionAuthority": "synthetic test authority",
        }
        receipt_path = root / f"receipts/{release_id}.acceptance.json"
        write_json(receipt_path, receipt)
        release = {
            "schema": "srwf-kor.public-release.v1",
            "id": release_id,
            "state": "ACCEPTED",
            "version": "v0.1",
            "title": "Synthetic accepted growth release",
            "publishedAt": "2026-09-21T12:35:00Z",
            "source": {
                "profileId": verifier.STOCK_PROFILE["id"],
                "size": verifier.STOCK_PROFILE["size"],
                "sha256": verifier.STOCK_PROFILE["sha256"],
            },
            "target": {
                "filename": "SRWF-KOR-r998.bin",
                "cueFilename": "SRWF-KOR-r998.cue",
                "size": target_size,
                "sha256": target_hash,
            },
            "patch": {
                "format": patch_format,
                "url": f"patches/{release_id}.srwfp",
                "size": len(payload),
                "sha256": patch_hash,
                "recordCount": verifier.inspect_srwfp_v2(payload)["recordCount"]
                if payload[:8] == verifier.PATCH_V2_MAGIC
                else 1,
                "bodyUncompressedSize": verifier.inspect_srwfp_v2(payload)["bodyUncompressedSize"]
                if payload[:8] == verifier.PATCH_V2_MAGIC
                else 45,
                **(manifest_patch or {}),
            },
            "provenance": {
                "v5Commit": commit,
                "buildReceiptSha256": "44" * 32,
                "acceptanceReceiptSha256": hashlib.sha256(receipt_path.read_bytes()).hexdigest(),
            },
        }
        release_path = root / f"releases/{release_id}.json"
        write_json(release_path, release)
        write_json(root / "manifest/releases.json", {
            "$schema": "../schemas/releases.schema.json",
            "schema": "srwf-kor.public-release-index.v2",
            "project": {"id": "srwf-kor-v5", "status": "HAS_ACCEPTED_RELEASE"},
            "games": [
                {
                    "id": "srwf-f",
                    "label": "슈퍼로봇대전 F",
                    "status": "HAS_ACCEPTED_RELEASE",
                    "defaultReleaseId": release_id,
                },
                {
                    "id": "srwf-final",
                    "label": "슈퍼로봇대전 F 완결편",
                    "status": "NO_ACCEPTED_RELEASE",
                    "defaultReleaseId": None,
                },
            ],
            "stock_profiles": [{
                "gameId": "srwf-f",
                **verifier.STOCK_PROFILE,
                "label": "Synthetic stock",
            }],
            "releases": [{
                "gameId": "srwf-f",
                "id": release_id,
                "state": "ACCEPTED",
                "label": "Synthetic accepted growth release",
                "manifest": f"releases/{release_id}.json",
                "manifestSha256": hashlib.sha256(release_path.read_bytes()).hexdigest(),
            }],
        })

    def validate(self, payload: bytes, **options: Any) -> list[str]:
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory).resolve()
            self.build_tree(root, payload, **options)
            with verifier_root(root):
                files = [path for path in root.rglob("*") if path.is_file()]
                verifier.validate_index(files)
                return list(verifier.errors)

    def growth_payload(self, target_size: int) -> bytes:
        stock_size = verifier.STOCK_PROFILE["size"]
        return make_v2_patch(
            stock_size,
            target_size,
            [v2_copy(stock_size, target_size - stock_size, 0)],
            source_sha256=bytes.fromhex(verifier.STOCK_PROFILE["sha256"]),
            target_sha256=bytes.fromhex("11" * 32),
        )

    def test_complete_synthetic_v2_release_is_cross_checked(self) -> None:
        target_size = verifier.STOCK_PROFILE["size"] + 2352
        self.assertEqual(self.validate(self.growth_payload(target_size), target_size=target_size), [])

    def test_v2_manifest_rules_fail_closed(self) -> None:
        stock_size = verifier.STOCK_PROFILE["size"]
        good_size = stock_size + 2352
        payload = self.growth_payload(good_size)
        cases = {
            "v2 target size/hash is invalid": self.validate(
                self.growth_payload(stock_size + 2353), target_size=stock_size + 2353
            ),
            "patch size is outside": self.validate(
                payload, target_size=good_size, manifest_patch={"size": 128}
            ),
            "v2 patch body is too small": self.validate(
                payload,
                target_size=good_size,
                manifest_patch={"recordCount": 2, "bodyUncompressedSize": 27},
            ),
            "unsupported patch format": self.validate(
                payload, target_size=good_size, patch_format="srwf.sparse-byte-delta.v3"
            ),
        }
        for message, errors in cases.items():
            with self.subTest(message=message):
                self.assertTrue(any(message in error for error in errors), errors)

        # A v1 manifest keeps its stock-size rule and cannot authenticate a v2 payload.
        v1_errors = self.validate(
            payload, target_size=good_size, patch_format="srwf.sparse-byte-delta.v1"
        )
        self.assertTrue(any("target size/hash is invalid" in error for error in v1_errors), v1_errors)
        self.assertTrue(any("magic is not SRWFKP1" in error for error in v1_errors), v1_errors)

        # A v2 manifest cannot point at a v1 payload.
        v1_payload = make_structural_patch(stock_size, [(0, bytes(range(1, 200)))])
        v2_on_v1 = self.validate(v1_payload, target_size=good_size)
        self.assertTrue(any("magic is not SRWFKP2" in error for error in v2_on_v1), v2_on_v1)


class RetiredWebPortBoundaryTests(unittest.TestCase):
    def check(self, files):
        import tempfile
        from pathlib import Path
        from unittest.mock import patch
        from scripts import verify_repo as verifier
        with tempfile.TemporaryDirectory() as folder:
            root = Path(folder)
            paths = []
            for name, data in files.items():
                path = root / name
                path.parent.mkdir(parents=True, exist_ok=True)
                path.write_bytes(data)
                paths.append(path)
            with patch.object(verifier, 'ROOT', root), patch.object(verifier, 'errors', []):
                verifier.validate_forbidden_artifacts(paths)
                return list(verifier.errors)

    def test_hash_pin_exemption_is_gone(self):
        from scripts import verify_repo as verifier
        self.assertFalse(hasattr(verifier, 'WEB_PORT_ARTIFACTS'))
        self.assertFalse(hasattr(verifier, 'verified_web_port_artifact'))

    def test_any_webassembly_or_runtime_folder_is_rejected(self):
        errors = self.check({
            'web-port/runtime/3c1c72226a61ee8d7631/saturn.wasm': b'\x00asm\x01\x00\x00\x00',
            'web-port/runtime/3c1c72226a61ee8d7631/saturn.js': b'var Module = {};\n',
            'web-port/runtime/current.json': b'{}\n',
            'elsewhere/engine.wasm': b'\x00asm\x01\x00\x00\x00',
            'web-port/runtime/source-3c1c72226a61ee8d7631.tar.gz': b'\x1f\x8b',
        })
        for name in ('saturn.wasm', 'saturn.js', 'current.json', 'source-3c1c72226a61ee8d7631.tar.gz'):
            self.assertTrue(any('retired web-port runtime' in e and name in e for e in errors), (name, errors))
        self.assertTrue(any('elsewhere/engine.wasm' in e and 'forbidden' in e for e in errors), errors)

    def test_static_recompilation_output_is_rejected_anywhere(self):
        unit = ('#include "funcs.h"\nvoid f_06004000(SH2' + 'Context& c) {\n'
                '    c.r[15] -= 4;  // 06004000 sts.l pr,@-r15\n}\n').encode()
        table = ('extern const SH2' + 'Module* const g_sh2_' + 'modules[] = {};\n').encode()
        errors = self.check({
            'generated/p_game_000.cpp': unit,
            'docs/notes.txt': table,
            'assets/ordinary.mjs': b'export const ok = 1;\n',
        })
        self.assertTrue(any('static recompilation' in e and 'p_game_000.cpp' in e for e in errors), errors)
        self.assertTrue(any('static recompilation' in e and 'notes.txt' in e for e in errors), errors)
        self.assertFalse(any('ordinary.mjs' in e for e in errors), errors)



class Srw4AuxiliarySourceTests(unittest.TestCase):
    PIN = "efd72094b2727c4903924cf9296b3946b95a354f639b600e1d76d9ec6b9ca18b"
    GOOD_MODULE = (
        "export const SRW4_REV1_SHA256='" + PIN + "';\n"
        "export const P=[{id:'srw4-jp-rev1',sha256:SRW4_REV1_SHA256}];\n"
        "const ok=p=>p.sha256===sha256;const tiles=[0,1,16,17];\n"
    ).encode()

    def check(self, files):
        with tempfile.TemporaryDirectory() as folder:
            root = Path(folder)
            paths = []
            for name, data in files.items():
                path = root / name
                path.parent.mkdir(parents=True, exist_ok=True)
                path.write_bytes(data)
                paths.append(path)
            with verifier_root(root):
                verifier.validate_srw4_auxiliary_source(paths)
                return list(verifier.errors)

    def base(self, **extra):
        files = {
            "AGENTS.md": ("Rev 1 SHA-256 `" + self.PIN + "`\n").encode(),
            "assets/editor-srw4-rom.mjs": self.GOOD_MODULE,
        }
        files.update(extra)
        return files

    def test_repository_pin_matches_browser_module_and_agents(self):
        self.assertEqual(verifier.SRW4_REV1_SHA256, self.PIN)
        text = (PROJECT_ROOT / "assets/editor-srw4-rom.mjs").read_text(encoding="utf-8")
        self.assertIn("export const SRW4_REV1_SHA256='" + self.PIN + "';", text)
        self.assertIn(self.PIN, (PROJECT_ROOT / "AGENTS.md").read_text(encoding="utf-8"))
        files = [p for p in verifier.repository_files()]
        verifier.errors.clear()
        try:
            verifier.validate_srw4_auxiliary_source(files)
            self.assertEqual(verifier.errors, [])
        finally:
            verifier.errors.clear()

    def test_clean_synthetic_module_passes(self):
        self.assertEqual(self.check(self.base()), [])

    def test_missing_or_changed_pin_and_uncompared_hash_are_rejected(self):
        changed = self.GOOD_MODULE.replace(self.PIN.encode(), b"0" * 64)
        errors = self.check(self.base(**{"assets/editor-srw4-rom.mjs": changed}))
        self.assertTrue(any("pin is missing or changed" in e for e in errors), errors)
        uncompared = self.GOOD_MODULE.replace(b"p.sha256===sha256", b"true")
        errors = self.check(self.base(**{"assets/editor-srw4-rom.mjs": uncompared}))
        self.assertTrue(any("must be compared" in e for e in errors), errors)
        errors = self.check(self.base(**{"AGENTS.md": b"no pin\n"}))
        self.assertTrue(any("AGENTS.md" in e for e in errors), errors)

    def test_non_rev1_profile_is_rejected(self):
        module = self.GOOD_MODULE + b"const old={id:'srw4-jp',sha1:'x'};\n"
        errors = self.check(self.base(**{"assets/editor-srw4-rom.mjs": module}))
        self.assertTrue(any("only the Rev 1" in e for e in errors), errors)

    def test_sfc_color_literals_are_rejected_in_srw4_and_map_icon_modules(self):
        errors = self.check(self.base(**{
            "assets/editor-srw4-extra.mjs": b'const f={"paletteWords":[0,1,2]};\n',
            "assets/editor-map-icons.mjs": b"const words=[0,1234,5678,9,10];\n",
            "assets/editor-kom-recovery.mjs": b"const pal=[0x0000,0x7fff,0x1f,0x3e0,0x7c00];\n",
            "assets/editor-other.mjs": b"const unrelated=[0,1234,5678,9,10];\n",
        }))
        self.assertTrue(any("editor-srw4-extra.mjs" in e and "palette word" in e for e in errors), errors)
        self.assertTrue(any("editor-map-icons.mjs" in e and "numeric word list" in e for e in errors), errors)
        self.assertTrue(any("editor-kom-recovery.mjs" in e and "numeric word list" in e for e in errors), errors)
        self.assertFalse(any("editor-other.mjs" in e for e in errors), errors)

    def test_sfc_rom_files_are_forbidden_artifacts(self):
        self.assertIn(".sfc", verifier.FORBIDDEN_SUFFIXES)
        self.assertIn(".smc", verifier.FORBIDDEN_SUFFIXES)


class NightlyUpdatePatchTests(unittest.TestCase):
    """Exactly the four accepted update patches pass, each as recorded."""

    def setUp(self) -> None:
        folder = tempfile.TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        self.root = Path(folder.name).resolve()
        for name in (gate.META, gate.SOLO_META, gate.SRW4_META, gate.UPGRADE_META, gate.UPGRADE_ACCEPTANCE,
                     "manifest/releases.json", "schemas/releases.schema.json", *gate.UPGRADE_PATCHES.values()):
            (self.root / name).parent.mkdir(parents=True, exist_ok=True)
            shutil.copy2(PROJECT_ROOT / name, self.root / name)

    def errors(self) -> list[str]:
        with verifier_root(self.root):
            verifier.validate_index([path for path in self.root.rglob("*") if path.is_file()])
            return [error for error in verifier.errors if "nightly-up" in error or "update" in error]

    def edit(self, name: str, old: str, new: str) -> None:
        text = (self.root / name).read_text(encoding="utf-8")
        self.assertIn(old, text)
        (self.root / name).write_text(text.replace(old, new), encoding="utf-8")

    def spec(self) -> dict[str, Any]:
        text = (self.root / gate.UPGRADE_META).read_text(encoding="utf-8")
        return json.loads(text[text.index("freeze(") + 7:text.rindex(");")])

    def store(self, spec: dict[str, Any], *, accept: bool = True) -> None:
        """A consistent set again: only the change under test may be refused."""
        index = f"{gate.UPGRADE_HEAD}{json.dumps(spec)});\n".encode()
        (self.root / gate.UPGRADE_META).write_bytes(index)
        if accept:
            record = json.loads((self.root / gate.UPGRADE_ACCEPTANCE).read_text(encoding="utf-8"))
            record["index"].update(size=len(index), sha256=hashlib.sha256(index).hexdigest())
            for row in record["patches"]:
                d = spec["kinds"][row["kind"]]["descriptor"]
                row.update(size=d["patchSize"], sha256=d["patchSha256"], sourceSha256=d["sourceSha256"],
                           targetSha256=d["targetSha256"], newestBuildSha256=spec["kinds"][row["kind"]]["target"])
            write_json(self.root / gate.UPGRADE_ACCEPTANCE, record)

    def repack(self, kind: str, change) -> None:
        """Rewrites one patch body and every hash that depends on it."""
        spec, path = self.spec(), self.root / gate.UPGRADE_PATCHES[kind]
        data = path.read_bytes()
        body = change(bytearray(zlib.decompress(data[100:])))
        patch = data[:28] + struct.pack(">Q", len(body)) + data[36:100] + zlib.compress(bytes(body), 9)
        path.write_bytes(patch)
        entry, digest = spec["kinds"][kind], hashlib.sha256(patch).hexdigest()
        entry["descriptor"].update(patchSize=len(patch), patchSha256=digest, bodyUncompressedSize=len(body))
        entry["patch"].update(size=len(patch), sha256=digest)
        self.store(spec)

    def refused(self, message: str) -> None:
        with self.assertRaisesRegex(ValueError, message):
            gate.nightly_upgrade_artifacts(self.root)
        joined = "\n".join(self.errors())
        self.assertIn("invalid Nightly update patches", joined)
        # Nothing of a refused set counts as accepted.
        for name in gate.UPGRADE_PATCHES.values():
            if (self.root / name).is_file():
                self.assertIn(f"unindexed patch payload is forbidden: {name}", joined)

    def test_the_accepted_set_leads_to_the_newest_builds(self) -> None:
        accepted = gate.nightly_upgrade_artifacts(self.root)
        self.assertEqual(list(accepted), list(gate.UPGRADE_PATCHES.values()))
        self.assertEqual(self.errors(), [])
        newest = gate.newest_nightly_builds(self.root)
        self.assertEqual({kind: entry["target"] for kind, entry in self.spec()["kinds"].items()},
                         {kind: sha256 for kind, (_, sha256) in newest.items()})
        # The same rewriting without a change passes, so refusals below are due to the change.
        self.repack("solo4", lambda body: body)
        self.assertEqual(self.errors(), [])

    def test_any_other_payload_is_refused(self) -> None:
        for name in ("patches/srwf-final-v0-4-nightly-up-solo5.srwfp", "patches/another.srwfp",
                     "assets/srwf-final-v0-4-nightly-up-solo.srwfp", "patches/x.json", "patches/notes.txt",
                     "patches/extra.srwfp.txt", "patches/sub/readme"):
            with self.subTest(name=name):
                (self.root / name).parent.mkdir(exist_ok=True)
                shutil.copy2(self.root / gate.UPGRADE_PATCHES["solo"], self.root / name)
                with verifier_root(self.root):
                    verifier.validate_index([path for path in self.root.rglob("*") if path.is_file()])
                    self.assertIn(f"unaccepted or unindexed patch payload is forbidden: {name}", verifier.errors)
                (self.root / name).unlink()

    def test_a_missing_or_altered_file_is_refused(self) -> None:
        for kind, name in gate.UPGRADE_PATCHES.items():
            path = self.root / name
            data = path.read_bytes()
            flipped = bytearray(data)
            flipped[len(data) // 2] ^= 1
            for changed in (bytes(flipped), data[:-1], data + b"\0", None):
                with self.subTest(kind=kind, size=changed and len(changed)):
                    path.unlink()
                    if changed is not None:
                        path.write_bytes(changed)
                    self.refused("[Uu]pdate patch")
                    path.write_bytes(data)
        path.unlink()
        path.symlink_to(PROJECT_ROOT / name)
        with self.assertRaisesRegex(ValueError, "Missing exact update patch"):
            gate.nightly_upgrade_artifacts(self.root)

    def test_every_newest_build_needs_its_own_target(self) -> None:
        pins = {"solo": gate.SOLO_META, "linked": gate.META, "solo4": gate.SRW4_META, "linked4": gate.SRW4_META}
        for kind, (_, sha256) in gate.newest_nightly_builds(self.root).items():
            with self.subTest(kind=kind):
                # A new build in the pins, with the update left behind.
                self.edit(pins[kind], sha256, "0" * 64)
                self.refused(f"does not lead to the newest {kind} build")
                self.edit(pins[kind], "0" * 64, sha256)
        spec = self.spec()
        spec["kinds"]["solo"]["target"] = spec["kinds"]["solo4"]["target"]
        self.store(spec)
        self.refused("does not lead to the newest solo build")

    def test_the_acceptance_record_must_name_exactly_these_files(self) -> None:
        path = self.root / gate.UPGRADE_ACCEPTANCE
        text = path.read_text(encoding="utf-8")
        path.unlink()
        self.refused("no acceptance record")
        def change(**values):
            return lambda record: record.update(values)
        cases = {
            "state": change(state="ACCEPTED"), "stable": change(stableRelease=True), "extra": change(note="x"),
            "hardware": lambda record: record["gates"].update(hardwareTest="PASS"),
            "missing row": lambda record: record["patches"].pop(),
            "extra row": lambda record: record["patches"].append(record["patches"][0]),
            "other hash": lambda record: record["patches"][2].update(sha256="0" * 64),
            "other target": lambda record: record["patches"][3].update(newestBuildSha256="0" * 64),
            "no authority": change(decisionAuthority=" "),
            "no index": lambda record: record.pop("index"),
            "other index": lambda record: record["index"].update(sha256="0" * 64),
        }
        for name, apply in cases.items():
            with self.subTest(name=name):
                record = json.loads(text)
                apply(record)
                write_json(path, record)
                self.refused("acceptance record")
        path.write_text(text, encoding="utf-8")
        self.assertEqual(self.errors(), [])
        # The record alone accepts nothing.
        (self.root / gate.UPGRADE_META).unlink()
        joined = "\n".join(self.errors())
        self.assertIn(f"unindexed acceptance receipt is forbidden: {gate.UPGRADE_ACCEPTANCE}", joined)
        self.assertEqual(joined.count("unindexed patch payload is forbidden"), 4)

    def test_a_regenerated_patch_waits_for_its_acceptance(self) -> None:
        spec = self.spec()
        self.repack("solo", lambda body: body[:44] + bytes(b ^ 1 for b in body[44:45]) + body[45:])
        self.refused("Invalid update record")
        self.setUp()
        name = self.root / gate.UPGRADE_PATCHES["solo"]
        data = name.read_bytes()
        name.write_bytes(data[:100] + zlib.compress(zlib.decompress(data[100:]), 1))
        entry, digest = spec["kinds"]["solo"], hashlib.sha256(name.read_bytes()).hexdigest()
        entry["descriptor"].update(patchSize=name.stat().st_size, patchSha256=digest)
        entry["patch"].update(size=name.stat().st_size, sha256=digest)
        self.store(spec, accept=False)
        self.refused("does not name exactly these update patches")

    def test_metadata_is_data_only_and_bounded(self) -> None:
        text = (self.root / gate.UPGRADE_META).read_text(encoding="utf-8")
        for changed in (text + "fetch('/x');\n", text.replace("Object.freeze(", "Object.freeze(0||", 1),
                        text.replace("Do not edit.", "Do not edit.\u2028fetch('/x');//", 1), "// more\n" + text):
            (self.root / gate.UPGRADE_META).write_text(changed, encoding="utf-8")
            with self.assertRaisesRegex(ValueError, "data-only"):
                gate.nightly_upgrade_artifacts(self.root)
        (self.root / gate.UPGRADE_META).write_text(text, encoding="utf-8")

        def without(spec):
            del spec["kinds"]["solo4"]
        def second(spec):
            spec["kinds"]["solo5"] = spec["kinds"]["solo4"]
        def elsewhere(spec):
            spec["kinds"]["solo"]["patch"]["url"] = "https://example.com/x.srwfp"
        def shifted(spec):
            spec["kinds"]["linked"]["files"][0]["at"] += 2048
        def outside(spec):
            spec["kinds"]["linked"]["copies"][-1][1] = 2 ** 40
        def spare(spec):
            spec["recipes"].append("AAAA")
        def named(spec):
            spec["kinds"]["linked"]["files"][1]["name"] = "any text"
        def huge(spec):
            entry = spec["kinds"]["linked"]
            entry["patch"]["size"] = entry["descriptor"]["patchSize"] = gate.UPGRADE_CAP + 1
        for change, message in ((without, "Exactly one"), (second, "Exactly one"), (elsewhere, "descriptor mismatch"),
                                (shifted, "packed file list"), (named, "packed file list"), (outside, "Invalid copy"), (spare, "Unused"),
                                (huge, "descriptor mismatch")):
            with self.subTest(change=change.__name__):
                spec = json.loads(text[text.index("freeze(") + 7:text.rindex(");")])
                change(spec)
                self.store(spec, accept=False)
                self.refused(message)

    def test_how_the_patches_are_applied_is_accepted_too(self) -> None:
        # Each of these leaves every patch file and its descriptor as they are.
        def copy(spec):
            spec["kinds"]["solo"]["copies"][0][1] += 1
        def recipe(spec):
            spec["recipes"][-1] = "AAAA"
        def packed(spec):
            spec["kinds"]["linked"]["files"][1]["sha256"] = "0" * 64
        text = (self.root / gate.UPGRADE_META).read_text(encoding="utf-8")
        for change in (copy, recipe, packed):
            with self.subTest(change=change.__name__):
                (self.root / gate.UPGRADE_META).write_text(text, encoding="utf-8")
                spec = self.spec()
                change(spec)
                self.store(spec, accept=False)
                self.refused("does not name this update index")

    def test_a_patch_cannot_describe_bytes_of_an_older_disc(self) -> None:
        # A record whose source is a real older byte instead of the inverted one.
        def preimage(body):
            body[12:44] = hashlib.sha256(b"older").digest()
            return body
        self.repack("linked", preimage)
        self.refused("Invalid update record")


if __name__ == "__main__":
    unittest.main()
