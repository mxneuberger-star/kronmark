export { createKronmarkRenderer, detectSoftwareWebGL, disposeObject3D, FramePerfGuard, getPbrTexture } from "./core";
export { resolveBiomeTheme3D, BIOME_THEMES_3D, type BiomeTheme3D } from "./biomeThemes";
export { terrainHeight, gridToWorld, worldToGrid, ARENA_COLS, ARENA_ROWS } from "./arenaBuilder";
export { createUnitRig3D, updateUnitRig3D, createArenaProp3D, type UnitAnimKind, type UnitRig3D } from "./unitModels";
export { CombatVfxSystem } from "./combatVfx";
export { CombatArena3D, type CombatArena3DOptions, type CombatUnitSnapshot3D, type CombatPropSnapshot3D, type UnitScreenPos } from "./combatScene3d";
