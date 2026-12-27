// When F is supplied, its ending occupies the end of the last MODE1 track.
// Older same-disc updates still work without an F original and keep their size.
export const F_CREDITS_LBA=274086;
export const F_CREDITS_BYTES=30342658;
export const F_CREDITS_SECTORS=Math.ceil(F_CREDITS_BYTES/2048);
export const WITH_F_CREDITS_SIZE=(F_CREDITS_LBA+F_CREDITS_SECTORS)*2352;
export const isLinkedSize=size=>size===F_CREDITS_LBA*2352||size===WITH_F_CREDITS_SIZE;
// The first images with the movie exposed it in the gallery only. They can
// be opened and upgraded locally, including user edits, without new media.
export const MENU_ONLY_HASH='5c82bb8fddbb8cc499ae47a8f066e7394f4b8b7bcaf116eac41aee8af65ed245';
export const MENU_ONLY_FOURTH_HASH='d4e58228e4aac49b6afd84598fdd298e71c2f9e781078fec7377b07a43526cd7';
export const F_CREDITS_HASH='d97b09e72cb1afa06ed2622012f34db701958e300a88d786f3d5993671f59133';
export const F_CREDITS_FOURTH_HASH='05d1596241fad3db986022c56739119128e276bd98bf5bb329d8bb3c47bba3d9';
