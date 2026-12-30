"""Erzeugt die Knopf- und Fensterflächen (Eisen, roter Lack, Stein) und die Messingzeichen der Kartenleiste.
Alles selbst gerechnet, keine fremden Vorlagen. Licht von links oben wie auf der Karte.
Aufruf: python3 scripts/ui-metall.py   (braucht numpy, scipy, Pillow)"""
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw
from scipy.ndimage import distance_transform_edt as edt, gaussian_filter as blur

OUT = Path(__file__).parent.parent / "public/game/ui"
OUT.mkdir(parents=True, exist_ok=True)
SS = 4  # Überabtastung
rng = np.random.default_rng(7)
BRASS, IRON, RED = (0x8E, 0x68, 0x34), (0x36, 0x2E, 0x29), (0x6E, 0x14, 0x15)
rgb = lambda c: np.array(c, float)[None, None] / 255

def light(h, k):
    """Schattierung eines Höhenfelds: 1 = flach, darüber hell, darunter dunkel."""
    gy, gx = np.gradient(h)
    n = np.dstack([-gx * k, -gy * k, np.ones_like(h)])
    n /= np.linalg.norm(n, axis=2, keepdims=True)
    sun = np.array([-0.5, -0.62, 0.6]); sun /= np.linalg.norm(sun)
    d = np.clip((n * sun).sum(2), 0, 1)
    return d / sun[2], np.clip(d, 0, 1) ** 26

def save(name, col, alpha, size):
    im = np.dstack([np.clip(col, 0, 1), alpha])
    Image.fromarray((im * 255).astype("uint8"), "RGBA").resize(size, Image.LANCZOS).save(OUT / name, quality=88, method=6)
    print(name, (OUT / name).stat().st_size)

def plate(name, base, w=96, h=96, cut=13, rim=5, rivet=0, grain="brush", rimcol=BRASS, glow=0.0, tile=0):
    W, H = w * SS, h * SS
    # tile: Rand in Pixeln, dazwischen wiederholt sich das Muster nahtlos (für große Fenster)
    t = tile * SS
    def noise(s):
        s = s if isinstance(s, tuple) else (s, s)
        n = blur(rng.normal(size=(H - 2 * t, W - 2 * t)), s, mode="wrap")
        return np.pad(n / n.std(), t, mode="wrap") if t else n / n.std()
    y, x = np.mgrid[0:H, 0:W].astype(float)
    ex, ey = np.minimum(x, W - 1 - x), np.minimum(y, H - 1 - y)
    # abgeschlagene, leicht gekehlte Ecken statt runder
    corner = np.hypot(ex, ey) - cut * SS
    d = np.minimum(np.minimum(ex, ey), corner)
    jag = noise(5 * SS / 2) * 0.144 * SS
    d = d + jag  # von Hand geschmiedete, nicht lineare Kante
    alpha = np.clip(d / SS + 0.5, 0, 1)
    r = rim * SS
    # Leiste: runder Wulst, danach Kehle, danach leicht gewölbte Platte
    hgt = np.where(d < r, np.sqrt(np.clip(1 - ((d - r / 2) / (r / 2)) ** 2, 0, 1)) * r * 0.55, 0)
    groove = np.exp(-(((d - r - 1.4 * SS) / (1.3 * SS)) ** 2))
    hgt = hgt - groove * 2.2 * SS
    if grain == "brush":
        n = blur(rng.normal(size=(H, W)), (0.7, 26 * SS / 4)); n /= n.std()
        dents = blur(rng.normal(size=(H, W)), 7 * SS); dents /= dents.std()
        tex = 1 + 0.07 * n + 0.07 * dents; hgt = hgt + dents * 1.1
    elif grain == "lack":
        dents = blur(rng.normal(size=(H, W)), 6 * SS); dents /= dents.std()
        fine = blur(rng.normal(size=(H, W)), 1.4); fine /= fine.std()
        tex = 1 + 0.05 * dents + 0.035 * fine; hgt = hgt + dents * 1.3
    else:
        a = sum(noise(q * SS / 2) * g for q, g in ((1, 0.3), (3, 0.4), (12, 0.6)))
        tex = 1 + 0.10 * a; hgt = hgt + a * 0.9
    shade, spec = light(blur(hgt, 0.8), 0.9)
    inside = np.clip((d - r) / SS, 0, 1)[..., None]
    wear = noise(3 * SS)
    metal = rgb(rimcol) * (0.86 + 0.12 * wear[..., None]) * shade[..., None] ** 1.5 + spec[..., None] * 0.35
    body = rgb(base) * tex[..., None] * shade[..., None] ** 1.2 * (np.ones_like(y) if t else 1.22 - 0.44 * y / H)[..., None] + spec[..., None] * 0.05
    if glow:
        body = body + rgb((255, 150, 80)) * glow * np.exp(-(((y / H) - 0.2) / 0.22) ** 2)[..., None]
    col = metal * (1 - inside) + body * inside
    col = col * (1 - 0.62 * groove[..., None] * inside)
    if rivet:
        for cx, cy in ((1, 1), (-1, 1), (1, -1), (-1, -1)):
            px, py = rivet * SS, rivet * SS
            px, py = (px if cx > 0 else W - px), (py if cy > 0 else H - py)
            q = np.hypot(x - px, y - py) / (5 * SS)
            sh = np.exp(-((np.hypot(x - px - 1.4 * SS, y - py - 1.6 * SS) / (6.4 * SS)) ** 4))[..., None]
            col = col * (1 - 0.55 * sh)
            dome = np.sqrt(np.clip(1 - q**2, 0, 1)) * 5 * SS
            s2, p2 = light(dome, 0.8)
            m = np.clip((1 - q) * 5, 0, 1)[..., None]
            col = col * (1 - m) + (rgb(BRASS) * s2[..., None] ** 1.4 + p2[..., None] * 0.6) * m
    save(name, col, alpha, (w, h))

# Quelle in doppelter Auflösung: 28 px Rand ergeben 14 px im Spiel.
plate("eisen.webp", IRON)
plate("eisen-hell.webp", (0x55, 0x48, 0x3A), rimcol=(0xC4, 0x96, 0x4C))
plate("eisen-matt.webp", (0x1C, 0x18, 0x16), rimcol=(0x4E, 0x3C, 0x24))
plate("rot.webp", RED, grain="lack", rimcol=(0xB4, 0x84, 0x3E), glow=0.07)
plate("rot-hell.webp", (0x8B, 0x1A, 0x1A), grain="lack", rimcol=(0xD4, 0xA2, 0x4C), glow=0.12)
plate("blau.webp", (0x1D, 0x2F, 0x55), grain="lack", rimcol=(0xB4, 0x84, 0x3E))
plate("blau-hell.webp", (0x2B, 0x45, 0x78), grain="lack", rimcol=(0xD4, 0xA2, 0x4C))
plate("stein.webp", (0x25, 0x21, 0x1F), 512, 512, tile=60, cut=22, rim=7, rivet=27, grain="stein", rimcol=(0x7A, 0x5A, 0x30))

def sign(name, draw, s=64):
    """Gegossenes Messingzeichen aus einer selbst gezeichneten Silhouette."""
    n = s * SS
    im = Image.new("L", (n, n)); draw(ImageDraw.Draw(im), n / 32)
    m = np.array(im) > 127
    d = edt(m)
    hgt = np.sqrt(1 - (1 - np.clip(d / (3.2 * SS), 0, 1)) ** 2) * 3.2 * SS
    dents = blur(rng.normal(size=(n, n)), 3 * SS); dents /= dents.std()
    shade, spec = light(blur(hgt + dents * 0.5, 1.6), 0.9)
    col = rgb((0xB0, 0x80, 0x3A)) * np.linspace(1.18, 0.78, n)[:, None, None] * shade[..., None] ** 1.35 + spec[..., None] * 0.45
    a = blur(m.astype(float), 0.8)
    sh = blur(np.roll(m.astype(float), (2 * SS, int(1.5 * SS)), (0, 1)), 1.5 * SS) * 0.75
    alpha = np.maximum(a, sh); col = col * (a / np.maximum(alpha, 1e-6))[..., None]
    save(name, col, alpha, (s, s))

def castle(d, u):
    P = lambda *p: d.polygon([(a * u, b * u) for a, b in p], 255)
    for x in (3, 21): P((x, 28), (x, 11), (x + 8, 11), (x + 8, 28)); P((x - 1, 11.2), (x + 4, 3), (x + 9, 11.2))
    P((10, 28), (10, 15), (12, 15), (12, 13), (14, 13), (14, 15), (18, 15), (18, 13), (20, 13), (20, 15), (22, 15), (22, 28))
    d.rectangle((13.4 * u, 22 * u, 18.6 * u, 28.1 * u), 0); d.ellipse((13.4 * u, 19 * u, 18.6 * u, 25 * u), 0)
def flask(d, u):
    d.polygon([(a * u, b * u) for a, b in ((13, 5), (19, 5), (19, 13), (26, 26), (24, 29), (8, 29), (6, 26), (13, 13))], 255)
    d.rounded_rectangle((11 * u, 2.5 * u, 21 * u, 6 * u), 1.5 * u, 255)
    d.polygon([(a * u, b * u) for a, b in ((14.8, 8), (17.2, 8), (17.2, 13.6), (19.6, 18), (12.4, 18), (14.8, 13.6))], 0)
def crown(d, u):
    d.polygon([(a * u, b * u) for a, b in ((5, 22), (3, 9), (10, 15), (16, 5), (22, 15), (29, 9), (27, 22))], 255)
    d.rounded_rectangle((4.5 * u, 23.5 * u, 27.5 * u, 28 * u), 1.4 * u, 255)
    for x, y in ((3.2, 8), (16, 4.6), (28.8, 8)): d.ellipse(((x - 2.1) * u, (y - 2.1) * u, (x + 2.1) * u, (y + 2.1) * u), 255)
def realm(d, u):
    d.polygon([(a * u, b * u) for a, b in ((16, 2.5), (29.5, 10), (29.5, 12.5), (2.5, 12.5), (2.5, 10))], 255)
    for x in (5, 11.2, 17.4, 23.6): d.rectangle((x * u, 14 * u, (x + 3.6) * u, 24 * u), 255)
    d.rectangle((2.5 * u, 25.4 * u, 29.5 * u, 29 * u), 255)
def scroll(d, u):
    d.rectangle((8 * u, 6 * u, 24 * u, 26 * u), 255)
    for y in (2.8, 23.4): d.rounded_rectangle((4 * u, y * u, 28 * u, (y + 5.8) * u), 2.8 * u, 255)
    for y, w in ((11.4, 9), (15, 9), (18.6, 6)): d.rectangle((11.4 * u, y * u, (11.4 + w) * u, (y + 1.5) * u), 0)
for name, fn in (("stadt", castle), ("forschung", flask), ("kronrat", crown), ("reich", realm), ("kampagne", scroll)): sign(f"zeichen-{name}.webp", fn)
