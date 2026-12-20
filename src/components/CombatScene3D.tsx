import { memo, useEffect, useRef } from "react";
import type { SpellId } from "@/game/content";
import type { Combat, CombatAction } from "@/game/engine";

export interface CombatScene3DProps {
  combat: Combat;
  activeUnitIdx: number;
  isPlayerTurn: boolean;
  reachableCells: ReadonlyMap<string, number>;
  hoverGridCell: { x: number; y: number } | null;
  hoverUnitIdx: number | null;
  hoverPropId: string | null;
  armedSpell: SpellId | null;
  armedAbility: boolean;
  activeAnim: CombatAction | null;
  fastAnim: boolean;
  onCellClick: (x: number, y: number) => void;
  onCellHover: (cell: { x: number; y: number } | null) => void;
  onUnitClick: (unitIdx: number) => void;
  onUnitHover: (unitIdx: number | null) => void;
  onPropClick: (propId: string) => void;
  onPropHover: (propId: string | null) => void;
}

/**
 * Lazy-loaded Three.js / WebGL2 Combat Arena mount point.
 * Owns the full-bleed WebGL canvas lifecycle (ResizeObserver + dispose)
 * while delegating all deterministic game actions back to `Kronmark.tsx`.
 */
const CombatScene3D = memo(function CombatScene3D(props: CombatScene3DProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const propsRef = useRef(props);
  propsRef.current = props;

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    // @richter: Mount `createCombatScene3D(host, propsRef)` from `@/game/three/` here
    // and return its `dispose()` callback for zero-leak cleanup.
    return () => {
      // Scene disposal hook
    };
  }, []);

  return (
    <div
      ref={hostRef}
      data-kronmark-3d-stage="combat"
      className="relative h-full w-full select-none overflow-hidden bg-[#080a10]"
    >
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
        <span className="rounded border border-gold-dim/40 bg-black/65 px-3 py-1.5 text-xs tracking-wide text-gold">
          3D-Kampfarena-Host bereit (wartet auf Three.js-Szene aus src/game/three/)
        </span>
      </div>
    </div>
  );
});

export default CombatScene3D;
