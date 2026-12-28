// @ts-check
/**
 * 《凡人修仙传：青元剑诀》宋画青绿山水 + 鎏金 + 血煞朱砂色阶表
 * 所有材质色阶均为暗→亮未受光反照率（Law 3：光照由 PixelCore 延迟管线计算）
 */
import { rampFrom, mixRamps } from '../engine/pixelcore.js';

export const INK_OUTLINE = 0x0c1418;

// 世界材质色阶（暗 → 亮）
export const RAMPS = {
  // 黄枫谷白玉台与汉白玉牌坊
  jadeStone:   rampFrom([0x3c4844, 0x627068, 0x8d9a8e, 0xb6c0b2, 0xdce4d6], 5),
  // 观星亭/牌坊青黛琉璃飞檐瓦
  roofTile:    rampFrom([0x1a2c30, 0x2b484e, 0x426a70, 0x649296, 0x8eb8b8], 5),
  // 朱漆檀木廊柱与斗拱
  lacquerWood: rampFrom([0x2e1414, 0x522220, 0x7a342c, 0xa24c3c, 0xc46e54], 5),
  // 黄枫秋叶与丹桂金叶
  mapleGold:   rampFrom([0x5a2810, 0x8f4618, 0xc47024, 0xe89c38, 0xffca64], 5),
  // 青竹灵林竹竿与苔石
  bamboo:      rampFrom([0x163228, 0x25523e, 0x3b7858, 0x5ba072, 0x88c894], 5),
  mossEarth:   rampFrom([0x242c24, 0x3a4838, 0x52644c, 0x708462, 0x92a47c], 5),
  // 碧波灵潭水面、飞瀑与青石
  pondWater:   rampFrom([0x12323a, 0x1e525c, 0x307a84, 0x4ca6ac, 0x84d6d4], 5),
  pondStone:   rampFrom([0x263236, 0x425256, 0x627476, 0x869898, 0xacbcbc], 5),
  // 血色禁地玄黑熔岩玄武岩与血晶柱
  bloodBasalt: rampFrom([0x16121a, 0x28202c, 0x3d3040, 0x584658, 0x786274], 5),
  bloodGlow:   rampFrom([0x580c1c, 0x9c1830, 0xdc2c4a, 0xff5a74, 0xffa8b6], 5),
  // 远山与中景青绿山水
  farPeak:     rampFrom([0x5c848a, 0x729aa0, 0x8ab0b4, 0xa4c6c8], 4),
  midRidge:    rampFrom([0x24403e, 0x345852, 0x48726a, 0x628c82], 4),
  cloudMist:   rampFrom([0x8ab4b6, 0xa8ccca, 0xc8e2dc, 0xe8f4ea], 4),

  // 韩立角色色阶（明亮青白道袍在深翠中景前清晰跳脱）
  hanliSkin:   rampFrom([0x4a2a1e, 0x8c5840, 0xc48c68, 0xe8ba96, 0xfce0c6], 5),
  hanliRobe:   rampFrom([0x225252, 0x3d827e, 0x6cb4a8, 0xa8dfd0, 0xdcf6ec], 5),
  hanliLegs:   rampFrom([0x121a20, 0x22303a, 0x384e5c, 0x526e7e], 4),
  hanliHair:   rampFrom([0x0c1016, 0x1a222e, 0x2c384a, 0x465870], 4),
  hanliRibbon: rampFrom([0x1a6a5c, 0x34b094, 0x66e6c0, 0xb8fae4], 4),

  // 法宝与神通发光色阶
  swordJade:   rampFrom([0x16644c, 0x2eb484, 0x5ef0b4, 0xb8ffe2, 0xf2fff8], 5),
  goldSeal:    rampFrom([0x663e0c, 0xb47218, 0xf0ae32, 0xffdc6c, 0xfff7c8], 5),
  thunderGold: rampFrom([0x6c4c14, 0xc49428, 0xffd858, 0xfff2a4, 0xffffff], 5),
  shieldCyan:  rampFrom([0x144e5c, 0x2890a4, 0x52d8e4, 0xa6f4fa], 4),

  // 妖兽与 BOSS 色阶
  wolfCoat:    rampFrom([0x18141e, 0x2e2636, 0x4c4056, 0x70627c, 0x988aa2], 5),
  wolfPale:    rampFrom([0x3c3442, 0x685c70, 0x9c90a4, 0xcac0d0], 4),
  puppetArmor: rampFrom([0x181016, 0x321c26, 0x542c3c, 0x7c4456], 4),
  dragonScale: rampFrom([0x0e1018, 0x1c2232, 0x2e3a52, 0x485a7a, 0x6c82a8], 5),
  dragonBelly: rampFrom([0x28323e, 0x445666, 0x667e8e, 0x92aab6], 4),
  craneWhite:  rampFrom([0x5a7076, 0x8ea4a8, 0xc4d6d6, 0xf0f6f2], 4),
};

/** 汇总游戏需要加入调色板的所有色阶与光照过渡色 */
export function collectGameRamps() {
  const base = [
    RAMPS.jadeStone, RAMPS.roofTile, RAMPS.lacquerWood, RAMPS.mapleGold,
    RAMPS.bamboo, RAMPS.mossEarth, RAMPS.pondWater, RAMPS.pondStone,
    RAMPS.bloodBasalt, RAMPS.bloodGlow, RAMPS.farPeak, RAMPS.midRidge, RAMPS.cloudMist,
    RAMPS.hanliSkin, RAMPS.hanliRobe, RAMPS.hanliLegs, RAMPS.hanliHair, RAMPS.hanliRibbon,
    RAMPS.swordJade, RAMPS.goldSeal, RAMPS.thunderGold, RAMPS.shieldCyan,
    RAMPS.wolfCoat, RAMPS.wolfPale, RAMPS.puppetArmor, RAMPS.dragonScale, RAMPS.dragonBelly,
    RAMPS.craneWhite,
  ];
  // 预混合暖灯/灵光/血光过渡色阶，避免色阶量化出现色环断层（Law 6）
  const lit = mixRamps(
    [RAMPS.jadeStone, RAMPS.roofTile, RAMPS.bamboo, RAMPS.pondStone, RAMPS.bloodBasalt],
    [0xffcb72, 0x5ef0b4, 0xff4262]
  );
  return [...base, ...lit];
}
