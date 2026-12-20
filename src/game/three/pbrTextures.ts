import {
  CanvasTexture,
  Color,
  Mesh,
  MeshBasicMaterial,
  PMREMGenerator,
  RepeatWrapping,
  Scene,
  SphereGeometry,
  SRGBColorSpace,
  Texture,
  WebGLRenderer,
  BackSide,
  BoxGeometry,
} from "three";

export interface PbrMaterialMaps {
  map: CanvasTexture;
  bumpMap: CanvasTexture;
  roughnessMap: CanvasTexture;
}

const cache = new Map<string, PbrMaterialMaps>();
const bloodCache: CanvasTexture[] = [];
let envMapCache: WeakMap<WebGLRenderer, Texture> = new WeakMap();

/** Deterministic PRNG for crisp, reproducible procedural textures. */
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeCanvas(size: number): [HTMLCanvasElement, CanvasRenderingContext2D] | null {
  if (typeof document === "undefined") return null;
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const ctx = c.getContext("2d");
  if (!ctx) return null;
  return [c, ctx];
}

function finishTex(c: HTMLCanvasElement, repeatX: number, repeatY: number, isColor: boolean): CanvasTexture {
  const tex = new CanvasTexture(c);
  if (isColor) tex.colorSpace = SRGBColorSpace;
  tex.wrapS = RepeatWrapping;
  tex.wrapT = RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.needsUpdate = true;
  return tex;
}

/**
 * Procedural PBR maps for hammered dark steel, imperial brass, stone masonry,
 * beast fur/hide, wood/iron, or biome terrain micro-detail.
 */
export function getProceduralPbr(
  kind: "steel_player" | "steel_enemy" | "brass" | "stone" | "fur" | "scales" | "wood" | "terrain_detail",
  repeatX = 1,
  repeatY = 1
): PbrMaterialMaps | null {
  const key = `${kind}@${repeatX}x${repeatY}`;
  const hit = cache.get(key);
  if (hit) return hit;

  const size = 256;
  const albedoPair = makeCanvas(size);
  const bumpPair = makeCanvas(size);
  const roughPair = makeCanvas(size);
  if (!albedoPair || !bumpPair || !roughPair) return null;

  const [ac, actx] = albedoPair;
  const [bc, bctx] = bumpPair;
  const [rc, rctx] = roughPair;
  const rand = mulberry32(kind.length * 9973 + kind.charCodeAt(0) * 131);

  if (kind === "steel_player" || kind === "steel_enemy" || kind === "brass") {
    const base =
      kind === "steel_player"
        ? "#34465a"
        : kind === "steel_enemy"
          ? "#47272e"
          : "#b58b42";
    const hi =
      kind === "steel_player"
        ? "#5b7794"
        : kind === "steel_enemy"
          ? "#723a44"
          : "#e3c173";
    const lo =
      kind === "steel_player"
        ? "#18212b"
        : kind === "steel_enemy"
          ? "#211014"
          : "#57401a";

    actx.fillStyle = base;
    actx.fillRect(0, 0, size, size);
    bctx.fillStyle = "#808080";
    bctx.fillRect(0, 0, size, size);
    rctx.fillStyle = kind === "brass" ? "#545454" : "#686868";
    rctx.fillRect(0, 0, size, size);

    // Hammered dimples & metallic patina
    for (let i = 0; i < 420; i++) {
      const x = rand() * size;
      const y = rand() * size;
      const rad = 4 + rand() * 14;
      const bright = rand() > 0.48;
      actx.fillStyle = bright ? hi : lo;
      actx.globalAlpha = 0.08 + rand() * 0.1;
      actx.beginPath();
      actx.arc(x, y, rad, 0, Math.PI * 2);
      actx.fill();

      bctx.fillStyle = bright ? "#9e9e9e" : "#5e5e5e";
      bctx.globalAlpha = 0.18;
      bctx.beginPath();
      bctx.arc(x, y, rad * 0.85, 0, Math.PI * 2);
      bctx.fill();

      rctx.fillStyle = bright ? "#424242" : "#969696";
      rctx.globalAlpha = 0.16;
      rctx.beginPath();
      rctx.arc(x, y, rad, 0, Math.PI * 2);
      rctx.fill();
    }

    // Fine brushed steel battle scratches
    actx.globalAlpha = 0.22;
    bctx.globalAlpha = 0.35;
    rctx.globalAlpha = 0.28;
    for (let i = 0; i < 110; i++) {
      const x = rand() * size;
      const y = rand() * size;
      const len = 10 + rand() * 36;
      const ang = (rand() - 0.5) * 0.7;
      actx.strokeStyle = rand() > 0.35 ? hi : lo;
      actx.lineWidth = 0.8 + rand() * 1.1;
      actx.beginPath();
      actx.moveTo(x, y);
      actx.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
      actx.stroke();

      bctx.strokeStyle = "#3a3a3a";
      bctx.lineWidth = 1;
      bctx.beginPath();
      bctx.moveTo(x, y);
      bctx.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
      bctx.stroke();

      rctx.strokeStyle = "#2b2b2b";
      rctx.lineWidth = 1.2;
      rctx.beginPath();
      rctx.moveTo(x, y);
      rctx.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
      rctx.stroke();
    }

    // Plate seam & rivets
    actx.globalAlpha = 0.55;
    actx.strokeStyle = lo;
    actx.lineWidth = 2;
    actx.strokeRect(4, 4, size - 8, size - 8);
    bctx.globalAlpha = 0.7;
    bctx.strokeStyle = "#202020";
    bctx.lineWidth = 3;
    bctx.strokeRect(4, 4, size - 8, size - 8);
    for (let r = 16; r < size; r += 32) {
      for (const [rx, ry] of [
        [r, 12],
        [r, size - 12],
        [12, r],
        [size - 12, r],
      ]) {
        actx.fillStyle = hi;
        actx.globalAlpha = 0.7;
        actx.beginPath();
        actx.arc(rx, ry, 2.5, 0, Math.PI * 2);
        actx.fill();
        bctx.fillStyle = "#ffffff";
        bctx.globalAlpha = 0.8;
        bctx.beginPath();
        bctx.arc(rx, ry, 2.5, 0, Math.PI * 2);
        bctx.fill();
      }
    }
  } else if (kind === "stone" || kind === "terrain_detail") {
    actx.fillStyle = kind === "stone" ? "#4c5059" : "#808080";
    actx.fillRect(0, 0, size, size);
    bctx.fillStyle = "#7a7a7a";
    bctx.fillRect(0, 0, size, size);
    rctx.fillStyle = "#c8c8c8";
    rctx.fillRect(0, 0, size, size);

    // Coarse rock speckles & strata
    for (let i = 0; i < 1600; i++) {
      const x = rand() * size;
      const y = rand() * size;
      const s = 1.5 + rand() * 5.5;
      const v = Math.floor(45 + rand() * 95);
      actx.fillStyle = `rgb(${v},${v + 2},${v + 5})`;
      actx.globalAlpha = 0.25;
      actx.fillRect(x, y, s, s * (0.6 + rand() * 0.9));

      const bv = Math.floor(70 + rand() * 140);
      bctx.fillStyle = `rgb(${bv},${bv},${bv})`;
      bctx.globalAlpha = 0.28;
      bctx.fillRect(x, y, s, s);

      const rv = Math.floor(150 + rand() * 95);
      rctx.fillStyle = `rgb(${rv},${rv},${rv})`;
      rctx.globalAlpha = 0.22;
      rctx.fillRect(x, y, s * 1.4, s * 1.4);
    }

    // Cracks & mortar joints
    actx.globalAlpha = 0.45;
    bctx.globalAlpha = 0.65;
    for (let c = 0; c < (kind === "stone" ? 18 : 10); c++) {
      let x = rand() * size;
      let y = rand() * size;
      actx.strokeStyle = "#1a1c22";
      actx.lineWidth = 1.2 + rand() * 1.5;
      bctx.strokeStyle = "#181818";
      bctx.lineWidth = 2;
      actx.beginPath();
      bctx.beginPath();
      actx.moveTo(x, y);
      bctx.moveTo(x, y);
      for (let s = 0; s < 5; s++) {
        x += (rand() - 0.5) * 44;
        y += (rand() - 0.5) * 44;
        actx.lineTo(x, y);
        bctx.lineTo(x, y);
      }
      actx.stroke();
      bctx.stroke();
    }
  } else if (kind === "fur" || kind === "scales") {
    actx.fillStyle = kind === "fur" ? "#3b3532" : "#242c33";
    actx.fillRect(0, 0, size, size);
    bctx.fillStyle = "#686868";
    bctx.fillRect(0, 0, size, size);
    rctx.fillStyle = kind === "fur" ? "#d4d4d4" : "#808080";
    rctx.fillRect(0, 0, size, size);

    if (kind === "fur") {
      for (let i = 0; i < 1200; i++) {
        const x = rand() * size;
        const y = rand() * size;
        const len = 8 + rand() * 18;
        const luma = Math.floor(38 + rand() * 56);
        actx.strokeStyle = `rgb(${luma + 8},${luma + 3},${luma})`;
        actx.lineWidth = 1 + rand() * 1.5;
        actx.globalAlpha = 0.55;
        actx.beginPath();
        actx.moveTo(x, y);
        actx.lineTo(x + (rand() - 0.5) * 5, y + len);
        actx.stroke();

        bctx.strokeStyle = rand() > 0.4 ? "#b4b4b4" : "#404040";
        bctx.globalAlpha = 0.4;
        bctx.beginPath();
        bctx.moveTo(x, y);
        bctx.lineTo(x + (rand() - 0.5) * 4, y + len);
        bctx.stroke();
      }
    } else {
      // Reptilian/draconic scales
      for (let row = 0; row < 16; row++) {
        for (let col = 0; col < 16; col++) {
          const cx = col * 16 + (row % 2) * 8;
          const cy = row * 16;
          actx.fillStyle = rand() > 0.5 ? "#2e3942" : "#1d242b";
          actx.strokeStyle = "#0e1217";
          actx.lineWidth = 1.5;
          actx.beginPath();
          actx.arc(cx, cy, 9, 0, Math.PI * 2);
          actx.fill();
          actx.stroke();

          bctx.fillStyle = "#b8b8b8";
          bctx.strokeStyle = "#202020";
          bctx.lineWidth = 2;
          bctx.beginPath();
          bctx.arc(cx, cy, 8, 0, Math.PI * 2);
          bctx.fill();
          bctx.stroke();
        }
      }
    }
  } else {
    // Weathered timber / barrel staves
    actx.fillStyle = "#523825";
    actx.fillRect(0, 0, size, size);
    bctx.fillStyle = "#7a7a7a";
    bctx.fillRect(0, 0, size, size);
    rctx.fillStyle = "#c4c4c4";
    rctx.fillRect(0, 0, size, size);

    for (let x = 0; x < size; x += 32) {
      actx.fillStyle = "#22150c";
      actx.fillRect(x, 0, 2, size);
      bctx.fillStyle = "#1a1a1a";
      bctx.fillRect(x, 0, 3, size);
    }
    for (let i = 0; i < 420; i++) {
      const x = rand() * size;
      const y = rand() * size;
      actx.strokeStyle = rand() > 0.5 ? "#6b4a32" : "#362315";
      actx.globalAlpha = 0.35;
      actx.lineWidth = 1 + rand() * 1.6;
      actx.beginPath();
      actx.moveTo(x, y);
      actx.lineTo(x + (rand() - 0.5) * 4, y + 24 + rand() * 52);
      actx.stroke();
    }
  }

  const maps: PbrMaterialMaps = {
    map: finishTex(ac, repeatX, repeatY, true),
    bumpMap: finishTex(bc, repeatX, repeatY, false),
    roughnessMap: finishTex(rc, repeatX, repeatY, false),
  };
  cache.set(key, maps);
  return maps;
}

/**
 * Generates 3 organic high-contrast blood/ichor splatter decal textures.
 * Used with low roughness (0.14) on the 3D terrain so blood catches key/rim specular light.
 */
export function getBloodDecalTexture(variantIndex: number, tint: "blood" | "ichor" | "oil" = "blood"): CanvasTexture | null {
  const idx = ((variantIndex % 3) + 3) % 3;
  const cacheIdx = idx + (tint === "ichor" ? 3 : tint === "oil" ? 6 : 0);
  if (bloodCache[cacheIdx]) return bloodCache[cacheIdx];

  const pair = makeCanvas(256);
  if (!pair) return null;
  const [c, ctx] = pair;
  const rand = mulberry32(4109 + cacheIdx * 7919);

  const coreCol =
    tint === "blood" ? "#450307" : tint === "ichor" ? "#260521" : "#0b0b0d";
  const midCol =
    tint === "blood" ? "#7f0a12" : tint === "ichor" ? "#5a1047" : "#1a1c20";
  const edgeCol =
    tint === "blood" ? "#a8131d" : tint === "ichor" ? "#841f6c" : "#2e3138";

  // Irregular coagulated central pool
  const cx = 128;
  const cy = 128;
  const grad = ctx.createRadialGradient(cx, cy, 8, cx, cy, 86);
  grad.addColorStop(0, coreCol);
  grad.addColorStop(0.55, midCol);
  grad.addColorStop(0.85, edgeCol);
  grad.addColorStop(1, "rgba(0,0,0,0)");

  ctx.fillStyle = grad;
  ctx.beginPath();
  const lobes = 16;
  for (let i = 0; i <= lobes; i++) {
    const a = (i / lobes) * Math.PI * 2;
    const r = 46 + rand() * 38;
    const px = cx + Math.cos(a) * r;
    const py = cy + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();

  // Directional arterial streaks & satellite droplets
  for (let i = 0; i < 38; i++) {
    const a = rand() * Math.PI * 2;
    const dist = 34 + rand() * 82;
    const px = cx + Math.cos(a) * dist;
    const py = cy + Math.sin(a) * dist;
    const rx = 2.5 + rand() * 11;
    const ry = rx * (0.45 + rand() * 0.65);

    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(a);
    ctx.fillStyle = rand() > 0.35 ? midCol : coreCol;
    ctx.globalAlpha = 0.72 + rand() * 0.25;
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  const tex = new CanvasTexture(c);
  tex.colorSpace = SRGBColorSpace;
  tex.needsUpdate = true;
  bloodCache[cacheIdx] = tex;
  return tex;
}

/**
 * Generates a procedural Grimdark Dusk/Ember/Cyan PMREM environment map
 * so metallic armor, brass trim, and wet blood decals show crisp specular reflections.
 */
export function getGrimdarkEnvMap(renderer: WebGLRenderer): Texture {
  const existing = envMapCache.get(renderer);
  if (existing) return existing;

  const pmrem = new PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  const envScene = new Scene();
  envScene.background = new Color(0x0c1018);

  // Sky hemisphere gradient dome
  const domeGeo = new SphereGeometry(20, 16, 12);
  const domeMat = new MeshBasicMaterial({ color: 0x182130, side: BackSide });
  envScene.add(new Mesh(domeGeo, domeMat));

  // Warm amber key light panel (catches armor tops)
  const warmPanel = new Mesh(
    new BoxGeometry(10, 4, 0.5),
    new MeshBasicMaterial({ color: new Color(0xffd7a8).multiplyScalar(2.4) })
  );
  warmPanel.position.set(-10, 10, 8);
  warmPanel.lookAt(0, 0, 0);
  envScene.add(warmPanel);

  // Cold steel-cyan rim strip (catches metallic silhouettes)
  const rimPanel = new Mesh(
    new BoxGeometry(12, 3, 0.5),
    new MeshBasicMaterial({ color: new Color(0x52c4ff).multiplyScalar(2.0) })
  );
  rimPanel.position.set(10, 6, -10);
  rimPanel.lookAt(0, 0, 0);
  envScene.add(rimPanel);

  // Subtle ember under-bounce
  const emberPanel = new Mesh(
    new BoxGeometry(14, 2, 0.5),
    new MeshBasicMaterial({ color: new Color(0xd95b26).multiplyScalar(1.3) })
  );
  emberPanel.position.set(0, -4, 6);
  emberPanel.lookAt(0, 0, 0);
  envScene.add(emberPanel);

  const rt = pmrem.fromScene(envScene, 0.04);
  domeGeo.dispose();
  domeMat.dispose();
  pmrem.dispose();

  envMapCache.set(renderer, rt.texture);
  return rt.texture;
}
