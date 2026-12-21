import * as THREE from 'three/webgpu';
import {
  abs,
  atan,
  cameraPosition,
  clamp,
  color,
  dot,
  float,
  length,
  mix,
  normalize,
  normalWorld,
  positionLocal,
  positionWorld,
  pow,
  sin,
  smoothstep,
  sub,
  time,
  uniform,
  uv,
  vec2,
  vec3,
} from 'three/tsl';

function createFloatUniform(initial: number) {
  return uniform(initial);
}

export type FloatUniform = ReturnType<typeof createFloatUniform>;

export interface DynamicUniformMaterial<T extends THREE.NodeMaterial = THREE.MeshBasicNodeMaterial> {
  material: T;
  progress: FloatUniform;
  opacity: FloatUniform;
}

/**
 * TSL 菲涅尔能量护盾材质（用于青元剑盾 & 渡劫抗劫金钟光罩）
 */
export function createFresnelShieldMaterial(
  innerHex: string,
  rimHex: string,
  baseOpacity = 0.65
): {
  material: THREE.MeshBasicNodeMaterial;
  opacityUniform: FloatUniform;
  pulseUniform: FloatUniform;
} {
  const opacityUniform = uniform(baseOpacity);
  const pulseUniform = uniform(1.0);

  const viewDir = normalize(sub(cameraPosition, positionWorld));
  const ndotv = clamp(abs(dot(normalize(normalWorld), viewDir)), 0.0, 1.0);
  const fresnel = pow(sub(float(1.0), ndotv), float(2.2));

  // 六棱/经纬灵力扫描波纹
  const scanWave = sin(positionLocal.y.mul(14.0).sub(time.mul(4.5))).mul(0.5).add(0.5);
  const runeRing = sin(atan(positionLocal.z, positionLocal.x).mul(6.0).add(time.mul(1.8)))
    .mul(0.5)
    .add(0.5);
  const gridGlow = scanWave.mul(0.35).add(runeRing.mul(0.22));

  const innerCol = color(innerHex);
  const rimCol = color(rimHex);
  const finalCol = mix(innerCol, rimCol, clamp(fresnel.add(gridGlow.mul(0.45)), 0.0, 1.0))
    .mul(pulseUniform.mul(1.65).add(fresnel.mul(1.4)));

  const finalAlpha = clamp(
    fresnel.mul(0.88).add(gridGlow.mul(0.18)).add(0.08),
    0.0,
    0.95
  ).mul(opacityUniform);

  const material = new THREE.MeshBasicNodeMaterial();
  material.colorNode = finalCol;
  material.opacityNode = finalAlpha;
  material.transparent = true;
  material.depthWrite = false;
  material.side = THREE.DoubleSide;
  material.blending = THREE.AdditiveBlending;

  return { material, opacityUniform, pulseUniform };
}

/**
 * TSL 旋转八卦法阵材质（用于打坐聚灵阵 & 大庚剑阵）
 */
export function createFormationRingMaterial(
  primaryHex: string,
  secondaryHex: string,
  spinSpeed = 1.0
): {
  material: THREE.MeshBasicNodeMaterial;
  opacityUniform: FloatUniform;
} {
  const opacityUniform = uniform(1.0);

  const centered = uv().sub(vec2(0.5, 0.5)).mul(2.0);
  const radius = length(centered);
  const angle = atan(centered.y, centered.x);

  // 外环、中环、内环
  const outerRing = smoothstep(0.04, 0.0, abs(radius.sub(0.92)));
  const midRing = smoothstep(0.032, 0.0, abs(radius.sub(0.68)));
  const innerRing = smoothstep(0.03, 0.0, abs(radius.sub(0.36)));

  // 八卦八瓣符文刻痕
  const baguaSpokes = pow(
    sin(angle.mul(8.0).add(time.mul(spinSpeed * 1.4))).mul(0.5).add(0.5),
    float(6.0)
  )
    .mul(smoothstep(0.34, 0.4, radius))
    .mul(smoothstep(0.95, 0.88, radius));

  // 反向旋转的符篆虚线环
  const runeDashes = smoothstep(
    0.45,
    0.8,
    sin(angle.mul(16.0).sub(time.mul(spinSpeed * 2.2)))
  )
    .mul(smoothstep(0.055, 0.0, abs(radius.sub(0.8))));

  // 中心太极灵气脉冲
  const corePulse = smoothstep(0.38, 0.0, radius)
    .mul(sin(time.mul(3.5).sub(radius.mul(10.0))).mul(0.25).add(0.75))
    .mul(0.55);

  const mask = clamp(
    outerRing
      .add(midRing.mul(0.9))
      .add(innerRing.mul(0.85))
      .add(baguaSpokes.mul(0.65))
      .add(runeDashes.mul(0.9))
      .add(corePulse),
    0.0,
    1.0
  ).mul(smoothstep(1.0, 0.94, radius));

  const primaryCol = color(primaryHex);
  const secondaryCol = color(secondaryHex);
  const finalCol = mix(primaryCol, secondaryCol, clamp(outerRing.add(runeDashes), 0.0, 1.0)).mul(
    float(2.1)
  );

  const material = new THREE.MeshBasicNodeMaterial();
  material.colorNode = finalCol;
  material.opacityNode = mask.mul(opacityUniform);
  material.transparent = true;
  material.depthWrite = false;
  material.side = THREE.DoubleSide;
  material.blending = THREE.AdditiveBlending;

  return { material, opacityUniform };
}

/**
 * TSL 青竹剑气 / 斩击弧光材质
 */
export function createSwordAuraMaterial(
  coreHex: string,
  edgeHex: string
): {
  material: THREE.MeshBasicNodeMaterial;
  opacityUniform: FloatUniform;
} {
  const opacityUniform = uniform(1.0);
  const coord = uv();

  // 弧线中段亮、两端尖锐淡出，前沿锋锐高亮
  const lengthFade = sin(coord.x.mul(Math.PI));
  const bladeCore = pow(smoothstep(0.0, 0.72, coord.y), float(1.6))
    .mul(smoothstep(1.0, 0.72, coord.y).add(0.35));
  const shimmer = sin(coord.x.mul(16.0).sub(time.mul(14.0))).mul(0.18).add(0.9);

  const mask = clamp(lengthFade.mul(bladeCore), 0.0, 1.0);
  const col = mix(color(edgeHex), color(coreHex), pow(mask, float(1.4))).mul(shimmer.mul(2.5));

  const material = new THREE.MeshBasicNodeMaterial();
  material.colorNode = col;
  material.opacityNode = mask.mul(opacityUniform);
  material.transparent = true;
  material.depthWrite = false;
  material.side = THREE.DoubleSide;
  material.blending = THREE.AdditiveBlending;

  return { material, opacityUniform };
}

/**
 * TSL 雷柱 / 高压电弧材质（辟邪神雷 & 九霄天劫）
 */
export function createThunderBeamMaterial(
  coreHex: string,
  outerHex: string
): {
  material: THREE.MeshBasicNodeMaterial;
  opacityUniform: FloatUniform;
} {
  const opacityUniform = uniform(1.0);
  const coord = uv();

  const flicker = sin(coord.y.mul(26.0).sub(time.mul(36.0))).mul(0.28).add(0.85);
  const radial = sin(coord.x.mul(Math.PI));
  const coreBoost = pow(clamp(radial, 0.0, 1.0), float(1.4));

  const col = mix(color(outerHex), color(coreHex), coreBoost).mul(flicker.mul(3.1));

  const material = new THREE.MeshBasicNodeMaterial();
  material.colorNode = col;
  material.opacityNode = clamp(coreBoost.add(0.25), 0.0, 1.0).mul(opacityUniform);
  material.transparent = true;
  material.depthWrite = false;
  material.side = THREE.DoubleSide;
  material.blending = THREE.AdditiveBlending;

  return { material, opacityUniform };
}

/**
 * TSL 地面预警红圈材质（妖兽蓄力 / 墨蛟王毒雷）
 */
export function createWarningRingMaterial(colorHex: string): DynamicUniformMaterial {
  const progress = uniform(0.0);
  const opacity = uniform(0.9);

  const centered = uv().sub(vec2(0.5, 0.5)).mul(2.0);
  const radius = length(centered);

  // 外边界高亮环
  const border = smoothstep(0.075, 0.0, abs(radius.sub(0.94)));
  // 随蓄力进度向外扩散的填充盘
  const fill = smoothstep(progress.add(0.04), progress.sub(0.02), radius).mul(0.45);
  // 扩散边缘亮环
  const waveRing = smoothstep(0.055, 0.0, abs(radius.sub(progress))).mul(0.85);

  const pulse = sin(time.mul(12.0)).mul(0.15).add(0.95);
  const mask = clamp(border.add(fill).add(waveRing), 0.0, 1.0).mul(smoothstep(1.0, 0.96, radius));

  const material = new THREE.MeshBasicNodeMaterial();
  material.colorNode = color(colorHex).mul(pulse.mul(2.0));
  material.opacityNode = mask.mul(opacity);
  material.transparent = true;
  material.depthWrite = false;
  material.side = THREE.DoubleSide;
  material.blending = THREE.AdditiveBlending;

  return { material, progress, opacity };
}

/**
 * TSL 螺旋灵光柱 / 聚灵光带材质（掌天瓶催熟 / 突破光柱 / 打坐灵丝）
 */
export function createSpiritBeamMaterial(
  bottomHex: string,
  topHex: string,
  spiralFreq = 6.0
): {
  material: THREE.MeshBasicNodeMaterial;
  opacityUniform: FloatUniform;
} {
  const opacityUniform = uniform(1.0);
  const coord = uv();

  const spiral = sin(coord.x.mul(Math.PI * 2 * spiralFreq).add(coord.y.mul(10.0)).sub(time.mul(7.0)))
    .mul(0.5)
    .add(0.5);
  const verticalFade = smoothstep(0.0, 0.14, coord.y).mul(smoothstep(1.0, 0.18, coord.y));
  const intensity = spiral.mul(0.65).add(0.35).mul(verticalFade);

  const col = mix(color(bottomHex), color(topHex), coord.y).mul(float(2.4));

  const material = new THREE.MeshBasicNodeMaterial();
  material.colorNode = col;
  material.opacityNode = intensity.mul(opacityUniform);
  material.transparent = true;
  material.depthWrite = false;
  material.side = THREE.DoubleSide;
  material.blending = THREE.AdditiveBlending;

  return { material, opacityUniform };
}

/**
 * 创建发光金属/法宝节点材质（支持 Bloom 泛光）
 */
export function createGlowStandardMaterial(
  baseHex: string,
  emissiveHex: string,
  emissiveIntensity = 1.2,
  metalness = 0.65,
  roughness = 0.25
): THREE.MeshStandardNodeMaterial {
  const mat = new THREE.MeshStandardNodeMaterial({
    color: baseHex,
    emissive: new THREE.Color(emissiveHex),
    emissiveIntensity,
    metalness,
    roughness,
  });
  return mat;
}

/**
 * 创建单色高亮 TSL 基础发光节点材质
 */
export function createAdditiveGlowMaterial(
  hex: string,
  boost = 2.0,
  opacity = 0.9
): {
  material: THREE.MeshBasicNodeMaterial;
  opacityUniform: FloatUniform;
} {
  const opacityUniform = uniform(opacity);
  const material = new THREE.MeshBasicNodeMaterial();
  material.colorNode = color(hex).mul(float(boost));
  material.opacityNode = opacityUniform;
  material.transparent = true;
  material.depthWrite = false;
  material.side = THREE.DoubleSide;
  material.blending = THREE.AdditiveBlending;
  return { material, opacityUniform };
}

/**
 * 创建精雕三维发光青竹蜂云剑模型（菱形双刃剑身 + TSL 流动青金雷纹 + 展翼鎏金剑格 + 翡翠剑穗）
 */
export function createBambooFlyingSwordMesh(scale = 1.0, golden = false): THREE.Group {
  const group = new THREE.Group();
  const baseHex = golden ? '#ffe48a' : '#4ceeb0';
  const veinHex = golden ? '#ffb830' : '#26ffd0';
  const tipHex = golden ? '#fff6c8' : '#b8fff0';

  // 1. 精雕菱形切面收尖剑刃（自定义 8 棱锋锐几何）
  const bladeLen = 1.12 * scale;
  const halfW = 0.068 * scale;
  const halfT = 0.024 * scale;
  const midY = bladeLen * 0.72;
  const verts = new Float32Array([
    // 剑根 4 点 (0,1,2,3)
    0, 0, halfT,
    halfW * 0.88, 0, 0,
    0, 0, -halfT,
    -halfW * 0.88, 0, 0,
    // 剑脊宽处 4 点 (4,5,6,7)
    0, midY, halfT * 0.9,
    halfW, midY, 0,
    0, midY, -halfT * 0.9,
    -halfW, midY, 0,
    // 锋锐剑尖 (8)
    0, bladeLen, 0,
  ]);
  const indices = [
    // 下段 4 棱面
    0, 1, 5, 0, 5, 4,
    1, 2, 6, 1, 6, 5,
    2, 3, 7, 2, 7, 6,
    3, 0, 4, 3, 4, 7,
    // 剑尖 4 棱面
    4, 5, 8,
    5, 6, 8,
    6, 7, 8,
    7, 4, 8,
    // 剑根封底
    0, 3, 2, 0, 2, 1,
  ];
  const bladeGeo = new THREE.BufferGeometry();
  bladeGeo.setAttribute('position', new THREE.BufferAttribute(verts, 3));
  bladeGeo.setIndex(indices);
  bladeGeo.computeVertexNormals();

  // TSL 流动青金/辟邪雷纹剑刃材质
  const yRatio = clamp(positionLocal.y.div(float(bladeLen)), 0.0, 1.0);
  const energyFlow = sin(yRatio.mul(18.0).sub(time.mul(6.5))).mul(0.5).add(0.5);
  const bambooNodes = smoothstep(0.86, 0.98, sin(yRatio.mul(24.0)).mul(0.5).add(0.5));
  const bladeMat = new THREE.MeshStandardNodeMaterial({
    metalness: 0.78,
    roughness: 0.16,
  });
  bladeMat.colorNode = mix(color(baseHex), color(tipHex), yRatio.mul(0.65));
  bladeMat.emissiveNode = mix(color(veinHex), color(tipHex), yRatio.mul(0.5).add(bambooNodes.mul(0.5)))
    .mul(energyFlow.mul(0.65).add(golden ? 1.25 : 1.05));

  const blade = new THREE.Mesh(bladeGeo, bladeMat);
  blade.position.y = -0.02 * scale;
  group.add(blade);

  // 剑脊流光芯线
  const coreGeo = new THREE.CylinderGeometry(0.008 * scale, 0.016 * scale, bladeLen * 0.76, 6);
  const coreMat = new THREE.MeshBasicNodeMaterial();
  coreMat.colorNode = vec3(golden ? 2.1 : 0.85, golden ? 1.8 : 2.35, golden ? 0.8 : 1.85);
  const core = new THREE.Mesh(coreGeo, coreMat);
  core.position.y = bladeLen * 0.38;
  group.add(core);

  // 2. 展翼鎏金祥云剑格（弧形双翼护手 + 中心翡翠宝珠）
  const guardMat = new THREE.MeshStandardNodeMaterial({
    color: '#e6c26e',
    emissive: new THREE.Color('#a87822'),
    emissiveIntensity: 0.55,
    metalness: 0.88,
    roughness: 0.2,
  });
  const guardCore = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.068 * scale, 0),
    guardMat
  );
  guardCore.scale.set(1.25, 0.75, 0.72);
  guardCore.position.y = -0.04 * scale;
  group.add(guardCore);

  const wingGeo = new THREE.ConeGeometry(0.036 * scale, 0.19 * scale, 5);
  for (const side of [-1, 1]) {
    const wing = new THREE.Mesh(wingGeo, guardMat);
    wing.position.set(side * 0.115 * scale, -0.02 * scale, 0);
    wing.rotation.z = -side * 1.18;
    group.add(wing);
  }

  const gemMat = new THREE.MeshStandardNodeMaterial({
    color: golden ? '#ffdf6b' : '#4effbe',
    emissive: new THREE.Color(golden ? '#ffae24' : '#1aff99'),
    emissiveIntensity: 2.2,
    roughness: 0.12,
    metalness: 0.2,
  });
  const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.034 * scale, 0), gemMat);
  gem.position.set(0, -0.04 * scale, 0.035 * scale);
  group.add(gem);

  // 3. 缠丝剑柄 + 莲瓣鎏金剑首 + 翡翠剑穗
  const gripGeo = new THREE.CylinderGeometry(0.025 * scale, 0.021 * scale, 0.27 * scale, 10);
  const gripMat = new THREE.MeshStandardNodeMaterial({
    color: '#153636',
    roughness: 0.55,
    metalness: 0.25,
  });
  const grip = new THREE.Mesh(gripGeo, gripMat);
  grip.position.y = -0.19 * scale;
  group.add(grip);

  const pommel = new THREE.Mesh(new THREE.OctahedronGeometry(0.045 * scale, 0), guardMat);
  pommel.scale.set(1, 1.25, 1);
  pommel.position.y = -0.35 * scale;
  group.add(pommel);

  const tassel = new THREE.Mesh(new THREE.ConeGeometry(0.028 * scale, 0.16 * scale, 6), gemMat);
  tassel.rotation.x = Math.PI;
  tassel.position.y = -0.46 * scale;
  group.add(tassel);

  return group;
}
