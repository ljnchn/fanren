// @ts-check
/**
 * 韩立角色实体（PixelCore createHero + onTwo + 飘带 + 环身青竹蜂云剑 + 掌天瓶 + 御剑飞行）
 */
import { createHero, Z, makeStyle, hexToLinear } from '../../engine/pixelcore.js';
import { createBody } from '../../engine/body.js';
import { onTwo } from '../../engine/body/onTwo.js';
import { INK_OUTLINE, RAMPS } from '../palette.js';

const SWORD_STYLE = makeStyle({ z: Z.HERO - 0.01, occ: 0, outline: null, shade: 'flat', emis: 118, emisGI: 0 });
const GOLD_STYLE = makeStyle({ z: Z.HERO - 0.01, occ: 0, outline: null, shade: 'flat', emis: 92, emisGI: 0 });
const FX_ADD = { blend: 'add', lit: false, gain: 1, z: 0, on: null };
const FX_ALPHA = { blend: 'alpha', lit: false, gain: 1, z: 0, on: null };

/**
 * 创建韩立角色与环身剑阵渲染器
 * @param {{ heroH: number, map: any, viewH: number }} cfg
 */
export function createHanLi(cfg) {
  const { heroH, map, viewH } = cfg;

  const body = createBody({
    built: onTwo({ drawn: 'side' }),
    row: { head: 0.32, face: true },
    size: heroH,
    colors: {
      skin: RAMPS.hanliSkin,
      top: RAMPS.hanliRobe,
      legs: RAMPS.hanliLegs,
      hair: RAMPS.hanliHair,
      brow: RAMPS.hanliHair[0],
    },
    outline: INK_OUTLINE,
    z: Z.HERO,
    name: 'hanli',
  });

  const hero = createHero({
    body,
    cloth: { joint: 'neck', ramp: RAMPS.hanliRibbon, n: 6 },
    ground: (x, y) => map.groundBelow(x, y - 2, viewH),
  });

  return {
    hero,
    height: heroH,
    /** @param {number} x @param {number} y @param {number} dir */
    reset(x, y, dir = 1) {
      hero.reset(x, y, dir);
    },
    /** @param {number} dt @param {any} anim @param {any} windSample */
    update(dt, anim, windSample) {
      hero.update(dt, anim, windSample);
    },
    /**
     * 绘制韩立本体 + 莲花玉冠发髻 + 腰间掌天瓶 + 御剑飞行脚底飞剑 + 环身青竹蜂云剑阵 + 剑盾/打坐光环
     * @param {any} r
     * @param {{ player: any, ticks: number, facing: number, swordsHidden: boolean, slashTimer: number }} st
     */
    draw(r, st) {
      const { player, ticks, facing, swordsHidden, slashTimer } = st;
      const hx = Math.round(hero.x);
      const hy = Math.round(hero.y);
      const b = r.batch;
      const fx = r.fx;

      // 1. 打坐吐纳：底部青绿聚灵八卦莲环
      if (player.isMeditating) {
        const pulse = 10 + (((ticks >> 3) & 1) ? 2 : 0);
        fx.style(FX_ADD).ring(hx, hy - 2, pulse, 2, RAMPS.swordJade[3], 0.72);
        fx.style(FX_ADD).ring(hx, hy - 2, Math.max(5, pulse - 5), 1, RAMPS.goldSeal[3], 0.55);
      }

      // 2. 御剑飞行：脚下悬浮一柄发光青竹飞剑与遁光尾焰
      if (player.isFlying) {
        b.style(SWORD_STYLE);
        const bob = ((ticks >> 3) & 1) ? -1 : 0;
        b.rect(hx - 10, hy + bob, 20, 2, RAMPS.swordJade[3]);
        b.rect(hx + facing * 10, hy + bob, 3, 1, RAMPS.swordJade[4]);
        b.style(GOLD_STYLE);
        b.rect(hx - facing * 8, hy + bob - 1, 2, 4, RAMPS.goldSeal[3]);
        fx.style(FX_ADD).line(hx - facing * 12, hy + bob + 1, hx - facing * 24, hy + bob + 1, 2, RAMPS.swordJade[2], 0.55);
      }

      // 3. 绘制韩立本体（createHero）
      hero.draw(r);

      // 4. 头顶青玉莲花发冠 & 腰间发光掌天瓶
      b.style(SWORD_STYLE);
      b.rect(hx - 1, hy - heroH + 1, 3, 2, RAMPS.swordJade[3]);
      // 掌天瓶（随充能度闪烁绿光）
      if (player.greenBottleCharge >= 50) {
        const glowStep = ((ticks >> 4) & 1) ? 4 : 3;
        b.rect(hx - facing * 3, hy - Math.round(heroH * 0.44), 2, 3, RAMPS.swordJade[glowStep]);
      }

      // 5. 环身青竹蜂云剑阵（展示 3~9 柄环绕飞剑，境界越高数目越多）
      if (!swordsHidden) {
        const showCount = Math.min(9, Math.max(3, Math.floor(player.flyingSwordCap / 3) + 2));
        b.style(SWORD_STYLE);
        for (let i = 0; i < showCount; i++) {
          const ang = (ticks * 0.045) + (i * Math.PI * 2) / showCount;
          const ox = Math.round(hx - facing * 5 + Math.cos(ang) * 11);
          const oy = Math.round(hy - heroH * 0.58 + Math.sin(ang) * 7);
          b.rect(ox - 2, oy, 6, 1, RAMPS.swordJade[3]);
          b.rect(ox + (facing > 0 ? 3 : -3), oy, 2, 1, RAMPS.swordJade[4]);
        }
      }

      // 6. 青元剑盾护体灵罩
      if (player.shield > 1) {
        const rad = Math.round(heroH * 0.62) + (((ticks >> 4) & 1) ? 1 : 0);
        fx.style(FX_ALPHA).ring(hx, hy - Math.round(heroH * 0.5), rad, 2, RAMPS.shieldCyan[2], 0.52);
        fx.style(FX_ADD).ring(hx, hy - Math.round(heroH * 0.5), rad - 1, 1, RAMPS.shieldCyan[3], 0.45);
      }

      // 7. 挥剑青竹剑气近身残影
      if (slashTimer > 0) {
        const sx = hx + facing * 14;
        const sy = hy - Math.round(heroH * 0.55);
        fx.style(FX_ADD).line(sx - facing * 6, sy - 9, sx + facing * 10, sy + 7, 3, RAMPS.swordJade[3], 0.85);
        fx.style(FX_ADD).line(sx - facing * 4, sy - 6, sx + facing * 8, sy + 5, 1, RAMPS.swordJade[4], 0.95);
      }
    },
    /**
     * 为韩立身周注入柔和青元剑气动态微光（不抢主灯，强化主角阅读性）
     * @param {any} r
     * @param {any} player
     */
    addLight(r, player) {
      const hx = Math.round(hero.x);
      const hy = Math.round(hero.y - heroH * 0.55);
      const col = player.isTribulating ? 0xffe478 : player.isFlying ? 0x62f4bc : 0x5ef0b4;
      r.addLight({
        x: hx,
        y: hy,
        radius: player.isTribulating ? 62 : 44,
        color: hexToLinear(col),
        intensity: player.isTribulating ? 0.85 : 0.42,
        gi: 0,
      });
    },
  };
}
