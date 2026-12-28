// @ts-check
// Fitted by pixelcore's tone.mjs: do not edit it. After a change of paint or light, fit again:
//   node $S/scripts/tone.mjs fit main.js --out palette.js
// the first frame (the page states no loop: --loop or --t read more), drawn without a browser (bounce light in one pass). Moved by the snap (Oklab distance x 100): mean 0.48, p95 1.80, 0.0 % of the px change hue.
// Flat steps in smooth gradients: 0.3 % of the px, the widest 21 px along the row at 358,233 (--smooth 0.17, from the picture).
export const KEPT = {};
/** the light on everything else, by hue, dark to light (_1, _2 … from dull to vivid) */
export const FITTED = {
  neutral: [0x0c1518, 0x182722, 0x303c32, 0x394438, 0xf1f9e9], // RAMPS.jadeStone 62 %, the sky 31 %
  orange_1: [0x3a1b11, 0x512313, 0x6b2c19, 0x64471c, 0x823c0c, 0x8a3826, 0x9b3e28, 0x974c12, 0xd7a23c], // RAMPS.lacquerWood 86 %, RAMPS.mapleGold 10 %
  orange_2: [0xb6472a, 0xb75519, 0xd2512c, 0xc6601b, 0xd86322, 0xc37626, 0xd8741e, 0xff5a74, 0xd88726, 0xf0b02a], // RAMPS.mapleGold 46 %, RAMPS.lacquerWood 43 %
  lime_1: [0x4a5444, 0x555e4c, 0x626853, 0x6b7462, 0x767252, 0x5e7b63, 0x7c836e, 0x7e9478, 0x94916e, 0x89a284, 0x9da387, 0xbcc09b, 0xadc4b5, 0xbcd5c6], // RAMPS.jadeStone 64 %, paints in no ramp by name 33 %
  lime_2: [0x536b45, 0x648468, 0x87835d, 0x698c75, 0x6d9670, 0xa99d6d, 0x8ab48e, 0xa3ae87, 0xc2b07a, 0xa6bc8c, 0x92c6a8, 0xa9d7b8, 0xcfcfa1, 0xbbd9aa, 0xd5d9b0], // RAMPS.jadeStone 57 %, paints in no ramp by name 23 %, RAMPS.roofTile 16 %
  lime_3: [0x52916d, 0x71a478, 0x59b489, 0x98c080, 0x54dda2, 0x7ad8a7, 0xb7ca94, 0xd5c281, 0xacd790, 0x91e3b2, 0x92e5a1, 0xdbd296, 0xa8e3b4, 0xcddf9c, 0xfdf37b], // RAMPS.jadeStone 74 %
  teal_1: [0x203330, 0x324c46, 0x36524b, 0x3b5950, 0x3f6054, 0x43675a, 0x729894, 0x7ca49f, 0x82aca5, 0xa3c4b5], // RAMPS.midRidge 62 %, RAMPS.farPeak 24 %, paints in no ramp by name 10 %
  teal_2: [0x476e5e, 0x4e7562, 0x578377, 0x88b3a9, 0x7cb8bc, 0x8fbaae, 0x8dc6c6, 0x52d8e4, 0xa2d4d0, 0xcef9ec], // the sky 72 %, RAMPS.farPeak 13 %
};
/** the whole palette: env.palette = PALETTE, or registerPalette(name, PALETTE) */
export const PALETTE = [...new Set([...Object.values(KEPT), ...Object.values(FITTED)].flat())];
