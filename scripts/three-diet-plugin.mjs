// Lässt aus Three.js weg, was Kronmark nie benutzt: VR-Brillen, Shader-Teile und Modell-Erweiterungen, die im Spiel nicht vorkommen.
// Fehlt eine Stelle nach einem Update von Three.js oder taucht ein gestrichenes Material im Spiel auf, bricht der Bau ab.
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const XR_STUB = `class WebXRManager extends EventDispatcher {
	constructor() { super(); this.enabled = false; this.isPresenting = false; this.cameraAutoUpdate = true; }
	setAnimationLoop() {}
	dispose() {}
	updateCamera() {}
	getCamera() { return null; }
	getEnvironmentBlendMode() {}
	hasDepthSensing() { return false; }
	getDepthSensingMesh() { return null; }
}
`;
/** Gemeinsame Shader-Werteblöcke und Nachbearbeitung nach dem Zeichnen: im Spiel nirgends angelegt. Three.js ruft davon nur das Aufräumen auf. */
const STUBS = {
  WebGLUniformsGroups: "function WebGLUniformsGroups() { return { update() {}, bind() {}, dispose() {} }; }\n",
  WebGLOutput: "function WebGLOutput() {}\n",
};
/** Shader-Bausteine nur für die Materialien und Funktionen in UNUSED. */
const CHUNKS = [
  "meshphong_vert", "meshphong_frag", "lights_phong_fragment", "lights_phong_pars_fragment",
  "meshtoon_vert", "meshtoon_frag", "lights_toon_fragment", "lights_toon_pars_fragment", "gradientmap_pars_fragment",
  "meshmatcap_vert", "meshmatcap_frag", "meshnormal_vert", "meshnormal_frag", "linedashed_vert", "linedashed_frag",
  "iridescence_fragment", "iridescence_pars_fragment", "lightprobes_pars_fragment",
];
/** Schalter, die im Spiel nie an sind: Die Shader-Zeilen dahinter fallen weg. */
const NEVER = [
  "USE_CLEARCOAT", "USE_CLEARCOATMAP", "USE_CLEARCOAT_NORMALMAP", "USE_CLEARCOAT_ROUGHNESSMAP", "USE_SHEEN", "USE_SHEEN_COLORMAP", "USE_SHEEN_ROUGHNESSMAP",
  "USE_ANISOTROPY", "USE_ANISOTROPYMAP", "USE_IRIDESCENCE", "USE_IRIDESCENCEMAP", "USE_IRIDESCENCE_THICKNESSMAP", "USE_DISPERSION", "USE_RETROREFLECTION",
  "USE_DIFFUSE_ROUGHNESS", "USE_DIFFUSE_ROUGHNESSMAP", "USE_SPECULAR_COLORMAP", "USE_SPECULAR_INTENSITYMAP", "USE_BATCHING", "USE_BATCHING_COLOR",
  "USE_LIGHTMAP", "USE_DISPLACEMENTMAP", "USE_ALPHAHASH", "USE_LIGHT_PROBES", "USE_LOGARITHMIC_DEPTH_BUFFER",
  "NUM_RECT_AREA_LIGHTS", "NUM_SUN_LIGHTS", "NUM_LIGHT_PROBE_GRIDS", "NUM_CLIPPING_PLANES",
  "NUM_SUN_LIGHT_SHADOWS", "USE_REVERSED_DEPTH_BUFFER",
];
/** GLB-Erweiterungen, die unsere Modelle nutzen. Alle anderen lädt das Spiel nicht mehr. */
const GLB_USED = ["EXT_texture_webp", "KHR_mesh_quantization", "KHR_materials_transmission"];
const LOADER_UNUSED = ["Clearcoat", "DiffuseRoughness", "Dispersion", "Sheen", "Volume", "Ior", "EmissiveStrength", "Specular", "Iridescence", "Anisotropy", "Bump"]
  .map((n) => `GLTFMaterials${n}Extension`).concat("GLTFTextureBasisUExtension", "GLTFTextureAVIFExtension", "GLTFLightsExtension", "GLTFMeshoptCompression", "GLTFMeshGpuInstancing");
const UNUSED = /\b(MeshPhongMaterial|MeshToonMaterial|MeshMatcapMaterial|MeshNormalMaterial|LineDashedMaterial|LightProbe\w*|iridescence\w*|MeshPhysicalMaterial|BatchedMesh|RectAreaLight|SunLight|clippingPlanes|alphaHash|lightMap|displacementMap|logarithmicDepthBuffer|reversedDepthBuffer|UniformsGroup|uniformsGroups|outputBufferType|setEffects|fromJSON|(?:Linear|Reinhard|Cineon|AgX|Neutral)ToneMapping)\b|\.xr\b/;

/** Einrückung und Luft an Klammern und Kommas: Für die Grafikkarte ohne Bedeutung. Zeilen mit # bleiben bis auf die Einrückung gleich. */
const tighten = (line) => { const t = line.trim(); return t.startsWith("#") ? t : t.replace(/([(,;]) +/g, "$1").replace(/ +([),;])/g, "$1"); };

/** Entfernt #if-Zweige, die nur an Schaltern aus NEVER hängen. Zusammengesetzte Bedingungen bleiben unberührt. */
export function stripNever(glsl) {
  const dead = new RegExp(`^#if(?:def\\s+(?:${NEVER.join("|")})| defined\\( (?:${NEVER.join("|")}) \\)| \\(? ?(?:${NEVER.filter((n) => n.startsWith("NUM_")).join("|")}) > 0(?: \\) && defined\\( \\w+ \\))?)$`);
  const stack = [];
  const out = [];
  for (const line of glsl.split("\n")) {
    const word = line.trim();
    const top = stack.at(-1);
    if (/^#\s*if/.test(word)) {
      const drop = !stack.some((s) => s.skip) && dead.test(word);
      stack.push({ drop, skip: drop || Boolean(top?.skip) });
      if (drop) continue;
    } else if (top?.drop && /^#\s*elif/.test(word)) {
      out.push(line.replace(/#\s*elif/, "#if"));
      Object.assign(top, { drop: false, skip: false });
      continue;
    } else if (top?.drop && /^#\s*else/.test(word)) {
      top.skip = false;
      continue;
    } else if (/^#\s*endif/.test(word)) {
      stack.pop();
      if (top.drop) continue;
    }
    if (!stack.at(-1)?.skip && word) out.push(tighten(line));
  }
  if (stack.length) throw new Error("three-diet: #if ohne #endif");
  return out.join("\n");
}

/** Das Spiel nutzt nur die Farbkurve ACES, die anderen fünf fallen weg. */
export function onlyAces(glsl) {
  const cut = (from, to) => {
    const a = glsl.indexOf(from), b = glsl.indexOf(to, a);
    if (a < 0 || b < 0) throw new Error(`three-diet: Farbkurve ab „${from}“ nicht gefunden`);
    glsl = glsl.slice(0, a) + glsl.slice(b);
  };
  cut("vec3 LinearToneMapping(", "vec3 RRTAndODTFit(");
  cut("const mat3 LINEAR_REC2020_TO_LINEAR_SRGB", "vec3 CustomToneMapping(");
  return glsl;
}

/** Der Lader für 3D-Modelle ohne die Erweiterungen, die kein Modell im Spiel benutzt. */
export function slimLoader(code) {
  for (const name of LOADER_UNUSED) {
    const next = code.replace(new RegExp(`this\\.register\\( function \\( parser \\) \\{\\s*return new ${name}\\([^;]*\\);\\s*\\} \\);`, "g"), "");
    if (next === code) throw new Error(`three-diet: ${name} im Lader nicht gefunden`);
    code = next;
  }
  return code;
}

function glbExtensions(file) {
  const data = readFileSync(file);
  return JSON.parse(data.subarray(20, 20 + data.readUInt32LE(12)).toString()).extensionsUsed ?? [];
}

function files(dir, end) {
  return readdirSync(dir, { recursive: true }).map(String).filter((f) => end.test(f)).map((f) => join(dir, f));
}

export function slimThree(code) {
  const from = code.indexOf("class WebXRManager extends EventDispatcher {");
  const to = code.indexOf("\n}\n", from) + 3;
  if (from < 0 || to < 3) throw new Error("three-diet: WebXRManager nicht gefunden");
  const inUse = [...code.matchAll(/\bxr\.(\w+)/g)].map((m) => m[1]).filter((n) => !n.endsWith("EventListener") && !XR_STUB.includes(n));
  if (inUse.length) throw new Error(`three-diet: Three.js ruft Neues am VR-Teil auf: ${inUse.join(", ")}`);
  let out = code.slice(0, from) + XR_STUB + code.slice(to);
  for (const [name, stub] of Object.entries(STUBS)) {
    const a = out.indexOf(`\nfunction ${name}(`) + 1, b = out.indexOf("\n}\n", a) + 3;
    if (a < 1 || b < 3) throw new Error(`three-diet: ${name} nicht gefunden`);
    out = out.slice(0, a) + stub + out.slice(b);
  }
  const at = out.indexOf("const ShaderChunk = {");
  const list = out.slice(at, out.indexOf("};", at));
  for (const chunk of CHUNKS) {
    const name = new RegExp(`\\b${chunk}: ([\\w$]+)`).exec(list)?.[1];
    const text = name && new RegExp(`^(?:const|var) ${name.replaceAll("$", "\\$")} = "(?:[^"\\\\]|\\\\.)*";`, "m").exec(out);
    if (!text) throw new Error(`three-diet: Shader ${chunk} nicht gefunden`);
    out = out.slice(0, text.index) + `const ${name} = "";` + out.slice(text.index + text[0].length);
  }
  return out.replace(/^((?:const|var) [\w$]+ = )("(?:[^"\\]|\\.)*#(?:[^"\\]|\\.)*");$/gm, (all, head, text) => /\\n|#if/.test(text) ? `${head}${JSON.stringify(stripNever(head.includes(" tonemapping_pars_fragment ") ? onlyAces(JSON.parse(text)) : JSON.parse(text)))};` : all);
}

/** Speichern und Laden ganzer 3D-Szenen als Text (toJSON, fromJSON): Das Spiel baut seine Szenen im Code und lädt nur GLB-Modelle. */
export function slimCore(code) {
  let n = 0;
  const out = code.replace(/\n\t(?:static )?(?:toJSON|fromJSON)\([^\n]*\) \{\n[^]*?\n\t\}(?=\n)/g, () => (n++, ""));
  if (n < 50) throw new Error(`three-diet: nur ${n} Stellen von toJSON und fromJSON gefunden`);
  return out;
}

export function threeDietPlugin() {
  return {
    name: "kronmark-three-diet",
    enforce: "pre",
    buildStart() {
      const bad = [
        ...files("src", /\.tsx?$/).filter((f) => UNUSED.test(readFileSync(f, "utf8"))),
        ...files("public/game", /\.glb$/).filter((f) => glbExtensions(f).some((e) => !GLB_USED.includes(e))),
      ];
      if (bad.length) throw new Error(`three-diet: benutzt Gestrichenes, bitte in scripts/three-diet-plugin.mjs freigeben: ${bad.join(", ")}`);
    },
    transform(code, id) {
      if (/[\\/]loaders[\\/]GLTFLoader\.js$/.test(id.split("?")[0])) return { code: slimLoader(code), map: null };
      if (/[\\/]three[\\/]build[\\/]three\.core\.js$/.test(id.split("?")[0])) return { code: slimCore(code), map: null };
      return /[\\/]three[\\/]build[\\/]three\.module\.js$/.test(id.split("?")[0]) ? { code: slimThree(code), map: null } : null;
    },
  };
}
