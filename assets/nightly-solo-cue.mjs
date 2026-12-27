import {SOLO_SRW4_HASH,PREVIOUS_SOLO_SRW4_TARGETS} from './nightly-srw4-profile.mjs?v=20261113-alicecopies1&h=798deb2b';
import {SOLO} from './nightly-solo-build.mjs?v=20261113-alicecopies1&h=5e0bf8d6';

const previousSoloSha = '79f52987d7a1f98ecc7c0f6c46430c28d142d48033c5e96d48991b7ea3f39a82';
export function soloTargetStem(sha) {
  if (sha === SOLO_SRW4_HASH) return SOLO.target.filename.slice(0, -4)+'-srw4';
  if (Object.hasOwn(PREVIOUS_SOLO_SRW4_TARGETS, sha)) return PREVIOUS_SOLO_SRW4_TARGETS[sha];
  if (sha === SOLO.target.sha256) return SOLO.target.filename.slice(0, -4);
  if (sha === '27e09540b4f18c3ee747a34694e4d5f979d4895603bc2e132ede9e29590d1a12') return 'SRWFIN-KOR-v0.4-nightly-20261227-solo-quick-start';
  if (sha === '7d0039493aced8ccde582b31d66215091224cd42f8543af582367937debe64a8') return 'SRWFIN-KOR-v0.4-nightly-20261226-solo-parry-sound';
  if (sha === 'c481e8ecab57981affd0926003dc599edd25b3b5453c2b5955eb67c5e1cc1b3e') return 'SRWFIN-KOR-v0.4-nightly-20261226-solo-save-settings';
  if (sha === '668ea93e92c84bf8e9c6a0a3426ced273bd441e0256138f9c4826aca954146f0') return 'SRWFIN-KOR-v0.4-nightly-20261224-solo-badge-window';
  if (sha === 'b6ee478c1a1d4a61d7071c45ab35f9f1ca9c79f4bc763b35f7b2bd63843fc67b') return 'SRWFIN-KOR-v0.4-nightly-20261223-solo-parry-gfx';
  if (sha === 'ade54446e2df84eb9e4c5819d813f9db25cac56d872e6f2b6ef4b327c1097715') return 'SRWFIN-KOR-v0.4-nightly-20261211-solo-spirit-effect';
  if (sha === '19db000937439c5964458e8db12f63414a0d288d35085c4fa8d52482dcb06960') return 'SRWFIN-KOR-v0.4-nightly-20261208-solo-phase-hud';
  if (sha === 'cb560046ad16b2b58ba86b87847055ad9deb1fddd569c1ae2506af9c0aa4947d') return 'SRWFIN-KOR-v0.4-nightly-20261206-solo-hud-r1';
  if (sha === previousSoloSha) return 'SRWFIN-KOR-v0.4-nightly-20261206-solo';
  return null;
}

export const SOLO_CUE_TRACKS = Object.freeze(["TRACK 01 MODE1/2352","INDEX 01 00:00:00","TRACK 02 MODE2/2352","INDEX 00 17:03:64","INDEX 01 17:06:64","TRACK 03 AUDIO","INDEX 00 48:55:28","INDEX 01 48:57:28","TRACK 04 MODE1/2352","INDEX 01 49:17:28"]);
