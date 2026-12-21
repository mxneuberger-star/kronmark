import {
  ACESFilmicToneMapping,
  CanvasTexture,
  Mesh,
  Object3D,
  PCFSoftShadowMap,
  RepeatWrapping,
  SRGBColorSpace,
  Texture,
  TextureLoader,
  WebGLRenderer,
} from "three";
import type { GfxQuality } from "../draw";
import { getQualityConfigFromGfx, isLowQuality } from "./quality";
import { disposeTwilightEnvironment } from "./pbrEnvLoader";

export interface KronmarkRendererHandle {
  renderer: WebGLRenderer;
  isSoftwareGl: boolean;
  setQuality: (q: GfxQuality) => void;
  resize: (width: number, height: number) => void;
  dispose: () => void;
}

const pbrTextureCache = new Map<string, Texture>();
const textureLoader = new TextureLoader();

export function getPbrTexture(url: string, repeatX = 4, repeatY = 3): Texture {
  const key = `${url}@${repeatX}x${repeatY}`;
  const cached = pbrTextureCache.get(key);
  if (cached) return cached;
  const tex = textureLoader.load(url);
  tex.colorSpace = SRGBColorSpace;
  tex.wrapS = RepeatWrapping;
  tex.wrapT = RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  pbrTextureCache.set(key, tex);
  return tex;
}

export function disposePbrTextureCache(): void {
  for (const tex of pbrTextureCache.values()) tex.dispose();
  pbrTextureCache.clear();
}

export function detectSoftwareWebGL(gl: WebGLRenderingContext | WebGL2RenderingContext): boolean {
  try {
    const ext = gl.getExtension("WEBGL_debug_renderer_info");
    if (!ext) return false;
    const rendererStr = String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) || "");
    return /swiftshader|llvmpipe|software|mesa offscreen/i.test(rendererStr);
  } catch {
    return false;
  }
}

export function shouldSkipFrame(nowMs: number, lastRenderMs: number, targetFps: number): boolean {
  if (typeof document !== "undefined" && document.hidden) return true;
  if (targetFps > 0 && lastRenderMs > 0 && nowMs - lastRenderMs < 1000 / targetFps - 1) return true;
  return false;
}

export function createKronmarkRenderer(
  canvas: HTMLCanvasElement,
  initialQuality: GfxQuality,
  onContextLost?: () => void
): KronmarkRendererHandle {
  const initCfg = getQualityConfigFromGfx(initialQuality);
  const renderer = new WebGLRenderer({
    canvas,
    antialias: initCfg.antialias,
    alpha: false,
    powerPreference: initCfg.powerPreference,
    precision: initCfg.precision,
    preserveDrawingBuffer: false,
    stencil: false,
  });

  const isSoftwareGl = detectSoftwareWebGL(renderer.getContext());
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.shadowMap.type = PCFSoftShadowMap;

  const applyQuality = (q: GfxQuality) => {
    const cfg = getQualityConfigFromGfx(q);
    const rawDpr = typeof window !== "undefined" ? window.devicePixelRatio || 1 : 1;
    const maxDpr = isLowQuality(q) ? cfg.maxDpr : isSoftwareGl ? 1 : cfg.maxDpr;
    renderer.setPixelRatio(Math.min(rawDpr, maxDpr));
    renderer.shadowMap.enabled = cfg.shadows;
    renderer.toneMappingExposure = cfg.useEnvIbl ? 1.24 : 1.32;
  };
  applyQuality(initialQuality);

  const handleLost = (e: Event) => {
    e.preventDefault();
    onContextLost?.();
  };
  canvas.addEventListener("webglcontextlost", handleLost, false);

  return {
    renderer,
    isSoftwareGl,
    setQuality: applyQuality,
    resize(width: number, height: number) {
      const w = Math.max(1, Math.floor(width));
      const h = Math.max(1, Math.floor(height));
      renderer.setSize(w, h, false);
    },
    dispose() {
      canvas.removeEventListener("webglcontextlost", handleLost);
      disposeTwilightEnvironment(renderer);
      renderer.dispose();
    },
  };
}

/** Zero-GC 30-frame 60-FPS guard: downgrades quality after 2 consecutive low-FPS windows. */
export class FramePerfGuard {
  private frames = 0;
  private accumSec = 0;
  private lowWindows = 0;

  reset() {
    this.frames = 0;
    this.accumSec = 0;
    this.lowWindows = 0;
  }

  sample(dtSec: number, onDrop: (avgFps: number) => void) {
    if (dtSec <= 0 || dtSec > 0.25) return;
    this.frames++;
    this.accumSec += dtSec;
    if (this.frames >= 30) {
      const avgFps = this.frames / Math.max(0.001, this.accumSec);
      this.frames = 0;
      this.accumSec = 0;
      if (avgFps < 48) {
        this.lowWindows++;
        if (this.lowWindows >= 2) {
          this.lowWindows = 0;
          onDrop(avgFps);
        }
      } else {
        this.lowWindows = 0;
      }
    }
  }
}

const TEX_SLOTS = ["map", "normalMap", "roughnessMap", "aoMap", "bumpMap", "emissiveMap", "metalnessMap"] as const;

/** Recursively frees all GPU geometries, materials (and optionally owned textures) inside an Object3D subtree. */
export function disposeObject3D(root: Object3D, disposeTextures = false) {
  const seenTex = disposeTextures ? new Set<Texture>() : null;
  root.traverse((obj) => {
    const mesh = obj as Mesh;
    if (mesh.geometry) mesh.geometry.dispose();
    const mat = mesh.material;
    const disposeMat = (m: unknown) => {
      if (!m || typeof m !== "object") return;
      if (seenTex) {
        const rec = m as Record<string, unknown>;
        for (const slot of TEX_SLOTS) {
          const t = rec[slot];
          if (t && typeof (t as Texture).dispose === "function" && !seenTex.has(t as Texture)) {
            seenTex.add(t as Texture);
            (t as Texture).dispose();
          }
        }
      }
      if (typeof (m as { dispose?: () => void }).dispose === "function") {
        (m as { dispose: () => void }).dispose();
      }
    };
    if (Array.isArray(mat)) {
      for (let i = 0; i < mat.length; i++) disposeMat(mat[i]);
    } else if (mat) {
      disposeMat(mat);
    }
  });
}

let cachedShadowTex: CanvasTexture | null = null;

/** Generates a soft radial dark-contact shadow texture once for grounded unit/prop discs. */
export function getContactShadowTexture(): CanvasTexture | null {
  if (cachedShadowTex) return cachedShadowTex;
  if (typeof document === "undefined") return null;
  const c = document.createElement("canvas");
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext("2d");
  if (!ctx) return null;
  const g = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
  g.addColorStop(0, "rgba(0,0,0,0.72)");
  g.addColorStop(0.55, "rgba(0,0,0,0.34)");
  g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  cachedShadowTex = new CanvasTexture(c);
  return cachedShadowTex;
}
