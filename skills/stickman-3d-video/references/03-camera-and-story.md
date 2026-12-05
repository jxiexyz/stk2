# 03 — Camera Choreography, Framing & Storytelling Rhythm

Module: `src/camera/camera-director.js`

## 9:16 Framing Rules (Mandatory QA Checks)

- **Wide enough for the set + full cast:** Keep typical action cameras `6.0–9.5m` away from the main subjects (`fov: 40–47`) so the hero architecture (roofline/sky/trees/hero props) and full bodies of characters fit inside the vertical frame without clipping left/right edges.
- **Never block the frame with a foreground back-view character:** If a character uses `view: 'back'`, keep them offset to one side or keep the camera elevated/wide enough that they do not hide the central props or visitors.
- **Protect Top & Bottom Safe Zones:**
  - Top `0–10%`: reserved for `topBadge` (`yFrac: 0.055`).
  - Upper headroom `16–26%`: reserved for `hudTimeline` counters (`yFrac: 0.21`) — keep character `?`/`!` reaction sprites out of `topBadge`!
  - Lower `72–84%`: reserved for kinetic outlined captions (`yFrac: 0.78`).

## 5 Signature 3D Camera Moves

`evaluateDioramaCamera(camera, camSpec, u, globalTime)` supports simple 2-point interpolation (`startPos`→`endPos`, `startLook`→`endLook`, `startFov`→`endFov`) plus deterministic subtle handheld drift (`drift: 0.015`), or **multi-keyframe** `keyframes: [{ at, pos, look, fov }, ...]`:

1. **Slow Establishing Push-In:** `startPos: [0, 2.15, 8.6]` → `endPos: [0, 1.95, 7.6]`, `fov: 44 → 42` while introducing the hero set and lead character.
2. **Pull-Out Reveal (Crowd / Scale):** Start closer on a 1-on-1 interaction (`z: 6.8, fov: 40`) → smoothly pull back & crane up (`z: 9.2, y: 2.4, fov: 46`) as crowd members/props appear.
3. **3-Keyframe Continuous Orbit Reveal:**
   ```js
   dioramaCamera: {
     keyframes: [
       { at: 0.00, pos: [-1.4, 1.75, 7.2], look: [0.0, 1.4, 0.2], fov: 42 },
       { at: 0.55, pos: [ 1.2, 2.65, 8.4], look: [0.0, 1.3, 0.4], fov: 45 },
       { at: 1.00, pos: [ 0.2, 1.90, 7.5], look: [0.0, 1.4, 0.2], fov: 43 },
     ],
   }
   ```
4. **Whip-Pan Across Same 3D Set:** Place two adjacent keyframes `0.15–0.22` apart in `at` shifting `pos` & `look` rapidly between two subjects.
5. **Time-Jump Crossfades:** Reserve `fadeIn: 0.25` / `fadeOut: 0.45` for openings, endings, or time jumps; keep crisp cuts (`fadeIn: 0, fadeOut: 0`) inside the same scene.

## Storytelling Rhythm (Short 15–30s & Full 45–90s)

- **No generic openings:** Never start every video with *"Bayangin..."* — start in-medias-res with a concrete action, contradiction, or visual hook in the first 1.5 seconds.
- **Short Test / Mini-Story (15–30s, 4 Beats):**
  1. Hook + immediate visual setup (`0–25%`)
  2. First complication / test customer (`25–45%`)
  3. Escalation / crowd or twist (`45–70%`)
  4. Payoff + HUD numbers + punchline (`70–100%`)
- **Full Story (45–90s, 5 Acts):**
  1. **Mystery Hook (`0–15%`)**
  2. **Absurd Escalation (`15–40%`)** — stack concrete visual gags synced to every line
  3. **Counter-Move & Planted Detail (`40–60%`)**
  4. **Logical Plot Twist Reveal (`60–80%`)** — day↔night or prop reveal
  5. **Business Math Payoff & Callback (`80–100%`)**
