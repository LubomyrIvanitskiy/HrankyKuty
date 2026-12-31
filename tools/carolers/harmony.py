# Chords for the accordion that go with the recorded singing: python harmony.py MP3_DIR song ... ; needs ffmpeg and numpy.
# The singers have no instrument to hold on to, so the tuning is followed all along. Prints [second, root in half tones above A 440 / 8, 0 major 1 minor].
import sys,subprocess,json,numpy as np
SR=11025;H=1024;N=4096;P=16384
def load(f):return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,'f4')
def song(f):
    x=load(f);n=(len(x)-N)//H;w=np.hanning(N);M=np.abs(np.fft.rfft(np.stack([x[i*H:i*H+N]*w for i in range(n)]),P))
    fr=np.arange(M.shape[1])*SR/P;lo,hi=int(140*P/SR),int(1500*P/SR);pk=[]
    for i in range(n):
        m=M[i];k=np.arange(lo,hi);k=k[(m[k]>m[k-1])&(m[k]>=m[k+1])&(m[k]>m[lo:hi].max()*.06)];a,b,c=np.log(m[k-1]+1e-9),np.log(m[k]+1e-9),np.log(m[k+1]+1e-9);d=.5*(a-c)/(a-2*b+c)
        s=12*np.log2((k+d)*SR/P/440)+36;g=m[k]**.6;pk.append((s,g*np.where(fr[k]>900,.5,1)))
    # How far the singing is from A 440 at every moment, over about nine seconds, without jumps.
    z=np.array([(g*np.exp(2j*np.pi*s)).sum() for s,g in pk]);R=int(4.5*SR/H);k=np.hanning(2*R+1);z=np.convolve(z,k,'same')
    off=np.unwrap(np.angle(z))/(2*np.pi);C=np.zeros((n,12))
    for i,(s,g) in enumerate(pk):
        q=s-off[i];r=np.round(q);np.add.at(C[i],(r.astype(int)%12),g*np.exp(-((q-r)/.22)**2))
    e=C.sum(1,keepdims=True);loud=e[:,0]/np.percentile(e,90);C/=e+1e-9
    # The key: which seven notes are sung most.
    tot=(C*loud[:,None]).sum(0);maj=np.array([1,0,1,0,1,1,0,1,0,1,0,1]);best=[(tot[(np.arange(12)+t)%12]@np.array([1.25,-.6,.9,-.6,1.1,.85,-.7,1.15,-.6,.95,-.4,.7]),t) for t in range(12)];key=max(best)[1]
    tri=[((key+a)%12,q,b) for a,q,b in((0,0,0),(2,1,.05),(4,1,.07),(5,0,.01),(7,0,0),(9,1,.02),(4,0,.07))]
    T=np.zeros((len(tri),12))
    for i,(r,q,b) in enumerate(tri):T[i]=-.42;T[i,[r,(r+7)%12]]=1,.9;T[i,(r+(3 if q else 4))%12]=.95
    S=C@T.T-np.array([b for *_,b in tri]);S*=np.minimum(loud,1)[:,None];cost=2.6*(1-np.eye(len(tri)))
    D=S[0].copy();B=[]
    for i in range(1,n):q=D[None]-cost;B.append(q.argmax(1));D=q.max(1)+S[i]
    p=[int(D.argmax())]
    for b in B[::-1]:p.append(int(b[p[-1]]))
    p=np.array(p[::-1]);out=[];i=0
    while i<n:
        j=i
        while j<n and p[j]==p[i] and (j-i)*H/SR<3.2:j+=1
        r,q,_=tri[p[i]];out.append([round((i*H+(N//2 if i else 0))/SR,2),round(float(r+np.median(off[i:j])),2),q]);i=j
    # How much of what is sung is in the chord that sounds; and in the same chords moved by a half tone.
    fit=lambda d:sum(loud[i]*sum(C[i,(tri[p[i]][0]+d+a)%12] for a in(0,7,3 if tri[p[i]][1] else 4)) for i in range(n))/loud.sum()
    ch=sum(1 for a,b in zip(p,p[1:]) if a!=b);return out,key,[round(fit(d),2) for d in(0,1,-1)],round(np.ptp(off),2),ch,np.round(tot/tot.max(),2)
names='A Bb H C C# D Eb E F F# G G#'.split();res={}
for s in sys.argv[2:]:
    o,k,f,dr,ch,t=song(f'{sys.argv[1]}/{s}.mp3');res[s]=o
    print(s,'key',names[k],'in chord',f,'drift',dr,'changes',ch,t.tolist(),' '.join(names[int(round(r-0))%12]+('m' if q else '') for _,r,q in o)[:150],file=sys.stderr)
print(json.dumps(res,separators=(',',':')))
