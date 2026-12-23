# Olcu atiflarini sayfa metniyle karsilastirir.
# Kullanim: python3 araclar/atif_denetle.py <proje> <dorpfeld sayfa metni json> [evre] [kaynak=sayfa metni json ...]
# Her KANITLI olcu icin: atif verilen sayfa araliginda o sayi geciyor mu? Levhadan (plandan) olculenler ayri sayilir.
# Taramanin bozdugu sayilar ve aralik ortalari atif_gozle.json'da gerekcesiyle durur.
import json,re,sys
EK=dict(a.split('=',1) for a in sys.argv[1:] if '=' in a);AR=[a for a in sys.argv[1:] if '=' not in a];pr,sj=AR[:2];evre=AR[2] if len(AR)>2 else None
L=json.load(open(pr+'/veri/yapilar.json',encoding='utf-8'))['yapilar']
S={};son=0
for s in json.load(open(sj,encoding='utf-8')):  # sayfa numarasi okunamamis yapraklar siradan tamamlanir; levha arkalari atlanir
    m=s['metin'];no=str(s.get('sayfa') or '')
    if no.isdigit():son=int(no)
    elif len(m)>600 and not re.match(r'\s*T\s*r\s*o',m):son+=1
    else:continue
    S.setdefault(son,m)
def sayfalar(y):
    r=[]
    for m in re.finditer(r's\.\s*([0-9–\-, ve]+)',y or ''):
        for a in re.split(r',| ve ',m.group(1)):
            q=re.findall(r'\d+',a)
            if len(q)==2:r+=range(int(q[0]),int(q[1])+1)
            elif q:r.append(int(q[0]))
    return r
def duz(t):
    t=re.sub(r'-\s*\n\s*','',t);t=re.sub(r'\s+',' ',t);t=re.sub(r'(?<=\d)\s+(?=[,.]\s*\d)|(?<=\d[,.])\s+(?=\d)','',t)
    t=re.sub(r'(\d)\s*(?:™|\'"|"\'|“|"|\^|«|»|\'\'|tn\b|in\b|1»|n\b)',r'\1 m',t);t=re.sub(r'(?<![a-zA-Z])[lI](?=[,.]\d)','1',t);t=re.sub(r'(?<=[,.])[oO](?=\d)|(?<=[,.]\d)[oO]','0',t);t=re.sub(r'(?<![a-zA-Z\d])[oO](?=[,.]\d)','0',t);return t
SOZ={1:'ein',2:'zwei',3:'drei',4:'vier',5:'fünf',6:'sechs',7:'sieben',8:'acht',9:'neun',10:'zehn',11:'elf',12:'zwölf'}
def var(d,t):
    b=[]
    if isinstance(d,(int,float)):
        s=('%.2f'%d);b=[s,s.replace('.',',')]
        k=s.rstrip('0').rstrip('.');b+=[k+' m',k.replace('.',',')+' m',k+'  m',k.replace('.',',')+'m'] if '.' in k else [k+' m',k+' Meter',k+'m',k+' — ','— '+k+' m',SOZ.get(int(d),'~~')+' Meter',SOZ.get(int(d),'~~')+' m']
        k1='%.1f'%d
        if abs(float(k1)-d)<1e-9:b+=[k1.replace('.',',')+' ',k1+' ']
    return any(x in t for x in b)
import fnmatch,os
G=json.load(open(os.path.dirname(os.path.abspath(__file__))+'/atif_gozle.json',encoding='utf-8'));goz=lambda k:any(fnmatch.fnmatchcase(k,a) for a in G)
n=dict(metin=0,gozle=0,plan=0,yok=0,baska=0);Y=[]
KM={'dorpfeld1902':S};KM.update({k:{int(s['sayfa']):s['metin'] for s in json.load(open(f,encoding='utf-8'))} for k,f in EK.items()})
for e in L:
    if evre and e['evre']!=evre:continue
    for ad,o in (e.get('olcu') or {}).items():
        if not isinstance(o,dict) or o.get('g','KANITLI')!='KANITLI':continue
        if o.get('k') not in KM:n['baska']+=1;continue
        ss=sayfalar(o.get('y'));t=' '.join(duz(KM[o['k']].get(p,'')) for p in ss);d=o.get('d')
        if var(d,t):n['metin']+=1
        elif goz(e['id']+'.'+ad):n['gozle']+=1
        elif 'evha' in (o.get('y') or '') or 'Taf' in (o.get('y') or '') or 'Plan' in (o.get('y') or '') or o.get('plan'):n['plan']+=1
        else:n['yok']+=1;Y.append((e['id'],ad,d,o.get('b'),o.get('y'),(o.get('not') or o.get('tr') or '')[:90]))
print(n)
for y in Y:print(*y,sep=' | ')
