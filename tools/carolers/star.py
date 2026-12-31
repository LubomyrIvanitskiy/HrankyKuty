# The star of the carolers: eight points of coloured paper on a pole, a manger in the middle, a fringe and ribbons. It turns round its middle.
# python star.py OUT_DIR ; the format of tools/farm/bake.mjs, the hand that holds the pole is at 0,0,0
import sys,json,struct,io,math
import numpy as np
from PIL import Image,ImageDraw,ImageFilter
Z=512;im=Image.new('RGB',(Z*2,Z),'#c9a227');d=ImageDraw.Draw(im)
# Left: paper of the rays, eight strips. Right: the picture in the middle.
cols=['#c3202c','#e8b82a','#1f5fae','#e8b82a','#c3202c','#f0ead8','#2c8a4a','#8a5a2e']
for i,c in enumerate(cols):
    x=i*64;d.rectangle((x,0,x+63,Z),fill=c)
    if i<5:
        for y in range(18,Z,46):
            f='#f4d774' if c!='#e8b82a' else '#c3202c';d.polygon([(x+32,y-9),(x+41,y),(x+32,y+9),(x+23,y)],fill=f)
        d.line((x+5,0,x+5,Z),fill='#fff2b8',width=3);d.line((x+58,0,x+58,Z),fill='#fff2b8',width=3)
    if i==7:
        for y in range(0,Z,9):d.line((x,y,x+63,y+5),fill='#754a24',width=2)
c=Z+Z//2;d.ellipse((Z,0,2*Z-1,Z-1),fill='#e8b82a');d.ellipse((Z+26,26,2*Z-27,Z-27),fill='#14305e')
for a in range(48):
    t=a*math.pi/24;d.ellipse((c+243*math.cos(t)-7,Z/2+243*math.sin(t)-7,c+243*math.cos(t)+7,Z/2+243*math.sin(t)+7),fill='#c3202c' if a%2 else '#fff6d8')
for x,y,r in ((640,150,4),(700,95,5),(850,120,4),(905,190,5),(610,230,4),(925,260,4)):d.ellipse((x-r,y-r,x+r,y+r),fill='#fff2b8')
# The stable, the star above it, Mary, Joseph and the Child in the hay.
d.polygon([(c,92),(c-9,120),(c-36,122),(c-14,138),(c-22,164),(c,148),(c+22,164),(c+14,138),(c+36,122),(c+9,120)],fill='#ffe27a')
d.polygon([(c-165,262),(c,170),(c+165,262),(c+150,278),(c,194),(c-150,278)],fill='#8a5a2e');d.rectangle((c-140,268,c+140,410),fill='#5b3a1d');d.ellipse((c-105,215,c+105,425),fill='#a8752f');d.ellipse((c-75,245,c+75,410),fill='#e0ab4c')
def person(x,robe,cloak,s,beard=False):
    d.polygon([(x,268),(x-44,410),(x+44,410)],fill=robe);d.polygon([(x,262),(x-s*50,410),(x-s*10,410),(x+s*6,300)],fill=cloak)
    d.ellipse((x-32,226,x+32,290),fill='#ffe27a');d.ellipse((x-22,236,x+22,284),fill=cloak);d.ellipse((x-14+s*4,244,x+14+s*4,280),fill='#e9bd95')
    if beard:d.pieslice((x-14+s*4,252,x+14+s*4,292),0,180,fill='#5a3b22')
person(c-72,'#b8323a','#2d62b0',1);person(c+72,'#7a5a34','#3d6b45',-1,True)
d.polygon([(c-46,372),(c+46,372),(c+34,412),(c-34,412)],fill='#7a4c22');d.ellipse((c-50,352,c+50,386),fill='#f0cf63');d.ellipse((c-30,342,c+18,374),fill='#fbf7ea');d.ellipse((c+4,330,c+42,368),fill='#ffe27a');d.ellipse((c+12,338,c+34,362),fill='#e9bd95')
d.rectangle((c-190,410,c+190,424),fill='#f2f5fa');im=im.filter(ImageFilter.GaussianBlur(.8))
P=[];U=[]
def tri(p,u,spin):P.append((np.array(p,float),spin));U.append(u)
def strip(i,v,a=.5):return ((i+a)*64/(2*Z),v)
H=.92;R,r,dep=.46,.2,.075
for i in range(8):
    a=math.pi/4*i;L=R if i%2==0 else R*.86;tip=(L*math.sin(a),L*math.cos(a),0)
    for s in(1,-1):
        b=a+s*math.pi/8;q=(r*math.sin(b),r*math.cos(b),0);k=(i%4)+0
        for f in(1,-1):tri([(0,0,f*dep),tip,q],[strip(k,.02),strip(k,.98),strip(k,.6,.95 if s>0 else .05)],1)
    # A tassel on every point.
    for w in(0,1):
        e=(math.cos(a)*.022,-math.sin(a)*.022,0) if w==0 else (0,0,.022);z=tuple(1.19*t for t in tip)
        tri([tip,tuple(z[j]+e[j] for j in range(3)),tuple(z[j]-e[j] for j in range(3))],[strip(5 if i%2 else 0,.1)]*3,1)
# The middle does not turn.
for f in(1,-1):
    for i in range(24):
        a,b=2*math.pi*i/24,2*math.pi*(i+1)/24;q=.165;z=f*(dep+.012);uv=lambda t,k:((1.5+f*k*.5*math.sin(t))/2,.5-k*.5*math.cos(t))
        tri([(0,0,z),(q*math.sin(a),q*math.cos(a),z),(q*math.sin(b),q*math.cos(b),z)],[uv(0,0),uv(a,.99),uv(b,.99)],0)
        tri([(q*math.sin(a),q*math.cos(a),z),(q*math.sin(b),q*math.cos(b),z),(q*.97*math.sin(b),q*.97*math.cos(b),0)],[strip(1,.5)]*3,0)
# The pole and three ribbons on each side.
for i in range(7):
    a,b=2*math.pi*i/7,2*math.pi*(i+1)/7;w=.016;A=(w*math.sin(a),w*math.cos(a));B=(w*math.sin(b),w*math.cos(b));lo,hi=-.82-H,-.02
    tri([(A[0],lo,A[1]-.03),(B[0],lo,B[1]-.03),(B[0],hi,B[1]-.03)],[strip(7,0,.1),strip(7,0,.9),strip(7,1,.9)],0);tri([(A[0],lo,A[1]-.03),(B[0],hi,B[1]-.03),(A[0],hi,A[1]-.03)],[strip(7,0,.1),strip(7,1,.9),strip(7,1,.1)],0)
for j,(x,k,l) in enumerate([(-.09,0,.5),(-.045,1,.62),(0.0,2,.56),(.045,6,.6),(.09,0,.48)]):
    w=.017;top=-.13
    for m in range(4):
        y0,y1=top-l*m/4,top-l*(m+1)/4;o=lambda t:x*(1+t*.9)+.012*math.sin(j*2+t*5);x0,x1=o(m/4),o((m+1)/4);z=.05
        for t,u in(([(x0-w,y0,z),(x0+w,y0,z),(x1+w,y1,z)],0),([(x0-w,y0,z),(x1+w,y1,z),(x1-w,y1,z)],0)):tri(t,[strip(k,.3)]*3,2+j)
n=len(P)*3;uv=np.array(U).reshape(-1,2);N=16;frames=[]
for f in range(N):
    g=math.pi*f/N;c_,s_=math.cos(g),math.sin(g);X=np.zeros((n,3))
    for i,(p,spin) in enumerate(P):
        q=p.copy()
        if spin==1:q=np.stack([p[:,0]*c_+p[:,1]*s_,p[:,1]*c_-p[:,0]*s_,p[:,2]],1)
        if spin>=2:q[:,0]+=.05*np.sin(2*math.pi*f/N+spin)*(-.13-p[:,1]);q[:,2]+=.09*np.sin(2*math.pi*f/N+1)*(-.13-p[:,1])
        X[i*3:i*3+3]=q+np.array([0,H,0])
    fn=np.cross(X[1::3]-X[::3],X[2::3]-X[::3]);fn/=np.linalg.norm(fn,axis=1,keepdims=True)+1e-9;m=X.reshape(-1,3,3).mean(1)-np.array([0,H,0]);flip=np.where((fn[:,2]*np.where(abs(m[:,2])<1e-6,1,m[:,2]))<0,-1,1);frames.append((X,np.repeat(fn*flip[:,None],3,0)))
top=max(abs(X).max() for X,_ in frames);buf=io.BytesIO()
for X,M in frames:
    M=M/abs(M).sum(1,keepdims=True);x,y,z=M.T;lx=np.where(y<0,(1-abs(z))*np.where(x<0,-1,1),x);lz=np.where(y<0,(1-abs(x))*np.where(z<0,-1,1),z)
    q=np.zeros(n,dtype=[('p','<i2',3),('n','i1',2)]);q['p']=np.round(X/top*32767);q['n']=np.round(np.stack([lx,lz],1)*127);buf.write(q.tobytes())
buf.write(np.round(uv.clip(0,1)*65535).astype('<u2').tobytes());buf.write(np.arange(n,dtype='<u2').tobytes());pic=io.BytesIO();im.save(pic,'JPEG',quality=88);buf.write(pic.getvalue())
h=json.dumps(dict(n=n,k=n,frames=N,unit=float(top),size=[.92,2.6,.2],clips=dict(idle=dict(at=0,n=N,time=14)),picture=len(pic.getvalue()),marks={}),separators=(',',':'));h+=' '*(-(len(h)+4)%4)
open(sys.argv[1]+'/star.bin','wb').write(struct.pack('<I',len(h))+h.encode()+buf.getvalue());print('star KB',(len(h)+buf.tell())//1024,'tris',n//3)
