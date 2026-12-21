export {
  createKronmarkRenderer,
  detectSoftwareWebGL,
  disposeObject3D,
  disposePbrTextureCache,
  FramePerfGuard,
  getPbrTexture,
  shouldSkipFrame,
  type KronmarkRendererHandle,
} from "./core";
export {
  detectRecommendedQuality,
  getQualityConfig,
  getQualityConfigFromGfx,
  gfxQualityToPreset,
  isLowQuality,
  loadSavedQuality,
  presetToGfxQuality,
  QUALITY_STORAGE_KEY,
  saveQuality,
  type HardwareHints,
  type QualityConfig,
  type QualityPreset,
} from "./quality";
export {
  CombatArena3D,
  ARENA_COLS,
  ARENA_ROWS,
  type CombatArena3DOptions,
  type CombatCameraPreset,
  type CombatPropSnapshot3D,
  type CombatUnitSnapshot3D,
  type UnitScreenPos,
} from "./combatScene3d";
export {
  TitleStage3DEngine,
  type TitleStage3DOptions,
  type TitleStage3DStats,
} from "./titleStage3d";
export { resolveBiomeTheme3D, type BiomeTheme3D } from "./biomeThemes";
export { gridToWorld, worldToGrid } from "./arenaBuilder";
