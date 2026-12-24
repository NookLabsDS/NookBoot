from oggetti8 import *
# Ornamenti delle feste per le schermate (non si indossano): 600 punti, senza testa dietro
R2=(0,0,2.5,2.5)
def orn(name): shoot(name,*R2,ppu=240)
def tilt(b,rot=0,x=0,z=0,s=1,pitch=0,yaw=0): bpy.context.view_layer.update();turn(b,Matrix.Translation((x,0,z))@Matrix.Rotation(rot,4,'Y')@Matrix.Rotation(yaw,4,'Z')@Matrix.Rotation(pitch,4,'X')@Matrix.Scale(s,4))
def campana():
    b=now();g=gold(.16);lathe([(0,.80),(.16,.79),(.34,.66),(.42,.40),(.48,.05),(.58,-.28),(.80,-.50),(.86,-.58),(.80,-.60),(.70,-.52)],g,step=8);tube([V((.13*sin(a),0,.90+.13*cos(a))) for a in np.linspace(0,2*pi,40)[:-1]],.03,g,True);ball((0,-.05,-.62),.17,g)
    for z,r in((-.30,.605),(-.38,.665)):ring(z,r,r,.014,g)
    r=mat('r','#b3101c',.35,Sheen_Weight=.8);tilt(b,.18);b=now()
    for s in(-1,1):
        P=[V((s*(.62*sin(t)**2+.02),-.04-.12*sin(t),.30*sin(2*t)*.9)) for t in np.linspace(0,pi,40)];W=np.linspace(-1,1,5)
        grid(lambda u,v,s=s:V((s*.60*sin(v*pi)**.8,-.10-.16*sin(v*2*pi)+(u-.5)*.02,(v-.5)*.0+.30*cos(v*pi)*sin(v*pi)*2*.6+(u-.5)*.26)),8,40,r,closeu=False,solid=.02,sub=1)
        grid(lambda u,v,s=s:V((s*(.05+.38*v)+(u-.5)*.17,-.06-.05*sin(v*5),-.05-.62*v)),8,20,r,closeu=False,solid=.02,sub=1)
    ball((0,-.16,0),.13,r,(1,.8,1));tilt(b,0,.05,.80,.8);orn('campana')
def calza():
    k=noisecol(bump(mat('k','#b01525',.85,Sheen_Weight=.7),60,.5,.02,'wave'),'#8f0f1c','#c81d2e',5)
    P=smooth([(-.05,0,.62),(-.04,0,.1),(-.02,0,-.30),(.18,0,-.62),(.62,0,-.70)],16);N=len(P)
    def f(u,v):
        i=min(N-1,int(v*(N-1)));p=P[i];q=P[min(N-1,i+1)]-P[max(0,i-1)];q.normalize();n=V((-q.z,0,q.x));r=.34*(1-.10*sin(v*pi))*(1 if v<.86 else math.sqrt(max(0,1-((v-.86)/.14)**2)));a=u*2*pi;return p+n*(r*cos(a))+V((0,-r*.55*sin(a),0))
    grid(f,64,90,k,sub=1);w=mat('w','#efe9df',.9);o=lathe([(.36,.52),(.44,.56),(.47,.72),(.44,.88),(.36,.92)],w,1,.62,c=(-.05,0,0));P2,Nn=sample(o,14000);fur(P2,Nn,.10,.0035,hairmat('#fbf7ee',.5,.05),curl=.8)
    c=mat('c','#1f6b3f',.7,Sheen_Weight=.6);tube([V((-.36,0,.80)),V((-.44,0,1.0)),V((-.32,0,1.08)),V((-.26,0,.9))],.025,c)
    cs=[mat('x',q,.15,Coat_Weight=1) for q in('#e8203a','#ffd23f','#2aa0e0')]
    for i,(x,z) in enumerate(((-.22,1.0),(.0,1.08),(.20,.99))):ball((x,.02,z),.16,cs[i])
    orn('calza')
def ball2(p,r,m,sc): return ball(p,r,m,sc,64)
def balloonish(name,col,num=None,metal=0):
    b=now();m=mat('b',col,.07 if not metal else .16,metal,Coat_Weight=1,Subsurface_Weight=0 if metal else .25);lathe([(0,1.0),(.30,.96),(.66,.66),(.76,.24),(.66,-.20),(.36,-.58),(.10,-.76),(.05,-.80),(.10,-.88),(0,-.86)],m,step=10);tube(smooth([(0,0,-.86),(.05,0,-1.0),(-.03,0,-1.12),(.03,0,-1.24)],8),.008,mat('s','#ffffff',.4));tilt(b,.10,-.04,.08);orn(name)
def palloncino(): balloonish('palloncino','#ff5c8a')
def pallonoro(): balloonish('pallonoro','#e0a63a',metal=1)
def pacco():
    b=now()
    def box(c,s,m):
        bm=bmesh.new();bmesh.ops.create_cube(bm,size=1);d=bpy.data.meshes.new('c');bm.to_mesh(d);bm.free();o=link(bpy.data.objects.new('c',d));o.location=c;o.scale=s;d.materials.append(m);q=o.modifiers.new('b','BEVEL');q.width=.025;q.segments=4;return o
    p=bump(mat('p','#6a45c9',.3,Coat_Weight=.5),30,.1,.004);r=mat('r','#ffd23f',.25,.3,Coat_Weight=.6);box((0,0,-.25),(1.3,1.3,1.0),p);box((0,0,.32),(1.42,1.42,.26),p);box((0,0,-.25),(.24,1.33,1.02),r);box((0,0,.32),(.25,1.45,.27),r);box((0,0,-.25),(1.33,.24,1.02),r);box((0,0,.32),(1.45,.25,.27),r)
    for a in np.linspace(0,2*pi,9)[:-1]:
        q=now();grid(lambda u,v:V(((.02+.44*sin(v*pi)**.8)*1,(u-.5)*.22,.0+.40*sin(v*pi*.98)*(v)+.02)),6,28,r,closeu=False,solid=.012,sub=1);turn(q,Matrix.Translation((0,0,.46))@Matrix.Rotation(a,4,'Z'))
    ball((0,0,.58),.13,r,(1,1,.8));tilt(b,0,0,-.08,.92,.38,.62);orn('pacco')
def calici():
    gl=mat('g','#ffffff',.02,Transmission_Weight=1,IOR=1.35,Alpha=.55);w=mat('w','#f0c04a',.08,Transmission_Weight=.3,Coat_Weight=1,Subsurface_Weight=.3);bb=mat('q','#fff6d8',.1,Emission_Color='#fff2c0',Emission_Strength=.5);g=random.Random(3)
    for s in(-1,1):
        b=now();lathe([(0,-1.0),(.34,-1.0),(.33,-.97),(.05,-.90),(.035,-.60),(.04,-.36),(.13,-.24),(.21,.0),(.23,.40),(.20,.86)],gl,step=8,solid=.018);lathe([(0,-.20),(.10,-.19),(.185,.0),(.205,.36),(.0,.36)],w,step=6)
        for i in range(26):a=g.uniform(-1.2,1.2);z=g.uniform(-.05,.34);ball((.17*sin(a),-.205*cos(a),z),g.uniform(.008,.016),bb,seg=10)
        tilt(b,-s*-.26 if 0 else -s*.26,s*.36,.02,1.05)
    st=gold(.2)
    for i in range(7):a=i/7*2*pi;p=V((.0,-.1,1.0));tube([p+V((.07*sin(a),0,.07*cos(a))),p+V((.17*sin(a),0,.17*cos(a)))],.012,st)
    orn('calici')
def anelli():
    g=gold(.12)
    for x,y,t,rx in((-.36,.05,.25,.6),(.34,-.12,-.25,.6)):
        b=now();grid(lambda u,v:(lambda a,c:V(((rx+.055*cos(c))*sin(a),.13*sin(c),(rx+.055*cos(c))*cos(a))))(u*2*pi,v*2*pi),120,24,g);tilt(b,0,x,-.12,1,0,t);[setattr(o,'location',o.location+V((0,y,0))) for o in ()]
    d=mat('d','#ffffff',.0,Transmission_Weight=1,IOR=2.2);b=now();v=[(0,0,-.17)]+[(.16*cos(i/8*2*pi),.16*sin(i/8*2*pi),0) for i in range(8)]+[(.09*cos(i/8*2*pi+.39),.09*sin(i/8*2*pi+.39),.065) for i in range(8)];F=[(0,1+(i+1)%8,1+i) for i in range(8)]+[(1+i,1+(i+1)%8,9+i) for i in range(8)]+[(1+(i+1)%8,9+(i+1)%8,9+i) for i in range(8)]+[tuple(range(9,17))];mesh('d',v,F,mat('d','#e8f6ff',.03,.55,Coat_Weight=1),smooth=False)
    for i in range(4):a=i/4*2*pi+.4;tube([V((.05*cos(a),.05*sin(a),-.16)),V((.165*cos(a),.165*sin(a),.03))],.016,g)
    tilt(b,.12,.40,.70,1.5,.35);orn('anelli')
def fantasma():
    c=bump(mat('c','#f7f6fb',.8,Subsurface_Weight=.4,Sheen_Weight=.4),9,.25,.02);f=lambda u,v:(lambda a:V(((.62*math.sqrt(max(0,1-(1-min(1,v*2.4))**2))+.20*max(0,v-.45)+.07*sin(a*7+1)*max(0,v-.35)*1.5)*sin(a),-(.52*math.sqrt(max(0,1-(1-min(1,v*2.4))**2))+.16*max(0,v-.45)+.07*sin(a*7+1)*max(0,v-.35)*1.5)*cos(a),.90-1.75*v-.05*cos(a*7)*max(0,v-.6)*1.5)))(u*2*pi);b=now();grid(f,160,70,c,sub=1)
    for s in(-1,1):
        P=[V((.10*sin(a),0,.14*cos(a))) for a in np.linspace(0,2*pi,40)[:-1]];puff(P,(s*.22,-.50,.38),1,mat('k','#0b0b12',.1,Coat_Weight=1),.05);q=now();ball((0,0,0),.17,c,(.9,.8,1.5));tilt(q,s*.95,s*.68,.0)
    puff([V((.09*sin(a),0,.13*cos(a))) for a in np.linspace(0,2*pi,40)[:-1]],(0,-.555,.05),1,mat('k','#0b0b12',.2),.05);tilt(b,.08);orn('fantasma')
def uovopasqua():
    b=now()
    def col(D):
        z=np.arccos(np.clip(D[...,2],-1,1));a=np.arctan2(D[...,0],-D[...,1]);C=[srgb(c) for c in('#f7a8c4','#fff3c4','#8fd3c8','#c5b0ea','#ffd27a')];k=np.clip((z/pi*7).astype(int),0,6);o=np.stack(C)[k%5]
        zig=abs(((z/pi*7)%1)-.5-.22*np.sin(a*12))<.10;o=np.where(zig[...,None]&(k%2==0)[...,None],srgb('#ffffff'),o);dt=(((a*10/pi)%1-.5)**2*.5+(((z/pi*7)%1)-.5)**2)<.03;return np.where((dt&(k%2==1))[...,None],srgb('#ffffff'),o)
    m=mat('e','#ffffff',.18,Coat_Weight=.8);vv=lambda a,b:V(((.72*(1-.13*cos(b*pi)))*sin(b*pi)*sin(a*2*pi),-(.72*(1-.13*cos(b*pi)))*sin(b*pi)*cos(a*2*pi),.95*cos(b*pi)));o=grid(vv,128,97,m);uvgrid(o,128,97);h,w=700,1400;q,p=np.mgrid[0:h,0:w];v=(q+.5)/h*pi;u=(p+.5)/w*2*pi;tex(m,col(np.stack([np.sin(v)*np.sin(u),-np.sin(v)*np.cos(u),np.cos(v)],-1)));tilt(b,.16);orn('uovopasqua')
def paperella():
    y=mat('y','#ffcf1f',.12,Coat_Weight=1,Subsurface_Weight=.3);o=mat('o','#ff7a14',.15,Coat_Weight=1);b=now();lathe([(0,-.80),(.42,-.78),(.72,-.52),(.80,-.22),(.66,.02),(.40,.12),(0,.14)],y,1.1,.85,step=8);ball((-.16,-.12,.42),.50,y,seg=64);q=now();lathe([(.0,.5),(.10,.40),(.22,.12),(.0,.0)],y);tilt(q,.9,.62,-.22,1.0);q=now();ball((0,0,0),.30,y,(1.25,.35,.75));tilt(q,-.3,.28,-.30);[setattr(x,'location',x.location) for x in ()]
    ball((-.58,-.34,.32),.20,o,(1.2,.8,.38));ball((-.56,-.32,.25),.17,o,(1.1,.8,.32));k=mat('k','#111116',.05,Coat_Weight=1)
    for x,yy in((-.40,-.50),(-.02,-.58)):ball((x,yy,.55),.075,k,(.9,.5,1.2));ball((x-.02,yy-.045,.59),.022,mat('w','#ffffff',.2,Emission_Color='#ffffff',Emission_Strength=1))
    ball((.40,-.62,-.28),.30,y,(1.1,.35,.70));tilt(b,0,0,.05);orn('paperella')
def candela():
    w=mat('w','#fdf6e6',.35,Subsurface_Weight=.6,Subsurface_Radius=(.3,.2,.1),Coat_Weight=.3);g=gold(.2);lathe([(0,.32),(.20,.33),(.24,.30),(.24,-.60),(0,-.60)],w,step=4,warp=lambda q,a,v:q+V((0,0,.05*sin(3*a)*(1 if v<.45 else 0))));
    lathe([(0,-.60),(.42,-.58),(.52,-.50),(.54,-.52),(.44,-.66),(.12,-.72),(.12,-.86),(.40,-.96),(0,-.98)],g,step=6);tube([V((0,0,.30)),V((.01,0,.44))],.013,mat('k','#1a120c',.9))
    f=mat('f','#ffb52a',.5,Emission_Color='#ffa21a',Emission_Strength=3.2);lathe([(0,.40),(.075,.48),(.10,.58),(.06,.74),(.0,.94)],f,step=8);lathe([(0,.44),(.04,.50),(.05,.58),(.02,.70),(0,.78)],mat('c','#fff6d0',.5,Emission_Color='#fff1c0',Emission_Strength=6),c=(0,-.09,0),step=6);r=mat('l','#f8f8f4',.4,Subsurface_Weight=.3);c=mat('y','#f1c95a',.5);lf=bump(mat('g','#5a7f4a',.5),16,.3,.008,colvar=.2)
    for i in range(7):a=(i-3)*.36;daisy((.50*sin(a),-.46*cos(a),-.54+.03*(i%2)),(sin(a),-1.4*cos(a),.5),.17,r,c,seed=i);leaf((.50*sin(a+.18),-.40*cos(a+.18),-.60),(sin(a)+.2*(-1)**i,-.7,-.55),.30,.07,lf)
    orn('candela')
def diploma():
    p=bump(mat('p','#f3e3bd',.6),8,.15,.008,colvar=.12);b=now();grid(lambda u,v:(lambda a:V(((v-.5)*1.9,-(.17+.045*u*2.2)*cos(a),(.17+.045*u*2.2)*sin(a))))(u*2.2*2*pi),260,6,p,closeu=False,solid=.008);r=mat('r','#b3101c',.3,Sheen_Weight=.7)
    tube([V((0+x,-.285*cos(a),.285*sin(a))) for x in(0,) for a in np.linspace(0,2*pi,60)[:-1]],.03,r,True)
    for s in(-1,1):
        grid(lambda u,v,s=s:V((s*.42*sin(v*pi)**.8,-.32-.06*sin(v*2*pi),.26*sin(2*v*pi)*.8+(u-.5)*.14)),6,36,r,closeu=False,solid=.016,sub=1);grid(lambda u,v,s=s:V((s*(.03+.22*v)+(u-.5)*.13,-.32,-.04-.62*v)),6,16,r,closeu=False,solid=.016,sub=1)
    ball((0,-.36,0),.085,r);tilt(b,-.42,0,.05,1.05);orn('diploma')
def orsetto():
    h=hairmat('#a8703c',.4,.25);k=mat('s','#8a5a30',.9);l=hairmat('#e6c79a',.5,.1);kk=mat('k','#120d0a',.08,Coat_Weight=1);S=[]
    B=[((0,0,.38),.46,(1,.92,.92)),((0,.02,-.42),.52,(1,.85,1)),((-.36,0,.76),.17,(1,.6,1)),((.36,0,.76),.17,(1,.6,1)),((-.50,-.12,-.22),.19,(.8,.9,1.6)),((.50,-.12,-.22),.19,(.8,.9,1.6)),((-.36,-.34,-.80),.23,(.95,1.1,.95)),((.36,-.34,-.80),.23,(.95,1.1,.95))]
    for i,(p,r,s) in enumerate(B):o=ball(p,r,k,s);bpy.context.view_layer.update();P,N=sample(o,9000,i,lambda P,N:N[:,1]<.35);fur(P,N,.075,.0035,h,curl=.5,seed=i)
    for p,r,s in(((0,-.36,.28),.20,(1.1,.75,.85)),((-.36,-.575,-.80),.13,(1,.2,1)),((.36,-.575,-.80),.13,(1,.2,1)),((0,-.36,-.40),.32,(1,.35,1.05))):o=ball(p,r,k,s);bpy.context.view_layer.update();P,N=sample(o,5000,3,lambda P,N:N[:,1]<.2);fur(P,N,.05,.0033,l,curl=.5)
    ball((0,-.56,.36),.075,kk,(1.3,.7,.9));[ball((s*.17,-.43,.47),.055,kk) for s in(-1,1)];r=mat('r','#5aa7d8',.4,Sheen_Weight=.7)
    for s in(-1,1):grid(lambda u,v,s=s:V((s*.34*sin(v*pi)**.8,-.52-.06*sin(v*2*pi),-.02+.20*sin(2*v*pi)*.8+(u-.5)*.13)),6,36,r,closeu=False,solid=.02,sub=1)
    ball((0,-.55,-.02),.07,r);orn('orsetto')
def scopa():
    b=now();w=bump(mat('w','#7a4c26',.6),6,.5,.02,'wave',colvar=.25);tube(smooth([(0,0,1.10),(.02,0,.5),(-.01,0,-.1)],14),.045,w);r=np.random.default_rng(1);n=2600;a=r.random(n)*2*pi;q=np.sqrt(r.random(n));P0=np.stack([.06*q*np.cos(a),.05*q*np.sin(a),np.full(n,-.02)],1);t=np.linspace(0,1,9)[None,:,None];E=np.stack([.36*q*np.cos(a)+r.normal(0,.03,n),.20*q*np.sin(a),-1.02+r.normal(0,.05,n)],1);M=np.stack([.30*q*np.cos(a),.18*q*np.sin(a),np.full(n,-.42)],1);S=P0[:,None]*(1-t)**2+M[:,None]*2*t*(1-t)*1.0+E[:,None]*t**2;strands(S,.009,hairmat('#d9a850',.5,.35),.5);c=mat('c','#b3202a',.6)
    for z,x in((-.10,.10),(-.16,.125),(-.22,.15)):ring(z,x,x*.8,.02,c)
    tilt(b,.55,.05,.0,1.0);orn('scopa')
def pallaspiaggia():
    b=now();C=[srgb(c) for c in('#ff4b55','#ffffff','#2aa0e0','#ffffff','#ffcf33','#ffffff')]
    def f(D): a=(np.arctan2(D[...,0],-D[...,1])+.5)%(2*pi);k=(a/(2*pi)*6).astype(int)%6;o=np.stack(C)[k];return np.where((D[...,2]>.96)[...,None],srgb('#ffffff'),o)
    m=mat('p','#ffffff',.12,Coat_Weight=1,Subsurface_Weight=.15);o=grid(lambda a,c:V((.95*sin(c*pi)*sin(a*2*pi),-.95*sin(c*pi)*cos(a*2*pi),.95*cos(c*pi))),128,97,m);uvgrid(o,128,97);h,w=700,1400;q,p=np.mgrid[0:h,0:w];v=(q+.5)/h*pi;u=(p+.5)/w*2*pi;tex(m,f(np.stack([np.sin(v)*np.sin(u),-np.sin(v)*np.cos(u),np.cos(v)],-1)));tilt(b,.5,0,0,1,.75);orn('pallaspiaggia')
def stellamarina():
    b=now();P=smooth([V((sin(i*pi/5)*(1 if i%2==0 else .42),0,cos(i*pi/5)*(1 if i%2==0 else .42))) for i in range(10)],14,True);m=noisecol(bump(mat('s','#f08a4a',.6,Subsurface_Weight=.3),26,.9,.03,'voronoi'),'#e06a30','#f9b070',4);puff(P,(0,0,0),1,m,.26);d=mat('d','#ffe2bd',.6)
    for i in range(5):
        a=i*2*pi/5
        for k in range(1,9):t=k/9.5;ball((t*sin(a),-.265*math.sqrt(1-min(.98,t)**1.6)-.012,t*cos(a)),.030*(1.1-t*.6),d,seg=12)
    ball((0,-.27,0),.035,d);tilt(b,.2);orn('stellamarina')
def cuorelucido():
    P=[heart(t) for t in np.linspace(0,2*pi,121)[:-1]];b=now();puff(P,(0,0,.0),.95,mat('h','#e01436',.06,.35,Coat_Weight=1),.42);tilt(b,.12);orn('cuorelucido')
def colomba():
    w=mat('w','#f6f6f8',.7,Subsurface_Weight=.3);b=now();q=now();lathe([(0,.62),(.10,.58),(.21,.36),(.26,.05),(.20,-.30),(.10,-.55),(0,-.62)],w,1,.9,step=8);tilt(q,-1.05,0,0);ball((-.58,-.02,.36),.17,w,(1.05,.95,.95));q=now();lathe([(0,.14),(.022,.08),(.045,0)],mat('o','#f0a050',.4));tilt(q,-1.75,-.74,.33);ball((-.64,-.16,.40),.022,mat('k','#111116',.05,Coat_Weight=1));f=bump(mat('f','#fbfbfd',.65,Subsurface_Weight=.3),40,.2,.004,'wave')
    def feather(c,ax,L,W,y):q=now();grid(lambda u,v:V(((u*2-1)*W*sin(pi*min(1,.12+v*.86))**.55,-.03*(1-(u*2-1)**2),L*v)),9,16,f,closeu=False,solid=.008,sub=1);bpy.context.view_layer.update();turn(q,Matrix.Translation((c[0],y,c[1]))@Matrix.Rotation(ax,4,'Y'))
    for l in range(3):
        for i in range(9-l):t=i/8;feather((-.12+.34*t,.10+.05*t),-.35+1.25*t+.04*l,(1.05-.30*t)*(1-.24*l),.085,-.20-.022*l-.004*i)
    for i in range(6):feather((.48,-.26),1.55+.16*(i-2.5),.62,.075,-.02-.005*i)
    for i in range(7):t=i/6;feather((-.20+.26*t,.16),-.75+1.0*t,.85-.2*t,.08,.16+.004*i)
    tilt(b,0,.0,-.18);lf=bump(mat('g','#5f8a4a',.45),16,.3,.008,colvar=.2);tube(smooth([(-.72,-.05,.15),(-.80,-.08,.0),(-.98,-.10,-.14)],8),.012,lf);[leaf((-.76-.055*i,-.08,.06-.045*i),((-.3 if i%2 else .55),-.3,(-.9 if i%2 else -.35)),.20,.05,lf) for i in range(5)];orn('colomba')
if __name__=='__main__':
    for f in sys.argv[1:]:
        reset();globals()[f]()
