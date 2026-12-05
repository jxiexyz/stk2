/**
 * Showcase Demo Episode: "Strangers on Your Lawn" (12s, 3 Beats)
 * Recreates the illustrated suburban cartoon look, cast, and top icon badge.
 */

export default {
  id: 'strangers-on-lawn',
  title: 'Strangers on Your Lawn',
  stageId: 'suburban-house',
  duration: 12.0,
  fps: 24,
  resolution: { width: 720, height: 1280 },
  background: 0xc8aebc,

  beats: [
    {
      id: 'b01-hero-frame',
      label: '01 · Hero Suburban Frame (+Car Badge)',
      start: 0.0,
      end: 4.0,
      fadeIn: 0.25,
      topBadge: { sign: '+', icon: 'car', accentColor: '#c94336' },
      captions: [
        { start: 0.2, end: 2.0, text: 'SOON THERE ARE *TEN*' },
        { start: 2.05, end: 3.85, text: '*STRANGERS* ON YOUR LAWN.' },
      ],
      diorama: {
        night: 0,
        papers: true,
        protagonist: {
          pos: [0.06, 0, 4.05],
          view: 'back',
          ry: 0,
        },
        agent: {
          pos: [1.08, 0, 2.35],
          view: 'front',
          expr: 'deadpan',
          leftArmZ: 0.12,
          rightArmZ: -0.14,
        },
        stranger: {
          pos: [-1.58, 0, 2.75],
          view: 'front',
          expr: 'neutral',
          rightArmZ: -0.22,
        },
      },
      dioramaCamera: {
        startPos: [0.02, 1.46, 5.75],
        endPos: [0.02, 1.44, 5.45],
        startLook: [0.0, 1.32, 0.1],
        endLook: [0.0, 1.32, 0.1],
        startFov: 38,
        endFov: 37,
      },
    },
    {
      id: 'b02-agent-pitch',
      label: '02 · Agent Approaches With Briefcase',
      start: 4.0,
      end: 8.0,
      topBadge: { sign: '+', icon: 'house', accentColor: '#b94735' },
      captions: [
        { start: 0.2, end: 2.1, text: 'Everyone wants to *buy*' },
        { start: 2.15, end: 3.85, text: 'before you even *unlock* the door.' },
      ],
      diorama: {
        night: 0,
        papers: true,
        protagonist: {
          pos: [0.06, 0, 4.05],
          view: 'back',
          icons: { q: true },
        },
        agent: {
          pos: (u) => [1.08 - u * 0.28, 0, 2.35 + u * 0.45],
          view: 'front',
          expr: 'happy',
          walkPhase: (u, lt) => (u < 0.7 ? lt * 6.0 : null),
          rightArmZ: (u, lt) => -0.35 - Math.sin(lt * 5.0) * 0.18,
        },
        stranger: {
          pos: [-1.42, 0, 2.65],
          view: 'front',
          expr: 'smileBig',
          rightArmZ: -0.58,
        },
      },
      dioramaCamera: {
        startPos: [0.05, 1.44, 5.45],
        endPos: [0.35, 1.38, 4.65],
        startLook: [0.25, 1.28, 1.8],
        endLook: [0.55, 1.26, 2.2],
        startFov: 37,
        endFov: 34,
      },
    },
    {
      id: 'b03-full-lawn',
      label: '03 · Lawn Packed With Strangers',
      start: 8.0,
      end: 12.0,
      fadeOut: 0.5,
      topBadge: { sign: '+', icon: 'people', accentColor: '#c94a3b' },
      captions: [
        { start: 0.2, end: 2.0, text: 'And the *cash offers*' },
        { start: 2.05, end: 3.8, text: 'just keep *piling up*.' },
      ],
      hudTimeline: [
        { start: 1.2, end: 3.6, formula: 'CASH OFFERS TODAY', value: '$420,000', color: '#4ade80', yFrac: 0.21 },
      ],
      diorama: {
        night: 0.18,
        papers: true,
        crowd: 6,
        protagonist: {
          pos: [0.06, 0, 4.08],
          view: 'back',
          icons: { bang: true, sweat: true },
        },
        agent: { pos: [0.85, 0, 2.75], view: 'front', expr: 'smileBig' },
        stranger: { pos: [-1.35, 0, 2.65], view: 'front', expr: 'happy', rightArmZ: -0.62 },
      },
      dioramaCamera: {
        startPos: [0.1, 1.5, 5.5],
        endPos: [-0.3, 2.2, 6.8],
        startLook: [0.0, 1.25, 1.2],
        endLook: [0.0, 1.2, 0.8],
        startFov: 38,
        endFov: 43,
      },
    },
  ],

  audio: {
    masterVolume: 0.86,
    voiceActive: true,
    busVolumes: { ambience: 0.2, sfx_primary: 0.68, sfx_secondary: 0.5, transition: 0.52 },
    ambienceTracks: [
      { id: 'amb_suburb', presetId: 'env_outdoor_birds_foley', startTime: 0.0, duration: 12.0, loop: true, volume: 0.2, bus: 'ambience', fadeIn: 0.2, fadeOut: 0.4 },
    ],
    events: [
      { id: 'sfx_intro', presetId: 'char_confused_reaction', startTime: 0.3, volume: 0.55, bus: 'sfx_primary' },
      { id: 'sfx_offer', presetId: 'fin_profit_reveal', startTime: 4.5, volume: 0.64, bus: 'sfx_primary' },
      { id: 'sfx_crowd', presetId: 'emo_dramatic_reveal', startTime: 8.1, volume: 0.72, bus: 'sfx_primary' },
    ],
  },
};
