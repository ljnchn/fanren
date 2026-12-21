import * as THREE from 'three/webgpu';
import type { Vec3Like } from '../types/game';
import {
  BLOOD_ALTAR_PLATEAU_Y,
  getTerrainHeight,
  HUANGFENG_PLATEAU_Y,
  WATER_LEVEL,
} from './TerrainMath';
import {
  createBaguaArrayMaterial,
  createBloodSealMaterial,
  createSpiritCrystalMaterial,
  type WorldShaderUniforms,
} from './shaders';

export interface SectArchitectureResult {
  group: THREE.Group;
  altarPosition: Vec3Like;
  stelePosition: Vec3Like;
  update: (dt: number, elapsed: number) => void;
}

/**
 * 构建三大宗门/禁地建筑与奇观地标：
 * 1. 黄枫谷主峰玉台：汉白玉八卦台、石柱与石灯笼、飞檐琉璃牌坊、观星亭、青元传功石碑
 * 2. 碧波灵潭：浮莲荷叶、湖心聚灵水晶簇、观潭木石栈桥
 * 3. 血色禁地祭坛：黑曜石圆坛、TSL 血煞禁制法阵、8 根残破玄黑巨柱与漂浮血煞魔晶
 */
export function buildSectArchitecture(uniforms: WorldShaderUniforms): SectArchitectureResult {
  const group = new THREE.Group();
  group.name = 'SectArchitectureGroup';

  // 共享国风建筑材质
  const whiteJadeMat = new THREE.MeshStandardNodeMaterial({
    color: '#dce3e0',
    roughness: 0.42,
    metalness: 0.08,
  });
  const warmStoneMat = new THREE.MeshStandardNodeMaterial({
    color: '#8f9e9b',
    roughness: 0.72,
    metalness: 0.08,
  });
  const crimsonPillarMat = new THREE.MeshStandardNodeMaterial({
    color: '#7d2825',
    roughness: 0.48,
    metalness: 0.14,
  });
  const glazedRoofMat = new THREE.MeshStandardNodeMaterial({
    color: '#1e6e68',
    roughness: 0.32,
    metalness: 0.35,
  });
  const goldTrimMat = new THREE.MeshStandardNodeMaterial({
    color: '#e5be63',
    roughness: 0.3,
    metalness: 0.72,
  });
  const lanternGlowMat = new THREE.MeshBasicNodeMaterial({
    color: '#ffe28f',
  });
  const obsidianMat = new THREE.MeshStandardNodeMaterial({
    color: '#1e1923',
    roughness: 0.68,
    metalness: 0.22,
  });
  const bloodRuneRingMat = new THREE.MeshBasicNodeMaterial({
    color: '#ff3456',
    transparent: true,
    opacity: 0.85,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  const jadeCrystalMat = createSpiritCrystalMaterial('#36d9e8', '#68fff0', 1.3);
  const bloodCrystalMat = createSpiritCrystalMaterial('#8c1028', '#ff2d52', 1.55);
  const orbGlowMat = createSpiritCrystalMaterial('#76ffcf', '#70ffd4', 1.45);

  const animatedSpinners: Array<{ obj: THREE.Object3D; baseY: number; speed: number; amp: number; phase: number }> = [];

  // =========================================================================
  // 1. 黄枫谷主峰玉台 (0, HUANGFENG_PLATEAU_Y, 0)
  // =========================================================================
  const peakGroup = new THREE.Group();
  peakGroup.name = 'HuangfengPeakComplex';
  const py = HUANGFENG_PLATEAU_Y;

  // 汉白玉双层八角玉台（微隆起 0.14m，视觉典雅且不卡角色碰撞）
  const outerTier = new THREE.Mesh(new THREE.CylinderGeometry(16.6, 17.5, 0.24, 8), warmStoneMat);
  outerTier.position.set(0, py - 0.04, 0);
  outerTier.rotation.y = Math.PI / 8;
  outerTier.receiveShadow = true;
  peakGroup.add(outerTier);

  const innerTier = new THREE.Mesh(new THREE.CylinderGeometry(13.2, 13.8, 0.18, 8), whiteJadeMat);
  innerTier.position.set(0, py + 0.05, 0);
  innerTier.rotation.y = Math.PI / 8;
  innerTier.receiveShadow = true;
  peakGroup.add(innerTier);

  // 玉台鎏金八角镶边环
  const goldRim = new THREE.Mesh(new THREE.RingGeometry(12.6, 13.15, 8), goldTrimMat);
  goldRim.rotation.x = -Math.PI / 2;
  goldRim.rotation.z = Math.PI / 8;
  goldRim.position.set(0, py + 0.145, 0);
  peakGroup.add(goldRim);

  // TSL 八卦聚灵阵盘
  const baguaPlane = new THREE.PlaneGeometry(21.6, 21.6);
  baguaPlane.rotateX(-Math.PI / 2);
  const baguaMesh = new THREE.Mesh(baguaPlane, createBaguaArrayMaterial(uniforms));
  baguaMesh.name = 'HuangfengBaguaArray';
  baguaMesh.position.set(0, py + 0.17, 0);
  peakGroup.add(baguaMesh);

  // 四方/八方古朴石柱与石灯笼（避开北、西、东、南主出入口）
  const pillarAngles = [
    Math.PI * 0.18,
    Math.PI * 0.34,
    Math.PI * 0.66,
    Math.PI * 0.82,
    Math.PI * 1.18,
    Math.PI * 1.34,
    Math.PI * 1.66,
    Math.PI * 1.82,
  ];
  pillarAngles.forEach((ang, idx) => {
    const isMajorPillar = idx % 2 === 0;
    const radius = isMajorPillar ? 15.6 : 14.8;
    const px = Math.cos(ang) * radius;
    const pz = Math.sin(ang) * radius;

    if (isMajorPillar) {
      // 蟠龙古朴玉柱
      const pGroup = new THREE.Group();
      pGroup.position.set(px, py, pz);

      const plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.15, 0.75, 8), warmStoneMat);
      plinth.position.y = 0.38;
      plinth.castShadow = true;
      plinth.receiveShadow = true;
      pGroup.add(plinth);

      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.66, 5.4, 12), whiteJadeMat);
      shaft.position.y = 3.45;
      shaft.castShadow = true;
      shaft.receiveShadow = true;
      pGroup.add(shaft);

      const collar = new THREE.Mesh(new THREE.TorusGeometry(0.64, 0.11, 8, 16), goldTrimMat);
      collar.rotation.x = Math.PI / 2;
      collar.position.y = 5.65;
      pGroup.add(collar);

      const cap = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 0.72, 0.42, 8), warmStoneMat);
      cap.position.y = 6.32;
      cap.castShadow = true;
      pGroup.add(cap);

      // 柱顶悬浮发光灵珠
      const orb = new THREE.Mesh(new THREE.OctahedronGeometry(0.42, 1), orbGlowMat);
      orb.position.y = 7.15;
      pGroup.add(orb);
      animatedSpinners.push({ obj: orb, baseY: 7.15, speed: 1.4, amp: 0.18, phase: idx * 0.9 });

      peakGroup.add(pGroup);
    } else {
      // 中式古朴石灯笼
      const lGroup = new THREE.Group();
      lGroup.position.set(px, py, pz);

      const lBase = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.74, 0.42, 6), warmStoneMat);
      lBase.position.y = 0.21;
      lGroup.add(lBase);

      const lPost = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.28, 1.9, 6), warmStoneMat);
      lPost.position.y = 1.36;
      lPost.castShadow = true;
      lGroup.add(lPost);

      const lCore = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.64, 6), lanternGlowMat);
      lCore.position.y = 2.6;
      lGroup.add(lCore);

      const lRoof = new THREE.Mesh(new THREE.ConeGeometry(0.86, 0.56, 6), glazedRoofMat);
      lRoof.position.y = 3.16;
      lRoof.castShadow = true;
      lGroup.add(lRoof);

      peakGroup.add(lGroup);
    }
  });

  // 飞檐琉璃宗门牌坊（主峰北侧出口 (0, py, -19.2)，朝向血色禁地通道）
  const archway = new THREE.Group();
  archway.name = 'HuangfengSectArchway';
  archway.position.set(0, py, -19.2);

  const colXs = [-6.2, -2.5, 2.5, 6.2];
  for (const cx of colXs) {
    const isCenter = Math.abs(cx) < 3.5;
    const colH = isCenter ? 8.2 : 6.6;

    const drumBase = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.95, 1.45), whiteJadeMat);
    drumBase.position.set(cx, 0.47, 0);
    drumBase.castShadow = true;
    drumBase.receiveShadow = true;
    archway.add(drumBase);

    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.48, colH, 10), crimsonPillarMat);
    col.position.set(cx, 0.95 + colH * 0.5, 0);
    col.castShadow = true;
    archway.add(col);
  }

  // 主横梁与鎏金匾额（"黄枫谷"意象）
  const mainBeam = new THREE.Mesh(new THREE.BoxGeometry(14.2, 0.68, 0.95), crimsonPillarMat);
  mainBeam.position.set(0, 7.2, 0);
  mainBeam.castShadow = true;
  archway.add(mainBeam);

  const upperBeam = new THREE.Mesh(new THREE.BoxGeometry(6.6, 0.72, 0.95), crimsonPillarMat);
  upperBeam.position.set(0, 8.9, 0);
  upperBeam.castShadow = true;
  archway.add(upperBeam);

  const plaque = new THREE.Mesh(new THREE.BoxGeometry(3.8, 1.25, 0.26), goldTrimMat);
  plaque.position.set(0, 8.05, 0.42);
  archway.add(plaque);

  const plaqueBack = plaque.clone();
  plaqueBack.position.z = -0.42;
  archway.add(plaqueBack);

  // 双层青绿琉璃飞檐顶（中殿主檐 + 左右翼檐）
  const buildEaveRoof = (width: number, yPos: number, xOffset: number, height: number): THREE.Group => {
    const rGroup = new THREE.Group();
    rGroup.position.set(xOffset, yPos, 0);
    const roofBody = new THREE.Mesh(new THREE.CylinderGeometry(0.15, width * 0.62, height, 4), glazedRoofMat);
    roofBody.rotation.y = Math.PI / 4;
    roofBody.scale.set(1.25, 1, 0.48);
    roofBody.castShadow = true;
    rGroup.add(roofBody);

    const ridge = new THREE.Mesh(new THREE.BoxGeometry(width * 0.85, 0.24, 0.3), goldTrimMat);
    ridge.position.y = height * 0.48;
    rGroup.add(ridge);
    return rGroup;
  };

  archway.add(buildEaveRoof(7.8, 10.1, 0, 1.85));
  archway.add(buildEaveRoof(4.8, 8.05, -4.6, 1.35));
  archway.add(buildEaveRoof(4.8, 8.05, 4.6, 1.35));
  peakGroup.add(archway);

  // 主峰东南侧观星亭 (16, py, 12)
  const pavilion = new THREE.Group();
  pavilion.name = 'StarGazingPavilion';
  const pavY = getTerrainHeight(16, 12);
  pavilion.position.set(16, pavY, 12);

  const pavBase = new THREE.Mesh(new THREE.CylinderGeometry(4.3, 4.7, 0.55, 6), whiteJadeMat);
  pavBase.position.y = 0.27;
  pavBase.receiveShadow = true;
  pavBase.castShadow = true;
  pavilion.add(pavBase);

  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const pc = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.25, 4.2, 8), crimsonPillarMat);
    pc.position.set(Math.cos(a) * 3.55, 2.55, Math.sin(a) * 3.55);
    pc.castShadow = true;
    pavilion.add(pc);
  }

  const pavRoof1 = new THREE.Mesh(new THREE.ConeGeometry(5.6, 1.85, 6), glazedRoofMat);
  pavRoof1.position.y = 5.4;
  pavRoof1.castShadow = true;
  pavilion.add(pavRoof1);

  const pavRoof2 = new THREE.Mesh(new THREE.ConeGeometry(3.4, 1.45, 6), glazedRoofMat);
  pavRoof2.position.y = 6.95;
  pavRoof2.castShadow = true;
  pavilion.add(pavRoof2);

  const pavFinial = new THREE.Mesh(new THREE.OctahedronGeometry(0.38, 0), goldTrimMat);
  pavFinial.position.y = 7.95;
  pavilion.add(pavFinial);

  const starOrb = new THREE.Mesh(new THREE.OctahedronGeometry(0.45, 1), orbGlowMat);
  starOrb.position.y = 2.05;
  pavilion.add(starOrb);
  animatedSpinners.push({ obj: starOrb, baseY: 2.05, speed: 1.6, amp: 0.22, phase: 2.1 });

  peakGroup.add(pavilion);

  // 主峰东北侧：青元传功石碑（可交互 stele）
  const steleX = 10.5;
  const steleZ = -6.5;
  const steleY = getTerrainHeight(steleX, steleZ);
  const steleGroup = new THREE.Group();
  steleGroup.name = 'QingyuanCultivationStele';
  steleGroup.position.set(steleX, steleY, steleZ);
  steleGroup.rotation.y = -Math.PI * 0.24;

  const steleBase = new THREE.Mesh(new THREE.CylinderGeometry(1.65, 2.05, 0.58, 8), whiteJadeMat);
  steleBase.position.y = 0.29;
  steleBase.receiveShadow = true;
  steleBase.castShadow = true;
  steleGroup.add(steleBase);

  const steleBody = new THREE.Mesh(
    new THREE.BoxGeometry(1.9, 3.85, 0.52),
    new THREE.MeshStandardNodeMaterial({ color: '#293e42', roughness: 0.52, metalness: 0.22 })
  );
  steleBody.position.y = 2.48;
  steleBody.castShadow = true;
  steleGroup.add(steleBody);

  const steleCap = new THREE.Mesh(new THREE.BoxGeometry(2.25, 0.42, 0.78), goldTrimMat);
  steleCap.position.y = 4.55;
  steleCap.castShadow = true;
  steleGroup.add(steleCap);

  // 发光青金碑文光板
  const inscriptionMat = createSpiritCrystalMaterial('#2cd99b', '#62ffc9', 1.35);
  const inscription = new THREE.Mesh(new THREE.PlaneGeometry(1.38, 2.95), inscriptionMat);
  inscription.position.set(0, 2.52, 0.28);
  steleGroup.add(inscription);

  // 碑顶悬浮青元剑意菱印
  const steleSigil = new THREE.Mesh(new THREE.OctahedronGeometry(0.46, 0), orbGlowMat);
  steleSigil.scale.set(0.55, 1.55, 0.55);
  steleSigil.position.y = 5.45;
  steleGroup.add(steleSigil);
  animatedSpinners.push({ obj: steleSigil, baseY: 5.45, speed: 1.9, amp: 0.2, phase: 0.6 });

  peakGroup.add(steleGroup);
  group.add(peakGroup);

  // =========================================================================
  // 2. 碧波灵潭景观 (48, WATER_LEVEL, -15)
  // =========================================================================
  const pondGroup = new THREE.Group();
  pondGroup.name = 'JadePondLandmarks';

  // 湖心聚灵水晶簇（置于湖心微岛 (50, 0.35, -15)）
  const crystalCluster = new THREE.Group();
  crystalCluster.position.set(50, getTerrainHeight(50, -15) + 0.1, -15);
  const crystalSpecs = [
    { x: 0, z: 0, h: 4.8, r: 0.78, tiltX: 0.04, tiltZ: -0.05 },
    { x: 1.25, z: 0.65, h: 3.4, r: 0.56, tiltX: 0.22, tiltZ: -0.18 },
    { x: -1.15, z: 0.8, h: 3.1, r: 0.52, tiltX: 0.18, tiltZ: 0.24 },
    { x: 0.55, z: -1.25, h: 2.8, r: 0.46, tiltX: -0.25, tiltZ: -0.14 },
    { x: -0.85, z: -0.95, h: 2.4, r: 0.42, tiltX: -0.22, tiltZ: 0.2 },
  ];
  for (const cs of crystalSpecs) {
    const shard = new THREE.Mesh(new THREE.ConeGeometry(cs.r, cs.h, 6), jadeCrystalMat);
    shard.position.set(cs.x, cs.h * 0.45, cs.z);
    shard.rotation.set(cs.tiltX, cs.x * 2, cs.tiltZ);
    shard.castShadow = true;
    crystalCluster.add(shard);
  }
  pondGroup.add(crystalCluster);

  // 浮莲荷叶与发光白玉莲花（分布于碧波灵潭水面）
  const padMat = new THREE.MeshStandardNodeMaterial({
    color: '#2e8c57',
    roughness: 0.62,
    metalness: 0.05,
  });
  const lotusMat = new THREE.MeshStandardNodeMaterial({
    color: '#fff4f8',
    emissive: '#ff9ec8',
    emissiveIntensity: 0.72,
    roughness: 0.32,
  });

  const padPositions: Array<[number, number, number, boolean]> = [
    [41.5, -12.0, 1.25, true],
    [43.2, -10.5, 0.95, false],
    [44.6, -19.2, 1.35, true],
    [46.8, -21.0, 1.0, false],
    [53.5, -10.2, 1.4, true],
    [55.6, -12.4, 1.05, false],
    [54.2, -20.8, 1.3, true],
    [40.4, -17.6, 1.15, true],
    [47.5, -8.8, 1.2, false],
    [51.2, -22.5, 1.1, true],
    [42.8, -21.4, 0.9, false],
    [56.4, -17.2, 1.25, true],
  ];

  const padGeo = new THREE.CylinderGeometry(1, 1, 0.06, 14, 1, false, 0.25, Math.PI * 1.88);
  for (const [lx, lz, scale, hasFlower] of padPositions) {
    const pad = new THREE.Mesh(padGeo, padMat);
    pad.position.set(lx, WATER_LEVEL + 0.05, lz);
    pad.scale.setScalar(scale);
    pad.rotation.y = lx * 0.7 + lz;
    pondGroup.add(pad);

    if (hasFlower) {
      const lotus = new THREE.Group();
      lotus.position.set(lx, WATER_LEVEL + 0.14, lz);
      for (let p = 0; p < 6; p++) {
        const a = (p / 6) * Math.PI * 2;
        const petal = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.56, 4), lotusMat);
        petal.position.set(Math.cos(a) * 0.2, 0.18, Math.sin(a) * 0.2);
        petal.rotation.z = -Math.cos(a) * 0.55;
        petal.rotation.x = Math.sin(a) * 0.55;
        lotus.add(petal);
      }
      const heart = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 8), lanternGlowMat);
      heart.position.y = 0.22;
      lotus.add(heart);
      pondGroup.add(lotus);
    }
  }

  // 西岸观潭木石栈桥 (33.5, WATER_LEVEL + 0.9, -13.5)
  const dockGroup = new THREE.Group();
  dockGroup.position.set(34.5, WATER_LEVEL + 0.85, -13.8);
  dockGroup.rotation.y = -0.18;
  const woodMat = new THREE.MeshStandardNodeMaterial({ color: '#6b4a33', roughness: 0.78 });
  const deck = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.24, 3.2), woodMat);
  deck.receiveShadow = true;
  deck.castShadow = true;
  dockGroup.add(deck);

  for (const px of [-3.0, 0, 3.0]) {
    for (const pz of [-1.35, 1.35]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 2.2, 8), woodMat);
      post.position.set(px, -0.8, pz);
      dockGroup.add(post);
    }
  }
  const dockLantern = new THREE.Mesh(new THREE.SphereGeometry(0.24, 8, 8), lanternGlowMat);
  dockLantern.position.set(3.1, 1.15, 1.35);
  dockGroup.add(dockLantern);
  pondGroup.add(dockGroup);

  group.add(pondGroup);

  // =========================================================================
  // 3. 血色禁地祭坛 (0, BLOOD_ALTAR_PLATEAU_Y, -85)
  // =========================================================================
  const altarGroup = new THREE.Group();
  altarGroup.name = 'BloodAltarComplex';
  const ay = BLOOD_ALTAR_PLATEAU_Y;

  // 平坦开阔黑曜石祭坛圆盘（贴地微高，不影响战斗走位）
  const altarDisc = new THREE.Mesh(new THREE.CylinderGeometry(18.5, 19.6, 0.18, 24), obsidianMat);
  altarDisc.position.set(0, ay, -85);
  altarDisc.receiveShadow = true;
  altarGroup.add(altarDisc);

  // TSL 血色禁制法阵
  const bloodSealGeo = new THREE.PlaneGeometry(32.5, 32.5);
  bloodSealGeo.rotateX(-Math.PI / 2);
  const bloodSealMesh = new THREE.Mesh(bloodSealGeo, createBloodSealMaterial(uniforms));
  bloodSealMesh.name = 'BloodAltarSealArray';
  bloodSealMesh.position.set(0, ay + 0.12, -85);
  altarGroup.add(bloodSealMesh);

  // 外围 8 根残破玄黑巨柱（置于半径 25.8m，留出宽阔无阻挡 BOSS 决战圆场）
  for (let i = 0; i < 8; i++) {
    const ang = (i / 8) * Math.PI * 2 + Math.PI / 8;
    const rx = Math.cos(ang) * 25.8;
    const rz = -85 + Math.sin(ang) * 25.8;
    const pillarY = getTerrainHeight(rx, rz);

    const broken = i % 3 === 1;
    const pillarH = broken ? 7.6 + (i % 2) * 1.8 : 13.5 + (i % 3) * 1.4;

    const pGroup = new THREE.Group();
    pGroup.position.set(rx, pillarY, rz);

    const base = new THREE.Mesh(new THREE.CylinderGeometry(1.85, 2.25, 1.35, 6), obsidianMat);
    base.position.y = 0.65;
    base.castShadow = true;
    base.receiveShadow = true;
    pGroup.add(base);

    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(1.18, 1.48, pillarH, 6), obsidianMat);
    shaft.position.y = 1.2 + pillarH * 0.5;
    if (broken) {
      shaft.rotation.z = (i % 2 === 0 ? 1 : -1) * 0.12;
      shaft.rotation.x = 0.08;
    }
    shaft.castShadow = true;
    shaft.receiveShadow = true;
    pGroup.add(shaft);

    // 柱身缠绕发光暗红禁制环
    const runeRing = new THREE.Mesh(new THREE.TorusGeometry(1.75, 0.09, 8, 20), bloodRuneRingMat);
    runeRing.rotation.x = Math.PI / 2;
    runeRing.position.y = Math.min(pillarH * 0.68, 7.8);
    pGroup.add(runeRing);

    // 倒落残柱碎石块
    if (broken) {
      const fallen = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.15, 4.2, 6), obsidianMat);
      fallen.position.set(Math.cos(ang) * 2.6, 0.9, Math.sin(ang) * 2.6);
      fallen.rotation.z = Math.PI * 0.44;
      fallen.rotation.y = ang;
      fallen.castShadow = true;
      pGroup.add(fallen);
    }

    altarGroup.add(pGroup);
  }

  // 6 颗漂浮在祭坛高空外环的血煞魔晶
  for (let i = 0; i < 6; i++) {
    const ang = (i / 6) * Math.PI * 2;
    const cx = Math.cos(ang) * 20.5;
    const cz = -85 + Math.sin(ang) * 20.5;
    const baseY = ay + 6.8 + (i % 2) * 1.9;

    const shard = new THREE.Mesh(new THREE.OctahedronGeometry(1.15, 0), bloodCrystalMat);
    shard.scale.set(0.68, 1.85, 0.68);
    shard.position.set(cx, baseY, cz);
    shard.castShadow = true;
    altarGroup.add(shard);
    animatedSpinners.push({
      obj: shard,
      baseY,
      speed: 1.15 + (i % 3) * 0.25,
      amp: 0.65,
      phase: i * 1.05,
    });
  }

  // 血色禁地南侧残破石门双柱 (x = ±6.5, z = -58.5)
  for (const side of [-1, 1]) {
    const gx = side * 6.5;
    const gz = -58.5;
    const gy = getTerrainHeight(gx, gz);
    const gateCol = new THREE.Mesh(new THREE.BoxGeometry(1.9, 8.4, 1.9), obsidianMat);
    gateCol.position.set(gx, gy + 4.1, gz);
    gateCol.rotation.z = side * -0.05;
    gateCol.castShadow = true;
    altarGroup.add(gateCol);

    const gateGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.65, 0), bloodCrystalMat);
    gateGem.position.set(gx, gy + 9.0, gz);
    altarGroup.add(gateGem);
    animatedSpinners.push({ obj: gateGem, baseY: gy + 9.0, speed: 1.5, amp: 0.25, phase: side + 2 });
  }

  group.add(altarGroup);

  return {
    group,
    altarPosition: { x: 0, y: py + 0.17, z: 0 },
    stelePosition: { x: steleX, y: steleY, z: steleZ },
    update: (_dt: number, elapsed: number) => {
      for (const item of animatedSpinners) {
        item.obj.rotation.y = elapsed * item.speed;
        item.obj.position.y = item.baseY + Math.sin(elapsed * item.speed * 1.3 + item.phase) * item.amp;
      }
    },
  };
}
