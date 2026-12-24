# immagini definitive: bordo sfumato, WebP, misure
import sys,os,json,glob
from PIL import Image
import numpy as np
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../ui/');D=R+'effetti/';M={}
A7='arancia patata biscotto pallina toast girasole avocado luna unicorno orso topo volpe maiale musomaiale leone anno sombrero vichingo cuffie sci farfalle monocolo luci regalo palladineve astronauta'.split()
if len(sys.argv)>1:A7=[k for k in A7 if os.path.exists(f'out/{k}.png')]
K=open('tutti.sh').read().split('oggetti5 ')[1].split()
for k in K:
    f=f'out/{k}.png'
    im=Image.open(f).convert('RGBA');cx,cz,w,h=map(float,open(f'out/{k}.txt').read().split());a=np.asarray(im).copy();H,W=a.shape[:2]
    if k=='orecchiecane':cz-=.09
    if W<w*400:print('piccola',k,W);
    al=a[...,3].astype(np.float32);d=max(8,int(min(W,H)*.07));x=np.minimum(np.arange(W),np.arange(W)[::-1]);y=np.minimum(np.arange(H),np.arange(H)[::-1]);r=np.clip(np.minimum.outer(y,x)/d,0,1);r=r*r*(3-2*r)
    solid=al>200;soft=np.where(solid & (k in('orecchiecane',)),al,al*r)
    if solid[0].any() or solid[:,0].any() or solid[:,-1].any() or solid[-1].any():print('tocca il bordo',k,solid[0].any(),solid[-1].any(),solid[:,0].any(),solid[:,-1].any())
    if k=='barbababbo':
        c=a[...,:3].astype(np.float32);v=np.percentile(c[al>200].mean(-1),[4,88]);a[...,:3]=np.clip(95+(c-v[0])/(v[1]-v[0])*150,40,253) # barba bianca davvero
    if k=='leone':a[...,:3]=np.clip(a[...,:3]*np.array([1.18,.80,.52]),0,255) # criniera più calda
    lum=a[...,:3].max(-1);sh=lum<=3;soft=np.where(sh,soft*.66,soft)
    a[...,3]=np.clip(soft,0,255);ys,xs=np.where(a[...,3]>200);vis=np.where(a[...,3]>120)
    b=[xs.min(),ys.min(),xs.max(),ys.max()] if len(xs) else [0,0,W,H]
    q=lambda X,Y:(cx-w/2+X/W*w,cz+h/2-Y/H*h);x0,z1=q(b[0],b[1]);x1,z0=q(b[2],b[3])
    if k=='velo':x0,x1,z0,z1=-.8,.8,-.75,.95
    Image.fromarray(a).save(D+k+'.webp',quality=86,method=5,alpha_quality=90);M[k]=[round(v,3) for v in(cx,cz,w,h,x0,z0,x1,z1)]
open(R+'effetti-misure.js','w').write("// Creato da scripts/effetti/post.py. Per ogni immagine: centro x, centro y, larghezza, altezza e riquadro visibile (x0, y0, x1, y1), in larghezze del viso dal punto fra gli occhi, y verso l'alto.\nexport const PICS = {\n"+''.join(f"  {k}: {json.dumps(v)},\n" for k,v in M.items())+''.join(f"  {k}: [0, 0, 1, 1, -0.45, -0.45, 0.45, 0.45],\n" for k in ('cuore','petalo','stella'))+"};\n")
print(len(M),sum(os.path.getsize(D+k+'.webp') for k in M)//1024,'KB')
