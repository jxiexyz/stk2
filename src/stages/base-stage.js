/**
 * Reusable 3D & 2.5D Illustrated Cartoon World Building Blocks:
 *  - Warm charcoal-espresso ink outline helper (`makeOutlined3DProp`)
 *  - Procedural illustrated textures (shingle/tile roofs, pastel siding, grass tufts)
 *  - Pastel dusk/day-to-night lighting rig with soft shadows + sky gradient
 *  - 2.5D scalloped illustrated cartoon trees & flowering bushes with cast shadows
 *  - Pastel olive-sage lawn & concrete walkway builders
 */

import * as THREE from 'three';
import { hash1, lerp } from '../utils/math.js';

export const TOON_INK_HEX = 0x261e1a;
export const TOON_INK_CSS = '#261e1a';

const OUTLINE_MAT_CACHE = new Map();

export function getOutlineMaterial(color = TOON_INK_HEX) {
  if (!OUTLINE_MAT_CACHE.has(color)) {
    OUTLINE_MAT_CACHE.set(color, new THREE.MeshBasicMaterial({ color, side: THREE.BackSide }));
  }
  return OUTLINE_MAT_CACHE.get(color);
}

export function makeOutlined3DProp(
  geometry,
  material,
  outlineScale = 1.045,
  { castShadow = true, receiveShadow = true, outlineColor = TOON_INK_HEX } = {}
) {
  const group = new THREE.Group();
  const main = new THREE.Mesh(geometry, material);
  main.castShadow = castShadow;
  main.receiveShadow = receiveShadow;
  group.add(main);
  if (Array.isArray(outlineScale) || outlineScale > 1.0) {
    const outline = new THREE.Mesh(geometry, getOutlineMaterial(outlineColor));
    if (Array.isArray(outlineScale)) {
      outline.scale.set(outlineScale[0], outlineScale[1], outlineScale[2]);
    } else {
      outline.scale.setScalar(outlineScale);
    }
    group.add(outline);
  }
  return { group, main };
}

export function createPastelSkyTexture(night = 0) {
  const c = document.createElement('canvas');
  c.width = 16;
  c.height = 512;
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, 512);

  const topDay = new THREE.Color('#978cb3');
  const midDay = new THREE.Color('#c8aebc');
  const botDay = new THREE.Color('#efd3c4');

  const topNight = new THREE.Color('#0c1428');
  const midNight = new THREE.Color('#182442');
  const botNight = new THREE.Color('#273558');

  g.addColorStop(0.0, '#' + topDay.clone().lerp(topNight, night).getHexString());
  g.addColorStop(0.45, '#' + midDay.clone().lerp(midNight, night).getHexString());
  g.addColorStop(1.0, '#' + botDay.clone().lerp(botNight, night).getHexString());

  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 16, 512);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createRoofTileTexture(baseHex = '#685f5b') {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  const base = new THREE.Color(baseHex);
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 512, 512);
  const rows = 14;
  const cols = 8;
  const rh = 512 / rows;
  const cw = 512 / cols;
  for (let r = 0; r < rows; r++) {
    const offset = (r % 2) * (cw * 0.5);
    for (let col = -1; col <= cols; col++) {
      const shade = 0.92 + hash1(r * 31 + col * 17) * 0.14;
      const tileCol = base.clone().multiplyScalar(shade);
      ctx.fillStyle = '#' + tileCol.getHexString();
      ctx.fillRect(col * cw + offset + 2, r * rh + 2, cw - 4, rh - 4);
      ctx.fillStyle = 'rgba(38, 30, 26, 0.28)';
      ctx.fillRect(col * cw + offset, (r + 1) * rh - 3, cw, 3);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createStuccoTexture(baseHex = '#c8d4c4', horizontalSiding = true) {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 256, 256);

  if (horizontalSiding) {
    // Clean suburban clapboard siding lines
    const planks = 10;
    const ph = 256 / planks;
    for (let i = 0; i < planks; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.06)' : 'rgba(38,30,26,0.04)';
      ctx.fillRect(0, i * ph, 256, ph);
      ctx.fillStyle = 'rgba(38,30,26,0.16)';
      ctx.fillRect(0, (i + 1) * ph - 2, 256, 2);
    }
  } else {
    for (let i = 0; i < 48; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(55,46,36,0.05)' : 'rgba(255,250,240,0.05)';
      ctx.beginPath();
      ctx.arc(hash1(i * 3.1) * 256, hash1(i * 7.3) * 256, 12 + hash1(i * 11.7) * 24, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createCartoonLawnTexture(baseHex = '#a8be6a') {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 512, 512);

  // Subtle pastel color patches
  for (let i = 0; i < 36; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(130, 158, 72, 0.22)' : 'rgba(196, 214, 128, 0.18)';
    ctx.beginPath();
    ctx.ellipse(
      hash1(i * 5.7) * 512,
      hash1(i * 9.3) * 512,
      26 + hash1(i * 3.1) * 44,
      16 + hash1(i * 4.9) * 28,
      0,
      0,
      Math.PI * 2
    );
    ctx.fill();
  }

  // Hand-drawn 2D grass tuft strokes (signature detail in reference)
  ctx.strokeStyle = 'rgba(66, 84, 42, 0.58)';
  ctx.lineWidth = 2.6;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (let i = 0; i < 72; i++) {
    const gx = hash1(i * 13.7 + 1) * 490 + 10;
    const gy = hash1(i * 19.1 + 3) * 490 + 10;
    const s = 0.75 + hash1(i * 7.7) * 0.55;
    ctx.beginPath();
    ctx.moveTo(gx - 6 * s, gy - 8 * s);
    ctx.lineTo(gx - 2 * s, gy);
    ctx.lineTo(gx, gy - 11 * s);
    ctx.lineTo(gx + 3 * s, gy);
    ctx.lineTo(gx + 7 * s, gy - 7 * s);
    ctx.stroke();
  }

  // Tiny scattered pastel blossoms on grass
  const dotColors = ['#f6f2e8', '#9ec5e6', '#e8a298'];
  for (let i = 0; i < 26; i++) {
    ctx.fillStyle = dotColors[i % dotColors.length];
    ctx.beginPath();
    ctx.arc(hash1(i * 23.3 + 2) * 500 + 6, hash1(i * 29.7 + 5) * 500 + 6, 2.8, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(5, 5);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * 2.5D Illustrated Scalloped Cartoon Tree (CanvasTexture plane with castShadow)
 */
export function createCartoonTree25D({
  canopyColor = '#709848',
  highlightColor = '#93b65d',
  shadowColor = '#4e7134',
  trunkColor = '#7d563c',
  scale = 1.0,
} = {}) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 640;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 512, 640);

  // Trunk
  ctx.fillStyle = trunkColor;
  ctx.strokeStyle = TOON_INK_CSS;
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(220, 340);
  ctx.lineTo(292, 340);
  ctx.lineTo(312, 622);
  ctx.lineTo(200, 622);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Trunk cel shadow
  ctx.fillStyle = 'rgba(38, 30, 26, 0.22)';
  ctx.fillRect(262, 345, 36, 272);

  // Fluffy scalloped cloud canopy
  const puffs = [
    [256, 210, 148],
    [152, 264, 112],
    [360, 268, 110],
    [182, 146, 98],
    [332, 152, 96],
    [256, 112, 92],
  ];

  // Outer ink silhouette first
  ctx.fillStyle = TOON_INK_CSS;
  for (const [x, y, r] of puffs) {
    ctx.beginPath();
    ctx.arc(x, y, r + 10, 0, Math.PI * 2);
    ctx.fill();
  }

  // Main canopy base
  ctx.fillStyle = canopyColor;
  for (const [x, y, r] of puffs) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Cel-shaded underside shadow puffs
  ctx.fillStyle = shadowColor;
  for (const [x, y, r] of [
    [164, 294, 88],
    [262, 296, 108],
    [354, 296, 86],
  ]) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Sunlit top highlight arcs
  ctx.fillStyle = highlightColor;
  for (const [x, y, r] of [
    [248, 102, 62],
    [174, 142, 64],
    [322, 148, 58],
    [142, 240, 56],
  ]) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Internal cartoon scallop contour arcs
  ctx.strokeStyle = TOON_INK_CSS;
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(178, 224, 58, Math.PI * 0.2, Math.PI * 0.85);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(326, 222, 54, Math.PI * 0.15, Math.PI * 0.8);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.MeshLambertMaterial({
    map: tex,
    transparent: true,
    alphaTest: 0.45,
    side: THREE.DoubleSide,
    emissive: new THREE.Color(0xffffff),
    emissiveMap: tex,
    emissiveIntensity: 0.22,
  });

  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(3.8 * scale, 4.75 * scale), mat);
  mesh.position.y = 2.32 * scale;
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

/**
 * 2.5D Illustrated Flowering Bush (coral, white, or periwinkle blossoms like reference)
 */
export function createCartoonBush25D({
  leafColor = '#5b8a42',
  highlightColor = '#7aa957',
  shadowColor = '#3f6430',
  flowerColor = '#f08a7a', // coral-pink | '#f8f6ee' white | '#8cb4e6' periwinkle | null
  seed = 1,
  scale = 1.0,
} = {}) {
  const c = document.createElement('canvas');
  c.width = 384;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 384, 256);

  const puffs = [
    [192, 138, 86],
    [106, 166, 68],
    [278, 166, 68],
    [146, 114, 62],
    [240, 118, 60],
  ];

  ctx.fillStyle = TOON_INK_CSS;
  for (const [x, y, r] of puffs) {
    ctx.beginPath();
    ctx.arc(x, y, r + 8, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = leafColor;
  for (const [x, y, r] of puffs) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = shadowColor;
  ctx.beginPath();
  ctx.ellipse(192, 198, 138, 42, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = highlightColor;
  for (const [x, y, r] of [
    [144, 102, 34],
    [234, 106, 32],
    [192, 116, 38],
  ]) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Flat bottom trim
  ctx.clearRect(0, 224, 384, 32);
  ctx.strokeStyle = TOON_INK_CSS;
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(46, 222);
  ctx.lineTo(338, 222);
  ctx.stroke();

  // Deterministic blossoms
  if (flowerColor) {
    for (let i = 0; i < 11; i++) {
      const fx = 84 + hash1(seed * 17 + i * 7.3) * 216;
      const fy = 92 + hash1(seed * 23 + i * 11.1) * 102;
      ctx.fillStyle = flowerColor;
      ctx.beginPath();
      ctx.arc(fx, fy, 7.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(fx, fy, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.MeshLambertMaterial({
    map: tex,
    transparent: true,
    alphaTest: 0.45,
    side: THREE.DoubleSide,
    emissive: new THREE.Color(0xffffff),
    emissiveMap: tex,
    emissiveIntensity: 0.24,
  });

  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1.55 * scale, 1.04 * scale), mat);
  mesh.position.y = 0.44 * scale;
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

export function createDayNightLightRig(scene, root, renderer) {
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const skyTexDay = createPastelSkyTexture(0);
  const skyTexNight = createPastelSkyTexture(1);
  const fogDay = new THREE.Color(0xe8d5cc);
  const fogNight = new THREE.Color(0x131d36);
  scene.background = skyTexDay;
  scene.fog = new THREE.Fog(0xe8d5cc, 15, 38);

  const hemiLight = new THREE.HemisphereLight(0xfef4ec, 0x768a4d, 1.25);
  root.add(hemiLight);

  const sunLight = new THREE.DirectionalLight(0xfff1dc, 2.15);
  sunLight.position.set(5.4, 7.2, 6.2);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.width = 1024;
  sunLight.shadow.mapSize.height = 1024;
  sunLight.shadow.camera.near = 1;
  sunLight.shadow.camera.far = 28;
  sunLight.shadow.camera.left = -8.0;
  sunLight.shadow.camera.right = 8.0;
  sunLight.shadow.camera.top = 8.0;
  sunLight.shadow.camera.bottom = -6.0;
  sunLight.shadow.bias = -0.0008;
  root.add(sunLight);

  const moonLight = new THREE.DirectionalLight(0x7ca2e0, 0.0);
  moonLight.position.set(-4.2, 6.8, 6.0);
  root.add(moonLight);

  return {
    hemiLight,
    sunLight,
    moonLight,
    applyNight(night = 0) {
      if (night <= 0.02) {
        scene.background = skyTexDay;
      } else if (night >= 0.98) {
        scene.background = skyTexNight;
      } else {
        const dayCol = new THREE.Color(0xc8aebc);
        const nightCol = new THREE.Color(0x141f38);
        scene.background = dayCol.lerp(nightCol, night);
      }
      scene.fog.color.copy(fogDay).lerp(fogNight, night);
      sunLight.intensity = lerp(2.15, 0.12, night);
      hemiLight.intensity = lerp(1.28, 0.38, night);
      moonLight.intensity = lerp(0.0, 0.72, night);
    },
  };
}

export function addOutdoorVillageGround(root, { excludeFootprint = null } = {}) {
  const lawnTex = createCartoonLawnTexture('#a8be6a');
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(42, 42),
    new THREE.MeshLambertMaterial({ map: lawnTex })
  );
  ground.rotation.x = -Math.PI * 0.5;
  ground.receiveShadow = true;
  root.add(ground);

  const lane = new THREE.Mesh(
    new THREE.BoxGeometry(24, 0.04, 1.45),
    new THREE.MeshLambertMaterial({ color: 0xd6d2c8 })
  );
  lane.position.set(0, 0.02, 4.95);
  lane.receiveShadow = true;
  root.add(lane);

  // Soft pastel hills in background
  const hillMat = new THREE.MeshLambertMaterial({ color: 0x8aa668 });
  for (const h of [
    { x: -9.5, z: -15.5, sx: 11, sy: 4.0, sz: 6 },
    { x: 3.5, z: -17.0, sx: 14, sy: 4.8, sz: 7 },
    { x: 14.0, z: -14.0, sx: 10, sy: 3.6, sz: 6 },
  ]) {
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), hillMat);
    mesh.position.set(h.x, -0.8, h.z);
    mesh.scale.set(h.sx, h.sy, h.sz);
    root.add(mesh);
  }

  // Illustrated 2.5D scalloped cartoon trees
  for (const tp of [
    { x: -4.6, z: -4.2, s: 1.15 },
    { x: 3.9, z: -4.6, s: 1.25 },
    { x: 5.8, z: 2.2, s: 0.95 },
    { x: -6.0, z: 1.1, s: 1.0 },
  ]) {
    const tree = createCartoonTree25D({ scale: tp.s });
    tree.position.x = tp.x;
    tree.position.z = tp.z;
    root.add(tree);
  }

  // Scattered flowering bushes near perimeter
  for (const bp of [
    { x: -3.2, z: 0.2, flower: '#f08a7a', seed: 2 },
    { x: 2.9, z: 0.3, flower: '#f8f6ee', seed: 5 },
    { x: 4.4, z: 0.6, flower: '#8cb4e6', seed: 8 },
  ]) {
    if (excludeFootprint && excludeFootprint(bp.x, bp.z)) continue;
    const bush = createCartoonBush25D({ flowerColor: bp.flower, seed: bp.seed, scale: 0.85 });
    bush.position.x = bp.x;
    bush.position.z = bp.z;
    root.add(bush);
  }
}
