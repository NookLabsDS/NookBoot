from oggetti3 import *
def lens(col,a): return mat('l',col,.03,0,Alpha=a,Coat_Weight=1,Coat_Roughness=0,Specular_IOR_Level=.8)
SH=(0,-.08,1.45,.86)
def sole():
    head();glasses(lambda s:[(s*x,z) for x,z in [(.07,.075),(.16,.115),(.30,.125),(.43,.115),(.455,.06),(.43,-.05),(.37,-.125),(.26,-.15),(.15,-.13),(.085,-.05)]],mat('k','#08080a',.12,Coat_Weight=1,Coat_Roughness=.03),lens('#050608',.93),.021,'sole',arm=.028,shootw=SH)
def cuoriocchi():
    head();glasses(lambda s:[(s*.265+.225*h.x,.225*h.z-.02) for h in [heart(t) for t in np.linspace(0,2*pi,49)[:-1]]],mat('k','#c50d2c',.12,Coat_Weight=1),lens('#c4123a',.62),.020,'cuoriocchi',arm=.026,flat=True,armz=.05,shootw=SH)
def stelleocchi():
    head();glasses(lambda s:[(s*.275+p.x*.275,p.z*.275-.01) for p in dense(starpts(5,.52),5)],glitter('#f0b030',.25),lens('#2a1a05',.72),.020,'stelleocchi',arm=.024,flat=True,armz=.08,shootw=(0,-.05,1.5,1.0))
def tondi():
    head();glasses(lambda s:[(s*.245+.165*sin(a),.165*cos(a)-.02) for a in np.linspace(0,2*pi,49)[:-1]],gold(.15),lens('#dfeaf2',.10),.0085,'tondi',arm=.0085,bridge=.0085,flat=True,armz=.02,shootw=SH)
def pixel():
    head();m=mat('k','#060607',.16,Coat_Weight=1);w=mat('w','#f2f2f2',.2,Coat_Weight=.6);R=["111111111111111111111","0111111110001111111100"[:21],"0011111100000111111000"[:21],"0001111000000011110000"[:21]];u=.052
    R=["1"*21,"011W1W1110111W1W11100"[:21],"0011W1W10000011W1W100"[:21],"000111100000000111100"[:21]]
    R=["1"*21,"011W1W111000111W1W110","0011W1W1100000 11W1W100".replace(' ','')[:21],"000111100000000111100"]
    R=["111111111111111111111","001W1W111100011W1W111"[:21],"0001W1W110000001W1W11"[:21],"000011110000000011110"[:21]]
    half=["11111111111","0111W1W1110"[:11],"00111W1W100"[:11],"00011111000"[:11]]
    for r in range(4):
        for i in range(21):
            j=i if i<10 else i-11
            if r==0:c='1'
            elif i==10:c='1' if r==0 else '0'
            else:c=half[r][j] if 0<=j<10 else '0'
            if c=='0':continue
            x=(i-10)*u;z=.085-r*u;bpy.ops.mesh.primitive_cube_add(size=u*.995,location=(x,-.73+.06*x*x,z));o=bpy.context.object;o.scale=(1,.9,1);b=o.modifiers.new('b','BEVEL');b.width=.0022;b.segments=2;o.data.materials.append(w if c=='W' else m)
    shoot('pixel',0,-.05,1.45,.78)
def frost(name,rim,ext):
    head();glasses(lambda s:[(s*.25+.175*sin(a),.175*cos(a)-.02) for a in np.linspace(0,2*pi,49)[:-1]],rim,lens('#e8f2fa',.14),.021,name,arm=.022,flat=True,armz=.03,extra=ext,shootw=(0,.05,1.6,1.0))
def neve():
    ic=glitter('#8fc8ee',.2);wh=glitter('#e9f4ff',.25,300,.5)
    def ex(w):
        for s in(1,-1):
            for c,S,ro in(((s*.44,-.72,.17),.15,.1),((s*.30,-.75,.21),.075,.3),((s*.50,-.68,.02),.07,.0)):
                b=now()
                for k in range(6):
                    a=k*pi/3+ro;d=V((sin(a),0,cos(a)));n=V((cos(a),0,-sin(a)));tube([V((0,0,0)),d],.075,wh,res=3)
                    for q,l in((.45,.34),(.72,.24)):
                        for e in(1,-1):tube([d*q,d*(q+l*.7)+n*e*l*.8],.055,wh,res=3)
                turn(b,Matrix.Translation(c)@Matrix.Scale(S,4))
    frost('neve',ic,ex)
def alberiocchi():
    rd=mat('r','#c20f1d',.12,Coat_Weight=1);gr=bump(mat('g','#12692f',.7,Sheen_Weight=.5),70,.8,.02);
    def ex(w):
        g=random.Random(1);cs=[mat('b',c,.08,.5,Coat_Weight=1) for c in('#d3111f','#f0b63c','#2f7fd0')]
        for s in(1,-1):
            c=V((s*.34,-.72,.13));b=now()
            tube([V((0,0,-.02)),V((0,0,.06))],.016,mat('t','#5a3317',.8))
            for i,(r,z,h) in enumerate(((.115,.04,.13),(.092,.115,.12),(.066,.19,.13))):
                lathe([(.0,z+.01),(r,z),(r*.9,z+.02),(r*.4,z+h*.6),(.003,z+h)],gr,step=2,n=60,warp=lambda q,a,v:V((q.x*(1+.10*sin(a*9)),q.y*(1+.10*sin(a*9)),q.z+.01*sin(a*9))))
                for k in range(6):
                    a=-1.3+k*.52+i*.2;zz=z+.028;ball((r*.86*sin(a),-r*.86*cos(a)-.004,zz),.0125,cs[(k+i)%3],seg=16)
            puff(starpts(5,.42),(0,0,.335),.042,gold(.2),.3);turn(b,Matrix.Translation(c)@Matrix.Rotation(s*.22,4,'Y'))
        for s in(1,-1):
            for a in np.linspace(0,2*pi,15)[:-1]: ball((s*.25+.175*sin(a),-.70+.30*(s*.25+.175*sin(a))**2-.02,.175*cos(a)-.02),.013,cs[1],seg=14)
    frost('alberiocchi',rd,ex)
def maskgrid(outl,m,eyes,name,extra,sh,solid=.012,thick=.03):
    # maschera: contorno superiore/inferiore in funzione di x, con buchi per gli occhi
    head();X=.62;nx,nz=240,90;vs=[];ix={};fs=[]
    def pt(x,t):
        lo,hi=outl(abs(x));z=lo+(hi-lo)*t;q=.10*math.exp(-(x/.10)**2)*(1-.3*t);return V((x,onhead(x*.92,z*.8,.045+q*.7),z))
    def inside(x,z): 
        ax=abs(x);return eyes(ax,z)
    for i in range(nx+1):
        for j in range(nz+1): vs.append(pt(-X+2*X*i/nx,j/nz))
    for i in range(nx):
        for j in range(nz):
            a=i*(nz+1)+j;q=[a,a+nz+1,a+nz+2,a+1];c=(vs[q[0]]+vs[q[2]])/2
            if not inside(c.x,c.z):fs.append(q)
    bm=bmesh.new();d=bpy.data.meshes.new('m');d.from_pydata([tuple(v) for v in vs],[],fs);o=link(bpy.data.objects.new('m',d));bm.from_mesh(d);bmesh.ops.delete(bm,geom=[v for v in bm.verts if not v.link_faces],context='VERTS')
    for _ in range(6):
        be=[v for v in bm.verts if v.is_boundary];bmesh.ops.smooth_vert(bm,verts=be,factor=.5,use_axis_x=True,use_axis_y=True,use_axis_z=True)
    loops=[];seen=set()
    for e in bm.edges:
        if e.is_boundary and e not in seen:
            L=[];v=e.verts[0];cur=e
            while cur not in seen:
                seen.add(cur);v=cur.other_vert(v);L.append(v.co.copy());nx_=[k for k in v.link_edges if k.is_boundary and k not in seen]
                if not nx_:break
                cur=nx_[0]
            loops.append(L)
    bm.to_mesh(d);bm.free();d.materials.append(m);d.polygons.foreach_set('use_smooth',[True]*len(d.polygons));sm=o.modifiers.new('s','SOLIDIFY');sm.thickness=solid;extra(loops,pt);shoot(name,*sh)
def eyehole(cx,cz,w,h,tilt=.12):
    def f(ax,z): u=(ax-cx)/w;q=(z-cz-tilt*(ax-cx))/h;return abs(u)<1 and abs(q)<(1-u*u)**.75
    return f
def veneziana():
    w=bump(mat('w','#f2e6cf',.32,Coat_Weight=.5),30,.12,.006,colvar=.06);g=gold(.25);bump(g,70,.4,.006)
    out=lambda x:(-.20+.95*max(0,x-.38)+.16*math.exp(-(x/.07)**2)*.9-.05*math.exp(-((x-.25)/.14)**2),.15+.26*x*x*1.3+.06*math.exp(-(x/.08)**2)-2.2*max(0,x-.47)**1.5)
    def ex(loops,pt):
        for L in loops: tube(L[::2],.013,g,True,3)
        J=mat('j','#8a0b2a',.03,Coat_Weight=1,Emission_Color='#8a0b2a',Emission_Strength=.2);D=mat('d','#ffffff',.02,Coat_Weight=1,Specular_IOR_Level=1)
        c=pt(0,.92)+V((0,-.02,.0));ball(c,.040,J,(1,.6,1.3));
        for i in range(12):a=i/12*2*pi;ball(c+V((.054*cos(a),0,.066*sin(a))),.011,D,seg=12)
        for s in(1,-1):
            for sc,x0,t0,di in((.13,.15,.80,1),(.10,.40,.84,1),(.09,.30,.13,-1),(.07,.51,.42,1)):
                P=[]
                for k in np.linspace(0,1,40): a=k*4.2*pi*.75;r=sc*(1-k*.85)*.55;x=x0+r*cos(a);P.append((x,di*r*sin(a)))
                Q=[]
                for x,dz in P:
                    lo,hi=out(x);t=t0+dz/(hi-lo);Q.append(pt(s*x,min(1,max(0,t)))+V((0,-.012,0)))
                tube(Q,lambda t:.009*(1-.5*t),g,res=2);ball(Q[-1],.013,g,seg=12)
            for i in range(9): x=.12+.05*i;ball(pt(s*x,.985)+V((0,-.014,-.012)),.009,D,seg=12)
        # piume
        R=np.random.default_rng(3);S=[[],[],[]]
        for i,(an,L) in enumerate(((.12,.62),(.38,.74),(.62,.80),(.88,.72),(1.12,.56))):
            b=V((.44+.012*i,-.52,.20));P=[b+V((sin(an)*L*t+.10*t*t*L,.03*i*0-.05*sin(t*3),cos(an)*L*t-.12*t**3*L)) for t in np.linspace(0,1,30)];tube(P,lambda t:.0055*(1-t)+.0015,mat('q','#efe2c4',.4),res=2)
            for k in range(1500):
                t=.10+.90*R.random();j=min(28,int(t*29));p=P[j].lerp(P[j+1],t*29-j);d=(P[j+1]-P[j]).normalized();n=V((d.z,0,-d.x))*(1 if k%2 else -1);l=.115*sin(pi*min(1,.12+t*.86))**.6*(.85+.3*R.random());S[i%3].append([p+(d*.75*q+n*q)*l*.8+V((R.normal(0,.004),-.02*q+R.normal(0,.004),-.03*q*q*l*8)) for q in np.linspace(0,1,5)])
        for k,c in enumerate(('#7d0d24','#1a1417','#c08a2a')): strands(np.array(S[k]),.0021,hairmat(c,.3,.15),.4)
    maskgrid(out,w,eyehole(.235,-.005,.125,.068),'veneziana',ex,(.24,.28,2.2,1.5))
def tigre():
    m=bump(mat('l','#101013',.35,Coat_Weight=.35,Coat_Roughness=.25),55,.35,.006);t=mat('t','#2a2a30',.4)
    out=lambda x:(-.17+.75*max(0,x-.33)*1.2+.15*math.exp(-(x/.06)**2),.13+.12*x*1.1-.05*math.exp(-(x/.06)**2)-2.6*max(0,x-.44)**1.5)
    maskgrid(out,m,eyehole(.235,-.01,.125,.062,.2),'tigre',lambda L,pt:[tube(l[::2],.010,t,True,3) for l in L],SH,solid=.02)
def nose(): pass
def nasorosso():
    head();m=bump(mat('n','#c90a12',.42,Coat_Weight=.35,Coat_Roughness=.2,Subsurface_Weight=.15),130,.25,.004,'voronoi');ball((0,-.80,-.28),.150,m,seg=64);shoot('nasorosso',0,-.32,.62,.56,700)
def cane():
    head();m=bump(mat('n','#0b0909',.16,Coat_Weight=.9,Coat_Roughness=.08),75,.9,.012,'voronoi');c=V((0,-.76,-.26))
    def f(u,v):
        a=u*2*pi;b=(v-.5)*pi;x=.150*cos(b)*cos(a);y=-.085*cos(b)*sin(a);z=.105*sin(b);w=1+.32*(z/.105) if z>-.2 else 1;x*=max(.45,w*.85);
        for s in(1,-1):
            dd=((x-s*.080)/.035)**2+((z+.008)/.026)**2;y+=.055*math.exp(-dd) if y<0 else 0
        y+=.018*math.exp(-(x/.008)**2) if (y<0 and z<.02) else 0
        return c+V((x,y,z))
    grid(f,140,80,m);shoot('cane',0,-.27,.62,.46,640)
def lingua():
    tg=bump(mat('t','#d8586c',.22,Subsurface_Weight=.3,Subsurface_Radius=(.06,.02,.01),Coat_Weight=.8,Coat_Roughness=.12),90,.35,.006)
    def t(u,v): x=(u*2-1);w=.105*(1+.25*v)*math.sqrt(max(0,1-max(0,(v-.72)/.28)**2.2));return V((x*w,-.75-.05*sin(v*2.2)-.025*(1-x*x)+.028*math.exp(-(x/.14)**2),-.47-.32*v))
    grid(t,24,34,tg,closeu=False,solid=.02,sub=1);shoot('lingua',0,-.62,.50,.52,640)
def micio():
    head();m=bump(mat('n','#cf6f7e',.35,Subsurface_Weight=.3,Coat_Weight=.45),90,.5,.006,'voronoi');P=[V((p.x*.092,0,p.z*.06)) for p in [V((sin(a)*(1+.32*cos(a)),0,cos(a))) for a in np.linspace(0,2*pi,41)[:-1]]];puff(P,(0,-.745,-.265),1,m,.045)
    w=mat('w','#f6f6f6',.25,Coat_Weight=.5);R=np.random.default_rng(1)
    for s in(1,-1):
        for i in range(7):
            z=-.315-.022*i;x=.13+.02*(i%3);u=(.16-.075*i);p=V((s*x,onhead(x,z,.0),z));tube(smooth([p,p+V((s*.20,-.09,u*.35+.01)),p+V((s*.44,-.10,u*.8-.02)),p+V((s*.62,-.05,u*.9-.09))],10),lambda t:.0058*(1-t)+.0008,w,res=2)
    shoot('micio',0,-.40,1.75,.95)
def carota():
    head();m=bump(mat('c','#e2670f',.42,Coat_Weight=.2),24,.3,.008,colvar=.18);b=now();g=random.Random(3);L=.72;kk=[(g.uniform(.05,.95),g.uniform(.004,.009)) for _ in range(20)]
    lathe([(0,-.02),(.10,0),(.098,.10),(.075,.32),(.045,.55),(.018,.70),(.002,L)],m,step=30,n=64,warp=lambda q,a,v:V((q.x*(1-sum(d*7*math.exp(-((q.z/L-t)/.006)**2) for t,d in kk)*(.7+.3*sin(a*2+q.z*30)))+.03*sin(q.z*5),q.y*(1-sum(d*7*math.exp(-((q.z/L-t)/.006)**2) for t,d in kk))+.02*sin(q.z*7),q.z)));turn(b,orient((0,-.70,-.27),(.62,-.78,-.12)));shoot('carota',.16,-.32,.95,.56,560)
if __name__=='__main__':
    for f in sys.argv[1:]:
        reset();globals()[f]()
