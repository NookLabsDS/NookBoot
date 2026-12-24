from oggetti2 import *
def velo():
    head();g=mat('t','#e8e8ee',.12,1);D=mat('d','#ffffff',.02,.0,Specular_IOR_Level=1,Coat_Weight=1,Emission_Color='#dfe9ff',Emission_Strength=.25);pe=mat('pe','#f6efe6',.2,Coat_Weight=.7)
    P=lambda a,h=0:V(((.575+.12*h)*sin(a),-(.55+.1*h)*cos(a),.50+.12*cos(a)+h))
    for h,r in((0,.014),(.055,.009)): tube([P(a,h) for a in np.linspace(-1.5,1.5,90)],r,g,res=3)
    N=13
    for i in range(N):
        a=-1.3+2.6*i/(N-1);H=.09+.17*cos(a*1.1)**2;p=P(a,H+.03);d=V((sin(a),-cos(a),.1)).normalized();ball(p,.026 if i%2 else .036,pe if i%2 else D,seg=24)
        for s in(-1,1): tube(smooth([P(a+s*.10,.055),P(a+s*.085,.055+H*.45),P(a,H)],8),.0075,g,res=2)
        for k in(.3,.55,.8): ball(P(a,.05+H*k*.85)+d*.008,.014,D,seg=16)
        ball(P(a+.1,.028)+d*.01,.016,D,seg=16)
    m=mat('v','#ffffff',.7,Alpha=.30,Sheen_Weight=.5)
    for lay in range(3):
        for s in(1,-1):
            def f(u,v):
                a=.15+u*1.45;w=.03*sin(u*34+lay*2+v*3)*(.25+v);q=v**.9;x=(.50+.20*q+lay*.03+w)*sin(a)*1.05+.12*q*u;y=-(.42)*cos(a)+.12+lay*.05+w;z=.62+.10*cos(a)-1.75*q*(.55+.45*u);
                if u<.42:z=max(z,.62+.1*cos(a)-.10*q-1.2*q*max(0,u-.2))
                return V((s*x,y+.1,z))
            grid(f,120,60,m,closeu=False)
    shoot('velo',0,-.05,2.1,2.2)
def strega():
    head();f=hatfelt('#17131d',.35);o=hatfelt('#5a1f86');b=mat('b','#e07a10',.4,Sheen_Weight=.4)
    sp=smooth([(0,0,.46),(0,0,.75),(.02,0,1.0),(.10,-.02,1.25),(.24,-.05,1.42),(.40,-.10,1.46)],14);n=len(sp)
    def cn(u,v):
        i=v*(n-1);k=min(n-2,int(i));p=sp[k].lerp(sp[k+1],i-k);t=(sp[k+1]-sp[k]).normalized();y=V((0,1,0));x=y.cross(t).normalized();y=t.cross(x).normalized();a=u*2*pi;r=.54*(1-v)**.9+.012+.03*(noise.noise(V((cos(a)*1.5,sin(a)*1.5,v*9))))*min(1,5*v)+.02*sin(v*30)*v*(1-v);return p+x*r*cos(a)+y*r*1.12*sin(a)
    grid(cn,96,80,f,sub=1)
    def br(u,v): a=u*2*pi;r=.50+.50*v;w=.05*sin(a*3+.6)*v*v+.05*abs(sin(a))**2*v;return V((r*sin(a),-r*1.02*cos(a),.50+w-.05*v*abs(cos(a))))
    grid(br,140,14,f,solid=.016,sub=1);lathe([(.546,.0),(.535,.07),(.505,.15)],b,1,1.13,c=(0,0,.505),step=4);g=gold(.2);y=-.63
    P=[V((x,y-.0,z)) for x,z in((-.10,.50),(.10,.50),(.10,.67),(-.10,.67))];tube(dense(P,8),.017,g,True,4);tube([V((0,y-.01,.50)),V((0,y-.01,.67))],.010,g);shoot('strega',.03,.86,2.15,1.4)
def horns(name,m,path,r,sh,rid=0,extra=None):
    head()
    for s in(1,-1):
        P=smooth([(s*x,y,z) for x,y,z in path],26);tube(P,lambda t:r*(1-t)**.75*(1+rid*abs(sin(t*46))**.6)+.004,m,res=8)
        if extra:extra(s,P)
    shoot(name,*sh)
def diavolo():
    m=bump(mat('h','#a30d14',.22,Coat_Weight=.6,Coat_Roughness=.1),26,.3,.01,colvar=.3);horns('diavolo',m,[(.22,-.28,.50),(.29,-.33,.68),(.42,-.36,.83),(.50,-.36,1.0),(.46,-.38,1.17)],.095,(0,.78,1.35,.95),.07)
def zucca():
    head();sk=bump(mat('z','#e0660a',.35,Coat_Weight=.3),9,.35,.02,colvar=.25);ins=mat('i','#f0a040',.7,Emission_Color='#ff9a20',Emission_Strength=.5);c=V((0,-.02,.98))
    def f(R):
        def q(u,v):
            a=u*2*pi;b=(v-.5)*pi*.985;rb=1+.075*abs(sin(a*5.5+.3))**.7-.075;r=R*rb*cos(b)**.75;dz=.42/.55*R*sin(b)*(1-.18*max(0,sin(b))**6*0)-(.12*math.exp(-(r/.16)**2) if b>0 else -.08*math.exp(-(r/.2)**2))*R/.55;return c+V((r*sin(a),-r*cos(a),dz))
        return q
    o=grid(f(.60),180,60,sk);i=grid(f(.53),120,40,ins)
    cut=[]
    def ex(P):
        n=len(P);vs=[V((x,-1.2,z)) for x,z in P]+[V((x*.9,-.2,z)) for x,z in P];cut.append(mesh('c',vs,[tuple(range(n))[::-1],tuple(range(n,2*n))]+[(k,(k+1)%n,n+(k+1)%n,n+k) for k in range(n)],ins,smooth=False))
    for s in(1,-1): ex([(s*.09,1.03),(s*.29,1.09),(s*.20,1.23)][::s])
    ex([(-.05,.93),(.05,.93),(0,1.02)][::1])
    top=[];bot=[];xs=np.linspace(-.36,.36,25)
    for x in xs:
        zt=.80+.55*x*x;zb=.68+1.25*x*x*.9
        if -.21<x<-.10 or .05<x<.16:zt-=.05
        if -.05<x<.05 :zb+=.05
        top.append((x,zt));bot.append((x,min(zb,zt-.002)))
    ex(bot+top[::-1])
    for k in cut:
        bm=bmesh.new();bm.from_mesh(k.data);bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.to_mesh(k.data);bm.free()
        k.hide_render=True
        for tgt in(o,i):
            m=tgt.modifiers.new('b','BOOLEAN');m.object=k;m.solver='EXACT'
    sd=o.modifiers.new('s','SOLIDIFY');sd.thickness=.06;sd.offset=-1;sd.material_offset=0
    bpy.data.objects.remove(i);
    bk=grid(f(.50),80,30,ins)
    for k in cut:
        m=bk.modifiers.new('b','BOOLEAN');m.object=k;m.solver='EXACT'
    l=bpy.data.lights.new('l','POINT');l.energy=9;l.color=(1,.55,.12);l.shadow_soft_size=.1;q=link(bpy.data.objects.new('l',l));q.location=c
    st=bump(mat('st','#55602b',.7),30,.6,.02,colvar=.3);tube(smooth([c+V((0,0,.28)),c+V((.01,0,.42)),c+V((.06,-.01,.52)),c+V((.14,-.02,.57))],10),lambda t:.075-.03*t+.03*max(0,1-6*t)+.02*max(0,t-.85)*4,st);shoot('zucca',0,.95,1.5,1.35)
def earpair(name,L,W,mfur,inner,col0,at,ax,tipy=0,fl=.05,sh=(0,.8,1.35,.85),band='#111114',n=26000,flop=None,innerfur=None,top=.70):
    head();
    for s in(1,-1):
        b=now()
        def f(u,v):
            a=u*2*pi;w=W*(sin(pi*min(1,(v*.86+.14)))**.7 if flop is not None else (1-v)**.85+.01);yb=.05*w/W;x=w*cos(a);y=yb*sin(a)-(.10*(x/W)**2*W*-6*.12);z=L*v;return V((x,y*(1)-(.0),z))
        o=grid(f,48,40,mat('e',col0,.9));
        pk=mat('i',inner,.75,Subsurface_Weight=.2)
        def fi(u,v): x=(u*2-1)*W*.66*(sin(pi*min(1,(v*.86+.14)))**.7 if flop is not None else (1-v)**.85+.01);return V((x,-.045-.02*(1-(x/W)**2)+.075*(x/W)**2,.05*L+L*.80*v))
        grid(fi,14,20,pk,closeu=False,sub=1)
        M=orient((s*at[0],at[1],at[2]),(s*ax[0],ax[1],ax[2]));M=Matrix.Translation(M.translation)@(V((s*ax[0],ax[1],ax[2])).normalized().rotation_difference(V((0,0,1))).inverted().to_matrix().to_4x4());turn(b,M);bpy.context.view_layer.update()
        nn=M.to_3x3();up=np.array(nn@V((0,0,1)));P,N=sample(o,n,7);loc=np.array([(M.inverted()@V(p)) for p in P]);w0=W*np.array([(sin(pi*min(1,(min(1,max(0,q))*.86+.14)))**.7 if flop is not None else (1-min(1,max(0,q)))**.85+.01) for q in loc[:,2]/L]);keep=~((loc[:,1]<0)&(np.abs(loc[:,0])<w0*.62)&(loc[:,2]>.06*L)&(loc[:,2]<.85*L))
        P,N=P[keep],N[keep];fur(P,N*.6+up*.9,fl,.0011,mfur,curl=.2,jit=.22,clump=500,down=0)
        k=1600;gx=np.random.default_rng(9);sd=gx.choice([-1,1],k);v=gx.uniform(.03,.6,k);p=[]
        for q in range(k):
            r=fi(.5+sd[q]*gx.uniform(.36,.5),v[q]);p.append(M@V(r))
        dirv=np.array([np.array(nn@V((-sd[q]*.55,-.35,.8))) for q in range(k)]);fur(np.array(p),dirv,fl*1.9,.0010,innerfur or mfur,curl=.2,jit=.15,down=0)
    headband(mat('hb',band,.35,Coat_Weight=.4),r=.017,top=top);shoot(name,*sh)
def gatto(): earpair('gatto',.42,.20,hairmat('#17161a',.3,.2),'#d98c98','#141317',(.33,-.12,.52),(.32,-.05,1),innerfur=hairmat('#6b6468',.4,.2),sh=(0,.62,1.35,.95))
def coniglio(): earpair('coniglio',.95,.145,hairmat('#f3efe9',.5,.05),'#eba3ad','#efeae4',(.20,-.12,.58),(.16,-.05,1),sh=(0,.95,1.35,1.5),band='#f1ece6',flop=1,fl=.045)
def aureola():
    head(False);
    ring(1.0,.42,.42,.034,mat('g','#ffbe3a',.25,.6,Emission_Color='#ffb02e',Emission_Strength=.75),tilt=.10)
    shoot('aureola',0,1.0,1.4,.75)
def cowboy():
    head();m=bump(mat('c','#8a5630',.62,Sheen_Weight=.35),38,.28,.008,colvar=.22);bd=bump(mat('b','#2b170c',.4),60,.3,.005);g=mat('s','#cfd2d8',.2,1)
    def cr(u,v):
        a=u*2*pi;x,y=sin(a),-cos(a);H=.60
        if v<.72:
            t=v/.72;r=.545-.075*t-.02*sin(pi*t);z=.50+H*t+.0;rr=r
        else:
            t=(v-.72)/.28;rr=.47*math.sqrt(max(0,1-t*t))*1.0;z=.50+H+.05*sin(t*pi/2)
        px,py=rr*x,rr*1.18*y;h=min(1,max(0,(z-.70)/.40));cz=-.17*math.exp(-(px/.13)**2)*h*(1 if py<.3 else .7);fr=max(0,-py)/.55;pin=.10*h*math.exp(-((abs(px)-.30)/.13)**2)*fr
        return V((px,py+pin,z+cz-.10*h*(max(0,py))-.03*fr*0-pin*.3))
    grid(cr,140,60,m,sub=1)
    def br(u,v): a=u*2*pi;r=.52+.52*v;x=r*sin(a)*1.02;return V((x*(1-.10*v*abs(sin(a))**4),-r*1.08*cos(a),.50+.34*abs(sin(a))**2.6*v**1.6-.09*v*abs(cos(a))**2))
    grid(br,160,18,m,solid=.018,sub=1);tube([br(i/160,1) for i in range(160)],.013,bd,True,3)
    lathe([(.553,.01),(.548,.05),(.540,.095)],bd,1,1.18,c=(0,0,.505),step=3)
    for i in range(-6,7):
        a=i*.2;b=now();puff(dense(starpts(4,.55),4) if i%2 else [V((cos(x),0,sin(x))) for x in np.linspace(0,2*pi,25)[:-1]],(0,0,0),.026,g,.4);turn(b,Matrix.Translation((.552*sin(a),-.655*cos(a),.557))@Matrix.Rotation(a,4,'Z'))
    shoot('cowboy',0,.80,2.2,1.05)
def pirata():
    head();m=hatfelt('#121216',.3);g=gold(.3);bump(g,60,.4,.006);ball((0,0,.62),1,m,(.56,.64,.36))
    N=160
    def fl(u,v):
        a=u*2*pi;c3=.5+.5*cos(3*a+0);front=max(0,cos(a));H=.30+.30*(1-c3)*0+.34*front**1.2*1+.10*max(0,-cos(a));r=.60+.30*abs(sin(a))**2.2*(1-.3*v);k=.10*sin(pi*v)
        x=(r+k)*sin(a)*(1+.10*abs(sin(a))**6);H=H*(1-.55*abs(sin(a))**3);return V((x,-(r*1.08+k-.10*v*front)*cos(a),.46+.02*abs(sin(a))+H*v))
    grid(fl,N,20,m,solid=.02,sub=1);tube([fl(i/N,1) for i in range(N)],.020,g,True,4);bo=bump(mat('bo','#efe7d6',.5),40,.15,.006,colvar=.08);dk=mat('dk','#050505',.9);y=-.74
    fy=lambda z:-(.72-.10*(z-.46)/.64)
    q=lambda x,z,o=0:V((x,fy(z)-.03-o,z))
    ball(q(0,.83),.125,bo,(1,.35,.92));ball(q(0,.745),.075,bo,(1,.45,.75))
    for s in(1,-1):
        ball(q(s*.050,.815,.035),.036,dk,(1,.5,1.05));P=[q(-s*.20,.60,.0),q(s*.20,.735,0)] if False else [q(-s*.23,.575),q(s*.23,.70)];tube(P,.019,bo)
        for p,sg in((P[0],-1),(P[1],1)):
            for d in(.02,-.02):ball(p+V((s*sg*.012,0,d)),.028,bo)
    ball(q(0,.772,.045),.016,dk,(.8,.5,1.2))
    for x in(-.036,-.012,.012,.036): tube([q(x,.735,.032),q(x,.705,.030)],.0035,dk,res=1)
    shoot('pirata',0,.72,2.1,1.0)
def chef():
    head();m=bump(mat('c','#dddcd8',.85,Sheen_Weight=.2),260,.12,.002)
    lathe([(.565,0),(.57,.12),(.575,.27)],m,1,1.12,c=(0,0,.44),step=5,solid=.02)
    def f(u,v):
        a=u*2*pi;pl=abs(sin(a*13+1.5*sin(a*3)));t=v*pi*.98;r=.56+.24*sin(min(t*1.05,pi))**.8 if t<pi/2 else .80*max(0,sin(t))**.6
        r*=1+.05*(pl-.5)*(1-.4*v)+.07*noise.noise(V((sin(a)*2,cos(a)*2,v*3)));z=.70+.60*(1-cos(t))/2*1.05+.05*noise.noise(V((sin(a)*2+5,cos(a)*2,v*2)))*v;return V((r*sin(a),-r*1.05*cos(a),z))
    grid(f,260,60,m,sub=1);shoot('chef',0,.80,1.95,1.25)
def cuori():
    head();headband(mat('hb','#b80f2e',.25,Coat_Weight=.6),r=.018);H=dense([heart(t) for t in np.linspace(0,2*pi,49)[:-1]],1);gl=glitter('#d30d3a',.3);sp=mat('sp','#d8dade',.15,1)
    for s in(1,-1):
        a=V((s*.24,-.10,.66));b=V((s*.36,-.12,1.02));tube([a.lerp(b,t)+V((.022*cos(t*70),.022*sin(t*70),0)) for t in np.linspace(0,1,150)],.0055,sp,res=2);puff(H,b+V((s*.02,0,.13)),.19,gl,.45,s*.22)
    shoot('cuori',0,.72,1.35,1.15)
if __name__=='__main__':
    for f in sys.argv[1:]:
        reset();globals()[f]()
