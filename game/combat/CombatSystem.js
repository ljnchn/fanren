// @ts-check
/**
 * 七大法宝神通、掌天瓶催熟、灵草采集与九霄雷劫系统（结合 PixelCore createLightning + 动态光源）
 */
import { Z, makeStyle, hexToLinear } from '../../engine/pixelcore.js';
import { RAMPS } from '../palette.js';
import { createInitialHerbs, LANDMARKS } from '../world/zones.js';

const EMIS_STYLE = makeStyle({ z: Z.HERO - 0.02, occ: 0, outline: null, shade: 'flat', emis: 122, emisGI: 0 });
const GOLD_STYLE = makeStyle({ z: Z.HERO - 0.02, occ: 0, outline: null, shade: 'flat', emis: 112, emisGI: 0 });
const FX_ADD = { blend: 'add', lit: false, gain: 1, z: 0, on: null };
const FX_ALPHA = { blend: 'alpha', lit: false, gain: 1, z: 0, on: null };

const TRIBULATION_DURATION = 3.2;
const TRIBULATION_STRIKES = [0.45, 1.2, 1.95, 2.7];

export class CombatSystem {
  /** @param {{ bus: any, state: any, enemies: any, lightning: any }} cfg */
  constructor(cfg) {
    this.bus = cfg.bus;
    this.state = cfg.state;
    this.enemies = cfg.enemies;
    this.lightning = cfg.lightning;

    /** @type {any[]} */
    this.herbs = createInitialHerbs();
    /** @type {any[]} */
    this.flyingSwords = [];
    /** @type {any[]} */
    this.goldSeals = [];
    /** @type {any[]} */
    this.swordArrays = [];
    /** @type {any[]} */
    this.slashes = [];

    this.slashTimer = 0;
    this.combo = 0;
    this.comboReset = 0;
    this.dashTimer = 0;
    this.dashDir = 1;
    this.invulnTimer = 0;
    this.swordsLaunchedTimer = 0;
    this.tribulationTimer = 0;
    this.tribulationStrikesFired = [false, false, false, false];
    this.tribulationIntensity = 0;
    this.steleRead = false;
  }

  reset() {
    this.herbs = createInitialHerbs();
    this.flyingSwords.length = 0;
    this.goldSeals.length = 0;
    this.swordArrays.length = 0;
    this.slashes.length = 0;
    this.slashTimer = 0;
    this.combo = 0;
    this.comboReset = 0;
    this.dashTimer = 0;
    this.invulnTimer = 0;
    this.swordsLaunchedTimer = 0;
    this.tribulationTimer = 0;
    this.tribulationStrikesFired = [false, false, false, false];
    this.tribulationIntensity = 0;
    this.steleRead = false;
  }

  /**
   * 释放七大法宝神通
   * @param {string} skillId
   * @param {{ x: number, y: number, facing: number }} playerPos
   */
  triggerSkill(skillId, playerPos) {
    if (!this.state.consumeSkill(skillId)) return false;
    const atk = this.state.player.attack;
    const { x, y, facing } = playerPos;
    const cy = y - 14;

    switch (skillId) {
      case 'sword_slash': {
        this.combo = (this.combo % 3) + 1;
        this.comboReset = 1.2;
        this.slashTimer = 0.22;
        this.bus.emit('audio:play', { sound: 'sword_slash' });
        this.slashes.push({
          x: x + facing * 14, y: cy, vx: facing * 160, life: 0.24, maxLife: 0.24, facing,
          color: this.combo === 3 ? RAMPS.goldSeal[3] : RAMPS.swordJade[3],
        });
        const mult = this.combo === 3 ? 1.45 : 1.0;
        for (const e of this.enemies.getAlive()) {
          const dx = e.x - x;
          const dy = (e.y - 12) - cy;
          if (Math.hypot(dx, dy) < 52 && (dx * facing >= -12 || Math.abs(dx) < 20)) {
            this.enemies.damageEnemy(e, atk * mult, { kind: this.combo === 3 ? 'crit' : 'normal', knockX: facing * 10 });
          }
        }
        return true;
      }

      case 'dash': {
        this.dashTimer = 0.22;
        this.dashDir = facing;
        this.invulnTimer = 0.42;
        this.bus.emit('audio:play', { sound: 'dash' });
        return true;
      }

      case 'flying_swords': {
        this.swordsLaunchedTimer = 1.1;
        this.bus.emit('audio:play', { sound: 'flying_sword' });
        const count = Math.min(10, Math.max(3, Math.floor(this.state.player.flyingSwordCap / 3) + 2));
        const targets = this.enemies.getAlive().sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y));
        for (let i = 0; i < count; i++) {
          const target = targets.length ? targets[i % targets.length] : null;
          const spreadY = (i - (count - 1) * 0.5) * 4;
          this.flyingSwords.push({
            x: x + facing * 6,
            y: cy + spreadY,
            vx: facing * 185,
            vy: spreadY * 4,
            target,
            damage: Math.round(atk * 0.72),
            life: 1.5,
          });
        }
        return true;
      }

      case 'gold_seal': {
        this.bus.emit('audio:play', { sound: 'gold_seal' });
        const tx = Math.max(24, Math.min(1896, x + facing * 48));
        this.goldSeals.push({
          x: tx, y: Math.max(30, y - 92), targetY: y - 4, vy: 280, hit: false, life: 0.75, damage: Math.round(atk * 2.1),
        });
        return true;
      }

      case 'sword_shield': {
        this.bus.emit('audio:play', { sound: 'shield' });
        const shieldVal = Math.round(this.state.player.maxHp * 0.42);
        this.state.addShield(shieldVal);
        this.state.restoreMp(18);
        this.bus.emit('combat:damage_number', { amount: shieldVal, x, y: y - 26, kind: 'shield', label: `剑盾 +${shieldVal}` });
        return true;
      }

      case 'spirit_thunder': {
        this.bus.emit('audio:play', { sound: 'thunder' });
        const targets = this.enemies.getAlive()
          .filter((e) => Math.abs(e.x - x) < 190)
          .sort((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x))
          .slice(0, 3);
        const strikePoints = targets.length ? targets.map((t) => ({ x: t.x, y: t.y - 10, enemy: t })) : [{ x: x + facing * 68, y: y - 8, enemy: null }];
        for (const sp of strikePoints) {
          if (this.lightning) {
            this.lightning.strike({ from: { x: sp.x + 8, y: 12 }, to: { x: sp.x, y: sp.y }, hold: 0.42 });
          }
          if (sp.enemy) {
            this.enemies.damageEnemy(sp.enemy, atk * 2.6, { kind: 'thunder', knockX: facing * 14 });
          }
        }
        return true;
      }

      case 'sword_array': {
        this.bus.emit('audio:play', { sound: 'sword_array' });
        const cx = Math.max(40, Math.min(1880, x + facing * 56));
        this.swordArrays.push({
          x: cx, y: y - 4, radius: 52, life: 4.0, tickCd: 0, damage: Math.round(atk * 0.65),
        });
        return true;
      }
      default:
        return false;
    }
  }

  /**
   * 催动掌天瓶绿液（优先催熟附近灵草，否则直接凝练修为）
   * @param {{ x: number, y: number }} pos
   */
  useGreenBottle(pos) {
    const check = this.state.canUseGreenBottle();
    if (!check.ok) {
      this.bus.emit('ui:toast', { message: check.reason, tone: 'warning' });
      return false;
    }
    const nearHerb = this.herbs.find((h) => !h.collected && !h.isMatured && Math.abs(h.x - pos.x) < 76);
    if (!this.state.consumeGreenBottleCharge(50)) return false;

    if (nearHerb) {
      nearHerb.isMatured = true;
      nearHerb.ageYears = 1000;
      this.bus.emit('cultivation:herb_matured', { herb: nearHerb });
      this.bus.emit('ui:toast', { message: `掌天瓶绿液催熟【${nearHerb.name}】为千年灵药！按 [E] 采摘！`, tone: 'success' });
    } else {
      const qiGain = 85 + this.state.player.realmIndex * 28;
      this.state.addQi(qiGain, '掌天瓶绿液');
      this.state.restoreMp(50);
      this.bus.emit('combat:damage_number', { amount: qiGain, x: pos.x, y: pos.y - 26, kind: 'qi', label: `绿液修为 +${qiGain}` });
      this.bus.emit('ui:toast', { message: `炼化掌天瓶一滴绿液，修为 +${qiGain}！`, tone: 'success' });
    }
    return true;
  }

  /**
   * 尝试突破境界 / 引动九霄雷劫
   */
  attemptBreakthrough() {
    const check = this.state.canAttemptBreakthrough();
    if (!check.ok) {
      if (check.reason) this.bus.emit('ui:toast', { message: check.reason, tone: 'warning' });
      return false;
    }
    if (check.needsTribulation) {
      const target = this.state.beginTribulation();
      if (!target) return false;
      this.tribulationTimer = 0.001;
      this.tribulationStrikesFired = [false, false, false, false];
      this.bus.emit('audio:play', { sound: 'thunder' });
      return true;
    }
    return !!this.state.completeBreakthrough(false);
  }

  /**
   * 查找附近最近交互点（灵草 / 八卦聚灵阵 / 传功石碑 / 血色祭坛）
   * @param {{ x: number, y: number }} pos
   */
  getNearestInteractable(pos) {
    /** @type {any} */
    let best = null;
    let bestDist = 42;
    for (const h of this.herbs) {
      if (h.collected) continue;
      const d = Math.hypot(h.x - pos.x, h.y - pos.y);
      if (d < bestDist) {
        bestDist = d;
        best = { id: h.id, type: 'herb', name: h.name, prompt: `[E] 采摘${h.isMatured ? '千年·' : ''}${h.name}`, x: h.x, y: h.y, distance: d, ref: h };
      }
    }
    for (const lm of [LANDMARKS.altar, LANDMARKS.stele, LANDMARKS.bloodAltar]) {
      const d = Math.hypot(lm.x - pos.x, lm.y - pos.y);
      if (d < bestDist) {
        bestDist = d;
        best = { ...lm, distance: d };
      }
    }
    return best;
  }

  /**
   * 执行 E 键交互
   * @param {{ x: number, y: number }} pos
   */
  interact(pos) {
    const target = this.getNearestInteractable(pos);
    if (!target) {
      this.bus.emit('ui:toast', { message: '附近暂无可采集灵草或宗门地标。', tone: 'info', durationMs: 1400 });
      return false;
    }
    if (target.type === 'herb' && target.ref) {
      target.ref.collected = true;
      target.ref.respawnTimer = 32;
      this.state.onHerbCollected(target.ref);
      return true;
    }
    if (target.type === 'altar') {
      this.state.player.isMeditating = true;
      this.state.addQi(35, '八卦聚灵阵');
      this.bus.emit('audio:play', { sound: 'shield' });
      this.bus.emit('ui:toast', { message: '盘坐八卦聚灵阵中，天地灵气滚滚入体（修为 +35）！', tone: 'success' });
      return true;
    }
    if (target.type === 'stele') {
      const qiGain = this.steleRead ? 25 : 75;
      this.steleRead = true;
      this.state.addQi(qiGain, '参悟青元剑诀碑');
      this.bus.emit('audio:play', { sound: 'breakthrough' });
      this.bus.emit('ui:toast', { message: `参悟《青元剑诀》传功石碑，剑意大进（修为 +${qiGain}）！`, tone: 'realm' });
      return true;
    }
    if (target.type === 'spirit_vein') {
      this.state.addQi(40, '镇压血色祭坛');
      this.bus.emit('ui:toast', { message: '以青元剑意镇压血煞禁制，修为 +40！', tone: 'success' });
      return true;
    }
    return false;
  }

  /**
   * 固定时间步推进技能弹道、灵草刷新与九霄雷劫天象
   * @param {number} dt
   * @param {{ x: number, y: number }} playerPos
   */
  update(dt, playerPos) {
    if (this.slashTimer > 0) this.slashTimer = Math.max(0, this.slashTimer - dt);
    if (this.comboReset > 0) {
      this.comboReset = Math.max(0, this.comboReset - dt);
      if (this.comboReset === 0) this.combo = 0;
    }
    if (this.dashTimer > 0) this.dashTimer = Math.max(0, this.dashTimer - dt);
    if (this.invulnTimer > 0) this.invulnTimer = Math.max(0, this.invulnTimer - dt);
    if (this.swordsLaunchedTimer > 0) this.swordsLaunchedTimer = Math.max(0, this.swordsLaunchedTimer - dt);

    // 灵草重生计时
    for (const h of this.herbs) {
      if (h.collected) {
        h.respawnTimer -= dt;
        if (h.respawnTimer <= 0) {
          h.collected = false;
          h.isMatured = false;
        }
      }
    }

    // 剑气波
    for (let i = this.slashes.length - 1; i >= 0; i--) {
      const s = this.slashes[i];
      s.x += s.vx * dt;
      s.life -= dt;
      if (s.life <= 0) this.slashes.splice(i, 1);
    }

    // 青竹蜂云剑追踪飞剑
    for (let i = this.flyingSwords.length - 1; i >= 0; i--) {
      const sw = this.flyingSwords[i];
      sw.life -= dt;
      if (sw.target && !sw.target.dead) {
        const dx = sw.target.x - sw.x;
        const dy = (sw.target.y - 12) - sw.y;
        const dist = Math.hypot(dx, dy) || 1;
        sw.vx += (dx / dist) * 520 * dt;
        sw.vy += (dy / dist) * 520 * dt;
        const spd = Math.hypot(sw.vx, sw.vy) || 1;
        sw.vx = (sw.vx / spd) * 210;
        sw.vy = (sw.vy / spd) * 210;
      }
      sw.x += sw.vx * dt;
      sw.y += sw.vy * dt;

      let hit = false;
      for (const e of this.enemies.getAlive()) {
        if (Math.hypot(e.x - sw.x, (e.y - 12) - sw.y) < (e.isBoss ? 26 : 16)) {
          this.enemies.damageEnemy(e, sw.damage, { kind: 'normal', knockX: Math.sign(sw.vx) * 6 });
          hit = true;
          break;
        }
      }
      if (hit || sw.life <= 0) this.flyingSwords.splice(i, 1);
    }

    // 符宝·金光砖坠落镇压
    for (let i = this.goldSeals.length - 1; i >= 0; i--) {
      const g = this.goldSeals[i];
      if (!g.hit) {
        g.y += g.vy * dt;
        if (g.y >= g.targetY) {
          g.y = g.targetY;
          g.hit = true;
          for (const e of this.enemies.getAlive()) {
            if (Math.abs(e.x - g.x) < 48) {
              this.enemies.damageEnemy(e, g.damage, { kind: 'crit', knockX: Math.sign(e.x - g.x || 1) * 16 });
            }
          }
        }
      } else {
        g.life -= dt;
        if (g.life <= 0) this.goldSeals.splice(i, 1);
      }
    }

    // 大庚剑阵持续绞杀
    for (let i = this.swordArrays.length - 1; i >= 0; i--) {
      const arr = this.swordArrays[i];
      arr.life -= dt;
      arr.tickCd -= dt;
      if (arr.tickCd <= 0) {
        arr.tickCd = 0.42;
        for (const e of this.enemies.getAlive()) {
          if (Math.abs(e.x - arr.x) < arr.radius + 14) {
            this.enemies.damageEnemy(e, arr.damage, { kind: 'thunder' });
          }
        }
      }
      if (arr.life <= 0) this.swordArrays.splice(i, 1);
    }

    // 九霄雷劫四重天雷演出
    if (this.tribulationTimer > 0) {
      this.tribulationTimer += dt;
      this.tribulationIntensity = Math.min(1, this.tribulationIntensity + dt * 2.2);
      for (let i = 0; i < TRIBULATION_STRIKES.length; i++) {
        if (!this.tribulationStrikesFired[i] && this.tribulationTimer >= TRIBULATION_STRIKES[i]) {
          this.tribulationStrikesFired[i] = true;
          if (this.lightning) {
            this.lightning.strike({ from: { x: playerPos.x + (i - 1.5) * 8, y: 10 }, to: { x: playerPos.x, y: playerPos.y - 14 }, hold: 0.45 });
          }
          this.bus.emit('audio:play', { sound: 'thunder' });
          this.bus.emit('ui:toast', { message: `第 ${i + 1} 重九霄天雷劈落！稳住道心！`, tone: 'realm', durationMs: 1200 });
        }
      }
      if (this.tribulationTimer >= TRIBULATION_DURATION) {
        this.tribulationTimer = 0;
        this.state.completeBreakthrough(true);
      }
    } else if (this.tribulationIntensity > 0) {
      this.tribulationIntensity = Math.max(0, this.tribulationIntensity - dt * 1.4);
    }
  }

  /**
   * 渲染天地灵草与全部法宝技能像素特效
   * @param {any} r
   * @param {number} ticks
   */
  draw(r, ticks) {
    const b = r.batch;
    const fx = r.fx;

    // 1. 天地灵草（微发光像素灵株 + 催熟后金色灵环）
    for (let i = 0; i < this.herbs.length; i++) {
      const h = this.herbs[i];
      if (h.collected) continue;
      const hx = Math.round(h.x);
      const hy = Math.round(h.y);
      const bob = (((ticks + i * 19) >> 4) & 1) ? -1 : 0;
      const col = h.isMatured
        ? RAMPS.goldSeal[3]
        : h.type === 'lingzhi' ? RAMPS.bloodGlow[3]
        : h.type === 'tianling' ? RAMPS.goldSeal[2]
        : RAMPS.swordJade[3];

      b.style(EMIS_STYLE);
      b.rect(hx - 1, hy - 6, 2, 6, RAMPS.bamboo[3]);
      b.rect(hx - 3, hy - 8 + bob, 6, 3, col);
      b.rect(hx - 1, hy - 10 + bob, 2, 2, RAMPS.swordJade[4]);
      if (h.isMatured) {
        fx.style(FX_ADD).ring(hx, hy - 6, 7 + (((ticks >> 3) & 1) ? 1 : 0), 1, RAMPS.goldSeal[3], 0.72);
      }
    }

    // 2. 青竹剑气波
    for (const s of this.slashes) {
      const sx = Math.round(s.x);
      const sy = Math.round(s.y);
      fx.style(FX_ADD).line(sx - s.facing * 5, sy - 10, sx + s.facing * 5, sy + 10, 3, s.color, 0.85);
      fx.style(FX_ADD).line(sx - s.facing * 3, sy - 8, sx + s.facing * 3, sy + 8, 1, RAMPS.swordJade[4], 0.95);
    }

    // 3. 青竹蜂云剑飞剑
    b.style(EMIS_STYLE);
    for (const sw of this.flyingSwords) {
      const sx = Math.round(sw.x);
      const sy = Math.round(sw.y);
      b.rect(sx - 3, sy - 1, 7, 2, RAMPS.swordJade[3]);
      b.rect(sx + (sw.vx >= 0 ? 4 : -4), sy, 2, 1, RAMPS.swordJade[4]);
      fx.style(FX_ADD).line(sx, sy, Math.round(sx - sw.vx * 0.05), Math.round(sy - sw.vy * 0.05), 1, RAMPS.swordJade[2], 0.65);
    }

    // 4. 符宝·金光砖
    b.style(GOLD_STYLE);
    for (const g of this.goldSeals) {
      const gx = Math.round(g.x);
      const gy = Math.round(g.y);
      b.rect(gx - 12, gy - 14, 24, 14, RAMPS.goldSeal[2]);
      b.rect(gx - 10, gy - 12, 20, 10, RAMPS.goldSeal[3]);
      b.rect(gx - 4, gy - 9, 8, 4, RAMPS.goldSeal[4]);
      if (g.hit) {
        fx.style(FX_ADD).ring(gx, gy - 2, 18 + Math.round((0.75 - g.life) * 24), 2, RAMPS.goldSeal[3], 0.68);
      }
    }

    // 5. 大庚剑阵（万千金色剑柱与旋转阵纹）
    for (const arr of this.swordArrays) {
      const ax = Math.round(arr.x);
      const ay = Math.round(arr.y);
      fx.style(FX_ALPHA).ring(ax, ay - 6, arr.radius, 2, RAMPS.goldSeal[2], 0.45);
      for (let k = 0; k < 6; k++) {
        const ang = ticks * 0.09 + (k * Math.PI * 2) / 6;
        const bx = Math.round(ax + Math.cos(ang) * (arr.radius * 0.72));
        fx.style(FX_ADD).line(bx, ay - 54, bx, ay, 2, k % 2 === 0 ? RAMPS.goldSeal[3] : RAMPS.swordJade[3], 0.75);
      }
    }
  }

  /**
   * 为飞行中的青竹蜂云剑、金光砖、大庚剑阵注入真实点光源
   * @param {any} r
   */
  addLights(r) {
    if (this.flyingSwords.length > 0) {
      const s = this.flyingSwords[0];
      r.addLight({ x: Math.round(s.x), y: Math.round(s.y), radius: 34, color: hexToLinear(0x5ef0b4), intensity: 0.75, gi: 0 });
    }
    for (const g of this.goldSeals) {
      r.addLight({ x: Math.round(g.x), y: Math.round(g.y - 6), radius: 56, color: hexToLinear(0xffd452), intensity: 1.0, gi: 0 });
    }
    for (const arr of this.swordArrays) {
      r.addLight({ x: Math.round(arr.x), y: Math.round(arr.y - 16), radius: 74, color: hexToLinear(0xffdf68), intensity: 1.05, gi: 0 });
    }
  }
}
