/**
 * Flagship Illustrated Cartoon Suburban House 3D Stage (`stageId: 'suburban-house'`).
 *
 * Visual Composition:
 *  - Mint-sage craftsman suburban house with dark pitched gable roof, brick chimney,
 *    white porch columns & railings, terracotta red front door, hanging flower baskets,
 *    and flanked by pastel neighbor houses.
 *  - Scalloped 2.5D cartoon trees & flowering bushes (coral, white, periwinkle)
 *    with crisp charcoal-espresso outlines (#261e1a) and real 3D cast shadows.
 *  - Olive-sage illustrated lawn with grass tufts, concrete walkway, and scattered papers.
 *  - Built-in cast of full-body 2.5D illustrated cartoon characters:
 *      * protagonist (green cap, red plaid flannel, teal hiking backpack, front/back view)
 *      * agent (receding hair, tan suit & tie, leather briefcase)
 *      * stranger (red cap, blue jacket, stack of cash)
 *      * crowd (optional additional cartoon visitors on the lawn)
 *  - 100% deterministic.
 */

import * as THREE from 'three';
import { clamp01, evalField, hash1 } from '../utils/math.js';
import { createCartoonCharacter25D } from '../characters/stickman-25d.js';
import { evaluateDioramaCamera } from '../camera/camera-director.js';
import {
  TOON_INK_CSS,
  TOON_INK_HEX,
  makeOutlined3DProp,
  createStuccoTexture,
  createCartoonLawnTexture,
  createCartoonTree25D,
  createCartoonBush25D,
  createDayNightLightRig,
} from './base-stage.js';

function createHouseFacadeTexture({
  wallColor = '#c8d4c4',
  trimColor = '#f2efe6',
  doorColor = '#b94735',
  shutterColor = '#7d8a7e',
  windowGlow = 0,
} = {}) {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 512;
  const ctx = c.getContext('2d');
  const ink = TOON_INK_CSS;

  // Horizontal siding planks
  ctx.fillStyle = wallColor;
  ctx.fillRect(0, 0, 1024, 512);
  for (let y = 0; y < 512; y += 34) {
    ctx.fillStyle = 'rgba(38, 30, 26, 0.14)';
    ctx.fillRect(0, y, 1024, 3);
  }

  // Soft porch ceiling shadow gradient at top
  const porchShade = ctx.createLinearGradient(0, 0, 0, 190);
  porchShade.addColorStop(0, 'rgba(38, 30, 26, 0.24)');
  porchShade.addColorStop(1, 'rgba(38, 30, 26, 0)');
  ctx.fillStyle = porchShade;
  ctx.fillRect(0, 0, 1024, 190);

  // Helper to draw a framed suburban window with shutters
  const drawWindow = (wx, wy, ww, wh) => {
    // Shutters
    ctx.fillStyle = shutterColor;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 6;
    ctx.fillRect(wx - 46, wy + 8, 42, wh - 16);
    ctx.strokeRect(wx - 46, wy + 8, 42, wh - 16);
    ctx.fillRect(wx + ww + 4, wy + 8, 42, wh - 16);
    ctx.strokeRect(wx + ww + 4, wy + 8, 42, wh - 16);

    // Outer white trim
    ctx.fillStyle = trimColor;
    ctx.fillRect(wx - 14, wy - 14, ww + 28, wh + 28);
    ctx.strokeRect(wx - 14, wy - 14, ww + 28, wh + 28);

    // Glass pane
    const glassCol = windowGlow > 0.2 ? '#fde68a' : '#d6dfe6';
    ctx.fillStyle = glassCol;
    ctx.fillRect(wx, wy, ww, wh);
    ctx.strokeRect(wx, wy, ww, wh);

    // Diagonal highlight reflection
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.beginPath();
    ctx.moveTo(wx + 12, wy + wh - 12);
    ctx.lineTo(wx + ww * 0.55, wy + 12);
    ctx.lineTo(wx + ww * 0.78, wy + 12);
    ctx.lineTo(wx + 36, wy + wh - 12);
    ctx.closePath();
    ctx.fill();

    // Window muntin crossbars
    ctx.strokeStyle = trimColor;
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(wx + ww * 0.5, wy);
    ctx.lineTo(wx + ww * 0.5, wy + wh);
    ctx.moveTo(wx, wy + wh * 0.5);
    ctx.lineTo(wx + ww, wy + wh * 0.5);
    ctx.stroke();
    ctx.strokeStyle = ink;
    ctx.lineWidth = 3;
    ctx.strokeRect(wx, wy, ww, wh);
  };

  drawWindow(135, 138, 186, 206);
  drawWindow(703, 138, 186, 206);

  // Center red-terracotta front door
  const dx = 432;
  const dy = 112;
  const dw = 160;
  const dh = 368;
  ctx.fillStyle = trimColor;
  ctx.strokeStyle = ink;
  ctx.lineWidth = 7;
  ctx.fillRect(dx - 16, dy - 16, dw + 32, dh + 16);
  ctx.strokeRect(dx - 16, dy - 16, dw + 32, dh + 16);

  ctx.fillStyle = doorColor;
  ctx.fillRect(dx, dy, dw, dh);
  ctx.strokeRect(dx, dy, dw, dh);

  // Small door glass pane
  ctx.fillStyle = windowGlow > 0.2 ? '#fef08a' : '#efe3be';
  ctx.fillRect(dx + 38, dy + 38, dw - 76, 72);
  ctx.strokeRect(dx + 38, dy + 38, dw - 76, 72);

  // Brass doorknob
  ctx.fillStyle = '#e2b857';
  ctx.beginPath();
  ctx.arc(dx + dw - 28, dy + 206, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // House number plaque above door
  ctx.fillStyle = '#4a433d';
  ctx.fillRect(dx + 48, dy - 42, 64, 22);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createHangingBasket25D() {
  const c = document.createElement('canvas');
  c.width = 160;
  c.height = 160;
  const ctx = c.getContext('2d');
  const ink = TOON_INK_CSS;

  // Hanging chains
  ctx.strokeStyle = ink;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(80, 6); ctx.lineTo(44, 72);
  ctx.moveTo(80, 6); ctx.lineTo(116, 72);
  ctx.stroke();

  // Foliage puffs
  ctx.fillStyle = '#5c8c44';
  ctx.strokeStyle = ink;
  ctx.lineWidth = 6;
  for (const [x, y, r] of [[52, 74, 24], [80, 64, 28], [108, 74, 24]]) {
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  }

  // Coral blossoms
  ctx.fillStyle = '#f08a7a';
  for (const [x, y] of [[56, 68], [80, 56], [102, 70], [72, 78]]) {
    ctx.beginPath(); ctx.arc(x, y, 7, 0, Math.PI * 2); ctx.fill();
  }

  // Terracotta hanging pot
  ctx.fillStyle = '#b45c3e';
  ctx.beginPath();
  ctx.moveTo(42, 84);
  ctx.lineTo(118, 84);
  ctx.lineTo(104, 132);
  ctx.lineTo(56, 132);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.MeshLambertMaterial({
    map: tex,
    transparent: true,
    alphaTest: 0.42,
    side: THREE.DoubleSide,
    emissive: new THREE.Color(0xffffff),
    emissiveMap: tex,
    emissiveIntensity: 0.22,
  });
  return new THREE.Mesh(new THREE.PlaneGeometry(0.55, 0.55), mat);
}

function createRolledNewspaperProp() {
  const { group } = makeOutlined3DProp(
    new THREE.CylinderGeometry(0.042, 0.042, 0.34, 10),
    new THREE.MeshLambertMaterial({ color: 0xe8e4da }),
    1.12
  );
  group.rotation.z = Math.PI * 0.5;
  const band = new THREE.Mesh(
    new THREE.CylinderGeometry(0.045, 0.045, 0.045, 10),
    new THREE.MeshLambertMaterial({ color: 0x3b6ca8 })
  );
  group.add(band);
  return group;
}

export class SuburbanHouseStage {
  constructor(scene, renderer, camera) {
    this.scene = scene;
    this.renderer = renderer;
    this.camera = camera;

    this.root = new THREE.Group();
    scene.add(this.root);

    this.lightRig = createDayNightLightRig(scene, this.root, renderer);
    this._buildLawnAndWalkway();
    this._buildMainHouse();
    this._buildNeighborHouses();
    this._buildFoliage();
    this._buildProps();
    this._buildCast();
  }

  _buildLawnAndWalkway() {
    const lawnTex = createCartoonLawnTexture('#a8be6a');
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(42, 42),
      new THREE.MeshLambertMaterial({ map: lawnTex })
    );
    ground.rotation.x = -Math.PI * 0.5;
    ground.receiveShadow = true;
    this.root.add(ground);

    // Concrete straight walkway from porch toward camera
    const walkMat = new THREE.MeshLambertMaterial({ color: 0xd8d4ca });
    const walkway = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.04, 8.8), walkMat);
    walkway.position.set(0, 0.02, 2.8);
    walkway.receiveShadow = true;
    this.root.add(walkway);

    // Subtle dark ink walkway border strips
    const edgeMat = new THREE.MeshBasicMaterial({ color: TOON_INK_HEX });
    for (const sx of [-0.49, 0.49]) {
      const edge = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.045, 8.8), edgeMat);
      edge.position.set(sx, 0.022, 2.8);
      this.root.add(edge);
    }
  }

  _buildMainHouse() {
    const house = new THREE.Group();
    house.position.set(0, 0, -3.2);
    this.root.add(house);

    const trimMat = new THREE.MeshLambertMaterial({ color: 0xf0ede4 });
    const roofMat = new THREE.MeshLambertMaterial({ color: 0x665f5b });
    const mintWallMat = new THREE.MeshLambertMaterial({ map: createStuccoTexture('#c8d4c4', true) });

    // Main house box
    const { group: body } = makeOutlined3DProp(
      new THREE.BoxGeometry(5.6, 2.85, 3.6),
      mintWallMat,
      [1.014, 1.022, 1.016]
    );
    body.position.set(0, 1.55, 0);
    house.add(body);

    // Illustrated front facade plane (windows, shutters, red door)
    this.facadeDayTex = createHouseFacadeTexture({ windowGlow: 0 });
    this.facadeNightTex = createHouseFacadeTexture({ windowGlow: 1 });
    this.facadeMat = new THREE.MeshLambertMaterial({
      map: this.facadeDayTex,
      emissive: new THREE.Color(0xffffff),
      emissiveMap: this.facadeDayTex,
      emissiveIntensity: 0.22,
    });
    const facadePlane = new THREE.Mesh(new THREE.PlaneGeometry(5.48, 2.74), this.facadeMat);
    facadePlane.position.set(0, 1.56, 1.815);
    facadePlane.receiveShadow = true;
    house.add(facadePlane);

    // Foundation slab + porch deck
    const { group: porchDeck } = makeOutlined3DProp(
      new THREE.BoxGeometry(5.9, 0.36, 1.35),
      new THREE.MeshLambertMaterial({ color: 0xb9c5b4 }),
      [1.012, 1.08, 1.03]
    );
    porchDeck.position.set(0, 0.18, 2.45);
    house.add(porchDeck);

    // Porch steps
    const { group: step } = makeOutlined3DProp(
      new THREE.BoxGeometry(1.18, 0.18, 0.45),
      trimMat,
      [1.04, 1.15, 1.08]
    );
    step.position.set(0, 0.09, 3.25);
    house.add(step);

    // Porch fascia beam
    const { group: beam } = makeOutlined3DProp(
      new THREE.BoxGeometry(6.15, 0.28, 1.55),
      trimMat,
      [1.01, 1.1, 1.03]
    );
    beam.position.set(0, 2.88, 2.42);
    house.add(beam);

    // 4 white porch columns
    for (const cx of [-2.72, -0.78, 0.78, 2.72]) {
      const { group: col } = makeOutlined3DProp(
        new THREE.BoxGeometry(0.18, 2.45, 0.18),
        trimMat,
        [1.18, 1.02, 1.18]
      );
      col.position.set(cx, 1.56, 2.98);
      house.add(col);
    }

    // Porch railings (left and right of steps)
    for (const side of [-1, 1]) {
      const rx = side * 1.75;
      const { group: topRail } = makeOutlined3DProp(
        new THREE.BoxGeometry(1.88, 0.08, 0.08),
        trimMat,
        [1.02, 1.35, 1.35]
      );
      topRail.position.set(rx, 1.08, 2.98);
      house.add(topRail);

      for (let i = -3; i <= 3; i++) {
        const picket = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.72, 0.045), trimMat);
        picket.position.set(rx + i * 0.24, 0.72, 2.98);
        picket.castShadow = true;
        house.add(picket);
      }
    }

    // Hanging flower baskets
    for (const bx of [-1.76, 1.76]) {
      const basket = createHangingBasket25D();
      basket.position.set(bx, 2.42, 2.86);
      house.add(basket);
    }

    // Pitched triangular gable roof (extruded prism)
    const gableShape = new THREE.Shape();
    gableShape.moveTo(-3.15, 0);
    gableShape.lineTo(0, 1.48);
    gableShape.lineTo(3.15, 0);
    gableShape.closePath();

    const gableGeo = new THREE.ExtrudeGeometry(gableShape, { depth: 4.9, bevelEnabled: false });
    gableGeo.translate(0, 0, -2.1);
    const { group: gable } = makeOutlined3DProp(gableGeo, mintWallMat, [1.015, 1.03, 1.01]);
    gable.position.set(0, 2.98, 0.3);
    house.add(gable);

    // Roof slopes
    const slopeGeo = new THREE.BoxGeometry(3.65, 0.18, 5.25);
    const { group: leftRoof } = makeOutlined3DProp(slopeGeo, roofMat, [1.02, 1.2, 1.01]);
    leftRoof.position.set(-1.58, 3.74, 0.65);
    leftRoof.rotation.z = 0.43;
    house.add(leftRoof);

    const { group: rightRoof } = makeOutlined3DProp(slopeGeo, roofMat, [1.02, 1.2, 1.01]);
    rightRoof.position.set(1.58, 3.74, 0.65);
    rightRoof.rotation.z = -0.43;
    house.add(rightRoof);

    // Brick chimney on left slope
    const { group: chimney } = makeOutlined3DProp(
      new THREE.BoxGeometry(0.56, 1.35, 0.56),
      new THREE.MeshLambertMaterial({ color: 0xa45d43 }),
      [1.08, 1.04, 1.08]
    );
    chimney.position.set(-2.22, 3.88, 1.0);
    house.add(chimney);
  }

  _buildNeighborHouses() {
    // Pale blue neighbor house on left
    const leftWall = new THREE.MeshLambertMaterial({ map: createStuccoTexture('#cbd9e8', true) });
    const { group: leftHouse } = makeOutlined3DProp(
      new THREE.BoxGeometry(4.0, 4.4, 3.4),
      leftWall,
      [1.015, 1.015, 1.015]
    );
    leftHouse.position.set(-5.3, 2.2, -3.9);
    this.root.add(leftHouse);

    // Warm rose-beige neighbor house on right
    const rightWall = new THREE.MeshLambertMaterial({ map: createStuccoTexture('#d8c6be', true) });
    const { group: rightHouse } = makeOutlined3DProp(
      new THREE.BoxGeometry(4.0, 4.4, 3.4),
      rightWall,
      [1.015, 1.015, 1.015]
    );
    rightHouse.position.set(5.3, 2.2, -3.9);
    this.root.add(rightHouse);
  }

  _buildFoliage() {
    // Big scalloped trees behind left & right edges of main house
    const leftTree = createCartoonTree25D({ scale: 1.28 });
    leftTree.position.set(-3.0, 2.95, -4.4);
    this.root.add(leftTree);

    const rightTree = createCartoonTree25D({
      canopyColor: '#5e8842',
      highlightColor: '#7ea556',
      shadowColor: '#436430',
      scale: 1.35,
    });
    rightTree.position.set(2.9, 3.1, -4.5);
    this.root.add(rightTree);

    // 6 flowering bushes along the porch front (matching reference colors!)
    const bushSpecs = [
      { x: -2.95, z: -0.05, flower: '#f08a7a', seed: 1, s: 0.96 },
      { x: -2.05, z: 0.12, flower: null, seed: 2, s: 0.88 },
      { x: -1.18, z: 0.08, flower: '#f08a7a', seed: 3, s: 0.90 },
      { x: 1.22, z: 0.08, flower: '#f8f6ee', seed: 4, s: 0.88 },
      { x: 2.12, z: 0.12, flower: null, seed: 5, s: 0.86 },
      { x: 3.05, z: 0.02, flower: '#8cb4e6', seed: 6, s: 0.98 },
    ];
    for (const b of bushSpecs) {
      const bush = createCartoonBush25D({ flowerColor: b.flower, seed: b.seed, scale: b.s });
      bush.position.x = b.x;
      bush.position.z = b.z;
      this.root.add(bush);
    }
  }

  _buildProps() {
    this.papers = [];
    for (const [x, z, rotY] of [
      [-0.85, 2.35, 0.35],
      [1.12, 1.35, -0.42],
    ]) {
      const p = createRolledNewspaperProp();
      p.position.set(x, 0.05, z);
      p.rotation.y = rotY;
      this.root.add(p);
      this.papers.push(p);
    }
  }

  _buildCast() {
    // 1. Protagonist (green cap, red plaid flannel, teal hiking backpack)
    this.protagonist = createCartoonCharacter25D({
      shirtColor: '#c94a3b',
      outfit: 'flannel',
      pantsColor: '#48596e',
      headwear: 'cap',
      headwearColor: '#2d7d52',
      hairStyle: 'short',
      hairColor: '#4a3224',
      backpack: { color: '#1f7fa6', bottle: true },
      view: 'back',
      scale: 1.02,
    });
    this.root.add(this.protagonist.root);

    // 2. Suited Agent (receding hair, tan suit & tie, brown briefcase)
    this.agent = createCartoonCharacter25D({
      shirtColor: '#cbb28c',
      outfit: 'suit',
      tieColor: '#5e2c1f',
      pantsColor: '#cbb28c',
      headwear: 'none',
      hairStyle: 'receding',
      hairColor: '#3a261b',
      leftProp: 'briefcase',
      view: 'front',
      scale: 0.98,
    });
    this.root.add(this.agent.root);

    // 3. Left Stranger (red cap, blue work jacket, holding cash)
    this.stranger = createCartoonCharacter25D({
      shirtColor: '#4e7eb8',
      outfit: 'jacket',
      pantsColor: '#374151',
      headwear: 'cap',
      headwearColor: '#c44536',
      hairStyle: 'short',
      hairColor: '#b35c2e',
      rightProp: 'cash',
      view: 'front',
      scale: 0.98,
    });
    this.root.add(this.stranger.root);

    // 4. Optional lawn crowd (6 extra cartoon visitors)
    const crowdDefs = [
      { shirtColor: '#d97757', outfit: 'casual', headwear: 'none', hairStyle: 'bob', hairColor: '#3c2418', rightProp: 'coffee' },
      { shirtColor: '#5b8a72', outfit: 'jacket', headwear: 'cap', headwearColor: '#3b4f6b', leftProp: 'phone' },
      { shirtColor: '#8b6f9c', outfit: 'casual', headwear: 'hijab', headwearColor: '#6d5082', robeMode: true },
      { shirtColor: '#c7a26b', outfit: 'suit', headwear: 'none', hairStyle: 'parted', leftProp: 'clipboard' },
      { shirtColor: '#4a7c9b', outfit: 'flannel', headwear: 'none', hairStyle: 'short', rightProp: 'newspaper' },
      { shirtColor: '#b85a5a', outfit: 'casual', headwear: 'cap', headwearColor: '#2f5e46', leftProp: 'cash' },
    ];
    this.crowdMembers = crowdDefs.map((def, idx) => {
      const ch = createCartoonCharacter25D({ ...def, scale: 0.92 });
      const angle = (idx / crowdDefs.length) * Math.PI * 1.4 - Math.PI * 0.7;
      const dist = 2.0 + hash1(idx * 11.3) * 1.1;
      ch.basePos = [Math.sin(angle) * dist, 0, 1.3 + Math.cos(angle) * 0.85];
      ch.root.visible = false;
      this.root.add(ch.root);
      return ch;
    });
  }

  evaluateBeat(beat, localTime, globalTime) {
    const dur = Math.max(0.1, (beat.end ?? 1) - (beat.start ?? 0));
    const u = clamp01(localTime / dur);
    const d = beat.diorama || {};

    // Camera choreography
    if (beat.dioramaCamera) {
      evaluateDioramaCamera(this.camera, beat.dioramaCamera, u, globalTime);
    }

    // Day / night lighting
    const night = clamp01(evalField(d.night, u, localTime, globalTime, 0));
    this.lightRig.applyNight(night);

    const targetFacade = night > 0.45 ? this.facadeNightTex : this.facadeDayTex;
    if (this.facadeMat.map !== targetFacade) {
      this.facadeMat.map = targetFacade;
      this.facadeMat.emissiveMap = targetFacade;
      this.facadeMat.needsUpdate = true;
    }

    // Papers visibility
    const showPapers = evalField(d.papers, u, localTime, globalTime, true);
    for (const p of this.papers) p.visible = Boolean(showPapers);

    // Helper to update a character from beat.diorama[key]
    const applyChar = (char, spec, defaultPos, defaultView = 'front') => {
      const cfg = spec || {};
      const visible = evalField(cfg.visible, u, localTime, globalTime, true);
      const pos = evalField(cfg.pos, u, localTime, globalTime, defaultPos);
      const ry = evalField(cfg.ry, u, localTime, globalTime, 0);
      const expr = evalField(cfg.expr, u, localTime, globalTime, 'neutral');
      const view = evalField(cfg.view, u, localTime, globalTime, defaultView);
      const icons = evalField(cfg.icons, u, localTime, globalTime, {});
      const leftArmZ = evalField(cfg.leftArmZ, u, localTime, globalTime, 0.14);
      const rightArmZ = evalField(cfg.rightArmZ, u, localTime, globalTime, -0.14);
      const headTiltZ = evalField(cfg.headTiltZ, u, localTime, globalTime, 0);
      const walkPhase = evalField(cfg.walkPhase, u, localTime, globalTime, null);
      const bob = evalField(cfg.bob, u, localTime, globalTime, Math.sin(globalTime * 2.2) * 0.012);

      char.setExpression(expr);
      char.setNightBlend(night);
      char.setIcons(icons);
      char.setPose({
        x: pos[0],
        y: pos[1],
        z: pos[2],
        ry,
        bob,
        leftArmZ,
        rightArmZ,
        headTiltZ,
        walkPhase,
        view,
        visible,
      });
      if (visible) char.faceCameraY(this.camera.position, ry);
    };

    applyChar(this.protagonist, d.protagonist, [0.05, 0, 3.85], 'back');
    applyChar(this.agent, d.agent, [1.15, 0, 2.35], 'front');
    applyChar(this.stranger, d.stranger, [-1.65, 0, 2.75], 'front');

    // Optional crowd
    const crowdVal = evalField(d.crowd, u, localTime, globalTime, false);
    const crowdCount =
      typeof crowdVal === 'number' ? Math.round(crowdVal) : crowdVal ? this.crowdMembers.length : 0;

    for (let i = 0; i < this.crowdMembers.length; i++) {
      const m = this.crowdMembers[i];
      const vis = i < crowdCount;
      m.setNightBlend(night);
      m.setExpression(i % 2 === 0 ? 'neutral' : 'happy');
      m.setPose({
        x: m.basePos[0],
        y: m.basePos[1],
        z: m.basePos[2],
        bob: Math.sin(globalTime * 2.4 + i) * 0.015,
        visible: vis,
      });
      if (vis) m.faceCameraY(this.camera.position, 0);
    }
  }
}
