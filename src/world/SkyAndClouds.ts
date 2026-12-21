import * as THREE from 'three/webgpu';
import {
  createCloudSeaMaterial,
  createSkyDomeMaterial,
  createSpiritCrystalMaterial,
  type WorldShaderUniforms,
} from './shaders';

interface FloatingIslandEntry {
  group: THREE.Group;
  baseY: number;
  bobAmp: number;
  bobSpeed: number;
  phase: number;
  rotSpeed: number;
}

interface SpiritCraneEntry {
  group: THREE.Group;
  leftWing: THREE.Mesh;
  rightWing: THREE.Mesh;
  centerX: number;
  centerZ: number;
  orbitRadius: number;
  baseY: number;
  speed: number;
  phase: number;
}

export interface SkyAndCloudsResult {
  group: THREE.Group;
  update: (dt: number, elapsed: number, playerPos: THREE.Vector3) => void;
}

/**
 * 构建仙侠天空穹顶、双层动态 TSL 云海、6 座远景浮空仙山与高空灵鹤/宗门飞舟
 */
export function buildSkyAndClouds(uniforms: WorldShaderUniforms): SkyAndCloudsResult {
  const group = new THREE.Group();
  group.name = 'SkyAndCloudsGroup';

  // 1. TSL 仙侠天空穹顶（半径 420，始终小于相机 far=650，并跟随玩家水平位置）
  const skyGeo = new THREE.SphereGeometry(420, 48, 32);
  const skyMat = createSkyDomeMaterial(uniforms);
  const skyDome = new THREE.Mesh(skyGeo, skyMat);
  skyDome.name = 'XianxiaSkyDome';
  skyDome.frustumCulled = false;
  group.add(skyDome);

  // 2. 双层 TSL 动态云海（在主峰周边与低谷翻涌流动）
  const cloudLowerGeo = new THREE.PlaneGeometry(540, 540, 72, 72);
  cloudLowerGeo.rotateX(-Math.PI / 2);
  const cloudLowerMat = createCloudSeaMaterial(uniforms, 0);
  const cloudLower = new THREE.Mesh(cloudLowerGeo, cloudLowerMat);
  cloudLower.name = 'CloudSeaLower';
  cloudLower.position.set(0, -4.6, -20);
  group.add(cloudLower);

  const cloudUpperGeo = new THREE.PlaneGeometry(520, 520, 60, 60);
  cloudUpperGeo.rotateX(-Math.PI / 2);
  const cloudUpperMat = createCloudSeaMaterial(uniforms, 1);
  const cloudUpper = new THREE.Mesh(cloudUpperGeo, cloudUpperMat);
  cloudUpper.name = 'CloudSeaUpper';
  cloudUpper.position.set(0, -1.9, -20);
  group.add(cloudUpper);

  // 3. 远景奇观：6 座漂浮在云海之上的浮空仙山
  const islandSpecs = [
    { x: -102, y: 34, z: -92, scale: 1.35, hasPavilion: true, phase: 0.2 },
    { x: 108, y: 39, z: -82, scale: 1.45, hasPavilion: true, phase: 1.4 },
    { x: -118, y: 27, z: 32, scale: 1.1, hasPavilion: false, phase: 2.5 },
    { x: 112, y: 30, z: 46, scale: 1.18, hasPavilion: true, phase: 3.7 },
    { x: -16, y: 46, z: -158, scale: 1.65, hasPavilion: true, phase: 4.8 },
    { x: 56, y: 26, z: 106, scale: 0.96, hasPavilion: false, phase: 5.4 },
  ];

  const rockMat = new THREE.MeshStandardNodeMaterial({
    color: '#3c5259',
    roughness: 0.88,
    metalness: 0.08,
  });
  const topGrassMat = new THREE.MeshStandardNodeMaterial({
    color: '#3c7a5c',
    roughness: 0.82,
    metalness: 0.05,
  });
  const roofMat = new THREE.MeshStandardNodeMaterial({
    color: '#2c7e76',
    roughness: 0.45,
    metalness: 0.28,
  });
  const goldAccentMat = new THREE.MeshStandardNodeMaterial({
    color: '#e8c468',
    roughness: 0.35,
    metalness: 0.6,
  });
  const crystalMat = createSpiritCrystalMaterial('#47f0d2', '#5cffdb', 1.25);
  const chainMat = new THREE.MeshBasicNodeMaterial({
    color: '#7bf7de',
    transparent: true,
    opacity: 0.65,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  const floatingIslands: FloatingIslandEntry[] = [];

  for (const spec of islandSpecs) {
    const island = new THREE.Group();
    island.position.set(spec.x, spec.y, spec.z);
    island.scale.setScalar(spec.scale);

    // 倒锥悬空山体
    const bodyGeo = new THREE.ConeGeometry(11.5, 19.5, 8);
    bodyGeo.rotateX(Math.PI);
    const bodyMesh = new THREE.Mesh(bodyGeo, rockMat);
    bodyMesh.position.y = -7.5;
    island.add(bodyMesh);

    // 侧面辅助悬岩
    const sideRock = new THREE.Mesh(new THREE.ConeGeometry(5.6, 12.0, 6), rockMat);
    sideRock.rotation.x = Math.PI;
    sideRock.position.set(6.4, -4.5, 2.2);
    island.add(sideRock);

    // 山顶青苔平顶
    const capMesh = new THREE.Mesh(new THREE.CylinderGeometry(11.6, 10.6, 2.6, 8), topGrassMat);
    capMesh.position.y = 2.6;
    island.add(capMesh);

    // 山顶苍松剪影或飞檐仙亭
    if (spec.hasPavilion) {
      const base = new THREE.Mesh(new THREE.CylinderGeometry(4.4, 5.0, 1.0, 6), goldAccentMat);
      base.position.y = 4.3;
      island.add(base);

      const roof1 = new THREE.Mesh(new THREE.ConeGeometry(5.6, 2.6, 6), roofMat);
      roof1.position.y = 7.6;
      island.add(roof1);

      const roof2 = new THREE.Mesh(new THREE.ConeGeometry(3.5, 2.0, 6), roofMat);
      roof2.position.y = 9.7;
      island.add(roof2);

      const spire = new THREE.Mesh(new THREE.ConeGeometry(0.45, 1.6, 6), goldAccentMat);
      spire.position.y = 11.4;
      island.add(spire);
    }

    // 3 棵苍松剪影
    for (let t = 0; t < 3; t++) {
      const ang = t * 2.1 + spec.phase;
      const pine = new THREE.Mesh(new THREE.ConeGeometry(2.2, 6.2, 6), topGrassMat);
      pine.position.set(Math.cos(ang) * 6.8, 6.6, Math.sin(ang) * 6.8);
      island.add(pine);
    }

    // 垂挂发光灵石与灵脉光链
    const crystal = new THREE.Mesh(new THREE.OctahedronGeometry(2.1, 0), crystalMat);
    crystal.scale.set(0.75, 1.85, 0.75);
    crystal.position.y = -18.5;
    island.add(crystal);

    for (let c = 0; c < 3; c++) {
      const ang = (c / 3) * Math.PI * 2 + 0.5;
      const chainLen = 8.5 + c * 2.6;
      const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.06, chainLen, 5), chainMat);
      chain.position.set(Math.cos(ang) * 5.8, -6.5 - chainLen * 0.5, Math.sin(ang) * 5.8);
      island.add(chain);

      const subStone = new THREE.Mesh(new THREE.OctahedronGeometry(0.85, 0), crystalMat);
      subStone.position.set(Math.cos(ang) * 5.8, -6.5 - chainLen - 0.8, Math.sin(ang) * 5.8);
      island.add(subStone);
    }

    group.add(island);
    floatingIslands.push({
      group: island,
      baseY: spec.y,
      bobAmp: 1.4 + (spec.phase % 1) * 0.9,
      bobSpeed: 0.42 + (spec.phase % 0.5) * 0.3,
      phase: spec.phase,
      rotSpeed: (spec.phase % 2 > 1 ? 1 : -1) * 0.028,
    });
  }

  // 4. 高空盘旋灵鹤群（6 只）
  const craneBodyMat = new THREE.MeshStandardNodeMaterial({
    color: '#f2f9fa',
    emissive: '#8de2e8',
    emissiveIntensity: 0.35,
    roughness: 0.4,
  });
  const craneWingTipMat = new THREE.MeshStandardNodeMaterial({
    color: '#20323d',
    roughness: 0.6,
  });

  const cranes: SpiritCraneEntry[] = [];
  for (let i = 0; i < 6; i++) {
    const crane = new THREE.Group();

    const body = new THREE.Mesh(new THREE.ConeGeometry(0.32, 2.2, 5), craneBodyMat);
    body.rotation.x = Math.PI / 2;
    crane.add(body);

    const wingGeo = new THREE.BoxGeometry(2.4, 0.07, 0.72);
    wingGeo.translate(1.2, 0, 0);
    const leftWing = new THREE.Mesh(wingGeo, craneBodyMat);
    const tipL = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.08, 0.64), craneWingTipMat);
    tipL.position.set(2.35, 0, 0);
    leftWing.add(tipL);
    crane.add(leftWing);

    const rightWingGeo = new THREE.BoxGeometry(2.4, 0.07, 0.72);
    rightWingGeo.translate(-1.2, 0, 0);
    const rightWing = new THREE.Mesh(rightWingGeo, craneBodyMat);
    const tipR = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.08, 0.64), craneWingTipMat);
    tipR.position.set(-2.35, 0, 0);
    rightWing.add(tipR);
    crane.add(rightWing);

    group.add(crane);
    cranes.push({
      group: crane,
      leftWing,
      rightWing,
      centerX: (i % 2 === 0 ? -12 : 18),
      centerZ: -28 - (i % 3) * 18,
      orbitRadius: 34 + i * 9,
      baseY: 28 + (i % 3) * 6.5,
      speed: 0.14 + (i % 3) * 0.035,
      phase: i * 1.15,
    });
  }

  // 5. 远空巡游宗门灵舟
  const airship = new THREE.Group();
  airship.name = 'SectSpiritBoat';
  const hullMat = new THREE.MeshStandardNodeMaterial({
    color: '#6e452b',
    roughness: 0.62,
    metalness: 0.18,
  });
  const hull = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 1.35, 9.6, 6), hullMat);
  hull.rotation.x = Math.PI / 2;
  hull.scale.set(1.3, 1, 0.65);
  airship.add(hull);

  const cabin = new THREE.Mesh(new THREE.BoxGeometry(2.1, 1.4, 3.6), goldAccentMat);
  cabin.position.set(0, 1.15, -0.4);
  airship.add(cabin);

  const cabinRoof = new THREE.Mesh(new THREE.ConeGeometry(2.3, 1.25, 4), roofMat);
  cabinRoof.rotation.y = Math.PI / 4;
  cabinRoof.position.set(0, 2.45, -0.4);
  airship.add(cabinRoof);

  const wakeMat = new THREE.MeshBasicNodeMaterial({
    color: '#62ffd8',
    transparent: true,
    opacity: 0.62,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const wake = new THREE.Mesh(new THREE.ConeGeometry(0.9, 6.2, 8), wakeMat);
  wake.rotation.x = -Math.PI / 2;
  wake.position.set(0, 0.1, -7.2);
  airship.add(wake);

  group.add(airship);

  return {
    group,
    update: (_dt: number, elapsed: number, playerPos: THREE.Vector3) => {
      // 天空球水平跟随玩家，确保地平线永远完整无边界感
      skyDome.position.set(playerPos.x, 0, playerPos.z);

      // 浮空仙山缓慢悬浮微转
      for (const isl of floatingIslands) {
        isl.group.position.y = isl.baseY + Math.sin(elapsed * isl.bobSpeed + isl.phase) * isl.bobAmp;
        isl.group.rotation.y = elapsed * isl.rotSpeed;
      }

      // 仙鹤群高空盘旋与扇翅
      for (const c of cranes) {
        const ang = elapsed * c.speed + c.phase;
        const nx = c.centerX + Math.cos(ang) * c.orbitRadius;
        const nz = c.centerZ + Math.sin(ang) * c.orbitRadius;
        const ny = c.baseY + Math.sin(elapsed * 0.7 + c.phase) * 1.6;
        c.group.position.set(nx, ny, nz);
        // 切线朝向
        const tx = -Math.sin(ang);
        const tz = Math.cos(ang);
        c.group.rotation.y = Math.atan2(tx, tz);
        c.group.rotation.z = -0.22;

        const flap = Math.sin(elapsed * 5.2 + c.phase * 2.0) * 0.46;
        c.leftWing.rotation.z = flap;
        c.rightWing.rotation.z = -flap;
      }

      // 宗门飞舟高空巡游
      const shipAng = elapsed * 0.065 + 0.9;
      const sx = Math.cos(shipAng) * 96;
      const sz = -32 + Math.sin(shipAng) * 86;
      const sy = 44 + Math.sin(elapsed * 0.5) * 2.1;
      airship.position.set(sx, sy, sz);
      airship.rotation.y = Math.atan2(-Math.sin(shipAng) * 96, Math.cos(shipAng) * 86);
      wake.scale.set(1, 0.85 + Math.sin(elapsed * 5.5) * 0.2, 1);
    },
  };
}
