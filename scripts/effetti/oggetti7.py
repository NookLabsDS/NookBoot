from oggetti5 import *
# ---- oggetti che prendono il posto della testa ----
OB=(0,-.2,2.5,2.5);OC=V((0,0,-.2))
def noisecol(m,a,b,scale=3,det=6,lo=.35,hi=.65):
    t=m.node_tree;p=t.nodes['Principled BSDF'];tc=t.nodes.new('ShaderNodeTexCoord');n=t.nodes.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=scale;n.inputs['Detail'].default_value=det;r=t.nodes.new('ShaderNodeValToRGB');r.color_ramp.elements[0].position=lo;r.color_ramp.elements[1].position=hi;r.color_ramp.elements[0].color=(*lin(a),1);r.color_ramp.elements[1].color=(*lin(b),1);t.links.new(tc.outputs['Object'],n.inputs['Vector']);t.links.new(n.outputs[0],r.inputs[0]);t.links.new(r.outputs[0],p.inputs['Base Color']);return m
def arancia():
    m=bump(mat('a','#ef7d0c',.33,Coat_Weight=.35,Coat_Roughness=.2,Subsurface_Weight=.12),62,.55,.012,'voronoi');grid(lambda u,v:OC+V((1.03*sin(v*pi)**.96*sin(u*2*pi),-1.0*sin(v*pi)*cos(u*2*pi),.98*cos(v*pi)-.10*math.exp(-(v/.07)**2))),120,80,m,sub=1)
    st=bump(mat('s','#5a4a22',.8),40,.5,.01);tube(smooth([OC+V((0,0,.86)),OC+V((.01,-.02,.98)),OC+V((.05,-.04,1.06))],8),lambda t:.05-.02*t,st);lf=bump(mat('l','#2f7a24',.3,Coat_Weight=.4),16,.35,.008,colvar=.15);leaf(OC+V((.02,-.05,.97)),(.95,-.35,.32),.62,.19,lf,.5,.35);leaf(OC+V((.0,-.05,.95)),(-.8,-.45,.25),.42,.13,lf,-.5,.35);shoot('arancia',*OB)
def patata():
    m=noisecol(bump(mat('p','#b98a4e',.75),22,.5,.02),'#8f6433','#cfa468',4);sp=mat('q','#5a3b1c',.9);g=random.Random(4)
    f=lambda u,v:(lambda d:OC+V((d.x*.98,d.y*.85,d.z*1.14))*(1+.10*noise.noise(d*1.3+V((3,1,2)))+.03*noise.noise(d*4)))(V((sin(v*pi)*sin(u*2*pi),-sin(v*pi)*cos(u*2*pi),cos(v*pi))))
    grid(f,120,80,m,sub=1)
    for i in range(22):
        u,v=g.uniform(-.2,.2),g.uniform(.12,.88);p=f(u%1,v)
        if abs(p.x)<.6 and -.95<p.z<.35:continue
        ball(p,.035*g.uniform(.6,1.3),sp,(1.4,.5,.7),16)
    shoot('patata',*OB)
def biscotto():
    m=noisecol(bump(mat('b','#9c5a24',.7),30,.6,.012),'#87481a','#b46d30',9);ic=mat('i','#fffaf2',.3,Subsurface_Weight=.2,Coat_Weight=.3)
    P=[V((1.0*sin(a)*(1+.012*sin(5*a)),0,.98*cos(a))) for a in np.linspace(0,2*pi,121)[:-1]];o=puff(P,OC,1,m,.16);Z=lambda x,z:-.16*math.sqrt(max(0,1-(x*x+(z/.98)**2)))-.012
    pts=[]
    for i in range(260):
        a=i/260*2*pi;r=.86+.045*sin(a*26);x,z=r*sin(a),r*.98*cos(a);pts.append(OC+V((x,Z(x,z),z)))
    tube(pts,.020,ic,True,5)
    for k in range(5):
        c=[]
        for t in np.linspace(0,1,40): a=t*5.2;r=.11*(1-t*.75);c.append((-.34+k*.17+r*sin(a),.68-.06*abs(k-2)+r*cos(a)))
        tube([OC+V((x,Z(x,z)-.004,z)) for x,z in c],.020,ic,res=5)
    for s,c in((1,'#c8102e'),(-1,'#1f8a3c')): ball(OC+V((s*.60,Z(.6,-.28)-.0,-.30)),.075,mat('g',c,.25,Subsurface_Weight=.4,Coat_Weight=.5),(1,.7,1))
    shoot('biscotto',*OB)
def pallina():
    m=mat('p','#c1101f',.08,.55,Coat_Weight=1);ball(OC,1.0,m,seg=96);g=gold(.18);lathe([(.0,1.17),(.12,1.17),(.15,1.15),(.155,1.0),(.17,.965)],g,c=OC,step=0,n=64,warp=lambda q,a,v:q+V((.006*sin(a*24)*sin(a),0,0)));tube([OC+V((.075*sin(a),0,1.21+.075*cos(a))) for a in np.linspace(0,2*pi,30)[:-1]],.013,g,True)
    sn=glitter('#ffffff',.3,300,.4)
    for z0,A in((.60,.05),(-.66,.05)):
        tube([OC+V((math.sqrt(1.006**2-(z0+A*sin(a*14))**2)*sin(a),-math.sqrt(1.006**2-(z0+A*sin(a*14))**2)*cos(a),z0+A*sin(a*14))) for a in np.linspace(0,2*pi,300)[:-1]],.016,sn,True,3)
        for i in range(28):
            a=i/28*2*pi;r=math.sqrt(1-(z0*1.16)**2) if abs(z0*1.16)<1 else 0
            ball(OC+V((r*sin(a),-r*cos(a),z0*1.16)),.022,sn,seg=12)
    shoot('pallina',*OB)
def toast():
    P=smooth([(-.80,0,-.92),(.80,0,-.92),(.86,0,-.80),(.84,0,.20),(.98,0,.45),(.88,0,.80),(.45,0,.98),(0,0,1.0),(-.45,0,.98),(-.88,0,.80),(-.98,0,.45),(-.84,0,.20),(-.86,0,-.80)],8,True)
    cr=noisecol(bump(mat('c','#8a4f1d',.6),30,.5,.01),'#6e3a12','#a2622a',6);wh=noisecol(bump(mat('w','#e9c58c',.85),26,1,.03),'#d9a55c','#f2d9ab',3)
    puff(P,OC,1,cr,.17);puff([p*.90 for p in P],OC+V((0,-.035,0)),1,wh,.16);bu=mat('bu','#ffd84a',.15,Subsurface_Weight=.4,Coat_Weight=.6);puff(smooth([(-.2,0,-.12),(.0,0,-.16),(.22,0,-.12),(.24,0,.12),(.02,0,.15),(-.22,0,.13)],6,True),OC+V((.05,-.20,.66)),1,bu,.05,.2);shoot('toast',*OB)
def girasole():
    ye=[bump(mat('y',c,.5,Subsurface_Weight=.25,Subsurface_Radius=(.05,.03,.01)),20,.2,.006,colvar=.12) for c in('#f7b500','#ffc928','#ee9a00')];gr=random.Random(3)
    for k in range(3):
        for i in range(26):
            a=(i+k*.33)/26*2*pi+gr.uniform(-.05,.05);d=V((sin(a),.05-.10*k,cos(a)));leaf(OC+d*.66+V((0,.05*(3-k),0)),d+V((0,-.12*k,0)),gr.uniform(.44,.54),.115,ye[(i+k)%3],pi/2 if False else 0,.12*gr.uniform(.3,1.5))
    br=bump(mat('b','#4a2a10',.8),40,1,.03,'voronoi');ball(OC,.76,br,(1,.28,1),72);sd=[mat('s',c,.55) for c in('#2a1608','#7a4a18','#c98a24')]
    for i in range(520):
        r=.76*math.sqrt((i+.5)/520);a=i*2.39996
        if r<.42:continue
        y=-.76*.28*math.sqrt(max(0,1-(r/.76)**2));ball(OC+V((r*sin(a),y,r*cos(a))),.020,sd[0 if r<.55 else 1 if r<.66 else 2],(1,1.6,1),8)
    shoot('girasole',*OB)
def avocado():
    q=lambda s:[OC+V((s*(.82-.17*(1+cos(a)))*sin(a)*1.12,0,s*(1.08*cos(a))-.02)) for a in np.linspace(0,2*pi,121)[:-1]]
    c=V((0,0,0));sk=noisecol(bump(mat('k','#26381a',.45,Coat_Weight=.3),40,.9,.02),'#1b2a12','#3a5222',12);puff([p-OC for p in q(1.0)],OC,1.10,sk,.36)
    fl=mat('f','#d8df7a',.35,Subsurface_Weight=.3,Coat_Weight=.35);rim=mat('r','#8fb23a',.35,Subsurface_Weight=.2,Coat_Weight=.3);puff([p-OC for p in q(1.0)],OC+V((0,-.42,0)),1.045,rim,.05);puff([p-OC for p in q(1.0)],OC+V((0,-.44,0)),.97,fl,.055)
    ball(OC+V((0,-.47,-.70)),.27,noisecol(mat('n','#7a4a22',.22,Coat_Weight=.5),'#5f3414','#93602f',5),(1,.75,1));shoot('avocado',*OB)
def luna():
    m=noisecol(mat('m','#bdbab0',.95),'#8d8a82','#dedbd0',2.2,10,.4,.62);o=grid(lambda u,v:(lambda d:OC+d*(1.0+CR(d)))(V((sin(v*pi)*sin(u*2*pi),-sin(v*pi)*cos(u*2*pi),cos(v*pi)))),300,200,m);shoot('luna',*OB)
_g=random.Random(8);_C=[]
for _i in range(90):
    d=V((_g.gauss(0,1),_g.gauss(0,1),_g.gauss(0,1))).normalized();_C.append((d,_g.choice((.05,.07,.09,.13,.2))*_g.uniform(.7,1.2)))
def CR(d):
    h=.012*noise.noise(d*6)
    for c,r in _C:
        t=(d-c).length/r
        if t<1.35:h+=r*(.16*(t*t-1) if t<1 else 0)+r*.05*math.exp(-((t-1)/.14)**2)
    return h
# ---- cose da mettere ----
def unicorno():
    head();c=V((0,-.44,.50));ax=V((0,-.35,1)).normalized();b=now();L=.95
    pe=mat('h','#f6e3f4',.16,.35,Coat_Weight=1,Thin_Film_Thickness=420)
    def f(u,v): a=u*2*pi;tw=a-v*26;r=(.105*(1-v)**.9+.004)*(1+.13*abs(sin(tw*.5))**.7);return V((r*cos(a),r*sin(a),L*v))
    grid(f,60,160,pe);tube([V(((.108*(1-v)**.9+.004)*cos(v*26),(.108*(1-v)**.9+.004)*sin(v*26),L*v)) for v in np.linspace(0,.97,200)],.007,gold(.2),res=2);turn(b,orient(c,ax))
    wf=hairmat('#f3efe9',.5,.05);
    for s in(1,-1):
        b=now();o=grid(lambda u,v:V((.10*sin(pi*min(1,v*.88+.12))**.7*cos(u*2*pi),.035*sin(u*2*pi)*sin(pi*min(1,v+.1)),.36*v)),40,24,mat('e','#efeae4',.9));pk=puff([V((.055*sin(a),0,.15*cos(a))) for a in np.linspace(0,2*pi,30)[:-1]],(0,-.028,.17),1,mat('i','#f0a8c0',.7),.012);turn(b,orient((s*.38,-.10,.56),(s*.38,-.1,1)) if False else Matrix.Translation((s*.38,-.12,.54))@Matrix.Rotation(s*.35,4,'Y'));bpy.context.view_layer.update();P,N=sample(o,9000,4);k=~((N[:,1]<-.5)&(abs(P[:,0]-s*(.38+.36*(P[:,2]-.54)))<.05));fur(P[k],N[k]+np.array([s*.3,0,.9]),.035,.0011,wf,curl=.2)
    g=random.Random(4);pet=[mat('p',c,.55,Subsurface_Weight=.25,Subsurface_Radius=(.05,.03,.02)) for c in('#f7a6c4','#c9a6f2','#a6d8f7','#fff0b8')];lf=mat('l','#7fbf8a',.5)
    for i,a in enumerate(np.linspace(-1.1,1.1,9)):
        d=V((sin(a),-cos(a),.2)).normalized();p=V((.58*sin(a),-.60*cos(a),.47+.09*cos(a)));leaf(p,d+V((.4*(-1)**i,0,.5)),.14,.035,lf);rose(p,d,.11 if i%2 else .135,pet[i%4],20,1,i)
    shoot('unicorno',0,.82,1.5,1.5)
def orso(): earpair('orso',.30,.19,hairmat('#5a341a',.4,.25),'#b98a62','#4a2a14',(.40,-.12,.50),(.42,-.05,1),sh=(0,.58,1.5,.9),band='#4a2a14',flop=1,fl=.055)
def topo(): earpair('topo',.52,.29,hairmat('#7d7a78',.4,.15),'#eab0b4','#6d6a68',(.42,-.10,.48),(.62,-.05,1),sh=(0,.70,1.9,1.15),band='#5d5a58',flop=1,fl=.03)
def volpe(): earpair('volpe',.50,.21,hairmat('#d2601a',.35,.2),'#2a1a14','#b8500f',(.34,-.12,.52),(.30,-.05,1),innerfur=hairmat('#f3ece2',.5,.05),sh=(0,.66,1.35,1.05),band='#a8480e')
def maiale(): earpair('maiale',.34,.18,hairmat('#f0b4b0',.5,.08),'#e58a90','#eba5a3',(.38,-.14,.50),(.55,-.55,1),sh=(0,.60,1.45,.9),band='#e79a9c',n=9000,fl=.018)
def musomaiale():
    head();m=bump(mat('n','#e8939a',.38,Subsurface_Weight=.35,Subsurface_Radius=(.06,.03,.02),Coat_Weight=.3),70,.25,.005);c=V((0,-.70,-.28));dk=mat('d','#6a2630',.6)
    lathe([(.165,0),(.17,.05),(.165,.13),(.185,.155),(.18,.185),(.15,.195),(.08,.185),(0,.185)],m,1.12,.9,step=6);o=bpy.context.scene.collection.objects[-1];o.matrix_world=orient(c+V((0,.05,0)),(0,-1,.05))
    for s in(1,-1):ball(c+V((s*.068,-.135,.0)),.036,dk,(.8,.35,1.25),24)
    shoot('musomaiale',0,-.28,.66,.56,640)
def leone():
    head();g=np.random.default_rng(3);cols=[hairmat(c,.35,.25) for c in('#5a2c0e','#9a5a1c','#c98a34')];zc=-.16
    for q,(n,r0,L,y) in enumerate(((17000,.99,.62,.10),(17000,.93,.50,-.02),(13000,.88,.34,-.14))):
        a=g.uniform(0,2*pi,n);rr=r0+g.normal(0,.03,n);P=np.stack([.60*rr*np.sin(a),y+g.normal(0,.05,n),zc+.80*rr*np.cos(a)],1);N=np.stack([np.sin(a),-.30+0*a,np.cos(a)*.9+.05],1);cl=1;fur(P,N,L,.0016,cols[q],k=10,curl=.35,jit=.16,clump=520,down=.22,seed=q)
    br=hairmat('#a8681f',.4,.2)
    for s in(1,-1):
        o=ball((s*.46,-.22,.64),.13,mat('e','#a8681f',.9),(1,.45,1));P,N=sample(o,6000,3);fur(P,N,.05,.0012,br)
    shoot('leone',0,-.16,2.6,3.0)
def text3(s,size,m,loc,ext=.02,rot=0,bev=.008):
    c=bpy.data.curves.new('t','FONT');c.body=s;c.size=size;c.extrude=ext;c.bevel_depth=bev;c.bevel_resolution=3;c.offset=.012;c.align_x='CENTER';o=link(bpy.data.objects.new('t',c));c.materials.append(m);o.location=loc;o.rotation_euler=(pi/2,rot,0);return o
def anno():
    gl=glitter('#f0b030',.22);st=glitter('#e4e6f0',.2)
    def ex(w):
        for i,ch in enumerate('2027'): x=(-.42,-.14,.14,.42)[i];text3(ch,.42,gl if i%2==0 else st,(x,-.74+.3*x*x,.125),.022,-x*.12,.012)
    frost('anno',gl,ex)
def sombrero():
    head();h,w=256,1024;yy,xx=np.mgrid[0:h,0:w];b=.5+.5*np.sin(xx*.8)*np.sign(np.sin(yy*.8));base=np.array([.86,.70,.42]);c=np.repeat((base*(.75+.25*b[...,None])),1,2)
    for y0,y1,k in((205,232,'#c01a2a'),(180,196,'#1f7a3a'),(150,168,'#e0a020')): c[y0:y1]=np.array([v**(1/2.2) for v in lin(k)])*(.8+.2*b[y0:y1,:,None])
    m=tex(mat('s','#ffffff',.8),c,b,.6,.01)
    def br(u,v): a=u*2*pi;r=.50+.80*v;return V((r*sin(a),-r*.95*cos(a),.50+.02*v+.30*max(0,v-.55)**1.4*2.2*(1-.25*abs(cos(a)))-.05*v*abs(cos(a))))
    o=grid(br,180,30,m,solid=.02);uvgrid(o,180,30);c2=np.repeat((base*(.75+.25*b[...,None])),1,2);c2[20:60]=np.array([v**(1/2.2) for v in lin('#c01a2a')]);c2[70:85]=np.array([v**(1/2.2) for v in lin('#1f7a3a')]);m2=tex(mat('s2','#ffffff',.8),c2,b,.6,.01)
    o=lathe([(.555,0),(.52,.25),(.40,.52),(.24,.68),(.10,.74),(0,.75)],m2,1,1.15,c=(0,0,.50),step=8);uvgrid(o,96,41)
    for i in range(40):
        a=i/40*2*pi;p=br(i/40,1);ball(p+V((0,0,-.02)),.032,mat('pp',('#c01a2a','#1f7a3a','#e0a020','#f4f0e6')[i%4],.95),seg=16)
    shoot('sombrero',0,.82,2.75,1.15)
def vichingo():
    head();m=bump(mat('m','#8d9096',.32,1),24,.25,.01,colvar=.15);b=bump(mat('b','#9c7434',.3,1),30,.3,.008);lathe([(.60,.0),(.60,.12),(.56,.35),(.42,.56),(.22,.68),(0,.71)],m,1,1.14,c=(0,0,.40),step=8);lathe([(.615,-.02),(.62,.05),(.612,.13)],b,1,1.14,c=(0,0,.40),step=5,solid=.02)
    tube([V((0,-.70*cos(t),.44+.66*sin(t))) for t in np.linspace(0,pi,40)],.035,b)
    for i in range(24):a=i/24*2*pi;ball((.628*sin(a),-.715*cos(a),.455),.020,m,seg=12)
    ho=noisecol(bump(mat('h','#d8cbb0',.4,Coat_Weight=.3),12,.4,.02),'#8f7a58','#eee4cc',2.5)
    for s in(1,-1):
        P=smooth([(s*.52,-.06,.66),(s*.76,-.08,.72),(s*.98,-.12,.92),(s*1.02,-.16,1.20),(s*.90,-.20,1.42)],14);tube(P,lambda t:.125*(1-t)**.7+.006,ho,res=8);tube([V((s*.545,-.06,.665))+V((s*.01*0,.135*cos(a),.135*sin(a))) for a in np.linspace(0,2*pi,30)[:-1]],.022,b,True)
    shoot('vichingo',0,.86,2.35,1.4)
def cuffie():
    head();k=mat('k','#0d0d10',.35,Coat_Weight=.4);pd=bump(mat('p','#1a1a1e',.7),90,.3,.004);gl=glow('#16d8ff',3.2);gl2=glow('#ff2fa8',3.0)
    tube([V((.66*sin(a),-.06,-.02+.80*cos(a))) for a in np.linspace(-1.5,1.5,60)],.045,k);tube([V((.625*sin(a),-.06,-.02+.755*cos(a))) for a in np.linspace(-.9,.9,40)],.04,pd)
    for s in(1,-1):
        b=now();lathe([(.0,.14),(.12,.14),(.19,.12),(.215,.06),(.215,.0),(.20,-.02)],k,1,1.25,step=5);lathe([(.215,-.02),(.235,-.06),(.20,-.11),(.12,-.11)],pd,1,1.25,step=5);tube([V((.165*cos(a),.165*1.25*sin(a),.135)) for a in np.linspace(0,2*pi,50)[:-1]],.012,gl if s>0 else gl2,True);turn(b,Matrix.Translation((s*.66,-.08,-.08))@V((0,0,1)).rotation_difference(V((s*.88,-.47,0))).to_matrix().to_4x4()@Matrix.Rotation(pi/2,4,'Z'))
    tube(smooth([(-.70,-.18,-.22),(-.66,-.45,-.38),(-.45,-.70,-.47),(-.25,-.80,-.50)],10),.012,k);ball((-.22,-.81,-.50),.04,pd,(1.5,.9,.9));shoot('cuffie',0,.12,2.0,1.75)
def sci():
    fr=mat('f','#f2f2f4',.3,Coat_Weight=.5);l=mat('l','#ffffff',.04,1);t=l.node_tree;p=t.nodes['Principled BSDF'];tc=t.nodes.new('ShaderNodeTexCoord');sx=t.nodes.new('ShaderNodeSeparateXYZ');mr=t.nodes.new('ShaderNodeMapRange');mr.inputs[1].default_value=-.25;mr.inputs[2].default_value=.22;cr=t.nodes.new('ShaderNodeValToRGB');t.links.new(tc.outputs['Object'],sx.inputs[0]);t.links.new(sx.outputs[2],mr.inputs[0]);t.links.new(mr.outputs[0],cr.inputs[0]);t.links.new(cr.outputs[0],p.inputs['Base Color']);e=cr.color_ramp.elements;e[0].color=(*lin('#ff6a1a'),1);e[1].color=(*lin('#1a4fe0'),1);x=e.new(.4);x.color=(*lin('#e0268a'),1);x=e.new(.68);x.color=(*lin('#6a2fe0'),1)
    head();st=bump(mat('s','#16161a',.8),120,.4,.004)
    out=lambda a:(.50*np.sign(sin(a))*abs(sin(a))**.62,(.215*np.sign(cos(a))*abs(cos(a))**.7)*(1 if cos(a)>0 else 1-.42*math.exp(-(sin(a)/.35)**2)))
    A=np.linspace(0,2*pi,161)[:-1];W=lambda x,z,o:V((x,-.72+.62*x*x-o,z-.01));tube([W(*out(a),.02) for a in A],.050,fr,True,6)
    vs=[];fs=[];R=16
    for j in range(R):
        k=1-j/R
        for a in A:x,z=out(a);vs.append(W(x*k,z*k,.05+.05*(1-k*k)))
    n=len(A);vs.append(W(0,0,.10))
    for j in range(R-1):
        for i in range(n):fs.append((j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i))
    fs+=[((R-1)*n+i,(R-1)*n+(i+1)%n,len(vs)-1) for i in range(n)];mesh('l',vs,fs,l)
    for s in(1,-1):grid(lambda u,v:V((s*(.50+.11*u-.0*u*u),-.56+.62*u,-.01+(v-.5)*.20)),14,6,st,closeu=False,solid=.02)
    shoot('sci',0,-.02,1.5,.82)
def farfalle():
    head();im=bpy.data.images.load('farf.png');m=bpy.data.materials.new('w');m.use_nodes=True;t=m.node_tree;b=t.nodes['Principled BSDF'];n=t.nodes.new('ShaderNodeTexImage');n.image=im;t.links.new(n.outputs[0],b.inputs['Base Color']);t.links.new(n.outputs[1],b.inputs['Alpha']);b.inputs['Roughness'].default_value=.5;g=random.Random(6);bk=mat('b','#120a1a',.5)
    tube([V((.59*sin(a),-.60*cos(a),.47+.10*cos(a))) for a in np.linspace(-1.6,1.6,60)],.012,gold(.2))
    for i,a in enumerate(np.linspace(-1.5,1.5,9)):
        b0=now();o=grid(lambda u,v:V(((u*2-1),(v*2-1),abs(u*2-1)*g_f[i%3])),21,11,m,closeu=False);uvgrid(o,21,11,False);tube([V((0,-.35,.02)),V((0,.25,.02))],lambda t:.045*(1-abs(t-.5)),bk)
        for s in(1,-1):tube(smooth([(0,.25,.02),(s*.10,.45,.1),(s*.22,.58,.16)],6),.010,bk)
        d=V((sin(a),-cos(a),.15)).normalized();s=(.20,.15,.24)[i%3];turn(b0,Matrix.Translation(V((.60*sin(a),-.62*cos(a),.50+.10*cos(a)+(.12 if i%2 else .0))))@d.to_track_quat('Z','Y').to_matrix().to_4x4()@Matrix.Rotation(g.uniform(-.6,.6),4,'Z')@Matrix.Rotation(g.uniform(-.3,.3),4,'X')@Matrix.Scale(s,4))
    shoot('farfalle',0,.60,1.75,.95)
g_f=(.55,.3,.8)
def monocolo():
    head();g=gold(.15);P=lambda x,z,o=0:V((x,-.70+.30*x*x-o,z));c=(.235,-.01);tube([P(c[0]+.165*cos(a),c[1]+.165*sin(a),.03) for a in np.linspace(0,2*pi,60)[:-1]],.017,g,True,5);ls=lens('#e8f2fa',.12);puff([V((.16*sin(a),0,.16*cos(a))) for a in np.linspace(0,2*pi,49)[:-1]],P(*c,.03),1,ls,.025)
    K=smooth([P(.40,-.04,.03),V((.50,-.60,-.30)),V((.52,-.55,-.65)),V((.42,-.60,-.98)),V((.30,-.62,-1.18))],22)
    for i,p in enumerate(K):
        b=now();tube([V((.013*cos(a),.022*sin(a),0)) for a in np.linspace(0,2*pi,12)[:-1]],.0042,g,True,2);turn(b,Matrix.Translation(p)@Matrix.Rotation(pi/2,4,'X')@Matrix.Rotation((i%2)*pi/2,4,'Y'))
    shoot('monocolo',.28,-.50,.75,1.5,460)
def luci():
    nk=lathe([(0,-2),(1.6,-2),(1.6,-.2),(0,-.2)],mat('n','#888888',.6),step=0,c=(0,1.75,0));nk.is_holdout=True;w=mat('w','#0f3a1c',.5)
    for R0,dz,ph in((.62,0,0),(.78,-.16,.13)):
        F=lambda a:V((R0*sin(a),.05-R0*.85*cos(a),-1.06+dz-.10*cos(a)+.025*sin(a*9)));tube([F(a) for a in np.linspace(-1.75,1.75,120)],.012,w)
        for i,a in enumerate(np.linspace(-1.6,1.6,15)):
            c=('#ff2a2a','#2aff5a','#2a7aff','#ffc42a','#ff3ad0')[i%5];p=F(a+ph);d=V((sin(a)*.3,-.5,-1)).normalized();b=now();lathe([(.022,0),(.022,.04)],w,step=0,n=24);turn(b,orient(p,d));b=now();lathe([(.018,.04),(.036,.075),(.038,.10),(.022,.145),(.003,.17)],mat('g',c,.12,Coat_Weight=1,Emission_Color=c,Emission_Strength=1.6),step=5,n=32);turn(b,orient(p,d))
    shoot('luci',0,-1.17,1.9,.75)
def regalo():
    head();h,w=256,256;yy,xx=np.mgrid[0:h,0:w];c=np.ones((h,w,3))*np.array([.05,.42,.22]);d=((xx%64-32)**2+(yy%64-32)**2)<90;c[d]=[.96,.93,.85];m=tex(mat('p','#ffffff',.25,Coat_Weight=.5),c,sc=(2,1));r=mat('r','#c4122a',.25,Sheen_Weight=.5,Coat_Weight=.3);b=now()
    def box(w_,d_,h_,z,mm):
        v=[(-w_,-d_,z),(w_,-d_,z),(w_,d_,z),(-w_,d_,z),(-w_,-d_,z+h_),(w_,-d_,z+h_),(w_,d_,z+h_),(-w_,d_,z+h_)];o=mesh('b',v,[(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7),(4,5,6,7)],mm,smooth=False);l=o.data.uv_layers.new(name='u');l.data.foreach_set('uv',[0,0,1,0,1,1,0,1]*5);q=o.modifiers.new('v','BEVEL');q.width=.008;q.segments=2;return o
    box(.50,.50,.50,0,m);box(.54,.54,.16,.46,m);box(.075,.515,.50,0,r);box(.515,.075,.50,0,r);box(.078,.55,.17,.457,r);box(.55,.078,.17,.457,r)
    turn(b,Matrix.Translation((0,0,.50))@Matrix.Rotation(.16,4,'X')@Matrix.Rotation(.5,4,'Z'));fiocco((0,-.12,1.22),.95,r,False);b=now()
    for k in range(4):
        def w2(u,v): a=u*2*pi;x=.24*v;return V((x+.02*cos(a),(.05*sin(pi*min(1,v+.1)))*cos(a),(.03+.09*v**.8)*sin(a)))
        b1=now();grid(w2,40,14,r,sub=1);turn(b1,Matrix.Rotation(k*pi/2+.6,4,'Z')@Matrix.Rotation(-.7,4,'Y'))
    turn(b,Matrix.Translation((0,-.05,1.20)));shoot('regalo',0,.90,1.75,1.3)
def palladineve():
    gl=mat('g','#eaf6ff',.02,0,Alpha=.07,Coat_Weight=1,Coat_Roughness=0,Specular_IOR_Level=1);c=V((0,0,-.10));ball(c,1.12,gl,seg=128)
    wd=noisecol(bump(mat('w','#5a2f16',.35,Coat_Weight=.5),20,.3,.01),'#40200c','#74421f',4);g=gold(.2);lathe([(.80,-.02),(.86,-.04),(.90,-.14),(1.0,-.24),(1.05,-.42),(1.05,-.48),(0,-.48)],wd,c=(0,0,-.98),step=5);lathe([(.80,.03),(.83,.0),(.82,-.05)],g,c=(0,0,-.98),step=4);R=np.random.default_rng(2);sn=mat('s','#ffffff',.8,Emission_Color='#ffffff',Emission_Strength=.25)
    for i in range(170):
        d=R.normal(size=3);d/=np.linalg.norm(d);r=R.uniform(.55,1.05);p=c+V(d*r)
        if p.y>-.1 or (abs(p.x)<.5 and -.85<p.z<.45):continue
        ball(p,R.uniform(.008,.022),sn,seg=10)
    def snow(u,v): a=u*2*pi;r=v*.80;return V((r*sin(a),-r*cos(a),-.90+.10*(1-v*v)+.03*noise.noise(V((r*sin(a)*4,r*cos(a)*4,1)))))
    text3('Buon Natale',.20,mat('t','#ffd98a',.35,.3),(0,-1.09,-1.35),.004,0,.003);shoot('palladineve',0,-.18,2.6,2.75)
def astronauta():
    w=bump(mat('w','#e9e9ec',.3,Coat_Weight=.5),12,.05,.01);g=gold(.22);c=V((0,.05,-.16));R=1.08
    def f(t0,t1,r):
        def q(u,v): t=t0+(t1-t0)*v;a=u*2*pi;return c+V((r*sin(t)*sin(a)*1.0,-r*cos(t),r*sin(t)*cos(a)*1.04))
        return q
    grid(f(.80,1.9,R),120,50,w,solid=.05);o=grid(f(0.0,.82,R*1.005),120,40,mat('v','#bfe0ff',.02,Alpha=.10,Coat_Weight=1,Coat_Roughness=0,Specular_IOR_Level=1));tube([f(.80,.81,R*1.01)(i/120,0) for i in range(120)],.045,g,True)
    re=mat('r','#c41a24',.4)
    for s in(1,-1):
        b=now();lathe([(0,.12),(.12,.12),(.16,.09),(.17,0)],w,step=4);lathe([(.10,.13),(.0,.135)],re,step=0);turn(b,orient(c+V((s*1.02,-.18,0)),(s,-.35,0)))
    lathe([(.72,.0),(.84,-.05),(.86,-.18),(.80,-.22)],mat('m','#a9adb5',.25,1),c=(0,0,-1.08),step=5);shoot('astronauta',0,-.18,2.6,2.6)
if __name__=='__main__':
    for f in sys.argv[1:]:
        reset();globals()[f]()
