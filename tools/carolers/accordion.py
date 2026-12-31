# A piano accordion of red pearl, made for this map, and the hands that play it. Used by bake.py.
# x to the player's left, -y forward, z up; 0,0,0 is the middle of its back, which lies on the chest.
import numpy as np,math
from PIL import Image,ImageDraw,ImageFilter
S=512;TH=.205;DEEP=.17;KEYS=26
def tile():
    r=np.random.default_rng(5);im=Image.new('RGB',(S,S),'#111');d=ImageDraw.Draw(im)
    # Red pearl.
    n=sum(np.asarray(Image.fromarray((r.random((k,k))*255).astype('uint8')).resize((256,256),3),float)/255*w for k,w in((9,.5),(22,.3),(60,.2)))
    p=np.stack([112+95*n,10+34*n**2,20+40*n**2],-1);im.paste(Image.fromarray(p.clip(0,255).astype('uint8')),(0,0))
    # The grille: black cloth behind chromed bars.
    d.rectangle((256,0,511,255),fill='#8d1626');d.rectangle((270,12,497,243),fill='#d9d9d6');d.rectangle((276,18,491,237),fill='#15100f')
    for i in range(9):
        y=30+i*25;d.rectangle((276,y,491,y+7),fill='#cfd0cf');d.line((276,y+8,491,y+8),fill='#6d6e6e',width=2)
    for x in (330,383,437):d.rectangle((x-3,18,x+3,237),fill='#e4e4e0')
    d.polygon([(383,82),(428,128),(383,174),(338,128)],fill='#e4e4e0');d.polygon([(383,94),(416,128),(383,162),(350,128)],fill='#9c1a2b')
    # White keys, a dark gap between each two.
    d.rectangle((0,256,255,383),fill='#f3efe2')
    for i in range(KEYS+1):
        x=i*256/KEYS;d.line((x,256,x,383),fill='#5b564c',width=2)
    d.rectangle((0,374,255,383),fill='#cfc9b8')
    # One side of a fold of the bellows: a light edge outside, a dark one inside.
    for y in range(128):
        k=y/127;c=(int(30+30*k),int(16+8*k),int(20+10*k)) if k<.82 else (206,190,150);d.line((256,256+y,511,256+y),fill=c)
    # The buttons of the left hand.
    d.rectangle((0,384,255,511),fill='#1a1616')
    for a in range(16):
        for b in range(5):x,y=10+a*15.7+b*1.5,400+b*22;d.ellipse((x-4.5,y-6,x+4.5,y+6),fill='#f1ede0')
    for i,c in enumerate(['#141313','#c9cbcc','#3b2417','#efeadb','#8d1626']):d.rectangle((256+i*50,384,256+i*50+49,511),fill=c)
    return np.asarray(im.filter(ImageFilter.GaussianBlur(.5)),float)
PEARL,GRILLE,KEY,FOLD,BASS=(0,0,.5,.5),(.5,0,.5,.5),(0,.5,.5,.25),(.5,.5,.5,.25),(0,.75,.5,.25)
flat=lambda i:(.5+i*50/512+.03,.8,.03,.1)
BLACK,CHROME,LEATHER,WHITE,RED=map(flat,range(5))
def build(o):
    # o: 0 closed, 1 wide open. Every quad has its own points: [n, 3], [n/4, 4 pictures].
    Q=[];U=[]
    def quad(a,b,c,d,t,uv=((.02,.02),(.98,.02),(.98,.98),(.02,.98))):
        Q.append([a,b,c,d]);U.append([(t[0]+u*t[2],t[1]+v*t[3]) for u,v in uv])
    def box(x0,x1,y0,y1,z0,z1,front,rest,side=None,move=lambda p:p,b=.018):
        # The front edges are bevelled.
        f=lambda x,y,z:move((x,y,z));a=[(x0,z0),(x1,z0),(x1,z1),(x0,z1)];i=[(x0+b,z0+b),(x1-b,z0+b),(x1-b,z1-b),(x0+b,z1-b)]
        quad(*[f(x,y0,z) for x,z in (i[3],i[2],i[1],i[0])],front)
        for k in range(4):
            m=(k+1)%4;quad(f(i[k][0],y0,i[k][1]),f(i[m][0],y0,i[m][1]),f(a[m][0],y0+b,a[m][1]),f(a[k][0],y0+b,a[k][1]),rest)
            quad(f(a[k][0],y0+b,a[k][1]),f(a[m][0],y0+b,a[m][1]),f(a[m][0],y1,a[m][1]),f(a[k][0],y1,a[k][1]),side if side and k==1 else rest,((.02,.02),(.02,.98),(.98,.98),(.98,.02)) if k%2==0 else ((.02,.02),(.98,.02),(.98,.98),(.02,.98)))
        quad(f(x0,y1,z0),f(x1,y1,z0),f(x1,y1,z1),f(x0,y1,z1),BLACK)
    X0=-.045
    box(-.165,X0,-DEEP,0,-TH,TH,GRILLE,PEARL)
    # The keyboard stands to the right, its keys look forward.
    k0,k1,ky=-.292,-.165,-DEEP+.055;L=TH-.012
    box(k0,k1,ky,ky+.05,-TH,TH,BLACK,PEARL,b=.004)
    quad((k0+.004,ky-.012,L),(k0+.004,ky-.012,-L),(k1,ky-.012,-L),(k1,ky-.012,L),KEY,((0,.98),(1,.98),(1,.02),(0,.02)))
    quad((k0+.004,ky-.012,-L),(k0+.004,ky-.012,L),(k0+.004,ky,L),(k0+.004,ky,-L),WHITE)
    for i in range(1,KEYS):
        if i%7 in(3,0):continue
        z=L-i*2*L/KEYS;w=.0042;a,b,y=k0+.045,k1,ky-.024
        quad((a,y,z+w),(a,y,z-w),(b,y,z-w),(b,y,z+w),BLACK);quad((a,y,z-w),(a,y+.013,z-w),(b,y+.013,z-w),(b,y,z-w),BLACK);quad((a,y,z+w),(b,y,z+w),(b,y+.013,z+w),(a,y+.013,z+w),BLACK);quad((a,y,z+w),(a,y+.013,z+w),(a,y+.013,z-w),(a,y,z-w),BLACK)
    # Registers above the keys.
    for i in range(5):z=.12-i*.06;quad((-.16,-DEEP-.004,z+.016),(-.16,-DEEP-.004,z-.016),(-.148,-DEEP-.004,z-.016),(-.148,-DEEP-.004,z+.016),WHITE)
    # The left half swings out, wider at the top; between them are the bellows.
    def out(p,k=1):
        x,y,z=p;t=(z+TH)/(2*TH);g=.1+o*(.13+.17*t);return (X0+(x-X0)*(1 if k==1 else 0)+g*k,y-o*.03*k,z-o*.02*k*(1-t)+o*.02*k*t)
    N=13;R=[]
    for i in range(2*N+1):
        k=i/(2*N);e=.004 if i%2 else -.012;h=TH-.006+e;y0,y1=-DEEP+.008-e,-.008+e;R.append([out((X0,y,z),k) for y,z in((y0,-h),(y1,-h),(y1,h),(y0,h))])
    for i in range(2*N):
        a,b=(R[i],R[i+1]);v=(.02,.98) if i%2==0 else (.98,.02)
        for j in range(4):m=(j+1)%4;quad(a[j],a[m],b[m],b[j],FOLD,((.02,v[0]),(.98,v[0]),(.98,v[1]),(.02,v[1])))
    box(X0,X0+.105,-DEEP,0,-TH,TH,PEARL,PEARL,BASS,out)
    # The strap of the left hand.
    s=[(X0+.106,-.02),(X0+.15,-.055),(X0+.15,-.115),(X0+.106,-.15)]
    for (xa,ya),(xb,yb) in zip(s,s[1:]):quad(out((xa,ya,-.035)),out((xb,yb,-.035)),out((xb,yb,.035)),out((xa,ya,.035)),LEATHER)
    return np.array(Q).reshape(-1,3),np.array(U),out
# Shoulder straps: a band over the coat, at the given x.
def strap(V,x0,sh,back):
    P=V[abs(V[:,0]-x0)<.035];c=np.array([sh[1],sh[2]-.13]);d=P[:,1:]-c;a=np.arctan2(-d[:,0],d[:,1]);r=np.hypot(*d.T);line=[]
    for t in np.linspace(1.75,-2.2,15):
        m=abs((a-t+np.pi)%(2*np.pi)-np.pi)<.3;m&=r<.3
        if m.any():q=r[m].max()+.014;line.append((c[0]-math.sin(t)*q,c[1]+math.cos(t)*q))
    Q=[];w=.021
    for (ya,za),(yb,zb) in zip(line,line[1:]):Q.append([(x0-w,ya,za),(x0+w,ya,za),(x0+w,yb,zb),(x0-w,yb,zb)])
    t=LEATHER;return np.array(Q).reshape(-1,3),np.tile([(t[0],t[1]),(t[0]+t[2],t[1]),(t[0]+t[2],t[1]+t[3]),(t[0],t[1]+t[3])],(len(Q),1,1))
# The elbow of an arm that reaches from a to b: la, lb its halves, it points towards pole.
def elbow(a,b,la,lb,pole):
    d=b-a;l=min(np.linalg.norm(d),(la+lb)*.995);u=d/np.linalg.norm(d);x=(l*l+la*la-lb*lb)/(2*l);h=math.sqrt(max(0,la*la-x*x));p=pole-u*(pole@u);p/=np.linalg.norm(p);e=a+u*x+p*h;b=a+u*l
    return (e-a)/la,(b-e)/lb
