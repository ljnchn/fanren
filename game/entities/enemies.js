// @ts-check
/**
 * 仙侠妖兽与最终 BOSS 管理系统（全部基于 PixelCore createBody 程序化骨骼套件）
 * - 血瞳妖狼：createBody(onFour, FOX 改编)
 * - 血煞傀儡：createBody(onTwo, 玄铁血核战傀)
 * - 千年墨蛟王 BOSS：createBody(bending, EEL 改编为 86px 蜿蜒玄鳞墨蛟 + 二阶段妖丹暴走)
 */
import { Z, makeStyle, hexToLinear } from '../../engine/pixelcore.js';
import { createBody } from '../../engine/body.js';
import { onFour } from '../../engine/body/onFour.js';
import { onTwo } from '../../engine/body/onTwo.js';
import { bending } from '../../engine/body/bending.js';
import { FOX } from '../../rows/onFour.js';
import { EEL } from '../../rows/bending.js';
import { INK_OUTLINE, RAMPS } from '../palette.js';

const EYE_STYLE = makeStyle({ z: Z.ACTOR - 0.02, occ: 0, outline: null, shade: 'flat', emis: 128, emisGI: 0 });
const BAR_STYLE = makeStyle({ z: Z.FRONT, occ: 0, outline: null, shade: 'flat', emis: 50, emisGI: 0 });
const FX_ADD = { blend: 'add', lit: false, gain: 1, z: 0, on: null };

const ENEMY_TEMPLATES = [
  // 青竹灵林：2 只血瞳妖狼
  { id: 'wolf_1', kind: 'demon_wolf', name: '血瞳妖狼', title: '青竹林妖兽', realmLabel: '炼气后期妖兽', zoneId: 'bamboo_forest', x: 610, y: 230, maxHp: 150, attack: 18, defense: 5, speed: 44, aggro: 130, range: 26, isBoss: false },
  { id: 'wolf_2', kind: 'demon_wolf', name: '幽影妖狼', title: '青竹林头狼', realmLabel: '炼气圆满妖兽', zoneId: 'bamboo_forest', x: 850, y: 238, maxHp: 180, attack: 21, defense: 6, speed: 48, aggro: 135, range: 26, isBoss: false },
  // 碧波灵潭：1 只碧潭妖狼 + 1 只血煞傀儡
  { id: 'wolf_3', kind: 'demon_wolf', name: '碧潭妖狼', title: '灵潭护药兽', realmLabel: '炼气圆满妖兽', zoneId: 'jade_pond', x: 1015, y: 238, maxHp: 195, attack: 22, defense: 7, speed: 46, aggro: 135, range: 26, isBoss: false },
  { id: 'puppet_1', kind: 'blood_puppet', name: '血煞傀儡', title: '禁地守卫', realmLabel: '筑基初期傀儡', zoneId: 'jade_pond', x: 1378, y: 238, maxHp: 280, attack: 30, defense: 12, speed: 34, aggro: 145, range: 30, isBoss: false },
  // 血色禁地祭坛：1 只玄铁血煞傀儡 + 最终 BOSS 千年墨蛟王
  { id: 'puppet_2', kind: 'blood_puppet', name: '玄铁血傀', title: '祭坛卫士', realmLabel: '筑基中期傀儡', zoneId: 'blood_altar', x: 1535, y: 238, maxHp: 320, attack: 34, defense: 14, speed: 36, aggro: 150, range: 30, isBoss: false },
  { id: 'boss_dragon', kind: 'ink_flood_dragon', name: '千年墨蛟王', title: '血色禁地霸主', realmLabel: '筑基大圆满妖王', zoneId: 'blood_altar', x: 1742, y: 182, maxHp: 960, attack: 48, defense: 18, speed: 42, aggro: 220, range: 64, isBoss: true },
];

/**
 * 构建单个妖兽骨骼实体
 * @param {any} spec
 */
function buildEnemyBody(spec) {
  if (spec.kind === 'demon_wolf') {
    return createBody({
      built: onFour(),
      row: [FOX, {
        colors: { coat: RAMPS.wolfCoat, pale: RAMPS.wolfPale, dark: RAMPS.bloodBasalt },
        eyeColor: 0xff3b5c,
        noseColor: 0x0c1016,
      }],
      size: 20,
      outline: INK_OUTLINE,
      z: Z.ACTOR,
      name: spec.id,
    });
  }
  if (spec.kind === 'blood_puppet') {
    return createBody({
      built: onTwo({ drawn: 'side' }),
      row: { head: 0.28, face: true },
      size: 31,
      colors: {
        skin: RAMPS.bloodBasalt,
        top: RAMPS.puppetArmor,
        legs: RAMPS.bloodBasalt,
        hair: RAMPS.bloodGlow,
        brow: RAMPS.bloodGlow[3],
      },
      outline: INK_OUTLINE,
      z: Z.ACTOR,
      name: spec.id,
    });
  }
  // 千年墨蛟王（蜿蜒黑曜石鳞墨蛟）
  return createBody({
    built: bending(),
    row: [EEL, {
      colors: { coat: RAMPS.dragonScale, pale: RAMPS.dragonBelly },
      girth: 0.14,
      wave: { amp: 0.09, k: 1.5, hz: 1.25, head: 0.14, pow: 1.15 },
      eyes: { u: 0.06, b: 0.34, size: 0.20 },
    }],
    size: 86,
    outline: INK_OUTLINE,
    z: Z.ACTOR - 0.01,
    name: spec.id,
  });
}

export class EnemyManager {
  /** @param {any} bus @param {any} state @param {any} map */
  constructor(bus, state, map) {
    this.bus = bus;
    this.state = state;
    this.map = map;
    /** @type {any[]} */
    this.enemies = [];
    /** @type {any[]} */
    this.enemyOrbs = [];
    this.reset();
  }

  reset() {
    this.enemyOrbs.length = 0;
    this.enemies = ENEMY_TEMPLATES.map((spec, idx) => ({
      ...spec,
      spawnX: spec.x,
      spawnY: spec.y,
      vx: 0,
      facing: -1,
      hp: spec.maxHp,
      aiState: 'patrol',
      phase: 1,
      patrolDir: idx % 2 === 0 ? 1 : -1,
      patrolTimer: 1.5 + idx * 0.4,
      attackCd: 1.2,
      hitFlash: 0,
      stagger: 0,
      dead: false,
      respawnTimer: 0,
      animTime: idx * 0.7,
      body: buildEnemyBody(spec),
    }));
  }

  getAlive() {
    return this.enemies.filter((e) => !e.dead);
  }

  /**
   * 施加伤害到指定妖兽
   * @param {any} enemy
   * @param {number} rawDamage
   * @param {{ kind?: string, knockX?: number }} [opts]
   */
  damageEnemy(enemy, rawDamage, opts = {}) {
    if (enemy.dead) return 0;
    const dmg = Math.max(6, Math.round(rawDamage - enemy.defense * 0.35));
    enemy.hp = Math.max(0, enemy.hp - dmg);
    enemy.hitFlash = 0.18;
    enemy.stagger = enemy.isBoss ? 0.08 : 0.22;
    if (opts.knockX && !enemy.isBoss) {
      enemy.x = Math.max(496, Math.min(1896, enemy.x + opts.knockX));
    }

    this.bus.emit('combat:damage_number', {
      amount: dmg,
      x: enemy.x,
      y: enemy.y - (enemy.isBoss ? 22 : 20),
      kind: opts.kind || 'normal',
    });
    this.bus.emit('audio:play', { sound: 'hit' });

    // BOSS 半血二阶段：妖丹暴走
    if (enemy.isBoss && enemy.phase === 1 && enemy.hp > 0 && enemy.hp <= enemy.maxHp * 0.5) {
      enemy.phase = 2;
      this.bus.emit('audio:play', { sound: 'boss_roar' });
      this.bus.emit('ui:toast', {
        message: '千年墨蛟王妖丹暴走！祭坛血煞冲天，小心血煞魔珠齐射！',
        tone: 'danger', durationMs: 3800,
      });
    }

    if (enemy.hp <= 0) {
      enemy.dead = true;
      enemy.aiState = 'dead';
      enemy.respawnTimer = enemy.isBoss ? 9999 : 22;
      this.state.onEnemyKilled(enemy);
    }
    return dmg;
  }

  /**
   * 固定时间步更新妖兽 AI、骨骼动作与 BOSS 血煞魔珠
   * @param {number} dt
   * @param {{ x: number, y: number, onPlayerHit: (dmg: number, sx: number, sy: number) => void }} ctx
   */
  update(dt, ctx) {
    let bossActive = null;

    for (const e of this.enemies) {
      e.animTime += dt;
      if (e.hitFlash > 0) e.hitFlash = Math.max(0, e.hitFlash - dt);
      if (e.stagger > 0) e.stagger = Math.max(0, e.stagger - dt);
      if (e.attackCd > 0) e.attackCd = Math.max(0, e.attackCd - dt);

      if (e.dead) {
        if (!e.isBoss) {
          e.respawnTimer -= dt;
          if (e.respawnTimer <= 0) {
            e.dead = false;
            e.hp = e.maxHp;
            e.x = e.spawnX;
            e.y = e.spawnY;
            e.aiState = 'patrol';
          }
        }
        continue;
      }

      const dx = ctx.x - e.x;
      const dy = (ctx.y - 14) - (e.y - (e.isBoss ? 0 : 12));
      const dist = Math.hypot(dx, dy);

      if (e.isBoss && dist < 290) {
        bossActive = e;
      }

      if (e.stagger <= 0) {
        if (dist <= e.aggro && !this.state.player.isDead) {
          e.facing = dx >= 0 ? 1 : -1;
          if (e.isBoss) {
            // 千年墨蛟王盘旋浮空并喷吐血煞魔珠
            const targetX = Math.max(1560, Math.min(1860, ctx.x + (dx > 0 ? -74 : 74)));
            e.x += Math.sign(targetX - e.x) * Math.min(Math.abs(targetX - e.x), e.speed * dt * (e.phase === 2 ? 1.3 : 1));
            e.y = 172 + Math.sin(e.animTime * (e.phase === 2 ? 2.6 : 1.7)) * 18;
            if (e.attackCd <= 0 && dist < 240) {
              e.attackCd = e.phase === 2 ? 1.65 : 2.4;
              const shots = e.phase === 2 ? 3 : 1;
              for (let s = 0; s < shots; s++) {
                const spread = (s - (shots - 1) * 0.5) * 0.24;
                const ang = Math.atan2(dy, dx) + spread;
                this.enemyOrbs.push({
                  x: e.x + e.facing * 26,
                  y: e.y,
                  vx: Math.cos(ang) * (e.phase === 2 ? 112 : 88),
                  vy: Math.sin(ang) * (e.phase === 2 ? 112 : 88),
                  life: 3.0,
                  damage: e.attack,
                  color: e.phase === 2 ? RAMPS.goldSeal[3] : RAMPS.bloodGlow[3],
                });
              }
            }
          } else {
            // 地面妖兽追击与扑咬/重斩
            if (Math.abs(dx) > e.range * 0.85) {
              const stepX = e.facing * e.speed * dt;
              const nextX = e.x + stepX;
              // 不跨出所在安全地形范围（避开灵潭深水）
              if (nextX > 495 && nextX < 1895 && !(nextX > 1066 && nextX < 1332)) {
                e.x = nextX;
                e.aiState = 'chase';
              }
            } else if (e.attackCd <= 0) {
              e.attackCd = e.kind === 'blood_puppet' ? 1.7 : 1.35;
              e.aiState = 'attack';
              if (dist < e.range + 16) {
                ctx.onPlayerHit(e.attack, e.x, e.y - 12);
              }
            }
            const gY = this.map.groundBelow(e.x, e.y - 16, 270);
            if (Number.isFinite(gY)) e.y = gY;
          }
        } else {
          // 巡逻游弋
          e.aiState = 'patrol';
          if (e.isBoss) {
            e.x = e.spawnX + Math.sin(e.animTime * 0.65) * 42;
            e.y = e.spawnY + Math.sin(e.animTime * 1.4) * 14;
            e.facing = Math.cos(e.animTime * 0.65) >= 0 ? 1 : -1;
          } else {
            e.patrolTimer -= dt;
            if (e.patrolTimer <= 0) {
              e.patrolDir = -e.patrolDir;
              e.patrolTimer = 2.0;
            }
            const nextX = e.x + e.patrolDir * e.speed * 0.42 * dt;
            if (Math.abs(nextX - e.spawnX) < 38 && !(nextX > 1066 && nextX < 1332)) {
              e.x = nextX;
              e.facing = e.patrolDir;
            }
            const gY = this.map.groundBelow(e.x, e.y - 16, 270);
            if (Number.isFinite(gY)) e.y = gY;
          }
        }
      }

      // 驱动 PixelCore createBody 骨骼姿态
      e.body.heading = e.facing > 0 ? 0 : Math.PI;
      if (e.kind === 'ink_flood_dragon') {
        e.body.set('swim', e.animTime * (e.phase === 2 ? 1.5 : 1.0));
      } else if (e.kind === 'demon_wolf') {
        e.body.set(e.aiState === 'chase' ? 'trot' : 'walk', e.animTime * (e.aiState === 'chase' ? 1.5 : 0.9));
      } else {
        e.body.set(e.aiState === 'chase' ? 'walk' : 'stand', e.animTime);
      }
      e.body.build();
    }

    // 更新 BOSS 血煞魔珠弹道
    for (let i = this.enemyOrbs.length - 1; i >= 0; i--) {
      const orb = this.enemyOrbs[i];
      orb.x += orb.vx * dt;
      orb.y += orb.vy * dt;
      orb.life -= dt;
      if (Math.hypot(orb.x - ctx.x, orb.y - (ctx.y - 14)) < 14) {
        ctx.onPlayerHit(orb.damage, orb.x, orb.y);
        this.enemyOrbs.splice(i, 1);
        continue;
      }
      if (orb.life <= 0) this.enemyOrbs.splice(i, 1);
    }

    // 广播 BOSS 血条状态给 UI
    if (bossActive) {
      this.bus.emit('combat:boss_status', {
        active: true,
        id: bossActive.id,
        name: bossActive.name,
        title: bossActive.title,
        hp: bossActive.hp,
        maxHp: bossActive.maxHp,
        phase: bossActive.phase,
      });
    } else {
      this.bus.emit('combat:boss_status', {
        active: false, id: 'boss_dragon', name: '千年墨蛟王', title: '血色禁地霸主', hp: 0, maxHp: 960, phase: 1,
      });
    }
  }

  /**
   * 渲染全部存活妖兽、发光血瞳/妖丹、头顶像素血条与血煞魔珠
   * @param {any} r
   */
  draw(r) {
    const b = r.batch;
    const fx = r.fx;

    for (const e of this.enemies) {
      if (e.dead) continue;
      const ex = Math.round(e.x);
      const ey = Math.round(e.y);
      e.body.draw(r, ex, ey);

      // 发光血瞳 / 傀儡血核 / 墨蛟金红妖丹
      b.style(EYE_STYLE);
      if (e.kind === 'demon_wolf') {
        b.rect(ex + e.facing * 9, ey - 14, 2, 2, RAMPS.bloodGlow[3]);
      } else if (e.kind === 'blood_puppet') {
        b.rect(ex - 1, ey - 18, 3, 3, RAMPS.bloodGlow[3]);
        // 血煞巨刃
        b.rect(ex + e.facing * 6, ey - 20, 2, 13, RAMPS.bloodGlow[2]);
      } else if (e.isBoss) {
        const coreCol = e.phase === 2 ? RAMPS.goldSeal[3] : RAMPS.bloodGlow[3];
        const hx = ex + e.facing * 24;
        const hy = ey - 5;
        // 蛟龙双角（鎏金/血晶角）与发光血瞳
        b.rect(hx - e.facing * 3, hy - 8, 2, 6, RAMPS.goldSeal[3]);
        b.rect(hx - e.facing * 6, hy - 7, 2, 5, RAMPS.goldSeal[2]);
        b.rect(hx, hy, 3, 3, coreCol);
        // 龙须与妖丹光环
        fx.style(FX_ADD).line(hx + e.facing * 4, hy + 2, hx + e.facing * 11, hy + 5, 1, coreCol, 0.72);
        fx.style(FX_ADD).ring(ex, ey, e.phase === 2 ? 26 : 16, e.phase === 2 ? 2 : 1, coreCol, e.phase === 2 ? 0.58 : 0.32);
      }

      // 受击闪白
      if (e.hitFlash > 0) {
        fx.style(FX_ADD).star(ex, ey - (e.isBoss ? 0 : 12), e.isBoss ? 14 : 8, RAMPS.swordJade[4], 0.85);
      }

      // 受伤后显示简洁像素血条
      if (e.hp < e.maxHp && !e.isBoss) {
        const bw = 20;
        const bx = ex - (bw >> 1);
        const by = ey - (e.kind === 'blood_puppet' ? 35 : 24);
        b.style(BAR_STYLE);
        b.rect(bx - 1, by - 1, bw + 2, 4, INK_OUTLINE);
        b.rect(bx, by, Math.max(1, Math.round((e.hp / e.maxHp) * bw)), 2, RAMPS.bloodGlow[3]);
      }
    }

    // 血煞魔珠弹道
    for (const orb of this.enemyOrbs) {
      const ox = Math.round(orb.x);
      const oy = Math.round(orb.y);
      b.style(EYE_STYLE);
      b.rect(ox - 2, oy - 2, 5, 5, orb.color);
      fx.style(FX_ADD).ring(ox, oy, 5, 1, RAMPS.bloodGlow[2], 0.65);
    }
  }

  /**
   * 为存活 BOSS 和血煞魔珠注入动态血光
   * @param {any} r
   */
  addLights(r) {
    for (const e of this.enemies) {
      if (e.dead || !e.isBoss) continue;
      r.addLight({
        x: Math.round(e.x),
        y: Math.round(e.y),
        radius: e.phase === 2 ? 78 : 56,
        color: hexToLinear(e.phase === 2 ? 0xff783c : 0xff3b5c),
        intensity: e.phase === 2 ? 1.05 : 0.72,
        gi: 0,
      });
    }
    for (const orb of this.enemyOrbs) {
      r.addLight({
        x: Math.round(orb.x),
        y: Math.round(orb.y),
        radius: 26,
        color: hexToLinear(0xff4264),
        intensity: 0.65,
        gi: 0,
      });
    }
  }

  /** 供 PixelCore boxes() 验收追踪 */
  getBoxes() {
    const out = [];
    for (const e of this.enemies) {
      if (e.dead) continue;
      if (e.isBoss) {
        out.push({ name: 'ink_dragon', x: Math.round(e.x - 36), y: Math.round(e.y - 16), w: 72, h: 32 });
      } else {
        out.push({ name: e.id, x: Math.round(e.x - 10), y: Math.round(e.y - 26), w: 20, h: 26 });
      }
    }
    return out;
  }
}
