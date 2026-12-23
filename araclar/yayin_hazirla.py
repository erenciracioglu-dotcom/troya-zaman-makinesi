# Ilk acilisi kucultur: arazi dosyalarini sikistirir, telefon ve "Hizli" ayar icin yarim boy dokular uretir.
# Kullanim: python araclar/yayin_hazirla.py   (arazi ya da doku degisince yeniden calistir)
import gzip,glob,os
from PIL import Image
KOK=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));v=lambda *a:os.path.join(KOK,'varlik',*a);top=0
for f in sorted(glob.glob(v('arazi','*.bin'))+glob.glob(v('bitki','*.bin'))+glob.glob(v('canli','*.bin'))):
    b=open(f,'rb').read();s=gzip.compress(b,9,mtime=0);open(f+'.gz','wb').write(s);top+=len(s)
print('sikisik',round(top/1e6,1),'MB')
top=0
for k in('doku','bitki'):
    os.makedirs(v(k,'k'),exist_ok=True)
    for f in sorted(glob.glob(v(k,'*.jpg'))+glob.glob(v(k,'*.webp'))):
        im=Image.open(f);o=v(k,'k',os.path.basename(f));im=im.resize((512,512),Image.LANCZOS) if im.mode!='RGBA' else im.resize((512,512),Image.LANCZOS)
        if f.endswith('.webp'):im.save(o,quality=82,method=6,exact=True)
        else:im.convert('RGB').save(o,quality=84,subsampling=1 if f.endswith('_a.jpg') or f.endswith('_govde.jpg') else 0,optimize=True)
        top+=os.path.getsize(o)
print('kucuk doku',round(top/1e6,1),'MB')
