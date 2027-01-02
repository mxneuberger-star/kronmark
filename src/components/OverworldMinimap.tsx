import { memo, useEffect, useRef, type MouseEvent } from "react";
import type { Game, MapBiome } from "@/game/engine";
import { SIDE_COLORS, sideOf } from "@/game/draw";
import { isWorld, landMap } from "@/game/worldMap";

export interface OverworldMinimapProps {
  state: Game;
  onSelectTile: (gx: number, gy: number) => void;
}

const SIZE = 118;
/** Grundton der Landschaften auf der Weltkarte, zur Hälfte beigemischt. */
const LAND_RGB: Partial<Record<MapBiome, readonly number[]>> = { frostmark: [206, 220, 236], aschewueste: [176, 112, 56], blutmoor: [122, 34, 38] };

export const OverworldMinimap = memo(function OverworldMinimap({
  state,
  onSelectTile,
}: OverworldMinimapProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const img = ctx.createImageData(SIZE, SIZE);
    const data = img.data;
    const seen = state.seen[state.turn];
    const w = state.w;
    const h = state.h;
    const lands = isWorld(state) ? landMap(state) : null;

    for (let py = 0; py < SIZE; py++) {
      const gy = Math.min(h - 1, Math.floor((py / SIZE) * h));
      for (let px = 0; px < SIZE; px++) {
        const gx = Math.min(w - 1, Math.floor((px / SIZE) * w));
        const idx = gy * w + gx;
        const off = (py * SIZE + px) * 4;
        const isSeen = seen && seen[idx];
        const t = state.terrain[idx];
        let r = 36;
        let g = 42;
        let b = 38;
        if (t === "water") {
          r = 48; g = 104; b = 150;
        } else if (t === "forest") {
          r = 52; g = 96; b = 58;
        } else if (t === "mountain") {
          r = 150; g = 146; b = 132;
        } else if (t === "road") {
          r = 214; g = 184; b = 124;
        } else if (t === "sand") {
          r = 188; g = 162; b = 112;
        } else {
          r = 96; g = 138; b = 78;
        }
        const tint = lands && LAND_RGB[lands[idx]];
        if (tint) {
          r = (r + tint[0]) / 2; g = (g + tint[1]) / 2; b = (b + tint[2]) / 2;
        }
        // M5: unerkundetes Terrain bleibt gedämpft, aber lesbar (vorher 0.28 = fast schwarz).
        const mul = isSeen ? 1.0 : 0.62;
        data[off] = Math.round(r * mul);
        data[off + 1] = Math.round(g * mul);
        data[off + 2] = Math.round(b * mul);
        data[off + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);

    // Towns
    for (const town of state.towns) {
      const x = (town.x / w) * SIZE;
      const y = (town.y / h) * SIZE;
      ctx.fillStyle = SIDE_COLORS[sideOf(town)] ?? "#cbb98c";
      ctx.fillRect(x - 3.5, y - 3.5, 7, 7);
      ctx.strokeStyle = "#f8efd2";
      ctx.lineWidth = 1.2;
      ctx.strokeRect(x - 3.5, y - 3.5, 7, 7);
    }

    // Active Hero
    const hero = state.players[state.turn].hero;
    const hx = (hero.x / w) * SIZE;
    const hy = (hero.y / h) * SIZE;
    ctx.beginPath();
    ctx.arc(hx, hy, 4.2, 0, Math.PI * 2);
    ctx.fillStyle = "#fff3b0";
    ctx.fill();
    ctx.strokeStyle = "#1a1208";
    ctx.lineWidth = 1.6;
    ctx.stroke();
  }, [state]);

  const handleClick = (e: MouseEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const gx = Math.max(0, Math.min(state.w - 1, Math.floor(((e.clientX - rect.left) / rect.width) * state.w)));
    const gy = Math.max(0, Math.min(state.h - 1, Math.floor(((e.clientY - rect.top) / rect.height) * state.h)));
    onSelectTile(gx, gy);
  };

  return (
    <div className="km-medieval-panel relative overflow-hidden rounded-md p-1.5">
      <canvas
        ref={canvasRef}
        width={SIZE}
        height={SIZE}
        onClick={handleClick}
        title="Weltkarte — klicken zum Schwenken"
        className="block h-[112px] w-[112px] cursor-pointer rounded-sm"
      />
    </div>
  );
});
