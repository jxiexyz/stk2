# 02 — Building Bespoke Pastel Toon 3D Stages & Props

Modules: `src/stages/base-stage.js`, `src/stages/registry.js`, `src/stages/suburban-house-stage.js`, `src/utils/math.js`

## Single-Hero-Set Per Story (Kit Style DNA)

Do **not** reuse `suburban-house` for stories set somewhere else (like a bakso stall, cafe, office, market, or school). Instead, build **one bespoke 3D stage per story setting** using the exact same pastel toon building blocks so every video shares the same cohesive illustrated style:

- Warm charcoal-espresso ink outlines (`TOON_INK_HEX = 0x261e1a`, `TOON_INK_CSS = '#261e1a'`)
- Soft pastel sky + dusk/day-to-night lighting (`createDayNightLightRig`)
- Outlined 3D hero props (`makeOutlined3DProp`) combined with crisp procedural `CanvasTexture` details (wood planks, signage, glass display cases, pots, desks, menus)
- 2.5D illustrated trees & bushes (`createCartoonTree25D`, `createCartoonBush25D`) when outdoors

## Reusable Helpers in `src/stages/base-stage.js`

- `TOON_INK_HEX` (`0x261e1a`) & `TOON_INK_CSS` (`'#261e1a'`) — Unified warm ink color across characters, 3D outlines, and 2D overlays.
- `makeOutlined3DProp(geometry, material, outlineScale = 1.045, { castShadow, receiveShadow, outlineColor })` — Wraps any Three.js `BufferGeometry` with an inverted-hull outline (`THREE.BackSide`). Returns `{ group, main }`.
- `createDayNightLightRig(scene, root, renderer)` — Configures `PCFSoftShadowMap`, pastel sky gradient (`createPastelSkyTexture`), fog, hemisphere fill, directional sun (`castShadow = true`), and moon rim. Call `lightRig.applyNight(0..1)` in `evaluateBeat`.
- `createCartoonLawnTexture(baseHex)` / `createRoofTileTexture(baseHex)` / `createStuccoTexture(baseHex)` — Deterministic procedural `CanvasTexture` surfaces.
- `createCartoonTree25D({ scale })` & `createCartoonBush25D({ flowerColor, seed, scale })` — Scalloped 2.5D foliage with `#261e1a` outlines and real cast shadows.
- `addOutdoorVillageGround(root, { excludeFootprint })` — Ready-made pastel lawn, concrete lane, distant hills, trees, and perimeter bushes.
- `evalField(val, u, localTime, globalTime, fallback)` (from `src/utils/math.js`) — Evaluates static values or deterministic functions `(u, lt, gt) => ...` cleanly in `evaluateBeat`.

## Building & Registering a Brand-New Story Stage

1. Create `src/stages/<my-stage>.js` exporting `class MyStage`:
   ```js
   import * as THREE from 'three';
   import { clamp01, evalField } from '../utils/math.js';
   import { createCartoonCharacter25D } from '../characters/stickman-25d.js';
   import { evaluateDioramaCamera } from '../camera/camera-director.js';
   import {
     TOON_INK_HEX,
     makeOutlined3DProp,
     createDayNightLightRig,
     addOutdoorVillageGround,
   } from './base-stage.js';

   export class MyStage {
     constructor(scene, renderer, camera) {
       this.scene = scene;
       this.renderer = renderer;
       this.camera = camera;
       this.root = new THREE.Group();
       scene.add(this.root);

       this.lightRig = createDayNightLightRig(scene, this.root, renderer);
       addOutdoorVillageGround(this.root);

       // Build bespoke outlined 3D hero props (cart, counter, pot, desk, sign...)
       const cartMat = new THREE.MeshLambertMaterial({ color: 0x2f6b8a });
       const { group: cart } = makeOutlined3DProp(
         new THREE.BoxGeometry(1.8, 1.1, 0.9),
         cartMat,
         1.035,
         { outlineColor: TOON_INK_HEX }
       );
       cart.position.set(0, 0.55, 0.8);
       this.root.add(cart);

       // Instantiate story cast with createCartoonCharacter25D(...)
       this.hero = createCartoonCharacter25D({ shirtColor: '#c94a3b', outfit: 'flannel', headwear: 'cap' });
       this.root.add(this.hero.root);
     }

     evaluateBeat(beat, localTime, globalTime) {
       const dur = Math.max(0.1, (beat.end ?? 1) - (beat.start ?? 0));
       const u = clamp01(localTime / dur);
       const d = beat.diorama || {};

       if (beat.dioramaCamera) {
         evaluateDioramaCamera(this.camera, beat.dioramaCamera, u, globalTime);
       }
       const night = clamp01(evalField(d.night, u, localTime, globalTime, 0));
       this.lightRig.applyNight(night);

       // Update props & pose characters via evalField(...) + char.faceCameraY(this.camera.position, ry)
     }
   }
   ```
2. Register it in `src/stages/registry.js`:
   ```js
   import { MyStage } from './my-stage.js';
   // Add ['my-stage', MyStage] to STAGES or call registerStage('my-stage', MyStage)
   ```
3. Reference it in your episode: `stageId: 'my-stage'`.
