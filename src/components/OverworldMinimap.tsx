import { memo, useEffect, useRef, type MouseEvent } from "react";
import type { Game } from "@/game/engine";

export interface OverworldMinimapProps {
  state: Game;
  onSelectTile: (gx: number, gy: number) => void;
}

const SIZE = 118;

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

    for (let py = 0; py < SIZE; py++) {
      const gy = Math.min(h - 1, Math.floor((py / SIZE) * h));
      for (let px = 0; px < SIZE; px++) {
        const gx = Math.min(w - 1, Math.floor((px / SIZE) * w));
        const idx = gy * w + gx;
        const off = (py * SIZE + px) * 4;
        const isSeen = seen && seen[idx];
        const t = state.terrain[idx];
        let r = 14;
        let g = 18;
        let b = 26;
        if (t === "water") {
          r = 22; g = 52; b = 78;
        } else if (t === "forest") {
          r = 28; g = 54; b = 36;
        } else if (t === "mountain") {
          r = 82; g = 88; b = 98;
        } else if (t === "road") {
          r = 142; g = 118; b = 82;
        } else if (t === "sand") {
          r = 128; g = 108; b = 78;
        } else {
          r = 46; g = 74; b = 48;
        }
        const mul = isSeen ? 1.0 : 0.28;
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
      ctx.fillStyle = town.lordHold ? "#c084fc" : town.owner === 0 ? "#60a5fa" : "#f87171";
      ctx.fillRect(x - 2.5, y - 2.5, 5, 5);
      ctx.strokeStyle = "#090b10";
      ctx.lineWidth = 1;
      ctx.strokeRect(x - 2.5, y - 2.5, 5, 5);
    }

    // Active Hero
    const hero = state.players[state.turn].hero;
    const hx = (hero.x / w) * SIZE;
    const hy = (hero.y / h) * SIZE;
    ctx.beginPath();
    ctx.arc(hx, hy, 3.2, 0, Math.PI * 2);
    ctx.fillStyle = "#fde68a";
    ctx.fill();
    ctx.strokeStyle = "#0b0e16";
    ctx.lineWidth = 1.4;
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
    <div className="relative overflow-hidden rounded-md border border-gold/45 bg-[#090d16]/90 p-1 shadow-[0_8px_28px_rgba(0,0,0,0.72)] backdrop-blur-md">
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
