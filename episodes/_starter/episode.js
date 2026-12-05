/**
 * Minimal Starter Episode Template (10s, 3 Beats) — Illustrated Cartoon 2.5D-in-3D Style
 * Copy via `node scripts/new-episode.mjs <slug> --title "Judul Cerita"`
 */

export default {
  id: '_starter',
  title: 'Starter 2.5D Cartoon Story',
  stageId: 'suburban-house',
  duration: 10.0,
  fps: 24,
  resolution: { width: 720, height: 1280 },
  background: 0xc8aebc,

  beats: [
    {
      id: 'b01-arrival',
      label: '01 · Arrival at the House',
      start: 0.0,
      end: 3.6,
      fadeIn: 0.25,
      topBadge: { sign: '+', icon: 'car', accentColor: '#c94336' },
      captions: [
        { start: 0.1, end: 1.8, text: 'Baru pulang ke rumah,' },
        { start: 1.85, end: 3.5, text: 'tiba-tiba halaman *penuh orang*.' },
      ],
      diorama: {
        night: 0,
        papers: true,
        protagonist: {
          pos: [0.02, 0, 4.15],
          view: 'back',
          walkPhase: (u, lt) => (u < 0.55 ? lt * 6.5 : null),
        },
        agent: {
          pos: [1.05, 0, 2.35],
          expr: 'deadpan',
          view: 'front',
        },
        stranger: {
          pos: [-1.55, 0, 2.65],
          expr: 'neutral',
          view: 'front',
        },
      },
      dioramaCamera: {
        startPos: [0.0, 1.48, 6.2],
        endPos: [0.02, 1.44, 5.55],
        startLook: [0.0, 1.35, 0.2],
        endLook: [0.02, 1.32, 0.1],
        startFov: 38,
        endFov: 36,
      },
    },
    {
      id: 'b02-offer',
      label: '02 · Strange Offer',
      start: 3.6,
      end: 6.8,
      topBadge: { sign: '+', icon: 'cash', accentColor: '#7ebc78' },
      captions: [
        { start: 0.15, end: 1.65, text: 'Satu bawa *koper*,' },
        { start: 1.7, end: 3.1, text: 'satu lagi langsung sodorin *uang*.' },
      ],
      diorama: {
        night: 0,
        papers: true,
        protagonist: {
          pos: [0.02, 0, 3.95],
          view: 'back',
          headTiltZ: (u) => (u < 0.5 ? 0.06 : -0.06),
        },
        agent: {
          pos: [0.95, 0, 2.25],
          expr: (u) => (u < 0.5 ? 'neutral' : 'happy'),
          leftArmZ: 0.12,
          rightArmZ: (u, lt) => -0.35 - Math.sin(lt * 5.0) * 0.15,
        },
        stranger: {
          pos: [-1.35, 0, 2.55],
          expr: 'smileBig',
          rightArmZ: -0.65,
        },
      },
      dioramaCamera: {
        startPos: [0.15, 1.42, 5.45],
        endPos: [0.35, 1.40, 4.75],
        startLook: [0.25, 1.25, 1.8],
        endLook: [0.55, 1.25, 2.0],
        startFov: 36,
        endFov: 34,
      },
    },
    {
      id: 'b03-crowd',
      label: '03 · Ten Strangers on the Lawn',
      start: 6.8,
      end: 10.0,
      fadeOut: 0.45,
      topBadge: { sign: '+', icon: 'people', accentColor: '#c94a3b' },
      captions: [
        { start: 0.15, end: 1.55, text: 'Nggak lama kemudian,' },
        { start: 1.6, end: 3.05, text: 'ada *sepuluh orang asing* di halamanmu!' },
      ],
      hudTimeline: [
        { start: 1.1, end: 3.0, formula: 'TAMU TAK DIUNDANG', value: '10 ORANG', color: '#facc15', yFrac: 0.22 },
      ],
      diorama: {
        night: 0.15,
        papers: true,
        crowd: 6,
        protagonist: {
          pos: [0.02, 0, 4.05],
          view: 'back',
          icons: { bang: true, sweat: true },
        },
        agent: { pos: [1.1, 0, 2.3], expr: 'deadpan' },
        stranger: { pos: [-1.5, 0, 2.6], expr: 'happy' },
      },
      dioramaCamera: {
        startPos: [0.0, 1.5, 5.6],
        endPos: [-0.25, 2.1, 6.7],
        startLook: [0.0, 1.25, 1.2],
        endLook: [0.0, 1.2, 0.8],
        startFov: 38,
        endFov: 42,
      },
    },
  ],

  audio: {
    masterVolume: 0.86,
    voiceActive: true,
    busVolumes: { ambience: 0.2, sfx_primary: 0.68, sfx_secondary: 0.5, transition: 0.52 },
    ambienceTracks: [
      { id: 'amb_suburb', presetId: 'env_outdoor_birds_foley', startTime: 0.0, duration: 10.0, loop: true, volume: 0.2, bus: 'ambience', fadeIn: 0.2, fadeOut: 0.4 },
    ],
    events: [
      { id: 'sfx_badge', presetId: 'char_confused_reaction', startTime: 0.2, volume: 0.55, bus: 'sfx_primary' },
      { id: 'sfx_cash', presetId: 'fin_profit_reveal', startTime: 4.9, volume: 0.62, bus: 'sfx_primary' },
      { id: 'sfx_crowd', presetId: 'emo_dramatic_reveal', startTime: 6.85, volume: 0.72, bus: 'sfx_primary' },
    ],
  },
};
