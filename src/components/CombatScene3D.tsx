import { memo, useEffect, useMemo, useRef, useState } from "react";
import { UNITS, type SpellId } from "@/game/content";
import type { Combat, CombatAction } from "@/game/engine";
import { CombatArena3D, type UnitScreenPos } from "@/game/three";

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
 * Lazy-loaded Three.js / WebGL2 3D Combat Arena.
 * Full-bleed WebGL canvas with real 3D PBR terrain, articulated 3D units & props,
 * blood & gore VFX, raycast interaction, and crisp zero-emoji diegetic floating badges.
 */
const CombatScene3D = memo(function CombatScene3D(props: CombatScene3DProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const arenaRef = useRef<CombatArena3D | null>(null);
  const propsRef = useRef(props);
  propsRef.current = props;

  const lastSeqRef = useRef<number>(-1);
  const [badgePos, setBadgePos] = useState<Map<string, { x: number; y: number; visible: boolean }>>(
    () => new Map()
  );

  // Build deterministic lookup maps for grid picking
  const gridLookup = useMemo(() => {
    const unitAt = new Map<string, number>();
    const propAt = new Map<string, string>();
    props.combat.units.forEach((u, idx) => {
      if (u.count > 0 && u.x !== undefined && u.y !== undefined) {
        unitAt.set(`${u.x},${u.y}`, idx);
      }
    });
    for (const p of props.combat.props ?? []) {
      if (p.intact && p.x !== undefined && p.y !== undefined) {
        propAt.set(`${p.x},${p.y}`, p.id);
      }
    }
    return { unitAt, propAt };
  }, [props.combat.units, props.combat.props]);

  const lookupRef = useRef(gridLookup);
  lookupRef.current = gridLookup;

  // Mount / unmount WebGL2 Three.js CombatArena3D
  useEffect(() => {
    const host = hostRef.current;
    const canvas = canvasRef.current;
    if (!host || !canvas) return;

    const reducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    let lastBadgeUpdate = 0;
    const arena = new CombatArena3D({
      canvas,
      terrain: propsRef.current.combat.terrain ?? "grass",
      isSiege: propsRef.current.combat.kind === "siege" || Boolean(propsRef.current.combat.siegeWall),
      quality: "ultra",
      reducedMotion,
      onFrameProject: (positions: UnitScreenPos[]) => {
        const now = performance.now();
        if (now - lastBadgeUpdate < 33) return;
        lastBadgeUpdate = now;
        const next = new Map<string, { x: number; y: number; visible: boolean }>();
        for (const p of positions) next.set(p.key, { x: p.x, y: p.y, visible: p.visible });
        setBadgePos(next);
      },
    });
    arenaRef.current = arena;

    // Expose read-only diagnostics for automated QA / visual verification
    (window as unknown as Record<string, unknown>).__kronmark3d = {
      getStats: () => arena.getStats(),
    };

    const syncSize = () => {
      const rect = host.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        arena.resize(rect.width, rect.height);
      }
    };
    syncSize();

    const ro = new ResizeObserver(syncSize);
    ro.observe(host);

    return () => {
      ro.disconnect();
      arena.dispose();
      arenaRef.current = null;
      delete (window as unknown as Record<string, unknown>).__kronmark3d;
    };
  }, [props.combat.terrain, props.combat.kind, props.combat.siegeWall]);

  // Sync living/dead units & active tactical ring
  useEffect(() => {
    const arena = arenaRef.current;
    if (!arena) return;
    const snaps = props.combat.units.map((u, idx) => ({
      key: `u-${idx}`,
      unitId: u.unitId,
      side: u.side,
      col: u.x ?? (u.side === 0 ? 1 : 7),
      row: u.y ?? (idx % 5),
      alive: u.count > 0,
    }));
    const activeKey = props.activeUnitIdx >= 0 ? `u-${props.activeUnitIdx}` : null;
    arena.syncUnits(snaps, activeKey);
  }, [props.combat.units, props.activeUnitIdx]);

  // Sync 3D arena props (intact & destroyed rubble)
  useEffect(() => {
    const arena = arenaRef.current;
    if (!arena) return;
    const list = (props.combat.props ?? []).map((p, idx) => ({
      id: p.id,
      kind: p.kind,
      col: p.x ?? (p.side === 0 ? 3 : 5),
      row: p.y ?? ((idx * 2 + 1) % 5),
      intact: p.intact,
    }));
    arena.syncProps(list);
  }, [props.combat.props]);

  // Sync reachable tactical tiles
  useEffect(() => {
    arenaRef.current?.setReachableCells(props.reachableCells);
  }, [props.reachableCells]);

  // Sync hover highlight decal
  useEffect(() => {
    const arena = arenaRef.current;
    if (!arena) return;
    if (props.hoverUnitIdx !== null) {
      const u = props.combat.units[props.hoverUnitIdx];
      if (u && u.x !== undefined && u.y !== undefined) {
        const mode = props.armedSpell || props.armedAbility ? "spell" : u.side === 1 ? "attack" : "move";
        arena.setHoverCell(u.x, u.y, mode);
        return;
      }
    }
    if (props.hoverGridCell) {
      arena.setHoverCell(
        props.hoverGridCell.x,
        props.hoverGridCell.y,
        props.armedSpell || props.armedAbility ? "spell" : "move"
      );
    } else {
      arena.setHoverCell(null, null);
    }
  }, [props.hoverGridCell, props.hoverUnitIdx, props.armedSpell, props.armedAbility, props.combat.units]);

  // Trigger 3D combat animations, weapon slashes, projectiles, blood/gore bursts & persistent decals!
  useEffect(() => {
    const act = props.activeAnim ?? props.combat.lastAction;
    if (!act || act.seq === lastSeqRef.current) return;
    lastSeqRef.current = act.seq;
    arenaRef.current?.triggerCombatAction({
      actorKey: `u-${act.actorIdx}`,
      targetKey: act.targetIdx !== null ? `u-${act.targetIdx}` : null,
      kind: act.kind,
      ranged: act.ranged,
      isCritOrKill: Boolean(act.crit || act.killedAll || act.killed > 0),
    });
  }, [props.activeAnim, props.combat.lastAction]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const arena = arenaRef.current;
    const host = hostRef.current;
    if (!arena || !host) return;
    const cell = arena.pickCell(e.clientX, e.clientY, host.getBoundingClientRect());
    if (!cell) {
      propsRef.current.onCellHover(null);
      propsRef.current.onUnitHover(null);
      propsRef.current.onPropHover(null);
      return;
    }
    const key = `${cell.x},${cell.y}`;
    const uIdx = lookupRef.current.unitAt.get(key);
    const pId = lookupRef.current.propAt.get(key);
    if (uIdx !== undefined) {
      propsRef.current.onUnitHover(uIdx);
      propsRef.current.onPropHover(null);
      propsRef.current.onCellHover(null);
    } else if (pId !== undefined) {
      propsRef.current.onPropHover(pId);
      propsRef.current.onUnitHover(null);
      propsRef.current.onCellHover(null);
    } else {
      propsRef.current.onCellHover(cell);
      propsRef.current.onUnitHover(null);
      propsRef.current.onPropHover(null);
    }
  };

  const handlePointerLeave = () => {
    propsRef.current.onCellHover(null);
    propsRef.current.onUnitHover(null);
    propsRef.current.onPropHover(null);
  };

  const handleClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const arena = arenaRef.current;
    const host = hostRef.current;
    if (!arena || !host) return;
    const cell = arena.pickCell(e.clientX, e.clientY, host.getBoundingClientRect());
    if (!cell) return;
    const key = `${cell.x},${cell.y}`;
    const uIdx = lookupRef.current.unitAt.get(key);
    const pId = lookupRef.current.propAt.get(key);
    if (uIdx !== undefined) {
      propsRef.current.onUnitClick(uIdx);
    } else if (pId !== undefined) {
      propsRef.current.onPropClick(pId);
    } else {
      propsRef.current.onCellClick(cell.x, cell.y);
    }
  };

  return (
    <div
      ref={hostRef}
      data-kronmark-3d-stage="combat"
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onClick={handleClick}
      className="relative h-full w-full cursor-crosshair select-none overflow-hidden bg-[#080a10]"
    >
      <canvas ref={canvasRef} className="block h-full w-full" />

      {/* Minimal, crisp, zero-emoji diegetic floating tactical badges */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {props.combat.units.map((u, idx) => {
          if (u.count <= 0) return null;
          const pos = badgePos.get(`u-${idx}`);
          if (!pos || !pos.visible) return null;
          const def = UNITS[u.unitId];
          const maxHp = Math.max(1, def.health);
          const hpPct = Math.max(4, Math.min(100, Math.round((u.topHp / maxHp) * 100)));
          const isActive = idx === props.activeUnitIdx;
          const isHovered = idx === props.hoverUnitIdx;
          const isPlayer = u.side === 0;

          return (
            <div
              key={`badge-${idx}`}
              style={{
                transform: `translate3d(${Math.round(pos.x)}px, ${Math.round(pos.y)}px, 0) translate(-50%, -100%)`,
              }}
              className="absolute left-0 top-0 flex flex-col items-center gap-0.5"
            >
              <div
                className={`flex items-center gap-1.5 rounded-sm border px-1.5 py-0.5 text-[10px] font-semibold tracking-wider backdrop-blur-sm ${
                  isActive
                    ? "border-amber-300/90 bg-[#0d1118]/90 text-amber-200 shadow-[0_0_12px_rgba(245,190,90,0.45)]"
                    : isHovered
                      ? "border-sky-300/80 bg-[#0d1118]/90 text-sky-100"
                      : isPlayer
                        ? "border-sky-500/50 bg-[#0b1017]/80 text-slate-100"
                        : "border-red-500/50 bg-[#170b0d]/80 text-red-100"
                }`}
              >
                <span className="tabular-nums font-bold">{u.count}</span>
                <span className="max-w-[78px] truncate font-normal opacity-85">
                  {u.upgraded ? def.upgradedName : def.name}
                </span>
              </div>
              <div className="h-[3px] w-14 overflow-hidden rounded-full bg-black/80 ring-1 ring-white/10">
                <div
                  className={isPlayer ? "h-full bg-sky-400" : "h-full bg-red-500"}
                  style={{ width: `${hpPct}%` }}
                />
              </div>
              {(u.guard || (u.bleeding ?? 0) > 0 || (u.burning ?? 0) > 0) && (
                <div className="flex gap-1 text-[8px] font-bold uppercase tracking-widest">
                  {u.guard && (
                    <span className="rounded-sm bg-sky-950/90 px-1 text-sky-300">SCHILD</span>
                  )}
                  {(u.bleeding ?? 0) > 0 && (
                    <span className="rounded-sm bg-red-950/90 px-1 text-red-300">BLUTEN</span>
                  )}
                  {(u.burning ?? 0) > 0 && (
                    <span className="rounded-sm bg-amber-950/90 px-1 text-amber-300">BRAND</span>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
});

export default CombatScene3D;
