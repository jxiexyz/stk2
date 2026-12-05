# 01 — Illustrated 2.5D Cartoon Character Rig

Module: `src/characters/stickman-25d.js`

## Creating a Character Inside Any 3D Stage

`createCartoonCharacter25D` (also exported as `createStickman25D`) renders a full-body 2.5D illustrated character with warm charcoal-espresso ink (`INK_COLOR = '#261e1a'`), cel-shaded sleeves/trousers/shoes, optional backpack, and hand props:

```js
import { createCartoonCharacter25D } from '../characters/stickman-25d.js';

const hero = createCartoonCharacter25D({
  shirtColor: '#c94a3b',     // Primary torso/sleeve color
  pantsColor: '#465468',     // Trouser color (suit outfit inherits shirtColor)
  shoeColor: '#4b3626',
  skinColor: '#e8c29e',
  outfit: 'flannel',         // 'casual' | 'flannel' | 'suit' | 'jacket' | 'robe'
  tieColor: '#5e2c1f',       // Used when outfit === 'suit'
  hairStyle: 'short',        // 'short' | 'receding' | 'parted' | 'bob' | 'none'
  hairColor: '#4a3224',
  headwear: 'cap',           // 'cap' | 'hijab' | 'peci' | 'bowl' | 'caping' | 'none'
  headwearColor: '#2e7d52',
  backpack: { color: '#2b7a98', bottle: true }, // Optional; null if none
  leftProp: 'none',          // 'none' | 'briefcase' | 'cash' | 'newspaper' | 'phone' | 'coffee' | 'clipboard'
  rightProp: 'none',
  view: 'front',             // 'front' | 'back'
  robeMode: false,           // true = full robe/gamis silhouette
  scale: 1.0,                // 0.78 kids, 0.92–0.96 crowd, 1.0 leads
});
this.root.add(hero.root);
```

## Available Expressions (`EXPRESSION_NAMES`)

| Expression | Visual Look | Best Story Moment |
|---|---|---|
| `neutral` | Flat eyes `- -`, calm line mouth | Routine action, working calmly |
| `deadpan` | Heavy flat brows + flat eyes | Suspicion, unimpressed stare |
| `confused` | Arched worried brows + wavy mouth | Questioning, puzzling setup |
| `angry` | Sharp V brows + frown | Frustration, conflict |
| `squint` | `> <` eyes + clenched teeth | Glare, cringe, awkward dilemma |
| `shock` | Wide white eyes + open O mouth | Sudden reveal / plot twist / crowded surprise |
| `happy` | Dot eyes + gentle smile | Contentment, welcoming |
| `smileBig` | `^ ^` eyes + open white grin | Big win, cheering crowd, smug payoff |
| `peaceful` | Soft brows + `^ ^` closed smile | Acceptance / calm ending |
| `dizzy` | Spiral `@ @` eyes + wavy mouth | Exhaustion, defeated punchline |
| `sleep` | Closed U eyes + tiny O mouth | Asleep / dozing off |

## Posing, Walking & Camera Billboarding

Inside `evaluateBeat(beat, localTime, globalTime)`:

```js
hero.setExpression('smileBig');
hero.setNightBlend(night);                    // 0 = day, 1 = night
hero.setIcons({ q: false, bang: true, sweat: false });
hero.setPose({
  x: 0.2, y: 0, z: 1.5,
  ry: -0.18,                                  // Subtle artistic yaw offset (clamped +-0.35 in faceCameraY)
  view: 'front',                              // Dynamically switch 'front' <-> 'back'
  walkPhase: localTime * 6.0,                 // Deterministic walk swing + step hop (null when standing)
  bob: Math.sin(globalTime * 2.2) * 0.012,    // Idle breathing
  leftArmZ: 0.25,                             // Positive = swings OUTWARD LEFT
  rightArmZ: -0.55,                           // Negative = swings OUTWARD RIGHT
  leftArmX: 0,
  rightArmX: 0,
  headTiltZ: 0.0,
  sit: false,                                 // true = hides standing legs for seated poses
  visible: true,
});
// Always call AFTER evaluateDioramaCamera so the 2.5D plane faces the camera on Y:
hero.faceCameraY(this.camera.position, ry);
```

## Extending With Custom Story Props, Outfits, or Expressions

- **Custom Hand Prop:** Add an `else if (propType === 'myProp')` branch inside `getHandPropTexture(propType)` in `src/characters/stickman-25d.js` (drawn with `INK_COLOR` `#261e1a`, `lineWidth: 7–8`) and add the ID to `HAND_PROP_TYPES`.
- **Custom Headwear / Outfit / Hair:** Extend `getStickmanHeadTexture()` or `getStickmanBodyTexture()` and update `HEADWEAR_TYPES` / `OUTFIT_TYPES` / `HAIR_STYLES`.
- **Important Canvas2D Rule:** Whenever using `ctx.clip()` inside a texture builder, wrap the silhouette in a helper (e.g. `drawHeadPath()`) and re-invoke it before `ctx.stroke()`, because `ctx.save()/ctx.restore()` does NOT restore the current path.
- **Floating Reaction Sprites:** Built-in `setIcons({ q, bang, sweat })` or custom `createReactionSprite('TEXT')`. Keep icons clear of the top `topBadge` area when framing tight shots.
