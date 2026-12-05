# Stickman 3D Kit (Full Illustrated Cartoon Style Edition)

**Deterministic 2.5D Illustrated Cartoon Characters + Real-3D Pastel Toon Environment Storytelling Video Kit** built on Three.js, Headless Chromium, Procedural Web Audio SFX, and FFmpeg.

Designed for vertical 9:16 storytelling videos (YouTube Shorts, TikTok, Instagram Reels) featuring **full-body cel-shaded 2.5D cartoon characters** (front & back views, outfits, backpacks, hand props) inside **illustrated 3D shadowed sets** with continuous 3D camera choreography, floating top icon badges, kinetic outlined captions, and voice-over synced sound design.

---

## Visual Style & Architecture

- **Characters (`src/characters/stickman-25d.js`):** Crisp `512×512` procedural illustrated 2.5D cartoon characters (`createCartoonCharacter25D`, aliased as `createStickman25D` for full compatibility) with warm charcoal-espresso ink outlines (`#261e1a`), 2-tone cel shading, front/back views (`view: 'front' | 'back'`), 5 outfit types (`casual`, `flannel`, `suit`, `jacket`, `robe`), 5 hair styles, 6 headwear presets, optional hiking backpack with water bottle, articulated cel-shaded sleeves/trousers/shoes, 6 hand props (`briefcase`, `cash`, `newspaper`, `phone`, `coffee`, `clipboard`), 11 facial expressions, and real 3D shadow casting.
- **3D Worlds & Props (`src/stages/`):**
  - **`suburban-house` (Default):** Illustrated pastel craftsman suburban house with pitched roof, brick chimney, porch columns & railings, red front door, hanging flower baskets, neighbor houses, scalloped 2.5D cartoon trees, flowering bushes, olive-sage lawn with hand-drawn grass tufts, concrete walkway, and scattered papers.
  - **`village-nobar`:** Classic village stage automatically upgraded with the cohesive pastel cartoon ground, trees, and character rig.
- **3D Camera Director (`src/camera/camera-director.js`):** Multi-keyframe continuous 3D camera moves with subtle deterministic handheld drift.
- **Overlays & Audio (`src/overlay/`, `src/audio/`):** Floating top icon badges (`topBadge: { sign: '+', icon: 'car' | 'cash' | 'house' | 'people' }`), bold kinetic outlined captions with `*golden highlight*` keywords, HUD math callouts, and 77 built-in deterministic procedural SFX presets.

---

## Quick Start

**Requirements:** Node.js 20+, Chromium (`/usr/bin/chromium` or set `CHROME_PATH`), and `ffmpeg` / `ffprobe`.

```bash
# 1. Install dependencies
npm install

# 2. Run unit & determinism tests
npm test

# 3. Render beat stills + contact-sheet.png + determinism bit-check (new showcase episode)
bash make.sh strangers-on-lawn stills

# 4. Render full 9:16 MP4
bash make.sh strangers-on-lawn full
```
