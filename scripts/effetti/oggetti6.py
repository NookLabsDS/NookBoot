from oggetti5 import *
# oggetti che cadono: uno per immagine, senza testa sotto
def cuore():
    puff(dense([heart(t) for t in np.linspace(0,2*pi,49)[:-1]],1),(0,0,0),.40,mat('h','#c8102e',.12,Coat_Weight=1),.42,.12);shoot('cuore',0,0,1,1,220)
def petalo():
    m=mat('p','#c01a3a',.5,Subsurface_Weight=.2,Subsurface_Radius=(.05,.02,.02),Sheen_Weight=.4)
    def f(u,v): x=(u*2-1);w=.34*sin(pi*min(1,.10+v*.82))**.6;return V((x*w,-.16*(1-x*x)+.10*sin(v*3)+.05*x*v,-.38+.76*v-.05*x*x*v))
    grid(f,24,24,m,closeu=False,solid=.01,sub=1);shoot('petalo',0,0,1,1,220)
def stella():
    puff(dense(starpts(5,.45),4),(0,0,0),.42,gold(.16),.30,.2);shoot('stella',0,0,1,1,220)
if __name__=='__main__':
    for f in sys.argv[1:]:
        reset();globals()[f]()
