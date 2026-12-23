# Anlatimin cumlelerini ses kaydina hizalar: her cumlenin baslangic ve bitis ani. Kullanim: python araclar/tur_hiza.py <mmx yolu> <ses klasoru> -> <ses klasoru>/hiza.json
import json,os,re,subprocess,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from tur_metin import M
from tur_ses import oku
def cumle(m):return [c.strip() for c in re.split(r'(?<=[.?!])\s+',m) if c.strip()]
harf=lambda s:sum(ch.isalnum() for ch in s)
if __name__=='__main__':
    mmx,kl=sys.argv[1:3];S={}
    y=os.path.join(kl,'hiza.json')
    if os.path.exists(y):S=json.load(open(y,encoding='utf-8'))
    for d in('tr','en'):
        S.setdefault(d,{})
        for a,t,e,_ in M:
            f=os.path.join(kl,d,a+'.mp3');j=os.path.join(kl,d,a+'.json')
            if not os.path.exists(f):continue
            bo=os.path.getmtime(f)
            if not(os.path.exists(j) and os.path.getmtime(j)>bo):
                r=subprocess.run([mmx,'speech','transcribe','--file',f,'--language',d,'--response-format','verbose_json','--timestamp-level','word','--output','json','--out',j,'--non-interactive','--quiet'],capture_output=True,text=True,encoding='utf-8',errors='replace')
            try:q=json.load(open(j,encoding='utf-8'))
            except Exception as h:print(d,a,'OKUNAMADI',h,flush=True);continue
            W=q.get('words') or [w for s in q.get('segments',[]) for w in s.get('words',[])] or q.get('segments',[])
            C=cumle(t if d=='tr' else e);O=[oku(c+' ',d) for c in C];n=[harf(o) for o in O];T=sum(n)
            w=[((x.get('word') or x.get('text') or '').strip(),x['start'],x['end']) for x in W];TW=sum(harf(x[0]) for x in w) or 1
            # cumle sinirlari: harf payina yakin, ardinda bosluk olan ve noktayla biten sozcukler; sira bozulmaz (dinamik programlama)
            m=len(w)-1;c=0;KU=[]
            for i in range(m):c+=harf(w[i][0]);KU.append(c/TW)
            top=0;HD=[]
            for k in n[:-1]:top+=k;HD.append(top/T)
            INF=1e9;P=[[INF]*m for _ in HD];G=[[-1]*m for _ in HD]
            for k,h in enumerate(HD):
                en=(INF,-1)
                for i in range(m):
                    if k and i>0 and P[k-1][i-1]<en[0]:en=(P[k-1][i-1],i-1)
                    u=abs(KU[i]-h)*100-min(5,(w[i+1][1]-w[i][2])*8)-(4 if w[i][0][-1:] in '.?!' else 0)
                    P[k][i]=u+(0 if k==0 else en[0]);G[k][i]=en[1] if k else -1
            B=[]
            if HD:
                i=min(range(m),key=lambda i:P[-1][i])
                for k in range(len(HD)-1,-1,-1):B.append((w[i][2],w[i+1][1]));i=G[k][i]
                B.reverse()
            L=[];bas=w[0][1] if w else 0
            for i,c in enumerate(C):
                son=B[i][0] if i<len(B) else (w[-1][2] if w else 0);L.append([round(bas,2),round(son,2),c]);bas=B[i][1] if i<len(B) else 0
            S[d][a]={'s':q.get('duration'),'c':L,'z':bo,'m':q.get('text')};json.dump(S,open(y,'w',encoding='utf-8'),ensure_ascii=False,indent=1);print(d,a,q.get('duration'),len(C),'BOZUK' if any(x[1]<=x[0] for x in L) else '',flush=True)
