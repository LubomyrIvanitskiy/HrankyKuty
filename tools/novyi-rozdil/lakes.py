# The lakes of Novyi Rozdil as real water, in the form of the village lakes: [[outline, triangles, level], ...].
#   python tools/novyi-rozdil/lakes.py ground.npy village.json     (numpy, scipy, shapely, mapbox_earcut)
# ground.npy: the corrected heights that ground.py leaves in /tmp. village.json: the unpacked cultivation.json,
# whose lakes are left out. Then run islands.mjs: this script fills the islands with water. Outlines come from the plan of the town, where map tiles cut them into pieces.
# A fourth value, 1, marks a lake whose banks are faced with concrete slabs (the two with islands): add it again by hand.
import json
import sys
from pathlib import Path
import mapbox_earcut as earcut
import numpy as np
from scipy import ndimage as nd
from shapely import contains_xy
from shapely.geometry import Polygon
from shapely.ops import unary_union

here = Path(__file__).parents[2] / 'docs/map/novyi-rozdil'
land = np.load(sys.argv[1])
known = [Polygon(ring) for ring, *_ in json.load(open(sys.argv[2]))[1]]
pairs = lambda flat: list(zip(flat[::2], flat[1::2]))
pieces = [Polygon(pairs(w)).buffer(.6, join_style='mitre') for w in json.load(open(here / 'minimap.json'))['water'] if len(w) > 5]
whole = unary_union(pieces).buffer(-.6, join_style='mitre')
out = []
for lake in sorted(getattr(whole, 'geoms', [whole]), key=lambda p: -p.area):
    # Basins of the treatment plant and swimming pools stay as they are drawn.
    if lake.area < 400 or len(lake.exterior.coords) < 6 or any(lake.intersects(k) for k in known):
        continue
    x0, z0, x1, z1 = lake.bounds
    if x0 < -4890 or x1 > -630 or z0 < -2090 or z1 > 2390:
        continue
    ring = np.round(np.array(Polygon(lake.exterior).simplify(.5).exterior.coords)[:-1], 1)
    x, z = np.meshgrid(np.arange(x0, x1, 3), np.arange(z0, z1, 3))
    inn = contains_xy(lake, x, z)
    h = nd.map_coordinates(land, [(z[inn] + 2120) / 10, (x[inn] + 4920) / 10], order=1)
    level = round(float(np.percentile(h, 35)), 1)
    idx = earcut.triangulate_float64(ring, np.array([len(ring)], np.uint32)).tolist()
    out.append([ring.tolist(), idx, level])
    print(round(lake.area), 'm2', ring[0], len(ring), 'level', level, 'land', h.min().round(1), '..', h.max().round(1), 'islands', len(lake.interiors))
(here / 'lakes.json').write_text(json.dumps(out, separators=(',', ':')))
print(len(out), 'lakes', (here / 'lakes.json').stat().st_size, 'bytes')
