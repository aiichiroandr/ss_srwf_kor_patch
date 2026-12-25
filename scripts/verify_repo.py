#!/usr/bin/env python3
"""Fail-closed repository checks for the static SRWF Korean patch site."""

from __future__ import annotations

from concurrent.futures import ProcessPoolExecutor
from datetime import datetime
import hashlib
from html.parser import HTMLParser
import json
import os
from pathlib import Path, PurePosixPath
import re
import struct
import subprocess
import sys
from typing import Any, Callable
from urllib.parse import unquote, urlsplit
import zlib
try:
    from .nightly_gate import (
        UPGRADE_ACCEPTANCE, UPGRADE_FMT, nightly_artifact, nightly_upgrade_artifacts, standalone_nightly_artifact,
    )
except ImportError:
    from nightly_gate import (
        UPGRADE_ACCEPTANCE, UPGRADE_FMT, nightly_artifact, nightly_upgrade_artifacts, standalone_nightly_artifact,
    )


ROOT = Path(__file__).resolve().parents[1]
INDEX_PATH = ROOT / "manifest/releases.json"
HEX64 = re.compile(r"^[0-9a-f]{64}$")
ID_RE = re.compile(r"^[a-z0-9][a-z0-9._-]{0,63}$")
COMMIT_RE = re.compile(r"^(?:[0-9a-f]{40}|[0-9a-f]{64})$")
VERSION_RE = re.compile(r"^[A-Za-z0-9][A-Za-z0-9._-]{0,31}$")
RFC3339_RE = re.compile(
    r"^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$"
)

STOCK_PROFILES_BY_GAME = {
    "srwf-f": {
        "id": "saturn-jp-stock-track01-mode1-2352-c198a930",
        "size": 578_512_032,
        "sha256": "c198a93007d46161abe769b6f579f01cae89e23737c0a2ff38ec314d43b3adf8",
        "sectorCount": 245_966,
        "sectorSize": 2_352,
        "userDataOffset": 16,
        "userDataSize": 2_048,
        "track": "TRACK 01 MODE1/2352",
    },
    "srwf-final": {
        "id": "saturn-jp-stock-track01-mode1-2352-ff7192ab",
        "size": 520_408_224,
        "sha256": "ff7192abc112d5c969a0e236f5061fc6853234eedc350525c46c0548c57dfbdb",
        "sectorCount": 221_262,
        "sectorSize": 2_352,
        "userDataOffset": 16,
        "userDataSize": 2_048,
        "track": "TRACK 01 MODE1/2352",
    },
}
STOCK_PROFILE = STOCK_PROFILES_BY_GAME["srwf-f"]
GAME_DEFINITIONS = {
    "srwf-f": {"label": "슈퍼로봇대전 F"},
    "srwf-final": {"label": "슈퍼로봇대전 F 완결편"},
}
PINNED_STOCK_PROFILES = {
    profile["id"]: {"gameId": game_id, **profile}
    for game_id, profile in STOCK_PROFILES_BY_GAME.items()
}
PATCH_MAX = 80 * 1024 * 1024
BODY_MAX = 128 * 1024 * 1024
RECORD_MAX = 2_000_000
DOWNLOAD_CAPTURE_CHUNK_BYTES = 1024 * 1024
MAX_DOWNLOAD_CAPTURE_BYTES = 64 * 1024 * 1024  # v0.2: 크레딧 영상 델타로 상향(엔진과 동기)
JS_SAFE_INTEGER_MAX = 9_007_199_254_740_991
PATCH_MAGIC = b"SRWFKP1\0"
PATCH_HEADER_SIZE = 100
RECORD_HEADER_SIZE = 44
PATCH_FORMAT_V1 = "srwf.sparse-byte-delta.v1"
PATCH_FORMAT_V2 = "srwf.sparse-byte-delta.v2"
# srwf.sparse-byte-delta.v2: 결과가 고정 원본보다 클 때만 쓰는 형식(docs/PATCH_FORMAT_V2.md).
PATCH_V2_MAGIC = b"SRWFKP2\0"
PATCH_V2_HEADER_SIZE = 128
V2_KIND_REPLACE = 1
V2_KIND_COPY = 2
V2_KIND_LITERAL = 3
V2_MIN_RECORD_BYTES = {V2_KIND_REPLACE: 46, V2_KIND_COPY: 53, V2_KIND_LITERAL: 14}
V2_COPY_RECORD_MAX = 65_536
V2_COPY_LENGTH_MIN = 64
V2_GROWTH_MAX = 64 * 1024 * 1024
CD_SECTOR_BYTES = 2_352
V2_TARGET_SECTOR_MAX = 333_000  # 74분 CD-R
V2_TARGET_SIZE_MAX = CD_SECTOR_BYTES * V2_TARGET_SECTOR_MAX
V2_PATCH_MIN = PATCH_V2_HEADER_SIZE + 1
JSON_SCHEMA_DRAFT = "https://json-schema.org/draft/2020-12/schema"
HEX64_PATTERN = r"^[0-9a-f]{64}$"
ID_PATTERN = r"^[a-z0-9][a-z0-9._-]{0,63}$"
COMMIT_PATTERN = r"^(?:[0-9a-f]{40}|[0-9a-f]{64})$"
VERSION_PATTERN = r"^[A-Za-z0-9][A-Za-z0-9._-]{0,31}$"
MANIFEST_REFERENCE_PATTERN = r"^releases/[a-z0-9][a-z0-9._-]{0,63}\.json$"
PATCH_REFERENCE_PATTERN = r"^patches/[a-z0-9][a-z0-9._-]{0,63}\.srwfp$"

REQUIRED_FILES = {
    ".gitattributes",
    ".gitignore",
    ".nojekyll",
    "AGENTS.md",
    "NOTICE.md",
    "README.md",
    "index.html",
    "package.json",
    "assets/app.mjs",
    "assets/patch-core.mjs",
    "assets/patch-core-v2.mjs",
    "assets/patch-worker.mjs",
    "assets/release-notes.mjs",
    "assets/sha256.mjs",
    "assets/style.css",
    "docs/PATCH_FORMAT.md",
    "docs/PATCH_FORMAT_V2.md",
    "docs/RELEASE_POLICY.md",
    "manifest/releases.json",
    "schemas/acceptance-receipt.schema.json",
    "schemas/patch-descriptor.schema.json",
    "schemas/patch-descriptor-v2.schema.json",
    "schemas/release.schema.json",
    "schemas/releases.schema.json",
    "scripts/verify_repo.py",
    ".githooks/pre-commit",
    "tests/frontend-contract.test.mjs",
    "tests/patch-core.test.mjs",
    "tests/patch-core-v2.test.mjs",
    "tests/patch-worker.test.mjs",
    "tests/test_verify_repo.py",
}

FORBIDDEN_SUFFIXES = {
    ".bin", ".img", ".iso", ".rom", ".cue", ".chd", ".ccd", ".sub",
    ".mds", ".mdf", ".nrg", ".gdi", ".cdi", ".pbp", ".rvz", ".wia",
    ".wbfs", ".wad", ".xci", ".nsp", ".cia", ".zip", ".7z", ".rar",
    ".tar", ".tgz", ".sav", ".srm", ".bup", ".bcr", ".bkr", ".mcr",
    ".dsv", ".yss", ".state", ".ips", ".bps", ".xdelta", ".xdelta1",
    ".xdelta2", ".xdelta3", ".vcdiff", ".ppf", ".pem", ".key", ".wasm",
    ".sfc", ".smc",
}
FORBIDDEN_DIRS = {
    "build", "dist", "out", "staging", "coverage", "node_modules", ".cache",
    ".parcel-cache", "tmp", "temp", "states", "saves", "mednafen",
}
FORBIDDEN_NAMES = {".DS_Store", "Thumbs.db"}
PUBLIC_ASSET_SUFFIXES = {".png", ".webp", ".ico", ".woff2"}
ALLOWED_BINARY_SUFFIXES = {".srwfp"} | PUBLIC_ASSET_SUFFIXES
PUBLIC_ASSET_MAX = 8 * 1024 * 1024
PUBLIC_ASSET_TOTAL_MAX = 24 * 1024 * 1024
PNG_DIMENSION_MAX = 32_768
# Binary UI assets are publication decisions, not extension-based exceptions.
# Add only a reviewed canonical repository path and its exact lowercase SHA-256.
PUBLIC_ASSET_ALLOWLIST: dict[str, str] = {
    "assets/user-guide/changes-desktop.png": "d18a5fe540270c171283cb0de93d0283efedaad4477abe808825ed8738928a74",
    "assets/user-guide/changes-portrait.png": "f73d06c5dabed0495d519d65897818275e3be869496bd2bed783eafceaf4d87b",
    "assets/user-guide/downloads-desktop.png": "fee850038d2afea638b820acf97853229c757e587ca73bd9fea38f08b552f962",
    "assets/user-guide/downloads-portrait.png": "b18fb13ede9600b45890e0b1a7a8228b30f2dfbf65fee05d11de72a4764b05d1",
    "assets/user-guide/edit-desktop.png": "c13fbdb9b87089669b487dd469ea7db0b502d9c37702adb0241bfce1fff78268",
    "assets/user-guide/edit-portrait.png": "4ebc4af6c450e5ca3076ad38b93cadc5a9afa38a118057c8def99062a73eada8",
    "assets/user-guide/folder-desktop.png": "5ff9e4cd0364ce4b5c4e6488d5174f79ef58fa4cf7b2ea9830c6661dd870246c",
    "assets/user-guide/folder-portrait.png": "1073c58b0b71597568d84e56ea59cab01203c2334d023d182abe6246520e62ce",
    "assets/user-guide/native-desktop.png": "86d79eb9adf6b66b0e466f8771edb622b4d5e056bffef89ce81a2afaa28bb8c6",
    "assets/user-guide/native-portrait.png": "684c0a83be4d1fabcffb293d62f13ce35eaa74f844c52b4bfb8e926cb7ba2314",
    "assets/user-guide/patched-desktop.png": "ef887f2cb2faeeb06a82e970abdde8702ece3f1e59eb7d5a99695f1e2dd0f212",
    "assets/user-guide/patched-portrait.png": "87257ace50cdad91a3e4c173340c7a7f701c36a27a286053fcf17e91a48a3171",
    "assets/user-guide/personal-desktop.png": "5c3adc9ea79ff9cceeb65cffb2c6a6784478278d01fb76846ee467eda9435ee2",
    "assets/user-guide/personal-portrait.png": "7200b855e1c4155069a347ca1b5acdaca10bb5082afa561ae8f4adbaac6c5b5f",
    "assets/user-guide/pilot-desktop.png": "ef87f8bd1012809c6ade5a5d833dc8eb6c37bf30a9ba92aa73943ec664cbe473",
    "assets/user-guide/pilot-portrait.png": "c004f60bbeb8eead123b85cec8c1325f0f6caa066fe11ce2b259302ca47d119d",
    "assets/user-guide/preset-desktop.png": "27e86e38c4bab678735e089978ba98867498f66994e9eeb814552286e04f83fc",
    "assets/user-guide/preset-portrait.png": "ddddaf73862bc6c01e6132a40950e3297e21f061a9bda9a2a5e0db47f9187eea",
    "assets/user-guide/save-desktop.png": "9fd59b0ce325c2fc2cfdaa3a373cc8fedb19faf648548bd02c3aa654198f7e8a",
    "assets/user-guide/save-portrait.png": "b78b26b85220c9078bb945e605911b35fd58cd8f5b215b255a2d8c5e54ee4f9f",
    "assets/user-guide/skills-desktop.png": "09df7a326278d124852f83453a9dc333e87b4b2366a33d8e1cfd5353b03d41dc",
    "assets/user-guide/skills-portrait.png": "3c112c885c9cdeed8c204a3024869ef121e65bd5054c115fc85211364f3c5d90",
    "assets/user-guide/spirits-desktop.png": "18b2cf92b5f5879ca71bd387c43bd143f2bbd3e48a6070f2d61231c824e749e2",
    "assets/user-guide/spirits-portrait.png": "f2c37d3b5af80f597c0c06b00f40af9bc91d1fb3c369fff9094456a60c2d3dee",
    "assets/user-guide/stock-desktop.png": "d99cdc61068e8627911b88d8cb0268006b4f01ec77f5ccf80352622b9acd3498",
    "assets/user-guide/stock-portrait.png": "77e0489e8832ecd9ffc7aefe6cb72a6f53d2856df123cfe5b528c59378871f3c",
    "assets/user-guide/unit-abilities-desktop.png": "ea8d6375faa06a9ef670876a4d1e9568b3ca396bfb01f11857e5f413ffa5d4a5",
    "assets/user-guide/unit-abilities-portrait.png": "57181979b2add0f96099e375301b7580af7278714bd8f1354f4084b39e1cbc1b",
    "assets/user-guide/unit-desktop.png": "d6674142d9099f551a6022e2fd126222ab884484a10c842de15d7600aaf9f97d",
    "assets/user-guide/unit-portrait.png": "cac9eb4937eeff41c255f461376c9e33469b10b9a36d571270d0fe53135e83fc",
    "assets/user-guide/unit-terrain-desktop.png": "75702cd4073069be6fd10341bcfe8d072d043fc2a9da56fb09ba1c5ec5a471a6",
    "assets/user-guide/unit-terrain-portrait.png": "e30e532c74f0476c1914b90863a352a601fe7584ab6613d6ee4da9ae95e6abf5",
    "assets/user-guide/weapon-desktop.png": "9932a03f11135160b6817e968e742488c33bbac7bf0202ec42d8588ed7546b50",
    "assets/user-guide/weapon-portrait.png": "33f64d471c39ebbca51bd14eebdd763e23593be9b7052a6f09f93ead6f243264",
    "assets/user-guide/weapon-terrain-desktop.png": "29e0d0546da564475b0a2bd494002cccef17e0f3040e82f741d25557dccdff1f",
    "assets/user-guide/weapon-terrain-portrait.png": "384932173b5ebdde8336544bc5f605da85dccb587e92138bba700e179a476e6f",
    "assets/patch-notes/fin-v0-3-shinji-eva3-1.png": "b0014ceb37bd581493cb0c18075f8939d555324bb35085e3ea33fa417d93bfcf",
    "assets/patch-notes/fin-v0-3-shinji-eva3-2.png": "8772da25e2528c98e8e280958f02872efd0a1d51399ce0ca43f5bdcd8ba5026f",
    "assets/patch-notes/fin-v0-3-revive-spirit.png": "ba7a7b1cc57b61bff3b6e65c528989046ccd98e2efe829468f50f24f6cd05bd8",
    "assets/patch-notes/fin-v0-3-revive-black.png": "091e40d8662f472d68f4e9b5384dedf7bf484f9859b64c2cc39690b6235658ba",
    "assets/patch-notes/fin-v0-3-btsr-ten.png": "f85a17a39815175c30d81c1e606535a91819be3a9d4448a4dfeff96109dbbfd9",
    "assets/patch-notes/fin-v0-3-btsr-boundaries.png": "12d5a2c4cf89f2cfdcf27e3ef0a869cc9da13ac3e540a58287af3dd7519a69e6",

    "assets/patch-notes/v0-1-disconnect-after.png": "c1ed3d24b63532af079a437e056c486c7fd0a3ff1cc22b8c3104f6b3af14f6d9",
    "assets/patch-notes/v0-1-disconnect-before.png": "a77e308c7401114628cd643f5edd9f116ead6a9ef947125915d49baac32fbd2e",
    "assets/patch-notes/v0-1-parts-after.png": "fc783e6ab9f790f0ac0a9a02a6f5465fe9a8d21db26fbb0ca2d013769a19d260",
    "assets/patch-notes/v0-1-parts-before.png": "454515ba6451ce76ff59de4005d0605388b09c9b1708497668bd1285e251cef2",
    "assets/patch-notes/v0-1-preview-body-after.png": "0366cb380c5f1f75831775f48901844a769d8de954da726ca7e80f3e982b2dcc",
    "assets/patch-notes/v0-1-preview-body-before.png": "bc531af867d8ead30a25101b344828295621f31c20d8d6768d8405c5d069195d",
    "assets/patch-notes/v0-1-preview-heading-after.png": "f1fecef1beb5a573672b6aa9a1980c401ebc5a73aa308c27d6eb84d03294c2ec",
    "assets/patch-notes/v0-1-preview-heading-before.png": "5ce50d87b82b2f9d53d3ba10b425dab11597f3213f56b80d79e8516e1d7469fd",
    "assets/patch-notes/v0-1-protagonist-names-after.png": "6aa800e2f97e9d572af8de57393d79bfa991463a799e0d9b1ca03a6bc9be728b",
    "assets/patch-notes/v0-1-protagonist-names-before.png": "6f3ee06e5091d36143243b592bbacf0123928fa45fa24b8aa08e9909acd0dd26",
    "assets/patch-notes/v0-1-sortie-count-after.png": "a209089b81d7d6a84a0d1af76cba2fd4dc5c93f64181b14937125af2b60bb2c9",
    "assets/patch-notes/v0-1-sortie-count-before.png": "07d3c97544c5e4a33e91784bce96123468a809fe7226da478c399c802bf00b9d",
    "assets/patch-notes/v0-1-sortie-names-after.png": "aa4af74111abbb7f8601d938a666c492c55b4610139aa45566c61af8651be77d",
    "assets/patch-notes/v0-1-sortie-names-before.png": "0f2d1ce96f90d5e67af21fa87ab9cc54bf2e5aa4f1c1df67614be027bcc0a36e",
    "assets/patch-notes/v0-1-split-after.png": "77f7ab2a704fbb4fce67fcb186a9ac741211f6ccc9d9a96d50782869367a4c81",
    "assets/patch-notes/v0-1-split-before.png": "6708283242c2ce95b6b24776593698c4a702d9f15a7c6a305421d67d49b55045",
    "assets/patch-notes/v0-1-turn-end-after.png": "9fdd3dc824328746e42fbf164652569c44da752ce5376b8aa23f3e4f7fd988a8",
    "assets/patch-notes/v0-1-turn-end-before.png": "60722fb4a8a46377a992e129daa4df1adfffdfd3523a16b6fb038a8abc42c540",
    "assets/patch-notes/srwf-final-v0-1-battle-dialogue-after.png": "3890e509bca5ab0e89c5b09973e753b3562584d232f900e023446519da25d397",
    "assets/patch-notes/srwf-final-v0-1-battle-dialogue-before.png": "1ec3e4bfd4c72529de5ca8cac97c1e4cdd300935951cad6ae53f5d9f5f1afd21",
    "assets/patch-notes/srwf-final-v0-1-battle-speaker-after.png": "811f06a0e0f9a0570c28cf65b32dd7b06f7eca2bf36c7e03bbf39539ff6a9e0e",
    "assets/patch-notes/srwf-final-v0-1-battle-speaker-before.png": "4d2598abdae18fca2db23ca3cc69a22654f1725d53f329406c40eb12297bf8f0",
    "assets/patch-notes/srwf-final-v0-1-karaoke-caption-after.png": "050abe1022b43aaeffdfdb56a2e8abaf1fdebebc7a3fb375eefb85593119d85f",
    "assets/patch-notes/srwf-final-v0-1-karaoke-caption-before.png": "5b09e30ca6f897550cdc4dce41d881a4758b618b5abdf045b360f67a23d5d221",
    "assets/font-previews/a-dos-thin-beamrifle.png": "a468ea649277170ca17c751d98af407b304f0b17197df250c497998f80ee0583",
    "assets/font-previews/a-dos-thin-pinpanel.png": "f1290374c5853052228f4330f0221f97ae51547a7cfb1242c5fef68e9f4405cf",
    "assets/font-previews/a-dos-thin-vesba.png": "3c5cb6f3d3cbdb4eb544e87acff5cd1876c55422c9ad6ddd8698d4cbe675a412",
    "assets/font-previews/a-dos-thin-orabegi.png": "713603d1b909ecab3012eb974a37a20c9041fa7d9286ddf447bfdbca490dc805",
    "assets/font-previews/a-dos-thin-photonbeam.png": "b72d6201bd7266ff9302957b25726274bee5a6a8fdc6cc50469db4bc5624b616",
    "assets/font-previews/a-dos-thin-getterbeam.png": "47734bd41e3249a53e5559b6b7b571098dbdf7a869cedc6d1594f6c6afa93590",
    "assets/font-previews/a-dos-thin-melee.png": "fa61c70399fd8e65316b61c07a9a6ec9eed564a6b4c9e452e1fc9b3ca55edc0b",
    "assets/font-previews/a-dos-thin-gundammk2.png": "3f468b052a2468b9b0988ef7d9db691a9efb8eebd344c348baefb02e3a56c1f8",
    "assets/font-previews/a-dos-thin-mazingerz.png": "33465dc30a78806775e212db1f0bb8ce73a22bcf9c1d5d28b83ee111d37eeba9",
    "assets/font-previews/b-galmuri11-beamrifle.png": "e3ff2f36d3c1622f2ae5008214b18615853642dcecbfd7241aaa4db430ef63bd",
    "assets/font-previews/b-galmuri11-pinpanel.png": "fd1a1be25779072117021676f00f1599a04ca41fb013d681c576147d7958ad80",
    "assets/font-previews/b-galmuri11-vesba.png": "e4b76366a1cc04ede90cf9bc5b756affbe4213eae51afd8692af031579e19f5f",
    "assets/font-previews/b-galmuri11-orabegi.png": "ac103e4a1fe03d2cb6c8dfe6467452351298403c946ff1b97ac4a632c39c6773",
    "assets/font-previews/b-galmuri11-photonbeam.png": "19f70364a6a4c3e09117c373f2f0b7ed65c388fc2559e6b985ca751fe9912df1",
    "assets/font-previews/b-galmuri11-getterbeam.png": "39ff6c4ec36f6849fea4112f2649339f7dc68e20dfe9513aa3ec6b12506acc97",
    "assets/font-previews/b-galmuri11-melee.png": "0e0b574d9bcd76e0c7bd3a8fb3adbac29af41e2225ea25e6b48d90eb82ef0897",
    "assets/font-previews/b-galmuri11-gundammk2.png": "aad2a6e3ab3d69b43fb69f6186c670f3d62dcf8fe1aaa3882639b41a72df9a24",
    "assets/font-previews/b-galmuri11-mazingerz.png": "ea5ab1b36beea83396a8c71e170073a78eb8d38b25015e882d73439a4d726184",
    "assets/font-previews/c-mona12-beamrifle.png": "7cc3fcef535579660354b5ee4c0375bec7db0a20b0502caf57f393c5686903ef",
    "assets/font-previews/c-mona12-pinpanel.png": "b2b4d6c99412026dc84e10fd5d36aacd7dd8eeff4fcd8cb4958462ea5adba922",
    "assets/font-previews/c-mona12-vesba.png": "4ece9414123be2f323dc0f28bb54cf9390f24eefb2b6370c32f2c0fff0bce015",
    "assets/font-previews/c-mona12-orabegi.png": "dbba8ff608fad6156ee8b482f31e2091b138452927b8fb8d78487a43933b234d",
    "assets/font-previews/c-mona12-photonbeam.png": "22818cf0779b0cb4effb0fbfca6b8a2ff30472bec4169257d19139c71c28e997",
    "assets/font-previews/c-mona12-getterbeam.png": "9354e232747ee9987075cd43e707c631027f044ab6b8a6443885d2fcdd79b5ea",
    "assets/font-previews/c-mona12-melee.png": "f681c2bef5647cc789c15e62bbd2aac818c21196dfb9f1d784c9e5d23260264a",
    "assets/font-previews/c-mona12-gundammk2.png": "5d0f69276291ac32efd5a5b850d37ef664ef5f884f5479102822f57e6c7b5177",
    "assets/font-previews/c-mona12-mazingerz.png": "27d3bb259e5f11d9a40ed4db8dde0c2c270497258af5144d12c60608f8f14ef9",
}
# The withdrawn SRWF F v0.1 release contained the rejected final-003
# KORPROL helper gate. Its three public artifacts remain byte-immutable
# historical evidence, but they must never re-enter the accepted index.
WITHDRAWN_RELEASE_ARTIFACT_ALLOWLIST: dict[str, str] = {
    # v0.2 는 공개 v1 정규형을 어긴 페이로드였다. record 안에 source 와 같은
    # byte 가 1,873,210 개 들어 있어 브라우저가 NON_DIFFERING_BYTE 로 거부한다.
    # 생성기의 --coalesce-gap 이 동일 byte 를 끼워 넣은 결과다. 증거로만 남기고
    # 다시 인덱싱하지 않는다.
    "patches/srwf-f-20260821-v0-2.srwfp": (
        "123f204e29625bf4fd2a360a192a6b2eae12bb7ff88633031a8cc17b88984580"
    ),
    "receipts/srwf-f-20260821-v0-2.acceptance.json": (
        "26e218a22c6c675badc295e73abebf0902091abfc325b6d91e813aa3e007ca95"
    ),
    "releases/srwf-f-20260821-v0-2.json": (
        "5896633c982e32c54dc0c439b720c12f64a4ca6ab324384bac24b9926533af9d"
    ),
    "patches/srwf-f-20260814-v0-1.srwfp": (
        "84f9e0bfb15789464dda0afe7254489e9ab5f37f0fc2d3af9df27b204c411f68"
    ),
    "receipts/srwf-f-20260814-v0-1.acceptance.json": (
        "05745c1c2edadf8c48a285668ba51aa82429298d2f0d8f6ed02c9ebe28f6dfaf"
    ),
    "releases/srwf-f-20260814-v0-1.json": (
        "b4ac6d616c3f09d59eee946387de7926cc20969da4d5c0f723170cca32ac6f10"
    ),
    # F 완결편 2026.08.14 시험판은 공개 선택 목록에서 제거했다. 기존
    # payload·영수증·manifest는 재현 가능한 역사 자료로만 보존한다.
    "patches/srwf-final-20260814-v0-1.srwfp": (
        "5e26aaef8ed7b91701ac9ffc3f027af27285b56702f26949bce80f84edfd466d"
    ),
    "receipts/srwf-final-20260814-v0-1.acceptance.json": (
        "45c7eae686321898fd0dbb9760bb163fb30e9ddd183780f3bdd40efcfa291b79"
    ),
    "releases/srwf-final-20260814-v0-1.json": (
        "86c7843f7984e79f75836e641184a1735d4591ef57ebcec27996ce9954e95c09"
    ),
}
# Retiring artifacts changes their public availability, never their historical
# hashes or the ACCEPTED publication/canonical patch gates. The archive is local
# verification metadata; the verifier never contacts Drive.
RELEASE_ARCHIVE_PATH = "docs/RELEASE_ARCHIVE_20261011.json"
# Pre-rewrite hash, kept because the ledger is hash-pinned; after the 2026-11-03
# history rewrite it is 721eedd (docs/HISTORY_REWRITE_20261103.json).
RELEASE_ARCHIVE_SOURCE_COMMIT = "8346a78c417f019ece70bfa3fd502d676ba26999"
RELEASE_ARCHIVE_SHA256: str | None = "90034ed2b166b02a568d99123daf8e3657db4d8297858bd31f68e925f7b25770"
RETAINED_RELEASE_FAMILIES = frozenset({"srwf-f-20260928-v0-5", "srwf-final-20261005-v0-3"})
RETAINED_RELEASE_IDS = frozenset(
    f"{family}-{font}" for family in RETAINED_RELEASE_FAMILIES for font in "abc"
)
RETIRED_RELEASE_FAMILIES = frozenset({"srwf-f-20260915-v0-4", "srwf-final-20260928-v0-2"})
RETIRED_RELEASE_IDS = frozenset(
    f"{family}-{font}" for family in RETIRED_RELEASE_FAMILIES for font in "abc"
)
ARCHIVE_20261011_RETAINED_RELEASE_IDS = RETAINED_RELEASE_IDS | RETIRED_RELEASE_IDS
RETIREMENT_ARCHIVE_PATH = "docs/RELEASE_ARCHIVE_20261128.json"
RETIREMENT_ARCHIVE_SOURCE_COMMIT = "e0545d174bc55925e57aead59d35e91ead9577a8"
RETIREMENT_ARCHIVE_SHA256 = "33df4cba82686391e5a8e520462b177a374a387092ae50b3bceb0a67c103bcef"
ARCHIVED_RELEASE_IDS = frozenset({
    "srwf-f-20260814-v0-1", "srwf-f-20260814-v0-1-1",
    "srwf-f-20260815-v0-1-2", "srwf-f-20260821-v0-2",
    "srwf-f-20260823-v0-3", "srwf-final-20260814-v0-1",
    "srwf-final-20260921-v0-1-a", "srwf-final-20260921-v0-1-b",
    "srwf-final-20260921-v0-1-c",
})
ARCHIVED_WITHDRAWN_IDS = frozenset({
    "srwf-f-20260814-v0-1", "srwf-f-20260821-v0-2", "srwf-final-20260814-v0-1",
})


def archived_artifact_paths(release_id: str) -> set[str]:
    return {f"releases/{release_id}.json", f"receipts/{release_id}.acceptance.json",
            f"patches/{release_id}.srwfp"}


ARCHIVED_ARTIFACT_PATHS = frozenset(
    path for release_id in ARCHIVED_RELEASE_IDS for path in archived_artifact_paths(release_id)
)
ACTIVE_WEB_SUFFIXES = {
    ".html", ".htm", ".shtml", ".xhtml", ".xht", ".svg",
    ".xml", ".xsl", ".xslt",
    ".css", ".js", ".mjs",
}
MARKUP_WEB_SUFFIXES = {
    ".html", ".htm", ".shtml", ".xhtml", ".xht", ".svg",
    ".xml", ".xsl", ".xslt",
}
TEST_FIXTURE_SOURCE_SUFFIXES = {".js", ".mjs"}
REQUIRED_CSP_DIRECTIVES = {
    "default-src": ("'self'",),
    "base-uri": ("'none'",),
    "connect-src": ("'self'",),
    "font-src": ("'self'",),
    "form-action": ("'none'",),
    "frame-src": ("'none'",),
    "img-src": ("'self'",),
    "object-src": ("'none'",),
    "script-src": ("'self'",),
    "style-src": ("'self'",),
    "worker-src": ("'self'",),
}
REQUIRED_IGNORE_LINES = {
    "*.bin", "*.img", "*.iso", "*.cue", "*.sav", "*.state", "*.ips",
    "*.bps", "*.xdelta", "*.vcdiff", "*.ppf", "*.pem", "*.key", ".env*",
    "/staging/", "build/", "node_modules/", "*.wasm", "/web-port/runtime/",
}
EXPECTED_PACKAGE_SCRIPTS = {
    "build": "npm test",
    "verify": "python3 scripts/verify_repo.py",
    "test": "node scripts/run-node-tests.cjs && PYTHONDONTWRITEBYTECODE=1 python3 -m scripts.verify_repo --test",
}

EXPECTED_PRE_COMMIT_LINES = [
    "#!/bin/sh",
    "set -eu",
    "",
    "repository_root=$(git rev-parse --show-toplevel)",
    'cd "$repository_root"',
    "exec npm test",
]


errors: list[str] = []


def complain(message: str) -> None:
    errors.append(message)


def relative(path: Path) -> str:
    return path.relative_to(ROOT).as_posix()


def sha256_file(path: Path) -> str:
    digest = hashlib.sha256()
    with path.open("rb") as handle:
        for chunk in iter(lambda: handle.read(1024 * 1024), b""):
            digest.update(chunk)
    return digest.hexdigest()


def load_json(path: Path) -> Any | None:
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except (OSError, UnicodeError, json.JSONDecodeError) as exc:
        complain(f"{relative(path)}: invalid JSON/UTF-8: {exc}")
        return None


def exact_keys(value: Any, keys: set[str], context: str) -> bool:
    if not isinstance(value, dict):
        complain(f"{context}: expected an object")
        return False
    actual = set(value)
    if actual != keys:
        complain(
            f"{context}: keys differ (missing={sorted(keys - actual)}, "
            f"unexpected={sorted(actual - keys)})"
        )
        return False
    return True


def is_hex64(value: Any) -> bool:
    return isinstance(value, str) and HEX64.fullmatch(value) is not None


def is_bounded_string(value: Any, *, maximum: int) -> bool:
    return isinstance(value, str) and bool(value.strip()) and len(value) <= maximum


def is_rfc3339_datetime(value: Any) -> bool:
    if not isinstance(value, str) or RFC3339_RE.fullmatch(value) is None:
        return False
    try:
        parsed = datetime.fromisoformat(value[:-1] + "+00:00" if value.endswith("Z") else value)
    except ValueError:
        return False
    return parsed.tzinfo is not None


def is_safe_relative(value: Any, *, prefix: str, suffix: str) -> bool:
    if not isinstance(value, str) or not value.startswith(prefix) or not value.endswith(suffix):
        return False
    if "\\" in value or "%" in value:
        return False
    parsed = urlsplit(value)
    if parsed.scheme or parsed.netloc or parsed.query or parsed.fragment or value.startswith("/"):
        return False
    raw_parts = value.split("/")
    if not raw_parts or any(part in {"", ".", ".."} for part in raw_parts):
        return False
    try:
        (ROOT / value).resolve().relative_to(ROOT.resolve())
    except ValueError:
        return False
    return True


class SrwfpFormatError(ValueError):
    """Raised when a public sparse patch violates the v1 wire contract."""


class DeflateBitReader:
    """Small RFC 1951 reader used to enforce the RFC 1950 advertised window."""

    def __init__(self, data: bytes) -> None:
        self.data = data
        self.bit_offset = 0
        self._window_start = -1
        self._window_end = -1
        self._window = 0

    def peek(self, count: int) -> int:
        if self.bit_offset + count > len(self.data) * 8:
            raise SrwfpFormatError("DEFLATE payload is truncated")
        start = self.bit_offset >> 3
        shift = self.bit_offset & 7
        end = start + (shift + count + 7) // 8
        if start < self._window_start or end > self._window_end:
            self._window_start = start
            self._window_end = min(len(self.data), max(start + 8, end))
            self._window = int.from_bytes(self.data[start:self._window_end], "little")
        shift += (start - self._window_start) * 8
        return (self._window >> shift) & ((1 << count) - 1)

    def read(self, count: int) -> int:
        value = self.peek(count)
        self.bit_offset += count
        return value

    def align_to_byte(self) -> None:
        self.bit_offset = (self.bit_offset + 7) & ~7

    def skip_bytes(self, count: int) -> None:
        if self.bit_offset & 7 or self.bit_offset + count * 8 > len(self.data) * 8:
            raise SrwfpFormatError("stored DEFLATE block is truncated")
        self.bit_offset += count * 8

    def consumed_bytes(self) -> int:
        return (self.bit_offset + 7) // 8


def reverse_bits(value: int, length: int) -> int:
    reversed_value = 0
    for index in range(length):
        reversed_value = (reversed_value << 1) | ((value >> index) & 1)
    return reversed_value


FAST_HUFFMAN_BITS = 9
HuffmanTable = tuple[str, int, list[dict[int, int]], int, list[tuple[int, int] | None]]


def build_huffman(lengths: list[int], label: str) -> HuffmanTable:
    if any(not isinstance(length, int) or length < 0 or length > 15 for length in lengths):
        raise SrwfpFormatError(f"{label} contains an invalid code length")
    maximum_length = max(lengths, default=0)
    counts = [0] * (maximum_length + 1)
    for length in lengths:
        if length:
            counts[length] += 1

    remaining = 1
    for length in range(1, maximum_length + 1):
        remaining = (remaining << 1) - counts[length]
        if remaining < 0:
            raise SrwfpFormatError(f"{label} is oversubscribed")

    next_code = [0] * (maximum_length + 1)
    code = 0
    for length in range(1, maximum_length + 1):
        code = (code + counts[length - 1]) << 1
        next_code[length] = code

    tables: list[dict[int, int]] = [{} for _ in range(maximum_length + 1)]
    for symbol, length in enumerate(lengths):
        if length:
            transmitted_code = reverse_bits(next_code[length], length)
            tables[length][transmitted_code] = symbol
            next_code[length] += 1
    fast_width = min(maximum_length, FAST_HUFFMAN_BITS)
    fast: list[tuple[int, int] | None] = [None] * (1 << fast_width) if fast_width else []
    for length in range(1, fast_width + 1):
        for code, symbol in tables[length].items():
            for prefix in range(code, len(fast), 1 << length):
                fast[prefix] = (length, symbol)
    return label, maximum_length, tables, fast_width, fast


def decode_huffman(
    reader: DeflateBitReader,
    huffman: HuffmanTable,
) -> int:
    label, maximum_length, tables, fast_width, fast = huffman
    if fast and reader.bit_offset + fast_width <= len(reader.data) * 8:
        entry = fast[reader.peek(fast_width)]
        if entry is not None:
            length, symbol = entry
            reader.bit_offset += length
            return symbol
    # Longer/incomplete codes and the final few bits use the original decoder.
    code = 0
    for length in range(1, maximum_length + 1):
        code |= reader.read(1) << (length - 1)
        symbol = tables[length].get(code)
        if symbol is not None:
            return symbol
    raise SrwfpFormatError(f"{label} contains an invalid code")


def fixed_huffman_tables() -> tuple[HuffmanTable, HuffmanTable]:
    literal_lengths = [8] * 144 + [9] * 112 + [7] * 24 + [8] * 8
    return (
        build_huffman(literal_lengths, "fixed literal/length alphabet"),
        build_huffman([5] * 32, "fixed distance alphabet"),
    )


def dynamic_huffman_tables(reader: DeflateBitReader) -> tuple[HuffmanTable, HuffmanTable]:
    literal_count = reader.read(5) + 257
    distance_count = reader.read(5) + 1
    code_length_count = reader.read(4) + 4
    order = [16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15]
    code_lengths = [0] * 19
    for index in range(code_length_count):
        code_lengths[order[index]] = reader.read(3)

    code_length_huffman = build_huffman(code_lengths, "code-length alphabet")
    total = literal_count + distance_count
    lengths: list[int] = []
    while len(lengths) < total:
        symbol = decode_huffman(reader, code_length_huffman)
        if symbol <= 15:
            lengths.append(symbol)
            continue
        if symbol == 16:
            if not lengths:
                raise SrwfpFormatError("code-length repeat has no predecessor")
            repeated_length = lengths[-1]
            repeat_count = reader.read(2) + 3
        elif symbol == 17:
            repeated_length = 0
            repeat_count = reader.read(3) + 3
        elif symbol == 18:
            repeated_length = 0
            repeat_count = reader.read(7) + 11
        else:
            raise SrwfpFormatError("code-length alphabet contains a reserved symbol")
        if len(lengths) + repeat_count > total:
            raise SrwfpFormatError("code-length repeat exceeds its alphabets")
        lengths.extend([repeated_length] * repeat_count)

    literal_lengths = lengths[:literal_count]
    if literal_lengths[256] == 0:
        raise SrwfpFormatError("literal/length alphabet has no end-of-block symbol")
    return (
        build_huffman(literal_lengths, "dynamic literal/length alphabet"),
        build_huffman(lengths[literal_count:], "dynamic distance alphabet"),
    )


LENGTH_BASES = [
    3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23,
    27, 31, 35, 43, 51, 59, 67, 83, 99, 115, 131, 163, 195, 227, 258,
]
LENGTH_EXTRA_BITS = [
    0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2,
    2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 0,
]
DISTANCE_BASES = [
    1, 2, 3, 4, 5, 7, 9, 13, 17, 25, 33, 49, 65, 97, 129,
    193, 257, 385, 513, 769, 1025, 1537, 2049, 3073, 4097, 6145,
    8193, 12289, 16385, 24577,
]
DISTANCE_EXTRA_BITS = [
    0, 0, 0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6,
    6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11, 12, 12, 13, 13,
]


def scan_compressed_block(
    reader: DeflateBitReader,
    huffman: tuple[HuffmanTable, HuffmanTable],
    produced_bytes: int,
    advertised_window: int,
) -> int:
    literal_huffman, distance_huffman = huffman
    produced = produced_bytes
    while True:
        symbol = decode_huffman(reader, literal_huffman)
        if symbol <= 255:
            produced += 1
        elif symbol == 256:
            return produced
        elif 257 <= symbol <= 285:
            length_index = symbol - 257
            length = LENGTH_BASES[length_index] + reader.read(LENGTH_EXTRA_BITS[length_index])
            distance_symbol = decode_huffman(reader, distance_huffman)
            if distance_symbol > 29:
                raise SrwfpFormatError("distance alphabet contains a reserved symbol")
            distance = DISTANCE_BASES[distance_symbol] + reader.read(
                DISTANCE_EXTRA_BITS[distance_symbol]
            )
            if distance > produced:
                raise SrwfpFormatError("DEFLATE back-reference precedes the output")
            if distance > advertised_window:
                raise SrwfpFormatError("DEFLATE back-reference exceeds the advertised zlib window")
            produced += length
        else:
            raise SrwfpFormatError("literal/length alphabet contains a reserved symbol")
        if produced > BODY_MAX:
            raise SrwfpFormatError(f"body exceeds the {BODY_MAX}-byte cap")


def inspect_deflate_payload(compressed: bytes, expected_size: int, advertised_window: int) -> None:
    payload = compressed[2:-4]
    reader = DeflateBitReader(payload)
    produced = 0
    while True:
        is_final = reader.read(1) == 1
        block_type = reader.read(2)
        if block_type == 0:
            reader.align_to_byte()
            length = reader.read(16)
            inverted_length = reader.read(16)
            if inverted_length != (~length & 0xFFFF):
                raise SrwfpFormatError("stored DEFLATE block has an invalid length check")
            reader.skip_bytes(length)
            produced += length
        elif block_type == 1:
            produced = scan_compressed_block(
                reader, fixed_huffman_tables(), produced, advertised_window
            )
        elif block_type == 2:
            produced = scan_compressed_block(
                reader, dynamic_huffman_tables(reader), produced, advertised_window
            )
        else:
            raise SrwfpFormatError("DEFLATE block uses the reserved block type")
        if produced > BODY_MAX:
            raise SrwfpFormatError(f"body exceeds the {BODY_MAX}-byte cap")
        if is_final:
            break
    if reader.consumed_bytes() != len(payload):
        raise SrwfpFormatError("zlib stream contains trailing compressed data after the final DEFLATE block")
    if produced != expected_size:
        raise SrwfpFormatError(
            f"decompressed body structure produces {produced} bytes, declared {expected_size}"
        )


def inspect_srwfp(data: bytes) -> dict[str, int | str]:
    """Parse an SRWFP v1 payload with the public browser safety limits."""
    patch_size = len(data)
    if patch_size < PATCH_HEADER_SIZE + 1:
        raise SrwfpFormatError("patch is shorter than its header and zlib body")
    if patch_size > PATCH_MAX:
        raise SrwfpFormatError(f"patch exceeds the {PATCH_MAX}-byte cap")
    if data[:8] != PATCH_MAGIC:
        raise SrwfpFormatError("patch magic is not SRWFKP1\\0")

    record_count, source_size, target_size, body_size = struct.unpack_from(">IQQQ", data, 8)
    source_sha256 = data[36:68].hex()
    target_sha256 = data[68:100].hex()

    if source_size > JS_SAFE_INTEGER_MAX or target_size > JS_SAFE_INTEGER_MAX:
        raise SrwfpFormatError("source or target size exceeds JavaScript's safe integer range")
    if source_size != target_size:
        raise SrwfpFormatError("v1 only supports equal-length replacement")
    if body_size > BODY_MAX:
        raise SrwfpFormatError(f"body exceeds the {BODY_MAX}-byte cap")
    if record_count > RECORD_MAX:
        raise SrwfpFormatError(f"record count exceeds the {RECORD_MAX}-record cap")
    if record_count > body_size // (RECORD_HEADER_SIZE + 1):
        raise SrwfpFormatError("declared body is too small for its non-empty records")

    compressed = data[PATCH_HEADER_SIZE:]
    if len(compressed) < 6:
        raise SrwfpFormatError("body is too short to be an RFC 1950 zlib stream")
    compression_method = compressed[0] & 0x0F
    compression_info = compressed[0] >> 4
    header_check = (compressed[0] << 8) | compressed[1]
    if compression_method != 8:
        raise SrwfpFormatError("zlib stream does not use the DEFLATE compression method")
    if compression_info > 7:
        raise SrwfpFormatError("zlib stream advertises an invalid window size")
    if header_check % 31 != 0:
        raise SrwfpFormatError("zlib stream has an invalid FCHECK header")
    if compressed[1] & 0x20:
        raise SrwfpFormatError("preset-dictionary zlib streams are not supported")
    advertised_window = 1 << (compression_info + 8)
    inspect_deflate_payload(compressed, body_size, advertised_window)
    try:
        decompressor = zlib.decompressobj(zlib.MAX_WBITS)
        body = decompressor.decompress(compressed, min(body_size, BODY_MAX) + 1)
    except zlib.error as exc:
        raise SrwfpFormatError(f"body is not a valid RFC 1950 zlib stream: {exc}") from exc
    if decompressor.unconsumed_tail:
        raise SrwfpFormatError("decompressed body exceeds its declared size or safety cap")
    if not decompressor.eof:
        raise SrwfpFormatError("zlib stream is truncated or did not terminate")
    if decompressor.unused_data:
        raise SrwfpFormatError("zlib stream has trailing compressed data")
    if len(body) != body_size:
        raise SrwfpFormatError(
            f"decompressed body is {len(body)} bytes, declared {body_size}"
        )

    position = 0
    previous_offset = -1
    previous_end = -1
    capture_window_start: int | None = None
    capture_window_end: int | None = None
    captured_bytes = 0
    for index in range(record_count):
        if position + RECORD_HEADER_SIZE > len(body):
            raise SrwfpFormatError(f"record {index} header is truncated")
        offset, length = struct.unpack_from(">QI", body, position)
        position += RECORD_HEADER_SIZE
        if offset > JS_SAFE_INTEGER_MAX:
            raise SrwfpFormatError(f"record {index} offset exceeds the safe integer range")
        if length == 0:
            raise SrwfpFormatError(f"record {index} has zero length")
        if position + length > len(body):
            raise SrwfpFormatError(f"record {index} target bytes are truncated")
        if index and offset < previous_offset:
            raise SrwfpFormatError(f"record {index} is not sorted by offset")
        if index and offset < previous_end:
            raise SrwfpFormatError(f"record {index} overlaps its predecessor")
        if index and offset == previous_end:
            raise SrwfpFormatError(
                f"record {index} is adjacent and must be merged with its predecessor"
            )
        if offset > source_size or length > source_size - offset:
            raise SrwfpFormatError(f"record {index} exceeds source/target bounds")

        record_end = offset + length
        window_start = offset // DOWNLOAD_CAPTURE_CHUNK_BYTES * DOWNLOAD_CAPTURE_CHUNK_BYTES
        window_end = min(
            target_size,
            (
                (record_end + DOWNLOAD_CAPTURE_CHUNK_BYTES - 1)
                // DOWNLOAD_CAPTURE_CHUNK_BYTES
            ) * DOWNLOAD_CAPTURE_CHUNK_BYTES,
        )
        if capture_window_start is None:
            capture_window_start = window_start
            capture_window_end = window_end
        elif window_start <= capture_window_end:
            capture_window_end = max(capture_window_end, window_end)
        else:
            captured_bytes += capture_window_end - capture_window_start
            if captured_bytes > MAX_DOWNLOAD_CAPTURE_BYTES:
                raise SrwfpFormatError(
                    "sparse download requires more than "
                    f"{MAX_DOWNLOAD_CAPTURE_BYTES} captured bytes"
                )
            capture_window_start = window_start
            capture_window_end = window_end

        position += length
        previous_offset = offset
        previous_end = record_end

    if capture_window_start is not None:
        captured_bytes += capture_window_end - capture_window_start
        if captured_bytes > MAX_DOWNLOAD_CAPTURE_BYTES:
            raise SrwfpFormatError(
                "sparse download requires more than "
                f"{MAX_DOWNLOAD_CAPTURE_BYTES} captured bytes"
            )

    if position != len(body):
        raise SrwfpFormatError(f"body has {len(body) - position} trailing bytes")

    return {
        "patchSize": patch_size,
        "patchSha256": hashlib.sha256(data).hexdigest(),
        "sourceSize": source_size,
        "sourceSha256": source_sha256,
        "targetSize": target_size,
        "targetSha256": target_sha256,
        "recordCount": record_count,
        "bodyUncompressedSize": body_size,
    }


# Retain only small descriptors, never the large patch bytes. Repeated manifest
# checks in one verifier process still hash fresh bytes and compare fresh fields.
_PATCH_DESCRIPTOR_CACHE: dict[tuple, dict[str, int | str]] = {}
_PATCH_DESCRIPTOR_CACHE_LIMIT = 128


def _cached_descriptor(
    cache: dict[tuple, dict[str, int | str]],
    key: tuple,
    inspect: Callable[[bytes], dict[str, int | str]],
    data: bytes,
) -> dict[str, int | str]:
    """Return a copy of the descriptor for `key`, inspecting `data` on a miss.

    The key carries the payload digest and every limit the inspector reads, so a
    changed limit never reuses a descriptor that was computed under another one.
    """
    if key not in cache:
        actual = inspect(data)
        if len(cache) >= _PATCH_DESCRIPTOR_CACHE_LIMIT:
            cache.pop(next(iter(cache)))
        cache[key] = actual
    return dict(cache[key])


def inspect_srwfp_cached(data: bytes) -> dict[str, int | str]:
    key = (hashlib.sha256(data).digest(), PATCH_MAX, BODY_MAX, RECORD_MAX,
           MAX_DOWNLOAD_CAPTURE_BYTES, DOWNLOAD_CAPTURE_CHUNK_BYTES)
    return _cached_descriptor(_PATCH_DESCRIPTOR_CACHE, key, inspect_srwfp, data)


def _inflate_srwfp_body(compressed: bytes, body_size: int) -> bytes:
    """Decompress one RFC 1950 stream with the same rules as the v1 inspector."""
    if len(compressed) < 6:
        raise SrwfpFormatError("body is too short to be an RFC 1950 zlib stream")
    compression_method = compressed[0] & 0x0F
    compression_info = compressed[0] >> 4
    header_check = (compressed[0] << 8) | compressed[1]
    if compression_method != 8:
        raise SrwfpFormatError("zlib stream does not use the DEFLATE compression method")
    if compression_info > 7:
        raise SrwfpFormatError("zlib stream advertises an invalid window size")
    if header_check % 31 != 0:
        raise SrwfpFormatError("zlib stream has an invalid FCHECK header")
    if compressed[1] & 0x20:
        raise SrwfpFormatError("preset-dictionary zlib streams are not supported")
    advertised_window = 1 << (compression_info + 8)
    inspect_deflate_payload(compressed, body_size, advertised_window)
    try:
        decompressor = zlib.decompressobj(zlib.MAX_WBITS)
        body = decompressor.decompress(compressed, min(body_size, BODY_MAX) + 1)
    except zlib.error as exc:
        raise SrwfpFormatError(f"body is not a valid RFC 1950 zlib stream: {exc}") from exc
    if decompressor.unconsumed_tail:
        raise SrwfpFormatError("decompressed body exceeds its declared size or safety cap")
    if not decompressor.eof:
        raise SrwfpFormatError("zlib stream is truncated or did not terminate")
    if decompressor.unused_data:
        raise SrwfpFormatError("zlib stream has trailing compressed data")
    if len(body) != body_size:
        raise SrwfpFormatError(f"decompressed body is {len(body)} bytes, declared {body_size}")
    return body


def inspect_srwfp_v2(data: bytes) -> dict[str, int | str]:
    """Parse an SRWFKP2 growth payload with the public browser safety limits.

    Mirrors assets/patch-core-v2.mjs: REPLACE stays inside the source and
    replaces same-offset bytes, COPY references another range of the user's
    own source, LITERAL lives only beyond the source, and [sourceSize,
    targetSize) is covered exactly once by COPY/LITERAL. Source-dependent
    checks (preimages, COPY source hashes, whole-source hash) remain the
    browser applier's job.
    """
    patch_size = len(data)
    if patch_size < V2_PATCH_MIN:
        raise SrwfpFormatError("patch is shorter than its v2 header and zlib body")
    if patch_size > PATCH_MAX:
        raise SrwfpFormatError(f"patch exceeds the {PATCH_MAX}-byte cap")
    if data[:8] != PATCH_V2_MAGIC:
        raise SrwfpFormatError("patch magic is not SRWFKP2\\0")

    record_count, source_size, target_size, body_size = struct.unpack_from(">IQQQ", data, 8)
    source_sha256 = data[36:68].hex()
    target_sha256 = data[68:100].hex()
    replace_count, copy_count, literal_count, copy_bytes, literal_bytes = struct.unpack_from(
        ">IIIQQ", data, 100
    )
    if max(source_size, target_size, body_size, copy_bytes, literal_bytes) > JS_SAFE_INTEGER_MAX:
        raise SrwfpFormatError("a v2 header integer exceeds JavaScript's safe integer range")
    if source_size < 1:
        raise SrwfpFormatError("v2 requires a non-empty source")
    if target_size <= source_size:
        raise SrwfpFormatError("v2 is only valid when the target is larger than the source")
    growth = target_size - source_size
    if growth > V2_GROWTH_MAX:
        raise SrwfpFormatError(f"target growth exceeds the {V2_GROWTH_MAX}-byte cap")
    if body_size > BODY_MAX:
        raise SrwfpFormatError(f"body exceeds the {BODY_MAX}-byte cap")
    if record_count > RECORD_MAX:
        raise SrwfpFormatError(f"record count exceeds the {RECORD_MAX}-record cap")
    if copy_count > V2_COPY_RECORD_MAX:
        raise SrwfpFormatError(f"COPY record count exceeds the {V2_COPY_RECORD_MAX}-record cap")
    if replace_count + copy_count + literal_count != record_count:
        raise SrwfpFormatError("header record kinds do not sum to the record count")
    if literal_bytes > growth:
        raise SrwfpFormatError("header LITERAL bytes exceed the target growth")
    minimum_body = (
        replace_count * V2_MIN_RECORD_BYTES[V2_KIND_REPLACE]
        + copy_count * V2_MIN_RECORD_BYTES[V2_KIND_COPY]
        + literal_count * V2_MIN_RECORD_BYTES[V2_KIND_LITERAL]
    )
    if minimum_body > body_size:
        raise SrwfpFormatError("declared body is too small for its declared records")

    body = _inflate_srwfp_body(data[PATCH_V2_HEADER_SIZE:], body_size)

    counts = {V2_KIND_REPLACE: 0, V2_KIND_COPY: 0, V2_KIND_LITERAL: 0}
    copy_sum = 0
    literal_sum = 0
    position = 0
    previous: tuple[int, int, int, int] | None = None  # kind, offset, end, source end
    extension_cursor = source_size
    capture_window_start: int | None = None
    capture_window_end: int | None = None
    captured_bytes = 0
    for index in range(record_count):
        if position + 13 > len(body):
            raise SrwfpFormatError(f"record {index} header is truncated")
        kind = body[position]
        if kind not in counts:
            raise SrwfpFormatError(f"record {index} has unknown kind {kind}")
        offset, length = struct.unpack_from(">QI", body, position + 1)
        position += 13
        if offset > JS_SAFE_INTEGER_MAX:
            raise SrwfpFormatError(f"record {index} offset exceeds the safe integer range")
        if length == 0:
            raise SrwfpFormatError(f"record {index} has zero length")
        if previous is not None:
            if offset == previous[1]:
                raise SrwfpFormatError(f"record {index} duplicates its predecessor's target offset")
            if offset < previous[1]:
                raise SrwfpFormatError(f"record {index} is not sorted by target offset")
            if offset < previous[2]:
                raise SrwfpFormatError(f"record {index} overlaps its predecessor")
        if offset > target_size or length > target_size - offset:
            raise SrwfpFormatError(f"record {index} exceeds the target bounds")
        end = offset + length
        source_end = -1
        if kind == V2_KIND_REPLACE:
            if position + 32 + length > len(body):
                raise SrwfpFormatError(f"record {index} replacement bytes are truncated")
            if end > source_size:
                raise SrwfpFormatError(f"record {index} REPLACE extends beyond the source")
            if previous is not None and previous[0] == V2_KIND_REPLACE and previous[2] == offset:
                raise SrwfpFormatError(
                    f"record {index} is adjacent and must be merged with its predecessor"
                )
            position += 32 + length
        elif kind == V2_KIND_COPY:
            if position + 40 > len(body):
                raise SrwfpFormatError(f"record {index} COPY fields are truncated")
            (copy_source,) = struct.unpack_from(">Q", body, position)
            if copy_source > source_size or length > source_size - copy_source:
                raise SrwfpFormatError(f"record {index} COPY source range is outside the source")
            if copy_source == offset:
                raise SrwfpFormatError(f"record {index} is an identity COPY")
            if length < V2_COPY_LENGTH_MIN:
                raise SrwfpFormatError(
                    f"record {index} COPY is shorter than {V2_COPY_LENGTH_MIN} bytes"
                )
            if (
                previous is not None
                and previous[0] == V2_KIND_COPY
                and previous[2] == offset
                and previous[3] == copy_source
            ):
                raise SrwfpFormatError(
                    f"record {index} is adjacent and must be merged with its predecessor"
                )
            position += 40
            source_end = copy_source + length
            copy_sum += length
        else:
            if position + length > len(body):
                raise SrwfpFormatError(f"record {index} LITERAL bytes are truncated")
            if offset < source_size:
                raise SrwfpFormatError(f"record {index} places LITERAL bytes inside the source")
            if previous is not None and previous[0] == V2_KIND_LITERAL and previous[2] == offset:
                raise SrwfpFormatError(
                    f"record {index} is adjacent and must be merged with its predecessor"
                )
            position += length
            literal_sum += length
        counts[kind] += 1

        if end > source_size:
            if max(offset, source_size) != extension_cursor:
                raise SrwfpFormatError(
                    f"extension gap: target bytes from {extension_cursor} are not covered"
                )
            extension_cursor = end

        # 다운로드 캡처 예산은 패치가 운반하는 바이트(REPLACE·LITERAL)에만 매긴다.
        if kind != V2_KIND_COPY:
            window_start = offset // DOWNLOAD_CAPTURE_CHUNK_BYTES * DOWNLOAD_CAPTURE_CHUNK_BYTES
            window_end = min(
                target_size,
                ((end + DOWNLOAD_CAPTURE_CHUNK_BYTES - 1) // DOWNLOAD_CAPTURE_CHUNK_BYTES)
                * DOWNLOAD_CAPTURE_CHUNK_BYTES,
            )
            if capture_window_start is None or capture_window_end is None:
                capture_window_start, capture_window_end = window_start, window_end
            elif window_start <= capture_window_end:
                capture_window_end = max(capture_window_end, window_end)
            else:
                captured_bytes += capture_window_end - capture_window_start
                if captured_bytes > MAX_DOWNLOAD_CAPTURE_BYTES:
                    raise SrwfpFormatError(
                        "sparse download requires more than "
                        f"{MAX_DOWNLOAD_CAPTURE_BYTES} captured bytes"
                    )
                capture_window_start, capture_window_end = window_start, window_end
        previous = (kind, offset, end, source_end)

    if capture_window_start is not None and capture_window_end is not None:
        captured_bytes += capture_window_end - capture_window_start
        if captured_bytes > MAX_DOWNLOAD_CAPTURE_BYTES:
            raise SrwfpFormatError(
                "sparse download requires more than "
                f"{MAX_DOWNLOAD_CAPTURE_BYTES} captured bytes"
            )
    if position != len(body):
        raise SrwfpFormatError(f"body has {len(body) - position} trailing bytes")
    if extension_cursor != target_size:
        raise SrwfpFormatError(
            f"extension gap: target bytes from {extension_cursor} are not covered"
        )
    if (counts[V2_KIND_REPLACE], counts[V2_KIND_COPY], counts[V2_KIND_LITERAL]) != (
        replace_count, copy_count, literal_count
    ):
        raise SrwfpFormatError("record kinds do not match the header counts")
    if (copy_sum, literal_sum) != (copy_bytes, literal_bytes):
        raise SrwfpFormatError("record byte totals do not match the header")

    return {
        "patchSize": patch_size,
        "patchSha256": hashlib.sha256(data).hexdigest(),
        "sourceSize": source_size,
        "sourceSha256": source_sha256,
        "targetSize": target_size,
        "targetSha256": target_sha256,
        "recordCount": record_count,
        "bodyUncompressedSize": body_size,
        "format": PATCH_FORMAT_V2,
        "replaceCount": replace_count,
        "copyCount": copy_count,
        "literalCount": literal_count,
        "copyBytes": copy_bytes,
        "literalBytes": literal_bytes,
        "capturedBytes": captured_bytes,
    }


_PATCH_V2_DESCRIPTOR_CACHE: dict[tuple, dict[str, int | str]] = {}


def inspect_srwfp_v2_cached(data: bytes) -> dict[str, int | str]:
    key = (hashlib.sha256(data).digest(), PATCH_MAX, BODY_MAX, RECORD_MAX,
           MAX_DOWNLOAD_CAPTURE_BYTES, DOWNLOAD_CAPTURE_CHUNK_BYTES,
           V2_GROWTH_MAX, V2_COPY_RECORD_MAX, V2_COPY_LENGTH_MIN)
    return _cached_descriptor(_PATCH_V2_DESCRIPTOR_CACHE, key, inspect_srwfp_v2, data)


# Below this size one inspection is quicker than starting a process for it.
PARALLEL_INSPECTION_MIN = 1024 * 1024


def _inspect_payload_file(path: str) -> tuple[bool, tuple, dict[str, int | str]] | None:
    """Inspect one payload in a process of its own; None leaves it to the caller."""
    try:
        with open(path, "rb") as handle:
            data = handle.read(PATCH_MAX + 1)
        growth_format = data[:8] == PATCH_V2_MAGIC
        cache = _PATCH_V2_DESCRIPTOR_CACHE if growth_format else _PATCH_DESCRIPTOR_CACHE
        cache.clear()
        (inspect_srwfp_v2_cached if growth_format else inspect_srwfp_cached)(data)
    except (OSError, SrwfpFormatError):
        return None
    [(key, descriptor)] = cache.items()
    return growth_format, key, descriptor


def inspect_large_payloads_in_parallel(files: list[Path]) -> None:
    """Fill the descriptor caches for the large payloads, several at a time.

    Only the waiting time changes. The keys carry the digest of the inspected
    bytes and every limit, and the checks below still read and hash each file
    themselves; a payload that fails here is inspected again there, where the
    failure is reported.
    """
    known = {key[0] for cache in (_PATCH_DESCRIPTOR_CACHE, _PATCH_V2_DESCRIPTOR_CACHE) for key in cache}
    large: list[tuple[int, str]] = []
    for path in files:
        if path.suffix != ".srwfp" or path.is_symlink() or not path.is_file():
            continue
        size = path.stat().st_size
        if not PARALLEL_INSPECTION_MIN <= size <= PATCH_MAX:
            continue
        with path.open("rb") as handle:
            if handle.read(8) not in (PATCH_MAGIC, PATCH_V2_MAGIC):
                continue
        if bytes.fromhex(sha256_file(path)) not in known:
            large.append((size, str(path)))
    if len(large) < 2:
        return
    try:
        with ProcessPoolExecutor(max_workers=min(4, len(large), os.cpu_count() or 1)) as pool:
            for found in pool.map(_inspect_payload_file, [path for _, path in sorted(large, reverse=True)]):
                if found is not None:
                    growth_format, key, descriptor = found
                    (_PATCH_V2_DESCRIPTOR_CACHE if growth_format else _PATCH_DESCRIPTOR_CACHE)[key] = descriptor
    except (OSError, RuntimeError):
        # No processes here (BrokenProcessPool is a RuntimeError): the checks inspect one after another.
        return


def is_v2_growth_target_size(size: Any, source_profile: dict[str, Any] | None) -> bool:
    """A v2 target must be larger than the pinned stock, sector-aligned and bounded."""
    if source_profile is None or isinstance(size, bool) or not isinstance(size, int):
        return False
    stock_size = source_profile.get("size")
    if isinstance(stock_size, bool) or not isinstance(stock_size, int):
        return False
    return (
        size > stock_size
        and size % CD_SECTOR_BYTES == 0
        and size - stock_size <= V2_GROWTH_MAX
        and size <= V2_TARGET_SIZE_MAX
    )


def require_srwfp_descriptor(
    path: Path,
    *,
    source: dict[str, Any],
    target: dict[str, Any],
    patch: dict[str, Any],
    context: str,
) -> None:
    expected = {
        "patchSize": patch.get("size"),
        "patchSha256": patch.get("sha256"),
        "sourceSize": source.get("size"),
        "sourceSha256": source.get("sha256"),
        "targetSize": target.get("size"),
        "targetSha256": target.get("sha256"),
        "recordCount": patch.get("recordCount"),
        "bodyUncompressedSize": patch.get("bodyUncompressedSize"),
    }
    growth_format = patch.get("format") == PATCH_FORMAT_V2
    if growth_format:
        expected["format"] = PATCH_FORMAT_V2
    try:
        with path.open("rb") as handle:
            data = handle.read(PATCH_MAX + 1)
        actual = inspect_srwfp_v2_cached(data) if growth_format else inspect_srwfp_cached(data)
    except (OSError, SrwfpFormatError) as exc:
        complain(f"{context}: malformed .srwfp payload: {exc}")
        return
    for key, expected_value in expected.items():
        if actual[key] != expected_value:
            complain(
                f"{context}: patch descriptor {key} is {actual[key]!r}, "
                f"manifest requires {expected_value!r}"
            )


def repository_files() -> list[Path]:
    """Return tracked, staged, and non-ignored working-tree files."""
    try:
        result = subprocess.run(
            ["git", "ls-files", "-z", "--cached", "--others", "--exclude-standard"],
            cwd=ROOT,
            check=True,
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE,
        )
        names = [name for name in result.stdout.decode("utf-8").split("\0") if name]
        return sorted(
            (
                ROOT / name
                for name in names
                if (ROOT / name).is_file() or (ROOT / name).is_symlink()
            ),
            key=relative,
        )
    except (OSError, subprocess.CalledProcessError, UnicodeError):
        found: list[Path] = []
        for base, directories, filenames in os.walk(ROOT):
            directories[:] = [name for name in directories if name != ".git"]
            found.extend(Path(base) / name for name in filenames)
        return sorted(found, key=relative)


def validate_required_files(files: list[Path]) -> None:
    present = {relative(path) for path in files}
    for name in sorted(REQUIRED_FILES - present):
        complain(f"required file is missing: {name}")


# The 2026-10-21 WEB PORT trial published WebAssembly builds and source archives
# made by statically recompiling the game's own executables. The trial ended on
# 2026-11-03 at the user's request. There is no hash-pin exemption any more: the
# retired runtime folder, every WebAssembly binary and every static-recompilation
# translation unit are forbidden, whatever their hash.
RETIRED_WEB_PORT_RUNTIME = "web-port/runtime/"
# Interfaces that every saturn-recomp generated translation unit and module table
# uses. Game-agnostic site code never needs them.
STATIC_RECOMPILATION_MARKER = re.compile(
    r"\bSH2(?:Context\s*&|Module\b|FuncEntry\b)|\bg_sh2_(?:modules|nmodules)\b"
)
STATIC_RECOMPILATION_SCAN_EXEMPT = {"scripts/verify_repo.py"}


# Auxiliary local-only input (2026-11-04): the user's own 4th Super Robot Wars
# (SFC, Japan) Rev 1 ROM, read in the browser to import unused-unit battle art
# and map icons. Only Rev 1 is accepted, pinned by SHA-256 in the browser
# identifier and AGENTS.md. Modules that read it may carry hashes, offsets and
# decoding code only: never color words, pixels or palettes from the cartridge.
SRW4_REV1_SHA256 = "efd72094b2727c4903924cf9296b3946b95a354f639b600e1d76d9ec6b9ca18b"
SRW4_IDENTITY_MODULE = "assets/editor-srw4-rom.mjs"
SRW4_SOURCE_MODULE = re.compile(r"^assets/editor-(?:srw4-|map-icon|kom-recovery)[a-z0-9-]*\.(?:mjs|js)$")
SRW4_PALETTE_WORDS_LITERAL = re.compile(r"paletteWords\s*[\"']?\s*:\s*\[")
SRW4_NUMERIC_LIST = re.compile(
    r"\[\s*((?:0x[0-9a-fA-F]+|\d+)(?:\s*,\s*(?:0x[0-9a-fA-F]+|\d+)){4,})\s*\]"
)


def _literal_int(value: str) -> int:
    value = value.strip()
    return int(value, 16) if value.lower().startswith("0x") else int(value, 10)


def validate_srw4_auxiliary_source(files: list[Path]) -> None:
    present = {relative(path): path for path in files}
    module = present.get(SRW4_IDENTITY_MODULE)
    if module is not None:
        try:
            text = module.read_text(encoding="utf-8")
        except (OSError, UnicodeError) as exc:
            complain(f"{SRW4_IDENTITY_MODULE}: cannot read SRW4 identity module: {exc}")
        else:
            if f"export const SRW4_REV1_SHA256='{SRW4_REV1_SHA256}';" not in text:
                complain(f"{SRW4_IDENTITY_MODULE}: Rev 1 SHA-256 pin is missing or changed")
            if "sha256:SRW4_REV1_SHA256" not in text or "p.sha256===sha256" not in text:
                complain(f"{SRW4_IDENTITY_MODULE}: Rev 1 SHA-256 must be compared before accepting a ROM")
            if re.search(r"id:\s*'srw4-jp'", text):
                complain(f"{SRW4_IDENTITY_MODULE}: only the Rev 1 SFC profile may be accepted")
    agents = present.get("AGENTS.md")
    if agents is not None:
        try:
            if SRW4_REV1_SHA256 not in agents.read_text(encoding="utf-8"):
                complain("AGENTS.md: auxiliary SRW4 Rev 1 input must state its pinned SHA-256")
        except (OSError, UnicodeError) as exc:
            complain(f"AGENTS.md: cannot read: {exc}")
    for name, path in sorted(present.items()):
        if not SRW4_SOURCE_MODULE.match(name):
            continue
        try:
            text = path.read_text(encoding="utf-8")
        except (OSError, UnicodeError) as exc:
            complain(f"{name}: cannot read SRW4 source module: {exc}")
            continue
        if SRW4_PALETTE_WORDS_LITERAL.search(text):
            complain(f"{name}: SFC palette word literal is forbidden")
        for match in SRW4_NUMERIC_LIST.finditer(text):
            if any(_literal_int(value) > 255 for value in match.group(1).split(",")):
                complain(f"{name}: SFC-derived numeric word list is forbidden: {match.group(0)[:60]}")
                break


def validate_forbidden_artifacts(files: list[Path]) -> None:
    for path in files:
        name = relative(path)
        pure = PurePosixPath(name)
        lower_name = pure.name.lower()
        lower_suffixes = {suffix.lower() for suffix in pure.suffixes}
        if path.is_symlink():
            complain(f"tracked or unignored symbolic link is forbidden: {name}")
            continue
        if pure.name in FORBIDDEN_NAMES:
            complain(f"forbidden generated file: {name}")
        if lower_name.startswith(".env"):
            complain(f"forbidden environment/secret file: {name}")
        if any(part.lower() in FORBIDDEN_DIRS for part in pure.parts[:-1]):
            complain(f"forbidden generated/cache directory content: {name}")
        if name.startswith(RETIRED_WEB_PORT_RUNTIME):
            complain(f"retired web-port runtime content is forbidden: {name}")
        if lower_name.endswith(".tar.gz") or any(suffix in FORBIDDEN_SUFFIXES for suffix in lower_suffixes):
            complain(f"forbidden ROM/archive/save/patch artifact: {name}")
        if re.search(r"\.(?:state\d+|ss\d+|mc.)$", lower_name):
            complain(f"forbidden emulator save state: {name}")
        if path.suffix.lower() not in ALLOWED_BINARY_SUFFIXES:
            try:
                data = path.read_bytes()
            except OSError as exc:
                complain(f"cannot inspect repository file {name}: {exc}")
                continue
            if b"\0" in data[:8192]:
                complain(f"unexpected binary/proprietary-looking file: {name}")
            elif name not in STATIC_RECOMPILATION_SCAN_EXEMPT and STATIC_RECOMPILATION_MARKER.search(
                data.decode("utf-8", errors="replace")
            ):
                complain(f"static recompilation of game code is forbidden: {name}")

    ignore_path = ROOT / ".gitignore"
    if ignore_path.is_file():
        lines = {
            line.strip() for line in ignore_path.read_text(encoding="utf-8").splitlines()
            if line.strip() and not line.lstrip().startswith("#")
        }
        for pattern in sorted(REQUIRED_IGNORE_LINES - lines):
            complain(f".gitignore is missing safety pattern: {pattern}")


class PublicAssetFormatError(ValueError):
    """Raised when a same-origin binary asset is only disguised by its suffix."""


def validate_png_asset(data: bytes) -> None:
    if len(data) < 57 or data[:8] != b"\x89PNG\r\n\x1a\n":
        raise PublicAssetFormatError("PNG signature or minimum structure is missing")
    position = 8
    chunk_index = 0
    saw_ihdr = False
    saw_idat = False
    saw_iend = False
    while position < len(data):
        if position + 12 > len(data):
            raise PublicAssetFormatError("PNG chunk header is truncated")
        length = struct.unpack_from(">I", data, position)[0]
        chunk_type = data[position + 4:position + 8]
        chunk_end = position + 12 + length
        if chunk_end > len(data):
            raise PublicAssetFormatError("PNG chunk exceeds the file length")
        if len(chunk_type) != 4 or any(
            not (65 <= byte <= 90 or 97 <= byte <= 122) for byte in chunk_type
        ):
            raise PublicAssetFormatError("PNG chunk type is invalid")
        payload = data[position + 8:position + 8 + length]
        expected_crc = struct.unpack_from(">I", data, position + 8 + length)[0]
        if zlib.crc32(chunk_type + payload) & 0xFFFFFFFF != expected_crc:
            raise PublicAssetFormatError("PNG chunk CRC does not match")
        if chunk_index == 0 and chunk_type != b"IHDR":
            raise PublicAssetFormatError("PNG IHDR must be the first chunk")
        if chunk_type == b"IHDR":
            if saw_ihdr or length != 13:
                raise PublicAssetFormatError("PNG must contain one 13-byte IHDR")
            width, height = struct.unpack_from(">II", payload)
            if not (1 <= width <= PNG_DIMENSION_MAX and 1 <= height <= PNG_DIMENSION_MAX):
                raise PublicAssetFormatError("PNG dimensions are outside the public asset limit")
            saw_ihdr = True
        elif chunk_type == b"IDAT":
            saw_idat = True
        elif chunk_type == b"IEND":
            if length != 0 or saw_iend or chunk_end != len(data):
                raise PublicAssetFormatError("PNG IEND must be empty and final")
            saw_iend = True
        position = chunk_end
        chunk_index += 1
    if not (saw_ihdr and saw_idat and saw_iend):
        raise PublicAssetFormatError("PNG is missing IHDR, IDAT, or IEND")


def validate_webp_asset(data: bytes) -> None:
    if len(data) < 20 or data[:4] != b"RIFF" or data[8:12] != b"WEBP":
        raise PublicAssetFormatError("WebP RIFF/WEBP signature or minimum structure is missing")
    declared_size = struct.unpack_from("<I", data, 4)[0]
    if declared_size != len(data) - 8:
        raise PublicAssetFormatError("WebP RIFF length does not match the file")
    position = 12
    saw_image_chunk = False
    while position < len(data):
        if position + 8 > len(data):
            raise PublicAssetFormatError("WebP chunk header is truncated")
        chunk_type = data[position:position + 4]
        length = struct.unpack_from("<I", data, position + 4)[0]
        payload_end = position + 8 + length
        padded_end = payload_end + (length & 1)
        if padded_end > len(data):
            raise PublicAssetFormatError("WebP chunk exceeds the RIFF length")
        if chunk_type in {b"VP8 ", b"VP8L", b"VP8X"}:
            minimum = {b"VP8 ": 10, b"VP8L": 5, b"VP8X": 10}[chunk_type]
            if length < minimum:
                raise PublicAssetFormatError("WebP image header chunk is too short")
            saw_image_chunk = True
        position = padded_end
    if position != len(data) or not saw_image_chunk:
        raise PublicAssetFormatError("WebP has no structurally bounded image chunk")


def validate_ico_asset(data: bytes) -> None:
    if len(data) < 22:
        raise PublicAssetFormatError("ICO directory is too short")
    reserved, image_type, count = struct.unpack_from("<HHH", data, 0)
    if reserved != 0 or image_type != 1 or not 1 <= count <= 256:
        raise PublicAssetFormatError("ICO directory header is invalid")
    directory_end = 6 + count * 16
    if directory_end > len(data):
        raise PublicAssetFormatError("ICO directory entries are truncated")
    ranges: list[tuple[int, int]] = []
    for index in range(count):
        entry = 6 + index * 16
        image_size, image_offset = struct.unpack_from("<II", data, entry + 8)
        image_end = image_offset + image_size
        if image_size == 0 or image_offset < directory_end or image_end > len(data):
            raise PublicAssetFormatError("ICO image range is invalid")
        image = data[image_offset:image_end]
        if image.startswith(b"\x89PNG\r\n\x1a\n"):
            validate_png_asset(image)
        elif len(image) < 40 or struct.unpack_from("<I", image, 0)[0] not in {40, 52, 56, 108, 124}:
            raise PublicAssetFormatError("ICO image is neither a bounded PNG nor DIB")
        ranges.append((image_offset, image_end))
    ranges.sort()
    if any(current[0] < previous[1] for previous, current in zip(ranges, ranges[1:])):
        raise PublicAssetFormatError("ICO image ranges overlap")


def validate_woff2_asset(data: bytes) -> None:
    if len(data) < 49 or data[:4] != b"wOF2":
        raise PublicAssetFormatError("WOFF2 signature or minimum structure is missing")
    declared_length = struct.unpack_from(">I", data, 8)[0]
    table_count, reserved = struct.unpack_from(">HH", data, 12)
    total_sfnt_size, compressed_size = struct.unpack_from(">II", data, 16)
    metadata_offset, metadata_length, metadata_original_length = struct.unpack_from(">III", data, 28)
    private_offset, private_length = struct.unpack_from(">II", data, 40)
    if declared_length != len(data) or reserved != 0:
        raise PublicAssetFormatError("WOFF2 declared length or reserved field is invalid")
    if not 1 <= table_count <= 4095 or total_sfnt_size < 12:
        raise PublicAssetFormatError("WOFF2 table count or SFNT size is invalid")
    if compressed_size == 0 or compressed_size > len(data) - 48:
        raise PublicAssetFormatError("WOFF2 compressed data size is invalid")
    if metadata_offset == 0:
        if metadata_length != 0 or metadata_original_length != 0:
            raise PublicAssetFormatError("WOFF2 metadata lengths require an offset")
    elif (
        metadata_offset < 48
        or metadata_length == 0
        or metadata_original_length == 0
        or metadata_offset + metadata_length > len(data)
    ):
        raise PublicAssetFormatError("WOFF2 metadata range is invalid")
    if private_offset == 0:
        if private_length != 0:
            raise PublicAssetFormatError("WOFF2 private length requires an offset")
    elif private_offset < 48 or private_length == 0 or private_offset + private_length > len(data):
        raise PublicAssetFormatError("WOFF2 private-data range is invalid")


PUBLIC_ASSET_VALIDATORS = {
    ".png": validate_png_asset,
    ".webp": validate_webp_asset,
    ".ico": validate_ico_asset,
    ".woff2": validate_woff2_asset,
}


def is_canonical_public_asset_path(value: Any) -> bool:
    if not isinstance(value, str) or not value or "\\" in value or "%" in value:
        return False
    pure = PurePosixPath(value)
    raw_parts = value.split("/")
    return (
        not pure.is_absolute()
        and all(part not in {"", ".", ".."} for part in raw_parts)
        and pure.as_posix() == value
        and pure.suffix in PUBLIC_ASSET_SUFFIXES
    )


def validate_public_binary_assets(files: list[Path]) -> None:
    public_files = {
        relative(path): path
        for path in files
        if path.suffix.lower() in PUBLIC_ASSET_SUFFIXES and not path.is_symlink()
    }
    for name, digest in PUBLIC_ASSET_ALLOWLIST.items():
        if not is_canonical_public_asset_path(name):
            complain(f"public binary asset allowlist path is not canonical: {name!r}")
        if not is_hex64(digest):
            complain(f"public binary asset allowlist SHA-256 is invalid: {name}")
        if name not in public_files:
            complain(f"allowlisted public binary asset is missing: {name}")

    total_size = 0
    for name, path in public_files.items():
        suffix = path.suffix.lower()
        try:
            size = path.stat().st_size
        except OSError as exc:
            complain(f"cannot inspect public binary asset {name}: {exc}")
            continue
        total_size += size
        expected_sha256 = PUBLIC_ASSET_ALLOWLIST.get(name)
        if expected_sha256 is None:
            complain(f"public binary asset is not explicitly path+SHA allowlisted: {name}")
        if size > PUBLIC_ASSET_MAX:
            complain(f"public binary asset exceeds the {PUBLIC_ASSET_MAX}-byte cap: {name}")
            continue
        if expected_sha256 is None:
            continue
        if not is_hex64(expected_sha256):
            # The allowlist contract error above is authoritative; do not treat an
            # invalid expected digest as an approval.
            continue
        try:
            data = path.read_bytes()
        except OSError as exc:
            complain(f"cannot inspect public binary asset {name}: {exc}")
            continue
        actual_sha256 = hashlib.sha256(data).hexdigest()
        if actual_sha256 != expected_sha256:
            complain(
                f"public binary asset SHA-256 does not match its explicit allowlist entry: {name}"
            )
        try:
            PUBLIC_ASSET_VALIDATORS[suffix](data)
        except PublicAssetFormatError as exc:
            complain(f"malformed or disguised {suffix} public asset {name}: {exc}")
    if total_size > PUBLIC_ASSET_TOTAL_MAX:
        complain(
            f"same-origin binary assets total {total_size} bytes, exceeding "
            f"the {PUBLIC_ASSET_TOTAL_MAX}-byte repository cap"
        )


def schema_object_properties(
    value: Any,
    required: set[str],
    context: str,
    *,
    allowed_metadata: set[str] | None = None,
) -> dict[str, Any]:
    if not isinstance(value, dict):
        complain(f"{context}: must be an object schema")
        return {}
    if value.get("type") != "object" or value.get("additionalProperties") is not False:
        complain(f"{context}: must be a closed object schema")
    expected_schema_keys = {
        "type", "additionalProperties", "required", "properties"
    } | (allowed_metadata or set())
    if set(value) != expected_schema_keys:
        complain(f"{context}: schema keywords are out of sync")
    declared_required = value.get("required")
    if (
        not isinstance(declared_required, list)
        or any(not isinstance(key, str) for key in declared_required)
        or set(declared_required) != required
    ):
        complain(f"{context}: required keys are out of sync")
    properties = value.get("properties")
    if not isinstance(properties, dict) or set(properties) != required:
        complain(f"{context}: property keys are out of sync")
        return {}
    return properties


def expect_schema_fragment(actual: Any, expected: Any, context: str) -> None:
    if actual != expected:
        complain(f"{context}: schema contract is out of sync")


def validate_schema_documents() -> None:
    schema_paths = [
        ROOT / "schemas/releases.schema.json",
        ROOT / "schemas/release.schema.json",
        ROOT / "schemas/patch-descriptor.schema.json",
        ROOT / "schemas/patch-descriptor-v2.schema.json",
        ROOT / "schemas/acceptance-receipt.schema.json",
    ]
    documents: dict[str, dict[str, Any]] = {}
    for path in schema_paths:
        document = load_json(path)
        if not isinstance(document, dict):
            continue
        documents[path.name] = document
        if document.get("$schema") != JSON_SCHEMA_DRAFT:
            complain(f"{relative(path)}: must declare JSON Schema draft 2020-12")
        if document.get("type") != "object" or document.get("additionalProperties") is not False:
            complain(f"{relative(path)}: root must be a closed object schema")

    index_schema = documents.get("releases.schema.json", {})
    expect_schema_fragment(
        index_schema.get("$id"),
        "urn:srwf-kor:schema:public-release-index:v2",
        "schemas/releases.schema.json $id",
    )
    index_keys = {"$schema", "schema", "project", "games", "stock_profiles", "releases"}
    index_props = schema_object_properties(
        index_schema,
        index_keys,
        "schemas/releases.schema.json root",
        allowed_metadata={"$schema", "$id", "title", "allOf"},
    )
    expect_schema_fragment(
        index_props.get("$schema"),
        {"const": "../schemas/releases.schema.json"},
        "schemas/releases.schema.json $schema property",
    )
    expect_schema_fragment(
        index_props.get("schema"),
        {"const": "srwf-kor.public-release-index.v2"},
        "schemas/releases.schema.json schema property",
    )
    project = index_props.get("project")
    project_props = schema_object_properties(project, {"id", "status"}, "release-index project")
    expect_schema_fragment(project_props.get("id"), {"const": "srwf-kor-v5"}, "release-index project id")
    expect_schema_fragment(
        project_props.get("status"),
        {"enum": ["NO_ACCEPTED_RELEASE", "HAS_ACCEPTED_RELEASE"]},
        "release-index project status",
    )

    games = index_props.get("games")
    if not isinstance(games, dict):
        complain("release-index games: array schema is missing")
        game_schema: Any = None
    else:
        if set(games) != {"type", "minItems", "maxItems", "uniqueItems", "items"}:
            complain("release-index games: array schema keys are out of sync")
        expect_schema_fragment(games.get("type"), "array", "release-index games type")
        expect_schema_fragment(games.get("minItems"), 2, "release-index games minimum")
        expect_schema_fragment(games.get("maxItems"), 2, "release-index games maximum")
        expect_schema_fragment(games.get("uniqueItems"), True, "release-index games uniqueness")
        game_schema = games.get("items")
    game_props = schema_object_properties(
        game_schema,
        {"id", "label", "status", "defaultReleaseId"},
        "release-index game",
        allowed_metadata={"allOf"},
    )
    for key, expected in {
        "id": {"enum": list(GAME_DEFINITIONS)},
        "label": {"type": "string", "minLength": 1, "maxLength": 160, "pattern": r"\S"},
        "status": {"enum": ["NO_ACCEPTED_RELEASE", "HAS_ACCEPTED_RELEASE"]},
        "defaultReleaseId": {"type": ["string", "null"], "pattern": ID_PATTERN},
    }.items():
        expect_schema_fragment(game_props.get(key), expected, f"release-index game {key}")
    expected_game_status_rules = [
        {
            "if": {
                "properties": {"status": {"const": "NO_ACCEPTED_RELEASE"}},
                "required": ["status"],
            },
            "then": {"properties": {"defaultReleaseId": {"type": "null"}}},
        },
        {
            "if": {
                "properties": {"status": {"const": "HAS_ACCEPTED_RELEASE"}},
                "required": ["status"],
            },
            "then": {
                "properties": {
                    "defaultReleaseId": {"type": "string", "pattern": ID_PATTERN}
                }
            },
        },
    ]
    expect_schema_fragment(
        game_schema.get("allOf") if isinstance(game_schema, dict) else None,
        expected_game_status_rules,
        "release-index game status rules",
    )

    stock_profiles = index_props.get("stock_profiles")
    if not isinstance(stock_profiles, dict):
        complain("release-index stock_profiles: array schema is missing")
        profile_schema: Any = None
    else:
        if set(stock_profiles) != {"type", "minItems", "maxItems", "uniqueItems", "items"}:
            complain("release-index stock_profiles: array schema keys are out of sync")
        expect_schema_fragment(stock_profiles.get("type"), "array", "release-index stock_profiles type")
        expect_schema_fragment(stock_profiles.get("minItems"), 1, "release-index stock_profiles minimum")
        expect_schema_fragment(stock_profiles.get("maxItems"), 16, "release-index stock_profiles maximum")
        expect_schema_fragment(stock_profiles.get("uniqueItems"), True, "release-index stock_profiles uniqueness")
        profile_schema = stock_profiles.get("items")
    profile_keys = set(STOCK_PROFILE) | {"gameId", "label"}
    expected_profile_variants = [
        {
            "type": "object",
            "additionalProperties": False,
            "required": sorted(profile_keys),
            "properties": {
                "gameId": {"const": game_id},
                **{key: {"const": value} for key, value in profile.items()},
                "label": {
                    "type": "string",
                    "minLength": 1,
                    "maxLength": 160,
                    "pattern": r"\S",
                },
            },
        }
        for game_id, profile in STOCK_PROFILES_BY_GAME.items()
    ]
    expect_schema_fragment(
        profile_schema,
        {"oneOf": expected_profile_variants},
        "release-index stock profile variants",
    )

    releases_array = index_props.get("releases")
    if not isinstance(releases_array, dict):
        complain("release-index releases: array schema is missing")
        row_schema: Any = None
    else:
        if set(releases_array) != {"type", "uniqueItems", "items"}:
            complain("release-index releases: array schema keys are out of sync")
        expect_schema_fragment(releases_array.get("type"), "array", "release-index releases type")
        expect_schema_fragment(releases_array.get("uniqueItems"), True, "release-index releases uniqueness")
        row_schema = releases_array.get("items")
    row_keys = {"gameId", "id", "state", "label", "manifest", "manifestSha256"}
    row_props = schema_object_properties(row_schema, row_keys, "release-index row")
    for key, expected in {
        "gameId": {"enum": list(GAME_DEFINITIONS)},
        "id": {"type": "string", "pattern": ID_PATTERN},
        "state": {"const": "ACCEPTED"},
        "label": {"type": "string", "minLength": 1, "maxLength": 160, "pattern": r"\S"},
        "manifest": {"type": "string", "pattern": MANIFEST_REFERENCE_PATTERN},
        "manifestSha256": {"type": "string", "pattern": HEX64_PATTERN},
    }.items():
        expect_schema_fragment(row_props.get(key), expected, f"release-index row {key}")
    expected_status_rules = [
        {
            "if": {
                "properties": {
                    "project": {
                        "properties": {"status": {"const": "NO_ACCEPTED_RELEASE"}},
                        "required": ["status"],
                    }
                }
            },
            "then": {"properties": {"releases": {"maxItems": 0}}},
        },
        {
            "if": {
                "properties": {
                    "project": {
                        "properties": {"status": {"const": "HAS_ACCEPTED_RELEASE"}},
                        "required": ["status"],
                    }
                }
            },
            "then": {"properties": {"releases": {"minItems": 1}}},
        },
    ]
    expect_schema_fragment(index_schema.get("allOf"), expected_status_rules, "release-index status rules")

    release_schema = documents.get("release.schema.json", {})
    expect_schema_fragment(
        release_schema.get("$id"),
        "urn:srwf-kor:schema:public-release:v1",
        "schemas/release.schema.json $id",
    )
    release_keys = {
        "schema", "id", "state", "version", "title", "publishedAt",
        "source", "target", "patch", "provenance",
    }
    release_props = schema_object_properties(
        release_schema,
        release_keys,
        "schemas/release.schema.json root",
        allowed_metadata={"$schema", "$id", "title", "allOf"},
    )
    for key, expected in {
        "schema": {"const": "srwf-kor.public-release.v1"},
        "id": {"type": "string", "pattern": ID_PATTERN},
        "state": {"const": "ACCEPTED"},
        "version": {"type": "string", "pattern": VERSION_PATTERN},
        "title": {"type": "string", "minLength": 1, "maxLength": 160, "pattern": r"\S"},
        "publishedAt": {"type": "string", "format": "date-time"},
    }.items():
        expect_schema_fragment(release_props.get(key), expected, f"public release {key}")

    expected_source_variants = [
        {
            "type": "object",
            "additionalProperties": False,
            "required": ["profileId", "sha256", "size"],
            "properties": {
                "profileId": {"const": profile["id"]},
                "size": {"const": profile["size"]},
                "sha256": {"const": profile["sha256"]},
            },
        }
        for profile in STOCK_PROFILES_BY_GAME.values()
    ]
    expect_schema_fragment(
        release_props.get("source"),
        {"oneOf": expected_source_variants},
        "public release source variants",
    )

    target_props = schema_object_properties(
        release_props.get("target"), {"filename", "cueFilename", "size", "sha256"}, "public release target"
    )
    for key, expected in {
        "filename": {"type": "string", "pattern": r"^[A-Za-z0-9][A-Za-z0-9._-]*\.bin$"},
        "cueFilename": {"type": "string", "pattern": r"^[A-Za-z0-9][A-Za-z0-9._-]*\.cue$"},
        # 형식별 결과 크기 규칙은 아래 allOf에 있다(v1 = stock 크기, v2 = 증가 배치).
        "size": {"type": "integer", "minimum": 1, "maximum": V2_TARGET_SIZE_MAX},
        "sha256": {"type": "string", "pattern": HEX64_PATTERN},
    }.items():
        expect_schema_fragment(target_props.get(key), expected, f"public release target {key}")

    patch_props = schema_object_properties(
        release_props.get("patch"),
        {"format", "url", "size", "sha256", "recordCount", "bodyUncompressedSize"},
        "public release patch",
    )
    for key, expected in {
        "format": {"enum": [PATCH_FORMAT_V1, PATCH_FORMAT_V2]},
        "url": {"type": "string", "pattern": PATCH_REFERENCE_PATTERN},
        "size": {"type": "integer", "minimum": 101, "maximum": PATCH_MAX},
        "sha256": {"type": "string", "pattern": HEX64_PATTERN},
        "recordCount": {"type": "integer", "minimum": 1, "maximum": RECORD_MAX},
        "bodyUncompressedSize": {
            "type": "integer",
            "minimum": V2_MIN_RECORD_BYTES[V2_KIND_LITERAL],
            "maximum": BODY_MAX,
        },
    }.items():
        expect_schema_fragment(patch_props.get(key), expected, f"public release patch {key}")

    def format_condition(value: str) -> dict[str, Any]:
        return {
            "properties": {
                "patch": {
                    "properties": {"format": {"const": value}},
                    "required": ["format"],
                }
            },
            "required": ["patch"],
        }

    expected_format_rules = [
        {
            "if": format_condition(PATCH_FORMAT_V1),
            "then": {
                "properties": {
                    "target": {
                        "properties": {
                            "size": {
                                "enum": [
                                    profile["size"] for profile in STOCK_PROFILES_BY_GAME.values()
                                ]
                            }
                        }
                    },
                    "patch": {"properties": {"bodyUncompressedSize": {"minimum": 45}}},
                }
            },
        },
        {
            "if": format_condition(PATCH_FORMAT_V2),
            "then": {
                "properties": {
                    "target": {
                        "properties": {
                            "size": {
                                "type": "integer",
                                "multipleOf": CD_SECTOR_BYTES,
                                "maximum": V2_TARGET_SIZE_MAX,
                            }
                        }
                    },
                    "patch": {
                        "properties": {
                            "size": {"minimum": V2_PATCH_MIN},
                            "bodyUncompressedSize": {
                                "minimum": V2_MIN_RECORD_BYTES[V2_KIND_LITERAL]
                            },
                        }
                    },
                }
            },
        },
    ]
    expect_schema_fragment(
        release_schema.get("allOf"),
        expected_format_rules,
        "public release per-format target and patch rules",
    )

    provenance_props = schema_object_properties(
        release_props.get("provenance"),
        {"v5Commit", "buildReceiptSha256", "acceptanceReceiptSha256"},
        "public release provenance",
    )
    for key, expected in {
        "v5Commit": {"type": "string", "pattern": COMMIT_PATTERN},
        "buildReceiptSha256": {"type": "string", "pattern": HEX64_PATTERN},
        "acceptanceReceiptSha256": {"type": "string", "pattern": HEX64_PATTERN},
    }.items():
        expect_schema_fragment(provenance_props.get(key), expected, f"public release provenance {key}")

    descriptor_schema = documents.get("patch-descriptor.schema.json", {})
    expect_schema_fragment(
        descriptor_schema.get("$id"),
        "urn:srwf-kor:schema:patch-descriptor:v1",
        "schemas/patch-descriptor.schema.json $id",
    )
    descriptor_keys = {
        "patchSize", "patchSha256", "sourceSize", "sourceSha256", "targetSize",
        "targetSha256", "recordCount", "bodyUncompressedSize",
    }
    descriptor_props = schema_object_properties(
        descriptor_schema,
        descriptor_keys,
        "schemas/patch-descriptor.schema.json root",
        allowed_metadata={"$schema", "$id", "title"},
    )
    for key, expected in {
        "patchSize": {"type": "integer", "minimum": 101, "maximum": PATCH_MAX},
        "patchSha256": {"type": "string", "pattern": HEX64_PATTERN},
        "sourceSize": {"type": "integer", "minimum": 1, "maximum": JS_SAFE_INTEGER_MAX},
        "sourceSha256": {"type": "string", "pattern": HEX64_PATTERN},
        "targetSize": {"type": "integer", "minimum": 1, "maximum": JS_SAFE_INTEGER_MAX},
        "targetSha256": {"type": "string", "pattern": HEX64_PATTERN},
        "recordCount": {"type": "integer", "minimum": 0, "maximum": RECORD_MAX},
        "bodyUncompressedSize": {"type": "integer", "minimum": 0, "maximum": BODY_MAX},
    }.items():
        expect_schema_fragment(descriptor_props.get(key), expected, f"patch descriptor {key}")

    descriptor_v2_schema = documents.get("patch-descriptor-v2.schema.json", {})
    expect_schema_fragment(
        descriptor_v2_schema.get("$id"),
        "urn:srwf-kor:schema:patch-descriptor:v2",
        "schemas/patch-descriptor-v2.schema.json $id",
    )
    descriptor_v2_props = schema_object_properties(
        descriptor_v2_schema,
        descriptor_keys | {"format"},
        "schemas/patch-descriptor-v2.schema.json root",
        allowed_metadata={"$schema", "$id", "title"},
    )
    for key, expected in {
        "patchSize": {"type": "integer", "minimum": V2_PATCH_MIN, "maximum": PATCH_MAX},
        "patchSha256": {"type": "string", "pattern": HEX64_PATTERN},
        "sourceSize": {"type": "integer", "minimum": 1, "maximum": JS_SAFE_INTEGER_MAX},
        "sourceSha256": {"type": "string", "pattern": HEX64_PATTERN},
        "targetSize": {"type": "integer", "minimum": 2, "maximum": JS_SAFE_INTEGER_MAX},
        "targetSha256": {"type": "string", "pattern": HEX64_PATTERN},
        "recordCount": {"type": "integer", "minimum": 1, "maximum": RECORD_MAX},
        "bodyUncompressedSize": {
            "type": "integer",
            "minimum": V2_MIN_RECORD_BYTES[V2_KIND_LITERAL],
            "maximum": BODY_MAX,
        },
        "format": {"const": PATCH_FORMAT_V2},
    }.items():
        expect_schema_fragment(
            descriptor_v2_props.get(key), expected, f"patch descriptor v2 {key}"
        )

    receipt_schema = documents.get("acceptance-receipt.schema.json", {})
    expect_schema_fragment(
        receipt_schema.get("$id"),
        "urn:srwf-kor:schema:acceptance-receipt:v1",
        "schemas/acceptance-receipt.schema.json $id",
    )
    receipt_keys = {
        "schema", "releaseId", "state", "acceptedAt", "stockProfileId",
        "sourceSha256", "targetSha256", "patchSha256", "v5Commit", "gates",
        "decisionAuthority",
    }
    receipt_props = schema_object_properties(
        receipt_schema,
        receipt_keys,
        "schemas/acceptance-receipt.schema.json root",
        allowed_metadata={"$schema", "$id", "title"},
    )
    for key, expected in {
        "schema": {"const": "srwf-kor.acceptance-receipt.v1"},
        "releaseId": {"type": "string", "pattern": ID_PATTERN},
        "state": {"const": "ACCEPTED"},
        "acceptedAt": {"type": "string", "format": "date-time"},
        "stockProfileId": {
            "enum": [profile["id"] for profile in STOCK_PROFILES_BY_GAME.values()]
        },
        "sourceSha256": {
            "enum": [profile["sha256"] for profile in STOCK_PROFILES_BY_GAME.values()]
        },
        "targetSha256": {"type": "string", "pattern": HEX64_PATTERN},
        "patchSha256": {"type": "string", "pattern": HEX64_PATTERN},
        "v5Commit": {"type": "string", "pattern": COMMIT_PATTERN},
        "decisionAuthority": {
            "type": "string", "minLength": 1, "maxLength": 160, "pattern": r"\S"
        },
    }.items():
        expect_schema_fragment(receipt_props.get(key), expected, f"acceptance receipt {key}")
    gate_keys = {"staticStructure", "runtimeConsumption", "visualLayout", "longPlayProgression"}
    gate_props = schema_object_properties(receipt_props.get("gates"), gate_keys, "acceptance receipt gates")
    for key in gate_keys - {"longPlayProgression"}:
        expect_schema_fragment(
            gate_props.get(key), {"const": "PASS"}, f"acceptance receipt gate {key}"
        )
    expect_schema_fragment(
        gate_props.get("longPlayProgression"),
        {"enum": ["PASS", "NOT_CLAIMED"]},
        "acceptance receipt gate longPlayProgression",
    )

    core_path = ROOT / "assets/patch-core.mjs"
    if core_path.is_file():
        core_text = core_path.read_text(encoding="utf-8")
        if re.search(r"maxRecordCount:\s*2_?000_?000\b", core_text) is None:
            complain("assets/patch-core.mjs: maxRecordCount must match the 2,000,000 public hard cap")
    core_v2_path = ROOT / "assets/patch-core-v2.mjs"
    if core_v2_path.is_file():
        core_v2_text = core_v2_path.read_text(encoding="utf-8")
        for pattern, label in (
            (r"maxCopyRecords:\s*65_?536\b", "maxCopyRecords must match the 65,536 COPY cap"),
            (r"minCopyLength:\s*64\b", "minCopyLength must match the 64-byte COPY minimum"),
            (
                r"maxGrowthBytes:\s*64 \* 1024 \* 1024\b",
                "maxGrowthBytes must match the 64 MiB growth cap",
            ),
            (
                r"minRecordBytes:\s*Object\.freeze\(\{ replace: 46, copy: 53, literal: 14 \}\)",
                "minRecordBytes must match the 46/53/14-byte record minimums",
            ),
        ):
            if re.search(pattern, core_v2_text) is None:
                complain(f"assets/patch-core-v2.mjs: {label}")


def validate_acceptance_receipt(
    receipt: Any,
    *,
    release_id: str,
    source: Any,
    target: Any,
    patch: Any,
    provenance: Any,
) -> None:
    context = f"release {release_id} acceptance receipt"
    required = {
        "schema", "releaseId", "state", "acceptedAt", "stockProfileId",
        "sourceSha256", "targetSha256", "patchSha256", "v5Commit", "gates",
        "decisionAuthority",
    }
    if not exact_keys(receipt, required, context):
        return
    assert isinstance(receipt, dict)
    if receipt.get("schema") != "srwf-kor.acceptance-receipt.v1":
        complain(f"{context}: schema id mismatch")
    if receipt.get("releaseId") != release_id or receipt.get("state") != "ACCEPTED":
        complain(f"{context}: release identity/state is not explicit ACCEPTED")
    if not is_rfc3339_datetime(receipt.get("acceptedAt")):
        complain(f"{context}: acceptedAt must be an RFC 3339 date-time")
    source_profile_id = source.get("profileId") if isinstance(source, dict) else None
    source_sha256 = source.get("sha256") if isinstance(source, dict) else None
    if receipt.get("stockProfileId") != source_profile_id:
        complain(f"{context}: stockProfileId does not match the release source")
    if receipt.get("sourceSha256") != source_sha256:
        complain(f"{context}: sourceSha256 does not match the release source")
    if not is_hex64(receipt.get("targetSha256")):
        complain(f"{context}: targetSha256 is invalid")
    if not is_hex64(receipt.get("patchSha256")):
        complain(f"{context}: patchSha256 is invalid")
    if not isinstance(receipt.get("v5Commit"), str) or COMMIT_RE.fullmatch(receipt["v5Commit"]) is None:
        complain(f"{context}: v5Commit is invalid")
    if not is_bounded_string(receipt.get("decisionAuthority"), maximum=160):
        complain(f"{context}: decisionAuthority must be 1-160 non-blank characters")

    gates = receipt.get("gates")
    expected_required_gates = {
        "staticStructure": "PASS",
        "runtimeConsumption": "PASS",
        "visualLayout": "PASS",
    }
    if (
        not isinstance(gates, dict)
        or set(gates) != {*expected_required_gates, "longPlayProgression"}
        or any(gates.get(key) != value for key, value in expected_required_gates.items())
        or gates.get("longPlayProgression") not in {"PASS", "NOT_CLAIMED"}
    ):
        complain(
            f"{context}: static/runtime/visual gates must PASS and "
            "longPlayProgression must be PASS or NOT_CLAIMED"
        )

    source_hash = source.get("sha256") if isinstance(source, dict) else None
    target_hash = target.get("sha256") if isinstance(target, dict) else None
    patch_hash = patch.get("sha256") if isinstance(patch, dict) else None
    v5_commit = provenance.get("v5Commit") if isinstance(provenance, dict) else None
    if receipt.get("sourceSha256") != source_hash:
        complain(f"{context}: source hash does not match release manifest")
    if receipt.get("targetSha256") != target_hash:
        complain(f"{context}: target hash does not match release manifest")
    if receipt.get("patchSha256") != patch_hash:
        complain(f"{context}: patch hash does not match release manifest")
    if receipt.get("v5Commit") != v5_commit:
        complain(f"{context}: V5 commit does not match release manifest")


def validate_release_manifest(
    row: dict[str, Any],
    stock_profiles_by_id: dict[str, dict[str, Any]] | None = None,
) -> tuple[str | None, str | None, str | None]:
    release_id = row.get("id")
    game_id = row.get("gameId")
    if stock_profiles_by_id is None:
        stock_profiles_by_id = {
            profile_id: {**profile, "label": "pinned stock"}
            for profile_id, profile in PINNED_STOCK_PROFILES.items()
        }
    manifest_ref = row.get("manifest")
    if not isinstance(release_id, str) or ID_RE.fullmatch(release_id) is None:
        complain("release index row: invalid id")
        return None, None, None
    if row.get("state") != "ACCEPTED":
        complain(f"release {release_id}: public index state must be ACCEPTED")
    expected_manifest = f"releases/{release_id}.json"
    if manifest_ref != expected_manifest or not is_safe_relative(manifest_ref, prefix="releases/", suffix=".json"):
        complain(f"release {release_id}: manifest must be {expected_manifest}")
        return None, None, None
    manifest_path = ROOT / manifest_ref
    if not manifest_path.is_file():
        complain(f"release {release_id}: manifest file is missing")
        return manifest_ref, None, None
    if not is_hex64(row.get("manifestSha256")) or sha256_file(manifest_path) != row.get("manifestSha256"):
        complain(f"release {release_id}: manifestSha256 does not match the file")
    manifest = load_json(manifest_path)
    required = {"schema", "id", "state", "version", "title", "publishedAt", "source", "target", "patch", "provenance"}
    if not exact_keys(manifest, required, f"release {release_id} manifest"):
        return manifest_ref, None, None
    assert isinstance(manifest, dict)
    if manifest.get("schema") != "srwf-kor.public-release.v1" or manifest.get("id") != release_id or manifest.get("state") != "ACCEPTED":
        complain(f"release {release_id}: schema/id/state is not an exact accepted release")
    if not isinstance(manifest.get("version"), str) or VERSION_RE.fullmatch(manifest["version"]) is None:
        complain(f"release {release_id}: version does not match the public schema")
    if not is_bounded_string(manifest.get("title"), maximum=160):
        complain(f"release {release_id}: title must be 1-160 non-blank characters")
    if not is_rfc3339_datetime(manifest.get("publishedAt")):
        complain(f"release {release_id}: publishedAt must be an RFC 3339 date-time")

    source = manifest.get("source")
    if exact_keys(source, {"profileId", "size", "sha256"}, f"release {release_id} source"):
        assert isinstance(source, dict)
        profile = stock_profiles_by_id.get(source.get("profileId"))
        if profile is None:
            complain(f"release {release_id}: source profile is not pinned in the public index")
        else:
            if profile.get("gameId") != game_id:
                complain(f"release {release_id}: source profile belongs to a different game")
            expected_source = {
                "profileId": profile.get("id"),
                "size": profile.get("size"),
                "sha256": profile.get("sha256"),
            }
            if source != expected_source:
                complain(f"release {release_id}: source is not the exact indexed stock profile")

    target = manifest.get("target")
    if exact_keys(target, {"filename", "cueFilename", "size", "sha256"}, f"release {release_id} target"):
        assert isinstance(target, dict)
        if not isinstance(target.get("filename"), str) or re.fullmatch(r"[A-Za-z0-9][A-Za-z0-9._-]*\.bin", target["filename"]) is None:
            complain(f"release {release_id}: target filename must be a safe .bin basename")
        if not isinstance(target.get("cueFilename"), str) or re.fullmatch(r"[A-Za-z0-9][A-Za-z0-9._-]*\.cue", target["cueFilename"]) is None:
            complain(f"release {release_id}: CUE filename must be a safe basename")
        source_profile = (
            stock_profiles_by_id.get(source.get("profileId"))
            if isinstance(source, dict)
            else None
        )
        declared_patch = manifest.get("patch")
        if isinstance(declared_patch, dict) and declared_patch.get("format") == PATCH_FORMAT_V2:
            # v2만 결과가 고정 원본보다 클 수 있다. v1 조건은 아래 분기 그대로다.
            if (
                not is_v2_growth_target_size(target.get("size"), source_profile)
                or not is_hex64(target.get("sha256"))
            ):
                complain(f"release {release_id}: v2 target size/hash is invalid")
        elif (
            source_profile is None
            or target.get("size") != source_profile.get("size")
            or not is_hex64(target.get("sha256"))
        ):
            complain(f"release {release_id}: target size/hash is invalid")

    patch = manifest.get("patch")
    patch_ref: str | None = None
    if exact_keys(patch, {"format", "url", "size", "sha256", "recordCount", "bodyUncompressedSize"}, f"release {release_id} patch"):
        assert isinstance(patch, dict)
        patch_ref = patch.get("url") if isinstance(patch.get("url"), str) else None
        growth_format = patch.get("format") == PATCH_FORMAT_V2
        if patch.get("format") != PATCH_FORMAT_V1 and not growth_format:
            complain(f"release {release_id}: unsupported patch format")
        expected_patch = f"patches/{release_id}.srwfp"
        if patch_ref != expected_patch or not is_safe_relative(patch_ref, prefix="patches/", suffix=".srwfp"):
            complain(f"release {release_id}: patch URL must be {expected_patch}")
        limits = (
            (
                ("size", V2_PATCH_MIN, PATCH_MAX),
                ("recordCount", 1, RECORD_MAX),
                ("bodyUncompressedSize", V2_MIN_RECORD_BYTES[V2_KIND_LITERAL], BODY_MAX),
            )
            if growth_format
            else (
                ("size", 101, PATCH_MAX),
                ("recordCount", 1, RECORD_MAX),
                ("bodyUncompressedSize", 45, BODY_MAX),
            )
        )
        for key, minimum, maximum in limits:
            value = patch.get(key)
            if isinstance(value, bool) or not isinstance(value, int) or not minimum <= value <= maximum:
                complain(f"release {release_id}: patch {key} is outside its hard limits")
        if growth_format:
            record_count = patch.get("recordCount")
            body_size = patch.get("bodyUncompressedSize")
            if (
                isinstance(record_count, int)
                and isinstance(body_size, int)
                and body_size < record_count * V2_MIN_RECORD_BYTES[V2_KIND_LITERAL]
            ):
                complain(f"release {release_id}: v2 patch body is too small for its records")
        if not is_hex64(patch.get("sha256")):
            complain(f"release {release_id}: patch SHA-256 is invalid")
        if patch_ref and is_safe_relative(patch_ref, prefix="patches/", suffix=".srwfp"):
            patch_path = ROOT / patch_ref
            if not patch_path.is_file():
                complain(f"release {release_id}: .srwfp payload is missing")
            elif isinstance(source, dict) and isinstance(target, dict):
                require_srwfp_descriptor(
                    patch_path,
                    source=source,
                    target=target,
                    patch=patch,
                    context=f"release {release_id}",
                )

    provenance = manifest.get("provenance")
    receipt_ref = f"receipts/{release_id}.acceptance.json"
    if exact_keys(provenance, {"v5Commit", "buildReceiptSha256", "acceptanceReceiptSha256"}, f"release {release_id} provenance"):
        assert isinstance(provenance, dict)
        if not isinstance(provenance.get("v5Commit"), str) or COMMIT_RE.fullmatch(provenance["v5Commit"]) is None:
            complain(f"release {release_id}: V5 commit is invalid")
        for key in ("buildReceiptSha256", "acceptanceReceiptSha256"):
            if not is_hex64(provenance.get(key)):
                complain(f"release {release_id}: {key} is invalid")
        receipt_path = ROOT / receipt_ref
        if not receipt_path.is_file():
            complain(f"release {release_id}: explicit ACCEPTED receipt is missing")
        elif sha256_file(receipt_path) != provenance.get("acceptanceReceiptSha256"):
            complain(f"release {release_id}: acceptance receipt hash mismatch")
        else:
            receipt = load_json(receipt_path)
            validate_acceptance_receipt(
                receipt,
                release_id=release_id,
                source=source,
                target=target,
                patch=patch,
                provenance=provenance,
            )
    return manifest_ref, patch_ref, receipt_ref


FONT_RELEASE_ID_PATTERN = re.compile(r"(srwf-(?:f|final)-\d{8}-v\d+(?:-\d+)+)-([abc])")


def font_release_identity(row: dict[str, Any]) -> tuple[str, str | None]:
    """Mirror assets/font-revisions.mjs: a -a/-b/-c suffix only counts for its own game."""
    release_id = row["id"]
    match = FONT_RELEASE_ID_PATTERN.fullmatch(release_id)
    if not match or not match.group(1).startswith(f"{row.get('gameId')}-"):
        return release_id, None
    return match.group(1), match.group(2)


def validate_font_release_groups(releases: list[Any]) -> None:
    """The browser blocks the whole patcher on an ambiguous font group; catch it before publishing."""
    groups: dict[tuple[Any, str], list[dict[str, Any]]] = {}
    for row in releases:
        if isinstance(row, dict) and isinstance(row.get("id"), str):
            group_id, _ = font_release_identity(row)
            groups.setdefault((row.get("gameId"), group_id), []).append(row)
    for (_, group_id), rows in groups.items():
        revisions = [font_release_identity(row)[1] for row in rows]
        if len(set(revisions)) != len(revisions) or (None in revisions and len(revisions) > 1):
            complain(f"manifest/releases.json: font release group {group_id} mixes a legacy id or repeats a font")
        if len({row.get("label") for row in rows}) > 1:
            complain(f"manifest/releases.json: font release group {group_id} must share one label")


def validate_retained_release_families(releases: list[Any], games: list[Any]) -> None:
    """Apply the reviewed single-family policy only to the archive-backed public catalog."""
    ids = [row.get("id") for row in releases if isinstance(row, dict)]
    if len(ids) != len(RETAINED_RELEASE_IDS) or any(not isinstance(value, str) for value in ids) or set(ids) != RETAINED_RELEASE_IDS:
        complain("manifest/releases.json: archive retention requires exactly the six retained release ids")
    for game_id in GAME_DEFINITIONS:
        groups: dict[str, list[str | None]] = {}
        for row in releases:
            if isinstance(row, dict) and row.get("gameId") == game_id and isinstance(row.get("id"), str):
                family, font = font_release_identity(row)
                groups.setdefault(family, []).append(font)
        if len(groups) != 1 or any(sorted(fonts, key=str) != ["a", "b", "c"] for fonts in groups.values()):
            complain(f"manifest/releases.json: {game_id} must retain one complete a/b/c version family")
        expected_latest = "srwf-f-20260928-v0-5" if game_id == "srwf-f" else "srwf-final-20261005-v0-3"
        game = next((row for row in games if isinstance(row, dict) and row.get("id") == game_id), {})
        default = game.get("defaultReleaseId")
        if default != f"{expected_latest}-{'a' if game_id == 'srwf-f' else 'c'}":
            complain(f"manifest/releases.json: {game_id} default must use its retained latest family")


def validate_index(files: list[Path]) -> None:
    index = load_json(INDEX_PATH)
    required = {"$schema", "schema", "project", "games", "stock_profiles", "releases"}
    if not exact_keys(index, required, "manifest/releases.json"):
        return
    assert isinstance(index, dict)
    if index.get("$schema") != "../schemas/releases.schema.json":
        complain("manifest/releases.json: $schema must reference the local releases schema")
    else:
        schema_path = (INDEX_PATH.parent / index["$schema"]).resolve()
        if schema_path != (ROOT / "schemas/releases.schema.json").resolve() or not schema_path.is_file():
            complain("manifest/releases.json: $schema path does not resolve to the checked-in schema")
    if index.get("schema") != "srwf-kor.public-release-index.v2":
        complain("manifest/releases.json: schema id mismatch")
    if index.get("project") not in (
        {"id": "srwf-kor-v5", "status": "NO_ACCEPTED_RELEASE"},
        {"id": "srwf-kor-v5", "status": "HAS_ACCEPTED_RELEASE"},
    ):
        complain("manifest/releases.json: project id/status is invalid")

    games = index.get("games")
    games_by_id: dict[str, dict[str, Any]] = {}
    if not isinstance(games, list) or len(games) != len(GAME_DEFINITIONS):
        complain("manifest/releases.json: exactly the two supported games are required")
    else:
        expected_game_order = list(GAME_DEFINITIONS)
        actual_game_order: list[Any] = []
        for position, game in enumerate(games):
            if not exact_keys(
                game,
                {"id", "label", "status", "defaultReleaseId"},
                f"game index row {position}",
            ):
                continue
            assert isinstance(game, dict)
            game_id = game.get("id")
            actual_game_order.append(game_id)
            if game_id not in GAME_DEFINITIONS:
                complain(f"game index row {position}: unsupported game id")
                continue
            if game_id in games_by_id:
                complain(f"game index row {position}: duplicate game id")
                continue
            games_by_id[game_id] = game
            if game.get("label") != GAME_DEFINITIONS[game_id]["label"]:
                complain(f"game index row {position}: label is not the pinned public label")
            status = game.get("status")
            default_release_id = game.get("defaultReleaseId")
            if status not in {"NO_ACCEPTED_RELEASE", "HAS_ACCEPTED_RELEASE"}:
                complain(f"game index row {position}: status is invalid")
            if status == "NO_ACCEPTED_RELEASE" and default_release_id is not None:
                complain(f"game index row {position}: unavailable game must have a null default")
            if (
                status == "HAS_ACCEPTED_RELEASE"
                and (
                    not isinstance(default_release_id, str)
                    or ID_RE.fullmatch(default_release_id) is None
                )
            ):
                complain(f"game index row {position}: available game requires a valid default release id")
        if actual_game_order != expected_game_order:
            complain("manifest/releases.json: game order must be srwf-f then srwf-final")

    profiles = index.get("stock_profiles")
    stock_profiles_by_id: dict[str, dict[str, Any]] = {}
    if not isinstance(profiles, list) or not 1 <= len(profiles) <= 16:
        complain("manifest/releases.json: stock_profiles must contain 1-16 pinned profiles")
    else:
        profile_keys = {
            "gameId", "id", "label", "size", "sha256", "sectorCount", "sectorSize",
            "userDataOffset", "userDataSize", "track",
        }
        for position, profile in enumerate(profiles):
            if not exact_keys(profile, profile_keys, f"stock profile row {position}"):
                continue
            assert isinstance(profile, dict)
            profile_id = profile.get("id")
            if profile_id in stock_profiles_by_id:
                complain(f"stock profile row {position}: duplicate profile id")
                continue
            pinned = PINNED_STOCK_PROFILES.get(profile_id)
            if pinned is None:
                complain(f"stock profile row {position}: profile is not explicitly pinned")
                continue
            stock_profiles_by_id[profile_id] = profile
            if profile.get("gameId") not in games_by_id:
                complain(f"stock profile row {position}: gameId is unknown")
            for key, expected in pinned.items():
                if profile.get(key) != expected:
                    complain(f"stock profile row {position}: {key} is not exact")
            if not is_bounded_string(profile.get("label"), maximum=160):
                complain(f"stock profile row {position}: label must be 1-160 non-blank characters")

    releases = index.get("releases")
    if not isinstance(releases, list):
        complain("manifest/releases.json: releases must be an array")
        return
    archive_enabled = any(relative(path) == RELEASE_ARCHIVE_PATH for path in files)
    if archive_enabled:
        validate_retained_release_families(releases, games if isinstance(games, list) else [])
    status = index.get("project", {}).get("status") if isinstance(index.get("project"), dict) else None
    if status == "NO_ACCEPTED_RELEASE" and releases:
        complain("NO_ACCEPTED_RELEASE requires an empty releases array")
    if status == "HAS_ACCEPTED_RELEASE" and not releases:
        complain("HAS_ACCEPTED_RELEASE requires at least one ACCEPTED release")
    expected_project_status = (
        "HAS_ACCEPTED_RELEASE"
        if any(game.get("status") == "HAS_ACCEPTED_RELEASE" for game in games_by_id.values())
        else "NO_ACCEPTED_RELEASE"
    )
    if status != expected_project_status:
        complain("manifest/releases.json: project status does not match per-game availability")

    referenced_manifests: set[str] = set()
    referenced_patches: set[str] = set()
    referenced_receipts: set[str] = set()
    ids: set[str] = set()
    release_ids_by_game: dict[str, set[str]] = {game_id: set() for game_id in games_by_id}
    for position, row in enumerate(releases):
        if not exact_keys(row, {"gameId", "id", "state", "label", "manifest", "manifestSha256"}, f"release index row {position}"):
            continue
        assert isinstance(row, dict)
        game_id = row.get("gameId")
        if game_id not in games_by_id:
            complain(f"release index row {position}: gameId is unknown")
        elif games_by_id[game_id].get("status") != "HAS_ACCEPTED_RELEASE":
            complain(f"release index row {position}: unavailable game cannot publish a release")
        if row.get("state") != "ACCEPTED":
            complain(f"release index row {position}: state must be ACCEPTED")
        if not is_bounded_string(row.get("label"), maximum=160):
            complain(f"release index row {position}: label must be 1-160 non-blank characters")
        if row.get("id") in ids:
            complain(f"release index row {position}: duplicate id")
        if isinstance(row.get("id"), str):
            ids.add(row["id"])
            if game_id in release_ids_by_game:
                release_ids_by_game[game_id].add(row["id"])
        if archive_enabled and row.get("id") in (ARCHIVED_RELEASE_IDS | RETIRED_RELEASE_IDS):
            complain(f"archived release must not be indexed: {row['id']}")
            continue
        manifest_ref, patch_ref, receipt_ref = validate_release_manifest(row, stock_profiles_by_id)
        if manifest_ref:
            referenced_manifests.add(manifest_ref)
        if patch_ref:
            referenced_patches.add(patch_ref)
        if receipt_ref:
            referenced_receipts.add(receipt_ref)

    validate_font_release_groups(releases)

    for game_id, game in games_by_id.items():
        game_release_ids = release_ids_by_game.get(game_id, set())
        if game.get("status") == "NO_ACCEPTED_RELEASE":
            if game_release_ids:
                complain(f"game {game_id}: NO_ACCEPTED_RELEASE requires no release rows")
            if game.get("defaultReleaseId") is not None:
                complain(f"game {game_id}: NO_ACCEPTED_RELEASE requires a null default")
        else:
            if not game_release_ids:
                complain(f"game {game_id}: HAS_ACCEPTED_RELEASE requires at least one release row")
            if game.get("defaultReleaseId") not in game_release_ids:
                complain(f"game {game_id}: defaultReleaseId must reference its own accepted release")

    present = {relative(path) for path in files}
    actual_manifests = {
        name
        for name in present
        if len(PurePosixPath(name).parts) > 1
        and PurePosixPath(name).parts[0].lower() == "releases"
        and PurePosixPath(name).suffix.lower() == ".json"
    }
    actual_patches = {
        name for name in present if PurePosixPath(name).suffix.lower() == ".srwfp"
    }
    # Nothing but payloads belongs in patches/, whatever its suffix says.
    actual_patches |= {name for name in present if PurePosixPath(name).parts[0].lower() == "patches"}
    actual_receipts = {
        name
        for name in present
        if len(PurePosixPath(name).parts) > 1
        and PurePosixPath(name).parts[0].lower() == "receipts"
        and PurePosixPath(name).suffix.lower() == ".json"
    }
    withdrawn_manifests = {
        name
        for name in WITHDRAWN_RELEASE_ARTIFACT_ALLOWLIST
        if name.startswith("releases/")
    }
    withdrawn_patches = {
        name
        for name in WITHDRAWN_RELEASE_ARTIFACT_ALLOWLIST
        if name.startswith("patches/")
    }
    withdrawn_receipts = {
        name
        for name in WITHDRAWN_RELEASE_ARTIFACT_ALLOWLIST
        if name.startswith("receipts/")
    }
    for name in sorted(referenced_manifests & withdrawn_manifests):
        complain(f"withdrawn release manifest must not be indexed: {name}")
    for name in sorted(referenced_patches & withdrawn_patches):
        complain(f"withdrawn .srwfp payload must not be indexed: {name}")
    for name in sorted(referenced_receipts & withdrawn_receipts):
        complain(f"withdrawn acceptance receipt must not be indexed: {name}")
    for name in sorted(actual_manifests - referenced_manifests - withdrawn_manifests):
        complain(f"unindexed candidate release manifest is forbidden: {name}")
    separate_nightly = set()
    if "assets/nightly-build.mjs" in present:
        try:
            night = nightly_artifact(ROOT)
            if night in referenced_patches or night in withdrawn_patches:
                complain("Nightly must not be in the accepted release index or reuse a withdrawn asset")
            elif night:
                separate_nightly.add(night)
        except (ValueError, KeyError, OSError, TypeError, struct.error) as exc:
            complain(f"invalid Nightly asset: {exc}")
    if "assets/nightly-solo-build.mjs" in present:
        try:
            solo = standalone_nightly_artifact(ROOT)
            if solo in referenced_patches or solo in withdrawn_patches or solo in separate_nightly:
                complain("Standalone Nightly must not reuse an existing or withdrawn release")
            elif solo:
                separate_nightly.add(solo)
        except (ValueError, KeyError, OSError, TypeError, struct.error) as exc:
            complain(f"invalid standalone Nightly asset: {exc}")
    nightly_receipts = set()
    if "assets/nightly-upgrades.mjs" in present:
        try:
            upgrades = nightly_upgrade_artifacts(ROOT) or {}
            for name, descriptor in upgrades.items():
                require_srwfp_descriptor(
                    ROOT / name,
                    source={"size": descriptor["sourceSize"], "sha256": descriptor["sourceSha256"]},
                    target={"size": descriptor["targetSize"], "sha256": descriptor["targetSha256"]},
                    patch={
                        "format": UPGRADE_FMT,
                        "size": descriptor["patchSize"],
                        "sha256": descriptor["patchSha256"],
                        "recordCount": descriptor["recordCount"],
                        "bodyUncompressedSize": descriptor["bodyUncompressedSize"],
                    },
                    context=f"Nightly update {name}",
                )
            if upgrades:
                separate_nightly.update(upgrades)
                nightly_receipts.add(UPGRADE_ACCEPTANCE)
        except (ValueError, KeyError, OSError, TypeError, IndexError, struct.error) as exc:
            complain(f"invalid Nightly update patches: {exc}")
    for name in sorted(actual_patches - referenced_patches - withdrawn_patches - separate_nightly):
        complain(f"unaccepted or unindexed patch payload is forbidden: {name}")
    for name in sorted(actual_receipts - referenced_receipts - withdrawn_receipts - nightly_receipts):
        complain(f"unindexed acceptance receipt is forbidden: {name}")


def validate_withdrawn_release_artifacts(files: list[Path]) -> None:
    present = {relative(path): path for path in files}
    if RELEASE_ARCHIVE_PATH in present or RELEASE_ARCHIVE_SHA256 is not None:
        validate_release_archive(files)
        validate_retirement_archive(files)
        return
    for name, expected_sha256 in WITHDRAWN_RELEASE_ARTIFACT_ALLOWLIST.items():
        path = present.get(name)
        if path is None:
            complain(f"withdrawn historical artifact is missing: {name}")
        elif path.is_symlink() or not path.is_file():
            complain(f"withdrawn historical artifact is not a regular file: {name}")
        elif sha256_file(path) != expected_sha256:
            complain(f"withdrawn historical artifact hash mismatch: {name}")


def validate_retirement_archive(files: list[Path]) -> None:
    """The November archive is separate; never change the original October ledger."""
    present = {relative(path): path for path in files}
    path = present.get(RETIREMENT_ARCHIVE_PATH)
    if path is None or path.is_symlink() or not path.is_file():
        complain("retirement archive: verified metadata is missing or not a regular file")
        return
    if sha256_file(path) != RETIREMENT_ARCHIVE_SHA256:
        complain("retirement archive: verified metadata SHA-256 changed")
        return
    archive = load_json(path)
    if not exact_keys(archive, {"schema", "sourceCommit", "retainedReleaseIds", "archivedReleases", "backup"}, "retirement archive"):
        return
    if archive["schema"] != "srwf-kor.release-retirement.v1" or archive["sourceCommit"] != RETIREMENT_ARCHIVE_SOURCE_COMMIT:
        complain("retirement archive: schema or source commit changed")
    if archive["retainedReleaseIds"] != sorted(RETAINED_RELEASE_IDS):
        complain("retirement archive: retained release set changed")
    backup = archive["backup"]
    if not exact_keys(backup, {"storage", "fileName", "bytes", "sha256", "md5", "readbackVerified", "entries"}, "retirement archive backup"):
        return
    if (backup["storage"] != "private-google-drive"
        or not isinstance(backup["fileName"], str) or not re.fullmatch(r"[A-Za-z0-9._-]+\.zip", backup["fileName"])
        or type(backup["bytes"]) is not int or not 1 <= backup["bytes"] <= JS_SAFE_INTEGER_MAX
        or not isinstance(backup["sha256"], str) or not HEX64.fullmatch(backup["sha256"])
        or not isinstance(backup["md5"], str) or not re.fullmatch(r"[a-f0-9]{32}", backup["md5"])
        or backup["readbackVerified"] is not True):
        complain("retirement archive: backup must be verified from a complete Drive readback")
    metadata_paths = {"manifest/releases.json", "scripts/site-policy.json", "docs/RELEASE_POLICY.md",
                      RELEASE_ARCHIVE_PATH, "AGENTS.md"}
    artifact_paths = {path for rid in RETIRED_RELEASE_IDS for path in archived_artifact_paths(rid)}

    def read_entries(items, paths, label):
        found = {}
        if not isinstance(items, list):
            complain(f"{label}: entries are missing")
            return found
        for item in items:
            if not exact_keys(item, {"path", "bytes", "sha256"}, label):
                continue
            name, size, digest = item["path"], item["bytes"], item["sha256"]
            if (not isinstance(name, str) or name not in paths or name in found
                or type(size) is not int or not 1 <= size <= PATCH_MAX
                or not isinstance(digest, str) or not HEX64.fullmatch(digest)):
                complain(f"{label}: unexpected or invalid entry")
                continue
            found[name] = (size, digest)
        if found.keys() != paths:
            complain(f"{label}: exact entries are required")
        return found

    entries = read_entries(backup["entries"], metadata_paths | artifact_paths, "retirement archive backup entries")
    records = archive["archivedReleases"]
    if not isinstance(records, list):
        complain("retirement archive: release records are missing")
        return
    seen = set()
    for row in records:
        if not exact_keys(row, {"id", "gameId", "previousState", "artifacts"}, "retirement archive release"):
            continue
        rid = row["id"]
        if not isinstance(rid, str) or rid not in RETIRED_RELEASE_IDS or rid in seen:
            complain("retirement archive: unexpected or duplicate retired release")
            continue
        seen.add(rid)
        game_id = "srwf-final" if rid.startswith("srwf-final-") else "srwf-f"
        if row["gameId"] != game_id or row["previousState"] != "INDEXED_ACCEPTED":
            complain("retirement archive: historical game or release status changed")
        for name, value in read_entries(row["artifacts"], archived_artifact_paths(rid), "retirement archive release").items():
            if entries.get(name) != value:
                complain(f"retirement archive: backup entry differs from release artifact: {name}")
    if seen != RETIRED_RELEASE_IDS:
        complain("retirement archive: missing retired releases")
    for name in sorted(artifact_paths & present.keys()):
        complain(f"archived release artifact must not be reintroduced: {name}")


def validate_release_archive(files: list[Path]) -> None:
    """Prove local archive metadata covers every removed artifact without network I/O."""
    present = {relative(path): path for path in files}
    path = present.get(RELEASE_ARCHIVE_PATH)
    if path is None or path.is_symlink() or not path.is_file():
        complain("release archive: verified archive metadata is missing or not a regular file")
        return
    if not isinstance(RELEASE_ARCHIVE_SHA256, str) or sha256_file(path) != RELEASE_ARCHIVE_SHA256:
        complain("release archive: metadata SHA-256 is not the verified pinned receipt")
    archive = load_json(path)
    if not exact_keys(archive, {"schema", "sourceCommit", "retainedReleaseIds", "archivedReleases", "backup"}, "release archive"):
        return
    assert isinstance(archive, dict)
    if archive.get("schema") != "srwf-kor.release-archive.v1" or archive.get("sourceCommit") != RELEASE_ARCHIVE_SOURCE_COMMIT:
        complain("release archive: schema or source commit is not pinned")
    retained = archive.get("retainedReleaseIds")
    if not isinstance(retained, list) or len(retained) != 12 or any(not isinstance(value, str) for value in retained) or set(retained) != ARCHIVE_20261011_RETAINED_RELEASE_IDS:
        complain("release archive: retained release ids are not the reviewed 12 releases")
    records = archive.get("archivedReleases")
    if not isinstance(records, list) or len(records) != 9:
        complain("release archive: exactly the nine archived release records are required")
        records = []
    artifact_keys: set[tuple[str, int, str]] = set()
    release_ids: list[str] = []
    for number, record in enumerate(records):
        label = f"release archive record {number}"
        if not exact_keys(record, {"id", "gameId", "previousState", "artifacts"}, label):
            continue
        assert isinstance(record, dict)
        release_id = record.get("id")
        if not isinstance(release_id, str) or release_id not in ARCHIVED_RELEASE_IDS:
            complain(f"{label}: release id is not an archived release")
            continue
        release_ids.append(release_id)
        game_id = "srwf-final" if release_id.startswith("srwf-final-") else "srwf-f"
        expected_state = "WITHDRAWN" if release_id in ARCHIVED_WITHDRAWN_IDS else "INDEXED_ACCEPTED"
        if record.get("gameId") != game_id or record.get("previousState") != expected_state:
            complain(f"{label}: game or previous state does not match the historical decision")
        artifacts = record.get("artifacts")
        if not isinstance(artifacts, list) or len(artifacts) != 3:
            complain(f"{label}: the original artifact triplet is required")
            continue
        names: list[str] = []
        for artifact in artifacts:
            if not exact_keys(artifact, {"path", "bytes", "sha256"}, f"{label} artifact"):
                continue
            assert isinstance(artifact, dict)
            name, size, digest = artifact.get("path"), artifact.get("bytes"), artifact.get("sha256")
            if not isinstance(name, str) or name not in archived_artifact_paths(release_id):
                complain(f"{label}: artifact path does not match its release")
                continue
            names.append(name)
            if type(size) is not int or not 1 <= size <= PATCH_MAX or not isinstance(digest, str) or not HEX64.fullmatch(digest):
                complain(f"{label}: artifact length or SHA-256 is invalid")
                continue
            original = WITHDRAWN_RELEASE_ARTIFACT_ALLOWLIST.get(name)
            if original is not None and digest != original:
                complain(f"{label}: original withdrawn artifact SHA-256 changed")
            artifact_keys.add((name, size, digest))
        if len(names) != 3 or set(names) != archived_artifact_paths(release_id):
            complain(f"{label}: artifact paths must be the exact triplet without duplicates")
    if len(release_ids) != 9 or set(release_ids) != ARCHIVED_RELEASE_IDS:
        complain("release archive: archived ids are missing, duplicated, or unreviewed")

    backup = archive.get("backup")
    verified_entries: set[tuple[str, int, str]] = set()
    if exact_keys(backup, {"folderUrl", "archiveFiles"}, "release archive backup"):
        assert isinstance(backup, dict)
        folder = backup.get("folderUrl")
        if not isinstance(folder, str) or not re.fullmatch(r"https://drive\.google\.com/drive/folders/[A-Za-z0-9_-]+(?:\?usp=[A-Za-z0-9_-]+)?", folder):
            complain("release archive backup: folder URL is not a Drive folder")
        containers = backup.get("archiveFiles")
        if not isinstance(containers, list) or not 1 <= len(containers) <= 16:
            complain("release archive backup: 1-16 verified archive files are required")
            containers = []
        file_ids: set[str] = set()
        for number, container in enumerate(containers):
            label = f"release archive backup file {number}"
            if not exact_keys(container, {"fileId", "fileName", "bytes", "sha256", "md5", "url", "readbackVerified", "entries"}, label):
                continue
            assert isinstance(container, dict)
            file_id = container.get("fileId")
            url = container.get("url")
            if not isinstance(file_id, str) or not re.fullmatch(r"[A-Za-z0-9_-]{8,200}", file_id) or file_id in file_ids:
                complain(f"{label}: file id is invalid or duplicated")
            else:
                file_ids.add(file_id)
            if not isinstance(url, str) or not re.fullmatch(r"https://drive\.google\.com/file/d/" + re.escape(str(file_id)) + r"/view(?:\?usp=[A-Za-z0-9_-]+)?", url):
                complain(f"{label}: URL does not identify the archived Drive file")
            filename = container.get("fileName")
            if not isinstance(filename, str) or not re.fullmatch(r"[A-Za-z0-9][A-Za-z0-9._-]{0,199}\.zip", filename):
                complain(f"{label}: file name must be a plain ZIP name")
            if type(container.get("bytes")) is not int or not 1 <= container["bytes"] <= JS_SAFE_INTEGER_MAX:
                complain(f"{label}: archive length is invalid")
            if not isinstance(container.get("sha256"), str) or not HEX64.fullmatch(container["sha256"]):
                complain(f"{label}: archive SHA-256 is invalid")
            if not isinstance(container.get("md5"), str) or not re.fullmatch(r"[a-f0-9]{32}", container["md5"]):
                complain(f"{label}: archive MD5 is invalid")
            if container.get("readbackVerified") is not True:
                complain(f"{label}: Drive readback verification must be true")
            entries = container.get("entries")
            if not isinstance(entries, list) or not 1 <= len(entries) <= 4096:
                complain(f"{label}: verified archive entries are missing")
                continue
            names = set()
            for entry in entries:
                if not exact_keys(entry, {"path", "bytes", "sha256"}, f"{label} entry"):
                    continue
                assert isinstance(entry, dict)
                name, size, digest = entry.get("path"), entry.get("bytes"), entry.get("sha256")
                if not isinstance(name, str) or not re.fullmatch(r"[A-Za-z0-9._-]+(?:/[A-Za-z0-9._-]+)*", name) or any(part in {".", ".."} for part in name.split("/")) or name in names or PurePosixPath(name).suffix not in {".srwfp", ".json", ".md"}:
                    complain(f"{label}: entry path is unsafe, duplicated, or not bounded release metadata")
                    continue
                names.add(name)
                if type(size) is not int or not 1 <= size <= PATCH_MAX or not isinstance(digest, str) or not HEX64.fullmatch(digest):
                    complain(f"{label}: entry length or SHA-256 is invalid")
                    continue
                if container.get("readbackVerified") is True:
                    verified_entries.add((name, size, digest))
    for name, _, _ in sorted(artifact_keys - verified_entries):
        complain(f"release archive: removed artifact lacks exact verified backup entry: {name}")
    for name in sorted(ARCHIVED_ARTIFACT_PATHS & present.keys()):
        complain(f"archived release artifact must not be reintroduced: {name}")


class ActiveMarkupInspector(HTMLParser):
    """Collect effective CSP metadata and browser-loadable local references."""

    REFERENCE_ATTRIBUTES = {
        "action", "archive", "background", "cite", "data", "formaction",
        "href", "manifest", "poster", "src", "xlink:href",
    }

    def __init__(self) -> None:
        super().__init__(convert_charrefs=True)
        self.in_head = False
        self.head_count = 0
        self.seen_body = False
        self.inert_depth = 0
        self.style_depth = 0
        self.csp_metas: list[tuple[bool, str]] = []
        self.invalid_csp_meta = False
        self.references: list[str] = []
        self.css_fragments: list[str] = []

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        tag = tag.lower()
        if tag == "head":
            self.in_head = self.head_count == 0 and not self.seen_body
            self.head_count += 1
        elif tag == "body":
            self.seen_body = True
            self.in_head = False
        if tag in {"template", "noscript"}:
            self.inert_depth += 1
        if tag == "style":
            self.style_depth += 1

        lowered = [(name.lower(), value) for name, value in attrs]
        if tag == "meta":
            equiv_values = [value for name, value in lowered if name == "http-equiv"]
            content_values = [value for name, value in lowered if name == "content"]
            identifies_csp = any(
                isinstance(value, str)
                and value.strip().lower() == "content-security-policy"
                for value in equiv_values
            )
            if identifies_csp:
                if (
                    len(equiv_values) != 1
                    or len(content_values) != 1
                    or not isinstance(content_values[0], str)
                    or self.inert_depth != 0
                ):
                    self.invalid_csp_meta = True
                else:
                    self.csp_metas.append((self.in_head, content_values[0]))

            identifies_refresh = any(
                isinstance(value, str) and value.strip().lower() == "refresh"
                for value in equiv_values
            )
            if identifies_refresh:
                for content in content_values:
                    if not isinstance(content, str):
                        continue
                    match = re.search(r"(?is)(?:^|;)\s*url\s*=\s*([^;]+)", content)
                    if match:
                        self.references.append(match.group(1).strip(" \t\r\n'\""))

        for name, value in lowered:
            if not isinstance(value, str):
                continue
            if name in self.REFERENCE_ATTRIBUTES:
                self.references.append(value)
            elif name == "srcset":
                self.references.extend(
                    candidate.strip().split()[0]
                    for candidate in value.split(",")
                    if candidate.strip()
                )
            elif name == "ping":
                self.references.extend(value.split())
            elif name == "style":
                self.css_fragments.append(value)

    def handle_endtag(self, tag: str) -> None:
        tag = tag.lower()
        if tag == "style" and self.style_depth:
            self.style_depth -= 1
        if tag in {"template", "noscript"} and self.inert_depth:
            self.inert_depth -= 1
        if tag == "head":
            self.in_head = False

    def handle_data(self, data: str) -> None:
        if self.style_depth:
            self.css_fragments.append(data)


CSS_URL_REFERENCE_RE = re.compile(
    r"(?is)\burl\(\s*(?:\"([^\"]*)\"|'([^']*)'|([^\s\)]+))\s*\)"
)
CSS_IMPORT_REFERENCE_RE = re.compile(
    r"(?is)@import\s+(?:\"([^\"]*)\"|'([^']*)')"
)
CSS_ESCAPE_RE = re.compile(
    r"(?is)\\(?:([0-9a-f]{1,6})(?:\r\n|[\x20\t\r\n\f])?|"
    r"(\r\n|[\r\n\f])|(.))"
)


def decode_css_escapes(value: str) -> str:
    def replace(match: re.Match[str]) -> str:
        if match.group(1) is not None:
            codepoint = int(match.group(1), 16)
            if codepoint == 0 or codepoint > 0x10FFFF or 0xD800 <= codepoint <= 0xDFFF:
                return "\N{REPLACEMENT CHARACTER}"
            return chr(codepoint)
        if match.group(2) is not None:
            return ""
        return match.group(3) or ""

    return CSS_ESCAPE_RE.sub(replace, value)


def css_references(text: str) -> list[str]:
    without_comments = re.sub(r"(?s)/\*.*?\*/", "", text)
    references: list[str] = []
    for pattern in (CSS_URL_REFERENCE_RE, CSS_IMPORT_REFERENCE_RE):
        for match in pattern.finditer(without_comments):
            reference = next((group for group in match.groups() if group is not None), "")
            if reference:
                references.append(decode_css_escapes(reference))
    return references


def resolve_site_reference(path: Path, reference: str) -> tuple[str, PurePosixPath | None]:
    value = reference.strip()
    if not value or value.startswith("#"):
        return "ignored", None
    parsed = urlsplit(value)
    if parsed.scheme or parsed.netloc:
        return "non-local", None
    decoded_path = unquote(parsed.path).replace("\\", "/")
    if not decoded_path:
        return "ignored", None

    source_parent = PurePosixPath(relative(path)).parent
    parts = [] if decoded_path.startswith("/") else list(source_parent.parts)
    escaped = False
    for part in decoded_path.split("/"):
        if part in {"", "."}:
            continue
        if part == "..":
            if parts:
                parts.pop()
            else:
                escaped = True
            continue
        parts.append(part)
    if escaped:
        return "escape", None
    return "local", PurePosixPath(*parts)


def validate_active_reference(path: Path, reference: str, context: str) -> None:
    status, target = resolve_site_reference(path, reference)
    if status == "non-local":
        complain(f"{relative(path)}: non-local {context} is forbidden: {reference}")
    elif status == "escape":
        complain(f"{relative(path)}: {context} escapes the repository: {reference}")
    elif target is not None and target.parts and target.parts[0] == "tests":
        complain(
            f"{relative(path)}: deployable source cannot reference excluded test source: {reference}"
        )


def parse_csp_directives(content: str) -> dict[str, tuple[str, ...]] | None:
    directives: dict[str, tuple[str, ...]] = {}
    for raw_directive in content.split(";"):
        tokens = raw_directive.split()
        if not tokens:
            continue
        name = tokens[0].lower()
        if name in directives:
            return None
        directives[name] = tuple(tokens[1:])
    return directives


def validate_index_csp(index_text: str) -> None:
    inspector = ActiveMarkupInspector()
    try:
        inspector.feed(index_text)
        inspector.close()
    except Exception as exc:  # HTMLParser can surface malformed character references.
        complain(f"index.html: cannot structurally parse Content-Security-Policy metadata: {exc}")
        return
    if (
        inspector.invalid_csp_meta
        or len(inspector.csp_metas) != 1
        or not inspector.csp_metas[0][0]
        or parse_csp_directives(inspector.csp_metas[0][1]) != REQUIRED_CSP_DIRECTIVES
    ):
        complain("index.html: exact restrictive Content-Security-Policy meta is missing or invalid")


def validate_static_site(files: list[Path]) -> None:
    try:
        index_text = (ROOT / "index.html").read_text(encoding="utf-8")
    except (OSError, UnicodeError) as exc:
        complain(f"index.html: cannot read UTF-8 document for CSP validation: {exc}")
    else:
        validate_index_csp(index_text)

    site_files = []
    for path in files:
        name = relative(path)
        parts = PurePosixPath(name).parts
        suffix = path.suffix.lower()
        excluded_test_fixture = (
            bool(parts)
            and parts[0] == "tests"
            and suffix in TEST_FIXTURE_SOURCE_SUFFIXES
        )
        if suffix in ACTIVE_WEB_SUFFIXES and not path.is_symlink() and not excluded_test_fixture:
            site_files.append(path)
    external_url = re.compile(r"(?i)(?:https?:|wss?:)?//[^\s'\"`<>()]+")
    # An SVG root element cannot be standards-conformant without its namespace
    # declaration. These two URIs are XML namespace *identifiers*: a browser
    # never dereferences them, so they are not a network fetch or a CDN. The
    # exception covers exactly the `xmlns`/`xmlns:xlink` attribute form with
    # exactly these URIs, in exactly .svg files. Any other http(s)/ws(s) URL —
    # including the same URI used in `href`, `xlink:href`, or a stylesheet
    # reference — still fails, and the network-write scan still reads the
    # untouched file text.
    svg_namespace_declaration = re.compile(
        r'xmlns(?::xlink)?="http://www\.w3\.org/(?:2000/svg|1999/xlink)"'
    )
    network_write = re.compile(
        r"(?i)\b(?:method\s*:\s*['\"`](?:POST|PUT|PATCH|DELETE)|"
        r"sendBeacon\s*\(|XMLHttpRequest\s*\(|WebSocket\s*\(|EventSource\s*\()"
    )
    import_specifier = re.compile(
        r"(?:\bfrom\s*|\bimport\s*(?:\(\s*)?)['\"]([^'\"]+)['\"]"
    )
    for path in site_files:
        try:
            text = path.read_text(encoding="utf-8")
        except (OSError, UnicodeError) as exc:
            complain(f"{relative(path)}: deployable site file is not UTF-8: {exc}")
            continue
        suffix = path.suffix.lower()
        scanned = (
            svg_namespace_declaration.sub("", text) if suffix == ".svg" else text
        )
        if external_url.search(scanned):
            complain(f"{relative(path)}: external/CDN URL is forbidden")
        if network_write.search(text):
            complain(f"{relative(path)}: upload or network-write API is forbidden")

        if suffix in MARKUP_WEB_SUFFIXES:
            inspector = ActiveMarkupInspector()
            try:
                inspector.feed(text)
                inspector.close()
            except Exception as exc:
                complain(f"{relative(path)}: active markup cannot be parsed: {exc}")
            else:
                for reference in inspector.references:
                    validate_active_reference(path, reference, "markup reference")
                for fragment in inspector.css_fragments:
                    for reference in css_references(fragment):
                        validate_active_reference(path, reference, "CSS reference")
        elif suffix == ".css":
            for reference in css_references(text):
                validate_active_reference(path, reference, "CSS reference")
        elif suffix in {".js", ".mjs"}:
            for specifier in import_specifier.findall(text):
                if not specifier.startswith(("./", "../")):
                    complain(f"{relative(path)}: non-local module import is forbidden: {specifier}")
                    continue
                validate_active_reference(path, specifier, "module import")

    package = load_json(ROOT / "package.json")
    if isinstance(package, dict):
        if package.get("private") is not True:
            complain("package.json: package must remain private")
        for key in ("dependencies", "devDependencies", "peerDependencies", "optionalDependencies"):
            if package.get(key):
                complain(f"package.json: {key} would break the dependency-free static site")
        if package.get("scripts") != EXPECTED_PACKAGE_SCRIPTS:
            complain("package.json: scripts must be the exact dependency-free, network-free local commands")


def validate_pre_commit_hook() -> None:
    hook_path = ROOT / ".githooks/pre-commit"
    if not hook_path.is_file() or hook_path.is_symlink():
        return
    try:
        lines = hook_path.read_text(encoding="utf-8").splitlines()
    except (OSError, UnicodeError) as exc:
        complain(f".githooks/pre-commit: cannot read network-free hook contract: {exc}")
        return
    if lines != EXPECTED_PRE_COMMIT_LINES:
        complain(".githooks/pre-commit: must run only the complete local npm test suite")
    try:
        if hook_path.stat().st_mode & 0o111 == 0:
            complain(".githooks/pre-commit: hook must remain executable")
    except OSError as exc:
        complain(f".githooks/pre-commit: cannot inspect executable mode: {exc}")


def main() -> int:
    errors.clear()
    files = repository_files()
    inspect_large_payloads_in_parallel(files)
    validate_required_files(files)
    validate_forbidden_artifacts(files)
    validate_srw4_auxiliary_source(files)
    validate_public_binary_assets(files)
    validate_schema_documents()
    validate_withdrawn_release_artifacts(files)
    validate_index(files)
    validate_static_site(files)
    validate_pre_commit_hook()

    if errors:
        print(f"repository verification failed ({len(errors)} error(s)):", file=sys.stderr)
        for message in errors:
            print(f"  - {message}", file=sys.stderr)
        return 1
    print(f"repository verification passed: {len(files)} files; release policy is fail-closed")
    return 0


if __name__ == "__main__":
    if sys.argv[1:] == ["--test"]:
        import unittest
        # Tests import this same module, so their validated patch descriptors
        # remain available to main(). Nothing is kept from an earlier run.
        sys.modules["scripts.verify_repo"] = sys.modules[__name__]
        # They read the real payloads as well, so the large ones are inspected first.
        inspect_large_payloads_in_parallel(repository_files())
        suite = unittest.defaultTestLoader.loadTestsFromName("tests.test_verify_repo")
        result = unittest.TextTestRunner(verbosity=1).run(suite)
        if not result.wasSuccessful():
            raise SystemExit(1)
    elif sys.argv[1:]:
        raise SystemExit("usage: verify_repo.py [--test]")
    raise SystemExit(main())
