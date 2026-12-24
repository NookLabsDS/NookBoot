# Oggetti veri in 3D per gli effetti sul viso. Unità: 1 = larghezza del viso; origine fra gli occhi; x destra, z alto, -y verso la macchina.
import bpy,bmesh,math,random,sys,os,numpy as np
from mathutils import Vector,Matrix,noise
V=Vector;pi=math.pi;sin,cos=math.sin,math.cos
HC=V((0,0,-.12));HR=V((.56,.68,.85))
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.device='CPU';s.cycles.samples=min(30,int(os.environ.get('SPP',40)));s.cycles.use_denoising=True;s.cycles.max_bounces=6;s.cycles.transparent_max_bounces=12
    s.render.film_transparent=True;s.view_settings.view_transform='AgX' if False else 'Standard';s.render.image_settings.file_format='PNG';s.render.image_settings.color_mode='RGBA'
    w=bpy.data.worlds.new('w');s.world=w;w.use_nodes=True;n=w.node_tree;bg=n.nodes.get('Background') or n.nodes.new('ShaderNodeBackground')
    out=n.nodes.get('World Output') or n.nodes.new('ShaderNodeOutputWorld');n.links.new(bg.outputs[0],out.inputs[0])
    tc=n.nodes.new('ShaderNodeTexCoord');sp=n.nodes.new('ShaderNodeSeparateXYZ');cr=n.nodes.new('ShaderNodeValToRGB');mp=n.nodes.new('ShaderNodeMapRange');mp.inputs[1].default_value=-1;mp.inputs[2].default_value=1
    n.links.new(tc.outputs['Generated'],sp.inputs[0]);n.links.new(sp.outputs[2],mp.inputs[0]);n.links.new(mp.outputs[0],cr.inputs[0]);n.links.new(cr.outputs[0],bg.inputs[0])
    e=cr.color_ramp.elements;e[0].color=(.05,.045,.04,1);e[1].color=(.75,.8,.9,1);x=cr.color_ramp.elements.new(.48);x.color=(.16,.15,.15,1);x=cr.color_ramp.elements.new(.56);x.color=(.42,.42,.44,1);bg.inputs[1].default_value=.75
    def area(loc,tgt,size,pw,col=(1,1,1)):
        l=bpy.data.lights.new('a','AREA');l.shape='RECTANGLE';l.size,l.size_y=size;l.energy=pw;l.color=col;o=bpy.data.objects.new('a',l);s.collection.objects.link(o);o.location=loc;o.rotation_euler=(V(tgt)-V(loc)).to_track_quat('-Z','Y').to_euler()
    area((-2.6,-5,3.4),(0,0,0),(2.2,2.2),330,(1,.97,.93));area((3.6,-4,1.2),(0,0,0),(1.6,2.6),95,(.93,.96,1));area((1.5,3.5,3.5),(0,0,.4),(2,1),160)
def link(o): bpy.context.scene.collection.objects.link(o);return o
def mat(name,col,rough=.5,metal=0,**k):
    m=bpy.data.materials.new(name);m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(*lin(col),1);b.inputs['Roughness'].default_value=rough;b.inputs['Metallic'].default_value=metal
    for a,v in k.items():
        a=a.replace('_',' ')
        if a in b.inputs: b.inputs[a].default_value=v if not isinstance(v,str) else (*lin(v),1)
    return m
def lin(c):
    if not isinstance(c,str): return c
    c=c.lstrip('#');f=lambda x:x/12.92 if x<=.04045 else((x+.055)/1.055)**2.4
    return tuple(f(int(c[i:i+2],16)/255) for i in(0,2,4))
def bump(m,scale,strength,dist=.01,kind='noise',detail=6,colvar=0):
    t=m.node_tree;b=t.nodes['Principled BSDF'];tc=t.nodes.new('ShaderNodeTexCoord')
    if kind=='noise': x=t.nodes.new('ShaderNodeTexNoise');x.inputs['Detail'].default_value=detail
    elif kind=='voronoi': x=t.nodes.new('ShaderNodeTexVoronoi')
    else: x=t.nodes.new('ShaderNodeTexWave');x.inputs['Distortion'].default_value=2
    x.inputs['Scale'].default_value=scale;t.links.new(tc.outputs['Object'],x.inputs['Vector']);bp=t.nodes.new('ShaderNodeBump');bp.inputs['Strength'].default_value=strength;bp.inputs['Distance'].default_value=dist
    t.links.new(x.outputs[0],bp.inputs['Height']);t.links.new(bp.outputs[0],b.inputs['Normal'])
    if colvar:
        mx=t.nodes.new('ShaderNodeMix');mx.data_type='RGBA';n2=t.nodes.new('ShaderNodeTexNoise');n2.inputs['Scale'].default_value=scale*.12;c=b.inputs['Base Color'].default_value[:];t.links.new(tc.outputs['Object'],n2.inputs['Vector']);t.links.new(n2.outputs[0],mx.inputs[0]);mx.inputs[6].default_value=[v*(1-colvar) for v in c[:3]]+[1];mx.inputs[7].default_value=[min(1,v*(1+colvar)) for v in c[:3]]+[1];t.links.new(mx.outputs[2],b.inputs['Base Color'])
    return m
def mesh(name,vs,fs,m,smooth=True,sub=0,solid=0):
    d=bpy.data.meshes.new(name);d.from_pydata([tuple(v) for v in vs],[],fs);d.update();o=link(bpy.data.objects.new(name,d))
    if isinstance(m,list):
        for x in m:d.materials.append(x)
    elif m:d.materials.append(m)
    if smooth: d.polygons.foreach_set('use_smooth',[True]*len(d.polygons))
    if solid: q=o.modifiers.new('s','SOLIDIFY');q.thickness=solid;q.offset=0
    if sub: q=o.modifiers.new('u','SUBSURF');q.levels=q.render_levels=sub
    return o
def grid(f,nu,nv,m,closeu=True,**k):
    vs=[f(i/(nu if closeu else nu-1),j/(nv-1)) for j in range(nv) for i in range(nu)];fs=[]
    for j in range(nv-1):
        for i in range(nu if closeu else nu-1): a=j*nu+i;b=j*nu+(i+1)%nu;fs.append((a,b,b+nu,a+nu))
    return mesh('g',vs,fs,m,**k)
def ball(p,r,m,sc=(1,1,1),seg=48):
    bm=bmesh.new();bmesh.ops.create_uvsphere(bm,u_segments=seg,v_segments=seg//2,radius=r);d=bpy.data.meshes.new('b');bm.to_mesh(d);bm.free();o=link(bpy.data.objects.new('b',d));o.location=p;o.scale=sc
    if m:d.materials.append(m)
    d.polygons.foreach_set('use_smooth',[True]*len(d.polygons));return o
def tube(pts,r,m,closed=False,res=6,kind='POLY'):
    c=bpy.data.curves.new('t','CURVE');c.dimensions='3D';c.bevel_depth=1;c.bevel_resolution=res;c.use_fill_caps=True;s=c.splines.new('POLY');s.points.add(len(pts)-1);s.use_cyclic_u=closed;s.use_smooth=True
    for i,p in enumerate(pts): s.points[i].co=(*p,1);s.points[i].radius=r(i/(len(pts)-1)) if callable(r) else r
    o=link(bpy.data.objects.new('t',c));c.materials.append(m);return o
def smooth(pts,n=12,closed=False):
    P=[V(p) for p in pts];o=[];N=len(P)
    for i in range(N if closed else N-1):
        g=lambda k:P[k%N] if closed else P[max(0,min(N-1,k))]
        a,b,c,d=g(i-1),g(i),g(i+1),g(i+2)
        for k in range(n): t=k/n;o.append(.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    if not closed:o.append(P[-1])
    return o
def hairmat(col,rough=.35,var=.15,mel=None):
    m=bpy.data.materials.new('h');m.use_nodes=True;t=m.node_tree;t.nodes.clear();o=t.nodes.new('ShaderNodeOutputMaterial');b=t.nodes.new('ShaderNodeBsdfHairPrincipled')
    if mel is None: b.parametrization='COLOR';b.inputs['Color'].default_value=(*lin(col),1)
    else: b.parametrization='MELANIN';b.inputs['Melanin'].default_value=mel;b.inputs['Melanin Redness'].default_value=.55
    b.inputs['Roughness'].default_value=rough;b.inputs['Radial Roughness'].default_value=.45
    for a in('Random Color','Random Roughness'):
        if a in b.inputs:b.inputs[a].default_value=var
    t.links.new(b.outputs[0],o.inputs[0]);return m
def strands(S,rad,m,taper=.25):
    """S: (n,k,3)"""
    S=np.asarray(S,dtype=np.float32);n,k,_=S.shape;d=bpy.data.hair_curves.new('H');d.add_curves([k]*n);d.points.foreach_set('position',S.reshape(-1))
    r=np.tile(np.linspace(1,taper,k),n)*rad;d.points.foreach_set('radius',r.astype(np.float32));o=link(bpy.data.objects.new('H',d));d.materials.append(m);return o
def fur(points,normals,length,rad,m,k=6,curl=.35,down=.15,jit=.35,seed=1,clump=0,lenvar=.35):
    g=np.random.default_rng(seed);P=np.asarray(points);N=np.asarray(normals);n=len(P);N=N+g.normal(0,jit,N.shape);N/=np.linalg.norm(N,axis=1,keepdims=True);L=length*(1-lenvar*g.random(n))
    side=np.cross(N,g.normal(size=(n,3)));side/=np.linalg.norm(side,axis=1,keepdims=True)+1e-9;t=np.linspace(0,1,k);S=P[:,None]+N[:,None]*(L[:,None]*t)[...,None]+side[:,None]*(L[:,None]*curl*t**2)[...,None];S[...,2]-=(L[:,None]*down*t**2)
    if clump:
        c=S[g.integers(0,n,clump)];ix=np.argmin(((P[:,None]-c[None,:,0])**2).sum(-1),1);S=S+(c[ix]-S)*(t**1.3*.55)[None,:,None]
    return strands(S,rad,m)
def sample(o,n,seed=1,flt=None):
    dg=bpy.context.evaluated_depsgraph_get();e=o.evaluated_get(dg);d=e.to_mesh();M=o.matrix_world;d.calc_loop_triangles();vs=np.array([M@v.co for v in d.vertices]);T=np.array([t.vertices[:] for t in d.loop_triangles]);a,b,c=vs[T[:,0]],vs[T[:,1]],vs[T[:,2]];N=np.cross(b-a,c-a);A=np.linalg.norm(N,axis=1);N/=A[:,None]+1e-12
    g=np.random.default_rng(seed);i=g.choice(len(T),n,p=A/A.sum());u,v=g.random(n),g.random(n);q=u+v>1;u[q],v[q]=1-u[q],1-v[q];P=a[i]+(b-a)[i]*u[:,None]+(c-a)[i]*v[:,None];N=N[i]
    if flt is not None: k=flt(P,N);P,N=P[k],N[k]
    return P,N
def onhead(x,z,out=0):
    q=1-(x/HR.x)**2-((z-HC.z)/HR.z)**2;return -HR.y*math.sqrt(max(q,0.02))-out
def head(catch=True,hold=True):
    # testa invisibile: nasconde ciò che sta dietro e raccoglie l'ombra
    o=ball(HC,1,mat('skin','#b08468',.6),HR,96);o.is_shadow_catcher=catch
    if not catch:o.is_holdout=True
    return o
def shoot(name,cx,cz,w,h,ppu=420,persp=9):
    s=bpy.context.scene;c=bpy.data.cameras.new('c');o=link(bpy.data.objects.new('c',c));o.location=(0,-persp,0);o.rotation_euler=(pi/2,0,0);c.sensor_width=36;asp=max(w,h);c.lens=36*(persp-.55)/asp;c.shift_x=cx/asp;c.shift_y=cz/asp;s.camera=o
    pc=float(os.environ.get('PCT',1));s.render.resolution_x=int(w*ppu*pc);s.render.resolution_y=int(h*ppu*pc);s.render.filepath=os.path.abspath(f'out/{name}.png');bpy.ops.render.render(write_still=True)
    open(f'out/{name}.txt','w').write(f'{cx} {cz} {w} {h}')
def lathe(prof,m,sx=1,sy=1,n=96,warp=None,c=(0,0,0),step=6,**k):
    P=smooth([(r,0,z) for r,z in prof],step) if step else [V((r,0,z)) for r,z in prof];N=len(P);C=V(c)
    def f(u,v):
        p=P[min(N-1,round(v*(N-1)))];a=u*2*pi;q=V((p.x*sx*sin(a),-p.x*sy*cos(a),p.z));q=C+q
        return warp(q,a,v) if warp else q
    return grid(f,n,N,m,**k)
def turn(before,M):
    for o in bpy.context.scene.collection.objects:
        if o not in before:o.matrix_world=M@o.matrix_world
def now(): return set(bpy.context.scene.collection.objects)
def orient(c,axis,s=1): return Matrix.Translation(V(c))@V(axis).to_track_quat('Z','Y').to_matrix().to_4x4()@Matrix.Scale(s,4)
def leaf(c,axis,L,W,m,roll=0,bend=.25):
    b=now()
    def f(u,v):
        x=(u*2-1)*W*sin(pi*min(1,v*1.0)**.75)*(1-.15*v);return V((x,abs(x)*.55-bend*L*v*v,L*v))
    o=grid(f,9,14,m,closeu=False,sub=1);turn(b,orient(c,axis)@Matrix.Rotation(roll,4,'Z'));return o
def rose(c,axis,R,m,n=26,open=1,seed=1):
    b=now();g=random.Random(seed)
    for i in range(n):
        t=i/(n-1);ph=i*2.4+g.uniform(-.2,.2);r=R*(.07+.62*t**1.1*open);h=R*(1.0-.42*t);w=1.35-.45*t
        def f(u,v):
            a=(u*2-1);rr=r*(.35+.65*v**.6)+R*(.10+.34*t*open)*max(0,v-.62)**1.4*2.2;hh=h*(v-.10*a*a*v-.04)-R*(.22*t*open)*max(0,v-.75)*2;an=ph+a*w*(1-.25*v**4);rr+=R*.018*sin(9*a+i)*v;return V((rr*cos(an),rr*sin(an),hh))
        grid(f,15,12,m,closeu=False,solid=R*.012,sub=1)
    turn(b,orient(c,axis))
def daisy(c,axis,R,m,mc,n=14,seed=1):
    b=now();g=random.Random(seed)
    for k in range(2):
        for i in range(n):
            a=(i+k*.5)/n*2*pi+g.uniform(-.05,.05)
            def f(u,v): x=(u*2-1)*R*.19*sin(pi*min(1,.12+v*.86))**.6;q=R*(.12+v*(.88-.12*k));return V((q*cos(a)-x*sin(a),q*sin(a)+x*cos(a),R*(.12+.1*k+.16*v-.25*v*v)-abs(x)*-.3))
            grid(f,7,9,m,closeu=False,sub=1)
    o=ball((0,0,R*.16),R*.24,mc,(1,1,.6),24);turn(b,orient(c,axis))
def heart(t): return V((16*sin(t)**3/17,0,(13*cos(t)-5*cos(2*t)-2*cos(3*t)-cos(4*t)+2)/17))
def puff(outline,c,s,m,depth=.35,rot=0,rings=14):
    P=outline;n=len(P);vs=[];fs=[]
    for sg in(-1,1):
        o=len(vs)
        for j in range(rings):
            k=1-j/rings
            for p in P:vs.append(V((p.x*k,sg*depth*math.sqrt(max(0,1-k*k)),p.z*k)))
        vs.append(V((0,sg*depth,0)))
        for j in range(rings-1):
            for i in range(n):q=(o+j*n+i,o+j*n+(i+1)%n,o+(j+1)*n+(i+1)%n,o+(j+1)*n+i);fs.append(q if sg<0 else q[::-1])
        for i in range(n):q=(o+(rings-1)*n+i,o+(rings-1)*n+(i+1)%n,o+rings*n);fs.append(q if sg<0 else q[::-1])
    b=mesh('puff',vs,fs,m);b.matrix_world=Matrix.Translation(V(c))@Matrix.Rotation(rot,4,'Y')@Matrix.Scale(s,4);return b
def starpts(n=5,r=.45): return [V((sin(i*pi/n)*(1 if i%2==0 else r),0,cos(i*pi/n)*(1 if i%2==0 else r))) for i in range(2*n)]
def dense(P,k=6): return [P[i].lerp(P[(i+1)%len(P)],j/k) for i in range(len(P)) for j in range(k)]
def tex(m,arr,bumpa=None,strength=.5,dist=.01,sc=(1,1)):
    t=m.node_tree;b=t.nodes['Principled BSDF'];uv=t.nodes.new('ShaderNodeTexCoord');mp=t.nodes.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=(*sc,1);t.links.new(uv.outputs['UV'],mp.inputs[0])
    def im(a,data):
        h,w=a.shape[:2];i=bpy.data.images.new('i',w,h,float_buffer=data);
        if data:i.colorspace_settings.name='Non-Color'
        if a.ndim==2:a=np.repeat(a[...,None],3,2)
        i.pixels.foreach_set(np.concatenate([a,np.ones((h,w,1))],2).astype(np.float32).ravel());i.update();n=t.nodes.new('ShaderNodeTexImage');n.image=i;t.links.new(mp.outputs[0],n.inputs[0]);return n
    if arr is not None:t.links.new(im(arr,False).outputs[0],b.inputs['Base Color'])
    if bumpa is not None:
        q=t.nodes.new('ShaderNodeBump');q.inputs['Strength'].default_value=strength;q.inputs['Distance'].default_value=dist;t.links.new(im(bumpa,True).outputs[0],q.inputs['Height']);t.links.new(q.outputs[0],b.inputs['Normal'])
    return m
def uvgrid(o,nu,nv,closeu=True):
    l=o.data.uv_layers.new(name='uv');n=nu if closeu else nu-1;co=[]
    for j in range(nv-1):
        for i in range(n):co+=[i/n,j/(nv-1),(i+1)/n,j/(nv-1),(i+1)/n,(j+1)/(nv-1),i/n,(j+1)/(nv-1)]
    l.data.foreach_set('uv',co);return o
def glitter(col,rough=.25,scale=260,metal=.9):
    m=mat('gl',col,rough,metal);t=m.node_tree;b=t.nodes['Principled BSDF'];tc=t.nodes.new('ShaderNodeTexCoord');x=t.nodes.new('ShaderNodeTexVoronoi');x.inputs['Scale'].default_value=scale;t.links.new(tc.outputs['Object'],x.inputs['Vector'])
    s=t.nodes.new('ShaderNodeVectorMath');s.operation='SUBTRACT';s.inputs[1].default_value=(.5,.5,.5);t.links.new(x.outputs['Color'],s.inputs[0]);q=t.nodes.new('ShaderNodeVectorMath');q.operation='SCALE';q.inputs['Scale'].default_value=1.1;t.links.new(s.outputs[0],q.inputs[0])
    ge=t.nodes.new('ShaderNodeNewGeometry');a=t.nodes.new('ShaderNodeVectorMath');a.operation='ADD';t.links.new(ge.outputs['Normal'],a.inputs[0]);t.links.new(q.outputs[0],a.inputs[1]);nn=t.nodes.new('ShaderNodeVectorMath');nn.operation='NORMALIZE';t.links.new(a.outputs[0],nn.inputs[0]);t.links.new(nn.outputs[0],b.inputs['Normal']);return m
def glow(col,s): return mat('e',col,.5,0,Emission_Color=col,Emission_Strength=s)
def gold(r=.2): return mat('gold','#e0a63a',r,1)
def ring(z,rx,ry,r,m,cy=0,n=120,tilt=0): return tube([V((rx*sin(a),cy-ry*cos(a),z+tilt*cos(a))) for a in [i/n*2*pi for i in range(n)]],r,m,True,4)
def bell(c,r,m=None):
    m=m or gold(.18);ball(c,r,m,seg=32);d=mat('d','#1b1206',.6);c=V(c);ball(c+V((0,-r*.72,-r*.45)),r*.24,d,seg=16);tube([c+V((x*r,-r*math.sqrt(max(0,1.06-x*x-.1)),-r*.18)) for x in np.linspace(-.8,.8,9)],r*.05,d,res=2);tube([c+V((x*r*1.0,-r*math.sqrt(max(0,1.03-x*x)),r*.08)) for x in np.linspace(-1,1,17)],r*.05,m,res=2)
