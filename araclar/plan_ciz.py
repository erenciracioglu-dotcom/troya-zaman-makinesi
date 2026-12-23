"""veri/yapilar.json'dan evre evre kus bakisi plan cizer (denetim icin)."""
import json,math,sys,os
import numpy as np,cv2
K=os.path.dirname(os.path.abspath(__file__))+'/../'; Y=json.load(open(K+'veri/yapilar.json',encoding='utf-8'))['yapilar']
RN={'KANITLI':(40,40,190),'ÇIKARIM':(200,130,40),'HAYALİ':(170,170,170)}
def pano(evre,R0,R1,H0,H1,ol):
    im=np.full((int((H1-H0)*ol),int((R1-R0)*ol),3),255,np.uint8); px=lambda p:(int((p[0]-R0)*ol*8),int((H1-p[1])*ol*8))
    for r in range(int(math.ceil(R0/20)*20),int(R1),20): cv2.line(im,(int((r-R0)*ol),0),(int((r-R0)*ol),im.shape[0]),(235,235,235),1)
    for h in range(int(math.ceil(H0/20)*20),int(H1),20): cv2.line(im,(0,int((H1-h)*ol)),(im.shape[1],int((H1-h)*ol)),(235,235,235),1)
    def cok(P,c,dolu=True,k=1):
        a=np.array([px(p) for p in P],np.int32).reshape(-1,1,2)
        if dolu: cv2.fillPoly(im,[a],c,cv2.LINE_AA,3)
        else: cv2.polylines(im,[a],True,c,k,cv2.LINE_AA,3)
    for e in Y:
        if e['evre']!=evre: continue
        g=next(iter(e['parca'].values()))['g']; c=RN[g]
        for d in e.get('duvarlar',[]):
            a,b=np.array(d['a']),np.array(d['b']); t=(b-a)/np.linalg.norm(b-a); n=np.array([-t[1],t[0]])*d['k']/2; cok([a+n,b+n,b-n,a-n],RN[d['g']])
        if 'dik' in e:
            q=e['dik']; A=math.radians(q['a']); u=np.array([math.cos(A),math.sin(A)]); v=np.array([-u[1],u[0]]); o=np.array(q['c']); cok([o+u*q['l']/2+v*q['w']/2,o-u*q['l']/2+v*q['w']/2,o-u*q['l']/2-v*q['w']/2,o+u*q['l']/2-v*q['w']/2],c,False,2)
        if 'cati' in e: cok(e['cati'],(120,180,120),False,1)
        if 'hat' in e:
            n=np.array(e['hat']['n'],float); k=e['olcu'].get('kalinlik',e['olcu'].get('genislik',{'d':1}))['d']; off=[]
            for i in range(len(n)):
                a=n[max(0,i-1)];b=n[min(len(n)-1,i+1)]; t=(b-a)/np.linalg.norm(b-a); off.append(n[i]+np.array([-t[1],t[0]])*k)
            cok(list(n)+off[::-1],c)
        if 'dis' in e: cok(e['dis'],c); cok(e['ic'],(255,255,255))
        if 'kose' in e: cok(e['kose'],c,False,2)
        if 'kapi' in e: cv2.line(im,px(e['kapi']['a']),px(e['kapi']['b']),(0,150,0),2,cv2.LINE_AA,3); cok(e['yol'],(120,200,220),False,1)
        if 'eksen' in e: cv2.line(im,px(e['eksen']['a']),px(e['eksen']['b']),c,3,cv2.LINE_AA,3)
        if 'merkez' in e: cv2.circle(im,px(e['merkez']),int(e['olcu']['yaricap']['d']*ol*8),c,1,cv2.LINE_AA,3)
        for q in e.get('kolon',[]): cv2.circle(im,px(q),int(0.4*ol*8),(0,0,0),-1,cv2.LINE_AA,3)
        if 'alan' in e: cok(e['alan'],c,False,2)
    cv2.putText(im,evre.replace('–','-').replace('ı','i').replace('ü','u').replace('ğ','g'),(6,22),0,.7,(0,0,0),2); return im
A=[pano(ev,9190,9415,10595,10780,2.6) for ev in ('I','II','III–V','VI','VIIa','VIIb')]
cv2.imwrite(sys.argv[1],np.vstack([np.hstack(A[:3]),np.hstack(A[3:])])); B=[pano('VI',8780,9560,10090,10800,1.25),pano('IX',9060,9860,10150,10900,1.18)]; h=min(b.shape[0] for b in B); cv2.imwrite(sys.argv[2],np.hstack([b[:h] for b in B]))
