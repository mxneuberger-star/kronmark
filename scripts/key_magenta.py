"""Turn a flat magenta backdrop into transparency and trim to the subject."""
import sys
from PIL import Image

src, dst = sys.argv[1], sys.argv[2]
im = Image.open(src).convert("RGBA")
px = im.load()
w, h = im.size
for y in range(h):
    for x in range(w):
        r, g, b, a = px[x, y]
        if a == 0:
            continue
        if r > 175 and b > 175 and g < 140 and r > g + 40 and b > g + 40:
            px[x, y] = (0, 0, 0, 0)
        elif r > 210 and b > 210 and g > 180 and abs(r - b) < 25:
            px[x, y] = (0, 0, 0, 0)
bbox = im.getbbox()
if bbox:
    pad = 8
    l = max(0, bbox[0] - pad)
    t = max(0, bbox[1] - pad)
    r = min(w, bbox[2] + pad)
    b = min(h, bbox[3] + pad)
    im = im.crop((l, t, r, b))
im.save(dst)
print(f"{dst} {im.size}")
