// @ts-check
/**
 * 四大修仙秘境区域定义、灵草分布与关键地标坐标（1920x270 像素世界坐标）
 */

export const WORLD_W = 1920;
export const WORLD_H = 270;
export const VIEW_W = 480;
export const VIEW_H = 270;

export const WORLD_ZONES = Object.freeze([
  {
    id: 'huangfeng_peak',
    name: '黄枫谷主峰玉台',
    subtitle: '宗门福地 · 安全聚灵区',
    x0: 0, x1: 480,
    qiDensity: 1.5,
    isSafeZone: true,
    accentColor: '#5ef0b4',
  },
  {
    id: 'bamboo_forest',
    name: '青竹灵林',
    subtitle: '翠竹幽谷 · 灵草妖狼出没',
    x0: 480, x1: 960,
    qiDensity: 1.3,
    isSafeZone: false,
    accentColor: '#66e690',
  },
  {
    id: 'jade_pond',
    name: '碧波灵潭',
    subtitle: '飞瀑镜水 · 千年灵芝秘境',
    x0: 960, x1: 1440,
    qiDensity: 1.4,
    isSafeZone: false,
    accentColor: '#52ebd8',
  },
  {
    id: 'blood_altar',
    name: '血色禁地祭坛',
    subtitle: '血煞凶地 · 千年墨蛟王盘踞',
    x0: 1440, x1: 1920,
    qiDensity: 1.1,
    isSafeZone: false,
    accentColor: '#ff4b6e',
  },
]);

/** @param {number} x */
export function resolveZoneAt(x) {
  for (const z of WORLD_ZONES) {
    if (x >= z.x0 && x < z.x1) return z;
  }
  return WORLD_ZONES[WORLD_ZONES.length - 1];
}

export const LANDMARKS = Object.freeze({
  altar: { id: 'huangfeng_altar', type: 'altar', name: '八卦聚灵阵', prompt: '[E] 聚灵阵吐纳 (+灵力修为)', x: 168, y: 236 },
  stele: { id: 'cultivation_stele', type: 'stele', name: '青元剑诀传功碑', prompt: '[E] 参悟青元剑诀石碑', x: 224, y: 236 },
  bloodAltar: { id: 'blood_altar_core', type: 'spirit_vein', name: '血色禁制祭坛', prompt: '[E] 镇压祭坛煞气', x: 1720, y: 228 },
});

/** 初始天地灵草配置（分布在青竹灵林、碧波灵潭与主峰边缘） */
export function createInitialHerbs() {
  return [
    { id: 'herb_1', type: 'nichang', name: '霓裳草', x: 430, y: 236, zoneId: 'huangfeng_peak', qiValue: 45, ageYears: 120, isMatured: false, collected: false, respawnTimer: 0 },
    { id: 'herb_2', type: 'nichang', name: '霓裳草', x: 548, y: 236, zoneId: 'bamboo_forest', qiValue: 48, ageYears: 140, isMatured: false, collected: false, respawnTimer: 0 },
    { id: 'herb_3', type: 'tianling', name: '天灵果', x: 644, y: 228, zoneId: 'bamboo_forest', qiValue: 62, ageYears: 240, isMatured: false, collected: false, respawnTimer: 0 },
    { id: 'herb_4', type: 'nichang', name: '霓裳草', x: 782, y: 192, zoneId: 'bamboo_forest', qiValue: 55, ageYears: 200, isMatured: false, collected: false, respawnTimer: 0 },
    { id: 'herb_5', type: 'tianling', name: '天灵果', x: 912, y: 236, zoneId: 'bamboo_forest', qiValue: 65, ageYears: 280, isMatured: false, collected: false, respawnTimer: 0 },
    { id: 'herb_6', type: 'lingzhi', name: '千年灵芝', x: 1030, y: 236, zoneId: 'jade_pond', qiValue: 82, ageYears: 520, isMatured: false, collected: false, respawnTimer: 0 },
    { id: 'herb_7', type: 'lingzhi', name: '千年灵芝', x: 1244, y: 230, zoneId: 'jade_pond', qiValue: 88, ageYears: 600, isMatured: false, collected: false, respawnTimer: 0 },
    { id: 'herb_8', type: 'tianling', name: '天灵果', x: 1388, y: 236, zoneId: 'jade_pond', qiValue: 68, ageYears: 320, isMatured: false, collected: false, respawnTimer: 0 },
    { id: 'herb_9', type: 'lingzhi', name: '血玉灵芝', x: 1520, y: 236, zoneId: 'blood_altar', qiValue: 96, ageYears: 760, isMatured: false, collected: false, respawnTimer: 0 },
  ];
}
