import type { GfxQuality } from "../draw";

export type QualityPreset = "low" | "medium" | "high";

export interface HardwareHints {
  deviceMemory?: number;
  hardwareConcurrency?: number;
  renderer?: string;
}

export interface QualityConfig {
  preset: QualityPreset;
  gfxQuality: GfxQuality;
  label: "Leicht" | "Mittel" | "Hoch";
  antialias: boolean;
  powerPreference: WebGLPowerPreference;
  precision: "mediump" | "highp";
  maxDpr: number;
  shadows: boolean;
  shadowMapSize: number;
  usePbrMaps: boolean;
  useEnvIbl: boolean;
  useEnvGlbs: boolean;
  targetFps: number;
  grassScale: number;
  treeScale: number;
  particleScale: number;
  anisotropy: number;
}

export const QUALITY_STORAGE_KEY = "kronmark-gfx-quality";
const LEGACY_STORAGE_KEY = "kronmark-gfx";

const LOW_GPU_RE =
  /610m|athlon|radeon\s+graphics|vega\s*[23]|uhd|hd\s+graphics|swiftshader|llvmpipe|basic\s+render|microsoft\s+basic|software|mesa\s+offscreen/i;
const MID_GPU_RE = /iris|radeon\s+6[68]0m|radeon\s+7[68]0m|apple\s+m[12]\b/i;

const CONFIGS: Record<QualityPreset, QualityConfig> = {
  low: {
    preset: "low",
    gfxQuality: "perf",
    label: "Leicht",
    antialias: false,
    powerPreference: "low-power",
    precision: "mediump",
    maxDpr: 0.85,
    shadows: false,
    shadowMapSize: 0,
    usePbrMaps: false,
    useEnvIbl: false,
    useEnvGlbs: false,
    targetFps: 35,
    grassScale: 0.08,
    treeScale: 0.25,
    particleScale: 0.25,
    anisotropy: 1,
  },
  medium: {
    preset: "medium",
    gfxQuality: "high",
    label: "Mittel",
    antialias: false,
    powerPreference: "default",
    precision: "mediump",
    maxDpr: 1.15,
    shadows: true,
    shadowMapSize: 1024,
    usePbrMaps: true,
    useEnvIbl: true,
    useEnvGlbs: true,
    targetFps: 60,
    grassScale: 0.6,
    treeScale: 0.8,
    particleScale: 0.6,
    anisotropy: 4,
  },
  high: {
    preset: "high",
    gfxQuality: "ultra",
    label: "Hoch",
    antialias: true,
    powerPreference: "high-performance",
    precision: "highp",
    maxDpr: 1.5,
    shadows: true,
    shadowMapSize: 2048,
    usePbrMaps: true,
    useEnvIbl: true,
    useEnvGlbs: true,
    targetFps: 0,
    grassScale: 1,
    treeScale: 1,
    particleScale: 1,
    anisotropy: 8,
  },
};

export function presetToGfxQuality(p: QualityPreset): GfxQuality {
  return CONFIGS[p].gfxQuality;
}

export function gfxQualityToPreset(q: GfxQuality): QualityPreset {
  if (q === "perf") return "low";
  if (q === "high") return "medium";
  return "high";
}

export function isLowQuality(q: GfxQuality | QualityPreset): boolean {
  return q === "low" || q === "perf";
}

export function getQualityConfig(preset: QualityPreset): QualityConfig {
  return CONFIGS[preset];
}

export function getQualityConfigFromGfx(q: GfxQuality): QualityConfig {
  return CONFIGS[gfxQualityToPreset(q)];
}

let cachedRendererProbe: string | undefined;

function probeWebGLRenderer(): string {
  if (cachedRendererProbe !== undefined) return cachedRendererProbe;
  if (typeof document === "undefined") return "";
  try {
    const c = document.createElement("canvas");
    c.width = 1;
    c.height = 1;
    const gl =
      (c.getContext("webgl2", { powerPreference: "low-power" }) as WebGL2RenderingContext | null) ||
      (c.getContext("webgl", { powerPreference: "low-power" }) as WebGLRenderingContext | null);
    if (!gl) return (cachedRendererProbe = "");
    const ext = gl.getExtension("WEBGL_debug_renderer_info");
    const r = ext ? String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) || "") : "";
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    cachedRendererProbe = r;
    return r;
  } catch {
    return (cachedRendererProbe = "");
  }
}

export function detectRecommendedQuality(hints?: HardwareHints): QualityPreset {
  const mem =
    hints?.deviceMemory ??
    (typeof navigator !== "undefined"
      ? (navigator as Navigator & { deviceMemory?: number }).deviceMemory
      : undefined);
  const cores =
    hints?.hardwareConcurrency ??
    (typeof navigator !== "undefined" ? navigator.hardwareConcurrency : undefined);
  const renderer = hints?.renderer ?? probeWebGLRenderer();

  if (
    (mem !== undefined && mem <= 8) ||
    (cores !== undefined && cores <= 4) ||
    (renderer && LOW_GPU_RE.test(renderer))
  ) {
    return "low";
  }
  if (
    (cores !== undefined && cores <= 8) ||
    (mem !== undefined && mem <= 16) ||
    (renderer && MID_GPU_RE.test(renderer))
  ) {
    return "medium";
  }
  return "high";
}

export function loadSavedQuality(): QualityPreset {
  try {
    const saved = localStorage.getItem(QUALITY_STORAGE_KEY);
    if (saved === "low" || saved === "medium" || saved === "high") return saved;
    const legacy = localStorage.getItem(LEGACY_STORAGE_KEY);
    if (legacy === "perf") return "low";
    if (legacy === "high") return "medium";
    if (legacy === "ultra") return "high";
  } catch {
    /* ignore */
  }
  return detectRecommendedQuality();
}

export function saveQuality(preset: QualityPreset): void {
  try {
    localStorage.setItem(QUALITY_STORAGE_KEY, preset);
    localStorage.setItem(LEGACY_STORAGE_KEY, presetToGfxQuality(preset));
  } catch {
    /* ignore */
  }
}
