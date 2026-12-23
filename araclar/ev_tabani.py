"""Yeri tahmini evlerin taban kotunu uretilmis zeminden okur: kapinin onundeki zemine gore, en yuksek koseyi asmadan.
Kullanim: python araclar/ev_tabani.py VIIa viia_taban.json   (sonra veri betigi ve arazi_uret.py yeniden calistirilir)"""
import json,math,os,sys
import numpy as np
K=os.path.dirname(os.path.abspath(__file__))+'/../';ev,cik=sys.argv[1],sys.argv[2]
A=json.load(open(K+'varlik/arazi/arazi.json'))['cekirdek'];n,B,kay=A['n'],A['boy'],A['kayma'];Z=np.fromfile(K+'varlik/arazi/cekirdek.bin',np.float16).reshape(-1,n,n).astype(float)[A['katman'].index(ev)]+kay
TH=math.radians(5.57764016*0.9);CO,SI=math.cos(TH),math.sin(TH)
def z(R,H):
    r,h=R-9300,H-10700;x,y=r*CO-h*SI,r*SI+h*CO;c=(x+B/2)/B*n-.5;l=(B/2-y)/B*n-.5;i,j=int(l),int(c);f,g=l-i,c-j;return (Z[i,j]*(1-g)+Z[i,j+1]*g)*(1-f)+(Z[i+1,j]*(1-g)+Z[i+1,j+1]*g)*f
O={}
for e in json.load(open(K+'veri/yapilar.json',encoding='utf-8'))['yapilar']:
    if e['evre']==ev and e['tur']=='ev' and e.get('odalar') and e['id'].startswith(('VIIb.yeni','VIIb.tepe','VIIb.bati','VIIb.D9')):   # cok odali tahmini evler
        C=e['cati'];gx=sum(p[0] for p in C)/len(C);gy=sum(p[1] for p in C)/len(C);ko=sorted(z(*p) for p in C);kz=[]
        for d in e['duvarlar']:
            if not d.get('kapi') or d['k']<.53:continue
            a,b=d['a'],d['b'];L=math.dist(a,b);nn=(-(b[1]-a[1])/L,(b[0]-a[0])/L);t=d['kapi']['t'];m=(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t)
            if (gx-m[0])*nn[0]+(gy-m[1])*nn[1]>0:nn=(-nn[0],-nn[1])
            kz.append(z(m[0]+nn[0]*1.2,m[1]+nn[1]*1.2))
        O[e['id']]=round(min(ko[-1]+.05,max(ko[0]+.1,(kz[0] if kz else ko[len(ko)//2])+.12)),2);continue
    if e['evre']!=ev or e['tur']!='ev_basit':continue
    q=e['dik'];a=math.radians(q['a']);u=(math.cos(a),math.sin(a));v=(u[1],-u[0]);l,w=q['l']/2,q['w']/2;P=lambda s,t:z(q['c'][0]+u[0]*s+v[0]*t,q['c'][1]+u[1]*s+v[1]*t)
    k=q.get('kapi',0);kz=[P(0,w+.9),P(l+.9,0),P(0,-w-.9),P(-l-.9,0)][k];ko=[P(l,w),P(-l,w),P(-l,-w),P(l,-w)];O[e['id']]=round(min(max(ko),max(min(ko)+.05,kz+.12)),2)
json.dump(O,open(K+'araclar/'+cik,'w'),indent=0);print(len(O),'ev',min(O.values()),max(O.values()))
