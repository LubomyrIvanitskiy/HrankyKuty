# Bakes the carolers for the map: ready models of people get winter clothes, a walk and a song, and become docs/map/carolers/<name>.bin
# (the format of tools/farm/bake.mjs). Needs Blender as a Python module: pip install bpy
# python bake.py PEOPLE.json OUT_DIR ROCKETBOX_ASSETS [name ...]
import bpy,bmesh,sys,json,struct,math,io,os
import numpy as np
from mathutils import Vector,Matrix
from PIL import Image,ImageFilter
people=json.load(open(sys.argv[1]));OUT=sys.argv[2];ROCK=sys.argv[3];only=sys.argv[4:]
S=512
def clear(): bpy.ops.wm.read_factory_settings(use_empty=True)
def load(p):
    if p.lower().endswith('fbx'): bpy.ops.import_scene.fbx(filepath=p)
    else: bpy.ops.import_scene.gltf(filepath=p)
kind=lambda t:[o for o in bpy.data.objects if o.type==t]
unit=lambda v:np.asarray(v,float)/(np.linalg.norm(v,axis=-1,keepdims=True)+1e-12)
def align(a,b):
    a,b=unit(a),unit(b);v=np.cross(a,b);c=a@b
    if c<-.9999:return -np.eye(3)
    k=np.array([[0,-v[2],v[1]],[v[2],0,-v[0]],[-v[1],v[0],0]]);return np.eye(3)+k+k@k/(1+c)
def rot(axis,a):
    return np.array(Matrix.Rotation(a,3,axis))
# The joints everything is moved by, and what each hangs on.
TREE=dict(hips=None,spine='hips',chest='spine',neck='chest',head='neck',jaw='head',
 armL='chest',foreL='armL',handL='foreL',armR='chest',foreR='armR',handR='foreR',thighL='hips',shinL='thighL',footL='shinL',thighR='hips',shinR='thighR',footR='shinR')
AIM=dict(armL='foreL',foreL='handL',armR='foreR',foreR='handR',thighL='shinL',shinL='footL',thighR='shinR',shinR='footR')
ROCKET=dict(hips='Pelvis',spine='Spine',chest='Spine2',neck='Neck',head='Head',jaw='MJaw',**{a+s:f'{s} {b}' for s in 'LR' for a,b in dict(arm='UpperArm',fore='Forearm',hand='Hand',thigh='Thigh',shin='Calf',foot='Foot',toe='Toe0').items()})
MIXAMO=dict(hips='Hips',spine='Spine',chest='Spine2',neck='Neck',head='Head',**{a+s:w+b for s,w in dict(L='Left',R='Right').items() for a,b in dict(arm='Arm',fore='ForeArm',hand='Hand',thigh='UpLeg',shin='Leg',foot='Foot',toe='ToeBase').items()})
def named(arm,table):
    out={}
    for k,v in table.items():
        for b in arm.data.bones:
            n=b.name.split(':')[-1];n=n.split(' ',1)[1] if n.startswith('Bip') else n.rsplit('_',1)[0] if ':' in b.name else n
            if n==v: out[k]=b.name
    return out
# The walk of a real person, 32 frames, both feet.
def walk(sex):
    clear();load(f'{ROCK}/Animations/all_animations_max_motextr_xy/{sex}_walk_neutral.max.fbx')
    a=kind('ARMATURE')[0];n=named(a,ROCKET);frames=[];rest=None
    for f in range(1,33):
        bpy.context.scene.frame_set(f)
        P={k:np.array(a.matrix_world@a.pose.bones[b].head) for k,b in n.items()}
        R={k:np.array((a.matrix_world@a.pose.bones[b].matrix).to_3x3().normalized()) for k,b in n.items()}
        frames.append((P,R))
    # The body itself stands upright on average: turns are counted from the middle of the walk.
    mean={k:(lambda u,s,v:u@v)(*np.linalg.svd(sum(R[k] for _,R in frames))) for k in n}
    leg=np.linalg.norm(frames[0][0]['thighL']-frames[0][0]['shinL'])+np.linalg.norm(frames[0][0]['shinL']-frames[0][0]['footL'])
    return dict(frames=[(P,{k:R[k]@mean[k].T for k in R}) for P,R in frames],leg=leg,step=1.55)
def tile_plain(cols):
    im=np.zeros((S,S,3));w=S//16
    for i,c in enumerate(cols): im[:,i*w:(i+1)*w]=np.array(c)
    y=np.arange(S)/S;return im*(.62+.38*np.sin(np.pi*y))[:,None,None]
def noise(h,w,s,seed=1):
    r=np.random.default_rng(seed).random((max(2,h//s),max(2,w//s)))*255
    return np.asarray(Image.fromarray(r.astype('uint8')).resize((w,h),3),float)/255-.5
# A quilted jacket: the left half is the front with a zip, the right half the back and the sleeves.
def tile_jacket(c,rows=9,quilt=True,zipper=True):
    y=np.arange(S)/S*rows;f=y%1;sh=(.58+.5*np.sin(np.pi*np.clip(f,0,1))**.6) if quilt is True else np.full(S,.95)
    im=np.ones((S,S,3))*np.array(c)*sh[:,None,None]
    im*=(1+.22*noise(S,S,20)+.12*noise(S,S,7,2)+.06*noise(S,S,2,3))[...,None]
    x=np.arange(S)
    if quilt=='down':
        # The quilted cotton jacket of every village yard: seams from top to bottom, buttons.
        im*=(.62+.42*np.sin(np.pi*((x/26)%1))**.5)[None,:,None]
        im[:,abs(x-S//4-3)<2]*=.45
        yy,xx=np.mgrid[0:S,0:S]
        for b in range(5):im[((yy-60-b*95)/8)**2+((xx-S//4+6)/4)**2<1]=np.array([28,26,24])
    elif zipper:im[:,abs(x-S//4)<2]=np.array([95,95,98]);im[:,(abs(x-S//4)>=2)&(abs(x-S//4)<6)]*=.55
    return im
def tile_knit(rows):
    y,x=np.mgrid[0:S,0:S];im=np.zeros((S,S,3));n=len(rows)
    for i,c in enumerate(rows): im[i*S//n:(i+1)*S//n]=np.array(c)
    v=((x+(abs(y%16-8)))%16)/16;return im*(.72+.4*np.sin(np.pi*v))[...,None]*(1+.12*noise(S,S,9))[...,None]
class Mesh:
    def __init__(s): s.V=[];s.W=[];s.F=[];s.UV=[];s.T=[];s.n=0
    def add(s,V,F,UV,W,tile):
        # F: k x 3 points, UV: k x 3 x 2
        s.V.append(np.asarray(V,float));s.W.append(np.asarray(W,float));s.F.append(np.asarray(F)+s.n);s.UV.append(np.asarray(UV,float));s.T.append(np.full(len(F),tile));s.n+=len(V)
def lathe(rings,n,joint,m,tile,flip=False):
    # rings: [[centre, radius x, radius y, tilt, v]], closed round.
    V=[];F=[];UV=[]
    for c,rx,ry,tilt,v in rings:
        for i in range(n):
            a=2*np.pi*i/n;V.append([c[0]+rx*np.sin(a),c[1]-ry*np.cos(a),c[2]-tilt*np.cos(a)*-1])
    for j in range(len(rings)-1):
        for i in range(n):
            k=(i+1)%n;q=[j*n+i,j*n+k,(j+1)*n+k,(j+1)*n+i];uv=[(i/n*2,rings[j][4]),((i+1)/n*2,rings[j][4]),((i+1)/n*2,rings[j+1][4]),(i/n*2,rings[j+1][4])]
            uv=[(u%1 if e%2==0 else (u%1 or 1),v) for e,(u,v) in enumerate(uv)]
            u0=(i/n*2)%1;uv=[(u0,uv[0][1]),(u0+2/n,uv[1][1]),(u0+2/n,uv[2][1]),(u0,uv[3][1])]
            for t in ((0,1,2),(0,2,3)):F.append([q[e] for e in t]);UV.append([uv[e] for e in t])
    W=np.zeros((len(V),len(JN)));W[:]=joint;m.add(V,F,UV,W,tile)
JN=list(TREE)
one=lambda *q:np.array([dict(q).get(k,0.) for k in JN])
# Fewer triangles with a picture of their own: the colours of the full model are painted anew onto the light one.
def repaint(obs,p,arms):
    ctx=bpy.context
    for o in bpy.data.objects:o.select_set(False)
    for o in obs:o.select_set(True)
    ctx.view_layer.objects.active=obs[0]
    if len(obs)>1:bpy.ops.object.join()
    full=ctx.view_layer.objects.active;light=full.copy();light.data=full.data.copy();ctx.scene.collection.objects.link(light);size=max(full.dimensions)
    bm=bmesh.new();bm.from_mesh(light.data);unitv=max((v.co.length for v in bm.verts));bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=unitv*2e-4);bm.to_mesh(light.data);bm.free()
    n=sum(len(f.vertices)-2 for f in light.data.polygons)
    for o in bpy.data.objects:o.select_set(False)
    light.select_set(True);ctx.view_layer.objects.active=light
    d=light.modifiers.new('d','DECIMATE');d.ratio=min(1,p['triangles']/n)
    if arms:bpy.ops.object.modifier_move_to_index(modifier='d',index=0)
    bpy.ops.object.modifier_apply(modifier='d')
    while light.data.uv_layers:light.data.uv_layers.remove(light.data.uv_layers[0])
    light.data.uv_layers.new(name='u');light.data.materials.clear()
    bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.uv.smart_project(angle_limit=1.15,island_margin=.004);bpy.ops.object.mode_set(mode='OBJECT')
    mat=bpy.data.materials.new('skin');mat.use_nodes=True;im=bpy.data.images.new('skin',1024,1024);nt=mat.node_tree;t=nt.nodes.new('ShaderNodeTexImage');t.image=im;nt.links.new(t.outputs[0],next(q for q in nt.nodes if q.type=='BSDF_PRINCIPLED').inputs['Base Color']);nt.nodes.active=t;light.data.materials.append(mat)
    # For every spot of the new picture: the nearest place on the full model and its colour there.
    me=full.data;me.calc_loop_triangles();tri=me.loop_triangles;PV=np.array([v.co for v in me.vertices]);PF=np.array([t.vertices[:] for t in tri]);PL=np.array([t.loops[:] for t in tri]);PM=np.array([t.material_index for t in tri])
    U=np.zeros(len(me.loops)*2);me.uv_layers.active.data.foreach_get('uv',U);U=U.reshape(-1,2);pics=[]
    for m in me.materials:
        n=next(x for x in m.node_tree.nodes if x.type=='BSDF_PRINCIPLED').inputs['Base Color'].links[0].from_node;mp=None;todo=[n];pic=None
        while todo:
            q=todo.pop()
            if q.type=='TEX_IMAGE' and pic is None:pic=q
            if q.type=='MAPPING':mp=q
            todo+=[l.from_node for i in q.inputs for l in i.links]
        w,h=pic.image.size;px=np.zeros(w*h*4,'f4');pic.image.pixels.foreach_get(px)
        pics.append((px.reshape(h,w,4)[...,:3],np.array(mp.inputs['Scale'].default_value)[:2] if mp else np.ones(2),np.array(mp.inputs['Location'].default_value)[:2] if mp else np.zeros(2)))
    from mathutils.bvhtree import BVHTree
    tree=BVHTree.FromPolygons(PV.tolist(),PF.tolist(),all_triangles=True);Z=1024;out=np.zeros((Z,Z,3));got=np.zeros((Z,Z),bool)
    lm=light.data;lm.calc_loop_triangles();lu=lm.uv_layers.active.data
    for t in lm.loop_triangles:
        A=np.array([lm.vertices[v].co for v in t.vertices]);B=np.array([lu[l].uv for l in t.loops])*Z-.5;x0,y0=np.maximum(np.floor(B.min(0)-1).astype(int),0);x1,y1=np.minimum(np.ceil(B.max(0)+1).astype(int),Z-1)
        e1,e2=B[1]-B[0],B[2]-B[0];det=e1[0]*e2[1]-e1[1]*e2[0]
        if abs(det)<1e-9 or x1<x0 or y1<y0:continue
        X,Y=np.meshgrid(np.arange(x0,x1+1),np.arange(y0,y1+1));dx,dy=X-B[0,0],Y-B[0,1];b1=(dx*e2[1]-dy*e2[0])/det;b2=(dy*e1[0]-dx*e1[1])/det;edge=1.2/max(1,math.sqrt(abs(det)));ok=(b1>-edge)&(b2>-edge)&(b1+b2<1+edge)
        C=np.stack([1-b1-b2,b1,b2],-1)[ok].clip(0,1);C/=C.sum(1,keepdims=True)
        for x,y,c in zip(X[ok],Y[ok],C):
            if got[y,x]:continue
            q_=Vector(c@A);h,m_,i,_=tree.find_nearest(q_)
            if m_.dot(t.normal)<.1:
                # Not the lining: what is seen from outside.
                h2,m_,i2,_=tree.find_nearest(q_+t.normal*size*.012)
                if m_.dot(t.normal)>0:h,i=h2,i2
            v=PV[PF[i]];d0,d1,d2=v[1]-v[0],v[2]-v[0],np.array(h)-v[0];a,b,e,f,g=d0@d0,d0@d1,d1@d1,d2@d0,d2@d1;q=a*e-b*b
            if abs(q)<1e-30:continue
            r=(e*f-b*g)/q;s=(a*g-b*f)/q;px,sc,lo=pics[PM[i]];u=((1-r-s)*U[PL[i][0]]+r*U[PL[i][1]]+s*U[PL[i][2]])*sc+lo
            H,W=px.shape[:2];out[y,x]=px[int((u[1]%1)*H)%H,int((u[0]%1)*W)%W];got[y,x]=True
    for _ in range(8):
        n=np.zeros((Z,Z));sm=np.zeros((Z,Z,3))
        for ax,sh in ((0,1),(0,-1),(1,1),(1,-1)):g=np.roll(got,sh,ax);n+=g;sm+=np.roll(out,sh,ax)*g[...,None]
        new=~got&(n>0);out[new]=(sm/np.maximum(n,1)[...,None])[new];got|=new
    im.pixels.foreach_set(np.concatenate([out,np.ones((Z,Z,1))],-1).astype('f4').ravel())
    bpy.data.objects.remove(full);return light
def body(p):
    clear();rocket=p.get('rocket')
    path=f'{ROCK}/Avatars/{rocket}/Export/{rocket.split("/")[-1]}.fbx' if rocket else p['file']
    load(path)
    for o in list(kind('MESH')):
        if o.name.startswith('Icosphere'): bpy.data.objects.remove(o)
    arms=kind('ARMATURE');obs=kind('MESH');src={}
    if arms:
        a=arms[0];n=named(a,ROCKET if rocket else MIXAMO)
        for b in a.pose.bones:b.matrix_basis.identity()
        a.data.pose_position='REST';bpy.context.view_layer.update()
        J={k:np.array(a.matrix_world@a.data.bones[b].head_local) for k,b in n.items()}
        # Every bone of the model belongs to the nearest of ours above it.
        back={b:k for k,b in n.items() if k in TREE};own={}
        for b in a.data.bones:
            q=b
            while q and q.name not in back:q=q.parent
            own[b.name]=back[q.name] if q else 'hips'
    else: J={k:np.array(v,float) for k,v in p['joints'].items()}
    tiles=[];m=[];total=sum(len(f.vertices)-2 for q in obs for f in q.data.polygons)
    if not rocket:obs=[repaint(obs,p,arms)]
    total=sum(len(f.vertices)-2 for q in obs for f in q.data.polygons)
    for o in obs:
        for md in list(o.modifiers):
            if md.type!='ARMATURE':o.modifiers.remove(md)
        bpy.context.view_layer.objects.active=o
        if rocket and total>p['triangles']:
            d=o.modifiers.new('d','DECIMATE');d.ratio=p['triangles']/total
            if arms: bpy.ops.object.modifier_move_to_index(modifier='d',index=0)
            bpy.ops.object.modifier_apply(modifier='d')
        me=o.data;me.calc_loop_triangles();M=np.array(o.matrix_world)
        V=np.array([v.co for v in me.vertices])@M[:3,:3].T+M[:3,3]
        W=np.zeros((len(V),len(JN)))
        if arms:
            for v in me.vertices:
                for g in v.groups:
                    b=own.get(o.vertex_groups[g.group].name)
                    if b:W[v.index,JN.index(b)]+=g.weight
        uvl=me.uv_layers.active.data
        for mi,mat in enumerate(me.materials):
            t=[q for q in me.loop_triangles if q.material_index==mi]
            if not t or any(w in mat.name.lower() for w in p.get('drop',['opacity'])):continue
            img,scale,loc=None,(1,1),(0,0)
            if rocket:
                folder=f'{ROCK}/Avatars/{rocket}/Textures';w='head' if 'head' in mat.name.lower() else 'body'
                img=Image.open(next(f'{folder}/{f}' for f in sorted(os.listdir(folder)) if f.endswith(w+'_color.tga'))).convert('RGB')
            else:
                bs=next(n for n in mat.node_tree.nodes if n.type=='BSDF_PRINCIPLED');n=bs.inputs['Base Color'].links[0].from_node
                while n.type!='TEX_IMAGE':n=next(l.from_node for i in n.inputs for l in i.links)
                w,h=n.image.size;img=Image.fromarray((np.array(n.image.pixels[:]).reshape(h,w,4)[::-1,:,:3]*255).clip(0,255).astype('uint8'))
            key=mat.name;k=next((i for i,q in enumerate(tiles) if q[0]==key),None)
            if k is None:k=len(tiles);tiles.append((key,np.asarray(img.resize((S,S),Image.LANCZOS),float)))
            uv=np.array([[(uvl[l].uv[0],1-uvl[l].uv[1]) for l in q.loops] for q in t])
            m.append((V,np.array([q.vertices[:] for q in t]),uv,W,k))
    return J,m,tiles
# A model without joints: every point goes with the bones that are near it, the borders are smoothed.
def weigh(V,F,J,p):
    seg=dict(hips=('hips','spine'),spine=('spine','chest'),chest=('chest','neck'),neck=('neck','head'),head=('head','top'),**{a+s:(a+s,b+s) for s in 'LR' for a,b in dict(arm='fore',fore='hand',hand='tip',thigh='shin',shin='foot',foot='toe').items()})
    R=dict(hips=.2,spine=.2,chest=.2,neck=.08,head=.12,arm=.075,fore=.07,hand=.06,thigh=.1,shin=.08,foot=.07);R.update(p.get('radius',{}))
    D=np.full((len(V),len(JN)),1e3)
    for k,(a,b) in seg.items():
        A,B=J[a],J[b];t=np.clip(((V-A)@(B-A))/((B-A)@(B-A)),0,1);D[:,JN.index(k)]=np.linalg.norm(V-A-t[:,None]*(B-A),axis=1)/R[k.rstrip('LR')]
    W=np.exp(-((D-D.min(1,keepdims=True))*7));W/=W.sum(1,keepdims=True)
    e=np.concatenate([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]);deg=np.zeros(len(V));np.add.at(deg,e[:,0],1);np.add.at(deg,e[:,1],1)
    for _ in range(6):
        N=np.zeros_like(W);np.add.at(N,e[:,0],W[e[:,1]]);np.add.at(N,e[:,1],W[e[:,0]]);W=.5*W+.5*N/np.maximum(deg,1)[:,None]
    return W/W.sum(1,keepdims=True)
def even(V,F,times):
    _,g=np.unique(np.round(V/1e-4).astype(np.int64),axis=0,return_inverse=True);g=g.ravel();n=g.max()+1;G=np.zeros((n,3));G[g]=V;f=g[F];e=np.concatenate([f[:,[0,1]],f[:,[1,2]],f[:,[2,0]]]);deg=np.zeros(n);np.add.at(deg,e[:,0],1);np.add.at(deg,e[:,1],1);X=G
    for _ in range(times):
        N=np.zeros((n,3));np.add.at(N,e[:,0],X[e[:,1]]);np.add.at(N,e[:,1],X[e[:,0]]);X=np.where(deg[:,None]>0,.45*X+.55*N/np.maximum(deg,1)[:,None],X)
    return X[g]
def normals(V,F):
    # Points at one place share a normal, or the seams of the picture would show.
    _,g=np.unique(np.round(V/1e-4).astype(np.int64),axis=0,return_inverse=True);g=g.ravel()
    f=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]);N=np.zeros((g.max()+1,3))
    for i in range(3):np.add.at(N,g[F[:,i]],f)
    return unit(N[g])
def cut(V,W,F,UV,T,point,normal,where):
    # Splits the triangles that cross a plane, among those named in where.
    d=(V-point)@unit(normal);nv,nw,nf,nu,nt=[V],[W],[],[],[];n=len(V);made={}
    for i,f in enumerate(F):
        s=d[f]>0
        if not where[i] or s.all() or not s.any():nf.append(f);nu.append(UV[i]);nt.append(T[i]);continue
        k=next(j for j in range(3) if s[j]!=s[(j+1)%3] and s[j]!=s[(j+2)%3]);a,b,c=f[k],f[(k+1)%3],f[(k+2)%3];ua,ub,uc=UV[i][k],UV[i][(k+1)%3],UV[i][(k+2)%3]
        def mid(x,y,ux,uy):
            nonlocal n
            t=d[x]/(d[x]-d[y]);key=(min(x,y),max(x,y))
            if key not in made:made[key]=n;nv.append((V[x]+t*(V[y]-V[x]))[None]);nw.append((W[x]+t*(W[y]-W[x]))[None]);n+=1
            return made[key],ux+t*(uy-ux)
        p,up=mid(a,b,ua,ub);q,uq=mid(a,c,ua,uc)
        for tri,uv in (((a,p,q),(ua,up,uq)),((p,b,c),(up,ub,uc)),((p,c,q),(up,uc,uq))):nf.append(tri);nu.append(uv);nt.append(T[i])
    return np.concatenate(nv),np.concatenate(nw),np.array(nf),np.array(nu,float),np.array(nt)
def dress(p,J,V,W,F,UV,T,tiles,extra):
    w=lambda *k:W[:,[JN.index(q) for q in k]].sum(1);H=V[:,2].max()-V[:,2].min();s=H/1.75
    if 'jacket' in p:
        c=p['jacket'];hem=J['hips'][2]-c.get('long',.12)*s
        for S_ in 'LR':
            d=J['hand'+S_]-J['fore'+S_];on=w('fore'+S_,'hand'+S_)[F].min(1)>.5;V,W,F,UV,T=cut(V,W,F,UV,T,J['hand'+S_]-.012*unit(d),d,on);w=lambda *k:W[:,[JN.index(q) for q in k]].sum(1)
        low=w('hips','thighL','thighR','spine')[F].min(1)>.4;V,W,F,UV,T=cut(V,W,F,UV,T,np.array([0,0,hem]),np.array([0,0,1]),low)
        up=w('neck','chest','head')[F].min(1)>.5;V,W,F,UV,T=cut(V,W,F,UV,T,J['neck']+np.array([0,0,p.get('collar',.02)*s]),np.array([0,.35,1]),up)
        w=lambda *k:W[:,[JN.index(q) for q in k]].sum(1)
        C=V[F].mean(1);N=normals(V,F);fn=unit(np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]))
        hand=np.zeros(len(F),bool);sleeve=np.zeros(len(F),bool)
        for S_ in 'LR':
            d=unit(J['hand'+S_]-J['fore'+S_]);side=w('arm'+S_,'fore'+S_,'hand'+S_)[F].mean(1)>.5;past=(C-J['hand'+S_])@d>-.012;hand|=side&past;sleeve|=side&~past
        trunk=(w('hips','spine','chest','thighL','thighR','neck')[F].mean(1)>.5)&(C[:,2]>hem)&((C-J['neck']-np.array([0,0,p.get('collar',.02)*s]))@np.array([0,.35,1])<0)
        coat=trunk|sleeve
        # The jacket is the same cloth pushed outwards, so what was under it goes.
        idx=np.unique(F[coat]);V=even(V,F[coat],c.get('smooth',2));N=normals(V,F);new=np.full(len(V),-1);new[idx]=len(V)+np.arange(len(idx))
        flare=np.where(w('hips','thighL','thighR','spine')[idx]>.5,.012,0);thick=c.get('thick',.026)*s
        X=V[idx]+N[idx]*(thick+flare)[:,None] if np.ndim(flare) else V[idx]
        jt=len(tiles);tiles.append(('jacket',tile_jacket(c['color'],c.get('rows',9),c.get('quilt',True))))
        FC=F[coat];uv=np.zeros((len(FC),3,2));top=J['neck'][2]+.1*s
        for i,f in enumerate(np.where(coat)[0]):
            P=V[F[f]]
            if sleeve[f]:
                S_='L' if C[f,0]>J['hips'][0] else 'R';A,B=J['arm'+S_],J['hand'+S_];t=np.clip((P-A)@(B-A)/((B-A)@(B-A)),0,1);uv[i,:,1]=.03+t*.9;uv[i,:,0]=.55+.4*np.clip((P[:,1]-A[1])/.3+.5,0,1)
            else:
                t=np.clip((top-P[:,2])/(top-hem),0,1);x=(P[:,0]-J['hips'][0])/(.6*s);uv[i,:,1]=.02+t*.95;uv[i,:,0]=np.clip(.25+x*.46,.01,.49) if fn[f,1]<0 else np.clip(.75+x*.46,.51,.99)
        V=np.concatenate([V,X]);W=np.concatenate([W,W[idx]])
        F=np.concatenate([F[~coat],new[FC]]);UV=np.concatenate([UV[~coat],uv]);T=np.concatenate([T[~coat],np.full(len(FC),jt)]);hand=np.concatenate([hand[~coat],np.zeros(len(FC),bool)])
        if 'mittens' in p:
            pt=len(tiles);tiles.append(('mittens',tile_plain([p['mittens']])));T=np.where(hand,pt,T);UV=UV.copy();UV[hand,:,0]=.03
            z=V[F[hand]];UV[hand,:,1]=np.clip((z[...,2]-z[...,2].min())/(np.ptp(z[...,2])+1e-9),.1,.9);i=np.unique(F[hand]);N=normals(V,F);V[i]+=N[i]*.007*s
    m=Mesh();m.add(V,F,UV,W,0);m.T=[T]
    hd=W[:,JN.index('head')]+W[:,JN.index('jaw')]>.6;HV=V[hd];top=HV[:,2].max();chin=HV[:,2].min();h=min(top-chin,.27*s)
    if 'hat' in p:
        t=len(tiles);tiles.append(('hat',tile_knit(p['hat'])));z0=top-h*p.get('brow',.44)
        U=HV[(HV[:,2]>top-h*.3)];lo,hi=U.min(0),U.max(0)
        if 'back' in p: hi[1]=min(hi[1],lo[1]+p['back']*s)
        c=(lo+hi)/2;rx,ry=(hi[0]-lo[0])/2+.012*s,(hi[1]-lo[1])/2+.014*s;hh=top-z0+.022*s;tilt=-.02*s
        R=[]
        for e,(z,k,v) in enumerate([(0,1.0,.99),(0,1.1,.97),(.05,1.13,.92),(.22,1.12,.78),(.27,1.03,.75),(.5,.99,.55),(.7,.83,.35),(.87,.58,.2),(.97,.28,.08),(1.0,.03,.02)]): R.append(((c[0],c[1],z0+z*hh),rx*k,ry*k,-tilt*(1-z),v))
        lathe(R,16,one(('head',1)),m,t)
        if p.get('pompom',True):
            q=.032*s;lathe([((c[0],c[1],z0+hh+q*(1-math.cos(a))-.008),q*math.sin(a)+1e-4,q*math.sin(a)+1e-4,0,.05+.1*a) for a in np.linspace(0,np.pi,6)],9,one(('head',1)),m,t)
    if 'scarf' in p:
        t=len(tiles);tiles.append(('scarf',np.transpose(tile_knit(p['scarf']*4),(1,0,2))));q=J['neck']*.45+J['head']*.55
        NV=V[(abs(V[:,2]-q[2])<.03*s)&(np.hypot(V[:,0]-q[0],V[:,1]-q[1])<.105*s)];c=(NV.min(0)+NV.max(0))/2;r=(min(.075*s,np.ptp(NV[:,0])/2),min(.08*s,np.ptp(NV[:,1])/2))
        for dz,k in ((-.028,1.13),(.012,1.0)):
            R=[]
            for a in np.linspace(0,2*np.pi,7):R.append(((c[0],c[1],q[2]+(dz+.026*math.sin(a))*s),r[0]*k+(.02+.024*math.cos(a))*s,r[1]*k+(.02+.024*math.cos(a))*s,-.022*s,.5+.45*math.sin(a/2)))
            lathe(R[::-1],14,one(('neck',.6),('chest',.4)),m,t)
        # One end hangs in front.
        fy=V[(abs(V[:,2]-(J['neck'][2]-.12*s))<.05*s)&(abs(V[:,0]-c[0])<.08*s)][:,1].min();x=c[0]+.045*s
        P=[(x,min(fy,c[1]-r[1]-.045*s),q[2]-.03*s),(x+.01,fy-.03*s,q[2]-.12*s),(x+.015,fy-.034*s,q[2]-.3*s)];VV=[];FF=[];UU=[]
        for i,a in enumerate(P):
            for dx,dy in ((-.04,.012),(-.04,-.012),(.04,-.012),(.04,.012)):VV.append((a[0]+dx*s,a[1]+dy*s,a[2]))
        for j in range(2):
            for i in range(4):
                a,b,c_,d=j*4+i,j*4+(i+1)%4,(j+1)*4+(i+1)%4,(j+1)*4+i;u=[(.1+.8*i/4),(.1+.8*(i+1)/4)]
                FF+=[[a,c_,b],[a,d,c_]];UU+=[[(u[0],j*.5),(u[1],j*.5+.5),(u[1],j*.5)],[(u[0],j*.5),(u[0],j*.5+.5),(u[1],j*.5+.5)]]
        FF.append([8,9,10]);FF.append([8,10,11]);UU+=[[(.1,.9)]*3]*2;m.add(VV,FF,UU,np.tile(one(('chest',1)),(len(VV),1)),t)
    return m
def pose(J,D,hips,over={},arms=1,rest=None):
    # D: turns of the body and directions of the limbs. Answers for every joint its turn and place.
    R={};P={}
    for k,up in TREE.items():
        if k not in J:continue
        if up is None:R[k]=D['turn']['hips'];P[k]=J[k]+hips;continue
        P[k]=P[up]+R[up]@(J[k]-J[up]);R[k]=R[up]
        if k in ('spine','chest','neck','head'):R[k]=D['turn'][k]
        elif k=='jaw':R[k]=R[up]@rot('X',D.get('jaw',0))
        elif k in AIM:
            r=J[AIM[k]]-J[k];want=over.get(k,D['dir'][k])
            if k[:3] in('arm','for') and k not in over and arms<1:want=unit(arms*unit(want)+(1-arms)*unit(R['chest']@r))
            R[k]=align(R[up]@r,want)@R[up]
        elif k.startswith('hand') and PALM:R[k]=np.array(Matrix.Rotation(PALM*(1 if k[-1]=='L' else -1),3,Vector(unit(R[up]@(J[k]-J['fore'+k[-1]])))))@R[up]
        elif k.startswith('foot') and 'toe'+k[-1] in J:R[k]=align(R[up]@(J['toe'+k[-1]]-J[k]),D['dir'][k])@R[up]
    return R,P
def skin(V,W,J,R,P):
    o=np.zeros_like(V)
    for i,k in enumerate(JN):
        if k in J and k in R:o+=W[:,i:i+1]*((V-J[k])@R[k].T+P[k])
    return o
PALM=0
def make(name,p):
    global S,PALM
    PALM=math.radians(p.get('palm',0))
    S=512 if 'rocket' in p else 1024
    G=walk(p['sex']);J,parts,tiles=body(p);m=Mesh()
    for V,F,UV,W,k in parts:m.add(V,F,UV,W,k)
    V,W,F,UV,T=(np.concatenate(q) for q in (m.V,m.W,m.F,m.UV,m.T))
    if not W.any():W=weigh(V,F,J,p)
    W/=W.sum(1,keepdims=True)+1e-9
    k=p['height']/np.ptp(V[:,2]);z=V[:,2].min();o=np.array([J['hips'][0],J['hips'][1],z]);V=(V-o)*k;J={a:(b-o)*k for a,b in J.items()}
    m=dress(p,J,V,W,F,UV,T,tiles,None);V,W,F,UV,T=(np.concatenate(q) for q in (m.V,m.W,m.F,m.UV,m.T))
    leg=sum(np.linalg.norm(J[a]-J[b]) for a,b in (('thighL','shinL'),('shinL','footL')))
    frames=[];over={k:unit(np.array(v,float)) for k,v in p.get('hold',{}).items()};wn,sn=12,8
    def dirs(P):
        q={a:unit(P[b]-P[a]) for a,b in AIM.items()}
        for s in 'LR':q['foot'+s]=unit(P['toe'+s]-P['foot'+s])
        return q
    for i in range(wn):
        P,R=G['frames'][round(i*32/wn)%32];D=dict(turn={a:R[a] for a in('hips','spine','chest','neck','head')},dir=dirs(P),jaw=0)
        frames.append((D,np.zeros(3)))
    still=G['frames'][0][0]
    for i in range(sn):
        a=2*np.pi*i/sn;b=.035*math.sin(a+p.get('phase',0));I=np.eye(3);d={}
        for s,x in (('L',1),('R',-1)):
            d['arm'+s]=unit([x*.2,-.02,-1]);d['fore'+s]=unit([x*.02,-.22,-1]);d['thigh'+s]=unit([x*.05-b*.6,0,-1]);d['shin'+s]=unit([x*.02-b*.6,.02,-1]);d['foot'+s]=unit([x*.25,-1,-.45])
        if arms_rest:=p.get('restarms'):pass
        t=rot('Y',b*.5);frames.append((dict(turn=dict(hips=I,spine=t,chest=t,neck=t@rot('X',-.03),head=t@rot('X',-.06+.05*math.sin(2*a+p.get('phase',0)))),dir=d,jaw=max(0,.2+.16*math.sin(3*a+p.get('phase',0)))),np.array([b*.9*leg,0,0])))
    N0=None;poses=[]
    for D,h in frames:
        R,P=pose(J,D,h,over,p.get('arms',1));X=skin(V,W,J,R,P);X[:,2]-=X[:,2].min();poses.append((X,normals(X,F),P))
    # One point for every place, picture place and tile.
    n=len(tiles);S_=1.5/S;u=np.clip(UV[...,0]-np.floor(UV[...,0]-1e-9)*((UV[...,0]<0)|(UV[...,0]>1)),S_,1-S_);v=UV[...,1]-np.floor(UV[...,1])*((UV[...,1]<0)|(UV[...,1]>1))
    corner=np.stack([F.ravel(),np.round((np.repeat(T,3)+u.ravel())/n*65535).astype(int),np.round(np.clip(v.ravel(),0,1)*65535).astype(int)],1)
    uq,I=np.unique(corner,axis=0,return_inverse=True);I=I.ravel()
    assert len(uq)<65536,len(uq)
    # Blender: x left, -y forward, z up. The map: x right-handed the same, y up, z forward.
    at=lambda X:np.stack([X[:,0],X[:,2],-X[:,1]],1)[uq[:,0]]
    A=[(at(X),at(N)) for X,N,_ in poses];top=max(abs(X).max() for X,_ in A);buf=io.BytesIO()
    for X,N in A:
        N=N/(abs(N).sum(1,keepdims=True)+1e-9);x,y,z=N.T;lx=np.where(y<0,(1-abs(z))*np.where(x<0,-1,1),x);lz=np.where(y<0,(1-abs(x))*np.where(z<0,-1,1),z)
        r=np.zeros(len(X),dtype=[('p','<i2',3),('n','i1',2)]);r['p']=np.round(X/top*32767);r['n']=np.round(np.stack([lx,lz],1)*127);buf.write(r.tobytes())
    buf.write(uq[:,1:].astype('<u2').tobytes());buf.write(I.astype('<u2').tobytes())
    sheet=np.concatenate([np.clip(t,0,255) for _,t in tiles],1).astype('uint8');pic=io.BytesIO();Image.fromarray(sheet).save(pic,'JPEG',quality=84,optimize=True);pic=pic.getvalue();buf.write(pic)
    hand=poses[0][2]['handR'];mk=int(np.argmin(np.linalg.norm(A[0][0]-np.array([hand[0],hand[2],-hand[1]]),axis=1)))
    head=dict(n=len(uq),k=len(I),frames=len(A),unit=float(top),size=[round(float(q),3) for q in np.ptp(A[0][0],0)],clips=dict(walk=dict(at=0,n=wn,time=1.07,speed=round(1.496*leg/G['leg'],3)),idle=dict(at=wn,n=sn,time=3.2)),picture=len(pic),marks=dict(hand=mk))
    h=json.dumps(head,separators=(',',':'))
    h+=' '*(-(len(h)+4)%4);os.makedirs(OUT,exist_ok=True);open(f'{OUT}/{name}.bin','wb').write(struct.pack('<I',len(h))+h.encode()+buf.getvalue())
    print(name,h.strip(),'KB',(len(h)+buf.tell())//1024,'tris',len(I)//3,'hand',[round(float(q),2) for q in hand],{k:round(float(q),2) for k,q in zip('xyz',poses[0][2]['handL'])})
for name,p in people.items():
    if not only or name in only:make(name,p)
