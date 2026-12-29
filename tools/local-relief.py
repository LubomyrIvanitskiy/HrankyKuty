"""Run from repo root: python tools/local-relief.py N49E024.hgt.gz
Source https://s3.amazonaws.com/elevation-tiles-prod/skadi/N49/N49E024.hgt.gz
Mapzen Terrain Tiles on AWS, SRTM (NASA/USGS). Requires numpy, scipy, Pillow.
The output is an estimated correction, never a survey. World coordinates in metres.
"""
import base64, gzip, json, sys, zlib
from pathlib import Path
import numpy as np
from scipy.ndimage import gaussian_filter, map_coordinates, distance_transform_edt
from PIL import Image, ImageDraw

root = Path('docs/map')
pack = zlib.decompress((root/'village-core.bin').read_bytes())
land = json.loads(pack[398263:481588])
roads = json.loads(pack[2278411:2789121])['roads']
raw = zlib.decompress((root/'terrain-core.bin').read_bytes()[364041:878019])
lo, hi = np.frombuffer(raw, 'u1').reshape(2,1345,1025)
valley = np.cumsum(lo + 256*hi.astype('i4'), axis=1) % 65536 / 10
alt = np.frombuffer(gzip.open(sys.argv[1]).read(), '>i2').reshape(3601,3601)
z,x = np.mgrid[-1280:1793:8,-1536:1537:8]
other = map_coordinates(alt, [(50-49.472-z/111180)*3600,(.164+x/74100)*3600],
                        order=1, output=float)
base = valley[(z+1776)//4,(x+2048)//4]
assert np.min(other)>180 and np.max(other)<500
# Compare local convexity, not absolute datums. Only restore missing contrast
# where the profiles agree or the base is nearly flat. Reject strong outliers.
def band(a):
    return gaussian_filter(a,1.65) - gaussian_filter(a,5.5)
def fade(t):
    v = np.clip(t,0,1)
    return v*v*(3-2*v)
a,b = band(base),band(other)
add = np.sign(b)*np.maximum(0,abs(b)-np.maximum(0,np.sign(b)*a)-.12)
add *= fade((np.sign(b)*a+.28)/.36)*fade((3-abs(b-a))/1.6)
add = gaussian_filter(.52*np.clip(add,-1,1),1.25)
# Pin known water surfaces and existing hand-adjusted sections.
mask = Image.new('L',x.shape)
draw = ImageDraw.Draw(mask)
def pixel(p):
    return (round((p[0]+1536)/8),round((p[1]+1280)/8))
for ring in land['water']:
    draw.polygon(list(map(pixel,ring)),fill=1)
for line in land['rivers']:
    draw.line(list(map(pixel,line)),fill=1,width=2)
for X,Z,R in [(259,364,28),(248,-251,30),(81,-64,52),(-680,1475,80),(634,-219,18)]:
    draw.ellipse([pixel((X-R,Z-R)),pixel((X+R,Z+R))],fill=1)
add *= fade((distance_transform_edt(np.asarray(mask)==0)*8-24)/52)
add *= fade((1480-np.maximum(abs(x),abs(z-256)))/120)
# 16 m storage, 2 cm increments. Neither number is an accuracy claim.
grid = np.rint(add[::2,::2]*50).astype('i1')
print('nonzero cells',np.count_nonzero(grid),'range (cm)',grid.min()*2,grid.max()*2)
data = base64.b64encode(grid.tobytes()).decode()
road = json.dumps(roads[97][1],separators=(',',':'))
assert road.startswith('[[42.1,-107.3]')
(root/'local-relief.js').write_text((Path('tools/local-relief.template.js').read_text()
    .replace('GRID_DATA',data).replace('ROAD_LINE',road)))
