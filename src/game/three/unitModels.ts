import {
  BoxGeometry,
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
  goreType: "blood" | "ichor" | "oil";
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

  // Sculpted Gothic Heater Shield (faceted hexagonal tapered plate)
  const shield = new CylinderGeometry(0.32, 0.16, 0.78, 6);
  shield.scale(1.0, 1.0, 0.22);

  // Sculpted Plasma Halberd Blade (tapered curved axe-head)
  const axeBlade = new CylinderGeometry(0.26, 0.16, 0.48, 5);
  axeBlade.scale(0.18, 1.0, 1.25);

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
    shield,
    axeBlade,
    wing,
    barrel,
    pillar,
    pauldron: new SphereGeometry(0.22, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.65),
    cloak: new ConeGeometry(0.42, 1.05, 7, 1, true),
    shaft: new CylinderGeometry(0.032, 0.038, 1.9, 8),
    shortShaft: new CylinderGeometry(0.03, 0.035, 1.15, 8),
    bowArc: new TorusGeometry(0.48, 0.035, 6, 14, Math.PI * 1.1),
    visor: new BoxGeometry(0.24, 0.055, 0.12),
    orb: new OctahedronGeometry(0.16, 1),
    runeRing: new TorusGeometry(0.44, 0.032, 6, 20),
    beastTorso: new CylinderGeometry(0.28, 0.24, 1.05, 10),
    beastSnout: new ConeGeometry(0.16, 0.42, 7),
    beastLeg: new CylinderGeometry(0.075, 0.055, 0.56, 7),
    horn: new ConeGeometry(0.055, 0.34, 6),
    hoop: new TorusGeometry(0.41, 0.025, 6, 16),
    rubble: new DodecahedronGeometry(0.26, 0),
    automatonHull: new CylinderGeometry(0.44, 0.38, 0.96, 12),
    automatonDome: new SphereGeometry(0.43, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.55),
    bladeLong: new BoxGeometry(0.05, 1.25, 0.13),
    rifleBarrel: new CylinderGeometry(0.042, 0.055, 1.15, 8),
  };
}

function getGeo() {
  if (!_geo) _geo = buildSharedGeometries();
  return _geo;
}

function goreTypeOf(unitId: string): "blood" | "ichor" | "oil" {
  if (/automaton/i.test(unitId)) return "oil";
  if (/wyrm|wolf/i.test(unitId)) return "ichor";
  return "blood";
}

function addShadowMesh(m: Mesh, parent: Group): Mesh {
  m.castShadow = true;
  m.receiveShadow = true;
  parent.add(m);
  return m;
}

export function createUnitRig3D(unitId: string, side: 0 | 1): UnitRig3D {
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
  const steelPbr = getProceduralPbr(isPlayer ? "steel_player" : "steel_enemy", 1, 1);
  const brassPbr = getProceduralPbr("brass", 1, 1);
  const furPbr = getProceduralPbr("fur", 2, 2);
  const scalePbr = getProceduralPbr("scales", 2, 2);

  const armorMat = new MeshStandardMaterial({
    map: steelPbr?.map ?? undefined,
    bumpMap: steelPbr?.bumpMap ?? undefined,
    bumpScale: 0.05,
    roughnessMap: steelPbr?.roughnessMap ?? undefined,
    color: isPlayer ? 0xb7cde3 : 0xd999a3,
    roughness: 0.38,
    metalness: 0.78,
  });

  const trimMat = new MeshStandardMaterial({
    map: brassPbr?.map ?? undefined,
    bumpMap: brassPbr?.bumpMap ?? undefined,
    bumpScale: 0.04,
    roughnessMap: brassPbr?.roughnessMap ?? undefined,
    color: isPlayer ? 0xe5c176 : 0xb04843,
    roughness: 0.32,
    metalness: 0.85,
  });

  const clothMat = new MeshStandardMaterial({
    color: isPlayer ? 0x1b334f : 0x57131d,
    roughness: 0.85,
    metalness: 0.08,
  });

  const furMat = new MeshStandardMaterial({
    map: furPbr?.map ?? undefined,
    bumpMap: furPbr?.bumpMap ?? undefined,
    bumpScale: 0.07,
    color: isPlayer ? 0x7a8594 : 0x4f433d,
    roughness: 0.88,
    metalness: 0.08,
  });

  const scaleMat = new MeshStandardMaterial({
    map: scalePbr?.map ?? undefined,
    bumpMap: scalePbr?.bumpMap ?? undefined,
    bumpScale: 0.08,
    color: isPlayer ? 0x4d6b80 : 0x6b2833,
    roughness: 0.45,
    metalness: 0.42,
  });

  const glowMat = new MeshStandardMaterial({
    color: isPlayer ? 0x5ce1ff : 0xff6b35,
    emissive: isPlayer ? 0x38bdf8 : 0xef4444,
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

  if (unitId === "wolf") {
    // Articulated Quadruped Predator Beast (all 4 paws at y = 0)
    heightHint = 1.55;
    body.add(torso);
    torso.position.set(0, 0.56, 0);

    const bTorso = addShadowMesh(new Mesh(g.beastTorso, furMat), torso);
    bTorso.rotation.x = Math.PI / 2;
    bTorso.scale.set(1.05, 1.05, 0.92);

    // Armored spine ridge & mane
    const mane = addShadowMesh(new Mesh(g.pauldron, armorMat), torso);
    mane.scale.set(1.4, 1.1, 1.5);
    mane.position.set(0, 0.16, 0.24);

    // Sculpted Wolf Head & Snout
    const head = addShadowMesh(new Mesh(g.helm, furMat), torso);
    head.rotation.x = Math.PI / 2.2;
    head.position.set(0, 0.12, 0.52);
    const snout = addShadowMesh(new Mesh(g.beastSnout, furMat), torso);
    snout.rotation.x = Math.PI / 2;
    snout.position.set(0, 0.05, 0.86);

    // Glowing predatory eyes
    const eyeL = new Mesh(g.orb, glowMat);
    eyeL.scale.setScalar(0.28);
    eyeL.position.set(-0.1, 0.18, 0.7);
    torso.add(eyeL);
    const eyeR = eyeL.clone();
    eyeR.position.x = 0.1;
    torso.add(eyeR);

    // Sweeping tail
    const tail = addShadowMesh(new Mesh(g.beastSnout, furMat), torso);
    tail.rotation.x = -Math.PI / 2.6;
    tail.scale.set(0.8, 1.35, 0.8);
    tail.position.set(0, 0.08, -0.68);

    // 4 Grounded Legs (pivoted at hip y = 0.56, foot touches y = 0)
    legL.position.set(-0.2, 0.56, 0.34);
    legR.position.set(0.2, 0.56, 0.34);
    const fl = addShadowMesh(new Mesh(g.beastLeg, furMat), legL);
    fl.position.y = -0.28;
    const fr = addShadowMesh(new Mesh(g.beastLeg, furMat), legR);
    fr.position.y = -0.28;
    const bl = addShadowMesh(new Mesh(g.beastLeg, furMat), legR);
    bl.position.set(-0.4, -0.28, -0.72);
    const br = addShadowMesh(new Mesh(g.beastLeg, furMat), legL);
    br.position.set(0.4, -0.28, -0.72);
    body.add(legL, legR);
    weaponArm.position.set(0, 0.65, 0.65);
    body.add(weaponArm);
  } else if (unitId === "wyrm") {
    // Winged Grimdark Drake (grounded clawed legs at y = 0, sweeping beveled wings)
    heightHint = 3.15;
    body.add(torso);
    torso.position.set(0, 0.78, 0);

    const coreBody = addShadowMesh(new Mesh(g.beastTorso, scaleMat), torso);
    coreBody.rotation.x = Math.PI / 2.5;
    coreBody.scale.set(1.45, 1.35, 1.35);

    // Horned Dragon Head
    const neck = addShadowMesh(new Mesh(g.beastLeg, scaleMat), torso);
    neck.scale.set(2.1, 1.4, 2.1);
    neck.rotation.x = 0.45;
    neck.position.set(0, 0.52, 0.52);

    const skull = addShadowMesh(new Mesh(g.beastSnout, scaleMat), torso);
    skull.scale.set(1.6, 1.5, 1.4);
    skull.rotation.x = Math.PI / 1.9;
    skull.position.set(0, 0.78, 0.96);

    const hornL = addShadowMesh(new Mesh(g.horn, trimMat), torso);
    hornL.rotation.x = -0.7;
    hornL.rotation.z = 0.35;
    hornL.position.set(-0.18, 0.98, 0.68);
    const hornR = hornL.clone();
    hornR.rotation.z = -0.35;
    hornR.position.x = 0.18;
    torso.add(hornR);

    const mawGlow = new Mesh(g.orb, glowMat);
    mawGlow.scale.setScalar(0.7);
    mawGlow.position.set(0, 0.72, 1.06);
    torso.add(mawGlow);

    // Sweeping Articulated Wings (attached to offArm & weaponArm for flapping!)
    weaponArm.position.set(0.32, 0.45, 0.05);
    const wR = addShadowMesh(new Mesh(g.wing, scaleMat), weaponArm);
    wR.rotation.y = -0.35;
    torso.add(weaponArm);

    offArm.position.set(-0.32, 0.45, 0.05);
    const wL = addShadowMesh(new Mesh(g.wing, scaleMat), offArm);
    wL.scale.x = -1;
    wL.rotation.y = 0.35;
    torso.add(offArm);

    // Heavy clawed legs planted at y = 0
    legL.position.set(-0.36, 0.78, 0.12);
    legR.position.set(0.36, 0.78, 0.12);
    const clL = addShadowMesh(new Mesh(g.greave, scaleMat), legL);
    clL.scale.set(1.5, 1.35, 1.5);
    clL.position.y = -0.78;
    const clR = addShadowMesh(new Mesh(g.greave, scaleMat), legR);
    clR.scale.set(1.5, 1.35, 1.5);
    clR.position.y = -0.78;
    body.add(legL, legR);

    // Barbed tail
    const tail = addShadowMesh(new Mesh(g.horn, scaleMat), torso);
    tail.scale.set(2.4, 3.6, 2.4);
    tail.rotation.x = -Math.PI / 2.2;
    tail.position.set(0, -0.1, -1.02);
  } else if (unitId === "rider") {
    // Armored Warhorse + Imperial Lancer Knight (all 4 hooves planted at y = 0)
    heightHint = 2.85;
    body.add(torso);
    torso.position.set(0, 0.78, 0);

    const horseBody = addShadowMesh(new Mesh(g.beastTorso, armorMat), torso);
    horseBody.rotation.x = Math.PI / 2;
    horseBody.scale.set(1.25, 1.25, 1.15);

    const barding = addShadowMesh(new Mesh(g.pauldron, trimMat), torso);
    barding.scale.set(1.65, 1.2, 2.1);
    barding.position.set(0, 0.14, 0.25);

    const horseNeck = addShadowMesh(new Mesh(g.beastLeg, armorMat), torso);
    horseNeck.scale.set(1.8, 1.2, 1.8);
    horseNeck.rotation.x = 0.4;
    horseNeck.position.set(0, 0.4, 0.62);

    const horseHead = addShadowMesh(new Mesh(g.beastSnout, trimMat), torso);
    horseHead.scale.set(1.25, 1.2, 1.25);
    horseHead.rotation.x = Math.PI / 1.65;
    horseHead.position.set(0, 0.62, 0.88);

    // Knight Torso in Saddle
    const kTorso = addShadowMesh(new Mesh(g.cuirass, armorMat), torso);
    kTorso.position.set(0, 0.28, -0.05);
    kTorso.scale.setScalar(0.95);
    const kHelm = addShadowMesh(new Mesh(g.helm, trimMat), torso);
    kHelm.position.set(0, 1.02, -0.05);
    const kVisor = new Mesh(g.visor, glowMat);
    kVisor.position.set(0, 1.22, 0.12);
    torso.add(kVisor);

    // Couched Plasma Lance
    weaponArm.position.set(0.36, 0.78, 0.08);
    const lance = addShadowMesh(new Mesh(g.shaft, trimMat), weaponArm);
    lance.rotation.x = Math.PI / 2.2;
    lance.position.set(0, 0, 0.65);
    const tip = addShadowMesh(new Mesh(g.horn, glowMat), weaponArm);
    tip.rotation.x = Math.PI / 2.2;
    tip.scale.set(1.2, 1.6, 1.2);
    tip.position.set(0, 0.18, 1.65);
    torso.add(weaponArm);

    // Shield on off-hand
    offArm.position.set(-0.34, 0.76, 0.08);
    const shd = addShadowMesh(new Mesh(g.shield, trimMat), offArm);
    shd.scale.setScalar(0.82);
    shd.rotation.y = -0.5;
    torso.add(offArm);

    // 4 Warhorse Legs (planted strictly at y = 0)
    legL.position.set(-0.24, 0.78, 0.44);
    legR.position.set(0.24, 0.78, 0.44);
    const hfl = addShadowMesh(new Mesh(g.beastLeg, armorMat), legL);
    hfl.scale.set(1.2, 1.4, 1.2);
    hfl.position.y = -0.39;
    const hfr = addShadowMesh(new Mesh(g.beastLeg, armorMat), legR);
    hfr.scale.set(1.2, 1.4, 1.2);
    hfr.position.y = -0.39;
    const hbl = addShadowMesh(new Mesh(g.beastLeg, armorMat), legR);
    hbl.scale.set(1.2, 1.4, 1.2);
    hbl.position.set(-0.48, -0.39, -0.88);
    const hbr = addShadowMesh(new Mesh(g.beastLeg, armorMat), legL);
    hbr.scale.set(1.2, 1.4, 1.2);
    hbr.position.set(0.48, -0.39, -0.88);
    body.add(legL, legR);
  } else if (unitId === "automaton" || unitId === "ogre") {
    // Towering Heavy Juggernaut / War-Construct (1.35x scale, feet planted at y = 0)
    const isAuto = unitId === "automaton";
    heightHint = 3.0;
    legL.position.set(-0.26, 0.72, 0);
    legR.position.set(0.26, 0.72, 0);
    const lL = addShadowMesh(new Mesh(g.greave, isAuto ? armorMat : furMat), legL);
    lL.scale.set(1.55, 1.25, 1.55);
    lL.position.y = -0.72;
    const lR = addShadowMesh(new Mesh(g.greave, isAuto ? armorMat : furMat), legR);
    lR.scale.set(1.55, 1.25, 1.55);
    lR.position.y = -0.72;
    body.add(legL, legR);

    torso.position.set(0, 0.72, 0);
    body.add(torso);

    if (isAuto) {
      const hull = addShadowMesh(new Mesh(g.automatonHull, armorMat), torso);
      hull.position.y = 0.56;
      const dome = addShadowMesh(new Mesh(g.automatonDome, trimMat), torso);
      dome.position.y = 1.02;
      const reactor = new Mesh(g.orb, glowMat);
      reactor.scale.setScalar(1.3);
      reactor.position.set(0, 0.62, 0.42);
      torso.add(reactor);
    } else {
      const cMesh = addShadowMesh(new Mesh(g.cuirass, armorMat), torso);
      cMesh.scale.set(1.6, 1.35, 1.55);
      const head = addShadowMesh(new Mesh(g.helm, trimMat), torso);
      head.scale.set(1.25, 1.1, 1.25);
      head.position.set(0, 1.04, 0.08);
      const eye = new Mesh(g.visor, glowMat);
      eye.position.set(0, 1.24, 0.28);
      torso.add(eye);
    }

    // Massive Pauldrons
    const pL = addShadowMesh(new Mesh(g.pauldron, trimMat), torso);
    pL.scale.set(1.7, 1.4, 1.7);
    pL.position.set(-0.62, 0.96, 0);
    const pR = pL.clone();
    pR.position.x = 0.62;
    torso.add(pR);

    // Massive War-Maul / Plasma Cannon
    weaponArm.position.set(0.64, 0.88, 0.05);
    const maulShaft = addShadowMesh(new Mesh(g.shaft, trimMat), weaponArm);
    maulShaft.rotation.x = 0.25;
    maulShaft.position.set(0, 0.15, 0.28);
    const maulHead = addShadowMesh(new Mesh(g.axeBlade, glowMat), weaponArm);
    maulHead.scale.set(1.5, 1.45, 2.2);
    maulHead.position.set(0, 0.88, 0.48);
    torso.add(weaponArm);
  } else {
    // Sculpted Grimdark Humanoid: pike, bow, bandit, alchemist, inquisitor (feet strictly at y = 0)
    const isRanged = unitId === "bow" || unitId === "bandit";
    const isCaster = unitId === "alchemist" || unitId === "inquisitor";
    heightHint = isCaster ? 2.6 : 2.45;

    // Grounded Articulated Greaves (y = 0 at sole)
    legL.position.set(-0.16, 0.58, 0);
    legR.position.set(0.16, 0.58, 0);
    const lL = addShadowMesh(new Mesh(g.greave, armorMat), legL);
    lL.position.y = -0.58;
    const lR = addShadowMesh(new Mesh(g.greave, armorMat), legR);
    lR.position.y = -0.58;
    body.add(legL, legR);

    torso.position.set(0, 0.58, 0);
    body.add(torso);

    // Sculpted Cuirass
    addShadowMesh(new Mesh(g.cuirass, armorMat), torso);

    // Battle Cloak / Greatcoat behind
    const cloak = addShadowMesh(new Mesh(g.cloak, clothMat), torso);
    cloak.position.set(0, 0.34, -0.18);
    cloak.rotation.x = 0.18;

    // Gothic Pauldrons
    const pL = addShadowMesh(new Mesh(g.pauldron, trimMat), torso);
    pL.position.set(-0.34, 0.68, 0);
    const pR = pL.clone();
    pR.position.x = 0.34;
    torso.add(pR);

    // Visored Helm + Glowing Optic Slit
    const helm = addShadowMesh(new Mesh(g.helm, trimMat), torso);
    helm.position.set(0, 0.78, 0);
    const visor = new Mesh(g.visor, glowMat);
    visor.position.set(0, 0.98, 0.15);
    torso.add(visor);

    if (unitId === "inquisitor") {
      // Haloed Iron Crown
      const halo = addShadowMesh(new Mesh(g.runeRing, glowMat), torso);
      halo.scale.setScalar(0.65);
      halo.position.set(0, 1.18, -0.06);
    }

    // Weapon Arm & Off-Hand
    weaponArm.position.set(0.36, 0.64, 0.04);
    offArm.position.set(-0.34, 0.62, 0.08);
    torso.add(weaponArm, offArm);

    if (isRanged) {
      if (unitId === "bow") {
        const bow = addShadowMesh(new Mesh(g.bowArc, trimMat), offArm);
        bow.rotation.y = Math.PI / 2;
        bow.rotation.z = -Math.PI * 0.55;
        bow.position.set(0, 0, 0.28);
        const arrow = addShadowMesh(new Mesh(g.shortShaft, glowMat), weaponArm);
        arrow.rotation.x = Math.PI / 2;
        arrow.position.set(-0.18, 0, 0.32);
      } else {
        const rifle = addShadowMesh(new Mesh(g.rifleBarrel, armorMat), weaponArm);
        rifle.rotation.x = Math.PI / 2;
        rifle.position.set(-0.08, -0.02, 0.45);
        const muzzle = new Mesh(g.orb, glowMat);
        muzzle.scale.setScalar(0.38);
        muzzle.position.set(-0.08, -0.02, 1.02);
        weaponArm.add(muzzle);
      }
    } else if (isCaster) {
      if (unitId === "alchemist") {
        const staff = addShadowMesh(new Mesh(g.shaft, trimMat), weaponArm);
        staff.position.set(0, 0.16, 0.22);
        const orb = addShadowMesh(new Mesh(g.orb, glowMat), weaponArm);
        orb.scale.setScalar(1.1);
        orb.position.set(0, 1.15, 0.22);
        // Alchemical glass tank backpack
        const tank = addShadowMesh(new Mesh(g.barrel, glowMat), torso);
        tank.scale.set(0.45, 0.55, 0.45);
        tank.position.set(0, 0.34, -0.28);
      } else {
        // Inquisitor Plasma Greatsword
        const sword = addShadowMesh(new Mesh(g.bladeLong, glowMat), weaponArm);
        sword.rotation.x = 0.32;
        sword.position.set(0, 0.42, 0.38);
      }
    } else {
      // Pike Guard / Blood Halberdier: Long Plasma Halberd + Beveled Heater Shield
      const pole = addShadowMesh(new Mesh(g.shaft, trimMat), weaponArm);
      pole.rotation.x = 0.18;
      pole.position.set(0, 0.25, 0.22);
      const blade = addShadowMesh(new Mesh(g.axeBlade, glowMat), weaponArm);
      blade.position.set(0, 1.04, 0.42);
      blade.rotation.y = Math.PI / 2;

      const shield = addShadowMesh(new Mesh(g.shield, trimMat), offArm);
      shield.position.set(-0.06, -0.04, 0.24);
      shield.rotation.y = -0.35;
      const boss = new Mesh(g.orb, glowMat);
      boss.scale.setScalar(0.42);
      boss.position.set(-0.06, -0.04, 0.3);
      offArm.add(boss);
    }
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
    goreType: goreTypeOf(unitId),
    phaseOffset: (unitId.charCodeAt(0) * 1.37 + side * 2.1) % (Math.PI * 2),
    glbLoaded: false,
  };

  // Upgrade rig asynchronously with real rigged CC0/MIT GLB model + skeletal AnimationMixer
  void instantiateUnitGlb(unitId, side).then((inst) => {
    if (!inst) return;
    // Remove fallback primitive body children and mount the real rigged GLB strictly at y = 0
    while (body.children.length > 0) body.remove(body.children[0]);
    body.scale.setScalar(1.0);
    body.add(inst.group);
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
export function createArenaProp3D(kind: string, intact: boolean): Group {
  const g = getGeo();
  const root = new Group();

  const texL = new TextureLoader();
  const loadRock = (url: string, isCol: boolean) => {
    const t = texL.load(url);
    if (isCol) t.colorSpace = SRGBColorSpace;
    t.wrapS = RepeatWrapping;
    t.wrapT = RepeatWrapping;
    t.repeat.set(1.5, 2.0);
    return t;
  };
  const stonePbr = null;
  const woodPbr = getProceduralPbr("wood", 1, 1);
  const brassPbr = getProceduralPbr("brass", 1, 1);

  const stoneMat = new MeshStandardMaterial({
    map: loadRock("/game/3d/textures/rock_diff.webp", true),
    normalMap: loadRock("/game/3d/textures/rock_nor.webp", false),
    normalScale: new Vector2(1.4, 1.4),
    roughnessMap: loadRock("/game/3d/textures/rock_arm.webp", false),
    color: 0x9ea3ad,
    roughness: 0.88,
    metalness: 0.12,
  });
  const woodMat = new MeshStandardMaterial({
    map: woodPbr?.map ?? undefined,
    bumpMap: woodPbr?.bumpMap ?? undefined,
    bumpScale: 0.06,
    color: 0x7c573a,
    roughness: 0.82,
    metalness: 0.12,
  });
  const brassMat = new MeshStandardMaterial({
    map: brassPbr?.map ?? undefined,
    bumpMap: brassPbr?.bumpMap ?? undefined,
    bumpScale: 0.04,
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
