# Bakes the woods, grass and fields around Novyi Rozdil for the small corner map and the full map.
# Source: ESA WorldCover 10 m 2021 v200 (CC BY 4.0), the public bucket esa-worldcover.
# python tools/novyi-rozdil/land.py   (needs rasterio and numpy)
import json
from pathlib import Path
import numpy as np
import rasterio
from rasterio.windows import Window

URL = ('/vsicurl/https://esa-worldcover.s3.eu-central-1.amazonaws.com/v200/2021/map/'
       'ESA_WorldCover_10m_2021_v200_N48E024_Map.tif')
STEP = 9                                  # the squares of the village plan, on the same grid
X0, Z0 = -1537 - STEP * 374, -1257 - STEP * 94
COLS, ROWS = 428, 502                     # x -4903..-1051, z -2103..2415
KINDS = {10: 2, 20: 2, 30: 1, 40: 3, 90: 1}  # trees, shrubs, grass, fields, wetland; 0 is the rest

x = X0 + STEP * (np.arange(COLS) + .5)
z = Z0 + STEP * (np.arange(ROWS) + .5)
with rasterio.open(URL) as src:
    col = np.floor((24.164 + x / 74100 - src.transform.c) / src.transform.a).astype(int)
    row = np.floor((49.472 + z / 111180 - src.transform.f) / src.transform.e).astype(int)
    left, top = col.min(), row.min()
    raw = src.read(1, window=Window(left, top, col.max() - left + 1, row.max() - top + 1))
cells = np.vectorize(lambda v: KINDS.get(int(v), 0))(raw[np.ix_(row - top, col - left)]).ravel()
# Runs: a capital letter for the kind (None, Grass, Trees, Fields), then its length in base 10.
cuts = np.flatnonzero(np.diff(cells)) + 1
runs = ''.join('NGTF'[cells[a]] + str(b - a) for a, b in zip(np.r_[0, cuts], np.r_[cuts, cells.size]))
out = Path(__file__).parents[2] / 'docs/map/novyi-rozdil/land.json'
out.write_text(json.dumps({'source': '© ESA WorldCover 2021 (CC BY 4.0), contains modified Copernicus Sentinel data',
                           'x': X0, 'z': Z0, 'step': STEP, 'cols': COLS, 'rows': ROWS, 'runs': runs}, ensure_ascii=False))
print(out.stat().st_size, 'bytes', np.bincount(cells))
