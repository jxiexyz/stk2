---
name: stickman-3d-video
description: >-
  Create deterministic vertical 9:16 storytelling videos combining illustrated 2.5D full-body
  cartoon characters (createCartoonCharacter25D) with real Three.js pastel toon 3D stages &
  hero props, dynamic PCFSoftShadowMap day/night lighting, continuous 3D camera choreography,
  floating top icon badges, kinetic outlined captions, HUD math callouts, and VO-synced
  procedural SFX. Use when asked to create any story video, build a bespoke 3D stage/props
  in this kit style, scaffold an episode, or render MP4 Shorts/Reels/TikTok.
---

# Stickman 3D Kit — Agent Production Skill

This skill powers **Illustrated 2.5D Full-Body Cartoon Characters + Real-3D Pastel Toon Sets** for vertical 9:16 storytelling videos (YouTube Shorts / TikTok / Reels).

You can make **any story genre or setting** (street food stalls, offices, neighborhoods, shops, adventures, mystery twists) while keeping the **exact same kit visual DNA**.

## Visual Architecture (Non-Negotiable)

1. **Characters = Crisp 2.5D Illustrated Cartoon Planes (`src/characters/stickman-25d.js`)**
   - Built with `createCartoonCharacter25D` (exported also as `createStickman25D`): `512×512` procedural Canvas2D vector art with warm charcoal-espresso ink (`INK_COLOR = '#261e1a'`), 2-tone cel shading, `view: 'front' | 'back'`, 5 outfits (`casual`, `flannel`, `suit`, `jacket`, `robe`), 5 hair styles, 6 headwear presets, optional backpack + bottle, articulated cel-shaded arms/legs, 6 hand props, 11 facial expressions, and floating `?` / `!` / `sweat` reaction sprites.
   - Never use raw 3D spheres/capsules for character bodies/heads; keep characters flat 2.5D billboarded planes (`faceCameraY`) casting real 3D shadows.
   - If a story needs a new prop in hand (e.g. `baksoBowl`, `wrench`, `mic`) or headwear/outfit, extend `getHandPropTexture()` / `getStickmanHeadTexture()` / `getStickmanBodyTexture()` with matching `#261e1a` ink strokes.

2. **Worlds & Hero Props = 100% Real 3D in Kit Toon Style (`src/stages/`)**
   - **Never trap a non-house story inside `suburban-house`!** Whenever a story needs its own setting or hero objects (cart, counter, pot, classroom, desk, stage, market stall), build a bespoke `src/stages/<slug>-stage.js` and register it in `src/stages/registry.js`.
   - Use `src/stages/base-stage.js` helpers (`TOON_INK_HEX = 0x261e1a`, `makeOutlined3DProp`, `createDayNightLightRig`, `createPastelSkyTexture`, `createCartoonLawnTexture`, `createRoofTileTexture`, `createStuccoTexture`, `createCartoonTree25D`, `createCartoonBush25D`) so every new stage shares the exact same pastel colors, soft shadows, and `#261e1a` ink outlines as `suburban-house-stage.js`.

3. **Camera & Framing (`src/camera/camera-director.js`)**
   - Avoid dead static shots and avoid parking a foreground character right against the lens.
   - Frame wide enough (`dist: 6–9.5m`, `fov: 40–47`) to show the 3D hero set, roofline/sky, props, and full character silhouettes, with continuous push-ins, pull-outs, crane reveals, and whip-pans.

4. **Overlays & Audio (`src/overlay/caption-hud-renderer.js`, `src/audio/`)**
   - Floating `topBadge` / `badgeTimeline` (`yFrac ~ 0.055`), clean 1–4 word `*highlighted*` outlined captions (`yFrac ~ 0.78`), optional `hudTimeline` math/numeric callouts (`yFrac ~ 0.21`) only when actively explaining numbers/reveals, and 77 deterministic procedural SFX presets.

5. **Determinism is Sacred**
   - **Zero** `Math.random()`, `Date.now()`, or stateful frame counters inside evaluators. Use `evalField()`, `hash1()`, and pure math helpers from `src/utils/math.js`.

---

## Reference Map (Read Only What You Need)

| Goal | Reference File | Contents |
|---|---|---|
| **Characters, Outfits & Props** | [01-stickman-25d-rig.md](./references/01-stickman-25d-rig.md) | `createCartoonCharacter25D` API, outfits, hair, headwear, backpacks, hand props, 11 expressions, adding custom props |
| **Bespoke 3D Stages & Props** | [02-world-3d-sets.md](./references/02-world-3d-sets.md) | `base-stage.js` toon helpers, building & registering a new story stage (`src/stages/registry.js`), dynamic props, day/night rig |
| **Camera & Storytelling** | [03-camera-and-story.md](./references/03-camera-and-story.md) | Framing rules, 5 camera moves, short (15–30s) & long (5-act) story rhythm, VO→action sync |
| **Captions, Badges, SFX & Render** | [04-captions-sfx-render.md](./references/04-captions-sfx-render.md) | `topBadge` / `badgeTimeline`, `*highlighted*` captions, `hudTimeline`, 77 SFX presets, `make.sh` & QA checklist |

---

## Standard End-to-End Episode Workflow

1. **Design Story & Set First:**
   - Decide the setting & hero props required by the script.
   - Reuse `suburban-house` / `village-nobar` only if the story fits that location; otherwise build `src/stages/<slug>-stage.js` + register in `src/stages/registry.js`.
2. **Scaffold Episode:**
   ```bash
   node scripts/new-episode.mjs <slug> --title "Judul Cerita"
   ```
3. **VO-First (Casual Script → Audio → Pause Timestamps):**
   - Write crisp conversational lines (no generic *"Bayangin..."* openings; 3–7 words per sentence) in `episodes/<slug>/script.txt`.
   - Generate `episodes/<slug>/voice.mp3` first, then measure duration & pauses:
     ```bash
     ffprobe -v error -show_entries format=duration -of default=nw=1:nk=1 episodes/<slug>/voice.mp3
     ffmpeg -i episodes/<slug>/voice.mp3 -af "silencedetect=noise=-32dB:d=0.18" -f null - 2>&1 | grep silence_
     ```
4. **Sync Beats, Props, Camera, Overlays & SFX (`episodes/<slug>/episode.js`):**
   - Set `stageId` to your registered stage, set `duration` to `voiceDuration + 0.7s`, and tie every spoken phrase to visible motion/prop changes/expression swaps/caption chunks.
   - Use `evalField(val, u, localTime, globalTime, fallback)` inside custom stages so episode fields accept either static values or pure functions `(u, lt, gt) => ...`.
5. **Test, Stills & Determinism QA Gate (MANDATORY before full render):**
   ```bash
   npm test
   bash make.sh <slug> stills
   ```
   - Inspect `stills/contact-sheet.png` visually (verify no clipped heads/sides, hero props clearly visible, no overlap between `?`/`!` icons and `topBadge`, readable captions).
   - Confirm `DETERMINISM OK (bit-identical A/B + mid-after-last)`.
6. **Full MP4 Render & Post-Render Verification:**
   ```bash
   bash make.sh <slug> full [frames] 24 720x1280
   ```
   - Verify with `ffprobe` (`720x1280`, `24fps`, `yuv420p`) and `ffmpeg -af volumedetect` before delivery.
