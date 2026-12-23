# Dokulari sahnenin kullandigi uc JPG'lik bicime paketler: _a renk (karekok kodlu), _b normal xy + puruz, _c yukseklik + ao.
# Kerpic ve doseme dokulari burada uretilir. Kullanim: python araclar/doku_paketle.py
import numpy as np,os,json
from PIL import Image
KOK=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));H=os.path.join(KOK,'arastirma','ham','ph_doku');C=os.path.join(KOK,'varlik','doku');os.makedirs(C,exist_ok=True);N=1024
def oku(a,s,kip='RGB'): 
    p=os.path.join(H,f'{a}_{s}.jpg');return np.asarray(Image.open(p).convert(kip).resize((N,N),Image.LANCZOS)).astype(np.float32)/255 if os.path.exists(p) else None
lin=lambda x:np.where(x<=.04045,x/12.92,((x+.055)/1.055)**2.4)
def norm(h): lo,hi=np.percentile(h,1),np.percentile(h,99);return np.clip((h-lo)/max(1e-4,hi-lo),0,1)
def ybul(h,r): # sarmalayan kutu bulaniklastirma
    for _ in range(3):
        for e in(0,1): 
            k=np.concatenate([np.take(h,range(-r,0),e),h,np.take(h,range(0,r+1),e)],e);s=np.cumsum(k,e,dtype=np.float64);z=np.zeros_like(np.take(s,[0],e));s=np.concatenate([z,s],e);a=np.take(s,range(2*r+1,2*r+1+N),e);b=np.take(s,range(0,N),e);h=((a-b)/(2*r+1)).astype(np.float32)
    return h
def normal(h,g): dx=(np.roll(h,-1,1)-np.roll(h,1,1))*g;dy=(np.roll(h,-1,0)-np.roll(h,1,0))*g;n=np.stack([-dx,dy,np.ones_like(h)],-1);return n/np.linalg.norm(n,axis=-1,keepdims=True)
def yaz(ad,renk,n,ru,h,ao,hedef,doy=1.,kar=1.):
    o=renk.reshape(-1,3).mean(0);g=renk@np.array([.3,.6,.1],np.float32);r=g[...,None]+(renk-g[...,None])*doy;o=r.reshape(-1,3).mean(0);r=r/np.maximum(o,1e-4)*np.array(hedef,np.float32);m=np.array(hedef,np.float32);r=np.clip(m+(r-m)*kar,0.004,.95)
    S=lambda a,s,q,ss:Image.fromarray((np.clip(a,0,1)*255+.5).astype(np.uint8)).save(os.path.join(C,f'{ad}_{s}.jpg'),quality=q,subsampling=ss)
    S(np.sqrt(r),'a',90,1);S(np.dstack([n[...,0]*.5+.5,n[...,1]*.5+.5,ru]),'b',92,0);S(np.dstack([h,ao,np.full_like(h,.5)]),'c',90,0);print(ad,np.round(r.reshape(-1,3).mean(0),3),flush=True)
def ph(ad,a,hedef,doy=1.,kar=1.,nk=1.):
    d=lin(oku(a,'d'));n=oku(a,'n')*2-1;n[...,:2]-=n[...,:2].reshape(-1,2).mean(0);n[...,:2]*=nk;r=oku(a,'r','L');h=norm(oku(a,'h','L'));ao=oku(a,'a','L');ao=np.ones((N,N),np.float32) if ao is None else ao;yaz(ad,d,n,r,h,ao,hedef,doy,kar)
rg=np.random.default_rng(7)
def gurultu(f,k=1): # sarmalayan deger gurultusu
    t=np.zeros((N,N),np.float32);a=1.;s=0
    for i in range(k):
        m=f*2**i;g=rg.random((m,m),np.float32);im=np.asarray(Image.fromarray(np.pad(g,2,mode='wrap')).resize((N*(m+4)//m,)*2,Image.BICUBIC));o=2*N//m;t+=a*im[o:o+N,o:o+N];s+=a;a*=.5
    return t/s
def kerpic():
    sat=20;y,x=np.mgrid[0:N,0:N].astype(np.float32)/N;h=np.zeros((N,N),np.float32);ton=np.zeros((N,N),np.float32);sari=np.zeros((N,N),np.float32);kg=(gurultu(12,3)-.5);kg2=(gurultu(14,3)-.5);Y=(y+kg*.012)*sat;s=np.floor(Y).astype(int)%sat;fy=Y-np.floor(Y);d=np.full((N,N),9.,np.float32)
    for i in range(sat):
        m=s==i;n=int(rg.integers(6,8));b=np.sort((np.arange(n)+rg.random()+rg.uniform(-.13,.13,n))/n%1);X=(x+kg2*.014)%1;ix=np.searchsorted(b,X[m],side='right')%n;l=b[(ix-1)%n];u=b[ix%n];a=(X[m]-l)%1;w=(u-l)%1;dx=np.minimum(a,w-a)*2.38;dy=np.minimum(fy[m],1-fy[m])/sat*2.38;t=rg.uniform(-1,1,n);q=rg.uniform(0,1,n);d[m]=np.minimum(dx-.006,dy-.007);ton[m]=t[ix];sari[m]=q[ix]
    k=np.clip(d/.014,0,1);k=k*k*(3-2*k);asin=gurultu(9,4);k=k*(1-.55*np.clip((asin-.56)*6,0,1));ince=gurultu(96,3)-.5;kaba=gurultu(24,3)-.5;saman=np.clip(gurultu(220,1)-.80,0,1)*4;h=k*.62+.10*ton*k+.30*kaba+.16*ince
    tb=lin(oku('clay_floor_001','d')).mean(-1);tb=tb/tb.mean();tug=np.array([.345,.262,.175]);har=np.array([.275,.215,.15]);r=har+(tug*(1+.20*ton[...,None])*(1-.0*sari[...,None])+sari[...,None]*np.array([.025,.012,-.006])-har)*k[...,None];r=r*(tb[...,None]**.6)*(1+.5*kaba[...,None]+.28*ince[...,None])+saman[...,None]*np.array([.10,.08,.04]);hn=norm(h);n=normal(ybul(hn,1),11.);ao=np.clip(1-1.5*np.clip(ybul(hn,9)-hn,0,1),.35,1);yaz('kerpic',r.astype(np.float32),n,np.clip(.93+.05*ince,0,1),hn,ao,(.325,.247,.165))
def doseme():
    G=7;p=[(i,j,(i+.5+rg.uniform(-.34,.34))/G,(j+.5+rg.uniform(-.34,.34))/G) for i in range(G) for j in range(G)];y,x=np.mgrid[0:N,0:N].astype(np.float32)/N;eg=(gurultu(10,3)-.5)*.035;eh=(gurultu(11,3)-.5)*.035;X,Y=x+eg,y+eh;d1=np.full((N,N),9.,np.float32);d2=d1.copy();id=np.zeros((N,N),int)
    ax=rg.uniform(.75,1.3,len(p))
    for k,(i,j,a,b) in enumerate(p):
        dx=(X-a+.5)%1-.5;dy=(Y-b+.5)%1-.5;q=np.sqrt((dx*ax[k])**2+(dy/ax[k])**2);m=q<d1;d2=np.where(m,d1,np.minimum(d2,q));d1=np.where(m,q,d1);id[m]=k
    e=(d2-d1);k=np.clip((e-.012)/.030,0,1);k=1-(1-k)**2.4;t=rg.uniform(-1,1,len(p))[id];eg1=rg.uniform(-1,1,len(p))[id];eg2=rg.uniform(-1,1,len(p))[id];gu=gurultu(20,4)-.5;ince=gurultu(120,2)-.5;hd=norm(oku('rock_05','h','L'));h=k*(.70+.10*t+.10*eg1*np.sin(x*6.283*3)+.05*eg2)+.16*gu*k+.10*(hd-.5)*k+.05*ince
    tas=lin(oku('rock_05','d'));tas=tas/tas.reshape(-1,3).mean(0);top=np.array([.27,.205,.135])*(1+.5*(gurultu(60,3)-.5))[...,None];r=top+(np.array([.40,.36,.295])*tas**.7*(1+.17*t)[...,None]-top)*k[...,None];hn=norm(h);n=normal(ybul(hn,1),14.);ao=np.clip(1-1.3*np.clip(ybul(hn,10)-hn,0,1),.4,1);yaz('doseme',r.astype(np.float32),n,np.clip(.80+.12*(1-k)+.06*ince,0,1),hn,ao,(.375,.335,.268))
def comlek():
    y,x=np.mgrid[0:N,0:N].astype(np.float32)/N;h=.5+.10*np.sin(y*6.2832*46+gurultu(8,2)*2.5)+.35*(gurultu(16,4)-.5)+.12*(gurultu(200,1)-.5);k=gurultu(12,4);r=np.dstack([np.full((N,N),.60),np.full((N,N),.60),np.full((N,N),.59)]).astype(np.float32)*(.80+.40*k+.12*(gurultu(130,2)-.5))[...,None];hn=norm(h);yaz('comlek',r,normal(ybul(hn,1),3.2),np.clip(.58+.25*(gurultu(20,3)-.4),0,1),hn,np.ones((N,N),np.float32),(.60,.60,.585))
def kumas():
    y,x=np.mgrid[0:N,0:N].astype(np.float32);m=96;a=x*m/N;b=y*m/N;u=np.abs(np.sin(a*np.pi));v=np.abs(np.sin(b*np.pi));d=((np.floor(a)+np.floor(b))%2);h=np.where(d>0,u*(.55+.45*v),v*(.55+.45*u));h=h*(.8+.4*gurultu(48,2));k=gurultu(14,4);r=np.ones((N,N,3),np.float32)*(.60*(.72+.28*h)*(.82+.36*k))[...,None];hn=norm(h);yaz('kumas',r,normal(hn,2.6),np.full((N,N),.95,np.float32),hn,np.clip(.55+.45*hn,0,1),(.60,.60,.60))
def hasir():
    y,x=np.mgrid[0:N,0:N].astype(np.float32);m=26;a=x*m/N;b=y*m/N;fa=a-np.floor(a);fb=b-np.floor(b);d=((np.floor(a)+np.floor(b))%2);pa=np.sin(fa*np.pi);pb=np.sin(fb*np.pi);t1=.5+.5*np.sin(b*np.pi*2*4);t2=.5+.5*np.sin(a*np.pi*2*4);h=np.where(d>0,pa**.5*(.6+.4*pb)*(.85+.15*t2),pb**.5*(.6+.4*pa)*(.85+.15*t1));k=rg.random((m,m))[np.floor(b).astype(int)%m,np.floor(a).astype(int)%m].astype(np.float32);r=np.array([.42,.31,.155],np.float32)*((.45+.55*h)*(.75+.5*k)*(.85+.3*gurultu(60,2)))[...,None];hn=norm(h);yaz('hasir',r,normal(ybul(hn,1),7.),np.full((N,N),.85,np.float32),hn,np.clip(.35+.65*hn,0,1),(.40,.29,.15))
def saman():
    im=np.zeros((N,N,3),np.float32);h=np.zeros((N,N),np.float32);im[:]=(.20,.14,.06)
    from PIL import ImageDraw
    A=Image.new('RGB',(N*2,N*2),(52,38,18));H=Image.new('L',(N*2,N*2),10);da=ImageDraw.Draw(A);dh=ImageDraw.Draw(H)
    for i in range(9000):
        x,y=rg.random(2)*N*2;t=rg.normal(0,.9)+(0 if rg.random()<.7 else 1.57);l=rg.uniform(30,130);v=(.35+.65*i/9000)*rg.uniform(.75,1.15);c=tuple(int(min(255,q*v)) for q in(214,172,92));e=(np.cos(t)*l,np.sin(t)*l);w=int(rg.integers(2,6))
        for ox in(-2*N,0,2*N):
            for oy in(-2*N,0,2*N):
                if -200<x+ox<2*N+200 and -200<y+oy<2*N+200: da.line([x+ox,y+oy,x+ox+e[0],y+oy+e[1]],fill=c,width=w);dh.line([x+ox,y+oy,x+ox+e[0],y+oy+e[1]],fill=int(40+215*i/9000),width=w)
    r=lin(np.asarray(A.resize((N,N),Image.LANCZOS)).astype(np.float32)/255);hn=norm(np.asarray(H.resize((N,N),Image.LANCZOS)).astype(np.float32)/255);yaz('saman',r,normal(ybul(hn,1),5.),np.full((N,N),.9,np.float32),hn,np.clip(.3+.7*hn,0,1),(.45,.335,.16))
L=['kirec','kirec2','siva','sivatas','kerpic','moloz','ahsap','dam','saz','toprak','yol','kurot','yesot','kaya','tarla','kazi','mermer','doseme','harc','komur','comlek','kumas','hasir','saman']
ph('kirec','rock_2',(.43,.385,.305),.85,1.0,1.);ph('kirec2','rock_05',(.375,.34,.28),.8,1.0);ph('siva','clay_plaster',(.45,.355,.235),1.,1.25,1.4);ph('sivatas','plaster_stone_wall_01',(.43,.345,.235),1.,1.1);kerpic();ph('moloz','rustic_stone_wall_02',(.35,.295,.215),.55,.95);ph('ahsap','rough_wood',(.175,.12,.075),1.,1.);ph('dam','dirt_floor',(.385,.29,.19),.9,1.);ph('saz','reed_roof_03',(.27,.205,.115),1.,1.)
ph('toprak','dry_ground_rocks',(.265,.19,.12),.9,1.);ph('yol','gravel_ground_01',(.385,.305,.21),.9,1.05);ph('kurot','withered_grass',(.37,.295,.165),.9,1.);ph('yesot','leafy_grass',(.125,.155,.052),.75,1.);ph('kaya','worn_rock_natural_01',(.47,.42,.325),.8,1.05);ph('tarla','brown_mud_dry',(.255,.18,.112),.8,.8);ph('kazi','excavated_soil_wall',(.30,.205,.125),.9,1.);ph('mermer','rock_2',(.62,.60,.55),.35,.42,.45);doseme();ph('harc','brown_mud_dry',(.235,.175,.118),.9,1.);ph('komur','burned_ground_01',(.05,.044,.038),.7,1.);comlek();kumas();hasir();saman()
json.dump({'boy':N,'katman':L,'kaynak':'Poly Haven (CC0): rock_2, rock_05, clay_plaster, plaster_stone_wall_01, rustic_stone_wall_02, rough_wood, dirt_floor, reed_roof_03, dry_ground_rocks, gravel_ground_01, withered_grass, leafy_grass, worn_rock_natural_01, excavated_soil_wall, brown_mud_dry, burned_ground_01, clay_floor_001. Kerpic ve doseme bu projede uretildi.'},open(os.path.join(C,'doku.json'),'w'),indent=1)
