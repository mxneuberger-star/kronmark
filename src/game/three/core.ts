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

export function createKronmarkRenderer(
  canvas: HTMLCanvasElement,
  initialQuality: GfxQuality,
  onContextLost?: () => void
): KronmarkRendererHandle {
  const renderer = new WebGLRenderer({
    canvas,
    antialias: initialQuality !== "perf",
    alpha: false,
    powerPreference: "high-performance",
    stencil: false,
  });

  const isSoftwareGl = detectSoftwareWebGL(renderer.getContext());
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.24;
  renderer.shadowMap.type = PCFSoftShadowMap;

  const applyQuality = (q: GfxQuality) => {
    const rawDpr = typeof window !== "undefined" ? window.devicePixelRatio || 1 : 1;
    const maxDpr = isSoftwareGl ? 1 : q === "ultra" ? 1.5 : 1;
    renderer.setPixelRatio(Math.min(rawDpr, maxDpr));
    renderer.shadowMap.enabled = q !== "perf";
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

/** Recursively frees all GPU geometries & materials inside an Object3D subtree. */
export function disposeObject3D(root: Object3D) {
  root.traverse((obj) => {
    const mesh = obj as Mesh;
    if (mesh.geometry) mesh.geometry.dispose();
    const mat = mesh.material;
    if (Array.isArray(mat)) {
      for (let i = 0; i < mat.length; i++) mat[i].dispose();
    } else if (mat) {
      mat.dispose();
    }
  });
}

/** Creates a procedural soft-shadow radial texture once (shared across grounded units & props). */
let sharedShadowTex: CanvasTexture | null = null;
export function getContactShadowTexture(): CanvasTexture | null {
  if (sharedShadowTex) return sharedShadowTex;
  if (typeof document === "undefined") return null;
  const c = document.createElement("canvas");
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext("2d");
  if (!ctx) return null;
  const g = ctx.createRadialGradient(32, 32, 4, 32, 32, 30);
  g.addColorStop(0, "rgba(0, 0, 0, 0.78)");
  g.addColorStop(0.55, "rgba(0, 0, 0, 0.36)");
  g.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  sharedShadowTex = new CanvasTexture(c);
  return sharedShadowTex;
}
