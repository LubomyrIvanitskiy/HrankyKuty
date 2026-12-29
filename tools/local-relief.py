"""Build the DEV terrain from three original tiles. See RELIEF.md for inputs.
Usage: python tools/local-relief.py N49E024.hgt.gz ALPSMLC30_N049E024_DSM.tif cop.tif
No source is an elevation reference. The old mesh is only the storage baseline.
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
z,x = np.mgrid[-1280:1793:8,-1536:1537:8]
base = valley[(z+1776)//4,(x+2048)//4]
dx,dz=74100/3600,111180/3600
row,col=(50-49.472)*3600-z/dz,.164*3600+x/dx

def raster(path,area):
    with Image.open(path) as im:
        assert im.size==(3600,3600) and im.tag_v2[33922][3:5]==(24,50)
        assert im.tag_v2[34735][8:12]==(1025,0,1,1 if area else 2)
        return np.asarray(im)

# PixelIsPoint and Skadi share posts; AW3D30 samples cell centres.
inputs=[('GLO-30',raster(sys.argv[3],False),0),
        ('Skadi',np.frombuffer(gzip.open(sys.argv[1]).read(),'>i2').reshape(3601,3601),0),
        ('AW3D30',raster(sys.argv[2],True),.5)]
def fade(t):
    v=np.clip(t,0,1)
    return v*v*(3-2*v)

def register(inputs):
    # Solve all pairwise height differences with a zero-sum datum constraint.
    # Resampling is used only for registration, never as extra observations.
    aligned=np.array([map_coordinates(src,[row-off,col-off],order=1,output=float)
                      for _,src,off in inputs])
    assert 180<aligned.min() and aligned.max()<500
    diff=np.array([[np.median(a-b) for b in aligned] for a in aligned])
    return diff.mean(axis=1),aligned

def fit(inputs,bias,rows,cols):
    # Moving quadratic fit in metres. Each instrument gets equal total
    # spatial weight. IRLS downweights isolated returns on roofs/trees.
    outputs=[]
    for start in range(0,len(rows),768):
        r=rows[start:start+768,None]
        c=cols[start:start+768,None]
        v,u=np.mgrid[-3:4,-4:5]
        observations=[]
        for (_,src,off),shift in zip(inputs,bias):
            i=np.rint(r-off).astype(int)+v.ravel()
            j=np.rint(c-off).astype(int)+u.ravel()
            a=(j+off-c)*dx/23
            b=(i+off-r)*dz/23
            w=np.exp(-.5*(a*a+b*b))
            observations.append((a,b,src[i,j]-shift,w/w.sum(axis=1,keepdims=True)))
        a,b,h,w=(np.hstack(group) for group in zip(*observations))
        assert h.min()>180 and h.max()<500
        basis=np.stack([np.ones_like(a),a,b,a*b,a*a,b*b],axis=2)
        trans=basis.transpose(0,2,1)
        weight=w
        for _ in range(4):
            mat=trans*weight[:,None,:]
            coef=np.linalg.solve(mat@basis,mat@h[:,:,None])
            err=(basis@coef)[:,:,0]-h
            weight=w/np.maximum(1,abs(err)/1.25)
        # Keep untrimmed residuals: a dissenting source raises uncertainty.
        rms=np.sqrt((w*err**2).sum(axis=1)/len(inputs))
        outputs.append(np.column_stack((coef[:,0,0],rms)))
    return np.vstack(outputs).T

bias,aligned=register(inputs)
print('offsets (m)',bias.round(3))
assert abs(bias.sum())<1e-8
estimate,spread=fit(inputs,bias,row.ravel(),col.ravel())
# Reordering sources must not select a different reference or change the fit.
probe=slice(None,None,167)
reverse=inputs[::-1]
check_bias,_=register(reverse)
check=fit(reverse,check_bias,row.ravel()[probe],col.ravel()[probe])
assert np.allclose(check_bias,bias[::-1],atol=1e-8)
assert np.allclose(check,np.array([estimate[probe],spread[probe]]),atol=1e-7,rtol=0)
estimate=estimate.reshape(x.shape)
spread=spread.reshape(x.shape)
# Roadside transitions are shared by ground, tyres, paths and buildings.
# Smooth abrupt changes of grade along through roads, keeping the cross slope.
route=Image.new('L',x.shape)
pen=ImageDraw.Draw(route)
def pixel(p):
    return (round((p[0]+1536)/8),round((p[1]+1280)/8))
for width,line in roads:
    if width>=4:
        pen.line(list(map(pixel,line)),fill=1)
distance=distance_transform_edt(np.asarray(route)==0)*8
estimate+=(gaussian_filter(estimate,1.4)-estimate)*fade((32-distance)/24)
# Limit transitions to existing infrastructure and untouched outer tiles.

# Pin known water surfaces and existing hand-adjusted sections.
mask = Image.new('L',x.shape)
draw = ImageDraw.Draw(mask)
for ring in land['water']:
    draw.polygon(list(map(pixel,ring)),fill=1)
for line in land['rivers']:
    draw.line(list(map(pixel,line)),fill=1,width=2)
for X,Z,R in [(259,364,28),(248,-251,30),(81,-64,52),(-680,1475,80),(634,-219,18)]:
    draw.ellipse([pixel((X-R,Z-R)),pixel((X+R,Z+R))],fill=1)
distance_to_water=distance_transform_edt(np.asarray(mask)==0)*8
# A common vertical translation is unidentifiable from inter-map differences.
# Tie the result to the existing scene at the transition around fixed banks.
anchor=np.median((estimate-base)[(distance_to_water>24)&(distance_to_water<60)])
print('vertical tie to protected margins (m)',round(float(anchor),3))
add=gaussian_filter(np.clip(estimate-base-anchor,-2.2,2.2),1.15)
add *= fade((distance_to_water-24)/52)
# Preserve the reviewed Luh cross-section and the edited courtyard.
add *= 1-fade((150-abs(x-248))/55)*fade((130-abs(z+180))/50)
add *= fade((np.hypot(x-459,z+170)-24)/38)
add *= fade((1480-np.maximum(abs(x),abs(z-256)))/120)
# 16 m storage, 2 cm increments. Neither number is an accuracy claim.
grid=np.rint(add[::2,::2]*50).astype('i1')
uncertainty=np.rint(spread[::2,::2]*10).clip(0,255).astype('u1')
stored=map_coordinates(grid,[(z+1280)/16,(x+1536)/16],order=1,output=float)/50
assert np.isfinite(stored).all() and abs(stored).max()<=2.2
core=(abs(x)<=1250)&(z>=-960)&(z<=1450)
print('offset distribution (m)',np.percentile(stored[core],[0,5,50,95,100]))
print('local RMS (m)',np.percentile(spread[core],[10,50,90]))
for (label,_,_),ref,shift in zip(inputs,aligned,bias):
    print(label,'mean absolute disagreement on village grid (m)',
          np.mean(abs((base+stored-ref+shift+anchor)[core])).round(3))
data=base64.b64encode(grid.tobytes()).decode()
quality=base64.b64encode(uncertainty.tobytes()).decode()
road=json.dumps(roads[97][1],separators=(',',':'))
assert road.startswith('[[42.1,-107.3]')
(root/'local-relief.js').write_text((Path('tools/local-relief.template.js').read_text()
    .replace('GRID_DATA',data).replace('ROAD_LINE',road).replace('RMS_DATA',quality)))
