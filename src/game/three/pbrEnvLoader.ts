import {
  Box3,
  EquirectangularReflectionMapping,
  Group,
  Mesh,
  NoColorSpace,
  PMREMGenerator,
  RepeatWrapping,
  SRGBColorSpace,
  Texture,
  TextureLoader,
  Vector3,
  WebGLRenderer,
} from "three";
import { GLTFLoader, type GLTF } from "three/examples/jsm/loaders/GLTFLoader.js";

export type Cc0PbrSetName =
  | "forest_grass"
  | "cobblestone"
  | "sandstone"
  | "pine_bark"
  | "basalt_cliff";

export type EnvGlbName = "boulder_rock" | "dead_tree_trunk" | "iron_lantern";

export interface Cc0PbrTextures {
  map: Texture;
  normalMap: Texture;
  roughnessMap: Texture;
}

export interface Cc0PbrLoadOptions {
  repeatX?: number;
  repeatY?: number;
  anisotropy?: number;
}

export interface EnvGlbOptions {
  targetHeight?: number;
  castShadow?: boolean;
  receiveShadow?: boolean;
}

const PBR_BASE_URLS: Record<Cc0PbrSetName, string> = {
  forest_grass: "game/pbr/forest_grass",
  cobblestone: "game/pbr/cobblestone",
  sandstone: "game/pbr/sandstone",
  pine_bark: "game/pbr/pine_bark",
  basalt_cliff: "game/pbr/basalt_cliff",
};

const ENV_GLB_URLS: Record<EnvGlbName, string> = {
  boulder_rock: "game/models/env/boulder_rock.glb",
  dead_tree_trunk: "game/models/env/dead_tree_trunk.glb",
  iron_lantern: "game/models/env/iron_lantern.glb",
};

const TWILIGHT_IBL_URL = "game/env/twilight_ibl.webp";

const textureLoader = new TextureLoader();
const gltfLoader = new GLTFLoader();

const pbrCache = new Map<Cc0PbrSetName, Promise<Cc0PbrTextures | null>>();
const envMapCache = new WeakMap<WebGLRenderer, Promise<Texture | null>>();
const glbCache = new Map<EnvGlbName, Promise<GLTF | null>>();

function resolvePublicUrl(relPath: string): string {
  const env = (import.meta as { env?: { BASE_URL?: string } }).env;
  const base = env?.BASE_URL ?? "/";
  const normalizedBase = base.endsWith("/") ? base : `${base}/`;
  const normalizedPath = relPath.startsWith("/") ? relPath.slice(1) : relPath;
  return `${normalizedBase}${normalizedPath}`;
}

function configureTiledTexture(
  tex: Texture,
  isColor: boolean,
  repeatX: number,
  repeatY: number,
  anisotropy: number,
): Texture {
  tex.wrapS = RepeatWrapping;
  tex.wrapT = RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = Math.max(1, Math.min(16, anisotropy));
  tex.colorSpace = isColor ? SRGBColorSpace : NoColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function cloneForTiling(base: Cc0PbrTextures, repeatX: number, repeatY: number, anisotropy: number): Cc0PbrTextures {
  const map = configureTiledTexture(base.map.clone(), true, repeatX, repeatY, anisotropy);
  const normalMap = configureTiledTexture(base.normalMap.clone(), false, repeatX, repeatY, anisotropy);
  const roughnessMap = configureTiledTexture(base.roughnessMap.clone(), false, repeatX, repeatY, anisotropy);
  return { map, normalMap, roughnessMap };
}

/**
 * Lazy-loads a CC0 Poly Haven tiled PBR texture set (albedo, normal, roughness)
 * with caching, anisotropy=8, repeat tiling, and safe offline fallback (returns null).
 */
export async function loadCc0PbrSet(
  name: Cc0PbrSetName,
  options: Cc0PbrLoadOptions = {},
): Promise<Cc0PbrTextures | null> {
  if (typeof document === "undefined") return null;

  const repeatX = options.repeatX ?? 1;
  const repeatY = options.repeatY ?? 1;
  const anisotropy = options.anisotropy ?? 8;

  let basePromise = pbrCache.get(name);
  if (!basePromise) {
    const baseDir = PBR_BASE_URLS[name];
    basePromise = Promise.all([
      textureLoader.loadAsync(resolvePublicUrl(`${baseDir}/albedo.webp`)),
      textureLoader.loadAsync(resolvePublicUrl(`${baseDir}/normal.webp`)),
      textureLoader.loadAsync(resolvePublicUrl(`${baseDir}/roughness.webp`)),
    ])
      .then(([map, normalMap, roughnessMap]): Cc0PbrTextures => ({
        map: configureTiledTexture(map, true, 1, 1, 8),
        normalMap: configureTiledTexture(normalMap, false, 1, 1, 8),
        roughnessMap: configureTiledTexture(roughnessMap, false, 1, 1, 8),
      }))
      .catch(() => null);
    pbrCache.set(name, basePromise);
  }

  const base = await basePromise;
  if (!base) return null;
  if (repeatX === 1 && repeatY === 1 && anisotropy === 8) {
    return base;
  }
  return cloneForTiling(base, repeatX, repeatY, anisotropy);
}

/**
 * Lazy-loads the CC0 Poly Haven twilight equirectangular environment texture
 * and prefilters it via PMREMGenerator for PBR image-based lighting (IBL).
 * Cached per WebGLRenderer; returns null safely if offline or unavailable.
 */
export function loadTwilightEnvironment(renderer: WebGLRenderer): Promise<Texture | null> {
  if (typeof document === "undefined") return Promise.resolve(null);

  const cached = envMapCache.get(renderer);
  if (cached) return cached;

  const promise = textureLoader
    .loadAsync(resolvePublicUrl(TWILIGHT_IBL_URL))
    .then((sourceTex): Texture => {
      sourceTex.mapping = EquirectangularReflectionMapping;
      sourceTex.colorSpace = SRGBColorSpace;

      const pmrem = new PMREMGenerator(renderer);
      pmrem.compileEquirectangularShader();
      const envRT = pmrem.fromEquirectangular(sourceTex);

      sourceTex.dispose();
      pmrem.dispose();
      return envRT.texture;
    })
    .catch(() => null);

  envMapCache.set(renderer, promise);
  return promise;
}

/**
 * Lazy-loads and instantiates a compressed CC0 Poly Haven sculpted environment GLB.
 * Clones cached geometry/materials, grounds the mesh strictly at y = 0, and optionally
 * scales to targetHeight. Returns null safely if offline or unavailable.
 */
export async function loadEnvGlb(
  name: EnvGlbName,
  options: EnvGlbOptions = {},
): Promise<Group | null> {
  if (typeof document === "undefined") return null;

  let cached = glbCache.get(name);
  if (!cached) {
    cached = gltfLoader
      .loadAsync(resolvePublicUrl(ENV_GLB_URLS[name]))
      .catch(() => null);
    glbCache.set(name, cached);
  }

  const gltf = await cached;
  if (!gltf) return null;

  const clone = gltf.scene.clone(true);
  const castShadow = options.castShadow ?? true;
  const receiveShadow = options.receiveShadow ?? true;

  clone.traverse((obj) => {
    if (obj instanceof Mesh) {
      obj.castShadow = castShadow;
      obj.receiveShadow = receiveShadow;
    }
  });

  clone.updateMatrixWorld(true);
  const box = new Box3().setFromObject(clone);
  const size = new Vector3();
  const center = new Vector3();
  box.getSize(size);
  box.getCenter(center);

  const wrapper = new Group();
  wrapper.name = `cc0_env_${name}`;

  if (options.targetHeight && size.y > 1e-4) {
    const scale = options.targetHeight / size.y;
    clone.scale.multiplyScalar(scale);
    clone.position.set(-center.x * scale, -box.min.y * scale, -center.z * scale);
  } else {
    clone.position.set(-center.x, -box.min.y, -center.z);
  }

  wrapper.add(clone);
  return wrapper;
}

/** Clears cached PBR and GLB promises (for tests or renderer teardown). */
export function disposeCc0EnvCaches(): void {
  pbrCache.clear();
  glbCache.clear();
}
