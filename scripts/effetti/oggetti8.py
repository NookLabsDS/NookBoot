from oggetti7 import *
# ---- altri oggetti al posto della testa ----
def sph(name,m,col=None,bm=None,R=(1,1,1),st=.5,di=.01,w=1400,h=700):
    vv,uu=np.mgrid[0:h,0:w];v=(vv+.5)/h*pi;u=(uu+.5)/w*2*pi;D=np.stack([np.sin(v)*np.sin(u),-np.sin(v)*np.cos(u),np.cos(v)],-1)
    o=grid(lambda a,b:OC+V((R[0]*sin(b*pi)*sin(a*2*pi),-R[1]*sin(b*pi)*cos(a*2*pi),R[2]*cos(b*pi))),128,97,m);uvgrid(o,128,97);tex(m,col(D) if col else None,bm(D) if bm else None,st,di);return o
def srgb(c): return np.array([x**(1/2.2) for x in lin(c)])
def stripes(m,a,b,scale,axis='Z',edge=.04):
    t=m.node_tree;tc=t.nodes.new('ShaderNodeTexCoord');s=t.nodes.new('ShaderNodeSeparateXYZ');q=t.nodes.new('ShaderNodeMath');q.operation='MULTIPLY';q.inputs[1].default_value=scale;f=t.nodes.new('ShaderNodeMath');f.operation='FRACT';r=t.nodes.new('ShaderNodeValToRGB');r.color_ramp.interpolation='CONSTANT';r.color_ramp.elements[0].color=(*lin(a),1);r.color_ramp.elements[1].position=.5;r.color_ramp.elements[1].color=(*lin(b),1);t.links.new(tc.outputs['Object'],s.inputs[0]);t.links.new(s.outputs['XYZ'.index(axis)],q.inputs[0]);t.links.new(q.outputs[0],f.inputs[0]);t.links.new(f.outputs[0],r.inputs[0]);t.links.new(r.outputs[0],t.nodes['Principled BSDF'].inputs['Base Color']);return m
def pallone():
    g=(1+5**.5)/2;I=np.array([(0,s,t*g) for s in(1,-1) for t in(1,-1)]+[(s,t*g,0) for s in(1,-1) for t in(1,-1)]+[(s*g,0,t) for s in(1,-1) for t in(1,-1)],float);I/=np.linalg.norm(I[0]);H=[]
    for a in range(12):
        for b in range(a):
            for c in range(b):
                if min(I[a]@I[b],I[b]@I[c],I[a]@I[c])>.4:k=I[a]+I[b]+I[c];H.append(k/np.linalg.norm(k))
    C=np.vstack([I/2.327,np.array(H)/2.267]);a=.35;M=np.array([[1,0,0],[0,cos(a),-sin(a)],[0,sin(a),cos(a)]])
    def f(D): s=(D@M)@C.T;o=np.sort(s,-1);return s.argmax(-1)<12,np.clip((o[...,-1]-o[...,-2])/.009,0,1)
    sph('p',mat('p','#ffffff',.32,Coat_Weight=.4),lambda D:(lambda p,e:np.where(p[...,None],srgb('#15161a'),srgb('#f4f4f2'))*(.35+.65*e[...,None]))(*f(D)),lambda D:f(D)[1]**.5,di=.03);shoot('pallone',*OB)
def basket():
    def ln(D): x,y,z=D[...,0],D[...,1],D[...,2];d=np.minimum(np.minimum(abs(x),abs(z)),abs(np.hypot(abs(x)-1.25,z)-.72));return np.clip((d-.012)/.010,0,1)
    m=mat('b','#d9691e',.55);sph('b',m,lambda D:srgb('#17110e')*(1-ln(D)[...,None])+srgb('#d8661c')*ln(D)[...,None],lambda D:ln(D)*.8+.2*(np.random.default_rng(1).random(D.shape[:2])),di=.02);shoot('basket',*OB)
def anguria():
    P=[V((sin(a),0,cos(a))) for a in np.linspace(0,2*pi,121)[:-1]];g=stripes(bump(mat('g','#1f6b2a',.3,Coat_Weight=.4),14,.3,.01),'#1c5a24','#3f9a3a',7,'X');puff(P,OC+V((0,.16,0)),1.06,g,.44);puff(P,OC+V((0,-.24,0)),1.0,mat('w','#e8f2cf',.45,Subsurface_Weight=.2),.16);puff(P,OC+V((0,-.35,0)),.92,noisecol(bump(mat('r','#e0293a',.32,Subsurface_Weight=.35,Coat_Weight=.35),45,.6,.012),'#c81a2c','#f04a55',5),.15)
    k=mat('k','#17100c',.2,Coat_Weight=.6);g=random.Random(3)
    for i in range(26):
        a=i/26*2*pi+g.uniform(-.06,.06);r=(.74,.62)[i%2]+g.uniform(-.03,.03)
        if r<.7 and (abs(sin(a))<.75 and cos(a)<0 or cos(a)>0 and abs(sin(a))>.45):continue
        b=now();ball((0,0,0),.036,k,(.62,.4,1.1),20);turn(b,Matrix.Translation(OC+V((r*sin(a),-.35-.15*math.sqrt(1-(r/.92)**2)-.005,r*cos(a))))@Matrix.Rotation(a,4,'Y'))
    shoot('anguria',*OB)
def limone():
    m=bump(mat('l','#f7d51d',.33,Coat_Weight=.35,Subsurface_Weight=.15),55,.6,.012,'voronoi');b=now();lathe([(0,1.22),(.07,1.20),(.13,1.10),(.30,.98),(.62,.76),(.88,.38),(.96,0),(.88,-.38),(.62,-.76),(.30,-.98),(.15,-1.10),(.06,-1.17),(0,-1.18)],m,.98,.95,step=8);turn(b,Matrix.Translation(OC)@Matrix.Rotation(.0,4,'Y'));lf=bump(mat('g','#2f7a24',.3,Coat_Weight=.4),16,.35,.008,colvar=.15);leaf(OC+V((.0,-.02,1.14)),(.95,-.35,.25),.55,.17,lf,.5,.35);shoot('limone',0,-.17,2.5,2.6)
def fragola():
    m=bump(mat('f','#d3142a',.22,Coat_Weight=.6,Subsurface_Weight=.2,Subsurface_Radius=(.08,.02,.02)),9,.2,.02);pr=[(0,.82),(.35,.86),(.72,.74),(.97,.42),(1.0,.08),(.84,-.38),(.55,-.80),(.25,-1.05),(0,-1.12)];o=lathe(pr,m,1,.85,c=OC,step=8);sd=mat('s','#f1c95a',.4);P=smooth([(r,0,z) for r,z in pr],40)
    for j in range(12):
        z=.62-j*.145;r=min((abs(p.z-z),p.x) for p in P[60:])[1];n=max(3,int(r*20))
        for i in range(n):
            a=(i+.5*(j%2))/n*2*pi
            if cos(a)<0:continue
            ball(OC+V((r*sin(a)*1.003,-r*.85*cos(a)*1.003,z)),.026,sd,(.7,.7,1.25),12)
    lf=bump(mat('g','#3f8a2c',.45),18,.35,.008,colvar=.2)
    for i in range(11):a=i/11*2*pi;leaf(OC+V((0,0,.86)),(sin(a),-cos(a),.10+.2*(i%2)),.62,.15,lf,0,.45)
    tube(smooth([OC+V((0,0,.84)),OC+V((.03,0,1.0)),OC+V((.12,-.02,1.14))],8),.035,lf);shoot('fragola',*OB)
def ciambella():
    d=noisecol(bump(mat('d','#c98a45',.6),20,.3,.01),'#b87433','#dba25e',5);ic=mat('i','#f28bb8',.12,Coat_Weight=.8,Subsurface_Weight=.25);R=.66;T=lambda r,w=lambda a:pi:(lambda u,v:(lambda a,b:OC+V(((R+r*sin(b))*sin(a),-r*.85*cos(b),(R+r*sin(b))*cos(a))))(u*2*pi,(v*2-1)*w(u*2*pi)))
    o=grid(T(.36),120,40,d);grid(T(.385,lambda a:1.35+.13*sin(a*9)+.10*sin(a*5+1)),160,50,ic,solid=.02);g=random.Random(5);cs=[mat('c',c,.3,Coat_Weight=.4) for c in('#ffffff','#ffd23f','#3fb6f0','#6ad06a','#d02a4a')]
    for i in range(150):
        u=g.random();b=g.uniform(-1.05,1.05);a=u*2*pi;x,z=(R+.4*sin(b))*sin(a),(R+.4*sin(b))*cos(a)-.2
        if (abs(abs(x)-.44)<.24 and abs(z-.24)<.15) or (abs(x)<.44 and abs(z+.86)<.2):continue
        p=V((x,-.402*.85*cos(b),z));t=g.uniform(0,pi);q=V((cos(t),0,sin(t)))*.045;tube([p-q,p+q],.014,cs[i%5],res=3)
    shoot('ciambella',*OB)
def pizza():
    g=random.Random(8);P=[V((sin(a)*(1+.02*sin(7*a)+.012*sin(11*a+1)),0,cos(a)*(1+.02*sin(5*a)))) for a in np.linspace(0,2*pi,121)[:-1]];cr=noisecol(bump(mat('c','#c98840',.65),16,.7,.025),'#8f5420','#e2ab62',4);puff(P,OC,1.06,cr,.2);puff(P,OC+V((0,-.15,0)),.90,noisecol(bump(mat('s','#b7230f',.35,Coat_Weight=.3),16,.6,.02),'#981806','#d8411c',7),.10)
    puff(P,OC+V((0,-.185,0)),.84,noisecol(bump(mat('m','#f6d47a',.3,Coat_Weight=.4,Subsurface_Weight=.2),7,.9,.03),'#e88a2a','#fbe7ae',3.2,8,.30,.52),.085)
    sa=noisecol(mat('p','#a5231c',.35,Coat_Weight=.4),'#7d1410','#c8483a',30);bs=bump(mat('b','#2f7d2a',.35,Coat_Weight=.3),14,.4,.01,colvar=.2);D=lambda r:-.185-.085*math.sqrt(max(0,1-(r/.84)**2))-.02
    for a,r in((0,.62),(.72,.70),(-.70,.70),(1.62,.70),(-1.66,.72),(2.42,.72),(-2.4,.72)):ball(OC+V((r*sin(a),D(r),r*cos(a))),.155,sa,(1,.14,1),40)
    for a,r in((.34,.60),(-.36,.66),(2.0,.74),(-2.05,.74),(pi,.77)):leaf(OC+V((r*sin(a),D(r)-.02,r*cos(a)))-V((.06,0,.05)),(1,-.25,.6 if a>0 else -.3),.20,.06,bs,pi/2*0,.2)
    shoot('pizza',*OB)
def uovo():
    P=[V((sin(a)*(1+.10*sin(3*a+.5)+.06*sin(5*a)),0,cos(a)*(1+.08*sin(2*a+1)+.05*sin(4*a)))) for a in np.linspace(0,2*pi,161)[:-1]];puff(P,OC+V((0,.02,0)),1.07,noisecol(mat('o','#d9a45a',.5),'#a8662a','#f0d9a8',8),.10);puff(P,OC,1.04,bump(mat('w','#fdfcf8',.22,Coat_Weight=.6,Subsurface_Weight=.3),5,.4,.04),.14);ball(OC+V((0,-.08,0)),.64,mat('y','#fbb211',.10,Coat_Weight=1,Subsurface_Weight=.35,Subsurface_Radius=(.1,.05,.01)),(1,.45,1),80);shoot('uovo',*OB)
def panettone():
    pp=stripes(bump(mat('p','#6b3b1a',.7),300,.1,.002),'#5a2f14','#6f3f1c',9,'X');b=now();lathe([(0,-1.0),(.86,-1.0),(.90,-.98),(.93,-.5),(.96,.02)],pp,step=5,warp=lambda q,a,v:V((q.x*(1+.012*sin(60*a)),q.y*(1+.012*sin(60*a)),q.z+(.03*abs(sin(30*a)) if v>.95 else 0))),n=360);tube([V((.945*sin(a),-.945*cos(a),-.46)) for a in np.linspace(0,2*pi,120)[:-1]],.022,gold(.2),True)
    cr=noisecol(bump(mat('c','#a8622a',.42,Coat_Weight=.35),7,.8,.035),'#6e3410','#cc8a42',2.4);f=lambda u,v:(lambda t,a:V((1.0*sin(t)*sin(a),-1.0*sin(t)*cos(a),-.12+.98*cos(t)+.10*(1-abs(sin(2*a))**.35)*(cos(t)**2)*0))*(1+.035*noise.noise(V((sin(t)*sin(a)*2.5,sin(t)*cos(a)*2.5,cos(t)*2.5)))))(v*1.68,u*2*pi);grid(f,140,70,cr,sub=1)
    g=random.Random(6);ms=[mat('u','#24120c',.35,Coat_Weight=.4),mat('a','#ef8a1a',.15,Coat_Weight=.7,Subsurface_Weight=.4),mat('k','#5fae3a',.15,Coat_Weight=.7,Subsurface_Weight=.4)];sg=mat('z','#ffffff',.6)
    for i in range(60):
        u,v=g.uniform(-.24,.24),g.uniform(.05,.93);p=f(u%1,v);q=p+OC
        if abs(abs(q.x)-.40)<.27 and abs(q.z-.10)<.18 or abs(q.x)<.42 and q.z<-.25:continue
        ball(p,g.uniform(.035,.06),ms[i%3],(1.2,.7,.8),20)
    for i in range(260):p=f(g.uniform(-.25,.25)%1,g.uniform(.0,.75));ball(p,g.uniform(.008,.017),sg,seg=8)
    bpy.context.view_layer.update();turn(b,Matrix.Translation(OC));shoot('panettone',*OB)
def formaggio():
    g=random.Random(2);H=[]
    for i in range(60):
        d=V((g.gauss(0,1),-abs(g.gauss(0,1)),g.gauss(0,1))).normalized();r=g.choice((.10,.14,.2,.26))
        if d.y>-.15 or (abs(abs(d.x)-.42)<.30+r*.5 and abs(d.z-.30)<.18+r*.5) or (abs(d.x)<.46+r*.4 and abs(d.z+.36)<.22+r*.5) or any((d-e).length<(r+q)*1.02 for e,q in H):continue
        H.append((d,r))
    def h(d):
        for e,r in H:
            t=(d-e).length/r
            if t<1:return -r*.75*math.sqrt(1-t*t)
        return 0
    sq=lambda x:np.sign(x)*abs(x)**.62
    grid(lambda u,v:(lambda d:OC+V((sq(d.x)*.86,sq(d.y)*.72,sq(d.z)*.86))*(1+h(d)))(V((sin(v*pi)*sin(u*2*pi),-sin(v*pi)*cos(u*2*pi),cos(v*pi)))),420,300,bump(mat('f','#f6c32c',.35,Coat_Weight=.3,Subsurface_Weight=.35,Subsurface_Radius=(.1,.06,.02)),6,.12,.02));shoot('formaggio',*OB)
def zuccona():
    m=noisecol(bump(mat('z','#e2700f',.33,Coat_Weight=.3),30,.3,.01),'#c9560a','#f28a1f',3);grid(lambda u,v:OC+V((lambda r:(r*sin(u*2*pi),-r*.92*cos(u*2*pi),(.86-.16*math.exp(-(v/.12)**2))*cos(v*pi)))(1.08*sin(v*pi)**.8*(1-.085*(1-abs(sin(u*2*pi*5.5+pi/2)))**2.2))),220,70,m);st=bump(mat('s','#5a6a2a',.8),20,.8,.03,colvar=.3);tube(smooth([OC+V((0,0,.60)),OC+V((.02,-.02,.85)),OC+V((.10,-.06,1.05)),OC+V((.24,-.08,1.16))],10),lambda t:.13-.06*t,st);shoot('zuccona',*OB)
def cactus():
    g=noisecol(mat('c','#4a8f43',.5,Subsurface_Weight=.15),'#3a7a38','#6bb05c',4);sp=mat('s','#f6efd8',.4);R=random.Random(4)
    def arm(P,r,n=9,ed=6):
        Q=smooth(P,16)
        b=now();N=len(Q)
        def f(u,v):
            w=v*(N-1);i=min(N-2,int(w));c0=Q[i].lerp(Q[i+1],w-i);t=(Q[min(N-1,i+2)]-Q[max(0,i-1)]).normalized();x=V((0,1,0)).cross(t).normalized();y=t.cross(x);e=min(1,(1-v)*ed);k=r*math.sqrt(max(0,1-(1-e)**2))*(1-.13*(1-abs(sin(u*pi*n))));return c0+(x*sin(u*2*pi)-V((0,1,0))*cos(u*2*pi))*k+t*0
        grid(f,n*10,60,g);
        for i in range(int(N*2.4)):
            u=(R.randrange(n)+.5)/n;v=R.uniform(.02,.92);p=f(u,v)
            if p.y>.1 or (abs(p.x)<.62 and -.80<p.z+0<.34 and r>.5 and abs(p.x)<.6):continue
            c=Q[int(v*(N-1))];d=(p-c).normalized()
            for k in range(4):tube([p,p+(d+V((R.gauss(0,.5),R.gauss(0,.3),R.gauss(0,.5)))).normalized()*.085],lambda t:.005*(1-t)+.001,sp,res=1)
    arm([(0,0,-1.35),(0,0,-.5),(0,0,.3),(0,0,1.0)],.80,13,3);arm([(.72,.0,-.45),(1.02,-.02,-.38),(1.10,-.02,-.05),(1.10,-.02,.38)],.17);arm([(-.72,.0,-.70),(-1.02,-.02,-.62),(-1.10,-.02,-.3),(-1.10,-.02,.10)],.17);pk=mat('f','#f0468a',.5,Subsurface_Weight=.3);daisy(V((.22,-.22,.98)),V((.3,-.6,.8)),.24,pk,mat('y','#ffd23f',.6),12,3);shoot('cactus',0,-.17,2.7,2.55)
# ---- altre cose da mettere ----
def tiara():
    head();s=mat('s','#e6e8f0',.10,1);D=mat('d','#ffffff',.0,Coat_Weight=1,Specular_IOR_Level=1,Emission_Color='#dfeaff',Emission_Strength=.35);P=lambda a,h=0:V(((.585+.12*h)*sin(a),-(.60+.12*h)*cos(a),.47+.09*cos(a)+h))
    for h,r in((0,.014),(.055,.010)):tube([P(a,h) for a in np.linspace(-1.5,1.5,90)],r,s)
    for i in range(37):ball(P(-1.44+i*.08,.028)+V((0,-.012,0)),.016,D,seg=12)
    N=11
    for i in range(N):
        c=(i-(N-1)/2)*.22;H=.36*math.exp(-(c/.55)**2)+.11;w=.11
        tube([P(c+w*sin(t)*(1-.0*t),.055+H*(1-abs(cos(t/2)))*1.0) for t in np.linspace(-pi,pi,50)],.009,s);top=P(c,.055+H);q=ball(top+V((0,-.015,.035)),.030 if i!=5 else .05,D,(1,.7,1.35),24);b=now();o=ball((0,0,0),.024+.02*H,D,(1,.6,1.5),24);o.location=P(c,.055+H*.48)+V((0,-.012,0));tube([P(c+t*.10,.055+H*.30-abs(t)*.10*0) for t in(-1,1)],.006,s)
    shoot('tiara',0,.74,1.45,1.05)
def parrucca(name,cols,L=.17,n=60000):
    head();c=V((0,.32,.26));R0=V((.93,.74,.93));dk=mat('b',cols[0] if len(cols)==1 else '#40302a',.95);o=ball(c,1,dk,R0,96);bpy.context.view_layer.update();P,N=sample(o,n,2);k=(P[:,1]<.55);P,N=P[k],N[k];an=(np.arctan2(P[:,0],P[:,2]-.0)/pi+1)/2;ix=np.minimum(len(cols)-1,(an*1.0*len(cols)).astype(int)) if len(cols)>1 else np.zeros(len(P),int)
    if len(cols)>1:t=(P[:,0]/.93+1)/2;ix=np.clip((t*len(cols)+np.random.default_rng(1).normal(0,.10,len(P))).astype(int),0,len(cols)-1)
    for i,cc in enumerate(cols):q=ix==i;fur(P[q],N[q],L,.0019,hairmat(cc,.35,.25),k=9,curl=1.15,jit=.45,clump=900//len(cols),down=.05,seed=i,lenvar=.25)
    shoot(name,0,.34,2.5,2.35)
def afro():parrucca('afro',['#150a06'])
def clownparrucca():parrucca('clownparrucca',['#e0202e','#f28a1a','#f7d021','#35b04a','#2a80e0','#8a3fd0'])
def romano():
    head();m=bump(mat('m','#b98a3a',.26,1),18,.2,.01,colvar=.12);d=gold(.18);lathe([(.60,-.02),(.605,.12),(.57,.35),(.43,.57),(.22,.69),(0,.72)],m,1,1.14,c=(0,0,.42),step=8);lathe([(.62,-.05),(.66,-.02),(.64,.05)],d,1,1.14,c=(0,0,.42),step=5,solid=.02);tube([V((.56*sin(a),-.70*cos(a)-.02,.58+.16*cos(a))) for a in np.linspace(-1.2,1.2,50)],.022,d)
    for s in(1,-1):
        o=[V((x*s,0,z)) for x,z in((.0,.30),(.13,.26),(.12,.02),(.15,-.20),(.06,-.40),(-.03,-.34),(-.07,-.08),(-.10,.12))];b=now();puff(smooth(o,8,True),(0,0,0),1,m,.03);turn(b,Matrix.Translation((s*.60,-.30,.12))@Matrix.Rotation(s*.95,4,'Z'));ball((s*.63,-.36,.36),.035,d)
    red=[hairmat(c,.4,.2) for c in('#b0101c','#d8202c')];g=np.random.default_rng(3)
    for q in range(2):n=16000;a=g.uniform(-1.35,1.35,n);P=np.stack([.57*np.sin(a),g.uniform(-.10,.10,n),.50+.66*np.cos(a)],1);N=np.stack([np.sin(a),0*a,np.cos(a)],1);fur(P,N,.36,.0020,red[q],curl=.05,jit=.05,down=.0,lenvar=.10,seed=q)
    tube([V((.60*sin(a),-.11,.50+.69*cos(a))) for a in np.linspace(-1.38,1.38,60)],.03,d);shoot('romano',0,.62,2.05,1.90)
def faraone():
    head();b1=stripes(mat('f','#e3ab2e',.30,.65),'#e9b23a','#17428f',11,'Z');g=gold(.2);lathe([(.62,-.12),(.66,.05),(.64,.25),(.52,.46),(.28,.60),(0,.64)],b1,1.04,1.16,c=(0,0,.40),step=8)
    for s in(1,-1):
        o=[V((s*x,0,z)) for x,z in((.50,.50),(.70,.42),(.98,-.10),(1.03,-.32),(.90,-.42),(.82,-1.05),(.46,-1.05),(.52,-.55),(.58,-.10),(.56,.25))];puff(smooth(o,8,True),(0,-.12,0),1,b1,.10)
    tube([V((.66*sin(a),-.77*cos(a),.33+.07*cos(a))) for a in np.linspace(-1.3,1.3,60)],.045,g);tube(smooth([(0,-.79,.40),(0,-.86,.55),(0,-.80,.68),(0,-.90,.80)],10),lambda t:.03+.03*sin(t*pi),g);b=now();ball((0,-.90,.82),.045,g,(1,1.3,.8))
    for s in(1,-1):ball((s*.022,-.95,.835),.010,mat('r','#c01020',.1),seg=10)
    shoot('faraone',0,-.0,2.4,2.3)
def sub():
    fr=bump(mat('f','#1258c4',.35,Coat_Weight=.4),60,.1,.003);k=mat('k','#101216',.6);l=lens('#a8dcf0',.18);head();out=lambda a:(.47*np.sign(sin(a))*abs(sin(a))**.6,(.235*np.sign(cos(a))*abs(cos(a))**.7)*(1 if cos(a)>0 else 1-.45*math.exp(-(sin(a)/.35)**2)));A=np.linspace(0,2*pi,161)[:-1];W=lambda x,z,o:V((x,-.72+.55*x*x-o,z-.01));tube([W(*out(a),.04) for a in A],.045,fr,True,6);tube([W(out(a)[0]*1.05,out(a)[1]*1.09,-.02) for a in A],.045,k,True,6)
    vs=[];fs=[];R=14;n=len(A)
    for j in range(R):
        q=1-j/R
        for a in A:x,z=out(a);vs.append(W(x*q,z*q,.06+.02*(1-q*q)))
    vs.append(W(0,0,.08))
    for j in range(R-1):
        for i in range(n):fs.append((j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i))
    fs+=[((R-1)*n+i,(R-1)*n+(i+1)%n,len(vs)-1) for i in range(n)];mesh('l',vs,fs,l)
    for s in(1,-1):grid(lambda u,v:V((s*(.49+.13*u),-.56+.62*u,-.01+(v-.5)*.12)),14,6,k,closeu=False,solid=.02)
    tube(smooth([(.16,-.76,-.50),(.34,-.80,-.62),(.58,-.66,-.52),(.70,-.42,-.15),(.72,-.34,.40),(.70,-.32,.90)],14),.055,fr);tube([V((.70,-.32,.86)),V((.695,-.32,1.02))],.062,mat('o','#ff5a1a',.4));tube([V((.10,-.72,-.49)),V((.20,-.78,-.52))],.05,k);shoot('sub',.10,.22,1.75,1.75)
def ciuccio():
    head();p=mat('p','#7cc6f2',.22,Coat_Weight=.6,Subsurface_Weight=.3);w=mat('w','#ffffff',.25,Coat_Weight=.5);P=[V((.21*sin(a)*(1-.12*cos(2*a)*-1),0,.145*cos(a)*(1-.10*cos(2*a)))) for a in np.linspace(0,2*pi,81)[:-1]];b=now();puff(P,(0,0,0),1,p,.035);ball((0,-.05,0),.075,w,(1,.6,1));tube([V((.085*sin(a),-.085-.03*(1-cos(a)),-.075+.095*cos(a))) for a in np.linspace(0,2*pi,50)[:-1]],.014,w,True,5)
    for s in(1,-1):ball((s*.135,-.030,0),.020,mat('h','#4a9fd4',.4),(1,.3,1.4),16)
    turn(b,Matrix.Translation((0,-.80,-.50)));shoot('ciuccio',0,-.55,.75,.62,640)
def neck():
    nk=lathe([(0,-2),(1.6,-2),(1.6,-.2),(0,-.2)],mat('n','#888888',.6),step=0,c=(0,1.75,0));nk.is_holdout=True
def hawaii():
    neck();g=random.Random(7);pet=[mat('p',c,.5,Subsurface_Weight=.3,Subsurface_Radius=(.05,.03,.02)) for c in('#ff4f8b','#ffb52e','#fff3ea','#e0325a','#ff8a4a')];yc=mat('y','#ffd23f',.6);lf=bump(mat('l','#3f8a3a',.4),16,.3,.006,colvar=.2)
    for i,a in enumerate(np.linspace(-1.75,1.75,24)):
        R=.70+.03*(-1)**i;p=V((R*sin(a),.05-R*.85*cos(a),-1.08-.16*cos(a)+.05*(-1)**i));d=V((sin(a)*.5,-.9,.15*(-1)**i)).normalized();leaf(p,d+V((g.uniform(-1,1),0,g.uniform(-1,1))),.17,.05,lf);daisy(p,d,.125,pet[i%5],yc,6,i)
    shoot('hawaii',0,-1.17,1.95,.80)
def perle():
    neck();m=mat('p','#f6efe6',.14,.05,Coat_Weight=1,Thin_Film_Thickness=350,Subsurface_Weight=.2)
    for R0,dz,n in((.55,.06,46),(.68,-.10,56)):
        for a in np.linspace(-1.8,1.8,n):ball((R0*sin(a),.05-R0*.85*cos(a),-1.02+dz-.13*cos(a)),.031,m,seg=24)
    shoot('perle',0,-1.12,1.7,.62)
def medaglia():
    neck();r=stripes(mat('r','#1f5fc0',.5,Sheen_Weight=.4),'#0e8f47','#d0202c',4.5,'X');r=mat('r','#1a50b0',.45,Sheen_Weight=.5);w=mat('w','#d0202c',.45,Sheen_Weight=.5);g=gold(.16)
    for s in(1,-1):
        A=V((s*.50,-.15,-.72));B=V((0,-.62,-1.50));d=(B-A).normalized();n=d.cross(V((0,-1,0))).normalized()
        for k,mm in((-1,r),(0,mat('w2','#f4f4f2',.5)),(1,w)):grid(lambda u,v:A.lerp(B,v)+n*((u-.5)*.052+k*.052)+V((0,-.10*sin(v*pi)-.002*k,0)),5,20,mm,closeu=False,solid=.008)
    b=now();lathe([(0,.03),(.19,.03),(.20,.05),(.235,.05),(.245,.02),(.245,-.02)],g,step=4);turn(b,Matrix.Translation((0,-.70,-1.70))@Matrix.Rotation(pi/2,4,'X'));puff(dense(starpts(5,.45),3),(0,-.735,-1.70),.13,gold(.3),.25,.0);tube([V((.05*sin(a),-.68,-1.44+.05*cos(a))) for a in np.linspace(0,2*pi,30)[:-1]],.012,g,True);shoot('medaglia',0,-1.36,1.35,1.35)
def cravatta():
    m=stripes(bump(mat('s','#1a2f6a',.35,Sheen_Weight=.5),420,.1,.002,'wave'),'#172a5e','#a81a2a',7,'Z');b=now();puff(smooth([(-.085,0,.09),(.085,0,.09),(.055,0,-.07),(-.055,0,-.07)],4,True),(0,-.03,0),1,m,.05);puff([V(p) for p in [(-.052,0,-.06),(.052,0,-.06),(.10,0,-.55),(.125,0,-.92),(0,0,-1.06),(-.125,0,-.92),(-.10,0,-.55)]],(0,0,0),1,m,.0);turn(b,Matrix.Translation((0,-.40,-1.05)))
    b=now();grid(lambda u,v:V(((u*2-1)*(.050+.075*min(1,v*1.15))*(1 if v<.87 else (1-v)/.13),-.045*(1-(u*2-1)**2)-.03,-.06-1.0*v)),14,60,m,closeu=False,solid=.012);turn(b,Matrix.Translation((0,-.40,-1.05)));shoot('cravatta',0,-1.55,.62,1.35,560)
def bombetta():
    head();m=bump(mat('s','#17130f',.7,Sheen_Weight=.7),160,.2,.003);lathe([(.52,.0),(.525,.15),(.49,.33),(.36,.48),(.18,.545),(0,.56)],m,1,1.12,c=(0,0,.50),step=8);lathe([(.532,.01),(.535,.07),(.530,.13)],mat('r','#050506',.3,Sheen_Weight=.4),1,1.12,c=(0,0,.50),step=4);br=lambda u,v:(lambda a,r:V((r*sin(a),-r*1.08*cos(a),.51+.13*abs(sin(a))**2*v**1.6-.03*v*abs(cos(a)))))(u*2*pi,.50+.24*v);grid(br,120,14,m,solid=.02,sub=1);tube([br(i/120,1) for i in range(120)],.018,m,True,4);shoot('bombetta',0,.76,1.75,.95)
def basco():
    head();m=bump(mat('s','#a8101a',.9,Sheen_Weight=.12),130,.35,.005,colvar=.12);b=now();grid(lambda u,v:(lambda a,t:V((.74*sin(t)*sin(a),-.80*sin(t)*cos(a),.17*cos(t)+.015*sin(a*5)*sin(t))))(u*2*pi,v*pi),90,40,m,sub=1);tube(smooth([(0,0,.15),(.01,0,.21),(.03,0,.26)],6),.016,m);turn(b,Matrix.Translation((.12,.02,.66))@Matrix.Rotation(.22,4,'Y')@Matrix.Rotation(-.10,4,'X'));lathe([(.575,-.03),(.585,.03),(.575,.08)],mat('k','#2a0a0c',.7),1,1.12,c=(0,0,.44),step=4);shoot('basco',.10,.66,1.95,.85)
def rana():
    head();g=noisecol(mat('g','#55a83a',.3,Coat_Weight=.5,Subsurface_Weight=.2),'#3f8f2c','#7cc850',4);headband(mat('b','#3a7f2a',.6));w=mat('w','#fdfdf4',.08,Coat_Weight=1);k=mat('k','#101010',.05,Coat_Weight=1)
    for s in(1,-1):
        c=V((s*.34,-.12,.80));o=ball(c,.23,g,(1,.9,1),64);ball(c+V((0,-.055,.015)),.195,w,(1,1,1),64);ball(c+V((s*-.01,-.215,.02)),.085,k,(1.15,.45,1),40);ball(c+V((.035,-.262,.065)),.020,mat('h','#ffffff',.2,Emission_Color='#ffffff',Emission_Strength=1),seg=12)
        grid(lambda u,v:c+V((.235*sin(v*1.35)*sin(u*2*pi),-.02-.235*sin(v*1.35)*cos(u*2*pi)*.96,.235*cos(v*1.35))),50,16,g,solid=.02)
    shoot('rana',0,.62,1.5,1.0)
def bobbles(name,fn,band,sp):
    head();headband(mat('b',band,.5));m=mat('s',sp,.25,.8)
    for s in(1,-1):
        T=smooth([(s*.24,-.10,.70),(s*.30,-.13,.92),(s*.42,-.18,1.12)],30);tube([p+V((.022*cos(i*.95),.022*sin(i*.95),0)) for i,p in enumerate(T)],.007,m,res=2);b=now();fn(s);turn(b,Matrix.Translation(T[-1]+V((s*.02,0,.08)))@Matrix.Rotation(s*.25,4,'Y'))
    shoot(name,0,.80,1.5,1.25)
def antenne():
    def f(s):
        o=ball((0,0,0),.10,mat('k','#171310',.8));bpy.context.view_layer.update();P,N=sample(o,7000,3);z=np.sin(P[:,2]*60)>0
        fur(P[z],N[z],.05,.0012,hairmat('#f2b81a',.4,.15));fur(P[~z],N[~z],.05,.0012,hairmat('#17120e',.4,.15))
    bobbles('antenne',f,'#17120e','#2a2a2a')
def antennecuore():bobbles('antennecuore',lambda s:puff(dense([heart(t) for t in np.linspace(0,2*pi,49)[:-1]],1),(0,0,.02),.16,glitter('#e0203a',.2),.42,.0),'#c8102e','#e6c0c8')
def mucca():
    sk=noisecol(mat('e','#f6f1ea',.85,Sheen_Weight=.5),'#1c1614','#f6f1ea',4.5,2,.46,.48);pk=mat('p','#efaeb4',.7);head();h=noisecol(bump(mat('h','#d8cbb0',.4,Coat_Weight=.3),12,.4,.02),'#6a5238','#efe6d0',3);headband(mat('b','#1c1614',.8))
    for s in(1,-1):
        tube(smooth([(s*.22,-.14,.64),(s*.33,-.17,.78),(s*.38,-.20,.94),(s*.30,-.24,1.08)],16),lambda t:.075*(1-t)**.7+.006,h);b=now();grid(lambda u,v:V((.125*sin(pi*v**.8)**.8*cos(u*2*pi),.035*sin(u*2*pi)*sin(pi*v),.42*v)),40,24,sk);puff([V((.075*sin(a),0,.14*cos(a))) for a in np.linspace(0,2*pi,30)[:-1]],(0,-.030,.20),1,pk,.012);turn(b,orient((s*.42,-.12,.54),(s*.95,-.12,.10))@Matrix.Rotation(-s*pi/2,4,'Z'))
    shoot('mucca',0,.68,1.95,1.05)
def aviatore():
    g=gold(.12);out=lambda s:[(s*(.225+.185*sin(a)*(1+.10*cos(a))+.018*cos(a)),.150*cos(a)-.03-.055*(1-cos(a))*.5*(1)) for a in np.linspace(0,2*pi,65)[:-1]];l=mat('l','#2a2018',.03,0,Alpha=.86,Coat_Weight=1,Coat_Roughness=0,Specular_IOR_Level=1)
    def ex(w):tube([w(x,.125,.01) for x in np.linspace(-.22,.22,20)],.010,g)
    head();glasses(out,g,l,.012,'aviatore',arm=.009,bridge=.008,flat=True,armz=.05,extra=ex)
def tridocchi():
    l=mat('l','#ff2030',.05,0,Alpha=.62,Coat_Weight=1);t=l.node_tree;tc=t.nodes.new('ShaderNodeTexCoord');s=t.nodes.new('ShaderNodeSeparateXYZ');r=t.nodes.new('ShaderNodeValToRGB');r.color_ramp.interpolation='CONSTANT';q=t.nodes.new('ShaderNodeMath');q.operation='ADD';q.inputs[1].default_value=.5;r.color_ramp.elements[0].color=(*lin('#ff1420'),1);r.color_ramp.elements[1].position=.5;r.color_ramp.elements[1].color=(*lin('#00b8ff'),1);t.links.new(tc.outputs['Object'],s.inputs[0]);t.links.new(s.outputs[0],q.inputs[0]);t.links.new(q.outputs[0],r.inputs[0]);t.links.new(r.outputs[0],t.nodes['Principled BSDF'].inputs['Base Color'])
    sq=lambda v:np.sign(v)*abs(v)**.3;out=lambda s:[(s*(.24+.195*sq(sin(a))),.135*sq(cos(a))-.02) for a in np.linspace(0,2*pi,97)[:-1]];head();glasses(out,mat('w','#f7f7f5',.5),l,.026,'tridocchi',arm=.022,bridge=.028,flat=True,armz=.06)
def groucho():
    k=mat('k','#0e0c0c',.2,Coat_Weight=.6);sk=bump(mat('n','#e0a383',.4,Subsurface_Weight=.4,Subsurface_Radius=(.08,.04,.02),Coat_Weight=.2),40,.2,.004);hm_=hairmat('#17100c',.4,.2)
    def ex(w):
        ball((0,-.80,-.22),.135,sk,(1.05,1,.95),48);tube(smooth([(0,-.72,.03),(0,-.78,-.08),(0,-.84,-.20)],8),lambda t:.055+.05*t,sk)
        for s in(1,-1):
            ball((s*.095,-.78,-.255),.075,sk,(1.1,1,.85),32);o=ball((s*.22,-.72,.235),.05,k,(3.0,.7,.75));bpy.context.view_layer.update();P,N=sample(o,3500,3);fur(P,N,.05,.0015,hm_,curl=.4);o=ball((s*.13,-.76,-.41),.055,k,(2.6,.7,1.0));bpy.context.view_layer.update();P,N=sample(o,6000,4);fur(P,N+np.array([s*.6,0,-.7]),.085,.0016,hm_,curl=.2)
    head();glasses(lambda s:[(s*.235+.165*sin(a),.165*cos(a)-.02) for a in np.linspace(0,2*pi,49)[:-1]],k,lens('#e8f2fa',.10),.024,'groucho',arm=.022,flat=True,armz=.03,extra=ex,shootw=(0,-.08,1.5,1.05))
def leccalecca():
    head();cs=[mat('c',c,.08,Coat_Weight=1,Subsurface_Weight=.3) for c in('#e8203a','#ffffff')];b=now()
    for k in range(2):tube([V(((.012+.0265*t/ (2*pi)*2*.5*2)*cos(t+k*pi),0,(.012+.0265*t/(2*pi)*2)*sin(t+k*pi))) for t in np.linspace(0,2*pi*3.2,160)],.029,cs[k],res=5)
    tube([V((0,0,-.16)),V((0,.0,-.62))],.014,mat('s','#f6f4ee',.5));turn(b,Matrix.Translation((.10,-.86,-.52))@Matrix.Rotation(-.55,4,'Y'));shoot('leccalecca',.18,-.68,.95,.85,600)
def trombetta():
    head();cs=stripes(mat('p','#e0203a',.35,.3),'#d81f3a','#f2c02e',9,'X');g=gold(.2);A=V((0,-.70,-.50));B=V((.16,-.86,-.53));C=V((.80,-1.02,-.50));tube([A,B],lambda t:.030+.03*t,mat('w','#f7f7f5',.3));tube([B,B+(C-B)*.05],.064,g);n=(C-B).normalized();up=V((0,0,1));grid(lambda u,v:B.lerp(C,v)+up*((u-.5)*.105)+V((0,-.012*cos((u-.5)*pi),0)),8,40,cs,closeu=False,solid=.016);tube([C+up*0+V((.055*sin(t)*(1-t/16),0,.0)) +V((0,-.055*(1-cos(t))*(1-t/16),0)) for t in np.linspace(0,4*pi,60)],.05,cs)
    fe=[hairmat(c,.3,.2) for c in('#f2c02e','#2aa0e0','#e0207a')];r=np.random.default_rng(2)
    for q in range(3):N=r.normal(size=(260,3))+np.array([1.6,0,0]);N/=np.linalg.norm(N,axis=1,keepdims=True);fur(np.tile(np.array(C+V((.05,0,0))),(260,1)),N,.24,.0030,fe[q],curl=.5,jit=.2,seed=q)
    shoot('trombetta',.48,-.50,1.35,.62,520)
def capodanno():
    head();m=glitter('#1a1a22',.3,240,.8);R=gold(.2);lathe([(.46,.0),(.445,.2),(.45,.45),(.49,.72),(.495,.74),(.48,.752),(0,.752)],m,1,1.12,c=(0,0,.54),step=5);gl=glitter('#f0b030',.22);lathe([(.470,.012),(.462,.075),(.458,.16)],gl,1,1.12,c=(0,0,.54),step=4);br=lambda u,v:(lambda a,r:V((r*sin(a),-r*1.10*cos(a),.55+.09*abs(sin(a))**3*v**1.5-.035*v*abs(cos(a)))))(u*2*pi,.44+.30*v);grid(br,120,14,m,solid=.018,sub=1);tube([br(i/120,1) for i in range(120)],.016,R,True,4)
    for i,ch in enumerate('2027'):x=(-.27,-.09,.09,.27)[i];text3(ch,.30,gl,(x,-.60+.9*x*x,.88),.022,0,.010)
    g=random.Random(3)
    for i in range(9):
        a=g.uniform(-1,1);b=now();puff(dense(starpts(5,.45),3),(0,0,0),g.uniform(.03,.05),R,.22,g.uniform(0,1));turn(b,Matrix.Translation((.475*sin(a),-.53*cos(a),1.18+g.uniform(-.03,.06)))@Matrix.Rotation(a,4,'Z'))
    shoot('capodanno',0,.84,1.75,1.15)
def mago():
    head();m=bump(mat('s','#2a2a8c',.75,Sheen_Weight=.8),130,.25,.004,colvar=.15);g=glitter('#f0b030',.2);C=lambda z:V((.20*max(0,z-.55)**1.6,.05*z,z));rad=lambda z:.50*(1-z/1.62)**.92+.006
    f=lambda u,v:C(v*1.60)+V((rad(v*1.6)*sin(u*2*pi)*(1+.04*sin(v*26)*v),-rad(v*1.6)*1.12*cos(u*2*pi),.52+.0));grid(f,90,60,m,sub=1);br=lambda u,v:(lambda a,r:V((r*sin(a),-r*1.06*cos(a),.53+.05*sin(3*a+.6)*v+.07*abs(sin(a))**2*v)))(u*2*pi,.48+.40*v);grid(br,120,14,m,solid=.02,sub=1);lathe([(.515,.03),(.50,.10),(.485,.16)],g,1,1.12,c=(0,0,.52),step=4);R=random.Random(4)
    for i,(u,v,s) in enumerate(((-.10,.25,.085),(.09,.36,.06),(-.03,.50,.07),(.14,.20,.05),(-.17,.42,.045),(.05,.66,.05),(-.05,.78,.035),(.01,.18,.045))):
        p=f(u%1,v);a=u*2*pi;b=now();puff(dense(starpts(5,.42),3),(0,0,0),s,g,.18,R.uniform(-.4,.4));turn(b,Matrix.Translation(p+V((sin(a),-cos(a),0))*.012)@Matrix.Rotation(a,4,'Z')@Matrix.Rotation(-.28,4,'X'))
    shoot('mago',.08,1.20,1.95,1.85)
if __name__=='__main__':
    for f in sys.argv[1:]:
        reset();globals()[f]()
