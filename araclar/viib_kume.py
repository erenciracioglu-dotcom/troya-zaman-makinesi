"""VIIb'nin tahmini cok odali evleri: iki sira egri bugru oda, ortak omurga duvari, istege bagli acik avlu.
kume(kimlik, c, l, w, a, yan) -> odalar, duvarlar, dis cizgi. a: uzun eksenin acisi, yan: +1 sokak evin sag yaninda (a yonune gore), -1 solunda.
Bicim yalniz kimlikten uretilen rastgele sayiya baglidir; ayni kayit hep ayni evi verir."""
import math,random
def kume(kimlik,c,l,w,a,yan,avlu=True):
    r=random.Random(kimlik);A=math.radians(a);u=(math.cos(A),math.sin(A));v=(-u[1],u[0])           # v: a yonunun solu
    P=lambda s,t:[c[0]+u[0]*s+v[0]*t,c[1]+u[1]*s+v[1]*t];on=-yan                                    # on (sokak) sirasi: yan=+1 -> sag taraf (t<0)
    tek=w<5.2;sg=lambda n:[-l/2+l*(i+r.uniform(-.14,.14)*(0<i<n))/n for i in range(n+1)]
    nA=max(2,round(l/r.uniform(3.0,4.3)));nB=max(1,round(l/r.uniform(3.4,5.4)));SA,SB=sg(nA),sg(nB)
    bur=r.uniform(-.5,.5);kay=[r.uniform(-.32,.32) for _ in range(12)]
    ot=lambda s,k:(w/2+.0)*k+(.26*math.sin(s*.55+kay[0]*9)+kay[1])*1.0+bur*s/l                       # dis kenarlarin hafif egriligi
    om=lambda s:w*(.02+kay[2]*.35)*1.0+.22*math.sin(s*.8+kay[3]*9)+bur*s/l                          # omurga
    if tek:SB=[]
    X=sorted(set(SA+SB)) if not tek else SA
    dn=lambda s:P(s+(r0(s)),on*0+ot(s,on));r0=lambda s:0
    O=[];W=[]
    onK={s:P(s,ot(s,on)) for s in SA};arK={s:P(s,ot(s,-on)) for s in (SB if not tek else SA)}
    omK={s:P(s,om(s)) for s in X} if not tek else arK
    for i in range(nA):                                                                              # on sira
        s,e=SA[i],SA[i+1];ara=[x for x in X if s-1e-6<=x<=e+1e-6];O.append((f'ön {i+1}',[onK[s],onK[e]]+[omK[x] for x in reversed(ara)],('A',i)))
    if not tek:
        for i in range(nB):
            s,e=SB[i],SB[i+1];ara=[x for x in X if s-1e-6<=x<=e+1e-6];O.append((f'arka {i+1}',[omK[x] for x in ara]+[arK[e],arK[s]],('B',i)))
    # avlu: on siradan bir oda acik birakilir
    ac=None
    if avlu and len(O)>=4 and r.random()<.62:ac=r.randrange(nA)
    # duvarlar: her kenar bir kez
    KE={};an=lambda p,q:tuple(sorted(((round(p[0],2),round(p[1],2)),(round(q[0],2),round(q[1],2)))))
    for i,(ad,poly,_) in enumerate(O):
        for j in range(len(poly)):
            p,q=poly[j],poly[(j+1)%len(poly)]
            if math.dist(p,q)<.12:continue
            KE.setdefault(an(p,q),[p,q,[]])[2].append(i)
    # kapilar: disaridan bir (varsa avluya) + odalari baglayan agac
    KP={};uz=lambda k:math.dist(KE[k][0],KE[k][1]);bas=ac if ac is not None else r.randrange(nA)
    dk=[k for k,(p,q,L) in KE.items() if L==[bas] and uz(k)>1.7 and all(any(math.dist(m,z)<.05 for z in onK.values()) for m in(p,q))]
    if dk:KP[dk[0]]=(r.uniform(.4,.6),1.05 if ac is not None else .95)
    gor={bas};sira=[bas]
    while sira:
        i=sira.pop(0);kom=[(k,[z for z in L if z!=i][0]) for k,(p,q,L) in KE.items() if i in L and len(L)==2];kom.sort(key=lambda z:-uz(z[0]))
        for k,j in kom:
            if j not in gor and uz(k)>1.75:gor.add(j);sira.append(j);KP[k]=(r.uniform(.42,.58),.82)
    for i in range(len(O)):                                                                          # ulasilamayan oda: disa kapi
        if i not in gor:
            k=max((k for k,(p,q,L) in KE.items() if L==[i]),key=uz);KP[k]=(.5,.85)
    for n,(k,(p,q,L)) in enumerate(KE.items()):
        kal=.6 if len(L)==1 else .5;W.append((f'd{n+1}',p,q,kal,KP.get(k)))
    od=[(ad,poly,{'acik':1} if i==ac else {'dh':round(r.uniform(-.2,.2),2)}) for i,(ad,poly,_) in enumerate(O)]
    dis=[onK[s] for s in SA]+[arK[s] for s in reversed(SB if not tek else SA)]
    return od,W,dis
