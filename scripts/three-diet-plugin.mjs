// Lässt aus Three.js weg, was Kronmark nie benutzt: VR-Brillen und die Shader von Materialien, die im Spiel nicht vorkommen.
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
/** Shader-Bausteine nur für die Materialien und Funktionen in UNUSED. */
const CHUNKS = [
  "meshphong_vert", "meshphong_frag", "lights_phong_fragment", "lights_phong_pars_fragment",
  "meshtoon_vert", "meshtoon_frag", "lights_toon_fragment", "lights_toon_pars_fragment", "gradientmap_pars_fragment",
  "meshmatcap_vert", "meshmatcap_frag", "meshnormal_vert", "meshnormal_frag", "linedashed_vert", "linedashed_frag",
  "iridescence_fragment", "iridescence_pars_fragment", "lightprobes_pars_fragment",
];
const UNUSED = /\b(MeshPhongMaterial|MeshToonMaterial|MeshMatcapMaterial|MeshNormalMaterial|LineDashedMaterial|LightProbe\w*|iridescence\w*)\b|\.xr\b/;
const GLB_UNUSED = /KHR_materials_iridescence/;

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
  const at = out.indexOf("const ShaderChunk = {");
  const list = out.slice(at, out.indexOf("};", at));
  for (const chunk of CHUNKS) {
    const name = new RegExp(`\\b${chunk}: ([\\w$]+)`).exec(list)?.[1];
    const text = name && new RegExp(`^(?:const|var) ${name.replaceAll("$", "\\$")} = "(?:[^"\\\\]|\\\\.)*";`, "m").exec(out);
    if (!text) throw new Error(`three-diet: Shader ${chunk} nicht gefunden`);
    out = out.slice(0, text.index) + `const ${name} = "";` + out.slice(text.index + text[0].length);
  }
  return out;
}

export function threeDietPlugin() {
  return {
    name: "kronmark-three-diet",
    enforce: "pre",
    buildStart() {
      const bad = [
        ...files("src", /\.tsx?$/).filter((f) => UNUSED.test(readFileSync(f, "utf8"))),
        ...files("public/game", /\.glb$/).filter((f) => GLB_UNUSED.test(readFileSync(f, "latin1"))),
      ];
      if (bad.length) throw new Error(`three-diet: benutzt Gestrichenes, bitte in scripts/three-diet-plugin.mjs freigeben: ${bad.join(", ")}`);
    },
    transform(code, id) {
      return /[\\/]three[\\/]build[\\/]three\.module\.js$/.test(id.split("?")[0]) ? { code: slimThree(code), map: null } : null;
    },
  };
}
