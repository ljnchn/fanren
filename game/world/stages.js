// @ts-check
/**
 * 《凡人修仙传：青元剑诀》四重深度平面像素场景烘焙阶段
 * 遵循 PixelCore 六大家族（PLANE / SHAPE / FORM / MATERIAL / LIGHT / MOTION）与十大法则：
 * - sky: 宋画青绿仙侠晨空渐变与远日霞晕
 * - far (depth 0.85): 喀斯特远山群峰、三座浮空仙山（含楼阁剪影与云瀑）及静止云海基底 + bakeRim 刚性轮廓光
 * - mid (depth 0.50): 青翠中景山脊、远景翠竹林坡、灵潭高崖飞瀑岩壁与血域暗峦 + bakeRim 刚性受光面
 * - play (depth 0.00): 四大秘境分层岩层/白玉地面、宗门牌坊、八卦聚灵阵、传功石碑、观星亭、黄枫古树、青竹灵林、碧波灵潭水底、血色禁地断柱与祭坛 + bakeOcclusion 接触阴影
 */
import {
  Z, OCC_CAST, OCC_COVER,
  shapeRect, shapePoly, shapeEllipse, shapeBar, shapeEdge, shapeMask, shapeFn, shapeBlob,
  formFlat, formPlane, formRound, formRelief, formRidged,
  patternOf, paintSurface, bakeRim, bakeOcclusion,
} from '../../engine/pixelcore.js';
import { paintLobes } from '../../engine/lobes.js';
import { heaped } from '../../engine/lobes/heaped.js';
import { RAMPS } from '../palette.js';

/** @param {any} P @param {any} sh @param {'sphere'|'dome'|'cylinder'|'cylinderX'|'cone'} of @param {any} mat @param {any} opts */
const paintRound = (P, sh, of, mat, opts) => paintSurface(P, sh, formRound({ of, box: [sh.x, sh.y, sh.w, sh.h] }), mat, opts);

/**
 * 构建全部自定义 PixelCore 烘焙 Stage
 * @param {{ sunDir: [number, number], seed: number, stack: any }} cfg
 */
export function createWorldStages(cfg) {
  const { sunDir, seed, stack } = cfg;

  /**
   * Stage 1: 天空穹顶与远日云霞（sky 层）
   */
  const skyStage = {
    name: 'xianxia_sky',
    /** @param {any} ctx */
    paint(ctx) {
      const P = ctx.layers.sky;
      if (!P) return;
      const w = P.w, h = P.h;
      // 柔和宋画青绿渐变天幕（上：玉青，中：浅碧，下：晨曦淡金）
      const bands = [
        [0.00, 0.20, 0x7cb8bc],
        [0.20, 0.38, 0x8dc6c6],
        [0.38, 0.56, 0xa2d4d0],
        [0.56, 0.72, 0xbce0d6],
        [0.72, 0.86, 0xd4eadc],
        [0.86, 1.00, 0xe8f2dc],
      ];
      for (const [y0f, y1f, col] of bands) {
        const y0 = Math.round(y0f * h);
        const y1 = Math.round(y1f * h);
        paintSurface(
          P,
          shapeRect(0, y0, w, Math.max(1, y1 - y0)),
          formFlat(),
          { ramp: [col], body: 0, occ: 0, light: { unlit: true } },
          { z: 0.99, ztest: false }
        );
      }
      // 远景晨阳（位于左上方，温润双层日晕）
      const sx = Math.round(w * 0.14);
      const sy = Math.round(h * 0.16);
      paintSurface(
        P,
        shapeEllipse(sx, sy, 18, 18),
        formFlat(),
        { ramp: [0xe4f2de, 0xf2f8e4, 0xfcfbe8], body: 1, occ: 0, light: { unlit: true } },
        { z: 0.99, ztest: false }
      );
      paintSurface(
        P,
        shapeEllipse(sx, sy, 9, 9),
        formFlat(),
        { ramp: [0xfaf8dc, 0xfffee8], body: 1, occ: 0, emis: 72, light: { unlit: true } },
        { z: 0.99, ztest: false }
      );
      // 全宽柔和晨曦高空流云（避免左右边界裁剪）
      paintLobes(P, {
        laid: heaped({ cover: 0.22 }),
        box: [0, Math.round(h * 0.05), w, Math.round(h * 0.18)],
        colors: [0xf4faf2, 0xd8ece4, 0xb6d6d2],
        sun: { dir: sunDir },
        seed: seed + 17,
        depth: 0.98,
      });
    },
  };

  /**
   * Stage 2: 远景喀斯特仙山群峰 + 三座浮空仙山（far 层，刚性光照）
   */
  const farStage = {
    name: 'xianxia_far',
    /** @param {any} ctx */
    paint(ctx) {
      const P = ctx.layers.far;
      if (!P) return;
      const w = P.w, h = P.h;
      const farZ = stack?.planes?.find((/** @type {any} */ p) => p.name === 'far')?.z ?? 0.94;

      // 远山峰峦轮廓（跨整个 far 层宽度，平滑喀斯特仙山走势）
      const peakPts = [];
      const steps = 32;
      for (let i = 0; i <= steps; i++) {
        const u = i / steps;
        const x = Math.round(u * w);
        const ridge =
          0.46
          - 0.12 * Math.abs(Math.sin(u * Math.PI * 5.2 + 0.4))
          - 0.06 * Math.sin(u * Math.PI * 11.5 + 1.2)
          - 0.03 * Math.cos(u * Math.PI * 3.0);
        peakPts.push(x, Math.round(h * Math.max(0.26, Math.min(0.64, ridge))));
      }
      peakPts.push(w, h, 0, h);

      const farShape = shapeEdge(shapePoly(peakPts), { kind: 'wobble', amp: 2, cell: 14, seed: seed + 21 });
      paintSurface(
        P,
        farShape,
        formRelief({ shape: farShape, round: 16, bumps: [[0.02, 18], [0.04, 9]], seed: seed + 22 }),
        { ramp: RAMPS.farPeak, body: 1, wear: 0.12, occ: 0, seed: seed + 23 },
        { z: farZ }
      );

      // 三座浮空仙山（有机尖岩浮岛 + 苍翠峰顶 + 飞檐小亭 + 垂落仙瀑）
      const islands = [
        { cx: Math.round(w * 0.25), cy: Math.round(h * 0.22), rx: 28, ry: 22 },
        { cx: Math.round(w * 0.57), cy: Math.round(h * 0.19), rx: 32, ry: 24 },
        { cx: Math.round(w * 0.84), cy: Math.round(h * 0.23), rx: 26, ry: 20 },
      ];
      for (let i = 0; i < islands.length; i++) {
        const isl = islands[i];
        const bodyPoly = shapeEdge(
          shapePoly([
            isl.cx - isl.rx, isl.cy + 1,
            isl.cx - Math.round(isl.rx * 0.72), isl.cy - 4,
            isl.cx + Math.round(isl.rx * 0.68), isl.cy - 3,
            isl.cx + isl.rx, isl.cy + 2,
            isl.cx + Math.round(isl.rx * 0.56), isl.cy + Math.round(isl.ry * 0.58),
            isl.cx + Math.round(isl.rx * 0.16), isl.cy + Math.round(isl.ry * 0.92),
            isl.cx - Math.round(isl.rx * 0.08), isl.cy + isl.ry + 8,
            isl.cx - Math.round(isl.rx * 0.48), isl.cy + Math.round(isl.ry * 0.62),
          ]),
          { kind: 'chip', amp: 2, cell: 6, seed: seed + 40 + i }
        );
        paintSurface(
          P,
          bodyPoly,
          formRelief({ shape: bodyPoly, round: 8, bumps: [[0.04, 8]], seed: seed + 50 + i }),
          { ramp: RAMPS.farPeak, body: 1, wear: 0.16, occ: 0 },
          { z: farZ - 0.02 }
        );
        // 浮岛顶部青苔草坪与微型松冠
        const topMoss = shapeEllipse(isl.cx, isl.cy - 3, Math.round(isl.rx * 0.75), 4);
        paintSurface(P, topMoss, formPlane({ pitch: 55 }), { ramp: RAMPS.midRidge, body: 3, occ: 0 }, { z: farZ - 0.024 });
        // 垂落云海的细白灵瀑丝带
        paintSurface(
          P,
          shapeRect(isl.cx + Math.round(isl.rx * 0.28), isl.cy, 3, isl.ry + 18),
          formFlat(),
          { ramp: [0xcce8e4, 0xeef8f4], body: 1, emis: 22, occ: 0 },
          { z: farZ - 0.022 }
        );
        // 浮空山顶飞檐亭台
        const roof = shapePoly([
          isl.cx - 12, isl.cy - 8,
          isl.cx, isl.cy - 15,
          isl.cx + 12, isl.cy - 8,
        ]);
        paintSurface(P, roof, formPlane({ pitch: 48 }), { ramp: RAMPS.roofTile, body: 3, occ: 0 }, { z: farZ - 0.03 });
        paintSurface(P, shapeRect(isl.cx - 6, isl.cy - 8, 12, 4), formFlat(), { ramp: RAMPS.jadeStone, body: 3, occ: 0 }, { z: farZ - 0.026 });
      }

      // 远景云海腰带（柔和清亮，自然承托浮空仙山）
      paintLobes(P, {
        laid: heaped({ cover: 0.44 }),
        box: [0, Math.round(h * 0.56), w, Math.round(h * 0.24)],
        colors: [0xe6f4ec, 0xc4e0da, 0x9ec4c0],
        sun: { dir: sunDir },
        seed: seed + 61,
        depth: farZ - 0.01,
      });

      // 刚性日光轮廓（背景层不依赖屏幕，符合 rigid 规则）
      bakeRim(P, { dir: sunDir, color: 0xeef6e4, width: 1, flank: 5, steps: 2 });
    },
  };

  /**
   * Stage 3: 中景宋画青绿沉静山脊、灵潭瀑布崖与血色黑峰（mid 层，70% 沉静留白承托主角）
   */
  const midStage = {
    name: 'xianxia_mid',
    /** @param {any} ctx */
    paint(ctx) {
      const P = ctx.layers.mid;
      if (!P) return;
      const w = P.w, h = P.h;
      const midZ = stack?.planes?.find((/** @type {any} */ p) => p.name === 'mid')?.z ?? 0.676;

      // 连续柔和中景山岭（无杂乱石块纹理，保持 70% 沉静青绿体面，让前排主角与亭台脱颖而出）
      const pts = [];
      const steps = 36;
      for (let i = 0; i <= steps; i++) {
        const u = i / steps;
        const x = Math.round(u * w);
        const yNorm =
          0.59
          - 0.09 * Math.abs(Math.cos(u * Math.PI * 5.5 + 0.3))
          - 0.04 * Math.sin(u * Math.PI * 11.0);
        pts.push(x, Math.round(h * Math.max(0.42, Math.min(0.74, yNorm))));
      }
      pts.push(w, h, 0, h);

      const westRidge = shapeEdge(shapePoly(pts), { kind: 'wobble', amp: 2, cell: 12, seed: seed + 71 });
      paintSurface(
        P,
        westRidge,
        formRelief({ shape: westRidge, round: 14, bumps: [[0.016, 18], [0.032, 9]], seed: seed + 72 }),
        { ramp: RAMPS.midRidge, body: 1, wear: 0.14, occ: 0 },
        { z: midZ }
      );

      // 二层近坡（稍深一层青黛缓坡，增加山峦纵深层次而不喧宾夺主）
      const subPts = [];
      for (let i = 0; i <= steps; i++) {
        const u = i / steps;
        const x = Math.round(u * w);
        const yNorm = 0.72 - 0.05 * Math.sin(u * Math.PI * 7.0 + 1.1) - 0.03 * Math.cos(u * Math.PI * 13.0);
        subPts.push(x, Math.round(h * yNorm));
      }
      subPts.push(w, h, 0, h);
      const subRidge = shapeEdge(shapePoly(subPts), { kind: 'wobble', amp: 2, cell: 10, seed: seed + 75 });
      paintSurface(
        P,
        subRidge,
        formRelief({ shape: subRidge, round: 10, bumps: [[0.014, 14]], seed: seed + 76 }),
        { ramp: RAMPS.midRidge, body: 0, wear: 0.10, occ: 0 },
        { z: midZ - 0.015 }
      );

      // 东侧血色禁地远峦覆层（0.72..1.0 w）
      const bloodHill = shapeEdge(
        shapePoly([
          Math.round(w * 0.72), h,
          Math.round(w * 0.76), Math.round(h * 0.52),
          Math.round(w * 0.84), Math.round(h * 0.40),
          Math.round(w * 0.92), Math.round(h * 0.46),
          w, Math.round(h * 0.38),
          w, h,
        ]),
        { kind: 'chip', amp: 2, cell: 9, seed: seed + 79 }
      );
      paintSurface(
        P,
        bloodHill,
        formRelief({ shape: bloodHill, round: 11, bumps: [[0.025, 14]], seed: seed + 80 }),
        { ramp: RAMPS.bloodBasalt, body: 2, wear: 0.20, occ: 0 },
        { z: midZ - 0.025 }
      );

      // 中景瀑布悬崖（对应碧波灵潭区间 ~0.57 w）
      const cliffX = Math.round(w * 0.57);
      const cliffShape = shapeEdge(
        shapePoly([
          cliffX - 38, h,
          cliffX - 32, Math.round(h * 0.44),
          cliffX + 26, Math.round(h * 0.42),
          cliffX + 42, h,
        ]),
        { kind: 'chip', amp: 2, cell: 8, seed: seed + 85 }
      );
      paintSurface(
        P,
        cliffShape,
        formRelief({ shape: cliffShape, round: 9, bumps: [[0.032, 12]], seed: seed + 86 }),
        { ramp: RAMPS.pondStone, body: 1, pattern: patternOf('courses', { cell: [18, 7], seed: seed + 87 }), wear: 0.24, occ: 0 },
        { z: midZ - 0.03 }
      );
      // 悬崖飞瀑水幕（微发光白碧水帘）
      const fallShape = shapeRect(cliffX - 8, Math.round(h * 0.46), 16, Math.round(h * 0.48));
      paintSurface(
        P,
        fallShape,
        formPlane({ pitch: 12 }),
        { ramp: RAMPS.pondWater, body: 3, pattern: patternOf('streaks', { cell: [4, 16], seed: seed + 88 }), emis: 30, occ: 0 },
        { z: midZ - 0.04 }
      );

      bakeRim(P, { dir: sunDir, color: 0xf4ecd0, width: 1, flank: 4, steps: 2 });
    },
  };

  /**
   * Stage 4: 主游戏层地形地层（依据碰撞网格绘制四域不同地貌岩层与受光顶沿）
   */
  const groundStage = {
    name: 'xianxia_ground',
    /** @param {any} ctx */
    paint(ctx) {
      const P = ctx.layers.surface;
      const s = ctx.surface;
      if (!P || !s) return;
      const W = s.w, H = s.h;

      /** 按四大秘境 X 区间分别刷入白玉/青苔/灵潭青石/血色玄武岩地层 */
      const zones = [
        { x0: 0,    x1: 480,  ramp: RAMPS.jadeStone,   body: 2, topBody: 3, cell: [28, 6], gloss: 0.18 },
        { x0: 480,  x1: 960,  ramp: RAMPS.mossEarth,   body: 2, topBody: 3, cell: [24, 6], gloss: 0.05 },
        { x0: 960,  x1: 1440, ramp: RAMPS.pondStone,   body: 2, topBody: 3, cell: [22, 6], gloss: 0.14 },
        { x0: 1440, x1: 1920, ramp: RAMPS.bloodBasalt, body: 2, topBody: 3, cell: [24, 6], gloss: 0.08 },
      ];

      for (let zi = 0; zi < zones.length; zi++) {
        const zc = zones[zi];
        const bodyMask = shapeFn(zc.x0, 0, zc.x1 - zc.x0, H, (x, y) => (s.solid[y * W + x] ? 1 : 0));
        const crustMask = shapeFn(zc.x0, 0, zc.x1 - zc.x0, H, (x, y) => (s.solid[y * W + x] && s.up[y * W + x] <= 3 ? 1 : 0));

        paintSurface(P, bodyMask,
          formRelief({ surface: s, round: 7, bumps: [[0.03, 9], [0.06, 4]], seed: seed + 110 + zi }),
          {
            ramp: zc.ramp,
            body: zc.body,
            pattern: patternOf('courses', { cell: zc.cell, seed: seed + 120 + zi }),
            wear: 0.34,
            light: { gloss: zc.gloss },
            occ: 255,
            seed: seed + 130 + zi,
          },
          { z: Z.SURFACE }
        );
        // 顶部 3px 迎光踏面（pitch 60° 面朝天空受日光）
        paintSurface(
          P,
          crustMask,
          formPlane({ pitch: 60 }),
          { ramp: zc.ramp, body: zc.topBody, light: { gloss: zc.gloss + 0.08 }, occ: 255 },
          { z: Z.SURFACE, ztest: false }
        );
      }

      // 碧波灵潭深水盆地底岩（水面下方，为倒影提供清透底色）
      paintSurface(
        P,
        shapeRect(1062, 238, 274, 22),
        formFlat(),
        { ramp: RAMPS.pondWater, body: 1, pattern: patternOf('courses', { cell: [20, 5], seed: seed + 140 }), occ: 0 },
        { z: Z.WALL }
      );
    },
  };

  /**
   * Stage 5: 四大秘境地标建筑、竹林与祭坛（全部使用真实法线、倾斜屋面、圆柱与受光遮挡）
   */
  const landmarksStage = {
    name: 'xianxia_landmarks',
    /** @param {any} ctx */
    paint(ctx) {
      const P = ctx.layers.surface;
      if (!P) return;
      const groundY = 238;

      // ---------- 1. 黄枫谷主峰玉台 (x: 0..480) ----------
      // 1a. 宗门白玉飞檐牌坊 (x: 24..108)
      const archX = 66;
      // 两根圆柱白玉柱
      for (const px of [archX - 28, archX + 22]) {
        paintRound(P, shapeRect(px, groundY - 62, 8, 62), 'cylinder',
          { ramp: RAMPS.jadeStone, body: 2, pattern: patternOf('courses', { cell: [8, 10], seed: seed + 201 }), occ: OCC_CAST },
          { z: Z.PROP }
        );
        // 柱础石座
        paintSurface(P, shapeRect(px - 3, groundY - 7, 14, 7),
          formPlane({ pitch: 42 }),
          { ramp: RAMPS.jadeStone, body: 3, occ: OCC_CAST },
          { z: Z.PROP - 0.01 }
        );
      }
      // 牌坊朱漆横梁与匾额
      paintSurface(
        P,
        shapeRect(archX - 34, groundY - 56, 70, 9),
        formPlane({ pitch: 18 }),
        { ramp: RAMPS.lacquerWood, body: 2, occ: OCC_CAST },
        { z: Z.PROP - 0.01 }
      );
      // 牌坊飞檐瓦顶（倾斜 formPlane + 瓦片纹理）
      const archRoof = shapePoly([
        archX - 44, groundY - 55,
        archX - 30, groundY - 70,
        archX + 32, groundY - 70,
        archX + 46, groundY - 55,
      ]);
      paintSurface(
        P,
        archRoof,
        formRidged(formPlane({ pitch: 52, origin: [archX, groundY - 62] }), { period: 5 }),
        { ramp: RAMPS.roofTile, body: 2, pattern: patternOf('tiles', { cell: [7, 5], seed: seed + 204 }), light: { gloss: 0.3 }, occ: OCC_COVER },
        { z: Z.PROP - 0.02 }
      );
      // 牌坊金匾点缀
      paintSurface(
        P,
        shapeRect(archX - 11, groundY - 55, 22, 7),
        formFlat(),
        { ramp: RAMPS.goldSeal, body: 2, emis: 42, occ: 0 },
        { z: Z.PROP - 0.025 }
      );

      // 1b. 八卦聚灵阵盘 (x: 132..204，位于地面表层发光玉纹)
      paintSurface(
        P,
        shapeRect(136, groundY - 3, 64, 5),
        formPlane({ pitch: 72 }),
        { ramp: RAMPS.jadeStone, body: 3, light: { gloss: 0.25 }, occ: 0 },
        { z: Z.SURFACE - 0.005, ztest: false }
      );
      paintSurface(
        P,
        shapeRect(148, groundY - 2, 40, 2),
        formFlat(),
        { ramp: RAMPS.swordJade, body: 3, emis: 105, occ: 0 },
        { z: Z.SURFACE - 0.008, ztest: false }
      );

      // 1c. 青元剑诀传功石碑 (x: 214..234)
      const steleX = 224;
      paintSurface(
        P,
        shapeRect(steleX - 10, groundY - 6, 20, 6),
        formPlane({ pitch: 44 }),
        { ramp: RAMPS.jadeStone, body: 2, occ: OCC_CAST },
        { z: Z.PROP }
      );
      const steleShape = shapeEdge(shapeRect(steleX - 7, groundY - 40, 14, 34), { kind: 'chip', amp: 1, cell: 7, seed: seed + 210 });
      paintSurface(
        P,
        steleShape,
        formRelief({ shape: steleShape, round: 4, bumps: [[0.06, 5]], seed: seed + 211 }),
        { ramp: RAMPS.pondStone, body: 2, wear: 0.25, occ: OCC_CAST },
        { z: Z.PROP }
      );
      // 石碑青元剑意发光符文（小面积精准自发光，符合 Law 8）
      paintSurface(
        P,
        shapeRect(steleX - 2, groundY - 32, 4, 18),
        formFlat(),
        { ramp: RAMPS.swordJade, body: 3, emis: 112, occ: 0 },
        { z: Z.PROP - 0.01 }
      );

      // 1d. 观星亭 Stargazing Pavilion (x: 262..378，开幕主景地标)
      const pavX = 320;
      // 玉石台基
      paintSurface(
        P,
        shapeRect(pavX - 52, groundY - 9, 104, 9),
        formPlane({ pitch: 45 }),
        { ramp: RAMPS.jadeStone, body: 2, pattern: patternOf('courses', { cell: [16, 4], seed: seed + 220 }), occ: OCC_CAST },
        { z: Z.PROP }
      );
      // 四根朱漆圆柱
      for (const cx of [pavX - 42, pavX - 16, pavX + 16, pavX + 42]) {
        paintRound(P, shapeRect(cx - 3, groundY - 58, 6, 49), 'cylinder',
          { ramp: RAMPS.lacquerWood, body: 2, occ: 0 },
          { z: Z.PROP }
        );
      }
      // 亭内栏杆
      paintSurface(P, shapeRect(pavX - 42, groundY - 22, 84, 4),
        formPlane({ pitch: 25 }),
        { ramp: RAMPS.lacquerWood, body: 3, occ: 0 },
        { z: Z.PROP - 0.005 }
      );
      // 亭中悬垂暖灯灯笼（与 plan.json 中的暖色灯源对齐！）
      paintSurface(
        P,
        shapeRect(pavX - 1, groundY - 60, 2, 8),
        formFlat(),
        { ramp: RAMPS.lacquerWood, body: 1, occ: 0 },
        { z: Z.PROP - 0.01 }
      );
      paintRound(P, shapeEllipse(pavX, groundY - 47, 5, 6), 'sphere',
        { ramp: RAMPS.goldSeal, body: 3, emis: 118, occ: 0 },
        { z: Z.PROP - 0.02 }
      );
      // 下层重檐瓦顶（宽大飞檐 + 倾斜受光屋面）
      const pavRoof1 = shapePoly([
        pavX - 60, groundY - 56,
        pavX - 38, groundY - 76,
        pavX + 38, groundY - 76,
        pavX + 60, groundY - 56,
      ]);
      paintSurface(P, pavRoof1,
        formRidged(formPlane({ pitch: 52, origin: [pavX, groundY - 66] }), { period: 5 }),
        { ramp: RAMPS.roofTile, body: 2, pattern: patternOf('tiles', { cell: [7, 5], seed: seed + 225 }), light: { gloss: 0.32 }, occ: OCC_COVER },
        { z: Z.PROP - 0.02 }
      );
      // 上层宝顶攒尖顶
      const pavRoof2 = shapePoly([
        pavX - 34, groundY - 76,
        pavX, groundY - 96,
        pavX + 34, groundY - 76,
      ]);
      paintSurface(
        P,
        pavRoof2,
        formRidged(formPlane({ pitch: 56, origin: [pavX, groundY - 84] }), { period: 4 }),
        { ramp: RAMPS.roofTile, body: 3, pattern: patternOf('tiles', { cell: [6, 4], seed: seed + 226 }), light: { gloss: 0.35 }, occ: OCC_COVER },
        { z: Z.PROP - 0.025 }
      );
      // 鎏金宝顶
      paintRound(P, shapeEllipse(pavX, groundY - 98, 3, 4), 'sphere',
        { ramp: RAMPS.goldSeal, body: 3, light: { gloss: 0.6 }, occ: 0 },
        { z: Z.PROP - 0.03 }
      );

      // 1e. 黄枫谷标志性古黄枫树（斜倚古干 + 层叠金枫叶冠）
      paintXianxiaTree(P, 422, groundY, 64, RAMPS.lacquerWood, RAMPS.mapleGold, seed + 230);

      // ---------- 2. 青竹灵林 (x: 480..960) ----------
      // 成片错落有致的受光翠竹林（不同粗细、高度、节间距，无重复贴图）
      const bambooCols = [
        { x: 504, h: 118, w: 4, z: Z.WALL },
        { x: 526, h: 136, w: 5, z: Z.PROP + 0.03 },
        { x: 558, h: 108, w: 4, z: Z.WALL },
        { x: 586, h: 144, w: 5, z: Z.PROP + 0.02 },
        { x: 618, h: 126, w: 4, z: Z.WALL },
        { x: 668, h: 138, w: 5, z: Z.PROP + 0.03 },
        { x: 702, h: 116, w: 4, z: Z.WALL },
        { x: 734, h: 146, w: 5, z: Z.PROP + 0.02 },
        { x: 816, h: 134, w: 5, z: Z.PROP + 0.03 },
        { x: 852, h: 122, w: 4, z: Z.WALL },
        { x: 888, h: 142, w: 5, z: Z.PROP + 0.02 },
        { x: 928, h: 112, w: 4, z: Z.WALL },
      ];
      for (let i = 0; i < bambooCols.length; i++) {
        const bc = bambooCols[i];
        const baseY = bc.x >= 576 && bc.x <= 728 ? groundY - 8 : groundY;
        const stalk = shapeRect(bc.x, baseY - bc.h, bc.w, bc.h);
        paintRound(P, stalk, 'cylinder',
          { ramp: RAMPS.bamboo, body: i % 2 === 0 ? 2 : 1, pattern: patternOf('courses', { cell: [bc.w, 14], seed: seed + 250 + i }), occ: 0 },
          { z: bc.z }
        );
        // 顶部摇曳竹叶团块
        const crown = shapeBlob(bc.x + 2, baseY - bc.h + 10, 22 + (i % 3) * 6, 12 + (i % 2) * 4, { amp: 0.3, lobes: 6, seed: seed + 260 + i });
        paintRound(P, crown, 'dome',
          { ramp: RAMPS.bamboo, body: 2, pattern: patternOf('clumps', { cell: [7, 5], seed: seed + 270 + i }), occ: 0 },
          { z: bc.z - 0.01 }
        );
      }

      // 林间石灯笼（x: 652）
      drawStoneLantern(P, 652, groundY - 8, seed + 280);

      // ---------- 3. 碧波灵潭 (x: 960..1440) ----------
      // 岸边碧玉石灯笼与青松
      drawStoneLantern(P, 1020, groundY, seed + 290);
      drawStoneLantern(P, 1368, groundY, seed + 291);
      paintXianxiaTree(P, 984, groundY, 58, RAMPS.pondStone, RAMPS.bamboo, seed + 295);

      // ---------- 4. 血色禁地祭坛 (x: 1440..1920) ----------
      // 四根残破玄黑血纹石柱（真实圆柱法线 + cast: form 投影）
      const pillars = [
        { x: 1482, h: 68, y: groundY },
        { x: 1564, h: 52, y: groundY },
        { x: 1646, h: 74, y: groundY - 8 },
        { x: 1812, h: 62, y: groundY - 8 },
      ];
      for (let i = 0; i < pillars.length; i++) {
        const pl = pillars[i];
        const pShape = shapeEdge(shapeRect(pl.x - 7, pl.y - pl.h, 14, pl.h), { kind: 'chip', amp: 2, cell: 8, seed: seed + 300 + i });
        paintRound(P, pShape, 'cylinder',
          { ramp: RAMPS.bloodBasalt, body: 2, pattern: patternOf('courses', { cell: [10, 9], seed: seed + 310 + i }), wear: 0.42, occ: OCC_CAST },
          { z: Z.PROP }
        );
        // 柱身血煞符文裂隙
        paintSurface(P, shapeRect(pl.x - 1, pl.y - Math.round(pl.h * 0.72), 3, Math.round(pl.h * 0.4)),
          formFlat(),
          { ramp: RAMPS.bloodGlow, body: 3, emis: 108, occ: 0 },
          { z: Z.PROP - 0.01 }
        );
      }

      // 血色祭坛核心玉座与血煞禁制阵 (x: 1680..1760)
      const altarX = 1720;
      const altarY = groundY - 8;
      paintSurface(
        P,
        shapePoly([altarX - 42, altarY, altarX - 32, altarY - 12, altarX + 32, altarY - 12, altarX + 42, altarY]),
        formPlane({ pitch: 45 }),
        { ramp: RAMPS.bloodBasalt, body: 3, pattern: patternOf('courses', { cell: [14, 5], seed: seed + 320 }), occ: OCC_CAST },
        { z: Z.PROP }
      );
      // 祭坛中心悬浮血煞晶核
      paintRound(P, shapePoly([altarX, altarY - 34, altarX + 8, altarY - 22, altarX, altarY - 12, altarX - 8, altarY - 22]), 'sphere',
        { ramp: RAMPS.bloodGlow, body: 3, emis: 124, occ: 0 },
        { z: Z.PROP - 0.02 }
      );

      // 建筑与地面相接处的接触环境光遮蔽阴影（Law 5 & Lever 5）
      bakeOcclusion(P, { reach: 4 });
    },
  };

  return [skyStage, farStage, midStage, groundStage, landmarksStage];
}

/**
 * 绘制宋画风格国风仙树（曲折古干 + 三层错落受光叶冠）
 * @param {any} P
 * @param {number} x
 * @param {number} groundY
 * @param {number} height
 * @param {number[]} barkRamp
 * @param {number[]} leafRamp
 * @param {number} seed
 */
function paintXianxiaTree(P, x, groundY, height, barkRamp, leafRamp, seed) {
  const trunk = shapeBar(x, groundY, x - 6, groundY - Math.round(height * 0.65), 6, { ends: 'round' });
  const branchL = shapeBar(x - 4, groundY - Math.round(height * 0.55), x - 20, groundY - Math.round(height * 0.78), 3, { ends: 'round' });
  const branchR = shapeBar(x - 3, groundY - Math.round(height * 0.58), x + 16, groundY - Math.round(height * 0.80), 3, { ends: 'round' });
  for (const s of [trunk, branchL, branchR]) {
    paintRound(P, s, 'cylinder', { ramp: barkRamp, body: 2, occ: 0 }, { z: Z.PROP + 0.02 });
  }
  const crowns = [
    { cx: x - 18, cy: groundY - Math.round(height * 0.80), rx: 18, ry: 10 },
    { cx: x + 14, cy: groundY - Math.round(height * 0.82), rx: 19, ry: 11 },
    { cx: x - 2,  cy: groundY - Math.round(height * 0.94), rx: 22, ry: 12 },
  ];
  for (let i = 0; i < crowns.length; i++) {
    const c = crowns[i];
    const blob = shapeBlob(c.cx, c.cy, c.rx, c.ry, { amp: 0.28, lobes: 6, seed: seed + i * 7 });
    paintRound(P, blob, 'dome',
      { ramp: leafRamp, body: 2, pattern: patternOf('clumps', { cell: [6, 5], seed: seed + 19 + i }), occ: 0 },
      { z: Z.PROP + 0.01 - i * 0.004 }
    );
  }
}

/**
 * 绘制一盏国风青石灯笼（带小面积暖色发光灯芯）
 * @param {any} P
 * @param {number} cx
 * @param {number} groundY
 * @param {number} seed
 */
function drawStoneLantern(P, cx, groundY, seed) {
  paintSurface(P, shapeRect(cx - 5, groundY - 5, 10, 5), formPlane({ pitch: 44 }), { ramp: RAMPS.pondStone, body: 2, occ: 0 }, { z: Z.PROP });
  paintRound(P, shapeRect(cx - 2, groundY - 22, 4, 17), 'cylinder', { ramp: RAMPS.pondStone, body: 2, occ: 0 }, { z: Z.PROP });
  paintSurface(P, shapeRect(cx - 4, groundY - 29, 8, 7), formFlat(), { ramp: RAMPS.goldSeal, body: 3, emis: 112, occ: 0 }, { z: Z.PROP - 0.01 });
  const cap = shapePoly([cx - 8, groundY - 29, cx, groundY - 35, cx + 8, groundY - 29]);
  paintSurface(P, cap, formPlane({ pitch: 50 }), { ramp: RAMPS.roofTile, body: 2, occ: 0, seed }, { z: Z.PROP - 0.015 });
}
