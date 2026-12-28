import { useId } from "react";
import type { HeroLook } from "@/game/engine";

const DEFAULT: HeroLook = { armor: "#4b5563", cloak: "#7f1d1d", helm: "ohne" };

const FACTION_TINT: Record<string, string> = {
  crown: "#c9a24a",
  ash: "#b4533a",
  wild: "#4f8a5b",
  ironpact: "#5b7fb5",
};

function clamp(n: number) { return Math.max(0, Math.min(255, Math.round(n))); }
function rgb(hex: string): [number, number, number] {
  const h = /^#[0-9a-fA-F]{6}$/.test(hex) ? hex : "#4b5563";
  return [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
}
function mix(hex: string, other: string, t: number): string {
  const a = rgb(hex), b = rgb(other);
  return "#" + a.map((v, i) => clamp(v + (b[i] - v) * t).toString(16).padStart(2, "0")).join("");
}
const light = (hex: string, t: number) => mix(hex, "#fff1d6", t);
const dark = (hex: string, t: number) => mix(hex, "#04050a", t);

/** Gemaltes Heldenportraet (Bueste) im antiken Goldmedaillon; reagiert auf Ruestung, Umhang, Helm und Fraktion. */
export function HeroPortrait({ look, size = 52, faction, crest }: { look?: HeroLook; size?: number; faction?: string; crest?: string }) {
  const l = look ?? DEFAULT;
  const uid = useId().replace(/:/g, "");
  const id = (s: string) => uid + s;
  const u = (s: string) => "url(#" + id(s) + ")";
  const tint = FACTION_TINT[faction ?? "crown"] ?? FACTION_TINT.crown;
  const armor = l.armor, cloak = l.cloak, helm = l.helm;
  const beads = Array.from({ length: 28 }, (_, i) => {
    const a = (i / 28) * Math.PI * 2 + 0.11;
    return [100 + Math.cos(a) * 91, 100 + Math.sin(a) * 91, i % 2 === 0] as const;
  });

  return (
    <svg data-testid="hero-portrait" data-helm={helm} data-armor={armor} data-cloak={cloak} viewBox="0 0 200 200" width={size} height={size} className="shrink-0" aria-hidden="true" focusable="false">
      <defs>
        <clipPath id={id("c")}><circle cx="100" cy="100" r="84" /></clipPath>
        <radialGradient id={id("bg")} cx="0.38" cy="0.3" r="0.85">
          <stop offset="0" stopColor={mix(tint, "#2c2620", 0.62)} />
          <stop offset="0.5" stopColor="#14110e" />
          <stop offset="1" stopColor="#040405" />
        </radialGradient>
        <radialGradient id={id("gl")} cx="0.42" cy="0.36" r="0.55">
          <stop offset="0" stopColor={light(tint, 0.2)} stopOpacity="0.42" />
          <stop offset="1" stopColor={tint} stopOpacity="0" />
        </radialGradient>
        <radialGradient id={id("vg")} cx="0.46" cy="0.44" r="0.64">
          <stop offset="0.5" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.82" />
        </radialGradient>
        <linearGradient id={id("gd")} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f7e4a6" />
          <stop offset="0.25" stopColor="#a87c30" />
          <stop offset="0.48" stopColor="#efd184" />
          <stop offset="0.72" stopColor="#6e4c1a" />
          <stop offset="1" stopColor="#d4ac58" />
        </linearGradient>
        <linearGradient id={id("ck")} x1="0" y1="0" x2="1" y2="0.8">
          <stop offset="0" stopColor={light(cloak, 0.22)} />
          <stop offset="0.4" stopColor={cloak} />
          <stop offset="1" stopColor={dark(cloak, 0.7)} />
        </linearGradient>
        <linearGradient id={id("ar")} x1="0" y1="0" x2="1" y2="0.15">
          <stop offset="0" stopColor={light(armor, 0.5)} />
          <stop offset="0.3" stopColor={light(armor, 0.12)} />
          <stop offset="0.62" stopColor={dark(armor, 0.12)} />
          <stop offset="1" stopColor={dark(armor, 0.72)} />
        </linearGradient>
        <linearGradient id={id("pl")} x1="0.1" y1="0" x2="0.8" y2="1">
          <stop offset="0" stopColor={light(armor, 0.62)} />
          <stop offset="0.35" stopColor={light(armor, 0.08)} />
          <stop offset="0.75" stopColor={dark(armor, 0.45)} />
          <stop offset="1" stopColor={dark(armor, 0.82)} />
        </linearGradient>
        <linearGradient id={id("sk")} x1="0.15" y1="0" x2="0.95" y2="0.9">
          <stop offset="0" stopColor="#d9b08a" />
          <stop offset="0.45" stopColor="#b08462" />
          <stop offset="1" stopColor="#5e3d2c" />
        </linearGradient>
        <linearGradient id={id("hm")} x1="0" y1="0" x2="1" y2="0.5">
          <stop offset="0" stopColor={light(armor, 0.68)} />
          <stop offset="0.3" stopColor={light(armor, 0.2)} />
          <stop offset="0.65" stopColor={dark(armor, 0.3)} />
          <stop offset="1" stopColor={dark(armor, 0.85)} />
        </linearGradient>
        <linearGradient id={id("hd")} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={light(cloak, 0.16)} />
          <stop offset="0.45" stopColor={dark(cloak, 0.25)} />
          <stop offset="1" stopColor={dark(cloak, 0.78)} />
        </linearGradient>
        <filter id={id("sf")} x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="2.2" /></filter>
        <filter id={id("gr")} x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="7" result="n" />
          <feColorMatrix in="n" type="saturate" values="0" />
          <feComponentTransfer><feFuncA type="linear" slope="0.16" /></feComponentTransfer>
        </filter>
      </defs>

      <circle cx="100" cy="100" r="98.5" fill="#090705" />
      <circle cx="100" cy="100" r="97" fill="none" stroke="#3a2810" strokeWidth="2.5" />

      <g clipPath={u("c")}>
        <rect width="200" height="200" fill={u("bg")} />
        <ellipse cx="92" cy="78" rx="72" ry="64" fill={u("gl")} />
        {/* gemalte Wolkenschwaden */}
        <path d="M10,60,C40,30,70,52,100,28,C130,8,160,34,192,18" stroke={light(tint, 0.25)} strokeOpacity="0.16" strokeWidth="14" fill="none" filter={u("sf")} />
        <path d="M8,150,C40,128,76,150,104,132,C136,114,164,140,194,122" stroke="#000" strokeOpacity="0.35" strokeWidth="18" fill="none" filter={u("sf")} />

        {/* Umhang */}
        <path d="M22,200,C20,146,36,112,64,100,C80,94,120,94,136,100,C164,112,180,146,178,200,Z" fill={u("ck")} />
        <path d="M30,200,C30,156,40,126,60,110,C52,140,50,172,54,200,Z" fill={dark(cloak, 0.5)} opacity="0.8" />
        <path d="M170,200,C170,156,160,126,140,110,C148,140,150,172,146,200,Z" fill={dark(cloak, 0.62)} opacity="0.85" />
        <path d="M70,108,C62,136,64,170,62,200" stroke={light(cloak, 0.3)} strokeOpacity="0.28" strokeWidth="3" fill="none" filter={u("sf")} />
        <path d="M128,108,C136,138,134,170,136,200" stroke="#000" strokeOpacity="0.4" strokeWidth="5" fill="none" filter={u("sf")} />
        <path d="M112,112,C118,140,116,172,118,200" stroke={dark(cloak, 0.7)} strokeOpacity="0.55" strokeWidth="2" fill="none" />
        {/* hoher Kragen */}
        <path d="M66,118,C60,96,70,86,80,92,L84,112,Z" fill={dark(cloak, 0.2)} />
        <path d="M134,118,C140,96,130,86,120,92,L116,112,Z" fill={dark(cloak, 0.45)} />

        {/* Hals im Schatten */}
        <path d="M86,86,L86,116,C90,124,110,124,114,116,L114,86,Z" fill="#6b4a36" />
        <path d="M84,100,C90,112,110,112,116,100,L116,118,C108,126,92,126,84,118,Z" fill="#2a1a12" opacity="0.55" />

        {/* Brustharnisch, kantig */}
        <path d="M58,130,C66,114,80,108,100,110,C120,108,134,114,142,130,L150,200,L50,200,Z" fill={u("ar")} />
        <path d="M100,110,C120,108,134,114,142,130,L150,200,L100,200,Z" fill="#000" opacity="0.26" />
        <path d="M100,124,L100,200" stroke={dark(armor, 0.7)} strokeOpacity="0.7" strokeWidth="1.4" />
        <path d="M98.4,124,L98.4,200" stroke={light(armor, 0.55)} strokeOpacity="0.4" strokeWidth="1" />
        {/* Licht auf linker Brust */}
        <path d="M64,128,C74,116,86,112,96,112,C84,122,74,136,68,158,C64,150,62,138,64,128,Z" fill="#fff4dc" opacity="0.2" filter={u("sf")} />
        <path d="M62,130,C72,116,86,110,98,111" stroke="#fff8e8" strokeOpacity="0.55" strokeWidth="1.3" fill="none" />
        {/* Gorget */}
        <path d="M78,112,C86,106,114,106,122,112,L126,124,C114,118,86,118,74,124,Z" fill={u("hm")} />
        <path d="M76,122,C88,116,112,116,124,122" stroke={u("gd")} strokeWidth="2" fill="none" />
        {/* Plattenfugen */}
        <path d="M58,146,C76,136,124,136,142,146" stroke={dark(armor, 0.75)} strokeOpacity="0.75" strokeWidth="1.6" fill="none" />
        <path d="M56,160,C76,150,124,150,144,160" stroke={light(armor, 0.35)} strokeOpacity="0.28" strokeWidth="1.2" fill="none" />
        <path d="M54,176,C76,166,124,166,146,176" stroke={dark(armor, 0.75)} strokeOpacity="0.6" strokeWidth="1.4" fill="none" />
        {[142, 156, 172, 188].map((y) => <circle key={"a" + y} cx={64 + (y - 142) * 0.05} cy={y} r="1.3" fill={u("gd")} />)}
        {[142, 156, 172, 188].map((y) => <circle key={"b" + y} cx={136 - (y - 142) * 0.05} cy={y} r="1.3" fill={u("gd")} />)}

        {/* Schulterplatten, geschichtet und kantig */}
        <path d="M26,164,L28,136,L38,118,L56,110,L74,111,L68,128,L63,150,L61,168,C48,170,34,168,26,164,Z" fill={u("pl")} />
        <path d="M31,140,L40,123,L56,115,L68,115,L64,126,L60,140,Z" fill={light(armor, 0.22)} opacity="0.5" />
        <path d="M30,141,L60,141" stroke={dark(armor, 0.8)} strokeOpacity="0.7" strokeWidth="1.2" />
        <path d="M28,153,L62,151" stroke={dark(armor, 0.8)} strokeOpacity="0.7" strokeWidth="1.2" />
        <path d="M27,162,C40,167,54,167,62,164" stroke={u("gd")} strokeWidth="2" fill="none" />
        <path d="M31,134,L40,121,L54,114" stroke="#fff6e2" strokeOpacity="0.6" strokeWidth="1.5" fill="none" />
        <path d="M174,164,L172,136,L162,118,L144,110,L126,111,L132,128,L137,150,L139,168,C152,170,166,168,174,164,Z" fill={u("pl")} />
        <path d="M174,164,L172,136,L162,118,L144,110,L126,111,L132,128,L137,150,L139,168,C152,170,166,168,174,164,Z" fill="#000" opacity="0.34" />
        <path d="M170,141,L140,141" stroke="#000" strokeOpacity="0.55" strokeWidth="1.2" />
        <path d="M173,162,C160,167,146,167,138,164" stroke={u("gd")} strokeWidth="2" fill="none" />
        {/* Schulterdornen */}
        <path d="M40,116,L45,96,L51,114,Z" fill={u("hm")} stroke={dark(armor, 0.85)} strokeWidth="0.7" />
        <path d="M160,116,L155,96,L149,114,Z" fill={u("hm")} stroke={dark(armor, 0.85)} strokeWidth="0.7" />
        <path d="M44,100,L45,112" stroke="#fff6e2" strokeOpacity="0.45" strokeWidth="0.8" />

        {/* Kopf */}
        {helm === "kapuze" ? (
          <g>
            {/* Kapuze, tief und schwer */}
            <path d="M56,116,C48,64,70,26,100,24,C130,26,152,64,144,116,C136,104,132,92,128,80,C124,104,76,104,72,80,C68,92,64,104,56,116,Z" fill={u("hd")} />
            <path d="M72,66,C74,50,126,50,128,66,C130,98,118,112,100,114,C82,112,70,98,72,66,Z" fill="#070605" />
            <path d="M80,74,C81,64,119,64,120,74,C120,96,112,107,100,109,C88,107,80,96,80,74,Z" fill={u("sk")} />
            <path d="M78,66,C90,60,112,60,122,66,L121,82,C112,76,88,76,79,82,Z" fill="#000" opacity="0.62" />
            <path d="M100,64,C113,64,120,68,120,76,C120,96,112,107,100,109,Z" fill="#1c110c" opacity="0.42" />
            <path d="M56,116,C48,64,70,26,100,24,C84,38,70,60,68,86,C64,98,60,108,56,116,Z" fill={light(cloak, 0.2)} opacity="0.28" />
            <path d="M144,116,C152,64,130,26,100,24,C118,40,132,62,132,88,C136,100,140,108,144,116,Z" fill="#000" opacity="0.38" />
            <path d="M84,82,L95,84" stroke="#120b08" strokeWidth="2.4" />
            <path d="M105,84,L116,82" stroke="#120b08" strokeWidth="2.4" />
            <path d="M86.5,86,L92.5,86" stroke="#e2d3b4" strokeWidth="1.5" />
            <path d="M107.5,86,L113.5,86" stroke="#cdbf9f" strokeWidth="1.5" />
            <path d="M100,86,L97,96,L102.5,96" stroke="#5a3a28" strokeWidth="1.3" fill="none" />
            <path d="M93,101,L107,100.5" stroke="#3e221e" strokeWidth="1.5" />
            <path d="M82,88,C84,100,90,108,100,110,C110,108,116,100,118,88,C112,98,106,100,100,100,C94,100,88,98,82,88,Z" fill="#1a120d" opacity="0.7" />
            <path d="M66,58,C76,40,88,32,100,31" stroke={light(cloak, 0.4)} strokeOpacity="0.32" strokeWidth="2.4" fill="none" filter={u("sf")} />
            <path d="M74,112,C84,104,116,104,126,112,C118,120,82,120,74,112,Z" fill={dark(cloak, 0.35)} />
          </g>
        ) : helm === "vollhelm" ? (
          <g>
            {/* Topfhelm mit flachem Scheitel und Kreuzschlitz */}
            <path d="M68,70,C68,46,80,32,100,31,C120,32,132,46,132,70,L133,104,C133,116,120,123,100,123,C80,123,67,116,67,104,Z" fill={u("hm")} />
            <path d="M100,31,C120,32,132,46,132,70,L133,104,C133,116,120,123,100,123,Z" fill="#000" opacity="0.3" />
            <path d="M70,52,C76,40,86,34,96,33" stroke="#fff8e6" strokeOpacity="0.5" strokeWidth="2.4" fill="none" filter={u("sf")} />
            {/* Scheitelband */}
            <path d="M68,62,C80,56,120,56,132,62" stroke={dark(armor, 0.7)} strokeOpacity="0.6" strokeWidth="1.4" fill="none" />
            <path d="M68,60,C80,54,120,54,132,60" stroke={light(armor, 0.45)} strokeOpacity="0.35" strokeWidth="1" fill="none" />
            {/* Kreuz: Sehschlitz + Nasenschiene */}
            <path d="M69,76,L131,76,L131,84,L69,84,Z" fill="#020203" />
            <path d="M69,75,L131,75" stroke={light(armor, 0.6)} strokeOpacity="0.65" strokeWidth="1.1" />
            <path d="M96,58,L104,58,L104.5,118,L95.5,118,Z" fill={light(armor, 0.12)} stroke={dark(armor, 0.85)} strokeWidth="0.7" />
            <path d="M97.5,60,L98.5,116" stroke="#fff6e0" strokeOpacity="0.35" strokeWidth="0.8" />
            {[0, 1, 2, 3].map((i) => <g key={i}><circle cx={76 + (i % 2) * 7} cy={94 + Math.floor(i / 2) * 8} r="1.5" fill="#030305" /><circle cx={124 - (i % 2) * 7} cy={94 + Math.floor(i / 2) * 8} r="1.5" fill="#030305" /></g>)}
            <circle cx="73" cy="68" r="1.6" fill={u("gd")} />
            <circle cx="127" cy="68" r="1.6" fill={u("gd")} />
            <circle cx="73" cy="110" r="1.6" fill={u("gd")} />
            <circle cx="127" cy="110" r="1.6" fill={u("gd")} />
            <path d="M68,116,C82,124,118,124,132,116" stroke={u("gd")} strokeWidth="1.8" fill="none" />
          </g>
        ) : (
          <g>
            {/* Haar, zurueckgebunden, dunkel */}
            <path d="M73,86,C68,50,82,32,100,32,C118,32,132,50,127,86,C130,98,126,106,122,110,L78,110,C74,106,70,98,73,86,Z" fill="#17100c" />
            <path d="M124,70,C134,78,132,98,126,112,L118,108,C124,96,124,82,120,72,Z" fill="#17100c" />
            {/* Gesicht, kantig, hager */}
            <path d="M79,62,C79,49,88,43,100,43,C112,43,121,49,121,62,L120,78,C118,92,110,105,100,107,C90,105,82,92,80,78,Z" fill={u("sk")} />
            <path d="M100,43,C112,43,121,49,121,62,L120,78,C118,92,110,105,100,107,Z" fill="#241610" opacity="0.38" />
            {/* Wangenknochen-Schatten */}
            <path d="M81,80,C84,86,86,92,90,96,C85,94,81,88,81,80,Z" fill="#4a2e20" opacity="0.45" />
            <path d="M119,80,C116,86,114,92,110,96,C115,94,119,88,119,80,Z" fill="#2a1a12" opacity="0.55" />
            {/* Haaransatz */}
            <path d="M77,64,C75,47,86,37,100,37,C114,37,125,47,123,64,C119,52,112,49,105,52,C101,48,95,48,90,53,C84,51,80,55,77,64,Z" fill="#221812" />
            <path d="M83,45,C90,40,100,39,108,41" stroke="#5c4332" strokeOpacity="0.5" strokeWidth="1.3" fill="none" />
            {/* Stirnfalte */}
            <path d="M92,58,L108,58" stroke="#6a4632" strokeOpacity="0.45" strokeWidth="0.9" />
            {/* schwere Brauen */}
            <path d="M82,68,L96,71,L96,73,L82,70.5,Z" fill="#160e0a" />
            <path d="M104,71,L118,68,L118,70.5,L104,73,Z" fill="#160e0a" />
            {/* Augen, schmal */}
            <path d="M85,75.2,L94,75.6" stroke="#8d8474" strokeWidth="1.2" />
            <path d="M106,75.6,L115,75.2" stroke="#7d7568" strokeWidth="1.2" />
            <circle cx="90" cy="75.4" r="1.1" fill="#16202c" />
            <circle cx="110" cy="75.4" r="1.1" fill="#16202c" />
            {/* Nase mit Schatten */}
            <path d="M99.5,74,L96.5,87,L100,89,L103.5,87" stroke="#6e4a34" strokeWidth="1.2" fill="none" />
            <path d="M101.5,76,L104,86,L101,88" fill="#3a2418" opacity="0.5" />
            {/* Bart, kurz und dunkel */}
            <path d="M80,83,C81,98,89,108,100,109,C111,108,119,98,120,83,C116,91,111,94,107,93,C104,95,96,95,93,93,C89,94,84,91,80,83,Z" fill="#1f1610" />
            <path d="M89,91.5,C94,89.5,106,89.5,111,91.5,C106,93.5,94,93.5,89,91.5,Z" fill="#140d0a" />
            <path d="M94,100.5,L106,100.5" stroke="#0c0806" strokeWidth="1.4" />
            <path d="M84,88,C86,98,91,105,97,107" stroke="#4a3628" strokeOpacity="0.45" strokeWidth="1" fill="none" />
            {/* Lichtkante links */}
            <path d="M81,70,C80,78,81,84,83,88" stroke="#ecc9a4" strokeOpacity="0.4" strokeWidth="1.5" fill="none" filter={u("sf")} />
            {/* Narbe */}
            <path d="M112,64,L116,80" stroke="#d9a58c" strokeOpacity="0.55" strokeWidth="1" />
            {helm === "krone" && (
              <g>
                {/* eiserne Zackenkrone */}
                <path d="M72,60,L70,38,L80,49,L85,32,L92,47,L100,28,L108,47,L115,32,L120,49,L130,38,L128,60,C116,54,84,54,72,60,Z" fill={u("gd")} stroke="#3e2a0c" strokeWidth="0.9" strokeLinejoin="round" />
                <path d="M100,28,L108,47,L104,50,L100,40,Z" fill="#fff2c4" opacity="0.35" />
                <path d="M72,59,C84,53,116,53,128,59,L128,65,C116,59,84,59,72,65,Z" fill="#6e4c18" />
                <path d="M73,60,C86,55,114,55,127,60" stroke="#fff0c0" strokeOpacity="0.6" strokeWidth="0.9" fill="none" />
                <path d="M100,55.5,L103,59,L100,62.5,L97,59,Z" fill="#8e1e2c" stroke="#f0d68a" strokeWidth="0.5" />
                <circle cx="84" cy="59" r="1.5" fill="#1d3c74" />
                <circle cx="116" cy="59" r="1.5" fill="#1d3c74" />
              </g>
            )}
          </g>
        )}

        {/* Pinselstriche */}
        <g opacity="0.16" filter={u("sf")}>
          <path d="M40,150,C60,140,80,146,96,138" stroke="#fff1d6" strokeWidth="3" fill="none" />
          <path d="M110,160,C130,150,150,158,166,146" stroke="#000" strokeWidth="4" fill="none" />
          <path d="M36,186,C70,176,130,180,164,172" stroke="#000" strokeWidth="5" fill="none" />
          <path d="M30,120,C40,90,60,60,90,44" stroke={light(tint, 0.4)} strokeWidth="6" fill="none" />
          <path d="M120,40,C140,50,160,80,170,110" stroke="#000" strokeWidth="7" fill="none" />
        </g>
        {/* Leinwand-Koernung */}
        <rect width="200" height="200" filter={u("gr")} opacity="0.7" style={{ mixBlendMode: "overlay" }} />
        <rect width="200" height="200" fill={u("vg")} />
      </g>

      {/* Rahmen */}
      <circle cx="100" cy="100" r="87" fill="none" stroke="#241806" strokeWidth="2" />
      <circle cx="100" cy="100" r="91" fill="none" stroke={u("gd")} strokeWidth="7.5" />
      <circle cx="100" cy="100" r="85.4" fill="none" stroke="#f6e2a0" strokeOpacity="0.6" strokeWidth="1" />
      <circle cx="100" cy="100" r="95.2" fill="none" stroke="#4a3210" strokeWidth="1.2" />
      {beads.map(([x, y, big], i) => (
        <circle key={i} cx={x.toFixed(2)} cy={y.toFixed(2)} r={big ? 1.7 : 1} fill={big ? "#f4e0a0" : "#5e4216"} opacity="0.95" />
      ))}
      {[0, 90, 180, 270].map((deg) => (
        <g key={deg} transform={"rotate(" + deg + ",100,100)"}>
          <path d="M100,1.5,L106.5,9,L100,16.5,L93.5,9,Z" fill={u("gd")} stroke="#3e2a0e" strokeWidth="0.8" />
          <path d="M100,5,L103.2,9,L100,13,L96.8,9,Z" fill={deg === 180 ? tint : "#2e200c"} />
        </g>
      ))}
      <g transform="translate(100,186)">
        <circle r="9.5" fill="#100c08" stroke={u("gd")} strokeWidth="2" />
        {crest === "rabe" ? (
          <path d="M-5.5,2,C-3.5-4.5,3-5.5,6.5-2,L3-1,L5.5,1.2,L1,1.2,C-0.5,4.5-3.5,4.5-5.5,2,Z" fill={light(tint, 0.25)} />
        ) : crest === "flamme" ? (
          <path d="M0-6.5,C3.2-2,5.2,0,3.2,4,C2,6.2-2,6.2-3.2,4,C-5.2,0-2-2.5,0-6.5,Z,M0-1,C1.2,0.5,1.4,2.5,0,3.6,C-1.4,2.5-1.2,0.5,0-1,Z" fill={light(tint, 0.25)} />
        ) : crest === "asche" ? (
          <path d="M-5.5,3.5,L0-5.5,L5.5,3.5,L2.5,3.5,L0-0.5,L-2.5,3.5,Z" fill={light(tint, 0.25)} />
        ) : (
          <path d="M-5.5,3.5,L-5.5-2.5,L-2.8,0,L0-4.5,L2.8,0,L5.5-2.5,L5.5,3.5,Z" fill={light(tint, 0.25)} />
        )}
      </g>
    </svg>
  );
}
