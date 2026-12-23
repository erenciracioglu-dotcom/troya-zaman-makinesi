# Tur anlatimini yapay sesle okutur (MiniMax mmx, bilgisayarda kurulu). Kullanim: python araclar/tur_ses.py <mmx yolu> <cikti klasoru> [tr|en] [ad ...]
# Cikti: <klasor>/<dil>/<ad>.mp3 (ham). Ses duzeyi ve sikistirma araclar/tur_paket.py ile yapilir. Okunus duzeltmeleri asagidadir; ekrandaki metin degismez.
import os,re,subprocess,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from tur_metin import M
TR=[('1873’te','bin sekiz yüz yetmiş üçte'),('1870.','Bin sekiz yüz yetmiş.'),('1300 dolayları','bin üç yüz dolayları'),('1180 dolayları','bin yüz seksen dolayları'),('Milattan önce 85.','Milattan önce seksen beş.'),('Yıl 355.','Yıl üç yüz elli beş.'),
 ('Schliemann','Şliman'),('Heinrich','Haynrih'),('Dörpfeld','Dörpfelt'),('Xerxes','Kserkses'),('Aineias’ın','Aineyas’ın'),('Alexandros','Aleksandros'),('Caesar','Sezar'),('Julianus','Yulianus'),('Athena','Atena')]
EN=[('In 1873','In eighteen seventy-three'),('1870.','Eighteen seventy.'),('Around 1300 BC','Around thirteen hundred B C'),('Around 1180 BC','Around eleven eighty B C'),('85 BC.','Eighty-five B C.'),('The year is 355.','The year is three hundred and fifty-five.'),('the year 500','the year five hundred'),
 ('Hisarlık','Hissarlik'),('Çanakkale','Chanakkale'),('Dörpfeld','Dorpfeld')]
SES={'tr':('Turkish_CalmWoman','Turkish','0.97'),'en':('English_CalmWoman','English','0.97')}
def oku(m,dil):
    for a,b in(TR if dil=='tr' else EN):m=m.replace(a,b)
    return m
if __name__=='__main__':
    mmx,kl=sys.argv[1:3];D=[sys.argv[3]] if len(sys.argv)>3 and sys.argv[3] in('tr','en') else ['tr','en'];ad=set(sys.argv[4:] if len(sys.argv)>4 else [])
    for d in D:
        os.makedirs(os.path.join(kl,d),exist_ok=True)
        for a,t,e,_ in M:
            y=os.path.join(kl,d,a+'.mp3')
            if ad and a not in ad or not ad and os.path.exists(y):continue
            x=os.path.join(kl,d,a+'.txt');open(x,'w',encoding='utf-8').write(oku(t if d=='tr' else e,d));v,l,h=SES[d]
            r=subprocess.run([mmx,'speech','synthesize','--model','speech-2.8-hd','--voice',v,'--language',l,'--speed',h,'--format','mp3','--bitrate','128000','--sample-rate','32000','--text-file',x,'--out',y,'--non-interactive','--no-color','--quiet'],capture_output=True,text=True,encoding='utf-8',errors='replace')
            print(d,a,r.returncode,os.path.getsize(y) if os.path.exists(y) else (r.stdout+r.stderr)[-300:],flush=True)
