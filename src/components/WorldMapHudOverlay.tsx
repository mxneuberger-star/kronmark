import React, { memo, useState } from "react";
import type { MapLens } from "@/game/draw";

export interface PriorityAlert {
  id: string;
  icon: string;
  label: string;
  tone: "gold" | "cyan" | "crimson";
  onClick: () => void;
}

interface WorldMapHudOverlayProps {
  lens: MapLens;
  onChangeLens: (lens: MapLens) => void;
  alerts: PriorityAlert[];
  perfAutoAdjusted?: string | null;
}

const LENSES: Array<{ id: MapLens; keyLabel: string; icon: string; name: string }> = [
  { id: "normal", keyLabel: "F1", icon: "🗺", name: "Normal" },
  { id: "trade", keyLabel: "F2", icon: "🐪", name: "Handel" },
  { id: "order", keyLabel: "F3", icon: "⚖", name: "Ordnung" },
  { id: "ai", keyLabel: "F4", icon: "👁", name: "KI & Diplo" },
];

export const WorldMapHudOverlay = memo(function WorldMapHudOverlay({
  lens,
  onChangeLens,
  alerts,
  perfAutoAdjusted,
}: WorldMapHudOverlayProps) {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <>
      {/* Pass 19: Collapsible Turn-Start Priority Strip (max 4 clickable items) */}
      {alerts.length > 0 && (
        <div
          className="fixed left-1/2 top-14 z-30 flex -translate-x-1/2 items-center gap-1.5 rounded-md border px-2 py-1 text-[11px] shadow-lg backdrop-blur-md"
          style={{
            background: "rgba(10, 12, 18, 0.84)",
            borderColor: "rgba(196, 154, 69, 0.35)",
          }}
        >
          <button
            type="button"
            onClick={() => setCollapsed((v) => !v)}
            className="rounded px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400 hover:text-amber-300"
            title="Prioritäten ein-/ausklappen"
          >
            {collapsed ? `▸ Prioritäten (${alerts.length})` : "▾"}
          </button>
          {!collapsed &&
            alerts.slice(0, 4).map((a) => (
              <button
                key={a.id}
                type="button"
                onClick={a.onClick}
                className="flex items-center gap-1 rounded border px-2 py-0.5 font-medium transition-colors hover:brightness-125"
                style={{
                  borderColor:
                    a.tone === "crimson"
                      ? "rgba(239, 68, 68, 0.55)"
                      : a.tone === "cyan"
                      ? "rgba(56, 189, 248, 0.5)"
                      : "rgba(196, 154, 69, 0.5)",
                  background:
                    a.tone === "crimson"
                      ? "rgba(127, 29, 29, 0.35)"
                      : a.tone === "cyan"
                      ? "rgba(12, 74, 110, 0.32)"
                      : "rgba(120, 53, 15, 0.28)",
                  color:
                    a.tone === "crimson"
                      ? "#fca5a5"
                      : a.tone === "cyan"
                      ? "#7dd3fc"
                      : "#fcd34d",
                }}
              >
                <span>{a.icon}</span>
                <span>{a.label}</span>
              </button>
            ))}
        </div>
      )}

      {/* Pass 19: 4 Strategic World Map Lenses (F1-F4) */}
      <div
        className="fixed bottom-12 left-3 z-30 flex items-center gap-1 rounded-md border p-1 text-[11px] shadow-lg backdrop-blur-md"
        style={{
          background: "rgba(10, 12, 18, 0.86)",
          borderColor: "rgba(148, 163, 184, 0.28)",
        }}
      >
        {LENSES.map((l) => {
          const active = lens === l.id;
          return (
            <button
              key={l.id}
              type="button"
              onClick={() => onChangeLens(l.id)}
              className="flex items-center gap-1 rounded px-2 py-1 font-medium transition-colors"
              style={{
                background: active ? "rgba(196, 154, 69, 0.26)" : "transparent",
                border: active ? "1px solid rgba(196, 154, 69, 0.72)" : "1px solid transparent",
                color: active ? "#fde68a" : "#94a3b8",
              }}
              title={`${l.name} (${l.keyLabel})`}
            >
              <span>{l.icon}</span>
              <span>{l.name}</span>
              <span className="text-[9px] opacity-60">{l.keyLabel}</span>
            </button>
          );
        })}
        {perfAutoAdjusted && (
          <span
            className="ml-1 rounded border border-amber-500/40 bg-amber-950/50 px-1.5 py-0.5 text-[10px] text-amber-200"
            title="Automatischer 60-FPS-Budget-Wächter"
          >
            ⚡ {perfAutoAdjusted}
          </span>
        )}
      </div>
    </>
  );
});
