import { memo, useEffect, useMemo, useRef, useState } from "react";
import { UNITS, type SpellId } from "@/game/content";
import type { GfxQuality } from "@/game/draw";
import type { Combat, CombatAction } from "@/game/engine";
import { isWideField } from "@/game/battlefield";
import { hasExtraTurn, moraleNews } from "@/game/combatBeat";
import { arenaProps, CombatArena25D, type UnitScreenPos } from "@/game/combat25d";
import { tapPulse } from "@/game/touchGesture";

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
  /** GB-77: Treffer-Blitz auf dem getroffenen Haufen (Badge + Bodenring). */
  hitFlash?: { idx: number; kind: "hit" | "spell" } | null;
  /** GB-77: schwebende Schadens-/Statuszahlen ueber dem getroffenen Haufen. */
  damagePopups?: readonly { id: number; idx: number; text: string; tone: "hit" | "spell" }[];
  /** GB-77: Zielvorschau direkt am angepeilten Haufen (gleicher Wert wie die Vorschau oben). */
  hoverPreview?: { idx: number; text: string; tone: "hit" | "spell" } | null;
  /** Der Schlag mit dieser Nummer ist angekommen: jetzt Zahl, Blitz und Klang. */
  onImpact?: (seq: number) => void;
  /** Ein Haufen gewinnt (true) oder verliert (false) durch Moral einen Zug. */
  onMorale?: (high: boolean) => void;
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
  // Bis zum Einschlag zeigen die Schilder den Stand vor dem Schlag.
  const la = props.combat.lastAction;
  const [landedSeq, setLandedSeq] = useState(() => la?.seq ?? -1);
  const held = Boolean(la && la.kind !== "wait" && la.seq !== landedSeq);
  const [shown, setShown] = useState(() => ({ units: props.combat.units, round: props.combat.round }));
  const badgeUnits = held ? props.combat.units.map((u, i) => shown.units[i] ?? u) : props.combat.units;
  const [moraleNotes, setMoraleNotes] = useState<{ id: string; idx: number; high: boolean }[]>([]);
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
  // GB-77: letzte bekannte Bildschirmposition je Haufen, damit die Schadenszahl auch bei gefallenen Haufen sichtbar bleibt.
  const badgeEls = useRef(new Map<string, HTMLDivElement>());
  const lastPosRef = useRef(new Map<string, { x: number; y: number }>());
  badgePos.forEach((p, k) => {
    if (p.visible) lastPosRef.current.set(k, { x: p.x, y: p.y });
  });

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
      onImpact: (seq) => {
        setLandedSeq(seq);
        propsRef.current.onImpact?.(seq);
      },
      onFrameProject: (positions: UnitScreenPos[]) => {
        const now = performance.now();
        if (now - lastBadgeUpdate < 33) return;
        lastBadgeUpdate = now;
        const next = new Map<string, { x: number; y: number; visible: boolean }>();
        const placed: { x: number; y: number; w: number; h: number }[] = [];
        // Vorderste Schilder zuerst; jedes weitere rückt nach oben, bis es keines mehr verdeckt.
        for (const p of [...positions].sort((a, b) => b.y - a.y || a.x - b.x)) {
          const el = badgeEls.current.get(p.key);
          const w = el?.offsetWidth ?? 110;
          const h = (el?.offsetHeight ?? 40) + 2;
          const lift = (x: number) => {
            let y = p.y;
            for (let hit = true; hit; ) {
              hit = false;
              for (const q of placed) {
                if (Math.abs(x - q.x) < (w + q.w) / 2 && y > q.y - q.h && y - h < q.y) { y = q.y - q.h; hit = true; }
              }
            }
            return y;
          };
          let { x, y } = p;
          if (p.visible && el) {
            y = lift(x);
            // Kein Platz mehr nach oben (Handy quer): zur Bildmitte hin daneben statt abgeschnitten.
            const side = x > host.clientWidth / 2 ? -1 : 1;
            for (let n = 1; y < h && n <= 6; n++) { x = p.x + (side * n * w) / 2; y = lift(x); }
            y = Math.max(y, h);
            placed.push({ x, y, w, h });
          }
          next.set(p.key, { x, y, visible: p.visible });
        }
        setBadgePos(next);
      },
    });
    arenaRef.current = arena;

    (window as unknown as Record<string, unknown>).__kronmark3d = {
      getStats: () => arena.getStats(),
      isPresentationBusy: () => arena.isPresentationBusy(),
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
    arenaRef.current?.setField(props.combat);
  }, [props.combat.grid]);

  useEffect(() => {
    arenaRef.current?.syncProps(arenaProps(props.combat));
  }, [props.combat.props, props.combat.siegeState]);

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
      seq: act.seq,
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

  // Nach dem Einschlag: neuen Stand uebernehmen und Moral-Ereignisse ansagen.
  useEffect(() => {
    if (held) {
      // Im Hintergrund-Tab ruht die Arena; die Schilder duerfen dann nicht haengen bleiben.
      const t = window.setTimeout(() => setLandedSeq(la?.seq ?? -1), 2600);
      return () => window.clearTimeout(t);
    }
    if (shown.units === props.combat.units) return;
    const news = moraleNews(shown.units, props.combat.units, shown.round !== props.combat.round);
    setShown({ units: props.combat.units, round: props.combat.round });
    if (news.length === 0) return;
    const notes = news.map((n) => ({ ...n, id: `m-${props.combat.round}-${n.idx}` }));
    setMoraleNotes((prev) => [...prev.filter((p) => !notes.some((n) => n.id === p.id)), ...notes]);
    for (const n of news) {
      if (n.high) arenaRef.current?.celebrateExtraTurn(`u-${n.idx}`);
      propsRef.current.onMorale?.(n.high);
    }
  }, [held, la?.seq, shown, props.combat.units, props.combat.round]);

  // Am Handy zeigt der erste Tipp die Vorschau, der zweite auf dasselbe Feld führt aus.
  const byTouch = useRef(false);
  // Gemerkt ist, was die Vorschau zeigte: Ein anderer Zauber oder eine andere Fähigkeit beginnt wieder mit der Vorschau.
  const tapRef = useRef<{ key: string; combat: typeof props.combat; armed: string } | null>(null);
  const showCell = (cell: { x: number; y: number } | null) => {
    const p = propsRef.current;
    const key = cell ? `${cell.x},${cell.y}` : "";
    const uIdx = lookupRef.current.unitAt.get(key);
    const pId = lookupRef.current.propAt.get(key);
    p.onUnitHover(uIdx ?? null);
    p.onPropHover(uIdx === undefined ? (pId ?? null) : null);
    p.onCellHover(uIdx === undefined && pId === undefined ? cell : null);
  };

  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "touch") return;
    const arena = arenaRef.current;
    const host = hostRef.current;
    if (!arena || !host) return;
    const cell = arena.pickCell(e.clientX, e.clientY, host.getBoundingClientRect());
    showCell(cell);
  };

  const onClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const arena = arenaRef.current;
    const host = hostRef.current;
    if (!arena || !host) return;
    const cell = arena.pickCell(e.clientX, e.clientY, host.getBoundingClientRect());
    if (!cell) {
      if (byTouch.current) { tapRef.current = null; showCell(null); }
      return;
    }
    const key = `${cell.x},${cell.y}`;
    if (byTouch.current) {
      const { combat, armedSpell, armedAbility } = propsRef.current;
      const armed = `${armedSpell ?? ""}|${armedAbility}`;
      if (tapRef.current?.key !== key || tapRef.current.combat !== combat || tapRef.current.armed !== armed) {
        tapRef.current = { key, combat, armed };
        showCell(cell);
        return;
      }
      tapRef.current = null;
      showCell(null);
      tapPulse();
    }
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
      onPointerDown={(e) => { byTouch.current = e.pointerType === "touch"; }}
      onPointerLeave={(e) => { if (e.pointerType !== "touch") showCell(null); }}
      onClick={onClick}
      className="relative h-full w-full cursor-crosshair select-none overflow-hidden bg-[#080a10]"
    >
      <canvas ref={canvasRef} className="block h-full w-full" />

      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {badgeUnits.map((u, idx) => {
          if (u.count <= 0) return null;
          const last = held && props.combat.units[idx].count <= 0 ? lastPosRef.current.get(`u-${idx}`) : undefined;
          const pos = badgePos.get(`u-${idx}`) ?? (last && { ...last, visible: true });
          if (!pos || !pos.visible) return null;
          const extraTurn = hasExtraTurn(props.combat.units[idx]) && !held;
          const notes = moraleNotes.filter((n) => n.idx === idx);
          const def = UNITS[u.unitId];
          const hpPct = Math.max(4, Math.min(100, Math.round((u.topHp / Math.max(1, def.health)) * 100)));
          const isActive = idx === props.activeUnitIdx;
          const isHovered = idx === props.hoverUnitIdx;
          const isPlayer = u.side === 0;
          // Auf dem großen Feld nennt nur der Trupp am Zug und der angepeilte seinen Namen, sonst verdecken die Schilder die Figuren.
          const named = !isWideField(props.combat) || isActive || isHovered;
          const flash = props.hitFlash && props.hitFlash.idx === idx ? props.hitFlash.kind : null;
          const pops = (props.damagePopups ?? []).filter((p) => p.idx === idx);
          const previewTag = props.hoverPreview && props.hoverPreview.idx === idx && isHovered ? props.hoverPreview : null;
          const hpNow = Math.max(0, u.topHp);

          return (
            <div
              key={`badge-${idx}`}
              ref={(el) => { if (el) badgeEls.current.set(`u-${idx}`, el); else badgeEls.current.delete(`u-${idx}`); }}
              data-testid="combat-unit-badge"
              data-active={isActive ? "1" : "0"}
              data-hit={flash ?? undefined}
              style={{ transform: `translate3d(${Math.round(pos.x)}px, ${Math.round(pos.y)}px, 0) translate(-50%, -100%)` }}
              className="absolute left-0 top-0 flex flex-col items-center gap-0.5"
            >
              {(pops.length > 0 || notes.length > 0) && (
                <div className="absolute bottom-full z-10 mb-0.5 flex flex-col items-center gap-0.5" data-testid="combat-damage-popup">
                  {pops.map((p) => (
                    <span
                      key={p.id}
                      className={`km-dmg-pop whitespace-nowrap rounded-[3px] border px-2 py-[2px] font-display text-[17px] font-extrabold leading-none tabular-nums ${
                        p.tone === "spell"
                          ? "border-sky-300/90 bg-[#06162b]/95 text-sky-100"
                          : "border-amber-300/90 bg-[#2a0707]/95 text-[#ffe08a]"
                      }`}
                    >
                      {p.text}
                    </span>
                  ))}
                  {notes.map((n) => (
                    <span
                      key={n.id}
                      data-testid="combat-morale-note"
                      onAnimationEnd={() => setMoraleNotes((prev) => prev.filter((p) => p.id !== n.id))}
                      className={`km-morale-note whitespace-nowrap rounded-[3px] border px-2 py-[3px] font-display text-[15px] font-extrabold leading-none ${
                        n.high ? "border-amber-200 bg-amber-300 text-[#1a1206]" : "border-slate-400 bg-[#141821]/95 text-slate-200"
                      }`}
                    >
                      {n.high ? "Gute Moral: zieht noch einmal" : "Schlechte Moral: setzt aus"}
                    </span>
                  ))}
                </div>
              )}
              {previewTag && pops.length === 0 && (
                <div
                  data-testid="combat-target-preview"
                  className={`mb-0.5 whitespace-nowrap rounded-[3px] border px-1.5 py-[2px] text-[12px] font-extrabold leading-none tabular-nums shadow-[0_2px_8px_rgba(0,0,0,0.85)] ${
                    previewTag.tone === "spell" ? "border-sky-300 bg-[#06162b]/95 text-sky-100" : "border-amber-300 bg-[#2a1206]/95 text-amber-100"
                  }`}
                >
                  {previewTag.text.startsWith("−") ? "Vorschau " : ""}{previewTag.text}
                </div>
              )}
              {isActive && (
                <div data-testid="combat-active-marker" className="km-active-marker mb-0.5 whitespace-nowrap rounded-[2px] border border-amber-200 bg-amber-300 px-1.5 py-[1px] text-[12px] font-extrabold uppercase tracking-wider text-[#1a1206] shadow-[0_0_10px_rgba(252,211,77,0.7)]">
                  {extraTurn ? "Extrazug" : "Am Zug"}
                </div>
              )}
              <div
                className={`flex items-center gap-1.5 whitespace-nowrap rounded-[2px] border ${named ? "px-2 py-0.5" : "px-0.5 py-0"} text-[12px] font-semibold tracking-wide shadow-[0_2px_8px_rgba(0,0,0,0.85)] ${
                  flash
                    ? flash === "spell"
                      ? "km-hit-flash border-sky-200 bg-[#0b2a4a]/95 text-sky-50"
                      : "km-hit-flash border-red-200 bg-[#5a0d0d]/95 text-white"
                    : isActive
                      ? "border-amber-300 bg-[#14100a]/95 text-amber-200 shadow-[0_0_12px_rgba(245,190,90,0.55)]"
                      : isHovered
                        ? "border-sky-300 bg-[#0d1522]/95 text-sky-100"
                        : isPlayer
                          ? "border-sky-400/70 bg-[#0b1322]/90 text-slate-100"
                          : "border-red-400/70 bg-[#1d0b0e]/90 text-red-100"
                }`}
              >
                <span className="rounded-[1px] bg-black/55 px-1 text-[12px] tabular-nums font-extrabold text-amber-300">{u.count}</span>
                <span className={named ? "font-semibold" : "sr-only"}>{u.upgraded ? def.upgradedName : def.name}</span>
              </div>
              <div className="flex items-center gap-1">
                <div className={`h-[6px] ${named ? "w-[60px]" : "w-[34px]"} overflow-hidden rounded-full bg-black/90 ring-1 ring-white/35`}>
                  <div className={isPlayer ? "h-full bg-sky-400" : "h-full bg-red-500"} style={{ width: `${hpPct}%` }} />
                </div>
                <span data-testid="combat-unit-hp" className={named ? "rounded-[2px] bg-black/80 px-1 font-mono text-[12px] font-bold leading-[13px] tabular-nums text-parchment shadow-[0_1px_4px_rgba(0,0,0,0.9)]" : "sr-only"} title="Lebenspunkte des obersten Wesens">
                  {hpNow}/{def.health}
                </span>
              </div>
              {flash && (
                <div
                  aria-hidden
                  className={`km-impact-ring pointer-events-none absolute left-1/2 h-[18px] w-[64px] -translate-x-1/2 rounded-[50%] border-2 ${flash === "spell" ? "border-sky-300" : "border-red-400"}`}
                  style={{ top: "calc(100% + 34px)" }}
                />
              )}
              {(u.guard || (u.bleeding ?? 0) > 0 || (u.burning ?? 0) > 0) && (
                <div className="flex max-w-[108px] flex-wrap justify-center gap-0.5 text-[12px] font-bold leading-[15px]">
                  {u.guard && <span className="rounded-[1px] bg-sky-950/95 px-1 text-sky-300">SCHILD</span>}
                  {(u.burning ?? 0) > 0 && <span className="rounded-[1px] bg-amber-950/95 px-1 text-amber-300">BRAND</span>}
                  {(u.bleeding ?? 0) > 0 && <span className="rounded-[1px] bg-red-950/95 px-1 text-red-300">BLUTUNG</span>}
                </div>
              )}
            </div>
          );
        })}
        {(props.damagePopups ?? [])
          .filter((p) => {
            const u = badgeUnits[p.idx];
            return !u || u.count <= 0;
          })
          .map((p) => {
            const pos = lastPosRef.current.get(`u-${p.idx}`);
            if (!pos) return null;
            return (
              <div
                key={`fallen-pop-${p.id}`}
                data-testid="combat-damage-popup"
                data-fallen="1"
                style={{ transform: `translate3d(${Math.round(pos.x)}px, ${Math.round(pos.y)}px, 0) translate(-50%, -100%)` }}
                className="absolute left-0 top-0 flex flex-col items-center"
              >
                <span
                  className={`km-dmg-pop whitespace-nowrap rounded-[3px] border px-2 py-[2px] font-display text-[17px] font-extrabold leading-none tabular-nums ${
                    p.tone === "spell"
                      ? "border-sky-300/90 bg-[#06162b]/95 text-sky-100"
                      : "border-amber-300/90 bg-[#2a0707]/95 text-[#ffe08a]"
                  }`}
                >
                  {p.text}
                </span>
              </div>
            );
          })}
      </div>
    </div>
  );
});

export default CombatScene3D;
