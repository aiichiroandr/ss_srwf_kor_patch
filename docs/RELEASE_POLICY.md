# 공개 릴리스 정책

## 현재 상태

이 저장소는 현재 `HAS_ACCEPTED_RELEASE`이며,
[`manifest/releases.json`](../manifest/releases.json)에
게임별 최신 승인 버전의 a/b/c 글꼴 변형을 등록합니다.
현재 F는 **v0.5**, F 완결편은 **v0.3**이며 총 6개 릴리스입니다.
기본 선택은 각각 `srwf-f-20260928-v0-5-a`와
`srwf-final-20261005-v0-3-c`입니다. 각 payload는 독립된 영수증·릴리스 명세와
해시가 일치하는 희소 `.srwfp`입니다. 보관 범위 정리는 새 릴리스 승인이 아닙니다.

게임 카탈로그의 `srwf-f`와 `srwf-final`은 모두 `HAS_ACCEPTED_RELEASE`입니다.
F v0.5와 완결편 v0.2의 검증 범위는
[`F_V05_FIN_V02_VALIDATION.md`](F_V05_FIN_V02_VALIDATION.md)에 고정합니다.
F v0.4는 [`F_V04_VALIDATION.md`](F_V04_VALIDATION.md), 완결편 v0.3은
[`FIN-v0.3-patch-notes.md`](FIN-v0.3-patch-notes.md)의 실제 검수 범위를 유지합니다.
보관하거나 목록을 정리했다는 이유로 장시간 실플레이·전체 경로·CD-R 검증을
완료했다고 해석하지 않습니다.

후속 `latest`, 새 빌드, 실행 가능 후보, 정적 검증 통과, identity rebuild 또는
일부 화면의 runtime 확인만으로 새 항목을 추가할 수 없습니다.

## 최신 안정판과 구버전 백업

2026-11-28 사용자 요청으로 F v0.4와 완결편 v0.2의 a/b/c 글꼴 6종을 공개 선택 목록에서
내렸습니다. 원본 패치·릴리스 명세·승인 영수증 18개와 기존 정책/인덱스의 사본을
기존 비공개 Google Drive 폴더에 보관했습니다. 업로드한 아카이브 전체를 다시 읽어
크기·SHA-256·MD5가 로컬 검증본과 일치하는 것을 확인했습니다.
[백업 원장](RELEASE_ARCHIVE_20261128.json)은 새 릴리스 승인이나 공개 다운로드 주소가
아닙니다. 이 변경으로 현재 웹 공개 산출물은 약 194 MiB 줄지만, 과거 Git 커밋·태그 및
GitHub 서버 저장 공간 자체는 변경하지 않습니다.

2026-10-11 사용자의 요청에 따라 F v0.1~v0.3과 완결편 v0.1의 payload,
manifest, acceptance receipt 27개를 저장소와 공개 인덱스에서 제거했습니다.
철회된 비공개 이력도 함께 아카이브했습니다. 패치노트와 검증 문서는 역사
기록으로 남으며, 사이트의 버전 선택은 현재 인덱스만 사용합니다.

삭제 전 정확한 원문을 기존 비공개 Google Drive 백업 폴더 안의
[2026-10-11 아카이브](https://drive.google.com/drive/folders/1OY8lwHidpAt_vT_MTLh-5Y-nXQ_WASzx)에
저장했습니다. ZIP 전체를 다시 내려받아 크기·SHA-256·MD5와 각 내부 파일의
크기·SHA-256을 확인했습니다. 당시 인덱스와 정책 사본, Git 과거 이력에만 있던
추가 패치 바이트도 백업했습니다. 원본 디스크나 완성 BIN/CUE는 포함하지 않습니다.
정확한 목록과 백업 증거는
[`RELEASE_ARCHIVE_20261011.json`](RELEASE_ARCHIVE_20261011.json)에 고정합니다.
백업 링크는 운영자의 복구 자료이며 웹 패처의 외부 다운로드 소스로 사용하지 않습니다.

`scripts/register_g103_r116.py`는 2026.09.28의 일회 등록 절차를 기록한 역사 도구입니다.
당시 완결편 v0.1 명세를 참조하며 현재 목록의 재등록·복구 명령으로 실행하지 않습니다.
기존 빌드 기록과 패치노트는 당시 검증 근거로 유지합니다.

철회된 F v0.1·v0.2와 완결편 2026.08.14 시험판의 기존 SHA-256 고정값과
비공개 상태는 유지합니다. 검증기는 백업 원장 변조, 누락된 백업 증거, 아카이브
파일 재도입·재등록, 현재 버전 범위나 a/b/c 구성의 불일치를 거부합니다.
다음 승인판을 등록할 때도 이전 보관 범위를 줄이기 전에 원문 백업과 재다운로드
검증을 끝내고 원장·검증기·테스트를 함께 갱신합니다.

2026-10-11의 보관 조치는 당시 배포 파일을 약 51.1 MiB 줄였습니다. 과거 Git 커밋·다른
브랜치·닫힌 PR·fork에 남은 바이트는 별개입니다. 이력 재작성이나 GitHub 서버
저장 공간 회수가 완료됐다는 의미는 아닙니다.

## 공개 가능한 상태

공개 인덱스가 허용하는 release row 상태는 오직 `ACCEPTED`입니다. 다음과
같은 내부 상태는 이름과 관계없이 공개 인덱스에 들어갈 수 없습니다.

- candidate, test, ready, frontier, draft, RC
- runtime gate가 일부만 끝난 build
- 실패하거나 철회된 build
- 정품 원본이 아닌 이전 작업 이미지나 집계 sector diff를 binary base로 쓴 build

승인 릴리스가 하나 이상 생길 때만 project status를
`HAS_ACCEPTED_RELEASE`로 바꿉니다. `NO_ACCEPTED_RELEASE` 상태에서는 schema와
검증기가 빈 배열을 강제합니다.

## Nightly 운용

완결편 v0.4 Nightly는 승인판 인덱스에 등록하지 않는다. 기존 안정판, 글꼴,
기본 선택은 바뀌지 않는다. 사용자가 Nightly를 직접 선택할 때만 별도 SRWFP v3
경로를 사용한다. 시안 구현과 로컬 통과는 배포를 의미하지 않는다.
[형식·검증 범위](PATCH_FORMAT_V3_DRAFT.md)를 참고한다.

Nightly는 ‘수시 갱신 · 안정판 아님’으로 표시한다. 전체 원본 또는 F 영상은
배포하지 않는다. 브라우저에서 사용자 제공 원본과 이미 연동된 개인 BIN의
인증된 영상만 참조한다. 4차 승계 사본은 사용자가 선택한 폴더의 적합한
원본 F 저장과 양쪽 연동 BIN을 검증한 경우에만 새 파일로 생성한다.
기존 원본·세이브나 일반 승계 경로는 변경하지 않는다.

새 빌드의 해시를 `nightly-build.mjs`·`nightly-solo-cue.mjs`·`nightly-linked-trust.mjs`·
`nightly-srw4-profile.mjs`에 넣은 뒤에는 에디터용 생성 파일도 그 디스크로 다시 만든다.
빠뜨리면 새 빌드의 편집본이 다시 열리지 않는다.

1. `node --no-maglev scripts/build-nightly-build-digests.cjs <미편집 BIN 폴더>`
2. `node --no-maglev scripts/build-nightly-name-pins.cjs <solo.bin>`
3. `node --no-maglev scripts/build-nightly-editor-profiles.cjs <solo·linked·linked4.bin 폴더>`
   (`nightly-editor-profiles.mjs`, F 장에서 다른 수치를 담은 `nightly-stat-base.mjs`, 두 판에서 쓰임이 다른 지형 번호 `nightly-terrain-rows.mjs`를 함께 만든다)
4. `node --no-maglev scripts/build-nightly-upgrades.cjs --new <새 BIN 네 개> --old <직전 BIN 네 개>`
   (아래 업데이트 패치 항목)
5. `node scripts/module-revisions.cjs --write`를 stale 0이 될 때까지 실행한다.
   `assets/nightly-upgrades.mjs`는 이 단계에서 바뀌지 않는다.
6. 네 생성기를 `--check`로 다시 실행하고, 디스크 시험은
   `SRWF_GOLDEN_NIGHTLY_DIR`를 지정해 돌린다.
   `tests/nightly-room.test.mjs`가 실패하면 새 디스크에 들어가는 양이 달라진 것이다.
   `assets/nightly-limits.mjs`의 `NIGHTLY_ROOM`과 README의 표를 잰 값으로 함께 고친다.

### Nightly 업데이트 패치

이전 v0.4 BIN 하나만으로 같은 종류의 최신 빌드를 만드는 작은 v1 패치다. 종류마다
하나씩, 정확히 네 개만 둔다. 편집기가 나오기 전의 첫 F 연동 빌드 세 개(SHA-256이
`d410df9b`, `4df9ab12`, `77b1ca26`으로 시작)는 대상이 아니다. 이 세 빌드는 정품
원본으로 새 빌드를 만들어 옮긴다.

- `patches/srwf-final-v0-4-nightly-up-solo.srwfp` — 완결편 단독
- `patches/srwf-final-v0-4-nightly-up-solo4.srwfp` — 단독 + 제4차 기체
- `patches/srwf-final-v0-4-nightly-up-linked.srwfp` — F 연동
- `patches/srwf-final-v0-4-nightly-up-linked4.srwfp` — F 연동 + 제4차 기체

저장소 소유자가 2026-12-23에 이 네 파일의 공개를 승인했다. 단독판 두 파일은 2026-12-24 수리 지시에 따라, 네 파일 모두 2026-12-28 배포 요청에 따라 START 스킵과 엔딩 목록, 카오루 한글 자막을 포함한 검수판에 맞춰 다시 만들었다. 기존 연동판만으로 갱신하면 F 제작진 영상은 제외된다. 새로 F 원본을 연동하면 브라우저에서 이 영상을 덧붙인다.
다시 만든 파일의 해시는 그 뒤에 기록했다. 안정판 승인이 아니며
실기 검증과 장시간 진행 검증은 주장하지 않는다. 승인 기록은
`receipts/srwf-final-v0-4-nightly-up.acceptance.json`이며 상태는
`ACCEPTED_NIGHTLY_UPDATE`다. 승인판 인덱스에는 넣지 않는다.

`scripts/nightly_gate.py`는 파일마다 크기, SHA-256, 형식, 원본·결과 해시를
`assets/nightly-upgrades.mjs`와 승인 기록에 대조하고, 결과 빌드가 다른 곳에 고정된
종류별 최신 빌드와 같은지 확인한다. 승인 기록에는 적용 방법을 담은
`assets/nightly-upgrades.mjs`의 크기와 SHA-256도 있으며 함께 대조한다. 하나라도
다르거나 `patches/`에 다른 파일이 있으면 종류와 관계없이 거부한다. 사이트를 묶을 때는
패치 네 개, 승인 기록, `assets/nightly-upgrades.mjs`를 모두 목록에 넣고 고정해야 한다.
새 빌드를 낼 때는 직전 빌드와 새 빌드의 BIN으로 `scripts/build-nightly-upgrades.cjs`를
다시 실행한다. 직전 빌드의 BIN이 빠지면 아무 파일도 쓰지 않는다. 새 파일을 승인받은
뒤에 승인 기록을 고친다. 형식은 [PATCH_FORMAT.md](PATCH_FORMAT.md)에 있다.

## source authority

공개 patch는 게임별로 아래 stock profile 하나에만 적용됩니다.

| field | exact value |
|---|---|
| profile id | `saturn-jp-stock-track01-mode1-2352-c198a930` |
| size | `578512032` bytes |
| SHA-256 | `c198a93007d46161abe769b6f579f01cae89e23737c0a2ff38ec314d43b3adf8` |
| track | `TRACK 01 MODE1/2352` |
| geometry | `245966 × 2352`, user data `16 + 2048` |

| field | F 완결편 exact value |
|---|---|
| profile id | `saturn-jp-stock-track01-mode1-2352-ff7192ab` |
| size | `520408224` bytes |
| SHA-256 | `ff7192abc112d5c969a0e236f5061fc6853234eedc350525c46c0548c57dfbdb` |
| track | `TRACK 01 MODE1/2352` |
| geometry | `221262 × 2352`, user data `16 + 2048` |

Rev. A `10M` CUE+BIN 세트는 별도의 stock profile이나 release가 아니라 위 F 완결편
canonical source의 고정 입력 표현입니다. 정규화 전 합본 SHA-256은
`b94fec3e4ddcbac5849a94b3bae17c4d38efe74c583714417deefffa7b57c976`,
Track 3 SHA-256은
`66f03f518c58106976cab1f83c19190103f10f66ccc40ce049c7e08cce58691b`입니다.
Track 1·2는 동일하고 Track 3은
`20 × 00 + 10M Track3[0:-20]`으로 길이 보존 정규화합니다. normalizer는 잘려 나가는
마지막 20바이트가 모두 `00`인지 확인하고, patch worker가 정규화된 전체 이미지의
SHA-256이 `ff7192…`와 같은지 다시 검증합니다. 어느 조건이든 맞지 않으면 fail closed
하며, 이 입력 표현은 새 ACCEPTED 릴리스나 별도 target을 만들지 않습니다.

이전 작업 자료는 의미·번역 이관 근거일 수 있지만 binary donor나 암묵적인 build
base가 될 수 없습니다. 공개 artifact는 별도 빌드 저장소에서 stock-derived build와
각 owner의 검증을 마친 뒤에만 이 저장소로 옮깁니다.

## ACCEPTED 영수증 gate

v0.4의 실제 검수 범위와 대표 레인 실행 근거 재사용 판단은
[`F_V04_VALIDATION.md`](F_V04_VALIDATION.md)에 기록한다. a의 직접 콜드부트
확인을 b/c 개별 디스크 콜드부트나 저장·로드·장기진행 PASS로 확대하지 않는다.

승격에는 `receipts/<release-id>.acceptance.json` 형식의 명시적 영수증이
필요합니다. 영수증의 `state`는 정확히 `ACCEPTED`여야 합니다. 다음 세 gate는
반드시 `PASS`여야 합니다.

- static structure
- runtime consumption
- visual layout

`longPlayProgression`은 장시간 진행 검증을 실제 완료했을 때만 `PASS`입니다.
공개 시험판이 제한된 런타임 범위와 미검증 범위를 사용자에게 명시하고, 소유자가 그
경계로 공개를 승인한 경우에는 `NOT_CLAIMED`를 기록할 수 있습니다. 이를 장시간 검증
통과나 정식 검수 완료로 해석하면 안 됩니다.

영수증은 release id, stock profile/source hash, target hash, patch hash, 빌드
provenance identity, 결정 시각과 decision authority를 고정합니다. build receipt hash만
있는 경우에는 승격할 수 없습니다. 구조는
[`schemas/acceptance-receipt.schema.json`](../schemas/acceptance-receipt.schema.json)에
정의되어 있습니다.

`v5Commit`은 provenance object format에 맞는 완전한 lowercase identity만
허용합니다. Git 기반 빌드는 40자리 또는 64자리 commit id를 쓰고, 비-Git 기반
F 완결편 빌드는 hash-pinned 원장 파일의 64자리 SHA-256을 씁니다. 공개 문서에서
후자를 Git commit이라고 부르면 안 됩니다. 축약·가공 값은 허용하지 않습니다.

## 원자적 승격 순서

모든 입력이 준비된 뒤 하나의 검토 가능한 변경으로 다음을 추가합니다.

1. `receipts/<id>.acceptance.json` — explicit `ACCEPTED` receipt
2. `patches/<id>.srwfp` — 80 MiB 이하의 정규형 sparse patch. 결과 크기가 고정
   원본과 같으면 v1, 고정 원본보다 클 때만 v2입니다. v2에서 위치만 옮기는 원본
   바이트(밀려난 오디오 트랙 등)는 COPY로 참조하며 LITERAL로 싣지 않습니다.
3. `releases/<id>.json` — source, target, patch, provenance 명세
4. `manifest/releases.json`의 `ACCEPTED` index row
5. `assets/app.mjs`의 `PATCHED_IMAGE_CUE_TRACKS` — target SHA-256에 결과 이미지에서
   확인한 트랙 구성(모드와 INDEX)을 등록. 이전 릴리스의 구성을 빌려 쓰지 않습니다.
   크기 증가(v2) 배치는 밀려난 트랙의 INDEX를 결과 이미지에서 다시 확인하고, 그
   트랙을 옮기는 COPY 레코드의 target offset이 해당 트랙 INDEX 00 × 2352와 같은지
   확인한 뒤 등록합니다.
6. 최초 릴리스라면 project status를 `HAS_ACCEPTED_RELEASE`로 변경

index의 `manifestSha256`은 release manifest 파일 bytes의 SHA-256입니다.
release manifest의 `patch.size`/`patch.sha256`은 payload와 같아야 하며
`provenance.acceptanceReceiptSha256`은 receipt 파일 bytes와 같아야 합니다.
release manifest와 receipt가 가리키는 source, target, patch, build commit도
서로 같아야 합니다.

완성 disc image와 CUE는 이 단계에서 추가하지 않습니다. CUE는 승인된
명세의 안전한 파일명과 5번에 등록한 트랙 구성으로 브라우저가 로컬 생성하며, target
image는 사용자의 원본에서 로컬 생성됩니다. CUE는 에뮬레이터용과 CD-R 굽기용을 나누지
않고 결과 이미지의 실제 트랙 구성 한 가지만 만듭니다. 트랙 구성이 등록되지 않은
target은 CUE를 만들지 않으며, 계약 테스트가 index의 모든 target 등록을 확인합니다.

## 공개 index row 계약

```json
{
  "gameId": "srwf-f",
  "id": "srwf-f-YYYYMMDD-version",
  "state": "ACCEPTED",
  "label": "표시 이름",
  "manifest": "releases/srwf-f-YYYYMMDD-version.json",
  "manifestSha256": "64 lowercase hex characters"
}
```

`manifest`는 same-origin 상대 경로여야 합니다. URL scheme, host, 절대 경로,
query, fragment, percent encoding, 빈 path segment와 `..` traversal은 허용하지
않습니다. 공개 manifest·patch·receipt 경로와 확장자는 문서에 적힌 lowercase
정규형만 허용하며, 대소문자 변형 artifact와 symbolic link도 차단합니다.

## release manifest 계약

아래는 key 모양만 보여 주는 비공개 schematic입니다. placeholder를 실제
값처럼 게시하면 안 됩니다.

```jsonc
{
  "schema": "srwf-kor.public-release.v1",
  "id": "srwf-f-YYYYMMDD-version",
  "state": "ACCEPTED",
  "version": "v0.1",
  "title": "표시 이름",
  "publishedAt": "YYYY-MM-DDTHH:MM:SSZ",
  "source": {
    "profileId": "saturn-jp-stock-track01-mode1-2352-c198a930",
    "size": 578512032,
    "sha256": "c198a93007d46161abe769b6f579f01cae89e23737c0a2ff38ec314d43b3adf8"
  },
  "target": {
    "filename": "SRWF-KOR-YYYYMMDD-version.bin",
    "cueFilename": "SRWF-KOR-YYYYMMDD-version.cue",
    "size": 578512032,
    "sha256": "<accepted target SHA-256>"
  },
  "patch": {
    "format": "srwf.sparse-byte-delta.v1",
    "url": "patches/srwf-f-YYYYMMDD-version.srwfp",
    "size": 0,
    "sha256": "<accepted patch SHA-256>",
    "recordCount": 0,
    "bodyUncompressedSize": 0
  },
  "provenance": {
    "v5Commit": "<full build commit id or pinned non-Git ledger SHA-256>",
    "buildReceiptSha256": "<build receipt SHA-256>",
    "acceptanceReceiptSha256": "<ACCEPTED receipt SHA-256>"
  }
}
```

실제 공개 값에서는 patch `size >= 101`, `recordCount >= 1`,
`bodyUncompressedSize >= 45`여야 합니다. `format`이 `srwf.sparse-byte-delta.v2`인
명세만 예외적으로 `target.size`가 고정 원본보다 크고 2352의 배수이며 증가량 64 MiB,
333,000 섹터 이하여야 하고, `size >= 129`, `bodyUncompressedSize >= 14 ×
recordCount`입니다([PATCH_FORMAT_V2.md](PATCH_FORMAT_V2.md)). 상세 schema는
[`schemas/release.schema.json`](../schemas/release.schema.json)입니다.

## 정적·개인정보 경계

사이트와 모든 release URL은 same-origin 정적 파일만 사용합니다. CDN,
remote font, analytics, telemetry, tracker, account, upload API 또는 network
write를 추가하지 않습니다. 사용자가 고른 원본과 생성 결과는 브라우저
session 밖으로 전송하지 않습니다.

공개 binary UI asset은 기본적으로 하나도 허용하지 않습니다. 추가하려면 검토한
정규 repository path와 파일 bytes의 lowercase SHA-256을 검증기의 명시적
allowlist에 함께 고정해야 합니다. allowlist에 들어간 PNG, WebP, ICO, WOFF2도 각
파일 8 MiB, 전체 24 MiB 상한과 기존 container 구조 검사를 모두 통과해야 합니다.
단순히 확장자를 바꾸거나 유효한 container 안에 다른 payload를 넣는 것만으로는
승인되지 않습니다. `.srwfp`는 이 UI asset 절차에 포함하지 않고 기존의 ACCEPTED
index와 전용 parser gate를 그대로 거칩니다. 현재 allowlist에는 패치노트의
저해상도 AS-IS/TO-BE PNG만 들어 있으며, 실제 공개 빌드 반영 자료와 동일 기능의
선행 검증 화면을 화면에서 명확히 구분합니다. 전체 디스크 이미지, 세이브·상태 파일과
에뮬레이터 캐시는 이 절차로도 승인할 수 없습니다.

외부 URL·network write 검사는 `.html`, `.htm`, `.shtml`, `.xhtml`, SVG/XML/XSL, CSS,
JavaScript와 MJS 등 저장소의 active web source에 적용합니다. `tests/` 아래
JavaScript/MJS 회귀 fixture의 문면 검사는 제외할 수 있지만, 배포 HTML·CSS·SVG나
모듈이 그 fixture를 참조하는 것은 금지합니다. `index.html`의 CSP는 주석 속
문자열이 아니라 `<head>` 안의 실제 `Content-Security-Policy` meta와 정확한
directive 집합으로 검사합니다.

## 승격 전 검증

```bash
python3 scripts/verify_repo.py
npm test
```

검증기는 index/schema 관계, exact stock profile, receipt/manifest/payload hash,
`.srwfp` 구조와 상한, 금지 artifact 및 정적 사이트의 외부 network dependency를
검사합니다. 하나라도 실패하면 공개 변경을 만들지 않습니다.
구조 검사는 실제 indexed payload의 header, 단일 zlib stream, record 정렬·범위·
정규형과 manifest descriptor까지 포함합니다. v2 payload는 COPY·LITERAL의 원본 끝
뒤 덮기 규칙과 COPY 상한까지 같은 방식으로 검사하고, COPY가 가리키는 원본 구간의
SHA-256은 브라우저 적용기가 확인합니다. 원본 byte가 필요한 record
preimage 및 모든 target byte의 실제 변경 여부는 브라우저 적용기가 exact stock
원본을 읽은 뒤 별도로 fail-closed 검증합니다.

설치된 pre-commit hook은 dependency 설치, `curl`, `wget`, `npx` 같은 네트워크
동작 없이 저장소의 고정된 `npm test` 명령 전체를 실행합니다.

원격 push와 Pages 배포는 저장소 소유자의 명시적 요청이 있을 때만 수행합니다.
