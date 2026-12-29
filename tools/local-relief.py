"""Run from repo root: python tools/local-relief.py N49E024.hgt.gz ALPSMLC30_N049E024_DSM.tif
Source https://s3.amazonaws.com/elevation-tiles-prod/skadi/N49/N49E024.hgt.gz
Mapzen Terrain Tiles on AWS, SRTM (NASA/USGS). Requires numpy, scipy, Pillow.
ALOS World 3D - 30m (AW3D30), © JAXA, Microsoft Planetary Computer alos-dem
item ALPSMLC30_N049E024_DSM, data asset. Keep original georeferencing.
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
# The Skadi tile has 3601 grid posts, but AW3D30 has 3600 AREA pixels.
# The 0.5 pixel shift matters here (roughly ten metres east-west).
with Image.open(sys.argv[2]) as image:
    assert image.size==(3600,3600) and image.tag_v2[33922][3:5]==(24,50)
    assert image.tag_v2[34735][8:12]==(1025,0,1,1)
    stereo=map_coordinates(np.asarray(image),[(50-49.472-z/111180)*3600-.5,
                           (.164+x/74100)*3600-.5],order=1,output=float)
assert 180<stereo.min() and stereo.max()<500
def fade(t):
    v = np.clip(t,0,1)
    return v*v*(3-2*v)
# Compare local height relative to the neighbourhood, not absolute elevations.
# ALOS and SRTM must both support the adjustment. The smaller residual
# limits the move, including when an apparent hill is too tall in Copernicus.
def detail(a):
    return gaussian_filter(a,1.3)-gaussian_filter(a,6)
def agree(d1,d2):
    common=np.maximum(0,np.minimum(abs(d1),abs(d2))-.10)
    shared=np.where(d1*d2>0,np.sign(d1)*common,0.)
    return shared*fade((3.5-abs(d1-d2))/2.5)
a,b,c=map(detail,(base,other,stereo))
add=gaussian_filter(.52*np.clip(agree(b-a,c-a),-1,1),1.05)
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
# Preserve the reviewed Luh cross-section and the edited courtyard.
add *= 1-fade((150-abs(x-248))/55)*fade((130-abs(z+180))/50)
add *= fade((np.hypot(x-459,z+170)-24)/38)
add *= fade((1480-np.maximum(abs(x),abs(z-256)))/120)
# 16 m storage, 2 cm increments. Neither number is an accuracy claim.
grid = np.rint(add[::2,::2]*50).astype('i1')
print('nonzero cells',np.count_nonzero(grid),'range (cm)',grid.min()*2,grid.max()*2)
# Check the actual quantised result, including masked regions.
stored=map_coordinates(grid,[(z+1280)/16,(x+1536)/16],order=1,output=float)/50
for label,ref in [('Skadi',b),('AW3D30',c)]:
    before=np.mean(abs(a-ref))
    after=np.mean(abs(detail(base+stored)-ref))
    print(label,'mean local profile disagreement (m)',round(before,4),'->',round(after,4))
    assert after<before
data = base64.b64encode(grid.tobytes()).decode()
road = json.dumps(roads[97][1],separators=(',',':'))
assert road.startswith('[[42.1,-107.3]')
(root/'local-relief.js').write_text((Path('tools/local-relief.template.js').read_text()
    .replace('GRID_DATA',data).replace('ROAD_LINE',road)))
