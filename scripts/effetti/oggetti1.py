from base import *
def ringfur(z0,rx,ry,thick,m,n=26000,L=.075,front=True,tilt=0,cy=0,rad=.0011):
    base=grid(lambda u,v:(lambda a,b:V(((rx+thick*cos(b))*sin(a),cy-(ry+thick*cos(b))*cos(a),z0+thick*1.15*sin(b)+tilt*cos(a))))(u*2*pi,v*2*pi),96,20,mat('fb','#e9e6e2',.9))
    P,N=sample(base,n);c=np.stack([P[:,0]/rx,(P[:,1]-cy)/ry],1);c/=np.linalg.norm(c,axis=1,keepdims=True);C=np.stack([c[:,0]*rx,cy+c[:,1]*ry,z0+0*c[:,0]-tilt*c[:,1]],1);N=P-C;N/=np.linalg.norm(N,axis=1,keepdims=True)
    fur(P,N,L,rad,m,curl=.5,jit=.4,clump=700);return base
def babbo():
    head();red=mat('v','#b3101c',.75,Sheen_Weight=1.0,Sheen_Roughness=.35,Sheen_Tint='#ff7a78');bump(red,95,.25,.004,colvar=.12)
    spine=smooth([(0,0,.42),(.0,0,.68),(.06,-.02,.92),(.22,-.05,1.09),(.44,-.12,1.08),(.60,-.2,.90),(.67,-.25,.68)],14);n=len(spine)
    def f(u,v):
        i=v*(n-1);k=min(n-2,int(i));p=spine[k].lerp(spine[k+1],i-k);t=(spine[k+1]-spine[k]).normalized();y=V((0,1,0));x=t.cross(y).normalized()*-1 if False else y.cross(t).normalized();y=t.cross(x).normalized();r=.60*(1-v)**.72*(1-.0*v)+.05;a=u*2*pi
        w=.035*sin(3*a+9*v)*v+.028*sin(7*v*pi+2*sin(a))*min(1,3*v)*(1-v*.5)+.03*noise.noise(V((cos(a)*1.6,sin(a)*1.6,v*6)));r+=w;return p+x*r*cos(a)*1.0+y*r*sin(a)*1.12*(1 if v>.3 else 1)
    grid(f,96,70,red,sub=1)
    w=hairmat('#f4f1ec',.5,.05);ringfur(.44,.585,.68,.075,w,34000,.085,tilt=-.05)
    p=ball((.675,-.27,.60),.095,mat('q','#eeeeee',.9));P,N=sample(p,15000,2);fur(P,N,.075,.0011,w,curl=.5,jit=.3,clump=300);shoot('babbo',.05,.78,1.8,1.45)
def occhialisole():
    head();blk=mat('k','#08080a',.12,Coat_Weight=1,Coat_Roughness=.03);lensm=mat('l','#050607',.02,Specular_IOR_Level=.8,Coat_Weight=1,Coat_Roughness=0)
    glasses(lambda s:[(s*x,z) for x,z in [(.07,.075),(.16,.115),(.30,.125),(.43,.115),(.455,.06),(.43,-.05),(.37,-.125),(.26,-.15),(.15,-.13),(.085,-.05)]],blk,lensm,.022,'sole',arm=.03)
def glasses(outline,frame,lensm,fr,name,arm=.02,bridge=.02,closed=True,y0=-.70,extra=None,n=10,armz=.07,flat=False,shootw=(0,0,1.32,.62)):
    wrap=lambda x,z,o=0:V((x,y0+.30*x*x-o,z))
    for s in(1,-1):
        P=smooth([(x,0,z) for x,z in outline(s)],n,True) if not flat else [V((x,0,z)) for x,z in outline(s)];pts=[wrap(p.x,p.z) for p in P];r=fr
        c=tube(pts,1,frame,True,4);c.data.splines[0].points.foreach_set('radius',[r]*len(pts));cx=sum(p.x for p in P)/len(P);cz=sum(p.z for p in P)/len(P)
        rings=12;vs=[];fs=[]
        for j in range(rings):
            k=1-j/(rings);
            for p in P:
                x=cx+(p.x-cx)*k;z=cz+(p.z-cz)*k;vs.append(wrap(x,z,.028*(1-k*k)))
        m=len(P)
        for j in range(rings-1):
            for i in range(m):fs.append((j*m+i,j*m+(i+1)%m,(j+1)*m+(i+1)%m,(j+1)*m+i))
        vs.append(wrap(cx,cz,.028));fs+=[((rings-1)*m+i,(rings-1)*m+(i+1)%m,len(vs)-1) for i in range(m)]
        if lensm: mesh('lens',vs,fs,lensm)
        xm=max(abs(p.x) for p in P)
        tube(smooth([wrap(s*(xm-.005),armz),wrap(s*(xm+.05),armz)+V((0,.03,0)),V((s*(xm+.105),y0+.22,armz)),V((s*(xm+.12),y0+.75,armz-.01)),V((s*(xm+.09),y0+1.0,armz-.12))],6),arm,frame,res=4)
    if bridge:
        xi=min(abs(p.x) for p in P);tube(smooth([wrap(-xi-.01,.04),wrap(-xi*.4,.07,.02),wrap(xi*.4,.07,.02),wrap(xi+.01,.04)],8),bridge,frame,res=5)
    if extra:extra(wrap)
    shoot(name,*shootw)
def baffi(name='manubrio',col='#3a2213',mel=.82):
    head();m=hairmat(col,.28,.25,mel=mel);g=np.random.default_rng(3);S=[]
    N=15000
    for s in(1,-1):
        for _ in range(N//2):
            u=g.random();a=g.normal(0,1);x0=-.02+.20*u**1.1;z0=-.335-.065*u-.035*g.random()-.02*a*.3;L=.33-.55*x0+.05*g.normal();off=g.normal(0,.018)
            path=[(x0,z0),(x0+.09,z0-.055),(x0*.55+.23,-.455+off*.8),(x0*.3+.34,-.445+off*.6),(x0*.12+.435,-.385+off*.35),(.47+off*.3,-.32+off*.2)]
            k=int(g.integers(4,7)) if u<.5 else 6;d=.02+.035*g.random()*(1-x0*2.5);P=smooth([(s*x,onhead(x,z,.05+d*(1-.35*i/5)),z) for i,(x,z) in enumerate(path[:k])],4);P=np.array(P);t=np.linspace(0,len(P)-1,14);q=np.stack([np.interp(t,range(len(P)),P[:,j]) for j in range(3)],1);S.append(q)
    strands(S,.0017,m);shoot(name,0,-.42,1.25,.62)
if __name__=='__main__':
    for f in sys.argv[1:]:
        reset();globals()[f]()
