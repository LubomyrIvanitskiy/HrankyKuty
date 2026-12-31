# A piano accordion of red pearl, made for this map, and the hands that play it. Used by bake.py.
# Where things are was checked against pictures of real ones: the keys look forward on the right, the round buttons of the left hand look forward too,
# on a board set back between two horns of the left half; the left hand goes under a strap on the outer side and reaches the buttons round the edge.
# x to the player's left, -y forward, z up; 0,0,0 is the middle of its back, which lies on the chest.
import numpy as np,math
from PIL import Image,ImageDraw,ImageFilter
S=512;TH=.205;DEEP=.175;KEYS=24;RISE=.15
def tiles():
    # The first picture: pearl, leather, buttons, keys, bellows. The second: the grille.
    K=2;Z=S*K;r=np.random.default_rng(5);im=Image.new('RGB',(Z,Z),'#111');d=ImageDraw.Draw(im);R=lambda x0,y0,x1,y1,c:d.rectangle((x0*K,y0*K,x1*K-1,y1*K-1),fill=c)
    n=sum(np.asarray(Image.fromarray((r.random((k,k))*255).astype('uint8')).resize((Z//2,Z//2),3),float)/255*w for k,w in((7,.45),(18,.35),(44,.2)));n=.55*n+.3*np.abs(np.sin(n*13))**.8
    p=np.stack([118+92*n,12+34*n**2,20+38*n**2],-1);im.paste(Image.fromarray(p.clip(0,255).astype('uint8')),(0,0))
    # The black board under the buttons.
    R(256,0,512,128,'#191616')
    # A button from above: ivory, light in the middle, dark round it.
    R(256,128,320,192,'#8f8a7c');d.ellipse((258*K,130*K,318*K,190*K),fill='#d9d2bd');d.ellipse((264*K,134*K,312*K,182*K),fill='#fbf7ea')
    for i,c in enumerate(('#141313','#cfd1d2','#43291a','#efeadb','#8d1626','#9b9d9e')):R(320+i*32,128,352+i*32,192,c)
    # Leather with a stitched edge.
    R(256,192,512,256,'#43291a')
    for y in (198,248):
        for x in range(258,510,8):R(x,y,x+5,y+2,'#b59a74')
    # White keys with rounded ends, a dark gap between each two.
    R(0,256,256,384,'#4c473e')
    for i in range(KEYS):
        x=i*256/KEYS;d.rounded_rectangle(((x+.6)*K,250*K,(x+256/KEYS-.6)*K,382*K),radius=2.4*K,fill='#f5f1e4');d.line(((x+1.2)*K,262*K,(x+1.2)*K,378*K),fill='#fffdf6',width=K);d.line(((x+256/KEYS-1.3)*K,262*K,(x+256/KEYS-1.3)*K,378*K),fill='#d3cdbc',width=K)
    # One side of a fold of the bellows: a light edge outside, a dark one inside; metal corners.
    for y in range(128*K):
        k=y/(128*K);c=(int(26+44*k),int(13+9*k),int(18+12*k)) if k<.86 else (216,200,160);d.line((256*K,256*K+y,Z,256*K+y),fill=c)
    for x0,x1 in ((256,266),(502,512)):
        for y in range(128*K):k=y/(128*K);q=int(90+130*k);d.line((x0*K,256*K+y,x1*K,256*K+y),fill=(q,q,q))
    first=im.resize((S,S),Image.LANCZOS)
    # The grille: black cloth behind a chromed lattice, a red heart of pearl in the middle, a light border.
    im=Image.new('RGB',(Z,Z),'#c9cbcc');d=ImageDraw.Draw(im);R(12,8,500,504,'#6f7172');R(18,12,494,500,'#120e0e')
    for i in range(-9,18):
        for a in (1,-1):
            x=i*62;pts=[(x,12),(x+a*488*.62,500)];d.line([(u*K,v*K) for u,v in pts],fill='#8b8d8e',width=9*K);d.line([((u-1.5)*K,v*K) for u,v in pts],fill='#e9eaea',width=4*K)
    for y in range(12,500,61):R(18,y,494,y+7,'#dfe0e0');R(18,y+7,494,y+10,'#5d5f60')
    R(0,0,512,8,'#e9eaea');R(0,504,512,512,'#9b9d9e');R(0,0,12,512,'#e9eaea');R(500,0,512,512,'#9b9d9e');d.rectangle((18*K,12*K,494*K,500*K),outline='#f4f4f4',width=3*K)
    c=[(256,120),(420,256),(256,392),(92,256)];d.polygon([(x*K,y*K) for x,y in c],fill='#eceded');d.polygon([((256+(x-256)*.88)*K,(256+(y-256)*.88)*K) for x,y in c],fill='#a01728')
    d.polygon([((256+(x-256)*.5)*K,(256+(y-256)*.5)*K) for x,y in c],fill='#eceded');d.polygon([((256+(x-256)*.4)*K,(256+(y-256)*.4)*K) for x,y in c],fill='#7a0f1d')
    return [np.asarray(first,float),np.asarray(im.resize((S,S),Image.LANCZOS),float)]
q_=lambda x,y,w,h:(x/512,y/512,w/512,h/512)
PEARL,BOARD,TOP,HIDE,KEY,FOLD,GRILLE=q_(2,2,252,252),q_(258,2,252,124),q_(257,129,62,62),q_(258,193,252,62),q_(0,257,256,126),q_(257,257,254,126),(1.002,.002,.996,.996)
BLACK,CHROME,LEATHER,WHITE,RED,GREY=(q_(320+i*32+8,136,16,48) for i in range(6))
SQ=((0,0),(1,0),(1,1),(0,1))
def build(o):
    # o: 0 closed, 1 wide open. Every quad has its own points: [n, 3], [n/4, 4 pictures].
    Q=[];U=[]
    def quad(a,b,c,d,t,uv=SQ,look=None):
        a,b,c,d=(np.array(q,float) for q in(a,b,c,d))
        if look is not None and np.cross(b-a,c-a)@np.array(look,float)<0:a,b,c,d=d,c,b,a;uv=uv[::-1]
        Q.append([a,b,c,d]);U.append([(t[0]+u*t[2],t[1]+v*t[3]) for u,v in uv])
    same=lambda p:p
    def solid(plan,z0,z1,t,move=same,b=.008,caps=True):
        # A body with this plan; its edges at both ends are bevelled. The pearl keeps its size.
        P=np.array(plan,float);m=P.mean(0);n=len(P);I=m+(P-m)*(1-b/np.abs(P-m).max(0));mid=(z0+z1)/2;L=np.cumsum([0]+[np.linalg.norm(P[(i+1)%n]-P[i]) for i in range(n)])/.42;area=sum(P[i,0]*P[(i+1)%n,1]-P[(i+1)%n,0]*P[i,1] for i in range(n))
        for i in range(n):
            k=(i+1)%n;e=P[k]-P[i];w=np.array([e[1],-e[0],0])*np.sign(area);u0,u1=L[i]%1,min(1,L[i]%1+L[i+1]-L[i])
            f=lambda q,z:np.array(move((q[0],q[1],z)));look=f(P[i]+w[:2],mid)-f(P[i],mid)
            h=min(.96,(z1-z0)/.42);quad(f(P[i],z0+b),f(P[k],z0+b),f(P[k],z1-b),f(P[i],z1-b),t,((u0,.02+h),(u1,.02+h),(u1,.02),(u0,.02)),look)
            for z,zi,s in((z0+b,z0,-1),(z1-b,z1,1)):quad(f(P[i],z),f(P[k],z),f(I[k],zi),f(I[i],zi),t,((u0,.1),(u1,.1),(u1,.13),(u0,.13)),look+np.array([0,0,s*.6*np.linalg.norm(look)]))
        if caps:
            for z,s in((z0,-1),(z1,1)):
                for i in range(1,n-1,2):
                    c=[I[0],I[i],I[i+1],I[min(i+2,n-1)]];quad(*[move((q[0],q[1],z)) for q in c],t,[(.05+(q[0]-P[:,0].min())/.42,.05+(q[1]-P[:,1].min())/.42) for q in c],(0,0,s))
    def bar(x0,x1,y0,y1,z0,z1,t,move=same,back=False):
        f=lambda x,y,z:move((x,y,z));quad(f(x0,y0,z0),f(x1,y0,z0),f(x1,y0,z1),f(x0,y0,z1),t,look=(0,-1,0))
        for a,b,l in(((x0,z0),(x1,z0),(0,0,-1)),((x1,z0),(x1,z1),(1,0,0)),((x1,z1),(x0,z1),(0,0,1)),((x0,z1),(x0,z0),(-1,0,0))):quad(f(a[0],y0,a[1]),f(b[0],y0,b[1]),f(b[0],y1,b[1]),f(a[0],y1,a[1]),t,look=l)
    arc=lambda x,y,r,a0,a1,n:[(x+r*math.cos(t),y+r*math.sin(t)) for t in np.linspace(a0,a1,n)]
    X0=-.045;XK=-.172;H=math.pi/2
    # The right half: rounded towards the bellows and towards the keys.
    solid([(XK,0),(XK,-DEEP+.05)]+arc(XK+.022,-DEEP+.022,.022,2*H,3*H,4)+arc(X0-.03,-DEEP+.03,.03,-H,0,4)+[(X0,0)],-TH,TH,PEARL)
    gx0,gx1=XK+.016,X0-.026;gy=-DEEP-.004
    quad((gx0,gy,TH-.02),(gx1,gy,TH-.02),(gx1,gy,-TH+.02),(gx0,gy,-TH+.02),GRILLE,look=(0,-1,0))
    for a,b,l in(((gx0,TH-.02),(gx1,TH-.02),(0,0,1)),((gx0,-TH+.02),(gx1,-TH+.02),(0,0,-1)),((gx0,-TH+.02),(gx0,TH-.02),(-1,0,0)),((gx1,-TH+.02),(gx1,TH-.02),(1,0,0))):quad((a[0],gy,a[1]),(b[0],gy,b[1]),(b[0],gy+.01,b[1]),(a[0],gy+.01,a[1]),CHROME,look=l)
    # The keyboard stands to the right, its keys look forward.
    k0,k1,ky=-.302,XK,-DEEP+.062;L=TH-.01
    solid([(k0,ky+.052),(k0,ky),(k1,ky),(k1,ky+.052)],-TH,TH,PEARL,b=.005)
    kt=ky-.013;quad((k0+.004,kt,L),(k0+.004,kt,-L),(k1,kt,-L),(k1,kt,L),KEY,((0,.98),(1,.98),(1,.02),(0,.02)),(0,-1,0))
    quad((k0+.004,kt,-L),(k0+.004,kt,L),(k0+.004,ky,L),(k0+.004,ky,-L),WHITE,look=(-1,0,0))
    for z,l in((L,1),(-L,-1)):quad((k0+.004,kt,z),(k1,kt,z),(k1,ky,z),(k0+.004,ky,z),WHITE,look=(0,0,l))
    for i in range(1,KEYS):
        if i%7 in(3,0):continue
        z=L-i*2*L/KEYS;bar(k0+.048,k1,kt-.011,kt,z-.0047,z+.0047,BLACK)
    # Registers: a row of ivory switches between the keys and the grille.
    for i in range(7):z=.105-i*.035;bar(XK+.001,XK+.013,-DEEP-.007,-DEEP+.012,z-.013,z+.013,WHITE if i!=3 else RED)
    # The left half swings out, wider at the top; between them are the bellows.
    def out(p,k=1):
        x,y,z=p;t=(z+TH)/(2*TH);g=.085+o*(.12+.17*t);return (X0+(x-X0)*(1 if k==1 else 0)+g*k,y-o*.03*k,z-o*.02*k*(1-t)+o*.02*k*t)
    N=14;R=[]
    for i in range(2*N+1):
        k=i/(2*N);e=.004 if i%2 else -.01;h=TH-.007+e;y0,y1=-DEEP+.009-e,-.009+e;R.append([out((X0,y,z),k) for y,z in((y0,-h),(y1,-h),(y1,h),(y0,h))])
    for i in range(2*N):
        a,b=(R[i],R[i+1]);v=(.02,.98) if i%2==0 else (.98,.02)
        for j,l in enumerate(((0,0,-1),(0,1,0),(0,0,1),(0,-1,0))):m=(j+1)%4;quad(a[j],a[m],b[m],b[j],FOLD,((0,v[0]),(1,v[0]),(1,v[1]),(0,v[1])),l)
    # A chromed frame where the bellows meet the wood.
    for x,mv in((X0,same),(X0,out)):
        for z in(TH,-TH):quad(mv((x-.006,-DEEP+.001,z*1.006)),mv((x+.006,-DEEP+.001,z*1.006)),mv((x+.006,0,z*1.006)),mv((x-.006,0,z*1.006)),CHROME,look=(0,0,z))
        quad(mv((x-.006,-DEEP-.002,-TH)),mv((x+.006,-DEEP-.002,-TH)),mv((x+.006,-DEEP-.002,TH)),mv((x-.006,-DEEP-.002,TH)),CHROME,look=(0,-1,0))
    # The left half itself: a flat body, and between its two horns the board with the buttons, set back.
    A,E=X0+.048,X0+.125;horn=lambda z0,z1:solid([(A-.001,0),(A-.001,-DEEP)]+arc(E-.02,-DEEP+.02,.02,-H,0,3)+[(E,0)],z0,z1,PEARL,out)
    solid([(X0,0),(X0,-DEEP),(A,-DEEP),(A,0)],-TH,TH,PEARL,out);horn(RISE,TH);horn(-TH,-RISE)
    ya,yb=-DEEP+.034,-DEEP+.052;at=lambda u,z,d=0:out((A+(E-A)*u,ya+(yb-ya)*u-d,z))
    solid([(A-.001,0),(A-.001,ya),(E,yb),(E,0)],-RISE,RISE,PEARL,out,b=.0005,caps=False)
    quad(at(.02,RISE,.001),at(.98,RISE,.001),at(.98,-RISE,.001),at(.02,-RISE,.001),BOARD,look=(0,-1,0))
    for a,b in((.0,.04),(.96,1)):quad(at(a,RISE,.003),at(b,RISE,.003),at(b,-RISE,.003),at(a,-RISE,.003),CHROME,look=(0,-1,0))
    # Three registers of the left hand on the wall beside the board.
    for i in(-1,0,1):bar(A-.03,A-.012,-DEEP-.005,-DEEP+.004,i*.07-.024,i*.07+.024,BLACK,out)
    # Raised round buttons, four slanting rows.
    hexa=[(math.cos(a),math.sin(a)) for a in np.arange(6)*math.pi/3]
    for c in range(4):
        for i in range(12):
            u=.17+c*.22;z=(i-5.5)*.0225+(c-1.5)*.005
            q=lambda e,rad,d:at(u+hexa[e][0]*rad/(E-A),z+hexa[e][1]*rad,d)
            for e in range(0,6):m=(e+1)%6;mid=at(u+math.cos((e+.5)*math.pi/3)*.02,z+math.sin((e+.5)*math.pi/3)*.02);quad(q(e,.0058,0),q(m,.0058,0),q(m,.0048,.009),q(e,.0048,.009),WHITE if e in(0,1,2) else GREY,look=np.array(mid)-np.array(at(u,z)))
            for e in((0,1,2,3),(3,4,5,0)):quad(*[q(k,.0048,.009) for k in e],TOP,[(.5+.48*hexa[k][0],.5+.48*hexa[k][1]) for k in e],(0,-1,0))
    # The strap of the left hand, from horn to horn along the outer side, over the back of the hand.
    s=[(-RISE-.012,.001),(-.115,.022),(-.06,.04),(0,.045),(.06,.04),(.115,.022),(RISE+.012,.001)];y0,y1=-.105,-.045
    for i,((za,xa),(zb,xb)) in enumerate(zip(s,s[1:])):
        for d,l in((0,1),(-.004,-1)):quad(out((E+xa+d,y0,za)),out((E+xa+d,y1,za)),out((E+xb+d,y1,zb)),out((E+xb+d,y0,zb)),HIDE,((i/6,0),(i/6,1),((i+1)/6,1),((i+1)/6,0)),(l,0,0))
        for y,l in((y0,-1),(y1,1)):quad(out((E+xa,y,za)),out((E+xa-.004,y,za)),out((E+xb-.004,y,zb)),out((E+xb,y,zb)),LEATHER,look=(0,l,0))
    return np.array(Q).reshape(-1,3),np.array(U),out
# Wrist, where the elbow goes, where the fingers point and where the palm looks; right hand on the keys, left hand under its strap.
def hands(out,e):
    E=-.045+.125
    return (('R',(-.345,-.172,-.045+3*e),(-.7,.35,-.9),(.93,.02,.36),(.05,1,.03)),('L',np.array(out((E+.026,-.032,-.03+2*e))),(.75,.55,-.7),(.03,-1,.12),(-1,-.05,0)))
# Shoulder straps: a band over the coat round the shoulder at x0; both edges lie on the cloth, V, W and F are the coat. Answers with the weights too.
def strap(V,W,F,x0,neck,w=.023):
    A,B,C=V[F[:,0]],V[F[:,1]],V[F[:,2]];e1,e2=B-A,C-A;c=np.array([neck[1],neck[2]-.16]);edge=[]
    # Low on the back the band turns outwards and goes under the arm.
    turn=lambda t:np.sign(x0-neck[0])*max(0,-t-1.75)**1.2*.085;T=np.linspace(1.75,-3,32)
    for x_ in(x0-w,x0+w):
        line=[]
        for t in T:
            x=x_+turn(t);d=np.array([0,-math.sin(t),math.cos(t)]);h=np.cross(d,e2);k=(e1*h).sum(1);k=np.where(abs(k)<1e-12,1e-12,k);s=np.array([x,*c])-A;u=(s*h).sum(1)/k;q=np.cross(s,e1);v=(q@d)/k;r=(e2*q).sum(1)/k;ok=(u>=0)&(v>=0)&(u+v<=1)&(r>.03)&(r<.3)
            if ok.any():i=np.where(ok)[0][r[ok].argmax()];line.append((t,r[i],(1-u[i]-v[i])*W[F[i,0]]+u[i]*W[F[i,1]]+v[i]*W[F[i,2]]))
            else:line.append(None)
        edge.append(line)
    pts=[];ws=[]
    for i in range(32):
        l=[e[i] for e in edge]
        if any(q is None for q in l):continue
        r=max(q[1] for q in l)*.5;pts.append([(x+turn(T[i]),c[0]-math.sin(q[0])*(q[1]*.5+r+.007),c[1]+math.cos(q[0])*(q[1]*.5+r+.007)) for x,q in zip((x0-w,x0+w),l)]);ws.append((l[0][2]+l[1][2])/2)
    Q=[];O=[];U=[];t=HIDE
    for i in range(len(pts)-1):
        Q+=[pts[i][0],pts[i][1],pts[i+1][1],pts[i+1][0]];O+=[ws[i],ws[i],ws[i+1],ws[i+1]];a,b=(i%4)/4,(i%4+1)/4
        U.append([(t[0]+a*t[2],t[1]),(t[0]+a*t[2],t[1]+t[3]),(t[0]+b*t[2],t[1]+t[3]),(t[0]+b*t[2],t[1])])
    return np.array(Q),np.array(O),np.array(U)
# The elbow of an arm that reaches from a to b: la, lb its halves, it points towards pole.
def elbow(a,b,la,lb,pole):
    d=b-a;l=min(np.linalg.norm(d),(la+lb)*.995);u=d/np.linalg.norm(d);x=(l*l+la*la-lb*lb)/(2*l);h=math.sqrt(max(0,la*la-x*x));p=pole-u*(pole@u);p/=np.linalg.norm(p);e=a+u*x+p*h;b=a+u*l
    return (e-a)/la,(b-e)/lb
