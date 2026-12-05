# 04 — Top Icon Badges, Kinetic Captions, HUD, SFX & Render Pipeline

Modules: `src/overlay/caption-hud-renderer.js`, `src/audio/sfx-presets.js`, `src/audio/sfx-engine.js`, `make.sh`

## Floating Top Icon Badges (`beat.topBadge` / `beat.badgeTimeline`)

Cream card with warm `#261e1a` ink border pinned at the top (`yFrac: 0.055`):

```js
topBadge: { sign: '+', icon: 'cash', accentColor: '#4ade80' }
// Built-in vector icons: 'car' | 'cash' | 'house' | 'people' (or custom emoji/text string)

// Or switch badges mid-beat:
badgeTimeline: [
  { start: 0.0, end: 1.8, sign: '+', icon: 'house', accentColor: '#b94735' },
  { start: 1.8, end: 4.0, sign: '+', icon: 'people', accentColor: '#c94a3b' },
]
```

## Kinetic Outlined Captions (`beat.captions`)

Keep cues **1–4 words** per chunk (avoid 3-line walls of text), timed directly to `voice.mp3` speech segments. Wrap punchline keywords in `*asterisks*` to highlight them in golden yellow (`#facc15`):

```js
captions: [
  { start: 0.00, end: 1.05, text: 'Cuma pasang meja *bakso*' },
  { start: 1.08, end: 2.02, text: 'di depan *rumah*,' },
  { start: 2.15, end: 3.55, text: 'eh langsung *rame*!' },
]
```

## Upper-Headroom HUD Counters (`beat.hudTimeline`)

Rendered at `yFrac: 0.21` so characters & lower captions remain unobstructed. Use only when actively showing math/prices/counts:

```js
hudTimeline: [
  { start: 0.20, end: 1.92, formula: 'TERJUAL HABIS', value: '30 MANGKOK', color: '#facc15', yFrac: 0.21 },
  { start: 1.95, end: 4.90, formula: '30 × Rp15.000', value: 'Rp450 RB', color: '#4ade80', yFrac: 0.21, large: true },
]
```

## Procedural SFX & Ambience (`episode.audio`)

77 built-in deterministic presets across 8 categories (`src/audio/sfx-presets.js`):
- **Ambience:** `env_outdoor_birds_foley`, `env_wind_ambience`, `env_room_tone`, `env_rain_ambience`, `env_city_ambience`
- **Camera / Transitions:** `cam_whoosh_soft`, `cam_whip_pan`, `cam_zoom_out`, `cam_cinematic_sweep`, `cam_scene_transition`
- **Reactions & Comedy:** `char_confused_reaction`, `char_surprise_reaction`, `char_sigh_foley`, `com_pop`, `com_boing`, `com_spring_bounce`, `com_tiny_fail`
- **Drama & Reveals:** `emo_dramatic_reveal`, `emo_shock_accent`, `emo_unexpected_twist`, `emo_triumph_cue`, `emo_gentle_ending`, `obj_door_open_foley`
- **Finance / Counters:** `ui_notification_ping`, `ui_number_count_up`, `ui_chart_reveal`, `fin_cash_subtle`, `fin_profit_reveal`, `fin_milestone_achieved`

> Always use `startTime` (seconds from episode start) and `bus` (`'ambience' | 'sfx_primary' | 'sfx_secondary' | 'transition'`).

## Render Commands & QA Checklist

```bash
# 1. Unit & determinism tests
npm test

# 2. Capture beat stills + contact-sheet.png + determinism bit-check
bash make.sh <slug> stills [frames] [fps] [WxH]

# 3. Full MP4 render (muxes episodes/<slug>/voice.mp3 + optional bgm.mp3 + SFX)
bash make.sh <slug> full [frames] [fps] [WxH]

# 4. Verify exported MP4 before delivery
ffprobe -v error -show_entries stream=codec_type,codec_name,width,height,r_frame_rate,nb_read_frames,duration -count_frames -of default=nw=1 out/<slug>.mp4
ffmpeg -v info -i out/<slug>.mp4 -af volumedetect -vn -f null - 2>&1 | grep -E "mean_volume|max_volume"
```
