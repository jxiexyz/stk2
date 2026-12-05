export * from './utils/math.js';
export {
  INK_COLOR,
  EXPRESSION_NAMES,
  HEADWEAR_TYPES,
  OUTFIT_TYPES,
  HAIR_STYLES,
  HAND_PROP_TYPES,
  drawFaceExpression2D,
  getStickmanHeadTexture,
  getStickmanBodyTexture,
  createReactionSprite,
  createCartoonCharacter25D,
  createStickman25D,
} from './characters/stickman-25d.js';
export { evaluateDioramaCamera } from './camera/camera-director.js';
export { OverlayRenderer } from './overlay/caption-hud-renderer.js';
export {
  TOON_INK_HEX,
  TOON_INK_CSS,
  getOutlineMaterial,
  makeOutlined3DProp,
  createPastelSkyTexture,
  createRoofTileTexture,
  createStuccoTexture,
  createCartoonLawnTexture,
  createCartoonTree25D,
  createCartoonBush25D,
  createDayNightLightRig,
  addOutdoorVillageGround,
} from './stages/base-stage.js';
export { SuburbanHouseStage } from './stages/suburban-house-stage.js';
export { VillageNobarStage } from './stages/village-nobar-stage.js';
export { registerStage, listStages, createStage } from './stages/registry.js';
export {
  SFX_CATEGORIES,
  AUDIO_BUS_DEFAULTS,
  BUILTIN_SFX_PRESETS,
  BUILTIN_SFX_COMBINATIONS,
  SFXPresetRegistry,
} from './audio/sfx-presets.js';
export {
  generatePresetWaveform,
  synthesizePresetSamples,
  SFXBusManager,
  SFXEventScheduler,
  SFXPreviewController,
  renderSFXTimelineToWav,
} from './audio/sfx-engine.js';
