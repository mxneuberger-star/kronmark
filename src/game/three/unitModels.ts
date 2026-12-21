import {
  BoxGeometry,
  Color,
  ConeGeometry,
  CylinderGeometry,
  DodecahedronGeometry,
  Group,
  LatheGeometry,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  OctahedronGeometry,
  PlaneGeometry,
  SphereGeometry,
  TorusGeometry,
  Vector2,
} from "three";
import { AnimationMixer, RepeatWrapping, SRGBColorSpace, TextureLoader } from "three";
import { getContactShadowTexture } from "./core";
import { instantiateBarrelPropGlb, instantiateUnitGlb, type RiggedModelInstance } from "./gltfAssets";
import { getProceduralPbr } from "./pbrTextures";
import {
  resolveUnitFaction9,
  type Faction9Id,
  type Faction9Profile,
  type FactionVfxType,
  type SilhouetteStyle9,
} from "../world/factions9";

export type UnitAnimKind = "idle" | "walk" | "lunge" | "shoot" | "cast" | "hit" | "dead";

export interface UnitRig3D {
  root: Group;
  body: Group;
  torso: Group;
  weaponArm: Group;
  offArm: Group;
  legL: Group;
  legR: Group;
  glowMat: MeshStandardMaterial;
  armorMat: MeshStandardMaterial;
  facing: 1 | -1;
  anim: UnitAnimKind;
  animT: number;
  animDur: number;
  fromX: number;
  fromZ: number;
  toX: number;
  toZ: number;
  moveT: number;
  moveDur: number;
  heightHint: number;
  factionId: Faction9Id;
  goreType: FactionVfxType;
  vfxHex: number;
  vfxSecondaryHex: number;
  phaseOffset: number;
  glb?: RiggedModelInstance;
  mixer?: AnimationMixer | null;
  glbLoaded: boolean;
}

/** Lazily built sculpted shared geometries (zero raw Minecraft boxes for silhouettes). */
let _geo: ReturnType<typeof buildSharedGeometries> | null = null;

function buildSharedGeometries() {
  // Sculpted armored cuirass (LatheGeometry)
  const cuirassPts = [
    new Vector2(0.01, 0.0),
    new Vector2(0.22, 0.04),
    new Vector2(0.2, 0.24),
    new Vector2(0.3, 0.56),
    new Vector2(0.26, 0.72),
    new Vector2(0.14, 0.78),
    new Vector2(0.01, 0.78),
  ];
  const cuirass = new LatheGeometry(cuirassPts, 10);

  // Sculpted armored greave / boot (base strictly at y = 0)
  const greavePts = [
    new Vector2(0.01, 0.0),
    new Vector2(0.11, 0.0),
    new Vector2(0.10, 0.1),
    new Vector2(0.085, 0.34),
    new Vector2(0.105, 0.56),
    new Vector2(0.01, 0.58),
  ];
  const greave = new LatheGeometry(greavePts, 8);

  // Sculpted Gothic visored helm
  const helmPts = [
    new Vector2(0.01, 0.0),
    new Vector2(0.17, 0.04),
    new Vector2(0.2, 0.18),
    new Vector2(0.18, 0.32),
    new Vector2(0.09, 0.42),
    new Vector2(0.01, 0.46),
  ];
  const helm = new LatheGeometry(helmPts, 10);

  // Sweeping Articulated Wyrm Wing (tapered draconic wing foil)
  const wing = new ConeGeometry(0.75, 1.48, 4);
  wing.rotateZ(-Math.PI / 2.4);
  wing.scale(1.0, 0.95, 0.08);
  wing.translate(0.68, 0.35, 0);

  // Lathed Barrel Cask (base strictly at y = 0)
  const barrelPts = [
    new Vector2(0.01, 0.0),
    new Vector2(0.32, 0.0),
    new Vector2(0.4, 0.24),
    new Vector2(0.42, 0.48),
    new Vector2(0.39, 0.72),
    new Vector2(0.32, 0.9),
    new Vector2(0.01, 0.9),
  ];
  const barrel = new LatheGeometry(barrelPts, 14);

  // Lathed Fluted Pillar (base strictly at y = 0)
  const pillarPts = [
    new Vector2(0.01, 0.0),
    new Vector2(0.52, 0.0),
    new Vector2(0.5, 0.16),
    new Vector2(0.4, 0.26),
    new Vector2(0.34, 1.55),
    new Vector2(0.46, 1.72),
    new Vector2(0.48, 1.88),
    new Vector2(0.01, 1.88),
  ];
  const pillar = new LatheGeometry(pillarPts, 10);

  return {
    shadowPlane: new PlaneGeometry(1.75, 1.75),
    cuirass,
    greave,
    helm,
    wing,
    barrel,
    pillar,
    pauldron: new SphereGeometry(0.22, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.65),
    shortShaft: new CylinderGeometry(0.03, 0.035, 1.15, 8),
    visor: new BoxGeometry(0.24, 0.055, 0.12),
    orb: new OctahedronGeometry(0.16, 1),
    runeRing: new TorusGeometry(0.44, 0.032, 6, 20),
    beastTorso: new CylinderGeometry(0.28, 0.24, 1.05, 10),
    horn: new ConeGeometry(0.055, 0.34, 6),
    hoop: new TorusGeometry(0.41, 0.025, 6, 16),
    rubble: new DodecahedronGeometry(0.26, 0),
  };
}

function getGeo() {
  if (!_geo) _geo = buildSharedGeometries();
  return _geo;
}

function addShadowMesh(m: Mesh, parent: Group): Mesh {
  m.castShadow = true;
  m.receiveShadow = true;
  parent.add(m);
  return m;
}

/**
 * Sculpted, grounded PBR 3D silhouette attachments for all 9 Kronmark factions
 * (local rig space y = 1.32..2.44 so feet remain strictly at y = 0).
 */
export function createFactionSilhouetteAttachment(
  style: SilhouetteStyle9,
  primaryHex: number,
  accentHex: number,
  metalness: number,
  roughness: number
): Group {
  const g = getGeo();
  const group = new Group();
  group.name = "faction9-silhouette";

  const armorMat = new MeshStandardMaterial({
    color: primaryHex,
    metalness: Math.min(0.95, metalness + 0.06),
    roughness: Math.max(0.16, roughness - 0.05),
    envMapIntensity: 1.5,
  });
  const trimMat = new MeshStandardMaterial({
    color: accentHex,
    metalness: 0.78,
    roughness: 0.28,
    emissive: accentHex,
    emissiveIntensity: 0.35,
    envMapIntensity: 1.6,
  });
  const glowMat = new MeshStandardMaterial({
    color: accentHex,
    emissive: accentHex,
    emissiveIntensity: 2.35,
    roughness: 0.16,
    metalness: 0.15,
  });

  const put = (
    geo: Mesh["geometry"],
    mat: MeshStandardMaterial,
    p: [number, number, number],
    s: [number, number, number],
    r?: [number, number, number],
    shadow = true
  ) => {
    const m = new Mesh(geo, mat);
    m.position.set(p[0], p[1], p[2]);
    m.scale.set(s[0], s[1], s[2]);
    if (r) m.rotation.set(r[0], r[1], r[2]);
    if (shadow) addShadowMesh(m, group);
    else group.add(m);
  };

  if (style === "imperial_crest") {
    for (const s of [-1, 1]) {
      put(g.pauldron, armorMat, [s * 0.36, 1.66, -0.02], [1.18, 0.9, 1.12], [0, 0, -s * 0.38]);
      put(g.horn, trimMat, [s * 0.44, 1.76, -0.06], [0.55, 0.42, 0.55], [0, 0, -s * 0.52]);
    }
    put(g.shortShaft, trimMat, [0, 1.98, -0.22], [0.7, 0.62, 0.7]);
    put(g.orb, glowMat, [0, 2.36, -0.22], [0.55, 0.85, 0.55], undefined, false);
  } else if (style === "psionic_conduit") {
    put(g.orb, armorMat, [0, 1.72, -0.26], [0.9, 1.45, 0.75]);
    for (const s of [-1, 1]) {
      put(g.shortShaft, armorMat, [s * 0.32, 1.96, -0.24], [0.6, 0.56, 0.6], [0, 0, -s * 0.48]);
      put(g.orb, glowMat, [s * 0.48, 2.22, -0.24], [0.58, 0.58, 0.58], undefined, false);
    }
    put(g.runeRing, glowMat, [0, 2.08, -0.28], [0.65, 0.65, 0.65], undefined, false);
  } else if (style === "steam_pauldron") {
    put(g.barrel, armorMat, [0, 1.32, -0.28], [0.75, 0.68, 0.56]);
    for (const s of [-1, 1]) {
      put(g.shortShaft, trimMat, [s * 0.24, 1.96, -0.26], [1.15, 0.68, 1.15], [0, 0, -s * 0.16]);
      put(g.orb, glowMat, [s * 0.29, 2.34, -0.26], [0.52, 0.42, 0.52], undefined, false);
      put(g.pauldron, trimMat, [s * 0.39, 1.66, 0], [1.25, 0.92, 1.15], [0, 0, -s * 0.32]);
    }
  } else if (style === "feral_trophies") {
    put(g.pauldron, armorMat, [0, 1.64, -0.06], [2.1, 0.72, 1.35]);
    for (const s of [-1, 1]) {
      put(g.horn, trimMat, [s * 0.38, 1.88, -0.1], [0.55, 0.68, 0.55], [-0.22, 0, -s * 0.58]);
      put(g.horn, trimMat, [s * 0.24, 1.96, -0.2], [0.45, 0.52, 0.45], [-0.35, 0, -s * 0.26]);
    }
  } else if (style === "neon_visor") {
    put(g.runeRing, armorMat, [0, 1.72, -0.02], [0.76, 0.76, 1.4], [Math.PI / 2, 0, 0]);
    put(g.visor, glowMat, [0, 2.02, 0.17], [1.35, 1.18, 1.15], undefined, false);
    for (const s of [-1, 1]) {
      put(g.shortShaft, armorMat, [s * 0.22, 2.18, -0.14], [0.42, 0.48, 0.42], [0, 0, -s * 0.22]);
      put(g.orb, glowMat, [s * 0.28, 2.44, -0.14], [0.36, 0.36, 0.36], undefined, false);
    }
  } else if (style === "zealot_halo") {
    put(g.runeRing, armorMat, [0, 2.05, -0.22], [0.86, 0.86, 0.86]);
    for (let i = 0; i < 7; i++) {
      const a = -0.47 + (i / 6) * 4.08;
      put(g.horn, trimMat, [Math.cos(a) * 0.42, 2.05 + Math.sin(a) * 0.42, -0.22], [0.34, 0.36, 0.34], [0, 0, a - Math.PI / 2]);
    }
    put(g.orb, glowMat, [0, 1.72, -0.24], [0.42, 0.65, 0.42], undefined, false);
  } else if (style === "chitin_spines") {
    for (let i = 0; i < 6; i++) {
      const s = i % 2 === 0 ? -1 : 1;
      const t = i >> 1;
      put(g.horn, armorMat, [s * (0.18 + t * 0.11), 1.72 + (2 - t) * 0.14, -0.2 - t * 0.04], [1.05 - t * 0.14, 1.45 - t * 0.18, 1.05 - t * 0.14], [-0.52 - t * 0.12, 0, -s * (0.34 + t * 0.24)]);
      if (t < 2) put(g.orb, glowMat, [s * (0.15 + t * 0.1), 1.66 + (1 - t) * 0.18, -0.24], [0.36, 0.28, 0.36], undefined, false);
    }
  } else if (style === "spore_growths") {
    for (const [px, py, pz, sc] of [[-0.32, 1.76, -0.14, 0.92], [0.34, 1.82, -0.16, 1.05], [-0.14, 1.98, -0.26, 0.78], [0.16, 1.62, -0.28, 0.85], [0, 2.08, -0.24, 0.68]]) {
      put(g.pauldron, armorMat, [px, py, pz], [sc * 0.95, sc * 0.58, sc * 0.95], [-0.35, px * 1.4, -px * 0.6]);
      put(g.orb, glowMat, [px, py - 0.05, pz + 0.04], [sc * 0.46, sc * 0.46, sc * 0.46], undefined, false);
    }
  } else {
    put(g.orb, glowMat, [0, 2.18, -0.26], [0.55, 0.95, 0.55], undefined, false);
    for (let i = 0; i < 5; i++) {
      const a = -0.35 + (i / 4) * 3.84;
      put(g.orb, armorMat, [Math.cos(a) * 0.46, 1.96 + Math.sin(a) * 0.42, -0.26], [0.42, 0.88, 0.36], [0.18, i * 0.5, a - Math.PI / 2]);
    }
  }

  return group;
}

function applyFaction9PbrToObject(root: Group, faction: Faction9Profile) {
  const tint = new Color(faction.primaryHex);
  const emissive = new Color(faction.emissiveHex);
  root.traverse((obj) => {
    const m = obj as Mesh;
    if (!m.isMesh) return;
    const mats = Array.isArray(m.material) ? m.material : [m.material];
    const next = mats.map((orig) => {
      const mat = orig.clone() as MeshStandardMaterial;
      if (mat.color) mat.color.lerp(tint, 0.62);
      if (mat.emissive) {
        mat.emissive.copy(emissive);
        mat.emissiveIntensity = 0.42;
      }
      if (typeof mat.metalness === "number") {
        mat.metalness = faction.metalness;
      }
      if (typeof mat.roughness === "number") {
        mat.roughness = faction.roughness;
      }
      mat.needsUpdate = true;
      return mat;
    });
    m.material = Array.isArray(m.material) ? next : next[0];
  });
}

export function createUnitRig3D(unitId: string, side: 0 | 1, factionId?: Faction9Id | string): UnitRig3D {
  const g = getGeo();
  const root = new Group();
  const body = new Group();
  const torso = new Group();
  const weaponArm = new Group();
  const offArm = new Group();
  const legL = new Group();
  const legR = new Group();
  root.add(body);

  const isPlayer = side === 0;
  const faction = resolveUnitFaction9(unitId, side, factionId);
  const armorMat = new MeshStandardMaterial({
    color: faction.primaryHex,
    roughness: faction.roughness,
    metalness: faction.metalness,
  });
  const trimMat = new MeshStandardMaterial({
    color: faction.accentHex,
    roughness: 0.32,
    metalness: 0.85,
  });
  const furMat = new MeshStandardMaterial({
    color: isPlayer ? 0x7a8594 : 0x4f433d,
    roughness: 0.88,
    metalness: 0.08,
  });
  const scaleMat = new MeshStandardMaterial({
    color: isPlayer ? 0x4d6b80 : 0x6b2833,
    roughness: 0.45,
    metalness: 0.42,
  });

  const glowMat = new MeshStandardMaterial({
    color: faction.accentHex,
    emissive: faction.vfxHex,
    emissiveIntensity: 2.1,
    roughness: 0.18,
    metalness: 0.1,
  });

  // Grounded soft contact shadow strictly at y = 0.025 (complements real PCFSoftShadowMap)
  const shadowTex = getContactShadowTexture();
  if (shadowTex) {
    const sh = new Mesh(
      g.shadowPlane,
      new MeshBasicMaterial({ map: shadowTex, transparent: true, opacity: 0.85, depthWrite: false })
    );
    sh.rotation.x = -Math.PI / 2;
    sh.position.y = 0.025;
    root.add(sh);
  }

  let heightHint = 2.45;

  // Compact grounded placeholder (strictly y = 0) while rigged CC0/MIT GLB loads async
  if (unitId === "wolf") {
    heightHint = 1.55;
    body.add(torso);
    torso.position.set(0, 0.56, 0);
    const bTorso = addShadowMesh(new Mesh(g.beastTorso, furMat), torso);
    bTorso.rotation.x = Math.PI / 2;
  } else if (unitId === "wyrm") {
    heightHint = 3.05;
    body.add(torso);
    torso.position.set(0, 1.15, 0);
    const bTorso = addShadowMesh(new Mesh(g.beastTorso, scaleMat), torso);
    bTorso.rotation.x = Math.PI / 2;
    bTorso.scale.set(1.4, 1.4, 1.4);
  } else {
    heightHint = unitId === "automaton" ? 2.55 : 2.38;
    body.add(legL, legR, torso);
    legL.position.set(-0.16, 0, 0);
    legR.position.set(0.16, 0, 0);
    addShadowMesh(new Mesh(g.greave, armorMat), legL);
    addShadowMesh(new Mesh(g.greave, armorMat), legR);
    torso.position.set(0, 0.58, 0);
    addShadowMesh(new Mesh(g.cuirass, armorMat), torso);
    const head = addShadowMesh(new Mesh(g.helm, trimMat), torso);
    head.position.set(0, 0.78, 0);
    torso.add(weaponArm, offArm);
    weaponArm.position.set(0.34, 0.62, 0);
    offArm.position.set(-0.34, 0.62, 0);
    const preAttach = createFactionSilhouetteAttachment(
      faction.silhouetteStyle,
      faction.primaryHex,
      faction.accentHex,
      faction.metalness,
      faction.roughness
    );
    preAttach.scale.setScalar(0.68);
    preAttach.position.y = -0.58;
    torso.add(preAttach);
  }

  const facing: 1 | -1 = isPlayer ? 1 : -1;
  // Face across the arena (+X for Player side 0, -X for Enemy side 1)
  // Heroic tactical 1.32x scale (anchored strictly at y = 0 so feet never float)
  body.scale.setScalar(1.32);
  body.rotation.y = facing === 1 ? Math.PI / 2 : -Math.PI / 2;

  const rig: UnitRig3D = {
    root,
    body,
    torso,
    weaponArm,
    offArm,
    legL,
    legR,
    glowMat,
    armorMat,
    facing,
    anim: "idle",
    animT: 0,
    animDur: 0.45,
    fromX: 0,
    fromZ: 0,
    toX: 0,
    toZ: 0,
    moveT: 1,
    moveDur: 0.36,
    heightHint,
    factionId: faction.id,
    goreType: faction.vfxType,
    vfxHex: faction.vfxHex,
    vfxSecondaryHex: faction.vfxSecondaryHex,
    phaseOffset: (unitId.charCodeAt(0) * 1.37 + side * 2.1) % (Math.PI * 2),
    glbLoaded: false,
  };

  // Upgrade rig asynchronously with real rigged CC0/MIT GLB model + skeletal AnimationMixer
  void instantiateUnitGlb(unitId, side).then((inst) => {
    if (!inst) return;
    // Remove fallback primitive body children and mount the real rigged GLB strictly at y = 0
    while (body.children.length > 0) body.remove(body.children[0]);
    body.scale.setScalar(1.0);
    applyFaction9PbrToObject(inst.group, faction);
    body.add(inst.group);
    if (unitId !== "wolf" && unitId !== "wyrm") {
      const attach = createFactionSilhouetteAttachment(
        faction.silhouetteStyle,
        faction.primaryHex,
        faction.accentHex,
        faction.metalness,
        faction.roughness
      );
      attach.scale.setScalar(heightHint / 2.38);
      body.add(attach);
    }
    rig.glb = inst;
    rig.mixer = inst.mixer;
    rig.glbLoaded = true;
  });

  return rig;
}

export function updateUnitRig3D(
  rig: UnitRig3D,
  dt: number,
  elapsed: number,
  reducedMotion: boolean,
  sampleY: (x: number, z: number) => number
) {
  // Advance real skeletal GLB AnimationMixer if loaded
  if (rig.mixer) {
    rig.mixer.update(dt);
  }

  // Smooth grounded 3D locomotion along terrainHeight(x, z)
  if (rig.moveT < 1) {
    rig.glb?.playClip(["run", "walk"], 0.15);
    rig.moveT = Math.min(1, rig.moveT + dt / Math.max(0.12, rig.moveDur));
    const s = rig.moveT * rig.moveT * (3 - 2 * rig.moveT);
    const nx = rig.fromX + (rig.toX - rig.fromX) * s;
    const nz = rig.fromZ + (rig.toZ - rig.fromZ) * s;
    rig.root.position.set(nx, sampleY(nx, nz), nz);
    if (!reducedMotion) {
      const stride = Math.sin(rig.moveT * Math.PI * 4);
      rig.legL.rotation.x = stride * 0.55;
      rig.legR.rotation.x = -stride * 0.55;
      rig.torso.rotation.x = 0.14;
      rig.weaponArm.rotation.x = -stride * 0.3;
    }
    if (rig.moveT >= 1 && rig.anim === "walk") {
      rig.anim = "idle";
      rig.glb?.playClip(["idle", "survey"], 0.2);
    }
  } else {
    rig.legL.rotation.x *= 0.82;
    rig.legR.rotation.x *= 0.82;
  }

  // Death collapse onto ground
  if (rig.anim === "dead") {
    rig.glb?.playClip(["death", "idle"], 0.15);
    rig.animT = Math.min(1, rig.animT + dt / 0.45);
    const e = 1 - Math.pow(1 - rig.animT, 3);
    rig.body.rotation.z = -rig.facing * (Math.PI / 2.15) * e;
    rig.body.position.y = 0.18 * e;
    rig.glowMat.emissiveIntensity = Math.max(0.05, 1.8 * (1 - e));
    return;
  }

  // Grounded idle breathing (feet NEVER lift off y = 0!)
  const breath = reducedMotion ? 0 : Math.sin(elapsed * 2.5 + rig.phaseOffset);
  rig.body.position.y = 0;
  rig.body.position.x = 0;
  rig.body.rotation.z = 0;
  rig.torso.scale.y = 1 + breath * 0.018;
  rig.torso.rotation.x = rig.moveT < 1 ? 0.14 : breath * 0.025;
  rig.weaponArm.rotation.x = breath * 0.06;
  rig.offArm.rotation.x = -breath * 0.04;
  rig.glowMat.emissiveIntensity = 1.9 + breath * 0.3;

  if (rig.anim === "idle" || rig.anim === "walk") return;

  rig.animT += dt / Math.max(0.14, rig.animDur);
  const t = Math.min(1, rig.animT);

  if (rig.anim === "lunge") {
    // Wind-up (0..0.28) -> Explosive strike (0.28..0.58) -> Follow-through (0.58..1)
    if (t < 0.28) {
      const k = t / 0.28;
      rig.body.position.x = -rig.facing * 0.28 * k;
      rig.weaponArm.rotation.x = -1.25 * k;
      rig.torso.rotation.x = -0.18 * k;
    } else if (t < 0.6) {
      const k = (t - 0.28) / 0.32;
      const snap = Math.sin(k * Math.PI);
      rig.body.position.x = rig.facing * (0.95 * snap - 0.28 * (1 - k));
      rig.weaponArm.rotation.x = -1.25 + 2.65 * Math.min(1, k * 1.4);
      rig.torso.rotation.x = 0.32 * snap;
    } else {
      const k = (t - 0.6) / 0.4;
      rig.weaponArm.rotation.x = 1.4 * (1 - k);
    }
  } else if (rig.anim === "shoot" || rig.anim === "cast") {
    const pulse = Math.sin(t * Math.PI);
    rig.weaponArm.rotation.x = -0.85 * pulse;
    rig.torso.rotation.x = -0.14 * pulse;
    rig.glowMat.emissiveIntensity = 2.0 + pulse * 3.8;
  } else if (rig.anim === "hit") {
    const recoil = Math.sin(t * Math.PI);
    rig.body.position.x = -rig.facing * 0.42 * recoil;
    rig.torso.rotation.x = -0.35 * recoil;
    rig.glowMat.emissiveIntensity = 2.0 + recoil * 4.5;
  }

  if (rig.animT >= 1) {
    rig.anim = "idle";
    rig.animT = 0;
  }
}

/**
 * Creates detailed 3D Arena Props grounded strictly at y = 0 (for intact & destroyed states).
 */
export function createArenaProp3D(kind: string, intact: boolean, usePbrMaps = true): Group {
  const g = getGeo();
  const root = new Group();

  const texL = usePbrMaps ? new TextureLoader() : null;
  const loadRock = (url: string, isCol: boolean) => {
    if (!texL) return undefined;
    const t = texL.load(url);
    if (isCol) t.colorSpace = SRGBColorSpace;
    t.wrapS = RepeatWrapping;
    t.wrapT = RepeatWrapping;
    t.repeat.set(1.5, 2.0);
    return t;
  };
  const woodPbr = usePbrMaps ? getProceduralPbr("wood", 1, 1) : null;
  const brassPbr = usePbrMaps ? getProceduralPbr("brass", 1, 1) : null;

  const stoneMat = new MeshStandardMaterial({
    ...(usePbrMaps ? {
      map: loadRock("/game/3d/textures/rock_diff.webp", true),
      normalMap: loadRock("/game/3d/textures/rock_nor.webp", false),
      normalScale: new Vector2(1.4, 1.4),
      roughnessMap: loadRock("/game/3d/textures/rock_arm.webp", false),
    } : {}),
    color: usePbrMaps ? 0x9ea3ad : 0x505664,
    roughness: 0.88,
    metalness: 0.12,
  });
  const woodMat = new MeshStandardMaterial({
    ...(woodPbr ? { map: woodPbr.map, bumpMap: woodPbr.bumpMap, bumpScale: 0.06 } : {}),
    color: 0x7c573a,
    roughness: 0.82,
    metalness: 0.12,
  });
  const brassMat = new MeshStandardMaterial({
    ...(brassPbr ? { map: brassPbr.map, bumpMap: brassPbr.bumpMap, bumpScale: 0.04 } : {}),
    color: 0xc9a157,
    roughness: 0.35,
    metalness: 0.85,
  });

  // Grounded shadow plane under prop
  const shadowTex = getContactShadowTexture();
  if (shadowTex) {
    const sh = new Mesh(
      g.shadowPlane,
      new MeshBasicMaterial({ map: shadowTex, transparent: true, opacity: 0.78, depthWrite: false })
    );
    sh.rotation.x = -Math.PI / 2;
    sh.scale.setScalar(intact ? 0.95 : 0.7);
    sh.position.y = 0.02;
    root.add(sh);
  }

  if (!intact) {
    // Shattered 3D Rubble / Splintered Debris Cluster grounded at y = 0
    for (let i = 0; i < 4; i++) {
      const r = addShadowMesh(
        new Mesh(g.rubble, kind.includes("barrel") || kind.includes("cask") ? woodMat : stoneMat),
        root
      );
      const a = (i / 4) * Math.PI * 2 + 0.4;
      r.position.set(Math.cos(a) * 0.34, 0.14, Math.sin(a) * 0.34);
      r.scale.set(0.8 + (i % 2) * 0.35, 0.55, 0.9);
      r.rotation.set(i * 0.7, i * 1.3, i * 0.4);
    }
    return root;
  }

  if (kind === "oil_barrel" || kind === "water_cask") {
    const tint = kind === "water_cask" ? 0x6db6d9 : 0xc99c7a;
    void instantiateBarrelPropGlb(tint).then((m) => {
      if (!m) return;
      while (root.children.length > 1) root.remove(root.children[root.children.length - 1]);
      root.add(m);
    });
  }
  if (kind === "oil_barrel") {
    addShadowMesh(new Mesh(g.barrel, woodMat), root);
    const hoop1 = addShadowMesh(new Mesh(g.hoop, brassMat), root);
    hoop1.rotation.x = Math.PI / 2;
    hoop1.position.y = 0.25;
    const hoop2 = hoop1.clone();
    hoop2.position.y = 0.68;
    root.add(hoop2);
    const ember = new Mesh(
      g.orb,
      new MeshStandardMaterial({ color: 0xff8c2b, emissive: 0xff4d12, emissiveIntensity: 2.5 })
    );
    ember.scale.set(1.1, 0.45, 1.1);
    ember.position.y = 0.92;
    root.add(ember);
  } else if (kind === "water_cask") {
    addShadowMesh(new Mesh(g.barrel, woodMat), root);
    const hoop1 = addShadowMesh(new Mesh(g.hoop, brassMat), root);
    hoop1.rotation.x = Math.PI / 2;
    hoop1.position.y = 0.26;
    const hoop2 = hoop1.clone();
    hoop2.position.y = 0.66;
    root.add(hoop2);
    const waterTop = new Mesh(
      new CylinderGeometry(0.31, 0.31, 0.04, 12),
      new MeshStandardMaterial({
        color: 0x38bdf8,
        emissive: 0x0284c7,
        emissiveIntensity: 1.1,
        roughness: 0.12,
        metalness: 0.2,
      })
    );
    waterTop.position.y = 0.89;
    root.add(waterTop);
  } else if (kind === "rune_pylon") {
    const plinth = addShadowMesh(new Mesh(g.pillar, stoneMat), root);
    plinth.scale.set(1.0, 0.68, 1.0);
    const crystal = addShadowMesh(
      new Mesh(
        g.orb,
        new MeshStandardMaterial({
          color: 0x67e8f9,
          emissive: 0x06b6d4,
          emissiveIntensity: 2.8,
          roughness: 0.15,
        })
      ),
      root
    );
    crystal.scale.set(1.4, 2.3, 1.4);
    crystal.position.y = 1.65;
    const ring = addShadowMesh(new Mesh(g.runeRing, brassMat), root);
    ring.position.y = 1.65;
    ring.rotation.x = Math.PI / 3;
    ring.name = "spinRing";
  } else if (kind === "siege_gate") {
    // Twin fortress bastion gate towers + portcullis
    const pL = addShadowMesh(new Mesh(g.pillar, stoneMat), root);
    pL.scale.set(0.95, 1.3, 0.95);
    pL.position.set(0, 0, -0.68);
    const pR = addShadowMesh(new Mesh(g.pillar, stoneMat), root);
    pR.scale.set(0.95, 1.3, 0.95);
    pR.position.set(0, 0, 0.68);
    const gatePanel = addShadowMesh(new Mesh(new BoxGeometry(0.28, 2.1, 1.35), brassMat), root);
    gatePanel.position.set(0, 1.05, 0);
  } else {
    // crumbling_pillar & default gothic stone column
    addShadowMesh(new Mesh(g.pillar, stoneMat), root);
    const cap = addShadowMesh(new Mesh(g.rubble, stoneMat), root);
    cap.position.set(0.32, 0.16, 0.25);
    cap.scale.set(0.9, 0.6, 0.9);
  }

  return root;
}
