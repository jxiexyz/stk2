# Stickman 3D Kit — Agent Guide (Illustrated 2.5D-in-3D Edition)

- First-time setup: `npm install` (requires Node.js 20+, Chromium at `/usr/bin/chromium` or `CHROME_PATH`, and `ffmpeg`/`ffprobe`).
- To install the agent skill globally into `~/.claude`, `~/.codex`, `~/.agents`, or `~/.gemini`: run `bash scripts/install_skill.sh`.
- Before creating or editing an episode or 3D stage, read **`skills/stickman-3d-video/SKILL.md`** and only the reference file(s) you need under `skills/stickman-3d-video/references/`.

## Core Production Rules

1. **Same Kit Visual Style Across Every Story:**
   - **Characters:** Crisp `512×512` procedural 2.5D illustrated cartoon planes (`createCartoonCharacter25D` / `createStickman25D` in `src/characters/stickman-25d.js`) with warm charcoal-espresso ink outlines (`INK_COLOR = '#261e1a'`), 2-tone cel shading, `front`/`back` views, outfits, hair styles, headwear, backpacks, and hand props.
   - **Worlds & Story Props:** Real Three.js 3D sets (`src/stages/`) styled with pastel lighting (`createDayNightLightRig`), `TOON_INK_HEX = 0x261e1a` inverted-hull outlines (`makeOutlined3DProp`), procedural illustrated `CanvasTexture` facades/surfaces, and 2.5D foliage (`createCartoonTree25D`, `createCartoonBush25D`).
2. **Build Bespoke Stages & Props for New Stories (Do Not Force Everything Into `suburban-house`):**
   - Only reuse `suburban-house` or `village-nobar` when the story actually takes place in that exact setting.
   - For any new story setting or key hero props (e.g., street-food cart, office, shop, kitchen, classroom, market), create a new stage class in `src/stages/<slug>-stage.js`, register it in `src/stages/registry.js`, and build the hero props using `makeOutlined3DProp(..., { outlineColor: TOON_INK_HEX })` + `CanvasTexture` art (and add custom `handProp` / `headwear` / `outfit` variants in `src/characters/stickman-25d.js` when needed).
3. **Framing, Headroom & Overlays:**
   - Frame 9:16 cameras wide enough (`fov: 40–47`, `dist: 6–9.5m`) so the hero set, sky/roofline, and full character silhouettes stay in frame without foreground characters blocking the action.
   - Keep `topBadge` (`yFrac ~ 0.055`) and `hudTimeline` (`yFrac ~ 0.21`) clear of floating `?`/`!` reaction sprites, and keep captions short (1–4 words, `*keyword*` golden highlight).
4. **Determinism is Sacred:**
   - Never use `Math.random()`, `Date.now()`, or stateful frame counters inside evaluators. Always run `npm test` and pass `bash make.sh <slug> stills` (`DETERMINISM OK` + visual QA on `stills/contact-sheet.png`) before running `bash make.sh <slug> full`.
5. **VO-First Sync:**
   - Generate `episodes/<slug>/voice.mp3` first, measure speech pauses via `ffprobe` + `ffmpeg silencedetect`, and align beats, captions, expressions, camera moves, and procedural SFX to real speech boundaries.
6. Never commit API keys, tokens, `.env` files, or large rendered MP4/WAV artifacts.
