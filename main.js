// @ts-check
/**
 * 《凡人修仙传：青元剑诀》 — PixelCore WebGL 2 像素光影重构版主入口
 * 兼容 PixelCore 全部工具链（preview.mjs / node-run.mjs / tone.mjs / shot.mjs / round.mjs / rigid.mjs）与浏览器完整游玩。
 */
import plan from './plan.json' with { type: 'json' };
import {
  createApp, STEP, setFrame, setStyle, withUrlEnv, bakeScene, bakeSceneSteps, blockoutScene, planGrid, Z, FACE_MIN_H,
  buildPalette, registerPalette, hexToLinear,
  createTilemap, createMoverWorld, createPlatformer, createPilot, createVirtualInput, createCamera,
  createWind, createLife, createLamp, createCollider, createLightning,
} from './engine/pixelcore.js';
import { createBody } from './engine/body.js';
import { winged } from './engine/body/winged.js';
import { CROW } from './rows/winged.js';
import { createMedium } from './engine/medium.js';
import { cut } from './engine/medium/cut.js';
import { createThreads } from './engine/threads.js';
import { standing } from './engine/threads/standing.js';
import { REEDS } from './rows/threads.js';
import { createLobes } from './engine/lobes.js';
import { rise } from './engine/lobes/rise.js';
import { WOODSMOKE } from './rows/lobes.js';
import { createMarks } from './engine/marks.js';
import { falling } from './engine/marks/falling.js';

import { INK_OUTLINE, RAMPS, collectGameRamps } from './game/palette.js';
import { PALETTE as FITTED_PALETTE } from './palette.js';
import { createWorldStages } from './game/world/stages.js';
import { EventBus } from './game/core/EventBus.js';
import { GameState } from './game/core/GameState.js';
import { AudioSystem } from './game/core/AudioSystem.js';
import { resolveZoneAt, WORLD_W } from './game/world/zones.js';
import { createHanLi } from './game/entities/hanli.js';
import { EnemyManager } from './game/entities/enemies.js';
import { CombatSystem } from './game/combat/CombatSystem.js';

const [W, H] = plan.size;
const S = setFrame(W, H);
const px = S.px;
setStyle({ seed: plan.seed, outline: 'ink' });

// ---- 0. 首屏国风加载进度控制器（Node 无头环境自动静默） ------------------------------
const CAN_YIELD =
  typeof requestAnimationFrame === 'function' &&
  typeof document !== 'undefined' &&
  !(/** @type {any} */ (globalThis).__PX_NODE_RUN__);

const yieldFrame = () =>
  CAN_YIELD
    ? new Promise((resolve) => requestAnimationFrame(() => setTimeout(resolve, 0)))
    : Promise.resolve();

const loader = (() => {
  const root = typeof document !== 'undefined' ? document.getElementById('fr-loader') : null;
  const fill = typeof document !== 'undefined' ? document.getElementById('fr-loader-fill') : null;
  const stage = typeof document !== 'undefined' ? document.getElementById('fr-loader-stage') : null;
  const pct = typeof document !== 'undefined' ? document.getElementById('fr-loader-pct') : null;
  const errEl = typeof document !== 'undefined' ? document.getElementById('fr-loader-error') : null;
  let lastPct = 5;
  return {
    /** @param {number} value @param {string} label */
    set(value, label) {
      const clamped = Math.max(lastPct, Math.min(100, Math.round(value)));
      lastPct = clamped;
      if (fill) fill.style.width = `${clamped}%`;
      if (pct) pct.textContent = `${clamped}%`;
      if (stage && label) stage.textContent = label;
    },
    done() {
      this.set(100, '洞天已开，恭迎道友踏入仙途');
      if (!root || root.hidden) return;
      root.classList.add('is-done');
      setTimeout(() => { root.hidden = true; root.remove(); }, 400);
    },
    /** @param {any} err */
    fail(err) {
      if (stage) stage.textContent = '灵阵启动失败';
      if (errEl) {
        errEl.textContent = String((err && err.stack) || err);
        errEl.hidden = false;
      }
    },
  };
})();

const BAKE_STAGE_PROGRESS = /** @type {Record<string, [number, string]>} */ ({
  surface: [32, '构筑四域地形骨架…'],
  xianxia_sky: [44, '凝练宋画青绿天穹…'],
  xianxia_far: [58, '勾勒远山与浮空仙岛…'],
  xianxia_mid: [70, '渲染中景翠峦与飞瀑…'],
  xianxia_ground: [80, '雕琢玉台与血域岩层…'],
  xianxia_landmarks: [88, '铭刻宗门牌坊与聚灵阵…'],
  finish: [94, '润色法线光影与抗锯齿…'],
});

if (CAN_YIELD) {
  loader.set(10, '推演天南地脉，校准四域地形…');
  await yieldFrame();
}

// ---- 1. 场景计划、网格碰撞与宋画青绿调色板 -----------------------------------------
const B = blockoutScene(plan, { view: [W, H], figures: false });
const GRID = planGrid(plan, [W, H], { slopes: true });

// 合并 tone.mjs 真实光照拟合色板 + 四域仙侠材质色阶（≤256 色，0% 色相偏移）
const PALETTE = buildPalette({
  colors: [...FITTED_PALETTE, INK_OUTLINE, 0x7cb8bc, 0x8dc6c6, 0xa2d4d0, 0xbce0d6, 0xd4eadc, 0xe8f2dc, 0xf4faf2, 0xfcfbe8, 0xfffee8],
  ramps: collectGameRamps(),
  merge: 0.024,
});
registerPalette('fanren', PALETTE);

if (CAN_YIELD) {
  loader.set(22, '凝练 WebGL 2 延迟像素光影法阵…');
  await yieldFrame();
}

const ENV = withUrlEnv(B.stack.apply({
  ...B.env,
  palette: 'fanren',
  areas: [],
  bloom: { halo: 0, threshold: 0.76, intensity: 0.48 },
  lights: { dither: 0.01, shadowMin: 1 },
}));

const LIGHTS = B.lamps.map((l, i) => ({
  name: `lamp${i + 1}`,
  ...l,
  color: hexToLinear(l.color),
  kind: 'point',
  intensity: i === 4 ? 1.05 : i === 0 ? 0.84 : 0.72,
  soft: i === 1 || i === 3,
}));

// ---- 2. 主角尺寸、地图边界与寻路起止点 ---------------------------------------------
const AH = px(28);
const HERO_H = AH >= 20 && AH < FACE_MIN_H + 2 ? FACE_MIN_H + 2 : AH;
const END = Math.ceil(HERO_H / 2);
const MAP = createTilemap(GRID, { inset: END });
const IDLE = createVirtualInput(['left', 'right', 'up', 'down', 'jump']);

/** 查找列 x 处第一个可站立地面坐标 @param {number} x */
function standAt(x) {
  for (let e = (END >> 3) + 1, tx = Math.max(e, Math.min(GRID.w - 1 - e, x >> 3)); tx < GRID.w - e; tx++) {
    for (let ty = 1; ty < GRID.h; ty++) {
      if (GRID.kinds[ty * GRID.w + tx] === 1 && GRID.kinds[(ty - 1) * GRID.w + tx] === 0) {
        return [tx * 8 + 4, ty * 8];
      }
    }
  }
  return [x, GRID.pxH - 32];
}

// ---- 3. 核心游戏仿真与修仙总控 -----------------------------------------------------
const bus = new EventBus();
const state = new GameState(bus);
const audio = new AudioSystem();
bus.on('audio:play', ({ sound }) => audio.play(sound));

let lifeStats = () => /** @type {any} */ (null);
/** @type {any} */
let activeSim = null;

/**
 * 构建可完整重置的确定性游戏仿真状态
 * @param {any} app
 */
function createSim(app) {
  const seed = app.seed;
  const demo = !!app.param('demo', false);
  const [sx, sy] = standAt(B.start[0]);
  const goal = GRID.pxW - px(140); // 血色禁地祭坛核心

  const cam = createCamera({ viewW: W, viewH: H, seed });
  const hanli = createHanLi({ heroH: HERO_H, map: MAP, viewH: H });
  const enemies = new EnemyManager(bus, state, MAP);

  // 远景丹顶灵鹤（createBody winged，盘旋在 mid 景深层）
  const crane1 = createBody({
    built: winged(),
    row: [CROW, { colors: { coat: RAMPS.craneWhite, bill: RAMPS.goldSeal } }],
    size: 24,
    outline: INK_OUTLINE,
    z: 0.62,
    name: 'crane1',
  });
  const crane2 = createBody({
    built: winged(),
    row: [CROW, { colors: { coat: RAMPS.craneWhite, bill: RAMPS.goldSeal } }],
    size: 18,
    outline: INK_OUTLINE,
    z: 0.63,
    name: 'crane2',
  });

  const sim = {
    cam, goal, demo, done: false, stuck: 0, ticks: 0, elapsed: 0, facing: 1,
    world: /** @type {any} */ (null),
    ctl: /** @type {any} */ (null),
    pilot: /** @type {any} */ (null),
    life: /** @type {any} */ (null),
    wind: /** @type {any} */ (null),
    pond: /** @type {any} */ (null),
    lightning: /** @type {any} */ (null),
    combat: /** @type {any} */ (null),
    liveEnv: ENV,
    /** 键盘扩展按键状态（御剑飞行/技能/打坐/掌天瓶/突破） */
    extraKeys: new Set(),

    reset() {
      sim.done = false;
      sim.stuck = 0;
      sim.ticks = 0;
      sim.elapsed = 0;
      sim.facing = 1;
      state.reset();
      enemies.reset();

      sim.world = createMoverWorld(MAP);
      sim.ctl = createPlatformer(sim.world, sx - 4, sy - 16, {
        onEvent: (/** @type {string} */ type, /** @type {any} */ e) => app.events.emit(type, e),
      });

      // 自动演示路径：自黄枫谷主峰玉台一路东进，跨越青竹灵林与碧波灵潭踏石，直抵血色禁地祭坛
      sim.pilot = createPilot(
        sim.ctl,
        [
          { to: 320 },
          { wait: 0.35 },
          { to: 650 },
          { to: 1030 },
          { to: 1375 },
          { to: goal },
        ],
        { onEvent: (/** @type {string} */ type) => { if (type === 'stuck') sim.stuck++; } }
      );

      hanli.reset(sim.ctl.anim.x, sim.ctl.anim.y, 1);

      // 统一风场与生态总管（草竹、云海、飞瀑水雾、灵潭镜水、花粉落叶、天雷、灯笼同源联动）
      sim.wind = createWind({ x: S.len(9), gust: S.len(14), seed });
      ENV.areas.length = 0;
      sim.life = createLife({
        wind: sim.wind,
        events: app.events,
        collider: createCollider({ tilemap: MAP }),
        view: [W, H],
        seed,
        layers: B.stack,
      });

      // 1. 五处宗门与秘境点光源灯笼
      for (const [i, l] of B.lamps.entries()) {
        const plane = B.stack.planes.find((p) => p.name === l.layer);
        const { name, color, intensity, soft } = LIGHTS[i];
        sim.life.add(createLamp({
          x: l.x, y: l.y, color, intensity, soft, radius: l.radius,
          model: i === 0 || i === 4 ? 'flame' : 'steady',
          important: i === 0, name,
          ...(plane ? { plane } : {}),
        }));
      }

      // 2. 碧波灵潭交互水面（实时倒影 + 焦散光网 + 涟漪浪花）
      sim.pond = sim.life.add(createMedium({
        way: cut({ edge: [1064, 240, 270], depth: 26, mirror: true, net: true, foam: true, swell: { high: 1.4, len: 76 } }),
        colors: RAMPS.pondWater,
      }));

      // 3. 青竹灵林与灵潭岸边随风摇曳的灵草芦苇（玩家走过会自动分拨）
      sim.life.add(createThreads({
        held: standing({ edge: [490, 238, 95] }),
        row: REEDS,
        colors: RAMPS.bamboo,
        z: Z.ACTOR + 0.01,
      }));
      sim.life.add(createThreads({
        held: standing({ edge: [830, 238, 120] }),
        row: REEDS,
        colors: RAMPS.bamboo,
        z: Z.ACTOR + 0.01,
      }));
      sim.life.add(createThreads({
        held: standing({ edge: [992, 238, 66] }),
        row: REEDS,
        colors: RAMPS.bamboo,
        z: Z.ACTOR + 0.01,
      }));

      // 4. 黄枫谷聚灵阵香烟袅袅 + 碧波灵潭飞瀑水雾 + 血色祭坛煞气升腾
      sim.life.add(createLobes({
        moves: rise({ from: [168, 234], len: 24 }),
        row: WOODSMOKE,
        colors: [RAMPS.cloudMist[3], RAMPS.cloudMist[2], RAMPS.cloudMist[1]],
        z: Z.PROP - 0.01,
      }));
      sim.life.add(createLobes({
        moves: rise({ from: [1124, 236], len: 36 }),
        row: WOODSMOKE,
        colors: [RAMPS.cloudMist[3], RAMPS.pondWater[4], RAMPS.pondWater[3]],
        z: Z.PROP - 0.01,
      }));
      sim.life.add(createLobes({
        moves: rise({ from: [1720, 214], len: 42 }),
        row: WOODSMOKE,
        colors: [RAMPS.bloodGlow[3], RAMPS.bloodGlow[1], RAMPS.bloodBasalt[2]],
        z: Z.PROP - 0.01,
      }));

      // 6. 满山飘落的金枫落叶与灵气微尘
      sim.life.add(createMarks({
        go: falling({ count: 22, speed: 14, angle: 18 }),
        colors: [RAMPS.mapleGold[3], RAMPS.swordJade[3], RAMPS.mapleGold[2]],
      }));

      // 7. 辟邪神雷 & 九霄雷劫闪电套件（与 ENV 联动，劈落时提亮全场天象）
      sim.lightning = sim.life.add(createLightning({
        env: ENV,
        from: [120, 12],
        to: 230,
        every: 0,
        colors: RAMPS.thunderGold,
        flash: 0.55,
      }));
      sim.liveEnv = sim.lightning.env || ENV;

      sim.combat = new CombatSystem({ bus, state, enemies, lightning: sim.lightning });

      cam.setScene({ pxW: GRID.pxW, pxH: GRID.pxH });
      cam.snap(sim.ctl.body);
    },

    /** 切换御剑飞行 */
    toggleFlight() {
      if (state.player.isDead) return false;
      if (!state.player.isFlying && state.player.mp < 12) {
        bus.emit('ui:toast', { message: '法力不足，难以催动御剑飞行！', tone: 'warning' });
        return false;
      }
      state.player.isFlying = !state.player.isFlying;
      if (state.player.isFlying) state.player.isMeditating = false;
      bus.emit('cultivation:flight_toggle', { active: state.player.isFlying });
      bus.emit('audio:play', { sound: 'dash' });
      return state.player.isFlying;
    },

    /** 切换打坐吐纳 */
    toggleMeditation() {
      if (state.player.isDead || state.player.isFlying) return false;
      state.player.isMeditating = !state.player.isMeditating;
      bus.emit('cultivation:meditate_toggle', { active: state.player.isMeditating });
      bus.emit('audio:play', { sound: 'shield' });
      return state.player.isMeditating;
    },

    /** @param {string} skillId */
    triggerSkill(skillId) {
      const A = sim.ctl.anim;
      return sim.combat.triggerSkill(skillId, { x: A.x, y: A.y, facing: sim.facing });
    },

    useGreenBottle() {
      const A = sim.ctl.anim;
      return sim.combat.useGreenBottle({ x: A.x, y: A.y });
    },

    attemptBreakthrough() {
      return sim.combat.attemptBreakthrough();
    },

    interact() {
      const A = sim.ctl.anim;
      return sim.combat.interact({ x: A.x, y: A.y });
    },

    /**
     * 固定 1/60s 物理与战斗步进
     * @param {number} dt
     * @param {any} input
     */
    step(dt, input) {
      const { world, ctl, pilot, life, wind, combat } = sim;
      sim.ticks++;
      sim.elapsed += dt;
      state.tick(dt);
      world.update(dt);

      const useInput = demo ? pilot.input : input;

      if (demo) {
        pilot.update(dt);
        // 演示模式下自动采摘附近灵草并御剑斩妖，展现完整玩法循环
        const A0 = ctl.anim;
        const near = combat.getNearestInteractable({ x: A0.x, y: A0.y });
        if (near && near.type === 'herb') combat.interact({ x: A0.x, y: A0.y });
        const nearEnemy = enemies.getAlive().find((e) => Math.abs(e.x - A0.x) < 120);
        if (nearEnemy) {
          sim.facing = nearEnemy.x >= A0.x ? 1 : -1;
          if (state.canCastSkill('flying_swords').ok) {
            combat.triggerSkill('flying_swords', { x: A0.x, y: A0.y, facing: sim.facing });
          } else if (Math.abs(nearEnemy.x - A0.x) < 48 && state.canCastSkill('sword_slash').ok) {
            combat.triggerSkill('sword_slash', { x: A0.x, y: A0.y, facing: sim.facing });
          }
        }
      }

      // 神风闪避高速突进覆盖
      if (combat.dashTimer > 0) {
        ctl.body.x = Math.max(END, Math.min(WORLD_W - END - 8, ctl.body.x + sim.facing * 220 * dt));
      }

      // 御剑飞行模式：自由浮空控制（W/Space 上升，S/Ctrl 下降，A/D 疾飞）
      if (state.player.isFlying && !demo) {
        const flySpeed = 135;
        let dx = 0, dy = 0;
        if (useInput.held?.('left') || sim.extraKeys.has('KeyA') || sim.extraKeys.has('ArrowLeft')) dx -= 1;
        if (useInput.held?.('right') || sim.extraKeys.has('KeyD') || sim.extraKeys.has('ArrowRight')) dx += 1;
        if (useInput.held?.('up') || useInput.held?.('jump') || sim.extraKeys.has('KeyW') || sim.extraKeys.has('Space')) dy -= 1;
        if (useInput.held?.('down') || sim.extraKeys.has('KeyS') || sim.extraKeys.has('ControlLeft')) dy += 1;
        if (dx !== 0) sim.facing = dx > 0 ? 1 : -1;
        ctl.body.x = Math.max(END, Math.min(WORLD_W - END - 8, ctl.body.x + dx * flySpeed * dt));
        ctl.body.y = Math.max(26, Math.min(218, ctl.body.y + dy * 105 * dt));
        ctl.anim.x = ctl.body.x + 4;
        ctl.anim.y = ctl.body.y + 16;
        ctl.anim.vx = dx * flySpeed;
        ctl.anim.vy = dy * 105;
        ctl.anim.facing = sim.facing;
        ctl.anim.grounded = false;
        ctl.anim.state = 'jump';
      } else {
        // 常规地面跑跳与坡道物理（若正在打坐则移动即取消打坐）
        if (state.player.isMeditating && (useInput.held?.('left') || useInput.held?.('right') || useInput.held?.('jump'))) {
          state.player.isMeditating = false;
          bus.emit('cultivation:meditate_toggle', { active: false });
        }
        ctl.update(dt, useInput);
        if (Math.abs(ctl.anim.vx) > 2) {
          sim.facing = ctl.anim.vx > 0 ? 1 : -1;
        }
      }

      if (ctl.body.y > GRID.pxH + px(40)) {
        ctl.body.x = sx - 4;
        ctl.body.y = sy - 16;
      }
      if (ctl.anim.x >= goal) sim.done = true;

      // 更新区域与最近交互点
      const zone = resolveZoneAt(ctl.anim.x);
      state.setCurrentZone(zone);
      state.player.nearestInteractable = combat.getNearestInteractable({ x: ctl.anim.x, y: ctl.anim.y });

      // 若踏入碧波灵潭水面则激起涟漪水花
      if (sim.pond && ctl.anim.x > 1068 && ctl.anim.x < 1330 && ctl.anim.y >= 232 && Math.abs(ctl.anim.vx) > 6) {
        sim.pond.touch(ctl.anim.x, 240, 48);
      }

      hanli.update(dt, ctl.anim, wind.sample);

      // 更新妖兽 AI 与战斗系统
      enemies.update(dt, {
        x: ctl.anim.x,
        y: ctl.anim.y,
        onPlayerHit: (rawDmg) => {
          if (combat.invulnTimer > 0) return;
          const res = state.applyDamageToPlayer(rawDmg);
          if (res.hpLost > 0) {
            bus.emit('combat:damage_number', { amount: res.hpLost, x: ctl.anim.x, y: ctl.anim.y - 24, kind: 'player_hurt' });
          }
        },
      });
      combat.update(dt, { x: ctl.anim.x, y: ctl.anim.y });

      // 推进灵鹤盘旋动画（基于确定性 elapsed 时间）
      crane1.heading = 0;
      crane1.set('soar', sim.elapsed);
      crane1.build();
      crane2.heading = Math.PI;
      crane2.set('soar', sim.elapsed + 1.4);
      crane2.build();

      life.actor(ctl.body, ctl.anim.vx, ctl.anim.vy);
      life.update(dt, cam);
      cam.update(dt, ctl.body);
    },

    /** @param {any} r */
    render(r) {
      // 远中景盘旋丹顶灵鹤（在主场景之前绘制）
      const c1x = Math.round(((sim.elapsed * 22 + 120) % (WORLD_W + 80)) - 40);
      const c1y = Math.round(52 + Math.sin(sim.elapsed * 1.1) * 8);
      const c2x = Math.round(WORLD_W - ((sim.elapsed * 18 + 380) % (WORLD_W + 80)) + 40);
      const c2y = Math.round(74 + Math.cos(sim.elapsed * 0.9) * 7);
      crane1.draw(r, c1x, c1y);
      crane2.draw(r, c2x, c2y);

      sim.life.draw(r.batch, 0, r.camera);
      sim.combat.draw(r, sim.ticks);
      enemies.draw(r);
      hanli.draw(r, {
        player: state.player,
        ticks: sim.ticks,
        facing: sim.facing,
        swordsHidden: sim.combat.swordsLaunchedTimer > 0,
        slashTimer: sim.combat.slashTimer,
      });
      sim.life.draw(r.batch, 1);
      sim.life.drawFx(r.fx);

      // 全部场景灯笼 + 主角灵光 + 法宝动态光 + BOSS 妖丹光
      sim.life.lights(r);
      hanli.addLight(r, state.player);
      sim.combat.addLights(r);
      enemies.addLights(r);
      sim.life.areas(sim.liveEnv);
    },
  };

  sim.reset();
  return sim;
}

// ---- 4. PixelCore 场景注册与启动 ----------------------------------------------------
/** @param {any} app */
function level(app) {
  const sunDir = B.env.sun?.dir ?? [-0.53, 0.85];
  const stages = createWorldStages({ sunDir, seed: B.seed, stack: B.stack });
  const sim = createSim(app);
  activeSim = sim;
  lifeStats = () => sim.life.stats;

  const bakeOpts = {
    grid: GRID,
    layers: B.stack.layers,
    stages,
    view: [W, H],
    size: B.size,
    seed: B.seed,
  };

  /** @param {any} baked */
  const applyBaked = (baked) => {
    app.renderer.setEnvironment(sim.liveEnv);
    app.renderer.preloadPalette('fanren');
    app.setLayers(baked);
  };

  return {
    camera: sim.cam,
    enter() {
      if (!CAN_YIELD) {
        applyBaked(bakeScene(bakeOpts));
        return;
      }
      return (async () => {
        loader.set(28, '构筑四域地形骨架…');
        await yieldFrame();
        const it = bakeSceneSteps({ ...bakeOpts, budgetMs: 16 });
        let finishNotified = false;
        let lastYieldAt = performance.now();
        for (;;) {
          const step = it.next(true);
          if (step.done) {
            loader.set(95, '上传四域像素缓冲与法线贴图…');
            await yieldFrame();
            applyBaked(step.value);
            return;
          }
          if (typeof step.value === 'string') {
            const nextMap = /** @type {Record<string, [number, string]>} */ ({
              xianxia_sky: BAKE_STAGE_PROGRESS.xianxia_far,
              xianxia_far: BAKE_STAGE_PROGRESS.xianxia_mid,
              xianxia_mid: BAKE_STAGE_PROGRESS.xianxia_ground,
              xianxia_ground: BAKE_STAGE_PROGRESS.xianxia_landmarks,
              xianxia_landmarks: BAKE_STAGE_PROGRESS.finish,
            });
            const nextInfo = nextMap[step.value] ?? BAKE_STAGE_PROGRESS[step.value];
            if (nextInfo) loader.set(nextInfo[0], nextInfo[1]);
            if (step.value === 'xianxia_landmarks') finishNotified = true;
            lastYieldAt = performance.now();
            await yieldFrame();
          } else {
            const nowMs = performance.now();
            if (!finishNotified && nowMs - lastYieldAt > 40) {
              loader.set(36, '凝练宋画青绿天穹…');
            }
            if (nowMs - lastYieldAt >= 16) {
              lastYieldAt = nowMs;
              await yieldFrame();
            }
          }
        }
      })();
    },
    /** @param {number} dt */
    update(dt) {
      sim.step(dt, app.input);
    },
    /** 确定性回放：供 shot.mjs --t 与 record.mjs 使用 @param {number} t */
    time(t) {
      sim.reset();
      for (let i = 0, n = Math.round(t / STEP); i < n; i++) {
        sim.step(STEP, IDLE);
      }
    },
    /** @param {any} r */
    render(r) {
      sim.render(r);
    },
    /** 像素原生微型 HUD（在 --hud 录屏与纯像素模式中可见） @param {any} ui */
    drawUi(ui) {
      const p = state.player;
      const bw = 64;
      // 左上角极简像素气血 / 法力 / 修为条
      ui.rect(6, 6, bw + 2, 5, INK_OUTLINE);
      ui.rect(7, 7, Math.max(1, Math.round((p.hp / p.maxHp) * bw)), 3, RAMPS.bloodGlow[3]);
      ui.rect(6, 12, bw + 2, 4, INK_OUTLINE);
      ui.rect(7, 13, Math.max(1, Math.round((p.mp / p.maxMp) * bw)), 2, RAMPS.shieldCyan[2]);
      ui.rect(6, 17, bw + 2, 4, INK_OUTLINE);
      ui.rect(7, 18, Math.max(1, Math.round(Math.min(1, p.qi / p.maxQi) * bw)), 2, RAMPS.swordJade[3]);
    },
    inspect() {
      const A = sim.ctl.anim;
      return {
        x: Math.round(A.x),
        y: Math.round(A.y),
        vx: Math.round(A.vx),
        vy: Math.round(A.vy),
        grounded: !!A.grounded,
        state: A.state,
        zone: state.player.currentZoneId,
        realm: state.player.realmName,
        hp: Math.round(state.player.hp),
        qi: Math.round(state.player.qi),
        herbs: state.player.totalHerbsCollected,
        kills: state.player.kills,
        camX: Math.round(sim.cam.x),
        goal: sim.goal,
        done: sim.done,
        stuck: sim.stuck,
        warnings: [...B.warnings, ...sim.life.warnings],
        lamps: LIGHTS.length,
        regions: B.regions.length,
        life: { ...sim.life.stats },
      };
    },
    boxes() {
      const A = sim.ctl.anim;
      return [
        {
          name: 'hanli',
          role: 'hero',
          hero: true,
          state: A.state,
          x: Math.round(A.x - px(8)),
          y: Math.round(A.y - HERO_H - 2),
          w: px(16),
          h: HERO_H + 2,
        },
        ...sim.enemies?.getBoxes?.() ?? [],
      ];
    },
  };
}

const canvas = /** @type {HTMLCanvasElement} */ (document.getElementById('view'));
let app;
try {
  app = await createApp({
    canvas,
    width: W,
    height: H,
    seed: B.seed,
    scenes: { level },
    initial: 'level',
    input: { preset: 'platformer' },
    rendererOptions: {
      depth: B.stack.depth,
      ...(ENV.shafts ? {} : { passes: { shafts: false } }),
    },
    audio: { manifest: {}, storageKey: 'fanren.audio' },
  });
} catch (err) {
  loader.fail(err);
  throw err;
}

const page = /** @type {any} */ (globalThis).__px;
if (page) {
  page.life = () => lifeStats();
  page.lights = () => LIGHTS;
}

// ---- 5. 浏览器交互键盘绑定与国风 HUD 挂载（Node 无头环境自动跳过） -------------------
if (
  typeof window !== 'undefined' &&
  typeof HTMLElement !== 'undefined' &&
  typeof document !== 'undefined' &&
  document.getElementById('hud-root') instanceof HTMLElement
) {
  window.addEventListener('keydown', (e) => {
    if (!activeSim) return;
    audio.unlock();
    activeSim.extraKeys.add(e.code);
    if (e.repeat) return;
    switch (e.code) {
      case 'KeyJ': activeSim.triggerSkill('sword_slash'); break;
      case 'KeyK': case 'ShiftLeft': case 'ShiftRight': activeSim.triggerSkill('dash'); break;
      case 'Digit1': activeSim.triggerSkill('flying_swords'); break;
      case 'Digit2': activeSim.triggerSkill('gold_seal'); break;
      case 'Digit3': activeSim.triggerSkill('sword_shield'); break;
      case 'Digit4': activeSim.triggerSkill('spirit_thunder'); break;
      case 'KeyR': activeSim.triggerSkill('sword_array'); break;
      case 'KeyF': activeSim.toggleFlight(); break;
      case 'KeyC': activeSim.toggleMeditation(); break;
      case 'KeyE': activeSim.interact(); break;
      case 'KeyG': activeSim.useGreenBottle(); break;
      case 'KeyB': activeSim.attemptBreakthrough(); break;
      case 'KeyM': state.player.muted = audio.toggleMute(); bus.emit('state:changed', { reason: 'mute' }); break;
    }
  });
  window.addEventListener('keyup', (e) => {
    if (activeSim) activeSim.extraKeys.delete(e.code);
  });
  canvas.addEventListener('mousedown', (e) => {
    if (!activeSim) return;
    audio.unlock();
    if (e.button === 0) activeSim.triggerSkill('sword_slash');
    else if (e.button === 2) activeSim.triggerSkill('dash');
  });
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());

  // 挂载国风仙侠叠加 HUD（自动检测 ?demo=1 / webdriver 不遮挡截图）
  loader.set(98, '唤醒神识，挂载国风道途界碑…');
  const { mountHudOverlay } = await import('./game/ui/HudOverlay.js');
  mountHudOverlay({
    root: /** @type {HTMLElement} */ (document.getElementById('hud-root')),
    bus,
    state,
    audio,
    getSim: () => activeSim,
  });

  // 暴露调试/验收 API
  /** @type {any} */ (window).__FANREN_DEBUG__ = {
    getState: () => ({
      ...state.player,
      x: activeSim ? Math.round(activeSim.ctl.anim.x) : 0,
      y: activeSim ? Math.round(activeSim.ctl.anim.y) : 0,
      activeQuest: state.getActiveQuest()?.title ?? null,
    }),
    triggerSkill: (/** @type {string} */ id) => activeSim?.triggerSkill(id) ?? false,
    toggleFlight: () => activeSim?.toggleFlight() ?? false,
    toggleMeditation: () => activeSim?.toggleMeditation() ?? false,
    useGreenBottle: () => activeSim?.useGreenBottle() ?? false,
    attemptBreakthrough: () => activeSim?.attemptBreakthrough() ?? false,
    interact: () => activeSim?.interact() ?? false,
    grantQi: (/** @type {number} */ n) => state.addQi(n, '调试赐予'),
    restartGame: () => activeSim?.reset(),
  };
}

app.start();
loader.done();
if (typeof canvas.focus === 'function') canvas.focus();
