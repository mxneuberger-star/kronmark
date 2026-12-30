#!/usr/bin/env python3
"""Baut die Bilder der Stadtansicht aus vorhandenem Projektmaterial (fester Seed, kein Netz).

Aufruf: python3 -I scripts/build-town-scene.py <Ordner mit den Original-Gebaeuden 512x384> <Projektwurzel>
Ergebnis: public/game/town-scene.webp, public/game/buildings/<id>.webp (640x432 mit Bodenschatten),
          public/game/buildings/<id>-licht.webp (Leuchtebene) und Klickflaechen auf der Konsole.
Quellen: combat-bg-ashfog.jpg (Himmel), CC0-Texturen in public/game/pbr und public/game/3d/textures.
"""
import json, sys
import numpy as np
from PIL import Image
from scipy import ndimage as nd

SRC, ROOT = sys.argv[1], sys.argv[2]
G = ROOT + "/public/game/"
W, H = 2280, 1080   # Bauplaetze liegen links von x=1450, rechts sitzt das Baumenue
HOR, B, K, CX = -400.0, 1100.0, 2630.0, 860.0   # Fluchtlinie, Bildfuss, Tiefenmass, Bildmitte
rng = np.random.default_rng(42)

# id: Fusspunkt x/y und Breite im 2280x1080-Bild, Gelaendehoehe, Dunst
PLOTS = {
    "watch":    (196, 470, 196, 150, .20), "citadel": (560, 432, 430, 215, .20),
    "spire":    (912, 452, 156, 165, .18), "foundry": (1212, 486, 272, 150, .16),
    "barracks": (226, 700, 340, 60, .07),  "hall":    (640, 704, 384, 70, .06),
    "stable":   (1000, 668, 262, 70, .08), "sawmill": (1268, 744, 306, 45, .05),
    "range":    (330, 884, 292, 10, .02),  "market":  (752, 1000, 372, 0, 0), "silo": (1150, 1010, 300, 0, 0),
}
CW = dict(barracks=433, citadel=471, foundry=365, hall=428, market=409, range=360, sawmill=371, silo=376, spire=198, stable=345, watch=273)

def img(p): return np.asarray(Image.open(p).convert("RGB")).astype(np.float32) / 255
def smooth(a, lo, hi):
    t = np.clip((a - lo) / (hi - lo), 0, 1); return t * t * (3 - 2 * t)
def fbm(shape, cell, octaves=5):
    out = np.zeros(shape, np.float32); amp = 1.0; tot = 0
    for _ in range(octaves):
        g = rng.random((int(shape[0] / cell) + 4, int(shape[1] / cell) + 4)).astype(np.float32)
        yy, xx = np.mgrid[0:shape[0], 0:shape[1]].astype(np.float32) / cell
        out += amp * nd.map_coordinates(g, [yy + 1, xx + 1], order=3, mode="nearest"); tot += amp
        amp *= .5; cell = max(cell / 2, 1.5)
    return out / tot
def depth_of(sy, h):
    s = (sy - HOR) / (B - HOR - h); return s, K * (1 / s - 1)

# ---------- Hoehenfeld (Weltraster, 2 Einheiten je Zelle) ----------
ST = 2.0; X0 = -2000.0; NX, NY = 2650, 1500
X, Y = np.meshgrid(X0 + np.arange(NX) * ST, np.arange(NY) * ST - 100)
n1, n2, n3 = fbm(X.shape, 170), fbm(X.shape, 60), fbm(X.shape, 14, 3)
edge = (n1 - .5) * 520 + (n2 - .5) * 130
h = 58 * smooth(Y + edge, 640, 730) + 92 * smooth(Y + edge * .8, 1330, 1440)
h += (n1 - .5) * 34 + (n2 - .5) * 16

def seg(px, py, qx, qy):
    dx, dy = qx - px, qy - py
    t = np.clip(((X - px) * dx + (Y - py) * dy) / (dx * dx + dy * dy + 1e-6), 0, 1)
    return np.hypot(X - px - t * dx, Y - py - t * dy), t

pads = {}
for k, (fx, fy, w, hh, _) in PLOTS.items():
    s, y = depth_of(fy - .2 * w, hh); pads[k] = ((fx - CX) / s, y, .5 * w / s, hh)
for k, (px, py, r, hh) in pads.items():
    d = np.hypot(X - px, (Y - py)) + (n2 - .5) * 60
    m = 1 - smooth(d, r * 1.02, r * (1.5 if k == "citadel" else 1.34))
    h = h * (1 - m) + hh * m

# ---------- Wege: Bildpunkte mit Hoehe ----------
def P(sx, sy, hh):
    s, y = depth_of(sy, hh); return ((sx - CX) / s, y, hh)
plaza = P(850, 800, 28)
ROADS = [
    (62, [P(985, 1120, 0), P(955, 1010, 0), P(905, 900, 8), plaza]),
    (50, [plaza, P(700, 745, 50), P(640, 700, 70)]),
    (50, [plaza, P(560, 800, 32), P(400, 790, 32), P(280, 715, 56)]),
    (46, [P(480, 800, 32), P(400, 880, 10)]),
    (50, [plaza, P(890, 700, 62), P(1000, 676, 70), P(1130, 690, 60), P(1230, 752, 45), P(1150, 850, 20), P(960, 880, 8)]),
    (42, [P(890, 700, 62), P(850, 590, 90), P(800, 490, 150), P(900, 462, 165)]),
    (42, [P(800, 490, 150), P(690, 470, 170), P(600, 440, 212)]),
    (38, [P(900, 462, 165), P(1050, 480, 152), P(1190, 492, 150)]),
    (38, [P(690, 470, 170), P(450, 492, 148), P(230, 480, 150)]),
    (54, [P(1230, 752, 45), P(1440, 800, 26), P(1600, 860, 10), P(1780, 960, 0), P(2050, 1080, 0)]),
    (36, [P(960, 1000, 0), P(1120, 1015, 0)]), (36, [P(950, 1010, 0), P(790, 1008, 0)]),
]
road = np.zeros_like(h); num = np.zeros_like(h); den = np.full_like(h, 1e-4)
wob = (n2 - .5) * 34 + (n3 - .5) * 10
for wid, pts in ROADS:
    for a, b in zip(pts, pts[1:]):
        d, t = seg(a[0], a[1], b[0], b[1]); d = d + wob
        m = 1 - smooth(d, wid * .72, wid * 1.0); road = np.maximum(road, m)
        wgt = (1 - smooth(d, wid, wid * 2.6)) ** 2
        num += wgt * (a[2] + (b[2] - a[2]) * t); den += wgt
pr = np.hypot((X - plaza[0]) / 1.25, Y - plaza[1]) + wob
road = np.maximum(road, 1 - smooth(pr, 150, 172))
wg = np.clip(den, 0, 1); h = h * (1 - wg) + (num / den) * wg

# ---------- Fundamente (niedrige Mauerreste) ----------
stone = np.zeros_like(h)
for k, (px, py, r, hh) in pads.items():
    dx, dy = X - px, Y - py
    q = np.hypot(dx, dy) * 1.12 if k in ("spire", "silo", "citadel") else np.abs(dx) + np.abs(dy)
    R = r * .74
    gap = np.abs(dx + dy * .2) < r * .13
    ring = (np.abs(q - R) < 9) & ~(gap & (dy < 0))
    if k in ("hall", "barracks", "market"): ring |= (np.abs(dx - dy) < 9) & (q < R)
    ring &= n3 + .55 * n2 > .62
    for _ in range(5):   # gestapelte Quader auf der Baustelle
        t_, rr = rng.uniform(0, 2 * np.pi), rng.uniform(.15, .55) * R
        ux, uy = X - px - np.cos(t_) * rr, Y - py - np.sin(t_) * rr
        ring |= (np.abs(ux + uy) < rng.uniform(9, 17)) & (np.abs(ux - uy) < rng.uniform(9, 22))
    m = nd.gaussian_filter(ring.astype(np.float32), .8)
    h += m * (13 + 12 * (n2 - .5)); stone = np.maximum(stone, m)
    m2 = 1 - smooth(q + wob, R * .95, R * 1.12)
    road = np.maximum(road, m2 * .34)

# ---------- Ringmauer mit Tuermen ----------
wall = np.zeros_like(h)
WL = [P(-260, 372, 150), P(60, 346, 160), P(330, 330, 168), P(780, 330, 172), P(1090, 352, 168), P(1370, 384, 152),
      P(1520, 470, 120), P(1610, 600, 78), P(1690, 760, 30)]
for a, b in zip(WL, WL[1:]):
    d, t = seg(a[0], a[1], b[0], b[1]); L = np.hypot(b[0] - a[0], b[1] - a[1])
    top = a[2] + (b[2] - a[2]) * t + 92 + 13 * (np.mod(t * L, 40) < 22)
    m = d < 15; h = np.where(m, np.maximum(h, top), h); wall = np.maximum(wall, m)
for a in WL[1:]:
    d = np.hypot(X - a[0], Y - a[1]); ang = np.arctan2(Y - a[1], X - a[0])
    top = a[2] + 150 + 14 * (np.mod(ang * 8 / np.pi, 1) < .55) * (d > 28)
    m = d < 42; h = np.where(m, np.maximum(h, top), h); wall = np.maximum(wall, m)

WL2 = [P(1668, 1000, 0), P(1735, 1150, 0)]
for a, b in zip(WL2, WL2[1:]):
    d, t = seg(a[0], a[1], b[0], b[1]); L = np.hypot(b[0] - a[0], b[1] - a[1])
    m = d < 15; h = np.where(m, np.maximum(h, 92 + 13 * (np.mod(t * L, 40) < 22)), h); wall = np.maximum(wall, m)
d = np.hypot(X - WL2[0][0], Y - WL2[0][1]); m = d < 42
h = np.where(m, np.maximum(h, 150), h); wall = np.maximum(wall, m)

# Hinter der Mauer faellt das Land ab, damit die Ferne sichtbar bleibt
back = np.interp(X[0], [p_[0] for p_ in WL[:6]], [p_[1] for p_ in WL[:6]])[None, :]
h -= 620 * smooth(Y - back, 60, 520) * (wall < .5)

# ---------- Wohnhaeuser: feste Bebauung ohne Spielfunktion, deutlich kleiner als die Bauplaetze ----------
house = np.zeros_like(h); eave = np.zeros_like(h); base_h = np.zeros_like(h); hid = np.zeros_like(h); placed = []
rd = nd.distance_transform_edt(road < .5) * ST; wd = nd.distance_transform_edt(wall < .5) * ST
gyy, gxx = np.gradient(nd.gaussian_filter(h, 6), ST); slope = np.hypot(gxx, gyy)
for _ in range(60000):
    if len(placed) >= 72: break
    j, i = int(rng.integers(20, NY - 20)), int(rng.integers(20, NX - 20)); x, y = X[j, i], Y[j, i]
    s = K / (K + y); sx, sy_ = CX + x * s, HOR + (B - HOR) * s - h[j, i] * s
    if not (-20 < sx < (1500 if len(placed) < 56 else 2280) and 300 < sy_ < 1060) or y > np.interp(x, [p_[0] for p_ in WL[:6]], [p_[1] for p_ in WL[:6]]) - 50: continue
    a_, b_ = float(rng.uniform(25, 36)), float(rng.uniform(34, 52)); near = rd[j, i]
    if near < 48 or near > (330 if sy_ < 480 else 230) or wd[j, i] < 60 or slope[j, i] > .40: continue
    if any(np.hypot(x - px, y - py) < r * 1.0 + 38 for px, py, r, _ in pads.values()): continue
    if any(abs(sx - fx) < w * .5 + 48 * s and fy - 60 < sy_ < fy + 100 * s for fx, fy, w, _, _ in PLOTS.values()): continue
    if any(np.hypot(x - q[0], y - q[1]) < 84 for q in placed): continue
    placed.append((x, y)); th = (np.pi / 4 if rng.random() < .5 else -np.pi / 4) + rng.normal(0, .12)
    u = (X - x) * np.cos(th) + (Y - y) * np.sin(th); v = -(X - x) * np.sin(th) + (Y - y) * np.cos(th)
    m = (np.abs(u) < b_) & (np.abs(v) < a_); hb = float(h[m].min()); wh = float(rng.uniform(34, 50))
    pitch = float(rng.uniform(.95, 1.25)); top = hb + wh + pitch * (a_ - np.abs(v)); body = (np.abs(u) < b_ - 5) & (np.abs(v) < a_ - 4)
    h = np.where(m, top, h); house[m] = 1; eave[m] = hb + wh + 3; base_h[m] = hb; hid[m] = len(placed)
    ch = (np.abs(u - b_ * .5) < 5) & (np.abs(v - 7) < 5); h = np.where(ch, hb + wh + pitch * a_ + 15, h)
road = np.maximum(road, .55 * (1 - smooth(nd.distance_transform_edt(house < .5) * ST, 8, 34)) * (house < .5))

# Findlinge abseits der Wege
free = (road < .02) & (wall < .5) & (house < .5)
for px, py, r, hh in pads.values(): free &= np.hypot(X - px, Y - py) > r * 1.1
ys, xs = np.nonzero(free[::7, ::7]); pick = rng.permutation(len(ys))[:330]
for i in pick:
    cy, cx = ys[i] * 7, xs[i] * 7; r = int(rng.integers(4, 15) * (1.7 if rng.random() < .1 else 1))
    a, b_, c, d_ = max(cy - r, 0), min(cy + r, NY), max(cx - r, 0), min(cx + r, NX)
    yy, xx = np.mgrid[a:b_, c:d_]
    q = 1 - (((yy - cy) / r) ** 2 + ((xx - cx) / r) ** 2) * (.75 + n3[a:b_, c:d_] * .7)
    bump = np.sqrt(np.clip(q, 0, 1)); h[a:b_, c:d_] += bump * r * ST * .62
    stone[a:b_, c:d_] = np.maximum(stone[a:b_, c:d_], bump > .05)
h += (n3 - .5) * 6 * (1 - wall) * (1 - .8 * house)

# ---------- Licht: kuehl von hinten links, Schlagschatten, Verschattung ----------
gy, gx = np.gradient(h, ST); nl = np.sqrt(gx * gx + gy * gy + 1)
lx, ly, lz = -.62, .30, .72
lamb = np.clip((-gx * lx - gy * ly + lz) / nl / np.sqrt(lx * lx + ly * ly + lz * lz), 0, 1)
sh = np.zeros_like(h)
for k in range(1, 46):
    dd = k * 3
    q = nd.shift(h, (int(dd * ly / -.69), int(dd * -lx / .69)), order=0, mode="nearest") if False else np.roll(np.roll(h, int(round(dd * .90)), 1), -int(round(dd * .43)), 0)
    sh = np.maximum(sh, smooth(q - dd * ST * 1.05 - h, 0, 8))
sh = nd.gaussian_filter(sh, 1.6)
ao = np.clip((nd.gaussian_filter(h, 14) - h) / 34, -0.5, 1)

# ---------- Darstellung: Spalte fuer Spalte von vorn nach hinten ----------
S = K / (K + (np.arange(NY) * ST - 100)); sc = np.arange(W) + .5
wx = (sc[None, :] - CX) / S[:, None]; ci = (wx - X0) / ST; rj = np.repeat(np.arange(NY, dtype=np.float32)[:, None], W, 1)
hs = nd.map_coordinates(h, [rj, ci], order=1, mode="nearest")
sy = HOR + (B - HOR) * S[:, None] - hs * S[:, None]
m = np.minimum.accumulate(sy, 0)
J = np.full((H, W), -1.0, np.float32); HH = np.zeros((H, W), np.float32)
rows = np.arange(H) + .5
for c in range(W):
    j = np.searchsorted(-m[:, c], -rows, side="left"); ok = (j > 0) & (j < NY); jj = np.clip(j, 1, NY - 1)
    a, b = m[jj - 1, c], sy[jj, c]; f = np.clip((a - rows) / np.maximum(a - b, 1e-3), 0, 1)
    J[ok, c] = (jj - 1 + f)[ok]; HH[ok, c] = (hs[jj - 1, c] * (1 - f) + hs[jj, c] * f)[ok]
vis = J >= 0; J = np.clip(J, 0, NY - 1)
s_px = K / (K + J * ST - 100); xw = (sc[None, :] - CX) / s_px; yw = J * ST - 100
smp = lambda a: nd.map_coordinates(a.astype(np.float32), [J, (xw - X0) / ST], order=1, mode="nearest")
def tex(t, u, v, size):
    n = t.shape[0]; uu, vv = np.mod(u / size, 1) * n, np.mod(v / size, 1) * n
    return np.stack([nd.map_coordinates(t[..., i], [vv, uu], order=1, mode="wrap") for i in range(3)], -1)
T = {k: nd.zoom(img(G + v), (512 / Image.open(G + v).size[0],) * 2 + (1,), order=1) for k, v in dict(
    grass="pbr/forest_grass/albedo.webp", cob="pbr/cobblestone/albedo.webp", peb="pbr/ruined_cobble.webp",
    cliff="pbr/basalt_cliff/albedo.webp", rock="3d/textures/rock_diff.webp", brick="pbr/sandstone/albedo.webp").items()}
def tint(t, col, sat=.35, con=1.0):
    g = t.mean(-1, keepdims=True); g = (g - g.mean()) * con / max(g.mean(), .05) + 1
    base = t / max(t.mean(), .05); return np.clip((base * sat + g * (1 - sat)) * np.array(col, np.float32), 0, 1.4)
steep = smooth(1 - 1 / smp(nl), .10, .34)[..., None]
wob2 = smp(n2)[..., None]; patch = smooth(smp(n1) + (smp(n2) - .5) * .7, .42, .62)[..., None]
hm = nd.maximum_filter(house, 3)
R_ = smp(road)[..., None]; W_ = smp(wall)[..., None]; St = np.clip(smp(stone)[..., None], 0, 1)
earth = tint(tex(T["peb"], xw, yw, 420), (.232, .200, .182), .35, .7)
moss = tint(tex(T["grass"], xw, yw, 380), (.150, .158, .125), .32, 1.0)
col = earth * (1 - patch) + moss * patch
cob = tint(tex(T["cob"], xw, yw * 1.02, 190), (.272, .248, .238), .22, .95)
col = col * (1 - R_) + cob * R_
cl = tint(tex(T["rock"], xw + yw * .35, HH * 1.3, 330), (.225, .20, .205), .3, 1.5)
col = col * (1 - steep) + cl * steep
bs = tint(tex(T["brick"], xw + yw, HH, 120), (.27, .25, .255), .3, 1.2)
col = col * (1 - W_) + bs * W_; col = col * (1 - St) + tint(tex(T["cliff"], xw, yw + HH, 160), (.30, .275, .265), .3, 1.2) * St
near_ = lambda a: nd.map_coordinates(nd.maximum_filter(a, 3).astype(np.float32), [J, (xw - X0) / ST], order=0, mode="nearest")
Hm, Ev, Hb, Id = smp(hm)[..., None], near_(eave), near_(base_h), near_(hid)
rnd = np.mod(np.sin(Id * 12.9898) * 43758.5, 1)
isw = (HH < Ev - 1)
ua = xw + yw * .6
tile = .80 + .32 * (np.mod(HH / 6.5, 1) > .28) * (.8 + .35 * np.mod(np.sin(np.floor(HH / 6.5) * 7.1 + np.floor(ua / 8 + .5 * np.mod(np.floor(HH / 6.5), 2)) * 3.7) * 91.7, 1))
roof = (np.array([.165, .165, .195])[None, None] * (1 - rnd[..., None]) + np.array([.235, .165, .140])[None, None] * rnd[..., None]) * tile[..., None]
timber = (np.mod(ua / 17, 1) < .17) | (np.mod((HH - Hb) / 21, 1) < .16)
plaster = np.where(timber[..., None], np.array([.10, .08, .075]), np.array([.30, .265, .235]) * (.85 + .3 * wob2))
hcol = np.where(isw[..., None], plaster, roof); col = col * (1 - Hm) + hcol * Hm
wx_ = np.mod(ua / 17, 1); wy_ = (HH - Hb) / 21
lit = (Hm[..., 0] > .6) & isw & (wx_ > .40) & (wx_ < .74) & (np.mod(wy_, 1) > .32) & (np.mod(wy_, 1) < .82) & (np.mod(np.sin(np.floor(ua / 17) * 5.3 + np.floor(wy_) * 9.1 + Id) * 917.3, 1) > .62)
L = smp(lamb)[..., None]; S_ = smp(sh)[..., None]; A = smp(ao)[..., None]
light = np.array([.56, .59, .72]) * (1 - .55 * np.clip(A, 0, 1)) + np.array([1.14, 1.06, 1.00]) * L * (1 - .8 * S_)
col = col * light * (.82 + .36 * wob2)
win = nd.gaussian_filter(lit.astype(np.float32), .6)[..., None]
halo = nd.gaussian_filter(lit.astype(np.float32), 7)[..., None]
col = col * (1 - win) + np.array([.80, .44, .16]) * win + np.array([.60, .28, .09]) * np.clip(halo * 1.1, 0, .30)
# warmer Lichtsee auf dem Platz, damit der Blick zur Mitte geht
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
pool = np.exp(-(((xx - 850) / 420) ** 2 + ((yy - 790) / 190) ** 2))[..., None]
col *= 1 + pool * np.array([.20, .15, .08])

# Himmel und ferne Silhouetten aus dem vorhandenen Gemaelde
sky = Image.open(G + "combat-bg-ashfog.jpg").convert("RGB").resize((W, 1282), Image.LANCZOS)
sky = np.asarray(sky).astype(np.float32) / 255; sky = sky[190:190 + H]
hz = np.array([.335, .275, .30]); fog = smooth(yw, 700, 2700)[..., None] * .46
col = col * (1 - fog) + hz * fog
out = np.where(vis[..., None], col, sky * 1.12)
g = 1 - np.clip(np.abs(yy - 318) / 90, 0, 1)[..., None]; out = np.where(vis[..., None], out, out * (1 - g * .35) + hz * g * .35)

# ---------- Malerisch glaetten (Kuwahara), feine Struktur zurueckgeben ----------
def kuwahara(a, r):
    l = a.mean(-1); q = 2 * r + 1; best = None
    mean = np.stack([nd.uniform_filter(a[..., i], q) for i in range(3)], -1)
    var = nd.uniform_filter(l * l, q) - nd.uniform_filter(l, q) ** 2
    bv = np.full(l.shape, 9.0); res = a.copy()
    for dy in (-r, r):
        for dx in (-r, r):
            v = np.roll(var, (dy, dx), (0, 1)); mm = np.roll(mean, (dy, dx), (0, 1)); t = v < bv
            bv = np.where(t, v, bv); res = np.where(t[..., None], mm, res)
    return res
p = kuwahara(out.astype(np.float32), 2); p = np.stack([nd.gaussian_filter(p[..., i], .8) for i in range(3)], -1)
out = np.where(vis[..., None], p * .62 + out * .38, out)
# Kahle Baeume, gemalt mit verjuengten Strichen; nie vor einem Bauplatz
from PIL import ImageDraw
layer = Image.new("RGBA", (W * 2, H * 2), (0, 0, 0, 0)); dr = ImageDraw.Draw(layer)
def branch(x, y, ang, ln, wd_, c, n):
    if n == 0 or ln < 2: return
    x2, y2 = x + np.cos(ang) * ln, y - np.sin(ang) * ln
    dr.line([(x, y), (x2, y2)], fill=c, width=max(1, int(round(wd_)))); dr.ellipse([x2 - wd_ / 2, y2 - wd_ / 2, x2 + wd_ / 2, y2 + wd_ / 2], fill=c)
    for _ in range(int(rng.integers(2, 4))): branch(x2, y2, ang + rng.normal(0, .46), ln * rng.uniform(.62, .86), wd_ * .66, c, n - 1)
house_px, road_px, wall_px = smp(hm), smp(road), smp(nd.maximum_filter(wall, 5)); trees = []
for _ in range(9000):
    if len(trees) >= 46: break
    tx, ty = int(rng.integers(10, W - 10)), int(rng.integers(330, H - 6)); s = s_px[ty, tx]; ht = 105 * s * rng.uniform(.8, 1.25)
    if not vis[ty, tx] or house_px[ty, tx] > .01 or road_px[ty, tx] > .05 or wall_px[ty, tx] > .01 or steep[ty, tx, 0] > .4: continue
    if any(abs(tx - fx) < w * .5 + 34 and fy - w * 1.05 < ty < fy + ht + 12 for fx, fy, w, _, _ in PLOTS.values()): continue
    if any(abs(tx - q[0]) < 46 and abs(ty - q[1]) < 34 for q in trees) : continue
    trees.append((tx, ty, ht, float(fog[ty, tx, 0])))
for tx, ty, ht, f in sorted(trees, key=lambda q: q[1]):
    c = tuple(int(255 * q) for q in np.array([.105, .082, .080]) * (1 - f) + hz * f) + (255,)
    dr.ellipse([2 * tx - ht * .2, 2 * ty - ht * .06, 2 * tx + ht * .75, 2 * ty + ht * .10], fill=(8, 6, 12, 70))
    branch(2 * tx, 2 * ty, np.pi / 2 + rng.normal(0, .1), ht * .52, ht * .10, c, 6)
la = np.asarray(layer.resize((W, H), Image.LANCZOS)).astype(np.float32) / 255
out = out * (1 - la[..., 3:]) + la[..., :3] * la[..., 3:]
vg = 1 - .34 * smooth(np.hypot((xx - 860) / 1250, (yy - 600) / 800), .55, 1.15)[..., None]
out = np.clip(out * vg, 0, 1) ** .94
Image.fromarray((out * 255).astype(np.uint8)).save(G + "town-scene.webp", quality=80, method=6)

# ---------- Gebaeude: Freistellreste weg, Dunst, Boden- und Schlagschatten, Leuchtebene ----------
OX, OY, CWID, CHEI = 32, 24, 640, 432
SMOKE = dict(barracks=[(150, 0, 225, 40), (300, 30, 335, 78)], sawmill=[(300, 0, 400, 42)])
hull = {}
for k, (_, _, w, _, haze) in PLOTS.items():
    a = np.asarray(Image.open(f"{SRC}/{k}.webp").convert("RGBA")).astype(np.float32) / 255
    rgb, al = a[..., :3].copy(), a[..., 3].copy()
    mx, mn = rgb.max(-1), rgb.min(-1)
    white = (mn > .62) & (mx - mn < .16) & (al > .05)
    lab, n = nd.label(white, np.ones((3, 3)))
    big = np.isin(lab, 1 + np.nonzero(nd.sum(white, lab, range(1, n + 1)) >= 7)[0])
    kill = nd.gaussian_filter(nd.binary_dilation(big, iterations=2).astype(np.float32), .7)
    al *= 1 - np.clip(kill * 1.25, 0, 1)
    for x0, y0, x1, y1 in SMOKE.get(k, []):
        r = np.zeros_like(al, bool); r[y0:y1, x0:x1] = True
        al[nd.binary_dilation(r & (mx - mn < .07) & (mx > .27), iterations=2) & r] = 0
    # Helle Saeume an halb durchsichtigen Raendern abdunkeln
    core = nd.binary_erosion(al > .9, iterations=2); idx = nd.distance_transform_edt(~core, return_indices=True)[1]
    fr = ~core & (rgb.mean(-1) > rgb[idx[0], idx[1]].mean(-1) + .22) & (mx - mn < .2); rgb[fr] = rgb[idx[0], idx[1]][fr]
    v = rgb.max(-1); warm = (rgb[..., 0] > 1.5 * rgb[..., 2] + .05) & (v > .5)
    cold = ((rgb[..., 2] > rgb[..., 0] * 1.25) & (v > .62)) if k in ("spire", "silo") else np.zeros_like(warm)
    e = np.clip((v - .42) * 2.4, 0, 1) * (warm | cold) * al
    lum = rgb.mean(-1, keepdims=True)
    rgb = np.clip((lum + (rgb - lum) * .92), 0, 1) ** .80
    hh_, ww_ = al.shape; vy = np.linspace(1, 0, hh_)[:, None, None]
    rgb = rgb * (np.array([1.04, 1.01, 1.08]) * vy + np.array([1.06, .98, .92]) * (1 - vy))
    hzb = haze * (1.15 - .35 * vy); rgb = np.clip(rgb * (1 - hzb) + hz * hzb, 0, 1)
    C = np.zeros((CHEI, CWID, 4), np.float32); C[OY:OY + hh_, OX:OX + ww_, :3] = rgb; C[OY:OY + hh_, OX:OX + ww_, 3] = al
    A0 = C[..., 3]; yb = 368 + OY - .20 * CW[k]
    # Schlagschatten nach rechts: Zielpunkt (x,y) kommt aus (x - .5*z, yb - z)
    Yc, Xc = np.mgrid[0:CHEI, 0:CWID].astype(np.float32); z = (yb + 34 - Yc) / .20
    cast = nd.map_coordinates(A0, [yb - z, Xc - .52 * z], order=1, cval=0) * (z > 0)
    low = A0 * smooth(Yc, yb - 60, yb); cont = np.zeros_like(A0)
    for d_ in (2, 5, 9): cont = np.maximum(cont, np.roll(np.roll(low, d_, 0), d_ // 2, 1))
    shd = np.maximum(nd.gaussian_filter(cast, 5) * .50, nd.gaussian_filter(cont, 5) * .72)
    fade = np.clip(np.minimum((CWID - 1 - Xc) / 24, (CHEI - 1 - Yc) / 10), 0, 1); shd *= fade
    oa = A0 + shd * (1 - A0); o3 = (C[..., :3] * A0[..., None] + np.array([.035, .028, .045]) * (shd * (1 - A0))[..., None]) / np.maximum(oa, 1e-4)[..., None]
    Image.fromarray((np.clip(np.dstack([o3, oa]), 0, 1) * 255).astype(np.uint8)).save(f"{G}buildings/{k}.webp", quality=84, method=6)
    # Leuchtebene in halber Groesse: Fenster plus Schein
    E = np.zeros((CHEI, CWID, 3), np.float32); src = a[..., :3]
    E[OY:OY + hh_, OX:OX + ww_] = src * e[..., None]
    bl = sum(nd.gaussian_filter(E, (r, r, 0)) * q for r, q in ((1.2, .55), (6, 1.0), (18, 1.7)))
    ga = np.clip(bl.max(-1) * 1.0, 0, .62); gc = bl / np.maximum(bl.max(-1, keepdims=True), 1e-4)
    Image.fromarray((np.dstack([np.clip(gc, 0, 1), ga]) * 255).astype(np.uint8)).resize((CWID // 2, CHEI // 2), Image.LANCZOS).save(f"{G}buildings/{k}-licht.webp", quality=55, method=6)
    # Klickflaeche: Umriss aus linker und rechter Kante je Hoehenband
    solid = nd.binary_opening(A0 > .5, iterations=2); ys_ = np.nonzero(solid.any(1))[0]; L_, Rr = [], []
    for y in np.linspace(ys_[0], ys_[-1], 9):
        band = solid[max(int(y) - 12, 0):int(y) + 13]; xs_ = np.nonzero(band.any(0))[0]
        L_.append((xs_[0], y)); Rr.append((xs_[-1], y))
    hull[k] = " ".join(f"{100 * x / CWID:.0f}% {100 * y / CHEI:.0f}%," for x, y in L_ + Rr[::-1]).rstrip(",")
print(json.dumps(hull, indent=1))
