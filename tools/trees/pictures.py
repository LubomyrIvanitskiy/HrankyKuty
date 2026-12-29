# Leaves and bark of EZ-Tree (MIT) in one picture for the map: python3 pictures.py <assets folder>
import sys,pathlib
import numpy as np
from PIL import Image,ImageFilter
src=pathlib.Path(sys.argv[1]);out=pathlib.Path(__file__).parents[2]/'docs/map/trees.webp'
N=256;sheet=np.zeros((2*N,4*N,4),np.uint8)
def solid(a):
    # Colour under the holes, so that small copies get no dark rim.
    rgb=a[...,:3].astype(float);w=(a[...,3:]>90).astype(float);acc=rgb*w
    for r in (2,4,8,16,40,90):
        c=np.dstack([np.asarray(Image.fromarray((acc[...,k]).astype(np.uint8)).filter(ImageFilter.BoxBlur(r)),float) for k in range(3)])
        m=np.asarray(Image.fromarray((w[...,0]*255).astype(np.uint8)).filter(ImageFilter.BoxBlur(r)),float)[...,None]/255
        fill=(w==0)&(m>.02);acc=np.where(fill,c/np.maximum(m,.02),acc);w=np.where(fill,1.,w)
    return acc.clip(0,255)
for i,name in enumerate(['oak','aspen','ash','pine']):
    im=Image.open(src/f'leaves/{name}_color.png').convert('RGBA')
    box=im.getchannel('A').point(lambda v:255*(v>60)).getbbox();im=im.crop(box).resize((N-12,N-12),Image.LANCZOS)
    a=np.zeros((N,N,4),np.uint8);a[6:-6,6:-6]=np.asarray(im)
    rgb=solid(a)
    if name=='aspen': # the source is in autumn, the village is mostly shown in summer
        l=rgb@np.array([.35,.5,.15]);rgb=np.dstack([l*.50,l*.70,l*.29])
    if name in('oak','ash'): rgb=rgb*np.array([.72,.86,.66]) # the green of the village
    sheet[:N,i*N:(i+1)*N]=np.dstack([rgb.clip(0,255),a[...,3]])
for i,name in enumerate(['oak','birch','pine','willow']):
    im=Image.open(src/f'bark/{name}_color_1k.jpg').convert('RGB').resize((N,N),Image.LANCZOS)
    sheet[N:,i*N:(i+1)*N]=np.dstack([np.asarray(im),np.full((N,N),255,np.uint8)])
Image.fromarray(sheet).save(out,quality=86,exact=True,method=6);print(out.stat().st_size)
