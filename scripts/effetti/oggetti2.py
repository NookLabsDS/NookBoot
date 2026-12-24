from oggetti1 import *
def hatfelt(col,b=.25): return bump(mat('f',col,.88,Sheen_Weight=.7,Sheen_Roughness=.4),120,b,.004,colvar=.14)
def elfo():
    head();gr=hatfelt('#14703a');rd=hatfelt('#b8141f')
    sp=smooth([(0,0,.46),(0,0,.70),(-.05,0,.95),(-.17,-.02,1.17),(-.36,-.06,1.27),(-.52,-.1,1.17)],14);n=len(sp)
    def f(u,v):
        i=v*(n-1);k=min(n-2,int(i));p=sp[k].lerp(sp[k+1],i-k);t=(sp[k+1]-sp[k]).normalized();y=V((0,1,0));x=y.cross(t).normalized();y=t.cross(x).normalized();a=u*2*pi;r=.59*(1-v)**.85+.018+.02*sin(8*v*pi+sin(a)*2)*(1-v)*min(1,4*v)+.02*noise.noise(V((cos(a)*2,sin(a)*2,v*7)));return p+x*r*cos(a)+y*r*1.12*sin(a)
    grid(f,96,70,gr,sub=1);N=11
    def col(u,v):
        a=u*2*pi;z=abs(((u*N)%1)*2-1);h=.13+.12*(1-z);q=v*h;fl=.03+.07*v;return V(((.60+fl)*sin(a),-(.70+fl)*cos(a),.40+q-.02*v*v))
    grid(col,N*16,10,rd,solid=.02,sub=0);ring(.40,.612,.712,.028,rd)
    for i in range(N):
        a=(i+0.5-.5)/N*2*pi
        if cos(a)>-.2:
            u=(i+.0)/N if False else (i+.0)/N
            aa=u*2*pi;bell((.70*sin(aa),-.80*cos(aa),.655),.032)
    bell((-.545,-.11,1.12),.07);shoot('elfo',-.05,.80,1.7,1.25)
def headband(m,z=.60,r=.022,flat=2.2,rx=.585,cy=-.12,top=.80):
    pts=[V((rx*sin(a),cy-.0+.02,-.05+ (top+.05)*cos(a))) for a in np.linspace(-1.45,1.45,60)];return tube(pts,r,m,res=6)
def renna():
    head();an=bump(mat('an','#6b4426',.75),18,.7,.03,colvar=.35)
    for s in(1,-1):
        X=lambda *p:[V((s*x,y,z)) for x,y,z in p]
        tube(smooth(X((.20,-.2,.62),(.24,-.21,.82),(.34,-.22,1.0),(.50,-.24,1.14),(.56,-.28,1.34),(.50,-.32,1.52)),12),lambda t:.05*(1-t)**.55+.012,an)
        for p in [((.25,-.21,.84),(.16,-.27,.95),(.13,-.34,1.10)),((.38,-.225,1.04),(.33,-.27,1.18),(.32,-.32,1.33)),((.50,-.24,1.14),(.64,-.26,1.20),(.74,-.30,1.33)),((.55,-.27,1.28),(.63,-.3,1.38),(.655,-.33,1.49))]: tube(smooth(X(*p),12),lambda t:.036*(1-t)**.6+.008,an)
        # orecchie di pelo
        br=hairmat('#7a4d2b',.4,.3);b=now();o=grid(lambda u,v:V((.105*sin(pi*v**.8)**.8*cos(u*2*pi),.03*sin(u*2*pi)*sin(pi*v),.34*v)),40,24,mat('e','#7a5232',.9));turn(b,orient((s*.44,-.12,.56),(s*.95,-.15,.35)));bpy.context.view_layer.update()
        P,N=sample(o,9000,4);fur(P,N*np.array([1,1,1])+np.array([s*.6,0,.15]),.05,.0011,br,curl=.3,clump=200)
        b=now();puff([V((.6*x.x,0,x.z)) for x in [V((sin(a)*sin(a/2)**.4,0,-cos(a))) for a in np.linspace(.01,2*pi-.01,40)]],(0,0,0),.12,mat('i','#d79a86',.8),.12);turn(b,orient((s*.60,-.17,.62),(s*.95,-.15,.35)))
    w=hairmat('#7a4d2b',.4,.3);o=headband(mat('hb','#5a3820',.9),r=.032,top=.70);P,N=sample(o,16000,5);fur(P,N,.04,.0011,w,clump=300)
    shoot('renna',0,.90,1.75,1.35)
def albero():
    head();core=mat('c','#0c2f18',.9);g=np.random.default_rng(5);S=[];tip=V((0,-.05,1.62));H=1.12;z0=.50;R0=.50
    lathe([(0,z0),(R0*.75,z0),(R0*.35,z0+H*.5),(.01,z0+H*.97)],core,step=1,c=(0,-.05,0))
    br=[];
    for lay in range(15):
        t=lay/15;z=z0+H*t**.95;R=R0*(1-t)**.9+.03;n=int(30*(1-t)+7)
        for i in range(n):
            a=i/n*2*pi+lay*.7+g.normal(0,.06)
            if cos(a)<-.45: continue
            r=R*g.uniform(.86,1.1);br.append((V((sin(a),-cos(a),0)),z,r))
    for d,z,r in br:
        P=[V((0,-.05,z+.05))+d*(r*k)+V((0,0,-.10*r/R0*k*k+.03*k**4)) for k in np.linspace(.15,1,12)];tube(P,.004,core,res=1)
        up=V((0,0,1));sd=d.cross(up)
        for k in range(170):
            t=g.random()**.8;p=P[0].lerp(P[-1],t);i=t*11;q=min(10,int(i));p=P[q].lerp(P[q+1],i-q);an=g.uniform(0,2*pi);n=(sd*cos(an)+up*sin(an)*.8+d*.75).normalized();L=.045*g.uniform(.7,1.1);S.append([p,p+n*L*.5,p+n*L])
    strands(np.array(S),.0021,mat('nd','#1f6b35',.5,Sheen_Weight=.3),.4)
    cols=[mat('b',c,.08,.55,Coat_Weight=1) for c in('#c81522','#e0a63a','#1f6fc0','#c81522','#d9d9e0')];lt=glow('#ffd48a',9)
    for k in range(34):
        t=(k+.5)/34;z=z0+.02+H*.86*t;R=(R0*(1-(z-z0)/H)**.9+.03)*1.0;a=(k*2.4)%(2*pi);a=a-2*pi if a>pi else a;a*=.45
        ball((R*sin(a),-.05-R*cos(a)-.02,z-.02),.040*(1-.4*t),cols[k%5],seg=32)
    for k in range(60):
        t=(k+.5)/60;z=z0+H*.93*t;R=(R0*(1-(z-z0)/H)**.9+.03)*1.02;a=((k*3.9)%2-1)*1.45;ball((R*sin(a),-.06-R*cos(a),z),.010,lt,seg=12)
    puff(starpts(5,.42),(0,-.05,1.70),.12,glitter('#f0b63c'),.28);shoot('albero',0,1.05,1.25,1.65)
def conegrid(m,R=.36,z0=.56,H=.92,cy=-.10,tiltx=0): 
    o=lathe([(R,z0),(R*.5,z0+H*.5),(.004,z0+H)],m,c=(0,cy,0),step=20);uvgrid(o,96,41);return o
def festa():
    head();h,w=400,1200;a=np.zeros((h,w,3));cs=[lin(c) for c in('#e8256b','#ffd23f','#19b5c9','#ff7a1a','#6a3fd0')];yy,xx=np.mgrid[0:h,0:w];k=((xx/w*20+yy/h*3).astype(int))%5
    c2=lambda l:np.array([x**(1/2.2) for x in l]);a=np.array([c2(c) for c in cs])[k]
    m=tex(mat('p','#ffffff',.22,.15,Coat_Weight=.6),a);b=now();conegrid(m);tin=[hairmat(c,.2,.2) for c in('#ffd23f','#e8256b','#19b5c9')];g=np.random.default_rng(1)
    for q,mm in enumerate(tin):
        n=2600;an=g.uniform(0,2*pi,n);P=np.stack([.36*np.sin(an),-.10-.36*np.cos(an),.565+0*an],1);N=np.stack([np.sin(an),-np.cos(an),g.normal(0,.6,n)],1);fur(P,N,.085,.0022,mm,curl=.6,jit=.35,seed=q)
        n=1400;N=g.normal(size=(n,3));N/=np.linalg.norm(N,axis=1,keepdims=True);fur(np.array([[0,-.10,1.50]])+N*.02,N,.13,.0024,mm,curl=.35,jit=.1,seed=q+5)
    turn(b,Matrix.Translation((.07,0,-.02))@Matrix.Rotation(.13,4,'Y'));shoot('festa',.12,.98,1.2,1.4)
def corona():
    head();g=gold(.16);bump(g,45,.10,.004);N=9;R=(.56,.62);z0=.46
    def f(u,v):
        a=u*2*pi;q=abs(((u*N)%1)*2-1);h=.20+.30*(1-q)**1.5;z=v*h;k=1+.20*z;return V((R[0]*k*sin(a),-R[1]*k*cos(a),z0+z))
    grid(f,N*24,16,g,solid=.018)
    for dz,r in((.0,.026),(.13,.016)):ring(z0+dz,R[0]*(1+.2*dz)+.004,R[1]*(1+.2*dz)+.004,r,g)
    for i in range(72):
        a=i/72*2*pi;k=1+.2*.03
        if cos(a)>-.2: ball((R[0]*1.03*sin(a),-R[1]*1.03*cos(a),z0+.034),.011,g,seg=12)
    J=[mat('j',c,.02,0,Coat_Weight=1,Emission_Color=c,Emission_Strength=.25,Specular_IOR_Level=1) for c in('#a8071a','#0a3fae','#067a43')];pe=mat('pe','#f3ece2',.18,0,Coat_Weight=.6)
    for i in range(N):
        a=(i+.5)/N*2*pi
        a=i/N*2*pi+pi/N
        q=.50;k=1+.2*q;ball((R[0]*k*sin(a),-R[1]*k*cos(a),z0+q+.028),.032,pe,seg=32)
        if cos(a)<-.1: continue
        k=1+.2*.235;c=V((R[0]*k*sin(a),-R[1]*k*cos(a),z0+.235));d=V((sin(a),-cos(a),0));o=ball((0,0,0),.042,J[i%3],(1,1.35,.6),32);o.matrix_world=orient(c+d*.012,d)@Matrix.Diagonal((1,1.35,.6,1));o=tube([V((cos(x)*.047,sin(x)*.062,0)) for x in np.linspace(0,2*pi,33)[:-1]],.008,g,True,3);o.matrix_world=orient(c+d*.012,d)
        a+=pi/N;k=1+.2*.07;c=V((R[0]*k*sin(a),-R[1]*k*cos(a),z0+.075));d=V((sin(a),-cos(a),0));o=ball((0,0,0),.026,J[(i+1)%3],seg=24);o.matrix_world=orient(c+d*.012,d)@Matrix.Diagonal((1,1,.6,1))
    vl=mat('ve','#7a0d1c',.8,Sheen_Weight=1.0);ball((0,0,z0+.06),1,vl,(.53,.59,.26));shoot('corona',0,.68,1.55,.95)
def torta():
    head();cr=bump(mat('cr','#fff3e6',.35,Subsurface_Weight=.3,Coat_Weight=.2),30,.08,.006);sp=bump(mat('sp','#f08cab',.5,Subsurface_Weight=.2),60,.35,.008,colvar=.08);ck=mat('ck','#4a2110',.18,0,Coat_Weight=.8)
    plate=mat('pl','#f4f4f4',.12,Coat_Weight=1);z=.66;lathe([(0,z-.03),(.50,z-.03),(.60,z),(.60,z+.012),(.48,z-.005),(0,z-.005)],plate,c=(0,-.05,0),step=0)
    lathe([(0,z),(.45,z),(.46,z+.02),(.46,z+.32),(.44,z+.345),(0,z+.35)],sp,c=(0,-.05,0),step=0,n=128,sub=1)
    N=15;g=random.Random(3);D=[g.uniform(.07,.2) for _ in range(N)]
    def dr(u,v):
        a=u*2*pi;i=int(u*N)%N;q=abs(((u*N)%1)*2-1);d=.05+D[i]*max(0,1-q**3.0)*1.0
        if v<.4:r=.468*(v/.4)**.6;zz=z+.37-.0*v
        else:
            t=(v-.4)/.6;r=.468+.018*sin(pi*min(1,t*1.2))**.5;zz=z+.37-d*t
        return V((r*sin(a),-.05-r*cos(a),zz))
    grid(dr,N*14,26,ck,sub=1)
    for i in range(12):
        a=i/12*2*pi;c=V((.36*sin(a),-.05-.36*cos(a),z+.37));lathe([(.062,0),(.066,.02),(.05,.045),(.03,.075),(.004,.105)],cr,c=c,n=40,warp=lambda q,an,v:c+V(((q-c).x*(1+.16*sin(8*an+v*5)),(q-c).y*(1+.16*sin(8*an+v*5)),(q-c).z)))
    cc=['#19b5c9','#ffd23f','#e8256b','#7a55d8','#54b948']
    for i,x in enumerate((-.26,-.13,0,.13,.26)):
        y=-.22+.0*abs(x);w=mat('w','#fdfdfd',.35);h=.30;o=tube([V((x,y,z+.36)),V((x,y,z+.36+h))],.022,w);st=mat('s',cc[i],.35);tube([V((x+.0225*cos(t*26),y-.0225*sin(t*26),z+.37+t*(h-.02))) for t in np.linspace(0,1,120)],.0075,st,res=2)
        t=z+.36+h;tube([V((x,y,t)),V((x+.003,y,t+.03))],.003,mat('k','#111111'),res=1);ball((x,y,t+.075),.024,glow('#ffb63a',7),(1,1,2.3),24);ball((x,y,t+.065),.013,glow('#fff4cc',22),(1,1,2.2),16)
    for i in range(170):
        a=g.uniform(-1.6,1.6);zz=g.uniform(z+.02,z+.12);d=V((sin(a),-cos(a),0));p=V((0,-.05,zz))+d*.468;t=V((cos(a),sin(a),g.uniform(-1.5,1.5))).normalized()*.014;tube([p-t,p+t],.0045,mat('q',cc[i%5],.3),res=1)
    shoot('torta',0,1.03,1.35,1.05)
def cilindro():
    head();m=mat('s','#0a0a0c',.32,Sheen_Weight=.6,Coat_Weight=.25,Coat_Roughness=.25);bump(m,220,.12,.002);bw=lambda q,a,v:V((q.x,q.y,q.z+.10*(q.x/.8)**2*(1 if abs(math.hypot(q.x,q.y))>.55 else 0)))
    lathe([(.46,.0),(.46,.0),(.445,.2),(.45,.45),(.49,.72),(.495,.74),(.48,.752),(0,.752)],m,1,1.12,c=(0,0,.54),step=5);rb=mat('r','#7d0f1b',.28,Sheen_Weight=.5);bump(rb,300,.15,.002,'wave')
    lathe([(.468,.012),(.458,.075),(.455,.145)],rb,1,1.12,c=(0,0,.54),step=4)
    def br(u,v):
        a=u*2*pi;r=.44+.30*v;up=.09*abs(sin(a))**3*v**1.5;return V((r*sin(a),-r*1.10*cos(a),.55+up-.035*v*abs(cos(a))))
    grid(br,120,14,m,solid=.018,sub=1);tube([br(i/120,1) for i in range(120)],.016,m,True,4);shoot('cilindro',0,.84,1.75,1.15)
def flow(name,wh=(0,.55,1.7,.75)): pass
def fiori():
    head();gr=[bump(mat('l',c,.45,Subsurface_Weight=.1),20,.3,.006,colvar=.2) for c in('#4d7a3a','#2f5c2b','#7d9b5f')];g=random.Random(4);band=lambda a,o=0:V(((.60+o)*sin(a),-(.52+o)*cos(a),.60+.13*(1-cos(a))*0+.0+.14*cos(a)-.10+.0))
    P=lambda a,o=0:V(((.595+o)*sin(a),-(.60+o)*cos(a),.47+.10*cos(a)))
    tube([P(a) for a in np.linspace(-1.75,1.75,60)],.022,gr[1],res=3)
    for i in range(110):
        a=g.uniform(-1.75,1.75);p=P(a,.02);d=V((sin(a),-cos(a),0));ax=(d*g.uniform(.2,.9)+V((cos(a),sin(a),0))*g.uniform(-1,1)+V((0,0,g.uniform(-.7,1)))).normalized();leaf(p,ax,g.uniform(.10,.17),g.uniform(.025,.04),gr[i%3],g.uniform(-.6,.6))
    pet=[mat('p',c,.55,Subsurface_Weight=.25,Subsurface_Radius=(.05,.03,.02),Sheen_Weight=.3) for c in('#f2a3b3','#fff4ea','#e56f8a','#f6c79c')];yc=bump(mat('y','#e2a21c',.8),90,.8,.01)
    for i,a in enumerate(np.linspace(-1.62,1.62,13)):
        d=V((sin(a),-cos(a),.22+.15*sin(i*2.1))).normalized();c=P(a,.03)+V((0,0,.02*(-1)**i))
        if i%3==1: daisy(c+d*.02,d,.085,pet[1],yc,seed=i)
        else: rose(c-d*.02,d,(.125 if i%2==0 else .10),pet[[0,1,2,3][i%4]],22,1,i)
    for i in range(26):
        a=g.uniform(-1.6,1.6);p=P(a,.05)+V((0,0,g.uniform(-.08,.10)));ball(p,.016,pet[g.randrange(4)],seg=16)
    shoot('fiori',0,.52,1.65,.75)
def tocco():
    head();m=bump(mat('b','#0d0e13',.78,Sheen_Weight=.5),260,.35,.002);b=now()
    lathe([(.54,.38),(.55,.5),(.53,.72)],m,1,1.12,step=6,solid=.015);bd=now();mesh('board',[(-.74,-.74,.015),(.74,-.74,.015),(.74,.74,.015),(-.74,.74,.015),(-.74,-.74,-.015),(.74,-.74,-.015),(.74,.74,-.015),(-.74,.74,-.015)],[(0,1,2,3),(7,6,5,4),(0,4,5,1),(1,5,6,2),(2,6,7,3),(3,7,4,0)],m,smooth=False);ball((0,0,.02),.035,m,(1,1,.6))
    M=Matrix.Translation((0,-.02,.80))@Matrix.Rotation(.33,4,'X')@Matrix.Rotation(pi/4+.12,4,'Z')@Matrix.Diagonal((.86,.86,1,1));turn(bd,M)
    g=mat('t','#d29a2a',.45,.2,Sheen_Weight=.5);e=M@V((.72,-.60,.03));c0=M@V((0,0,.04));e=M@V((.70,-.45,.02));K=smooth([c0,c0.lerp(e,.5)+V((0,0,.015)),e,e+V((.03,-.03,-.05)),e+V((.035,-.035,-.22))],12);tube(K,.011,g)
    q=K[-1];ball(q,.026,g,seg=24);R=np.random.default_rng(2);n=900;an=R.uniform(0,2*pi,n);r=R.random(n)**.5;S=[]
    for i in range(n): S.append([q+V((r[i]*.02*cos(an[i]),r[i]*.02*sin(an[i]),0))+V((r[i]*.022*cos(an[i])*k,r[i]*.022*sin(an[i])*k,-.22*k*(1-.06*R.random()))) for k in np.linspace(0,1,6)])
    strands(np.array(S),.0022,hairmat('#d79c28',.3,.2),.9);tube([q+V((.023*cos(x),.023*sin(x),-.035)) for x in np.linspace(0,2*pi,20)[:-1]],.007,g,True,3);shoot('tocco',.02,.70,1.9,1.15)
def fiocco(c,s,m,tails=True):
    b=now()
    for k in(1,-1):
        def w(u,v):
            a=u*2*pi;x=.36*v;hh=.045+.13*v**.8*(1-.25*max(0,v-.85)*6*.5);d=.05*sin(pi*min(1,v*.9+.08))**.6;fold=.012*sin(5*a)*(1-v)+.008*sin(9*v+3*a);return V((k*(x+.02*cos(a*2)*v),-(d*cos(a)+fold),hh*sin(a)*(1+.05*sin(3*a))))
        grid(w,64,24,m,sub=1)
        if tails:
            def t(u,v): x=(u*2-1)*(.045+.045*v);return V((k*(.03+.20*v)+x,-.02+.03*sin(5*v+u*3),-.02-.36*v-(.05*(1-abs(u*2-1)) if v>.99 else 0)*-1))
            grid(t,12,20,m,closeu=False,solid=.006,sub=1)
    ball((0,-.02,0),.06,m,(.85,.9,1.05));turn(b,Matrix.Translation(V(c))@Matrix.Scale(s,4))
def alloro():
    head();gr=[bump(mat('l',c,.38,Coat_Weight=.15),14,.25,.005,colvar=.22) for c in('#3f7a36','#2b5f2c','#5c9348')];P=lambda a,o=0:V(((.595+o)*sin(a),-(.60+o)*cos(a),.45+.11*cos(a)));g=random.Random(2)
    tube([P(a) for a in np.linspace(-1.8,1.8,60)],.014,gr[1],res=3)
    for s in(1,-1):
        for lay in range(3):
            for i in range(17):
                a=s*(1.75-i*.103+g.uniform(-.02,.02));p=P(a,.012);tn=V((-s*cos(a),-s*sin(a),.0));d=V((sin(a),-cos(a),0));ax=(tn*1.0+d*[.12,.45,.3][lay]+V((0,0,[.75,.05,-.6][lay]+g.uniform(-.1,.1)))).normalized();leaf(p,ax,g.uniform(.17,.21),.034,gr[(i+lay)%3],(0 if s>0 else 0)+g.uniform(-.3,.3)+pi*(0),.12)
    be=mat('be','#8c1020',.2,Coat_Weight=.6)
    for i in range(18):ball(P(g.uniform(-1.6,1.6),.05)+V((0,0,g.uniform(-.06,.08))),.018,be,seg=20)
    rd=mat('r','#b30f1e',.3,Sheen_Weight=.5);fiocco(P(0,.10)+V((0,0,-.0)),.42,rd,False);shoot('alloro',0,.54,1.65,.65)
if __name__=='__main__':
    for f in sys.argv[1:]:
        reset();globals()[f]()
