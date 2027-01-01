# The relief of Novyi Rozdil without its roofs.
# The height model is a satellite surface model: it measures roofs and crowns, so a hill of up to 15 m stood
# under every large building. This bakes docs/map/novyi-rozdil/ground.bin, what has to be added to survey().
#   python tools/novyi-rozdil/ground.py heights.json village.json     (numpy, scipy, pillow)
# heights.json: survey(x,z) WITHOUT this correction, every 10 m, rows from south to north, x first:
#   for(let z=-2120;z<=2420;z+=10)for(let x=-4920;x<=-600;x+=10)o.push(survey(hx+x,hz+z))
# village.json: the unpacked village data, for the house outlines east of the town plan.
import json
import sys
import zlib
from pathlib import Path
import numpy as np
import scipy.sparse as sp
import scipy.sparse.linalg as sl
from PIL import Image, ImageDraw
from scipy import ndimage as nd

X0, Z0, STEP, W, H = -4920, -2120, 10, 433, 455
here = Path(__file__).parents[2] / 'docs/map/novyi-rozdil'
seen = np.array(json.load(open(sys.argv[1])), float).reshape(H, W)
plan = json.load(open(here / 'minimap.json'))
village = json.load(open(sys.argv[2]))


def share(rings, s=4):
    """How much of each cell the outlines cover."""
    im = Image.new('L', (W * s, H * s))
    d = ImageDraw.Draw(im)
    for ring in rings:
        if len(ring) > 2:
            d.polygon([((x - X0) / STEP * s + s / 2, (z - Z0) / STEP * s + s / 2) for x, z in ring], fill=255)
    return np.asarray(im, float).reshape(H, s, W, s).mean((1, 3)) / 255


pairs = lambda flat: list(zip(flat[::2], flat[1::2]))
houses = [pairs(b) for b in plan['buildings']] + [h[0] for h in village['houses'] if -1060 < h[0][0][0] < -640]
cover = nd.gaussian_filter(share(houses), 1.3)          # the satellite sees about 30 m at once
town = nd.gaussian_filter((nd.maximum_filter(cover, 9) > .04).astype(float), 3)
water = nd.gaussian_filter((share([pairs(w) for w in plan['water']]) > .1).astype(float), 1)
i, j = np.mgrid[:H, :W]
rim = np.clip((np.minimum.reduce([i, j, H - 1 - i, W - 1 - j]) - 2) / 6, 0, 1)
part = np.clip(town * 1.25, 0, 1) * np.clip(1 - 2 * water, 0, 1) * rim

# A smooth sheet under the measured surface: open ground holds it, roofs and crowns above it hardly pull.
line = lambda n: sp.diags([np.ones(n - 1), np.r_[-1, -2 * np.ones(n - 2), -1], np.ones(n - 1)], [-1, 0, 1])
L = (sp.kron(sp.eye(H), line(W)) + sp.kron(line(H), sp.eye(W))).tocsc()
bend = 12 * (L.T @ L)
open_ground = np.exp(-14 * cover)
sheet = seen
for _ in range(6):
    up = seen - sheet
    w = open_ground * np.where(up > .3, .08, np.where(up < -1.2, .6, 1))
    w = np.where(town < .02, 3, w)
    sheet = sl.spsolve(sp.diags(w.ravel()) + bend, (w * seen).ravel()).reshape(H, W)
add = (np.minimum(sheet, seen + 1.5) - seen) * part
q = np.round(add * 8).clip(-128, 127).astype(np.int8)
(here / 'ground.bin').write_bytes(zlib.compress(q.tobytes(), 9))
np.save('/tmp/ground.npy', seen + q / 8)
print('added', add.min().round(1), '..', add.max().round(1), 'm;', (here / 'ground.bin').stat().st_size, 'bytes')
