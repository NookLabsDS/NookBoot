from oggetti4 import *
def stache(m,path,spread,N=14000,rad=.0016,seed=3,thick=.05,u0=.2,out=.05,wav=0):
    # peli dal centro verso i lati lungo una curva; spread = altezza dei baffi
    g=np.random.default_rng(seed);S=[]
    C=smooth([V((x,0,z)) for x,z in path],16);n=len(C)
    for s in(1,-1):
        LW=g.permutation(np.linspace(-1.45,1.45,46));LT=g.random(46)**1.1;LP=g.uniform(0,6,46);LC=g.normal(0,1,46)
        for _ in range(N//2):
            t0=g.random()**1.15*.72-.04;t1=min(1,t0+g.uniform(.25,.5));lk=int(g.integers(0,46));w=(LW[lk]+g.normal(0,.13));t0=min(.72,max(-.04,LT[lk]*.72+g.normal(0,.05)));t1=min(1.03,t0+g.uniform(.22,.5));ph=LP[lk];cv=LC[lk];pts=[]
            for k in np.linspace(0,1,12):
                t=max(0,t0+(t1-t0)*k);i=t*(n-1);q=min(n-2,int(i));p=C[q].lerp(C[q+1],i-q);h=spread(t)*w*.5*(1-.35*k);x=p.x+min(0,t0)*.4*(1-k);z=p.z+h-.012*k+wav*sin(k*7+ph)*k+(cv*.011*k*k+.004*sin(k*5+ph))*min(1,spread(t)/.05);d=thick*(1-(w/1.9)**2)*spread(t)/spread(.25)*(1+.22*cv*sin(k*3))
                pts.append((s*x,onhead(min(.5,abs(x)),z,out*.4+d*(1+.4*k)),z))
            S.append(pts)
    strands(np.array(S),rad,m)
def beard(m,L,N=30000,rad=.0016,wave=.02,seed=2,wid=1,clumps=700,point=.45,top=-.02,dens=1):
    g=np.random.default_rng(seed);R=[]
    while len(R)<N:
        x=g.uniform(-.545,.545);z=g.uniform(-.93,top);ax=abs(x)
        lim=-.36-.02*(ax/.3) if ax<.30 else -.36+((ax-.30)/.22)**1.5*.36   # bordo della barba sulle guance
        if z>min(top,lim+g.normal(0,.012)):continue
        if ((x/.165)**2+((z+.455)/.055)**2)<1:continue
        if (x/HR.x)**2+((z-HC.z)/HR.z)**2>.985:continue
        R.append((x,z))
    R=np.array(R);cl=R[g.integers(0,N,clumps)];ci=np.argmin(((R[:,None,:]-cl[None])**2).sum(-1),1) if N*clumps<4e7 else np.concatenate([np.argmin(((r[:,None,:]-cl[None])**2).sum(-1),1) for r in np.array_split(R,20)])
    phase=g.uniform(0,2*pi,clumps);am=g.uniform(.5,1.3,clumps);LL=g.uniform(.75,1.1,clumps);S=[];K=16
    for (x,z),c in zip(R,ci):
        y=onhead(x,z);p=V((x,y,z));nr=V((x/HR.x**2,y/HR.y**2,(z-HC.z)/HR.z**2)).normalized();side=min(1,abs(x)/.5);ln=L*(1-.62*side**2.2)*LL[c]*g.uniform(.85,1.08);ln=max(.09,ln-(max(0,-.36-z)*.0));d=(nr*.75+V((x*.35*wid,-.1,-1))).normalized();pts=[];cc=cl[c]
        for k in range(K):
            t=k/(K-1);w=wave*am[c]*t;ph=phase[c]+t*9;pts.append(p+V((w*sin(ph),w*.6*cos(ph),0)))
            d=(d+V((-x*point*1.4*t+(cc[0]-x)*1.1*t,-.0,-.32))).normalized();p=p+d*ln/K
            if k==0:pass
            e=(p.x/HR.x)**2+((p.z-HC.z)/HR.z)**2
            if e<.98:
                sy=onhead(p.x,p.z,.012)
                if p.y>sy:p.y=sy
            else:p.y=min(p.y,-.12)
        S.append(pts)
    strands(np.array(S,dtype=np.float32),rad,m)
def hm(mel,red=.5,r=.3):m=hairmat('#000000',r,.25,mel=mel);[setattr(n.inputs['Melanin Redness'],'default_value',red) for n in m.node_tree.nodes if 'Melanin Redness' in n.inputs];return m
PM=[(0,-.345),(.10,-.365),(.22,-.41),(.33,-.47),(.37,-.53)]
def manubrio():
    head();m=hm(.86);stache(m,[(0,-.345),(.10,-.372),(.21,-.42),(.32,-.43),(.41,-.385),(.445,-.32),(.41,-.285)],lambda t:.075*(1-t)**.75+.006,15000,.0015,thick=.045);shoot('manubrio',0,-.42,1.25,.66)
def folti():
    head();stache(hm(.62,.6),PM,lambda t:.125*(1-.45*t),22000,.0016,thick=.075,wav=.004);shoot('folti',0,-.45,1.1,.66)
def sottili():
    head();stache(hm(1,.3),[(.012,-.375),(.09,-.378),(.17,-.405),(.225,-.435)],lambda t:.030*(1-t)**.5+.004,6500,.0013,thick=.016,out=.012);shoot('sottili',0,-.42,.8,.42,600)
def barbababbo():
    head();m=hairmat('#fbfaf7',.5,.03);beard(m,.80,36000,.0017,.060,clumps=380,wid=2.6,point=.22);stache(m,[(0,-.345),(.12,-.36),(.26,-.41),(.38,-.45),(.47,-.42)],lambda t:.15*(1-.6*t),20000,.0017,thick=.10,wav=.012);shoot('barbababbo',0,-.80,1.85,1.85)
def barbanera():
    head();m=hm(.93,.4);beard(m,.38,34000,.0016,.022,clumps=700,wid=1.8,point=.25);stache(m,PM,lambda t:.10*(1-.4*t),14000,.0016,thick=.05);shoot('barbanera',0,-.68,1.5,1.55)
def vampiro():
    head();m=mat('t','#efe9d8',.12,Coat_Weight=.9,Subsurface_Weight=.2,Subsurface_Radius=(.03,.02,.01));bl=mat('b','#7a0008',.06,Coat_Weight=1)
    for s in(1,-1):
        tube(smooth([(s*.085,-.735,-.445),(s*.088,-.745,-.50),(s*.082,-.735,-.56),(s*.076,-.72,-.605)],12),lambda t:.029*(1-t**1.6)+.002,m,res=8)
    x=-.078;tube(smooth([(x,-.745,-.585),(x,-.735,-.61),(x-.004,-.72,-.66),(x-.003,-.715,-.71)],8),lambda t:.006+.007*t**4,bl);ball((x-.003,-.715,-.717),.0145,bl,(1,.8,1.2),20)
    tube(smooth([(.145,-.70,-.47),(.152,-.70,-.53),(.147,-.69,-.60)],8),lambda t:.0055+.007*t**4,bl);ball((.147,-.69,-.605),.013,bl,(1,.8,1.25),20);shoot('vampiro',.02,-.58,.66,.56,700)
def bacio():
    head();m=mat('l','#b00d22',.2,Coat_Weight=.9,Coat_Roughness=.06,Subsurface_Weight=.15,Subsurface_Radius=(.04,.01,.01));t=m.node_tree
    W=.235
    def lip(up):
        def f(u,v):
            x=(u*2-1);a=v*2*pi;e=max(0,1-abs(x)**2.3)
            if up:h=.052*e**.7*(1+.28*math.exp(-((abs(x)-.26)/.18)**2)-.30*math.exp(-(x/.10)**2));zc=-.455+h*.62+.004-.006*abs(x)
            else:h=.066*e**.62*(1-.05*math.exp(-(x/.12)**2));zc=-.462-h*.68-.0
            d=.055*e**.55*(1 if up else 1.2);wr=.0016*sin(x*95+3*sin(x*9))*e;px=x*W;return V((px,onhead(px,zc,0)-.012-(d+wr)*max(-.3,cos(a)),zc+(h*.72+wr)*sin(a)))
        grid(lambda u,v:f(v,u),40,110,m,sub=1)
    lip(True);lip(False);shoot('bacio',0,-.48,.74,.50,700)
def rosa():
    head();st=bump(mat('s','#3b6b2c',.45),40,.3,.006,colvar=.15);P=smooth([(-.52,-.80,-.52),(-.25,-.82,-.475),(0,-.80,-.46),(.22,-.84,-.45),(.36,-.88,-.42)],16);tube(P,.013,st)
    lf=bump(mat('l','#2f6a2c',.4,Coat_Weight=.15),18,.35,.006,colvar=.2);leaf(P[14],(-.55,-.35,.75),.20,.055,lf,.4);leaf(P[20],(-.4,-.4,-.85),.19,.052,lf,-.5);leaf(P[50],(.2,-.5,.9),.15,.042,lf,.2)
    for i in(8,26,44):tube([P[i],P[i]+V((.01,-.012,.035*(1 if i%4 else -1)))],lambda t:.006*(1-t)+.0004,st,res=2)
    rd=mat('r','#a30617',.55,Sheen_Weight=.55,Sheen_Roughness=.3,Sheen_Tint='#ff5a60',Subsurface_Weight=.12);ax=V((.45,-.80,.42)).normalized();c=V((.375,-.88,-.415))
    for i in range(5):
        a=i/5*2*pi;q=orient((0,0,0),ax)@V((cos(a),sin(a),.25));leaf(c,q,.13,.022,lf,0,.5)
    rose(c+ax*.02,ax,.185,rd,24,1,3);shoot('rosa',0,-.45,1.35,.95)
def papillon():
    m=mat('s','#7a0a18',.36,Sheen_Weight=.6,Sheen_Tint='#ff8080');bump(m,420,.12,.002,'wave');ms=now();fiocco((0,-.36,-1.10),1.05,m,False)
    w=mat('w','#e8e8ea',.8);shoot('papillon',0,-1.10,1.05,.55,560)
def knit(cols,rows,W,H,seed=0):
    # maglia a V: colore e rilievo; W colonne, H ferri
    p=16;h,w=H*p,W*p;yy,xx=np.mgrid[0:h,0:w];fx=(xx%p)/p-.5;zz=yy-np.abs(fx)*p*1.15;fy=(zz%p)/p-.5;row=(zz//p).astype(int)%H;hgt=np.sqrt(np.clip(1-(np.abs(np.abs(fx)-.25)/.27)**2,0,1))*np.sqrt(np.clip(1-(fy/.56)**2,0,1));strand=.12*np.sin((zz+np.sign(fx)*xx*1.2)*2.2);c=np.array([[x**(1/2.2) for x in lin(k)] for k in cols])[np.array(rows)[row%len(rows)]]
    return np.clip(c*(.55+.5*hgt)[...,None],0,1),hgt+strand*hgt
def sciarpa():
    nk=lathe([(0,-2),(1.6,-2),(1.6,-.2),(0,-.2)],mat('n','#888888',.6),step=0,c=(0,1.75,0));nk.is_holdout=True
    rows=[0]*7+[1]*4;c,b=knit(['#b00a18','#efe8da'],rows,30,88);tm=mat('k','#ffffff',.95,Specular_IOR_Level=.1);tex(tm,np.transpose(c,(1,0,2)),b.T,.9,.02,(1,1));
    c2,b2=knit(['#b00a18','#efe8da'],rows,20,44);t2=tex(mat('k2','#ffffff',.95,Specular_IOR_Level=.1),c2,b2,.9,.02)
    def f(u,v):
        a=u*2*pi;b=v*2*pi;R=.42;rx=.115+.015*sin(3*a);rz=.155+.02*sin(2*a+1);sag=-.07*cos(a)*1.0;fold=.014*sin(3*b+4*sin(a));return V(((R+(rx+fold)*cos(b))*sin(a)*1.18,.05-(R*.92+(rx+fold)*cos(b))*cos(a),-1.02+sag+(rz+fold)*sin(b)+.03*sin(a+.5)))
    o=grid(f,200,48,tm);uvgrid(o,200,48)
    def tl(x0,y0,L,an,s):
        def q(u,v): x=(u*2-1)*(.135+.02*v);return V((x0+x*cos(an)+L*v*sin(an),y0-.035*math.cos((u*2-1)*1.3)-.03*sin(v*3+u),-1.10-L*v+x*sin(an)*.3+.02*sin(u*5)))
        o=grid(q,24,60,t2,closeu=False,solid=.035,sub=1);uvgrid(o,24,60,False);g=np.random.default_rng(int(L*100));S=[]
        for i in range(16):
            e=q((i+.5)/16,1);col=0
            for _ in range(70): d=V((g.normal(0,.007),g.normal(0,.007),0));S.append([e+d*.5,e+d+V((.0,0,-.04)),e+d*1.2+V((g.normal(0,.006),0,-.09)),e+d*1.6+V((g.normal(0,.01),0,-.135))])
        strands(np.array(S),.0022,hairmat('#efe8da',.5,.1),.7)
    tl(.17,-.50,.56,.10,0);tl(.05,-.555,.40,-.16,0)
    k=lambda u,v:(lambda a,b:V((.11+.115*sin(b)*cos(a)*1.25,-.56-.075*sin(b)*max(-.2,sin(a)),-1.12+.12*cos(b))))(u*2*pi,v*pi)
    o=grid(k,60,40,t2);uvgrid(o,60,40);shoot('sciarpa',.03,-1.28,1.4,1.3,460)
def guance():
    head();H=dense([heart(t) for t in np.linspace(0,2*pi,49)[:-1]],1);m=mat('h','#d61545',.08,0,Coat_Weight=1,Subsurface_Weight=.2);gl=glitter('#e23a68',.25)
    for s in(1,-1):
        for i,(x,z,k,r) in enumerate(((.335,-.255,.072,.2),(.43,-.145,.042,-.2),(.235,-.335,.036,.1))):
            b=now();puff(H,(0,0,0),k,gl if i else m,.28,r*s);n=V((s*x/HR.x**2,onhead(x,z)/HR.y**2,0)).normalized();turn(b,Matrix.Translation((s*x,onhead(x,z,.008),z))@Matrix.Rotation(math.atan2(n.x,-n.y)*.8,4,'Z'))
    shoot('guance',0,-.23,1.15,.45)
def stelline():
    head();ms=[glitter('#f0b030',.2),glitter('#d9dce6',.2),gold(.12)];g=random.Random(5)
    for s in(1,-1):
        for i,(x,z,k,r) in enumerate(((.34,-.24,.070,.2),(.44,-.13,.046,-.2),(.24,-.32,.038,.4),(.42,-.31,.032,.1),(.29,-.14,.022,0),(.35,-.36,.018,.3),(.47,-.21,.020,.2))):
            b=now();puff(dense(starpts(5,.45),3),(0,0,0),k,ms[i%3],.22,r*s);n=V((s*x/HR.x**2,onhead(x,z)/HR.y**2,0));turn(b,Matrix.Translation((s*x,onhead(x,z,.006),z))@Matrix.Rotation(math.atan2(n.x,-n.y)*.8,4,'Z'))
    shoot('stelline',0,-.23,1.15,.45)
def orecchiecane():
    head();mf=hairmat('#7b4a26',.38,.25);
    for s in(1,-1):
        def f(u,v):
            a=u*2*pi;w=.155*(sin(pi*min(1,.18+v*.80)))**.75;p=smooth([(.34,-.10,.60),(.47,-.17,.74),(.62,-.25,.66),(.68,-.30,.42),(.67,-.31,.18)],10);i=v*40;q=min(39,int(i));c=p[q].lerp(p[q+1],i-q);t=(p[q+1]-p[q]).normalized();sd=t.cross(V((0,-1,.25))).normalized();nn=sd.cross(t).normalized();r=c+sd*w*cos(a)+nn*.045*sin(a);return V((s*r.x,r.y,r.z))
        o=grid(f,48,44,mat('e','#5a341b',.9));P,N=sample(o,30000,8);bm=np.mean(P,0);cen=P*0;
        flow=np.stack([s*np.clip((P[:,2]-.45)*4,.1,1),0*P[:,0]-.05,-np.clip((.80-P[:,2])*4,.05,1)],1);N=N*(1 if (N*(P-bm)).sum()>0 else -1);fur(P,N*.55+flow*1.1,.055,.0012,mf,curl=.2,jit=.16,clump=1400,down=.1)
    shoot('orecchiecane',0,.42,1.85,1.1)
def nasocane():
    pass
if __name__=='__main__':
    for f in sys.argv[1:]:
        reset();globals()[f]()
