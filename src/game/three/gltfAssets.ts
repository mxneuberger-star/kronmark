import {
  AnimationClip,
  AnimationMixer,
  Box3,
  Color,
  Group,
  Mesh,
  MeshStandardMaterial,
  Object3D,
  Vector3,
} from "three";
import { GLTFLoader, type GLTF } from "three/examples/jsm/loaders/GLTFLoader.js";
import { clone as cloneSkinned } from "three/examples/jsm/utils/SkeletonUtils.js";

export type GlbModelKey = "soldier" | "wolf" | "automaton" | "barrel";

const MODEL_URLS: Record<GlbModelKey, string> = {
  soldier: "/game/3d/models/soldier.glb",
  wolf: "/game/3d/models/fox_wolf.glb",
  automaton: "/game/3d/models/automaton.glb",
  barrel: "/game/3d/props/Barrel_01/Barrel_01.gltf",
};

const loader = new GLTFLoader();
const cache = new Map<GlbModelKey, Promise<GLTF>>();

export function loadGlbAsset(key: GlbModelKey): Promise<GLTF> {
  let p = cache.get(key);
  if (!p) {
    p = loader.loadAsync(MODEL_URLS[key]);
    cache.set(key, p);
  }
  return p;
}

export interface RiggedModelInstance {
  group: Group;
  mixer: AnimationMixer | null;
  clips: AnimationClip[];
  playClip: (names: string[], fadeSec?: number) => void;
}

/**
 * Instantiates a real rigged CC0/MIT GLB model normalized to targetHeight with its
 * lowest vertex anchored mathematically at y = 0 (ZERO floating!) and dark-fantasy PBR tinting.
 */
export async function instantiateUnitGlb(
  unitId: string,
  side: 0 | 1
): Promise<RiggedModelInstance | null> {
  const key: GlbModelKey =
    unitId === "wolf" || unitId === "wyrm"
      ? "wolf"
      : unitId === "automaton"
        ? "automaton"
        : "soldier";

  try {
    const gltf = await loadGlbAsset(key);
    const cloned = cloneSkinned(gltf.scene);
    const wrapper = new Group();
    wrapper.add(cloned);

    // Measure exact world bounding box and anchor base strictly at y = 0
    cloned.updateMatrixWorld(true);
    const box = new Box3().setFromObject(cloned);
    const size = new Vector3();
    const center = new Vector3();
    box.getSize(size);
    box.getCenter(center);

    const targetHeight =
      key === "wolf"
        ? unitId === "wyrm"
          ? 1.95
          : 1.38
        : key === "automaton"
          ? 2.55
          : unitId === "ogre"
            ? 2.65
            : unitId === "rider"
              ? 2.45
              : 2.25;

    const scale = size.y > 0.001 ? targetHeight / size.y : 1;
    cloned.scale.multiplyScalar(scale);

    // Recompute bounds after scaling so min.y sits strictly at 0.00
    cloned.updateMatrixWorld(true);
    const scaledBox = new Box3().setFromObject(cloned);
    const scaledCenter = new Vector3();
    scaledBox.getCenter(scaledCenter);
    cloned.position.x -= scaledCenter.x;
    cloned.position.z -= scaledCenter.z;
    cloned.position.y -= scaledBox.min.y;

    // Align forward orientation to +Z (body.rotation.y then turns side 0 -> +X, side 1 -> -X)
    if (key === "soldier") {
      // Soldier.glb faces -Z by default -> rotate 180 deg so it faces +Z
      cloned.rotation.y = Math.PI;
    }

    const isPlayer = side === 0;
    const tint =
      key === "wolf"
        ? new Color(isPlayer ? 0x455263 : 0x26262b)
        : key === "automaton"
          ? new Color(isPlayer ? 0x7b96b0 : 0x8a4242)
          : new Color(isPlayer ? 0x8fb2d4 : 0xc46b73);

    cloned.traverse((obj: Object3D) => {
      const m = obj as Mesh;
      if (!m.isMesh) return;
      m.castShadow = true;
      m.receiveShadow = true;
      const mats = Array.isArray(m.material) ? m.material : [m.material];
      const nextMats = mats.map((orig) => {
        const clonedMat = orig.clone() as MeshStandardMaterial;
        if (clonedMat.color) {
          clonedMat.color.multiply(tint);
        }
        if (typeof clonedMat.metalness === "number") {
          clonedMat.metalness = key === "wolf" ? 0.12 : Math.max(0.45, clonedMat.metalness);
        }
        if (typeof clonedMat.roughness === "number") {
          clonedMat.roughness = key === "wolf" ? 0.78 : Math.min(0.55, clonedMat.roughness);
        }
        clonedMat.envMapIntensity = 1.35;
        clonedMat.needsUpdate = true;
        return clonedMat;
      });
      m.material = Array.isArray(m.material) ? nextMats : nextMats[0];
    });

    const clips = gltf.animations ?? [];
    const mixer = clips.length > 0 ? new AnimationMixer(cloned) : null;
    let activeAction: ReturnType<AnimationMixer["clipAction"]> | null = null;

    const playClip = (names: string[], fadeSec = 0.2) => {
      if (!mixer || clips.length === 0) return;
      let chosen: AnimationClip | undefined;
      for (const n of names) {
        chosen = clips.find((c) => c.name.toLowerCase().includes(n.toLowerCase()));
        if (chosen) break;
      }
      if (!chosen) chosen = clips[0];
      const next = mixer.clipAction(chosen);
      if (next === activeAction) return;
      next.reset().play();
      if (activeAction) {
        activeAction.crossFadeTo(next, fadeSec, false);
      }
      activeAction = next;
    };

    // Start in grounded idle / survey animation
    playClip(["idle", "survey", "standing", "walk"], 0);

    return { group: wrapper, mixer, clips, playClip };
  } catch {
    return null;
  }
}

/**
 * Instantiates the real CC0 Poly Haven photogrammetry Barrel_01.gltf prop grounded at y = 0.
 */
export async function instantiateBarrelPropGlb(tintHex?: number): Promise<Group | null> {
  try {
    const gltf = await loadGlbAsset("barrel");
    const cloned = gltf.scene.clone(true);
    const wrapper = new Group();
    wrapper.add(cloned);

    cloned.updateMatrixWorld(true);
    const box = new Box3().setFromObject(cloned);
    const size = new Vector3();
    box.getSize(size);
    const scale = size.y > 0.001 ? 1.12 / size.y : 1;
    cloned.scale.multiplyScalar(scale);

    cloned.updateMatrixWorld(true);
    const sBox = new Box3().setFromObject(cloned);
    const sCenter = new Vector3();
    sBox.getCenter(sCenter);
    cloned.position.x -= sCenter.x;
    cloned.position.z -= sCenter.z;
    cloned.position.y -= sBox.min.y;

    cloned.traverse((obj: Object3D) => {
      const m = obj as Mesh;
      if (!m.isMesh) return;
      m.castShadow = true;
      m.receiveShadow = true;
      if (tintHex !== undefined && m.material) {
        const mat = (m.material as MeshStandardMaterial).clone();
        mat.color.multiply(new Color(tintHex));
        mat.envMapIntensity = 1.25;
        m.material = mat;
      }
    });

    return wrapper;
  } catch {
    return null;
  }
}
