# Suoni di NookBooth: spartiti scritti qui, suonati con FluidR3 GM.
import struct,subprocess,os,sys
SF='/usr/share/sounds/sf2/FluidR3_GM.sf2'
def vlq(n):
    b=[n&127];n>>=7
    while n:b.append(n&127|128);n>>=7
    return bytes(reversed(b))
def render(name,bpm,parts,tail=1.2,gain=0.7,fade=0.5,rev=0.35):
    ev=[];end=0
    for ch,prog,pan,notes in parts:
        if ch!=9: ev.append((0,0,bytes([0xC0|ch,prog])))
        ev.append((0,0,bytes([0xB0|ch,10,pan])));ev.append((0,0,bytes([0xB0|ch,91,int(rev*127)])))
        for t,d,p,v in notes:
            for q in (p if isinstance(p,(list,tuple)) else [p]):
                ev.append((t,2,bytes([0x90|ch,q,v])));ev.append((t+d,1,bytes([0x80|ch,q,0])));end=max(end,t+d)
    ev.sort(key=lambda e:(e[0],e[1]));tr=b'\0\xff\x51\x03'+int(60e6/bpm).to_bytes(3,'big');last=0
    for t,_,b in ev:
        k=round(t*480);tr+=vlq(k-last)+b;last=k
    tr+=b'\0\xff\x2f\0'
    open(name+'.mid','wb').write(b'MThd'+struct.pack('>IHHH',6,0,1,480)+b'MTrk'+struct.pack('>I',len(tr))+tr)
    subprocess.run(['fluidsynth','-ni','-q','-g',str(gain),'-r','44100','-F',name+'.wav',SF,name+'.mid'],check=True,stderr=subprocess.DEVNULL)
    L=end*60/bpm+tail
    subprocess.run(['ffmpeg','-v','error','-y','-i',name+'.wav','-af',f'silenceremove=start_periods=1:start_threshold=-55dB,atrim=0:{L},afade=t=out:st={L-fade}:d={fade},loudnorm=I=-15:TP=-1.5:LRA=11' if L>2.5 else f'silenceremove=start_periods=1:start_threshold=-50dB,atrim=0:{L},afade=t=out:st={max(0,L-fade)}:d={fade}','-ar','44100','-b:a','112k',f'o/{name}.mp3'],check=True)
def seq(s,t=0,v=100,o=0,leg=.95):
    r=[]
    for p,d in s:
        if p: r.append((t,d*leg,[x+o for x in p] if isinstance(p,(list,tuple)) else p+o,v))
        t+=d
    return r
GL,CEL,TUB,MAR,PIZ,HARP,STR,BR,TRP,HORN,TIMP,BASS,VIB,MBOX=9,8,14,12,45,46,48,61,56,60,47,32,11,10
sleigh=lambda n,step=.5,v=60,t=0:[(t+i*step,.2,83,v+(18 if i%2==0 else 0)) for i in range(int(n/step))]
# conto
one=lambda ch,prog,p,v=110,d=.6:(ch,prog,64,[(0,d,p,v)])
K=dict(tail=.35,fade=.3)
render('conto-campanelli',60,[one(0,GL,79),one(1,CEL,[67,79],70)],**K); render('conto-campanelli-ultimo',60,[(0,GL,64,[(0,.6,84,115),(.1,.6,88,110),(.2,.7,91,115)]),one(1,CEL,[72,76,79],80)],**K)
render('conto-marimba',60,[one(0,MAR,[60,72],115,.4)],**K); render('conto-marimba-ultimo',60,[(0,MAR,64,[(0,.4,[67,79],118),(.12,.6,[72,84],122)])],**K)
render('conto-slitta',60,[(9,0,64,[(0,.2,83,120),(.12,.2,83,85)]),one(0,GL,76,90)],**K); render('conto-slitta-ultimo',60,[(9,0,64,[(0,.2,83,122),(.1,.2,83,95),(.2,.2,83,122)]),one(0,GL,[84,88],105)],**K)
render('conto-legno',60,[(9,0,64,[(0,.1,77,125)])],tail=.3,fade=.1,rev=.15); render('conto-legno-ultimo',60,[(9,0,64,[(0,.1,76,127),(.14,.1,76,127)])],tail=.3,fade=.1,rev=.15)
render('conto-timpani',60,[one(0,TIMP,43,120,.8)],**K); render('conto-timpani-ultimo',60,[(0,TIMP,64,[(i*.06,.1,48,70+i*7) for i in range(8)]+[(.5,.7,48,127)])],**K)
render('conto-bip',60,[one(0,80,76,60,.09),one(1,VIB,88,90,.2)],tail=.3,fade=.2,rev=.1); render('conto-bip-ultimo',60,[one(0,80,83,65,.22),one(1,VIB,95,100,.4)],tail=.3,fade=.2,rev=.1)
# musiche: melodia, accordi, basso, sonagli, chiusura
C,D,E,F,G,A,B=60,62,64,65,67,69,71;c=72;d=74;e=76
def band(name,bpm,mel,chords,n,extra=(),sl=True,lead=GL,**k):
    bass=[];pz=[];st=[];t=0
    for root,ch,l in chords:
        st.append((t,l*.97,[root+x for x in ch],62));b=0
        while b<l:
            (bass if b%2==0 else pz).append((t+b,.45,(root-24) if b%2==0 else [root+x for x in ch],88 if b%2==0 else 78));b+=1
        t+=l
    P=[(0,lead,64,seq(mel,v=112,o=12)),(1,CEL,76,seq(mel,v=78,o=12)),(2,HORN,52,seq(mel,v=74)),(3,STR,64,st),(4,PIZ,84,pz),(5,BASS,60,bass)]
    if sl:P.append((9,0,90,sleigh(n)))
    render(name,bpm,P+list(extra),**k)
M,m,d7=(0,4,7),(0,3,7),(0,4,7,10)
fin=lambda t,ch,v=110:[(6,TRP,58,[(t,1.6,ch,v-20)]),(7,TIMP,64,[(t+i*.0833,.08,43,60+i*9) for i in range(6)]+[(t+.5,1.2,48,115)]),(8,TUB,70,[(t,2,ch[-1],100)])]
band('musica-jingle',208,[(E,1),(E,1),(E,2),(E,1),(E,1),(E,2),(E,1),(G,1),(C,1.5),(D,.5),(E,4),([67,67],1),(G,1),(F,1),(D,1),(C,3)],[(60,M,4),(60,M,4),(60,M,4),(60,M,4),(55,d7,4),(60,M,4)],22,fin(20,[72,76,79]),tail=1.8,fade=1.2)
band('musica-auguri',176,[(G-12,1),(C,1),(C,.5),(D,.5),(C,.5),(B-12,.5),(A-12,1),(A-12,1),(A-12,1),(D,1),(D,.5),(E,.5),(D,.5),(C,.5),(B-12,1),(G-12,1),(G-12,1),(E,1),(E,.5),(F,.5),(E,.5),(D,.5),(C,1),(A-12,1),(G-12,.5),(G-12,.5),(A-12,1),(D,1),(B-12,1),(C,3)],[(55,(0,),1),(60,M,3),(53,M,3),(62,M,3),(55,M,3),(64,M,3),(57,m,3),(55,d7,3),(60,M,3)],25,fin(22,[72,76,79]),tail=1.8,fade=1.2)
FL=70
band('musica-ghirlande',200,[(c,1.5),(FL,.5),(A,1),(G,1),(F,1),(G,1),(A,1),(F,1),(G,.5),(A,.5),(FL,.5),(G,.5),(A,1.5),(G,.5),(F,1),(E,1),(F,3)],[(53,M,4),(53,M,4),(60,d7,2),(53,M,2),(60,d7,2),(53,M,3)],17,[(6,TRP,58,[(14,1.6,[72,77,81],92)]),(7,TIMP,64,[(14,1.5,41,115)])],tail=1.8,fade=1.2)
f=[(0,.3,[67,72,76],112),(.33,.3,[67,72,76],100),(.67,.3,[67,72,76],106),(1,.9,[72,76,79],118),(2,.6,[69,74,77],112),(2.67,.3,[71,74,79],112),(3,2.6,[72,76,84],122)]
render('musica-fanfara',132,[(0,TRP,56,f),(1,BR,72,f),(2,HORN,60,[(t,l,[p-12 for p in q],95) for t,l,q,v in f]),(3,STR,64,[(0,2,[48,60,64,67],80),(2,1,[43,59,62,65],85),(3,2.6,[36,48,60,67,72],100)]),(4,TIMP,64,[(0,.3,48,110),(1,.5,48,115),(2,.5,43,112)]+[(2.5+i*.0625,.05,43,70+i*6) for i in range(8)]+[(3,2,48,127)]),(9,0,64,[(3,2,49,115),(1,1,49,80)])],tail=1.8,fade=1.2)
up=[60,64,67,71,74,76,79,83,84,86,88,91,95,96]
render('musica-magia',100,[(0,HARP,50,[(i*.09,1.6,p,70+i*3) for i,p in enumerate(up)]),(1,CEL,80,[(1.2,.4,91,100),(1.5,.4,88,92),(1.8,.4,95,102),(2.1,1.8,96,110)]),(2,GL,70,[(2.1,1.8,[84,88,91],90)]),(3,STR,64,[(.3,3.6,[60,67,71,76],78)]),(9,0,90,[(2.1+i*.125,.1,83,95-i*8) for i in range(8)]+[(0,2,84,85)])],tail=1.8,fade=1.2)
bl=[79,76,74,72,79,74,76,67]
render('musica-campane',112,[(0,TUB,64,[(i*.5,2.5,p,112) for i,p in enumerate([76,74,72,67])]+[(2.5+i*.5,2.5,p,112) for i,p in enumerate([72,76,74,79])]+[(5,2.5,[60,72,76],118)]),(1,GL,80,[(i*.25,.6,p,60) for i,p in enumerate([84,88,91,88]*5)]),(3,STR,64,[(0,2.4,[60,64,67],60),(2.5,2.4,[55,62,67],66),(5,2.4,[48,60,64,67],78)]),(9,0,90,sleigh(6,.5,50))],tail=1.5,fade=1.2)

# altre occasioni
band('musica-compleanno',150,[(55,.75),(55,.25),(57,1),(55,1),(60,1),(59,2),(55,.75),(55,.25),(57,1),(55,1),(62,1),(60,2),(55,.75),(55,.25),(67,1),(64,1),(60,1),(59,1),(57,1),(65,.75),(65,.25),(64,1),(60,1),(62,1),(60,3)],[(55,(0,),1),(60,M,3),(55,d7,3),(55,d7,3),(60,M,3),(60,M,3),(53,M,3),(60,M,2),(55,d7,1),(60,M,3)],25,[(6,TRP,58,[(22,2,[72,76,79],92)]),(7,TIMP,64,[(22,1.5,48,115)])],sl=False,lead=VIB,tail=1.8,fade=1.2)
CH=[(0,1.5,[65,69,72]),(1.5,.5,[70,74]),(2,2,[70,74,77]),(4,1.5,[65,69,72]),(5.5,.5,[72,76]),(6,2,[69,74,77])]
W=[(0,1,60),(1,.75,65),(1.75,.25,65),(2,2,65),(4,1,60),(5,.75,67),(5.75,.25,64),(6,2,65),(8,1,60),(9,.75,65),(9.75,.25,69),(10,1,72),(11,.75,69),(11.75,.25,65),(12,1,64),(13,.75,62),(13.75,.25,64),(14,2.5,65)]
render('musica-nozze',116,[(0,19,64,[(t,d*.96,[p,p+12],92) for t,d,p in W]),(1,STR,64,[(1,2.9,[53,57,60,65],72),(4,1.9,[48,55,58,64],72),(6,1.9,[53,57,60,65],72),(9,2.9,[53,57,60,65],76),(12,1.9,[48,55,58,64],76),(14,2.5,[41,53,57,60,65],88)]),(2,TRP,50,[(t,d*.9,p+12,72) for t,d,p in W if t>=8]),(3,TUB,80,[(14,2.5,77,90)])],tail=1.8,fade=1.2)
bs=[(i*.5,.42,p,105) for i,p in enumerate([36,48,36,48,41,53,41,53,43,55,43,55,36,48,36,48])]
render('musica-festa',128,[(0,33,60,bs),(1,61,70,[(t+.5,.25,q,100) for t,q in [(0,[60,64,67]),(1,[60,64,67]),(2,[60,65,69]),(3,[60,65,69]),(4,[59,62,67]),(5,[59,62,67])]]+[(6,.3,[60,64,67],112),(6.5,.3,[62,67,71],112),(7,1.6,[64,67,72,76],122)]),(2,VIB,50,[(i*.25,.3,p,88) for i,p in enumerate([76,79,84,79,76,79,84,88,77,81,84,81,77,81,84,89,79,83,86,83,79,83,86,91])]),(9,0,64,[(i,.1,36,118) for i in range(8)]+[(i+1,.1,38,100) for i in range(0,8,2)]+[(i+1,.1,39,100) for i in range(0,8,2)]+[(i*.5+.25,.1,42,70) for i in range(14)]+[(7,2,49,112)])],tail=1.6,fade=1.0)
render('musica-brivido',84,[(0,19,64,[(0,.16,[69,81],110),(.16,.16,[67,79],110),(.32,1.5,[69,81],118),(2,.18,[67,79],110),(2.18,.18,[65,77],110),(2.36,.18,[64,76],110),(2.54,.18,[62,74],110),(2.72,.3,[61,73],110),(3.1,1.4,[62,74],118),(4.6,2.4,[38,50,56,59,62,65,68],105)]),(1,STR,64,[(4.6,2.4,[50,56,59,62,65],70)]),(9,0,64,[(4.6,2,49,90)])],tail=1.6,fade=1.2)

# ---------- musiche di sottofondo per lo schermo d'attesa ----------
import random
def medley(name,bpm,tunes,lead,soft,pad=STR,sl=False,**k):
    L=[];S=[];ST=[];B=[];P=[];SL=[];t=0
    for mel,ch,pick,stretch in tunes:
        a=t+pick*0;L+=[(t+x*stretch,d*stretch,p,v) for x,d,p,v in seq(mel,v=88,o=12)];S+=[(t+x*stretch,d*stretch,p,v) for x,d,p,v in seq(mel,v=52)]
        c=t+pick*stretch
        for r,q,l in ch:
            ST.append((c,l*.98*stretch,[r+x for x in q],46));B.append((c,l*.9*stretch,r-24,66))
            for i in range(int(l*2)): P.append((c+i*.5*stretch,.8*stretch,r+([0]+list(q[1:])+[12]+list(q[1:]))[i%(2*len(q))],44))
            c+=l*stretch
        if sl:SL+=[(t+pick*stretch+i*stretch,.2,83,34 if i%2 else 46) for i in range(int((c-t)/stretch))]
        t=c+2*stretch
    R=[(0,lead,60,L),(1,soft,72,S),(2,pad,64,ST),(3,BASS,60,B),(4,HARP,84,P)]
    if sl:R.append((9,0,90,SL))
    render(name,bpm,R,tail=1.5,fade=2.5,rev=.6,**k)
c=72;Bb=71;d2=74;f2=77;e2=76
silent=([(G,1.5),(A,.5),(G,1),(E,3)]*2+[(d2,2),(d2,1),(B,3),(c,2),(c,1),(G,3)]+[(A,2),(A,1),(c,1.5),(B,.5),(A,1),(G,1.5),(A,.5),(G,1),(E,3)]*2+[(d2,2),(d2,1),(f2,1.5),(d2,.5),(B,1),(c,3),(e2,3),(c,1),(G,1),(E,1),(G,1.5),(F,.5),(D,1),(C,6)],
 [(60,M,3)]*4+[(55,d7,3)]*2+[(60,M,3)]*2+([(53,M,3)]*2+[(60,M,3)]*2)*2+[(55,d7,3)]*2+[(60,M,3)]*3+[(55,d7,3)]+[(60,M,3)]*2,0,1)
ph=[(C,1.5),(D,.5),(E,.5),(F,.5),(G,2),(A,.5),(B,.5),(c,1),(B,1),(A,1),(G,2),(A,.5),(B,.5),(c,1),(B,1),(A,1),(G,1),(A,1),(B,1),(c,1),(G,1),(F,1),(E,2)]
rf=[(C,1.5),(D,.5),(E,.5),(F,.5),(G,2),(c,.5),(B,.5),(A,2),(A,1),(G,3),(c,1),(B,1),(A,1),(G,1),(A,1),(B,1),(c,1),(G,1),(F,1),(E,3)]
noc=[(60,M,3),(60,M,3),(53,M,3),(60,M,3),(53,M,3),(55,d7,3),(60,M,3),(60,M,3)]
noel=([(E,.5),(D,.5)]+ph+[(E,.5),(D,.5)]+ph+[(E,.5),(D,.5)]+rf,noc*3,1,1)
j1=[(E,1),(E,1),(E,2),(E,1),(E,1),(E,2),(E,1),(G,1),(C,1.5),(D,.5),(E,4),(F,1),(F,1),(F,1.5),(F,.5),(F,1),(E,1),(E,1),(E,.5),(E,.5)]
jing=(j1+[(E,1),(D,1),(D,1),(E,1),(D,2),(G,2)]+j1+[(G,1),(G,1),(F,1),(D,1),(C,4)],([(60,M,4)]*4+[(53,M,4),(60,M,4),(62,d7,4),(55,d7,4)])+([(60,M,4)]*4+[(53,M,4),(60,M,4),(55,d7,4),(60,M,4)]),0,.62)
medley('fondo-carillon',92,[silent,noel,jing],MBOX,CEL,sl=True)
medley('fondo-pianoforte',84,[noel,silent],0,HORN)
# Canone di Pachelbel, in Re
cn=[(50,M),(57,M),(59,m),(54,m),(55,M),(50,M),(55,M),(57,M)];v1=[78,76,74,73,71,69,71,73];v2=[74,73,71,69,67,66,67,69]
A1=[];A2=[];A3=[];A4=[]
for r in range(5):
    for i,(b,q) in enumerate(cn):
        t=(r*8+i)*2;A1.append((t,2,b-12,62));A2+=[(t+k*.5,1.2,b+x,50) for k,x in enumerate([0,q[2],12,12+q[1]])];A4.append((t,1.95,[b+12+x for x in q],36+4*min(r,2)))
        if r==1:A3.append((t,1.95,v1[i],66))
        if r==2:A3+=[(t,1.95,v1[i],66),(t,1.95,v2[i],58)]
        if r==3:A3+=[(t+k*.5,.5,p,70) for k,p in enumerate([v1[i],v2[i],v1[i]+(5 if i in(3,) else 3 if i%2 else 4)-(0),v1[i]])] if False else [(t,1,v1[i]+12,66),(t+1,.95,v2[i]+12,62)]
        if r==4:A3.append((t,1.95,[v2[i],v1[i]],60))
A2.append((80,3,[50,57,62,66,74],60));A4.append((80,3,[62,66,69],40))
render('fondo-romantica',66,[(0,0,60,A2),(1,42,64,A1),(2,STR,64,A4),(3,40,80,A3)],tail=1.5,fade=2.5,rev=.6)
def groove(name,bpm,prog,rep,mode):
    q=random.Random(7);bs=[];kp=[];ld=[];dr=[];n=len(prog)
    for r in range(rep):
        for i,(root,ch) in enumerate(prog):
            t=(r*n+i)*4;tones=[root+x for x in ch];nx=prog[(i+1)%n][0]
            if mode=='salotto':
                bs+=[(t,.95,root-24,84),(t+1,.95,root-24+ch[1],76),(t+2,.95,root-24+ch[2],80),(t+3,.95,nx-24+(1 if q.random()<.5 else -1),76)]
                kp+=[(t+.02,1.3,tones[1:],58),(t+2.66,1,tones[1:],50)]
                dr+=[(t+b,.1,51,56) for b in range(4)]+[(t+b+.66,.1,51,40) for b in (1,3)]+[(t+b,.1,44,50) for b in (1,3)]
                if r%3: 
                    x=0
                    while x<3.4:
                        l=q.choice([.66,1,1.34,.34]);
                        if q.random()<.72: ld.append((t+x,l*.95,q.choice(tones[1:])+12,q.randint(54,76)))
                        x+=l
            if mode=='festa':
                bs+=[(t+b*.5,.4,root-24+(12 if b%2 else 0),96) for b in range(8)];kp+=[(t+x,.35,tones[:3],74) for x in (0,.75,1.5,2.5,3.25)]
                dr+=[(t+b,.1,36,108) for b in range(4)]+[(t+b,.1,39,88) for b in (1,3)]+[(t+b+.5,.1,46,56) for b in range(4)]+[(t+b*.25,.1,42,36) for b in range(16)]
                if r>0: ld+=[(t+b*.5,.4,tones[[0,1,2,1,2,0,1,2][(b+i)%8]]+(12 if (b+r)%3 else 24),78) for b in range(8) if (b+i*3+r)%4!=3]
            if mode=='brivido':
                bs+=[(t,3.8,root-24,70)];kp+=[(t+b*.5,.6,tones[[0,1,2,1][b%4]]+12,58) for b in range(8)]
                if r%2: ld+=[(t,1.9,tones[2]+12,60),(t+2,1,tones[1]+12,56),(t+3,.9,tones[0]+13,56)]
    P={'salotto':[(0,4,56,kp),(1,32,64,bs),(2,11,84,ld),(9,0,64,dr)],'festa':[(0,0,56,kp),(1,38,64,bs),(2,81,80,[(a,b,c_,56) for a,b,c_,_ in ld]),(3,11,48,ld),(9,0,64,dr)],'brivido':[(0,CEL,50,kp),(1,19,64,bs),(2,40,80,ld)]}[mode]
    render(name,bpm,P,tail=1,fade=2.5,rev=.45)
M7,m7=(0,4,7,11),(0,3,7,10)
groove('fondo-salotto',112,[(62,m7),(55,d7),(60,M7),(57,m7),(62,m7),(55,d7),(64,m7),(57,d7)],5,'salotto')
groove('fondo-festa',122,[(60,M),(55,M),(57,m),(53,M)],9,'festa')
groove('fondo-brivido',96,[(57,m),(53,M),(62,m),(56,(0,3,6))],7,'brivido')
