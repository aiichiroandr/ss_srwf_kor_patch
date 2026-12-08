// Deterministic outputs of the Rev 1 importer on each current
// Nightly base. These are editor reopening identities, not release payloads.
export const SOLO_SRW4_HASH='f086208fe7755afa68fd816edd3b8a2d228a9bf8cac8653eb452551eedd33236';
export const LINKED_SRW4_HASH='b5ed07ad89137392f1f77135de8cb01d79455115087248a22c50db1ac4efcd12';
export const PREVIOUS_LINKED_SRW4_HASH='dad0ff14d0f6a38466d08e99b87841f2d21b57f4c2ac09e84af26fe8798eb14a';
export function nightlySrw4Installed(sha){
 if(sha===SOLO_SRW4_HASH)return {aliceEnabled:false};
 if(sha===LINKED_SRW4_HASH||sha===PREVIOUS_LINKED_SRW4_HASH)return {aliceEnabled:true};
 return null;
}
