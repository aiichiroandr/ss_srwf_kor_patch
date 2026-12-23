# `.srwfp` 희소 패치 형식 v1

`srwf.sparse-byte-delta.v1`은 정확히 식별된 원본과 같은 길이의 결과물
사이에서 **달라지는 연속 바이트 구간만** 운반하는 이 프로젝트의 공개
패치 형식입니다. 파일 확장자는 `.srwfp`입니다.

이 형식 자체는 릴리스 승인 증거가 아닙니다. 공개 파일은 별도의
`ACCEPTED` 영수증, 릴리스 명세, 공개 인덱스가 모두 같은 해시를 가리킬
때만 유효합니다.

## 상한과 바이트 순서

- 패치 파일 전체: 최대 `83,886,080` bytes (80 MiB)
- 압축 해제한 body: 최대 `134,217,728` bytes (128 MiB)
- 모든 정수: unsigned, big-endian
- 모든 SHA-256 필드: 32-byte raw digest
- v1 source와 target: 같은 크기
- 압축: zlib stream (RFC 1950). raw DEFLATE나 gzip이 아닙니다.
- zlib `CINFO`가 선언한 window보다 먼 DEFLATE back-reference는 금지합니다.

크기 상한은 압축 해제 전에 검사합니다. 선언값, 실제값, 명세값 중 하나라도
다르면 즉시 중단합니다.

## 100-byte header

| offset | size | field | meaning |
|---:|---:|---|---|
| `0` | 8 | `magic` | ASCII `SRWFKP1` 뒤 NUL 1 byte (`53 52 57 46 4b 50 31 00`) |
| `8` | 4 | `recordCount` | body record 수 (`u32`) |
| `12` | 8 | `sourceSize` | 요구 원본 크기 (`u64`) |
| `20` | 8 | `targetSize` | 결과 크기 (`u64`) |
| `28` | 8 | `bodyUncompressedSize` | 압축 해제한 body의 정확한 크기 (`u64`) |
| `36` | 32 | `sourceSha256` | 원본 전체 SHA-256 |
| `68` | 32 | `targetSha256` | 결과 전체 SHA-256 |

byte `100`부터 파일 끝까지 정확히 하나의 zlib stream이 옵니다. stream 뒤
추가 데이터, 미완료 stream, 선언 크기를 넘는 출력은 허용하지 않습니다.

## 압축 해제 body와 record

body는 다음 record를 `recordCount`번 이어 붙인 것입니다.

| relative offset | size | field | meaning |
|---:|---:|---|---|
| `0` | 8 | `offset` | 원본/결과에서 교체를 시작할 byte offset (`u64`) |
| `8` | 4 | `length` | 교체 길이 (`u32`, 0 금지) |
| `12` | 32 | `preimageSha256` | `source[offset:offset+length]` SHA-256 |
| `44` | `length` | `targetBytes` | 같은 위치에 놓을 결과 bytes |

가장 작은 record도 45 bytes이므로 body 상한에서 가능한 `recordCount`의
이론상 절대 상한은 `2,982,616`입니다. 적용기는 그보다 낮은 hard cap
`2,000,000` records를 강제합니다.

### 정규형

공개 v1 patch의 record는 다음 정규형을 반드시 지킵니다.

- `length > 0`입니다.
- offset 오름차순이며 서로 겹치지 않습니다.
- 각 span은 source와 target 양쪽 범위 안에 완전히 들어갑니다.
- 모든 `targetBytes[i]`는 대응하는 `source[offset+i]`와 달라야 합니다.
- 생성기는 서로 바로 이어진 변경 bytes를 하나의 maximal consecutive run으로
  묶고, 동일 byte가 나타나는 지점에서 record를 나눕니다.
- 마지막 record 뒤에는 body 잔여 byte가 없습니다.

따라서 원본 전체나 긴 미변경 구간을 record 안에 숨기는 것은 포맷 오류입니다.
정규형은 원본을 읽은 적용 단계에서 record preimage와 함께 검증합니다.

## 검증·적용 순서

적용기는 다음 순서를 바꾸지 않습니다.

1. 공개 인덱스에서 `state: "ACCEPTED"`인 행만 선택합니다.
2. same-origin 상대 경로의 릴리스 명세와 `.srwfp`만 읽습니다.
3. patch 파일 크기와 전체 SHA-256을 릴리스 명세와 비교합니다.
4. header/body를 상한 안에서 해석하고 모든 구조 규칙을 검사합니다.
5. 사용자가 선택한 로컬 원본을 한 번 스트리밍하면서 전체 SHA-256, 각
   record의 preimage SHA-256, 모든 byte가 실제 변경이라는 조건을 검사하고
   offset 순서대로 별도 임시 출력에 기록합니다.
6. 같은 스트리밍 단계에서 완성 결과의 크기와 전체 SHA-256을 계산합니다.
7. 사용자가 확인한 원본의 상위 폴더에 기존 파일과 겹치지 않는 새 출력 이름을
   만들고, 원본과 결과의 모든 검사가 끝난 경우에만 저장을 확정합니다. 어느
   하나라도 다르면 임시 출력을 중단합니다.

어느 단계든 실패하면 부분 결과를 다운로드하지 않습니다. 파일 선택은 로컬
브라우저 API만 사용하며 원본이나 결과를 네트워크로 전송하지 않습니다.

## JavaScript descriptor 계약

patch parser가 외부로 돌려주는 descriptor는 다음 camelCase key를 정확히
사용합니다.

```json
{
  "patchSize": 0,
  "patchSha256": "64 lowercase hex characters",
  "sourceSize": 0,
  "sourceSha256": "64 lowercase hex characters",
  "targetSize": 0,
  "targetSha256": "64 lowercase hex characters",
  "recordCount": 0,
  "bodyUncompressedSize": 0
}
```

위 숫자 `0`은 key 모양만 보여 주는 문서용 placeholder이며 유효한 공개
patch 예시가 아닙니다. 호출자가 기대값을 전달하면 parser는 여덟 항목을
모두 exact 비교합니다. 입력 hash 문자열은 대소문자를 받아들일 수 있지만
비교 전에 lowercase로 정규화하고, manifest와 descriptor에는 lowercase만
기록합니다. JSON 계약은
[`schemas/patch-descriptor.schema.json`](../schemas/patch-descriptor.schema.json)에
고정되어 있습니다.

## Nightly 업데이트 패치

이전 v0.4 BIN을 같은 종류의 최신 빌드로 옮기는 파일 네 개도 v1 형식입니다. 원본은
디스크 이미지 자체가 아니라 `assets/nightly-old-upgrade.mjs`가 만드는 보기입니다.

1. 이전 BIN의 전체 섹터 뒤에, 바뀐 압축 파일(TSR.BIN, KOM.PAC, SCEDATA.BIN의
   블록)을 푼 데이터를 이어 붙입니다. 압축 파일은 값 하나만 달라도 뒤가 모두
   밀리므로 푼 상태로 비교합니다.
2. 이전 BIN의 다른 자리에 그대로 있는 바이트는 `assets/nightly-upgrades.mjs`의
   `copies` 목록대로 그 BIN에서 복사합니다. 패치에는 싣지 않습니다.
3. 압축은 이전 압축 구조와 길이·거리 목록(`recipes`)으로 다시 만듭니다. 목록에는
   데이터 바이트가 없습니다. 섹터의 EDC/ECC는 계산하며 싣지 않습니다.
4. record가 덮을 자리는 새 값을 뒤집은 바이트(`새 값 XOR 255`)로 채웁니다. 그래서
   어느 이전 빌드에서 시작해도 원본 해시가 하나로 같고, preimage 해시는 이전
   디스크의 내용을 담지 않습니다.

record에는 이전 빌드 중 하나라도 최신과 다른 자리의 최신 바이트만 있습니다. 원본과
결과의 전체 SHA-256이 모두 맞을 때만 결과를 씁니다. 공개 조건은
[RELEASE_POLICY.md](RELEASE_POLICY.md)에 있습니다.

## 버전 처리

magic이 다르거나 향후 버전의 구조를 만난 v1 적용기는 추측해서 적용하지
않습니다. 새 형식은 새 magic, 문서, schema, parser, 테스트와 별도 승인을
동시에 추가해야 합니다. 결과가 고정 원본보다 커지는 경우에만 쓰는 v2
(`SRWFKP2\0`)는 [PATCH_FORMAT_V2.md](PATCH_FORMAT_V2.md)에 있으며, v1의 규칙과
적용기는 v2 추가로 바뀌지 않습니다.
