// The unedited discs of the current build with Fourth's units, as the update
// patches and the numbers-only import make them. They name exactly those files.
// The full editor stores the same units on a standalone disc in its own way (the
// names in the filler, the F copy of the tables filled in as well), so a disc
// that got them there has another hash and is no less current: whether a disc
// holds the units is read from the disc itself (view.srw4Installed).
export const SOLO_SRW4_HASH='60f55c20bbeb18675dfe319c918961325d8f4cf3bbf85f88d439bd7ec22f4697';
export const PREVIOUS_SOLO_SRW4_TARGETS=Object.freeze({
 '857dad79d116efb4c1b979c00ac2dfb0e5fba450a1db3c37dcc43b87fe3ebe12':'SRWFIN-KOR-v0.4-nightly-20261227-solo-quick-start-srw4',
 'c525f6b14beff7b81aa09b09c2997768b321d5ff52a40094a353e75a467e28d0':'SRWFIN-KOR-v0.4-nightly-20261226-solo-parry-sound-srw4',
 '857a5b99b0b1503927ad2afb42b23df26a97223c63d6d5c1b21c2160bd2c69d7':'SRWFIN-KOR-v0.4-nightly-20261226-solo-save-settings-srw4',
 '712bc8d4a5d12952c311f4e621d62366b30ac3805e60221227fdb1ad16f5680e':'SRWFIN-KOR-v0.4-nightly-20261224-solo-badge-window-srw4',
 '20a1ea2016a273b2ed81661e7f7a07368685f42a41a08910aa494b32349ae752':'SRWFIN-KOR-v0.4-nightly-20261223-solo-parry-gfx-srw4',
 '3434e2fac1fe849ba4901dbbc9ae11f862e3b610054404c9a693ef33d760419a':'SRWFIN-KOR-v0.4-nightly-20261211-solo-spirit-effect-srw4',
 'bf3940d4765c48b1db85419d7acf51e07c579663d247f05b18cbcd3b91c85df1':'SRWFIN-KOR-v0.4-nightly-20261208-solo-phase-hud-srw4',
 'f086208fe7755afa68fd816edd3b8a2d228a9bf8cac8653eb452551eedd33236':'SRWFIN-KOR-v0.4-nightly-solo-srw4',
});
export const LINKED_SRW4_HASH='055fea85f338703aea660aa3d1fdce8fa8b16bbd73ec89a8b956d9bab32fd1b7';
export const PARRY_SRW4_HASH='a6bb39f9222861587624d3bea62814b286dadc2d620a6d9b6633f7e387949a91';
export const SETTINGS_SRW4_HASH='aaac6dc621a474a817fb7ab96c861c8144a6c57aa36c5a8b112cfda6060ec686';
export const PARRYSOUND_SRW4_HASH='dffcabc262d16711390830524e2620fafc5381a7d1eca1d71b7bafb8b8b9aa67';
export const QUICKSTART_SRW4_HASH='2443e6ec067958f73639b1a5efd21584c259398ecddf3e4640d11c62051d5544';
export const HITFIX_SRW4_HASH='b96bc1820af3e1c95c248ad3545b73e8f77d45423ba13f57b2a64ceaad186f1c';
export const BADGEFIX_SRW4_HASH='4237a0e87edc8392c434b266c5d3c03179957bb68817782110ccc3e4faf3233e';
export const LSONGFIX_SRW4_HASH='ac2c1a03d4cd47c0161f366ccdb49d5807d436e239f7cb3bad9924e4f27df4be';
export const BATTLEFIX_SRW4_HASH='b1dbe6de6a1da910eac055239d7ecf7fc51512b60ab230c31e8e1011c934e546';
export const MOVIES_SRW4_HASH='f85255a7648b4020538ddb8af09ffbb6e2356c07c9becaa07a6a40d0ab7c44c3';
export const CALVARY_SRW4_HASH='fa9e3b3bc5bff59f91d50334241068d31f9a4b470522081a2d7d2df1df8a8b3f';
const CONTROLS_SRW4_HASH='9e58c360e54a5802e57278344d9d7016a414980c8d7a219ff22c683012e7385f';
const KOM_SRW4_HASH='75b9b62b3d8be553d7b2ffb14174bb899b548766608741ba39614eaeeab5ecc9';
const BGM_SRW4_HASH='88e6aa86ca41bd8d2b738068fd39b6f22b40f0223bd2898ed20076bba9886adc';
const VOICE_SRW4_HASH='48fd6ec0d2dac4437eaf957f1c436263670927cc94b695dbd5ddc88727980a69';
const REFLECTOR_SRW4_HASH='282892f741ab66512914fa1644b334a935cc414ebf4a482a561e1dfd74bd4dec';
const SPIRIT_SRW4_HASH='57f34f5126fd89c45751a1ce45fe7bb91628f81cd4c98d6d0e7142febe60846c';
export const REPAIRED_SRW4_HASH='b7f0d1cccb993bf042fbf2790f1d319a2e0d8f9d6f83c7c45b5ead5a2cafc040';
// Keep the faulty base readable for recovering edits. Never export it as-is.
export const BROKEN_SRW4_HASH='e782ffe647e1bb781a51d3ef6f423a720fb6ffbdd40ef3308b5a835d5bcb3add';
const POPUP_SRW4_HASH='255fcfa3d411a9cc6c65913ae43ed634cc47e72255d6410e7f02bf5e4897ed44';
export const PREVIOUS_LINKED_SRW4_TARGETS=Object.freeze({
 [QUICKSTART_SRW4_HASH]:'SRWFIN-KOR-v0.4-nightly-20261227-r11-quick-start-srw4',
 [PARRYSOUND_SRW4_HASH]:'SRWFIN-KOR-v0.4-nightly-20261226-r10-parry-sound-srw4',
 [SETTINGS_SRW4_HASH]:'SRWFIN-KOR-v0.4-nightly-20261226-r9-save-settings-srw4',
 [PARRY_SRW4_HASH]:'SRWFIN-KOR-v0.4-nightly-20261223-r7-parry-gfx-srw4',
 [HITFIX_SRW4_HASH]:'SRWFIN-KOR-v0.4-nightly-20261222-r6-lsong-hitfix-srw4',
 [BADGEFIX_SRW4_HASH]:'SRWFIN-KOR-v0.4-nightly-20261222-r5-lsong-badgefix-srw4',
 [LSONGFIX_SRW4_HASH]:'SRWFIN-KOR-v0.4-nightly-20261222-r4-lsong-clonefix-srw4',
 [BATTLEFIX_SRW4_HASH]:'SRWFIN-KOR-v0.4-nightly-20261220-r4-battlefix-srw4',
 [MOVIES_SRW4_HASH]:'SRWFIN-KOR-v0.4-nightly-20261218-r4-movies-srw4',
 [CALVARY_SRW4_HASH]:'SRWFIN-KOR-v0.4-nightly-20261218-r4-calvary-srw4',
 [CONTROLS_SRW4_HASH]:'SRWFIN-KOR-v0.4-nightly-20261218-r4-controls-srw4',
 [KOM_SRW4_HASH]:'SRWFIN-KOR-v0.4-nightly-20261217-r4-kom-srw4',
 [BGM_SRW4_HASH]:'SRWFIN-KOR-v0.4-nightly-20261217-r4-bgm-srw4',
 [VOICE_SRW4_HASH]:'SRWFIN-KOR-v0.4-nightly-20261217-r4-voice-srw4',
 [REFLECTOR_SRW4_HASH]:'SRWFIN-KOR-v0.4-nightly-20261217-r4-reflector-srw4',
 [POPUP_SRW4_HASH]:'SRWFIN-KOR-v0.4-nightly-20261211-r4-popup-cycle-srw4',
 [SPIRIT_SRW4_HASH]:'SRWFIN-KOR-v0.4-nightly-20261211-r4-spirit-effect-srw4',
 [REPAIRED_SRW4_HASH]:'SRWFIN-KOR-v0.4-nightly-20261209-r4-srw4-intermission-r2',
 [BROKEN_SRW4_HASH]:'SRWFIN-KOR-v0.4-nightly-20261209-r4-srw4-intermission',
 'edede127087919543318c316b58c64f01778ea969d16376c11319f5298c57f54':'SRWFIN-KOR-v0.4-nightly-20261209-r4-faction-markers-srw4',
 '1de0f167c9d6484d4731887ada3ab243b90179dabe9be25498a3107b95212f4a':'SRWFIN-KOR-v0.4-nightly-20261208-r4-faction-markers-srw4',
 '471d5a480aec7fabeb177b383c2f7887743d871edd487fb4eb6b09cf0b5e003b':'SRWFIN-KOR-v0.4-nightly-20261208-r4-faction-markers-srw4',
 '9c4c5eebcd379bd0f970d158925ae64a3caa1829a4d3c444ff8056eb4083e746':'SRWFIN-KOR-v0.4-nightly-20261208-r4-phase-hud-srw4',
 'dad0ff14d0f6a38466d08e99b87841f2d21b57f4c2ac09e84af26fe8798eb14a':'SRWFIN-KOR-v0.4-nightly-r4-super3-srw4',
 'b5ed07ad89137392f1f77135de8cb01d79455115087248a22c50db1ac4efcd12':'SRWFIN-KOR-v0.4-nightly-20261208-r4-skip-hp-srw4',
});
// The records the Fourth cartridge fills, under the same numbers in every v0.4
// build. The preset of a unit and the source of a copied weapon name them on
// a disc that numbers them otherwise.
export const NIGHTLY_SRW4_ROWS=Object.freeze({
 unit:Object.freeze({430:'s-gundam',431:'s-g-cruiser',432:'ex-s-gundam',433:'g-cruiser',434:'sirbine',435:'zwauss',436:'blood-temple'}),
 weapon:Object.freeze({1331:475,1332:511,1333:397}),
});
// These generations support unit-specific color overrides.
export function nightlySrw4HasUnitColors(sha){
 return sha===LINKED_SRW4_HASH||sha===PARRY_SRW4_HASH||sha===SETTINGS_SRW4_HASH||sha===PARRYSOUND_SRW4_HASH||sha===QUICKSTART_SRW4_HASH||sha===HITFIX_SRW4_HASH||sha===BADGEFIX_SRW4_HASH||sha===LSONGFIX_SRW4_HASH||sha===BATTLEFIX_SRW4_HASH||sha===MOVIES_SRW4_HASH||sha===CALVARY_SRW4_HASH||sha===CONTROLS_SRW4_HASH||sha===KOM_SRW4_HASH;
}
// Original map colors are present from the reflector release onward.
export function nightlySrw4HasColorSlots(sha){
 return nightlySrw4HasUnitColors(sha)||sha===BGM_SRW4_HASH||sha===VOICE_SRW4_HASH||sha===REFLECTOR_SRW4_HASH;
}
// Describes the saved output, including the automatic dispatch repair.
export function nightlySrw4GrantsOnLoad(sha){
 return nightlySrw4HasColorSlots(sha)||sha===POPUP_SRW4_HASH||sha===SPIRIT_SRW4_HASH||sha===REPAIRED_SRW4_HASH||sha===BROKEN_SRW4_HASH;
}
export function nightlySrw4Installed(sha){
 if(sha===SOLO_SRW4_HASH||Object.hasOwn(PREVIOUS_SOLO_SRW4_TARGETS,sha))return {aliceEnabled:false};
 if(sha===LINKED_SRW4_HASH||Object.hasOwn(PREVIOUS_LINKED_SRW4_TARGETS,sha))return {aliceEnabled:true};
 return null;
}
