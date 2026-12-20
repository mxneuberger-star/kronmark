export {
  createKronmarkRenderer,
  detectSoftwareWebGL,
  disposeObject3D,
  FramePerfGuard,
  getPbrTexture,
  type KronmarkRendererHandle,
} from "./core";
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
