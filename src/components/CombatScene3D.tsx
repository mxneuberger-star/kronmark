import { memo, useEffect, useMemo, useRef, useState } from "react";
import { UNITS, type SpellId } from "@/game/content";
import type { GfxQuality } from "@/game/draw";
import type { Combat, CombatAction } from "@/game/engine";
import { CombatArena25D, type UnitScreenPos } from "@/game/combat25d";

export interface CombatScene3DProps {
  combat: Combat;
  quality: GfxQuality;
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

const CombatScene3D = memo(function CombatScene3D(props: CombatScene3DProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const arenaRef = useRef<CombatArena25D | null>(null);
  const propsRef = useRef(props);
  propsRef.current = props;

  const lastSeqRef = useRef(-1);
  const [badgePos, setBadgePos] = useState<Map<string, { x: number; y: number; visible: boolean }>>(
    () => new Map()
  );

  const gridLookup = useMemo(() => {
    const unitAt = new Map<string, number>();
    const propAt = new Map<string, string>();
    props.combat.units.forEach((u, idx) => {
      if (u.count > 0 && u.x !== undefined && u.y !== undefined) unitAt.set(`${u.x},${u.y}`, idx);
    });
    for (const p of props.combat.props ?? []) {
      if (p.intact && p.x !== undefined && p.y !== undefined) propAt.set(`${p.x},${p.y}`, p.id);
    }
    return { unitAt, propAt };
  }, [props.combat.units, props.combat.props]);

  const lookupRef = useRef(gridLookup);
  lookupRef.current = gridLookup;

  useEffect(() => {
    const host = hostRef.current;
    const canvas = canvasRef.current;
    if (!host || !canvas) return;

    const reducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    let lastBadgeUpdate = 0;
    const arena = new CombatArena25D({
      canvas,
      host,
      terrain: propsRef.current.combat.terrain ?? "grass",
      isSiege: propsRef.current.combat.kind === "siege" || Boolean(propsRef.current.combat.siegeWall),
      hasEnemyHero: propsRef.current.combat.kind === "hero" || propsRef.current.combat.kind === "siege",
      quality: propsRef.current.quality,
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

    (window as unknown as Record<string, unknown>).__kronmark3d = {
      getStats: () => arena.getStats(),
      getCameraState: () => arena.getCameraState(),
    };

    let lastW = 0;
    let lastH = 0;
    const syncSize = () => {
      const r = host.getBoundingClientRect();
      const w = Math.round(r.width);
      const h = Math.round(r.height);
      if (w > 0 && h > 0 && (w !== lastW || h !== lastH)) {
        lastW = w;
        lastH = h;
        arena.resize(w, h);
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

  useEffect(() => {
    const arena = arenaRef.current;
    if (!arena) return;
    arena.syncUnits(
      props.combat.units.map((u, idx) => ({
        key: `u-${idx}`,
        unitId: u.unitId,
        side: u.side,
        col: u.x ?? (u.side === 0 ? 1 : 7),
        row: u.y ?? (idx % 5),
        alive: u.count > 0,
      })),
      props.activeUnitIdx >= 0 ? `u-${props.activeUnitIdx}` : null
    );
  }, [props.combat.units, props.activeUnitIdx]);

  useEffect(() => {
    arenaRef.current?.syncProps(
      (props.combat.props ?? []).map((p, idx) => ({
        id: p.id,
        kind: p.kind,
        col: p.x ?? (p.side === 0 ? 3 : 5),
        row: p.y ?? ((idx * 2 + 1) % 5),
        intact: p.intact,
      }))
    );
  }, [props.combat.props]);

  useEffect(() => {
    arenaRef.current?.setReachableCells(props.reachableCells);
  }, [props.reachableCells]);

  useEffect(() => {
    const arena = arenaRef.current;
    if (!arena) return;
    if (props.hoverUnitIdx !== null) {
      const u = props.combat.units[props.hoverUnitIdx];
      if (u && u.x !== undefined && u.y !== undefined) {
        arena.setHoverCell(u.x, u.y, props.armedSpell || props.armedAbility ? "spell" : u.side === 1 ? "attack" : "move");
        return;
      }
    }
    if (props.hoverGridCell) {
      arena.setHoverCell(props.hoverGridCell.x, props.hoverGridCell.y, props.armedSpell || props.armedAbility ? "spell" : "move");
    } else {
      arena.setHoverCell(null, null);
    }
  }, [props.hoverGridCell, props.hoverUnitIdx, props.armedSpell, props.armedAbility, props.combat.units]);

  useEffect(() => {
    const act = props.activeAnim ?? props.combat.lastAction;
    if (!act || act.seq === lastSeqRef.current) return;
    lastSeqRef.current = act.seq;
    arenaRef.current?.triggerCombatAction({
      actorKey: `u-${act.actorIdx}`,
      targetKey: act.targetIdx !== null ? `u-${act.targetIdx}` : null,
      kind: act.kind,
      ranged: act.ranged,
      actorUnitId: props.combat.units[act.actorIdx]?.unitId,
      spellId: act.spellId,
      dmg: act.dmg,
      backDmg: act.backDmg,
      killed: act.killed,
      crit: act.crit,
      killedAll: act.killedAll,
      isCritOrKill: Boolean(act.crit || act.killedAll || act.killed > 0),
      comboId: act.comboId,
      synergyIds: act.synergyIds,
      propKind: act.propKind,
    });
  }, [props.activeAnim, props.combat.lastAction]);

  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const arena = arenaRef.current;
    const host = hostRef.current;
    if (!arena || !host) return;
    const cell = arena.pickCell(e.clientX, e.clientY, host.getBoundingClientRect());
    const p = propsRef.current;
    if (!cell) {
      p.onCellHover(null);
      p.onUnitHover(null);
      p.onPropHover(null);
      return;
    }
    const key = `${cell.x},${cell.y}`;
    const uIdx = lookupRef.current.unitAt.get(key);
    const pId = lookupRef.current.propAt.get(key);
    p.onUnitHover(uIdx ?? null);
    p.onPropHover(uIdx === undefined ? (pId ?? null) : null);
    p.onCellHover(uIdx === undefined && pId === undefined ? cell : null);
  };

  const onClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const arena = arenaRef.current;
    const host = hostRef.current;
    if (!arena || !host) return;
    const cell = arena.pickCell(e.clientX, e.clientY, host.getBoundingClientRect());
    if (!cell) return;
    const key = `${cell.x},${cell.y}`;
    const uIdx = lookupRef.current.unitAt.get(key);
    const pId = lookupRef.current.propAt.get(key);
    if (uIdx !== undefined) propsRef.current.onUnitClick(uIdx);
    else if (pId !== undefined) propsRef.current.onPropClick(pId);
    else propsRef.current.onCellClick(cell.x, cell.y);
  };

  return (
    <div
      ref={hostRef}
      data-kronmark-3d-stage="combat"
      onPointerMove={onMove}
      onPointerLeave={() => {
        propsRef.current.onCellHover(null);
        propsRef.current.onUnitHover(null);
        propsRef.current.onPropHover(null);
      }}
      onClick={onClick}
      className="relative h-full w-full cursor-crosshair select-none overflow-hidden bg-[#080a10]"
    >
      <canvas ref={canvasRef} className="block h-full w-full" />

      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {props.combat.units.map((u, idx) => {
          if (u.count <= 0) return null;
          const pos = badgePos.get(`u-${idx}`);
          if (!pos || !pos.visible) return null;
          const def = UNITS[u.unitId];
          const hpPct = Math.max(4, Math.min(100, Math.round((u.topHp / Math.max(1, def.health)) * 100)));
          const isActive = idx === props.activeUnitIdx;
          const isHovered = idx === props.hoverUnitIdx;
          const isPlayer = u.side === 0;

          return (
            <div
              key={`badge-${idx}`}
              style={{ transform: `translate3d(${Math.round(pos.x)}px, ${Math.round(pos.y)}px, 0) translate(-50%, -100%)` }}
              className="absolute left-0 top-0 flex flex-col items-center gap-0.5"
            >
              <div
                className={`flex items-center gap-1.5 whitespace-nowrap rounded-[2px] border px-2 py-0.5 text-[11px] font-semibold tracking-wide shadow-[0_2px_8px_rgba(0,0,0,0.85)] ${
                  isActive
                    ? "border-amber-300 bg-[#14100a]/95 text-amber-200 shadow-[0_0_12px_rgba(245,190,90,0.55)]"
                    : isHovered
                      ? "border-sky-300 bg-[#0d1522]/95 text-sky-100"
                      : isPlayer
                        ? "border-sky-400/70 bg-[#0b1322]/90 text-slate-100"
                        : "border-red-400/70 bg-[#1d0b0e]/90 text-red-100"
                }`}
              >
                <span className="rounded-[1px] bg-black/50 px-1 tabular-nums font-bold text-amber-300">{u.count}</span>
                <span className="font-medium">{u.upgraded ? def.upgradedName : def.name}</span>
              </div>
              <div className="h-[5px] w-[68px] overflow-hidden rounded-full bg-black/90 ring-1 ring-white/30">
                <div className={isPlayer ? "h-full bg-sky-400" : "h-full bg-red-500"} style={{ width: `${hpPct}%` }} />
              </div>
              {(u.guard || (u.bleeding ?? 0) > 0 || (u.burning ?? 0) > 0) && (
                <div className="flex gap-1 text-[9px] font-bold uppercase tracking-widest">
                  {u.guard && <span className="rounded-[1px] bg-sky-950/95 px-1 text-sky-300">SCHILD</span>}
                  {(u.bleeding ?? 0) > 0 && <span className="rounded-[1px] bg-red-950/95 px-1 text-red-300">BLUTEN</span>}
                  {(u.burning ?? 0) > 0 && <span className="rounded-[1px] bg-amber-950/95 px-1 text-amber-300">BRAND</span>}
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
