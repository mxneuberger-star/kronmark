/** Versorgungswege auf der Weltkarte: Fahrspur, Wagen, Träger und Warnschild bei Blockade. Zeichnet nur, ändert keine Regeln. */
import { evaluateSupplyRouteStatus, explored, getSupplyRoutes, type Game, type SupplyRoute, type SupplyRouteReport } from "./engine";

type Pt = { x: number; y: number };
type At = (x: number, y: number) => Pt;
type Trouble = "none" | "threat" | "stopped" | "raided";
interface Haul { route: SupplyRoute; rep: SupplyRouteReport; own: boolean; trouble: Trouble; stop: number }
export interface Cart { haul: Haul; x: number; y: number; dx: number; dy: number; rolling: boolean; slot: number }

const GLIDE_MS = 2400;
const CARGO: Record<SupplyRoute["resource"], [string, string]> = {
  gold: ["#e9b949", "#fff0b0"],
  wood: ["#8a5a30", "#d9a66a"],
  ore: ["#6b625c", "#b3a79c"],
  crystal: ["#3f9fc4", "#c4f2ff"],
  gems: ["#8b4fb8", "#ecc6ff"],
};

const haulCache = new WeakMap<Game, Haul[]>();
const glides = new Map<string, { seed: number; from: number; to: number; at: number }>();

function troubleOf(rep: SupplyRouteReport): Trouble {
  if (rep.status === "plundered") return "raided";
  if (rep.status === "blockaded") return "stopped";
  return rep.blockadeReason === "none" ? "none" : "threat";
}

/** Wagen halten vor dem Tor, nicht auf der Mine oder in der Burg. */
function stopOf(route: SupplyRoute): number {
  const last = route.path.length - 1;
  if (last < 2) return last / 2;
  return Math.max(0.8, Math.min(last - Math.min(2, last / 3), Math.round((Math.max(0, Math.min(100, route.progress)) / 100) * last)));
}

export function haulsOf(game: Game): Haul[] {
  let list = haulCache.get(game);
  if (list) return list;
  list = [];
  for (const route of getSupplyRoutes(game)) {
    const rep = evaluateSupplyRouteStatus(game, route.id);
    if (!rep || route.path.length < 2) continue;
    list.push({ route, rep, own: route.owner === game.turn || Boolean(game.coop), trouble: troubleOf(rep), stop: stopOf(route) });
  }
  haulCache.set(game, list);
  return list;
}

function along(path: readonly Pt[], f: number): Pt {
  const i = Math.max(0, Math.min(path.length - 2, Math.floor(f)));
  const u = f - i;
  return { x: path[i].x + (path[i + 1].x - path[i].x) * u, y: path[i].y + (path[i + 1].y - path[i].y) * u };
}

/** Wagen je Kartenfeld, damit Bäume und Figuren sie richtig verdecken. */
export function cartsByTile(game: Game, time: number, still: boolean): Map<number, Cart[]> {
  const out = new Map<number, Cart[]>();
  for (const haul of haulsOf(game)) {
    const { route, stop } = haul;
    const known = glides.get(route.id);
    let g = known && known.seed === game.seed ? known : { seed: game.seed, from: stop, to: stop, at: -Infinity };
    const run = (t: number) => (still ? 1 : Math.max(0, Math.min(1, (time - t) / GLIDE_MS)));
    const pos = (u: number) => g.from + (g.to - g.from) * u * u * (3 - 2 * u);
    if (g.to !== stop) g = { seed: game.seed, from: pos(run(g.at)), to: stop, at: time };
    glides.set(route.id, g);
    const u = run(g.at);
    const f = pos(u);
    const p = along(route.path, f);
    const i = Math.max(0, Math.min(route.path.length - 2, Math.floor(f)));
    const sign = u < 1 ? Math.sign(g.to - g.from) || 1 : route.direction;
    const key = Math.round(p.y) * game.w + Math.round(p.x);
    const row = out.get(key) ?? [];
    row.push({ haul, x: p.x, y: p.y, dx: (route.path[i + 1].x - route.path[i].x) * sign, dy: (route.path[i + 1].y - route.path[i].y) * sign, rolling: u < 1, slot: row.length });
    out.set(key, row);
  }
  return out;
}

const CAUSE: Record<SupplyRouteReport["blockadeReason"], string> = {
  none: "",
  lord: " durch den Fürsten",
  enemy_hero: " durch feindlichen Helden",
  monster: " durch Ungeheuer",
  plundered: "",
};

/** Kurzer Satzteil für die Hinweiszeile: Zustand, Ursache und Ertrag. Leer, wenn alles läuft. */
export function supplyNote(rep: SupplyRouteReport): string {
  const trouble = troubleOf(rep);
  if (trouble === "none") return "";
  if (trouble === "threat") return `bedroht${CAUSE[rep.blockadeReason]}`;
  const state = trouble === "stopped" ? `blockiert${CAUSE[rep.blockadeReason]}` : `geplündert, noch ${rep.plunderCooldown} ${rep.plunderCooldown === 1 ? "Tag" : "Tage"}`;
  return `${state} · +${rep.effectiveYield} statt +${rep.potentialYield}`;
}

/** Bericht für das Feld unter dem Zeiger: eigene Mine oder dort sichtbarer Wagen. */
export function supplyAt(game: Game, x: number, y: number): SupplyRouteReport | null {
  for (const h of haulsOf(game)) {
    if (!h.own) continue;
    if (h.route.mineX === x && h.route.mineY === y) return h.rep;
    const p = along(h.route.path, h.stop);
    if (Math.round(p.x) === x && Math.round(p.y) === y) return h.rep;
  }
  return null;
}

function porter(ctx: CanvasRenderingContext2D, x: number, y: number, s: number, face: number, step: number, load: string | null, tunic: string) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s * face, s);
  ctx.fillStyle = "rgba(12, 9, 6, 0.4)";
  ctx.beginPath();
  ctx.ellipse(0, 0, 6, 2.6, 0, 0, Math.PI * 2);
  ctx.fill();
  const swing = Math.sin(step) * 3.2;
  ctx.lineCap = "round";
  ctx.strokeStyle = "#33251a";
  ctx.lineWidth = 2.3;
  ctx.beginPath();
  ctx.moveTo(0, -7);
  ctx.lineTo(swing, -0.4);
  ctx.moveTo(0, -7);
  ctx.lineTo(-swing, -0.4);
  ctx.stroke();
  ctx.translate(0, -Math.abs(Math.cos(step)) * 0.9);
  ctx.fillStyle = tunic;
  ctx.strokeStyle = "rgba(18, 12, 8, 0.75)";
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.moveTo(-3.6, -6);
  ctx.quadraticCurveTo(-3.8, -14, 0, -15);
  ctx.quadraticCurveTo(3.8, -14, 3.4, -6);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#d8a77c";
  ctx.beginPath();
  ctx.arc(0.8, -17.2, 2.7, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#4a3422";
  ctx.beginPath();
  ctx.arc(0.5, -18, 2.9, Math.PI * 0.95, Math.PI * 2.05);
  ctx.fill();
  if (load) {
    ctx.fillStyle = load;
    ctx.beginPath();
    ctx.ellipse(-4.2, -14.6, 4.1, 5, 0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}

/** Fahrspur und Träger; liegt unter Bäumen, Bauten und Figuren. */
export function drawSupplyGround(ctx: CanvasRenderingContext2D, game: Game, time: number, viewW: number, viewH: number, s: number, still: boolean, at: At) {
  for (const { route, own, trouble } of haulsOf(game)) {
    if (!own) continue;
    const pts = route.path.map((n) => ({ ...at(n.x, n.y), seen: explored(game, n.x, n.y) }));
    if (pts.every((p) => p.x < -60 || p.y < -60 || p.x > viewW + 60 || p.y > viewH + 60)) continue;
    const trace = (off: number) => {
      ctx.beginPath();
      for (let i = 1; i < pts.length; i++) {
        const a = pts[i - 1];
        const b = pts[i];
        if (!a.seen || !b.seen) continue;
        const c = pts[i + 1];
        if (i === 1 || !pts[i - 2].seen) ctx.moveTo((a.x + b.x) / 2, (a.y + b.y) / 2 + off);
        if (c?.seen) ctx.quadraticCurveTo(b.x, b.y + off, (b.x + c.x) / 2, (b.y + c.y) / 2 + off);
      }
    };
    const halted = trouble === "stopped" || trouble === "raided";
    ctx.save();
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    trace(0);
    ctx.strokeStyle = "rgba(88, 62, 36, 0.3)";
    ctx.lineWidth = 13 * s;
    ctx.stroke();
    ctx.strokeStyle = "rgba(44, 29, 17, 0.42)";
    ctx.lineWidth = 1.7 * s;
    for (const off of [-3.2 * s, 3.2 * s]) {
      trace(off);
      ctx.stroke();
    }
    if (halted) {
      trace(0);
      ctx.strokeStyle = "rgba(20, 6, 6, 0.55)";
      ctx.lineWidth = 6 * s;
      ctx.setLineDash([8 * s, 12 * s]);
      ctx.stroke();
      ctx.strokeStyle = trouble === "raided" ? "rgba(226, 118, 48, 0.9)" : "rgba(222, 58, 46, 0.92)";
      ctx.lineWidth = 3.4 * s;
      ctx.stroke();
    }
    ctx.restore();
    if (halted || s < 0.5) continue;
    const last = route.path.length - 1;
    const span = last - 1.2;
    if (span < 1.5) continue;
    const count = Math.min(4, 1 + Math.floor(last / 5));
    for (let k = 0; k < count; k++) {
      // Hin mit Last zur Stadt, leer zurück zur Mine.
      const lap = ((still ? 0 : (time / 1000) * 0.42) + (k * 2 * span) / count + route.mineX * 0.7) % (2 * span);
      const out = lap < span;
      const f = 0.6 + (out ? lap : 2 * span - lap);
      const tile = along(route.path, f);
      if (!explored(game, Math.round(tile.x), Math.round(tile.y))) continue;
      const p = at(tile.x, tile.y);
      if (p.x < -20 || p.y < -20 || p.x > viewW + 20 || p.y > viewH + 30) continue;
      const q = along(route.path, Math.min(last, f + 0.4));
      const right = at(q.x, q.y).x >= p.x === out;
      porter(ctx, p.x, p.y + (out ? 5 : -4) * s, s * 1.1, right ? 1 : -1, still ? 0.6 : time / 105 + k * 2, out ? CARGO[route.resource][0] : null, route.owner === 0 ? "#9c3a2c" : "#3d5f92");
    }
  }
}

function wheel(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, turn: number) {
  ctx.strokeStyle = "#1f140c";
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.ellipse(x, y, r * 0.86, r, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = "#a9753f";
  ctx.lineWidth = 1.7;
  ctx.stroke();
  ctx.beginPath();
  for (let i = 0; i < 4; i++) {
    const a = turn + (i * Math.PI) / 4;
    ctx.moveTo(x - Math.cos(a) * r * 0.8, y - Math.sin(a) * r * 0.9);
    ctx.lineTo(x + Math.cos(a) * r * 0.8, y + Math.sin(a) * r * 0.9);
  }
  ctx.lineWidth = 1.2;
  ctx.stroke();
}

const SPRITE_W = 116;
const SPRITE_H = 68;
const SPRITE_X = 48;
const SPRITE_Y = 56;
const SPRITE_SCALE = 3;
const FRAMES = 8;
const cartSprites = new Map<string, HTMLCanvasElement>();

/** Planwagen mit Zugpferd, Blick nach rechts, einmal je Fracht und Gangbild gemalt. Bild 0 steht still. */
function cartSprite(resource: SupplyRoute["resource"], raided: boolean, frame: number): HTMLCanvasElement | null {
  const key = `${resource}|${raided ? 1 : 0}|${frame}`;
  const hit = cartSprites.get(key);
  if (hit) return hit;
  const c = document.createElement("canvas");
  c.width = SPRITE_W * SPRITE_SCALE;
  c.height = SPRITE_H * SPRITE_SCALE;
  const ctx = c.getContext("2d");
  if (!ctx) return null;
  const [dark, light] = CARGO[resource];
  const gait = (frame / FRAMES) * Math.PI * 2;
  ctx.scale(SPRITE_SCALE, SPRITE_SCALE);
  ctx.translate(SPRITE_X, SPRITE_Y);
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  if (raided) {
    ctx.translate(0, -5);
    ctx.rotate(-0.32);
  } else {
    // Zugpferd
    const step = frame ? Math.sin(gait) * 4 : 0;
    ctx.save();
    ctx.translate(34, frame ? -Math.abs(Math.cos(gait)) * 1.2 : 0);
    ctx.strokeStyle = "#3b2516";
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (const [x, d] of [[-8, step], [-5, -step], [7, -step], [10, step]]) {
      ctx.moveTo(x, -13);
      ctx.lineTo(x + d, 0);
    }
    ctx.stroke();
    const coat = ctx.createLinearGradient(0, -28, 0, -8);
    coat.addColorStop(0, "#8f5f36");
    coat.addColorStop(1, "#3f2614");
    ctx.fillStyle = coat;
    ctx.strokeStyle = "#25160c";
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(-12, -20);
    ctx.quadraticCurveTo(-3, -26, 7, -23);
    ctx.quadraticCurveTo(12, -30, 15, -35);
    ctx.lineTo(18, -36);
    ctx.lineTo(25, -28);
    ctx.lineTo(22, -25);
    ctx.lineTo(17, -27);
    ctx.quadraticCurveTo(15, -17, 11, -12);
    ctx.quadraticCurveTo(0, -8, -11, -12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = "#24150b";
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(15, -35);
    ctx.quadraticCurveTo(9, -31, 6, -24);
    ctx.moveTo(-12, -19);
    ctx.quadraticCurveTo(-17, -15, -15, -8);
    ctx.stroke();
    ctx.restore();
    ctx.strokeStyle = "#5a3b20";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(14, -10);
    ctx.lineTo(42, -15);
    ctx.stroke();
  }
  // Ladefläche, Fracht, Plane
  wheel(ctx, 13, -8, 6.5, 0.3 + (frame * Math.PI) / 32);
  ctx.fillStyle = dark;
  ctx.strokeStyle = "rgba(20, 12, 6, 0.8)";
  ctx.lineWidth = 1;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.ellipse(6 + i * 4.2, -21 - (i % 2) * 2.5, 4.4, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  ctx.fillStyle = light;
  for (let i = 0; i < 4; i++) ctx.fillRect(5 + i * 4.2, -24 - (i % 2) * 2.5, 1.8, 1.6);
  const wood = ctx.createLinearGradient(0, -20, 0, -8);
  wood.addColorStop(0, "#7d5330");
  wood.addColorStop(1, "#38220f");
  ctx.fillStyle = wood;
  ctx.strokeStyle = "#1f140c";
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.moveTo(-21, -20);
  ctx.lineTo(23, -20);
  ctx.lineTo(20, -9);
  ctx.lineTo(-18, -9);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-19.5, -14.5);
  ctx.lineTo(21.5, -14.5);
  ctx.lineWidth = 0.8;
  ctx.stroke();
  const cloth = ctx.createLinearGradient(-20, -42, 4, -18);
  cloth.addColorStop(0, "#d9c8a2");
  cloth.addColorStop(1, "#7d6641");
  ctx.fillStyle = cloth;
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.moveTo(-22, -20);
  ctx.bezierCurveTo(-25, -44, 5, -44, 5, -20);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = "rgba(84, 62, 36, 0.55)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(-14, -20);
  ctx.quadraticCurveTo(-15, -34, -10, -38);
  ctx.moveTo(-5, -20);
  ctx.quadraticCurveTo(-5, -34, -7, -38);
  ctx.stroke();
  wheel(ctx, -11, -7, 8, 0.6 + (frame * Math.PI) / 32);
  // Pinselstruktur und Licht von links oben, damit der Wagen zu den gemalten Figuren passt.
  ctx.setTransform(SPRITE_SCALE, 0, 0, SPRITE_SCALE, 0, 0);
  ctx.globalCompositeOperation = "source-atop";
  ctx.lineCap = "round";
  for (let i = 0; i < 620; i++) {
    const x = (i * 61.803) % SPRITE_W;
    const y = (i * 38.197 + ((i * i) % 17)) % SPRITE_H;
    ctx.strokeStyle = i % 3 === 0 ? "rgba(255, 226, 170, 0.13)" : "rgba(22, 12, 6, 0.17)";
    ctx.lineWidth = 0.5 + (i % 4) * 0.25;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 2 + (i % 5), y + ((i % 7) - 3) * 0.6);
    ctx.stroke();
  }
  const sun = ctx.createLinearGradient(20, 6, 70, SPRITE_H);
  sun.addColorStop(0, "rgba(255, 224, 160, 0.16)");
  sun.addColorStop(0.45, "rgba(60, 34, 16, 0.12)");
  sun.addColorStop(1, "rgba(14, 7, 4, 0.55)");
  ctx.fillStyle = sun;
  ctx.fillRect(0, 0, SPRITE_W, SPRITE_H);
  cartSprites.set(key, c);
  return c;
}

/** Wagen an seinem Platz; Fußpunkt unter der Ladefläche. */
export function drawCart(ctx: CanvasRenderingContext2D, cart: Cart, time: number, s: number, still: boolean, at: At) {
  const { haul, slot } = cart;
  const p = at(cart.x, cart.y);
  const sx = cart.dx - cart.dy;
  const down = cart.dx + cart.dy >= 0 ? 1 : -1;
  const raided = haul.trouble === "raided";
  const img = cartSprite(haul.route.resource, raided, cart.rolling && !still ? 1 + (Math.floor(time / 90) % (FRAMES - 1)) : 0);
  ctx.save();
  ctx.translate(p.x + slot * 16 * s, p.y - slot * 9 * s);
  ctx.scale(sx >= 0 ? s : -s, s);
  ctx.fillStyle = "rgba(12, 9, 6, 0.42)";
  ctx.beginPath();
  ctx.ellipse(8, 1, raided ? 24 : 40, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  // Leichte Schräge in Fahrtrichtung, passend zur Kartenansicht.
  ctx.transform(1, 0.2 * down, 0, 1, 0, 0);
  if (img) ctx.drawImage(img, -SPRITE_X, -SPRITE_Y, SPRITE_W, SPRITE_H);
  // Wimpel in der Farbe des Besitzers
  const wave = still ? 0 : Math.sin(time / 230 + cart.x) * 2;
  ctx.strokeStyle = "#3a2615";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(-20, -20);
  ctx.lineTo(-20, -52);
  ctx.stroke();
  ctx.fillStyle = haul.route.owner === 0 ? "#c4302b" : "#2f6fc0";
  ctx.beginPath();
  ctx.moveTo(-20, -52);
  ctx.quadraticCurveTo(-28, -51 + wave, -35, -47 + wave);
  ctx.quadraticCurveTo(-28, -45 + wave, -20, -43);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  if (raided) {
    for (let i = 0; i < 4; i++) {
      const u = still ? i / 4 : (time / 2600 + i / 4) % 1;
      ctx.fillStyle = `rgba(58, 52, 50, ${(0.42 * (1 - u)).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(p.x + (Math.sin(u * 5 + i) * 5 + u * 9) * s, p.y - (18 + u * 46) * s, (4 + u * 9) * s, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

/** Warnschild über dem Wagen; liegt über allem, damit kein Baum es verdeckt. */
export function drawSupplySigns(ctx: CanvasRenderingContext2D, game: Game, carts: Map<number, Cart[]>, time: number, s: number, still: boolean, at: At) {
  for (const [key, row] of carts) {
    if (!explored(game, key % game.w, Math.floor(key / game.w))) continue;
    for (const c of row) {
      if (!c.haul.own || c.haul.trouble === "none") continue;
      const p = at(c.x, c.y);
      const threat = c.haul.trouble === "threat";
      const k = Math.max(0.75, s);
      ctx.save();
      ctx.translate(p.x + c.slot * 16 * s, p.y - (62 + c.slot * 9) * s - (still ? 0 : Math.abs(Math.sin(time / 420)) * 4 * k));
      ctx.scale(k, k);
      ctx.beginPath();
      ctx.moveTo(0, -17);
      ctx.lineTo(13, -13);
      ctx.quadraticCurveTo(13, 5, 0, 14);
      ctx.quadraticCurveTo(-13, 5, -13, -13);
      ctx.closePath();
      ctx.fillStyle = threat ? "#c98a1e" : c.haul.trouble === "raided" ? "#a4481c" : "#a81f22";
      ctx.fill();
      ctx.strokeStyle = "#170b06";
      ctx.lineWidth = 4;
      ctx.stroke();
      ctx.strokeStyle = "#f0cf86";
      ctx.lineWidth = 1.8;
      ctx.stroke();
      ctx.fillStyle = "#fff4d8";
      ctx.beginPath();
      ctx.moveTo(-2.6, -10.5);
      ctx.lineTo(2.6, -10.5);
      ctx.lineTo(1.5, 1);
      ctx.lineTo(-1.5, 1);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.arc(0, 5, 2.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }
}
