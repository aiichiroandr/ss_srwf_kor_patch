// Eight scenario bodies read differently on the v0.4 discs: six carry rewritten
// text on all of them, two carry a small correction on the F-linked ones. No
// command in them moved. Chapter names and the row identities stored in presets
// are bound to body fingerprints, so both are answered through these pins.
// Writing and provenance keep using the real fingerprints.
//
// Standalone body index -> [its fingerprint on that disc, decoded length and
// fingerprint of the body the labels were pinned to].
export const V04_BODIES=Object.freeze({
 20:['2c9167bba37db03232a4c3b99a8c24ef1cce2b9a99b7609d0a3deb0150c768c9',17844,'4ab6310f0faae8194fddeabada24e701176364459e2c8db3daae62587d6f33c6'],
 21:['0d8bd046cc0e5abf60d7ccd0e5f4a5cfdeb14024aacf8a57088024c7612cd522',15639,'07fdc6ca7441c703d69c65e9726832bd79521b266476505d054ba48ae4e01a3a'],
 22:['32ea17e4c0f38e102b6cb405222388255259817d57477a48ab61e5e029ceec35',17716,'8b000d50319fa52c2d79a683e163235da03fdfbcb9cdd7198eaa5619a5b81d9a'],
 33:['687c9b8653f4f4616b011e67682f630f0db59f04d3a6871e73b49ed337419553',32973,'bbf11dd78a6adf33e347ec0378bfab20c91c63fc76475ec154530bcb33f0068d'],
 40:['5c9a684806c8082ca4046fee5fb90289ae155d1e0a3077d10ecc47270615a4dd',21408,'5f8a89d3039327c52fe3808c236d3b527c20eaa67eb79215073d7def3482eae4'],
 45:['6dc16a5104efdcea849d76a28a555ebdf1cc1b0c84ca64f2d1b7450927c1d13a',14556,'c47eb5fa030c463401200648a9e56808525ba6bece743485734ce9093f9087b6'],
});
export const LINKED_BODIES=Object.freeze({
 31:['a6eb52dcd6c268fb5e87f166cf39c5f787822fea3ead3f3b066b51febe7896a5',21293,'ac96a7a53443d0d9231bf9440314c73e49addd0c0350c9f5d346dab402089670'],
 32:['9fc87e24556ce60efb65074baafb9bda1142848f53fb6c3cd90014ed9ea4fc27',31824,'7a754c002a5a0955738b388f2dcfc8eff7708454b3317819b8d23516be12b019'],
});
// The same scope with those bodies under their pinned fingerprints.
export function pinnedLabelScope(scope,pins){
 if(!Array.isArray(scope?.scenario?.bodies))return scope;
 const bodies=[...scope.scenario.bodies];
 for(const [index,[digest,decodedLength,immutableDecodedSha256]] of Object.entries(pins))
  if(bodies[index]?.immutableDecodedSha256===digest)bodies[index]={...bodies[index],decodedLength,immutableDecodedSha256};
 return {...scope,scenario:{...scope.scenario,bodies}};
}
// The other direction: what a v0.4 disc calls the body that has `digest` here.
export function v04BodyDigests(index,digest){
 return [V04_BODIES,LINKED_BODIES].flatMap(pins=>Object.hasOwn(pins,index)&&pins[index][2]===digest?[pins[index][0]]:[]);
}
// Punctuation cells that only the v0.4 scenario titles use.
export const V04_TITLE_GLYPHS=Object.freeze([['EBF2','．．'],['EBF3','！！'],['EBF4','！？']]);
