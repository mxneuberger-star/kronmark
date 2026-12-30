import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { BUILDINGS, type BuildingId } from "@/game/content";
import type { Town } from "@/game/engine";
import "./town-scene.css";

// Gemalte Stadtansicht: ein gemeinsames Gelände (town-scene.webp), darauf freigestellte Gebäude von hinten nach vorn.
// Maße und Klickumrisse stammen aus scripts/build-town-scene.py. Einheit ist das 2280x1080-Bild, 1em = 10 Bildpunkte.
interface Plot {
  id: BuildingId;
  /** Fußpunkt des Gebäudes im Bild. */
  x: number;
  y: number;
  /** Maßstab des 640x432-Gebäudebilds. */
  f: number;
  smoke?: ReadonlyArray<readonly [number, number]>;
  flags?: ReadonlyArray<readonly [number, number]>;
  hull: string;
}

const PLOTS: readonly Plot[] = [
  { id: "citadel", x: 560, y: 432, f: 0.913, flags: [[29.2, 33.6], [68.8, 33.6]],
    hull: "45% 11%,42% 21%,38% 31%,28% 41%,12% 51%,11% 61%,9% 71%,15% 80%,22% 90%,65% 90%,74% 80%,81% 71%,79% 61%,78% 51%,70% 41%,58% 31%,53% 21%,50% 11%" },
  { id: "spire", x: 912, y: 452, f: 0.788,
    hull: "40% 10%,34% 20%,33% 30%,38% 40%,37% 50%,33% 60%,30% 70%,30% 80%,36% 90%,52% 90%,60% 80%,58% 70%,55% 60%,52% 50%,51% 40%,55% 30%,52% 20%,48% 10%" },
  { id: "watch", x: 196, y: 470, f: 0.718, smoke: [[56.7, 14.8]], flags: [[24.2, 36.8]],
    hull: "39% 10%,35% 20%,34% 30%,25% 40%,24% 50%,26% 60%,24% 70%,24% 80%,38% 91%,50% 91%,66% 80%,65% 70%,64% 60%,62% 50%,62% 40%,60% 30%,58% 20%,52% 10%" },
  { id: "foundry", x: 1212, y: 486, f: 0.745, smoke: [[46.7, 8.8], [51.9, 8.8]],
    hull: "45% 9%,44% 19%,37% 29%,19% 40%,20% 50%,17% 60%,17% 70%,19% 80%,40% 91%,61% 91%,72% 80%,72% 70%,70% 60%,68% 50%,67% 40%,65% 29%,58% 19%,53% 9%" },
  { id: "stable", x: 1000, y: 668, f: 0.759, smoke: [[40.2, 19.0]],
    hull: "60% 10%,39% 20%,28% 30%,21% 40%,19% 50%,19% 60%,18% 70%,27% 80%,40% 91%,50% 91%,70% 80%,72% 70%,70% 60%,70% 50%,69% 40%,68% 30%,64% 20%,63% 10%" },
  { id: "barracks", x: 226, y: 700, f: 0.785, smoke: [[31.4, 14.4], [35.8, 12.0], [53.4, 23.1]], flags: [[44.8, 16.2]],
    hull: "30% 12%,30% 22%,25% 32%,13% 42%,12% 52%,11% 61%,14% 71%,27% 81%,36% 91%,51% 91%,65% 81%,75% 71%,78% 61%,78% 52%,78% 42%,70% 32%,54% 22%,37% 12%" },
  { id: "hall", x: 640, y: 704, f: 0.897, smoke: [[60.5, 25.5]], flags: [[28.1, 10.0]],
    hull: "28% 11%,26% 21%,23% 31%,16% 41%,14% 51%,15% 61%,12% 71%,13% 81%,32% 91%,63% 91%,77% 81%,77% 71%,76% 61%,75% 51%,69% 41%,67% 31%,47% 21%,29% 11%" },
  { id: "sawmill", x: 1292, y: 744, f: 0.825, smoke: [[55.5, 15.3]],
    hull: "54% 15%,37% 24%,31% 34%,26% 43%,22% 53%,18% 62%,16% 72%,20% 81%,32% 91%,52% 91%,65% 81%,74% 72%,71% 62%,69% 53%,66% 43%,62% 34%,57% 24%,57% 15%" },
  { id: "range", x: 330, y: 884, f: 0.811,
    hull: "34% 10%,32% 20%,27% 30%,23% 40%,18% 50%,19% 60%,17% 70%,19% 80%,34% 91%,43% 91%,70% 80%,73% 70%,72% 60%,70% 50%,68% 40%,65% 30%,60% 20%,54% 10%" },
  { id: "market", x: 752, y: 1000, f: 0.910, smoke: [[57.8, 11.1]], flags: [[34.1, 9.3]],
    hull: "43% 9%,33% 19%,31% 30%,24% 40%,22% 50%,18% 60%,13% 70%,17% 80%,37% 91%,61% 91%,73% 80%,77% 70%,72% 60%,73% 50%,69% 40%,68% 30%,61% 19%,58% 9%" },
  { id: "silo", x: 1150, y: 1010, f: 0.798,
    hull: "32% 9%,22% 19%,20% 29%,20% 40%,19% 50%,16% 60%,16% 70%,19% 80%,37% 91%,59% 91%,66% 80%,74% 70%,72% 60%,69% 50%,69% 40%,68% 29%,65% 19%,57% 9%" },
];

/** Fackeln an den Wegen: Fußpunkt und Maßstab. */
const TORCHES: ReadonlyArray<readonly [number, number, number]> = [
  [770, 512, 0.6], [868, 506, 0.6], [404, 505, 0.6], [826, 680, 0.75], [925, 690, 0.75],
  [590, 842, 0.88], [1210, 812, 0.88], [862, 1062, 1.1], [1052, 1062, 1.1],
];
const DUST = [-46, -24, 0, 22, 44];
const em = (px: number) => `${(px / 10).toFixed(2)}em`;
const ASSET_BASE = ((import.meta as { env?: { BASE_URL?: string } }).env?.BASE_URL ?? "/").replace(/\/?$/, "/");
const sprite = (file: string) => `${ASSET_BASE}game/buildings/${file}.webp`;
const nameOf = (id: BuildingId) => BUILDINGS.find((b) => b.id === id)?.name ?? id;

interface TownSceneProps {
  town: Town;
  selectedId: BuildingId;
  hoveredId: BuildingId | null;
  /** Heute baubar: Voraussetzungen, Kosten und Bauplatz sind da. */
  buildable: (id: BuildingId) => boolean;
  /** Grafikstufe "Leicht": nur Fensterlicht und Wimpel, in groben Schritten. */
  lite: boolean;
  still: boolean;
  onHover: (id: BuildingId | null) => void;
  onSelect: (id: BuildingId) => void;
}

function Torch({ x, y, s, marker }: { x: number; y: number; s: number; marker?: boolean }) {
  return (
    <span className={marker ? "kmt-torch kmt-marker" : "kmt-torch"} style={marker ? undefined : { left: em(x), top: em(y), transform: `scale(${s})` }}>
      <i className="kmt-halo" />
      <i className="kmt-post" />
      <i className="kmt-flame" style={{ animationDelay: `${-((x * 7) % 13) / 10}s` }} />
    </span>
  );
}

export function TownScene({ town, selectedId, hoveredId, buildable, lite, still, onHover, onSelect }: TownSceneProps) {
  const [fresh, setFresh] = useState<BuildingId | null>(null);
  const [hidden, setHidden] = useState(false);
  const known = useRef({ town: town.id, list: town.buildings });

  // Neu errichtetes Gebäude: einmal aus dem Staub wachsen lassen.
  useLayoutEffect(() => {
    const prev = known.current;
    known.current = { town: town.id, list: town.buildings };
    const added = prev.town === town.id ? town.buildings.find((id) => !prev.list.includes(id)) : undefined;
    if (added) setFresh(added);
  }, [town.id, town.buildings]);
  useEffect(() => {
    if (!fresh) return;
    const t = setTimeout(() => setFresh(null), 2600);
    return () => clearTimeout(t);
  }, [fresh]);

  useEffect(() => {
    const sync = () => setHidden(document.hidden);
    sync();
    document.addEventListener("visibilitychange", sync);
    return () => document.removeEventListener("visibilitychange", sync);
  }, []);

  // Bilder der heute baubaren Gebäude vorladen, damit sie beim Bau sofort da sind.
  useEffect(() => {
    for (const p of PLOTS) {
      if (!buildable(p.id)) continue;
      new Image().src = sprite(p.id);
      new Image().src = sprite(p.id + "-licht");
    }
  }, [buildable]);

  const full = !lite && !still;
  return (
    <div
      className={"kmt-stage" + (still ? " kmt-still" : "") + (lite ? " kmt-lite" : "") + (hidden ? " kmt-paused" : "")}
      data-testid="town-scene"
    >
      <img className="kmt-land" src={`${ASSET_BASE}game/town-scene.webp`} alt="" draggable={false} />
      {TORCHES.map(([x, y, s]) => (
        <Torch key={x} x={x} y={y} s={s} />
      ))}
      {PLOTS.map((p, i) => {
        const owned = town.buildings.includes(p.id);
        const hov = p.id === hoveredId;
        const delay = `${-(i * 0.7).toFixed(1)}s`;
        return (
          <div
            key={p.id}
            className={"kmt-plot" + (hov || p.id === selectedId ? " kmt-on" : "") + (hov ? " kmt-hov" : "") + (fresh === p.id ? " kmt-fresh" : "")}
            style={{ left: em(p.x - 288 * p.f), top: em(p.y - 392 * p.f), width: em(640 * p.f), height: em(432 * p.f), zIndex: Math.round(p.y) }}
            data-building={p.id}
            data-built={owned ? "1" : "0"}
          >
            <span className="kmt-ring" />
            <button
              type="button"
              className="kmt-hit"
              aria-label={nameOf(p.id)}
              style={owned ? { clipPath: `polygon(${p.hull})` } : undefined}
              onMouseEnter={() => onHover(p.id)}
              onMouseLeave={() => onHover(null)}
              onFocus={(e) => e.currentTarget.matches(":focus-visible") && onHover(p.id)}
              onBlur={() => onHover(null)}
              onClick={() => onSelect(p.id)}
            />
            {owned ? (
              <>
                <img className="kmt-house" src={sprite(p.id)} alt="" draggable={false} />
                <img className="kmt-light" src={sprite(p.id + "-licht")} alt="" draggable={false} style={{ animationDelay: delay }} />
                {p.flags?.map(([x, y]) => (
                  <i key={x} className={"kmt-flag" + (town.owner === 1 ? " kmt-blue" : "")} style={{ left: `${x}%`, top: `${y}%`, fontSize: `${p.f}em`, animationDelay: delay }} />
                ))}
                {full && p.smoke?.map(([x, y], n) => [0, 1, 2].map((k) => (
                  <i key={`${n}${k}`} className="kmt-smoke" style={{ left: `${x}%`, top: `${y}%`, fontSize: `${p.f}em`, animationDelay: `${-(k * 2.1 + n * 0.9 + i * 0.4).toFixed(1)}s` }} />
                )))}
                {fresh === p.id && !still && DUST.map((d, k) => (
                  <i key={d} className="kmt-dust" style={{ left: `${45 + d * 0.62}%`, animationDelay: `${(k % 3) * 0.14}s` }} />
                ))}
              </>
            ) : (
              buildable(p.id) && <Torch marker x={i} y={0} s={1} />
            )}
          </div>
        );
      })}
      {full && (
        <>
          <span className="kmt-mist" style={{ top: "33em", zIndex: 500 }} />
          <span className="kmt-mist kmt-mist-b" style={{ top: "62em", zIndex: 760 }} />
        </>
      )}
      {PLOTS.filter((p) => p.id === selectedId || p.id === hoveredId).map((p) => (
        <span key={p.id} className="kmt-name" data-sel={p.id === selectedId ? "1" : "0"} style={{ left: em(p.x), top: em(p.y - 6) }}>
          {buildable(p.id) && <i />}
          {nameOf(p.id)}
        </span>
      ))}
    </div>
  );
}
