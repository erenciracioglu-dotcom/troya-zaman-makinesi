"""OpenStreetMap kesitinden bugunku oren yerinin haritasini cikarir -> veri/osm_bugun.json
Girdi: arastirma/osm/troya_osm.json (Overpass, 23 Aralik 2026; alan 39.9478-39.9650 K, 26.2215-26.2600 D). Lisans: ODbL 1.0, (c) OpenStreetMap katkicilari.
Koordinatlar WGS84'ten kazi izgarasina (SDK87) cevrilir; cevrimin parametreleri Messmer 2014 Tab. 10 baglanti noktalarindan cozulur (dem_kirp.py ile ayni).
Kullanim: python araclar/osm_al.py"""
import json,math,os
import numpy as np
K=os.path.dirname(os.path.abspath(__file__))+'/../'
A=6378137.0;F=1/298.257223563;E2=F*(2-F);EP=E2/(1-E2);L0=math.radians(27.0)
def ll2gk(lo,la):
    p=np.radians(la);l=np.radians(lo)-L0;N=A/np.sqrt(1-E2*np.sin(p)**2);T=np.tan(p)**2;C=EP*np.cos(p)**2;a=l*np.cos(p)
    M=A*((1-E2/4-3*E2**2/64-5*E2**3/256)*p-(3*E2/8+3*E2**2/32+45*E2**3/1024)*np.sin(2*p)+(15*E2**2/256+45*E2**3/1024)*np.sin(4*p)-(35*E2**3/3072)*np.sin(6*p))
    return 500000+N*(a+(1-T+C)*a**3/6+(5-18*T+T**2+72*C-58*EP)*a**5/120),M+N*np.tan(p)*(a**2/2+(5-T+9*C+4*C**2)*a**4/24+(61-58*T+T**2+600*C-330*EP)*a**6/720)
P=np.array([[9234.601,10746.61,434864.81,4425129.01],[9386.677,10624.275,435027.01,4425020.45],[9373.197,10722.466,435004.99,4425117.09],[9471.298,10510.676,435121.249,4424914.683]])
G=[];b=[]
for R,H,E,N in P: G+=[[R-9300,-(H-10700),1,0],[H-10700,R-9300,0,1]];b+=[E,N]
_,_,E0,N0=np.linalg.lstsq(np.array(G),np.array(b),rcond=None)[0]
TH=math.radians(5.57764016*0.9);CO,SI=math.cos(TH),math.sin(TH)
KAY=(.50,.75)   # harita ile yayin plani arasindaki kalan fark (m): Troya VI evleri ve surlari uzerinde en iyi cakisma
def sdk(lo,la):
    E,N=ll2gk(np.asarray(lo,float),np.asarray(la,float));x,y=E-E0,N-N0
    return 9300+x*CO+y*SI+KAY[0],10700-x*SI+y*CO+KAY[1]
r1=lambda v:round(float(v),1)
def cizgi(e): r,h=sdk([p['lon'] for p in e['geometry']],[p['lat'] for p in e['geometry']]);return [[r1(a),r1(b)] for a,b in zip(r,h)]
def dikd(P):
    """en kucuk alanli yonlu dikdortgen: merkez, boy, en, aci (derece, SDK)"""
    Q=np.array(P[:-1] if P[0]==P[-1] else P);en=None
    for i in range(len(Q)):
        d=Q[(i+1)%len(Q)]-Q[i];L=np.hypot(*d)
        if L<.3: continue
        u=d/L;v=np.array([-u[1],u[0]]);a=Q@u;c=Q@v;w,h=np.ptp(a),np.ptp(c)
        if en is None or w*h<en[0]: en=(w*h,u*(a.min()+a.max())/2+v*(c.min()+c.max())/2,w,h,math.degrees(math.atan2(u[1],u[0])))
    _,m,w,h,a=en
    if h>w: w,h,a=h,w,a+90
    return [r1(m[0]),r1(m[1]),r1(w),r1(h),round((a+180)%180)]
def alanP(P): return abs(sum(P[i][0]*P[(i+1)%len(P)][1]-P[(i+1)%len(P)][0]*P[i][1] for i in range(len(P))))/2
D=json.load(open(K+'arastirma/osm/troya_osm.json',encoding='utf-8'));O={'aciklama':{'tr':'Bugünkü ören yeri ve çevresi. OpenStreetMap verisinden araclar/osm_al.py ile çıkarıldı; koordinatlar kazı ızgarasındadır (SDK87, metre).','en':'The site and its surroundings today. Extracted from OpenStreetMap data with araclar/osm_al.py; coordinates are on the excavation grid (SDK87, metres).'},'lisans':'ODbL 1.0','atif':'© OpenStreetMap contributors','tarih':D['osm3s']['timestamp_osm_base'],'kayma':list(KAY)}
O.update({k:[] for k in('yol','pano','agac','cati','duvar','kalinti','istinat','set','cit','bina','sokak','tarla','su','agac_sira')});O['yapi']={}
SAHA=lambda q:9075<q[0]<9420 and 10550<q[1]<10815
SOK={'secondary':('asfalt',8),'tertiary':('asfalt',6.5),'residential':('sokak',4.5),'unclassified':('sokak',4),'service':('sokak',4),'track':('toprak',3)}
for e in D['elements']:
    t=e.get('tags') or {}
    if e['type']=='node':
        r,h=sdk(e['lon'],e['lat']);c=[r1(r),r1(h)]
        if t.get('information')=='board' and (t.get('name') or t.get('name:de')): O['pano'].append({'id':e['id'],'c':c,'no':t.get('ref'),'tr':t.get('name'),'en':t.get('name:en') or t.get('name:de')})
        elif t.get('natural')=='tree': O['agac'].append(c)
        continue
    n=cizgi(e);hw=t.get('highway');oz={'id':e['id'],'n':n}
    if hw in('footway','steps','path') and t.get('area')!='yes' and (n[0][0]<9520 or n[-1][0]<9520) and t.get('source')!='estimated':
        T='basamak' if hw=='steps' else 'ahsap' if t.get('bridge')=='boardwalk' or t.get('surface')=='wood' else 'tas' if t.get('surface') in('paving_stones','sett') else 'toprak'
        q={**oz,'t':T}
        if hw=='steps': q['ahsap']=int(t.get('surface')=='wood')
        if t.get('step_count'): q['adet']=int(t['step_count'])
        O['yol'].append(q)
    elif hw in SOK: O['sokak'].append({**oz,'t':SOK[hw][0],'w':SOK[hw][1]})
    elif t.get('barrier')=='wall' and t.get('wall')=='dry_stone': O['duvar'].append(oz)
    elif t.get('barrier')=='retaining_wall' and SAHA(n[0]): O['istinat'].append(oz)
    elif t.get('barrier') in('fence','hedge'): O['cit'].append({**oz,'t':t['barrier']})
    elif t.get('man_made')=='embankment': O['set'].append(oz)
    elif t.get('building')=='ruins': O['kalinti'].append(oz)
    elif t.get('building')=='roof': O['cati'].append(oz)
    elif t.get('building') and t.get('name')=='Troya Müzesi': O['yapi']['muze']=n
    elif t.get('building')=='mosque': O['yapi']['cami']=dikd(n)
    elif t.get('building')=='yes' and 'historic' not in t:
        if alanP(n)>=12: O['bina'].append(dikd(n))
    elif t.get('landuse') in('farmland','orchard'): O['tarla'].append({'t':'tarla' if t['landuse']=='farmland' else 'meyve','n':n})
    elif t.get('waterway'): O['su'].append({**oz,'t':t['waterway']})
    elif t.get('natural')=='tree_row': O['agac_sira'].append(oz)
# elle duzeltme: harita bu yolu bastan sona tahta gosteriyor; 2014 fotograflarinda surun dibi ve kapi gecidi cakil. Gecit 2 m kadar genis (Dorpfeld 1902, s. 127),
# haritadaki cizgi duvarin icinden geciyor; plandaki gecidin ortasina cekildi (en cok 1,8 m).
L_=lambda P:[[9000+a,10000+b] for a,b in P]
for y in O['yol']:
    if y['id']==1409449521: y.update(t='toprak',duz=1,n=[y['n'][0],*L_([(383.6,668.2),(385.6,680.7),(386.9,689.0),(387.9,693.5),(388.7,697.2),(387.6,700.0),(384.0,701.7)]),*y['n'][-2:]])
O['pano'].sort(key=lambda p:p['id'])
json.dump(O,open(K+'veri/osm_bugun.json','w',encoding='utf-8'),ensure_ascii=False,separators=(',',':'))
print({k:len(v) for k,v in O.items() if isinstance(v,list)},O['yapi'].keys(),os.path.getsize(K+'veri/osm_bugun.json'))
