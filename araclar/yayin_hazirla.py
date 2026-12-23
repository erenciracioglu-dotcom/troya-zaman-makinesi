# Ilk acilisi kucultur. Kullanim: python araclar/yayin_hazirla.py [--doku]   (arazi ya da model degisince; doku degisince --doku ile)
#  arazi/*.fark.gz : yukseklik katmanlari kayipsiz fark kodlamasiyla (once katmanlar arasi, sonra sol+ust-solust ongorusu), iki bayt duzlemi, gzip. Acan: src/veri.js farkAc
#  bitki, canli    : .bin.gz
#  doku/k, bitki/k : yarim boy kume. Sayfa her makinede once bunlarla acilir; tam boy AVIF kume arkadan gelir (telefonda gelmez)
#  JPG ve WebP ozgunleri AVIF acamayan tarayicilar icin durur.
import gzip,glob,os,sys,json
from concurrent.futures import ProcessPoolExecutor
import numpy as np
from PIL import Image
KOK=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));v=lambda *a:os.path.join(KOK,'varlik',*a)
def fark_kodla(h,n):
    """h: yarim duyarlikli sayilarin bitleri (uint16), n: kare kenari. Butun islemler mod 65536, geri donus bit bit aynidir"""
    s=np.where(h&0x8000,-(h&0x7fff).astype(np.int64),h.astype(np.int64)).reshape(-1,n,n);t=s.copy();t[1:]=s[1:]-s[:-1];q=t.copy()
    q[:,1:,1:]=t[:,1:,1:]-t[:,1:,:-1]-t[:,:-1,1:]+t[:,:-1,:-1];q[:,0,1:]=t[:,0,1:]-t[:,0,:-1];q[:,1:,0]=t[:,1:,0]-t[:,:-1,0]
    q=((q+32768)%65536-32768);z=((q<<1)^(q>>63))&0xffff;z=z.astype(np.uint16).ravel()
    return (z&255).astype(np.uint8).tobytes()+(z>>8).astype(np.uint8).tobytes()
def boya(is_):
    f,o,boy,q,alt=is_;im=Image.open(f);yari=boy and im.size[0]>boy
    if yari:im=im.resize((boy,boy),Image.LANCZOS)
    if o.endswith('.webp'):im.save(o,quality=82,method=6,exact=True)
    elif o.endswith('.jpg'):im.convert('RGB').save(o,quality=84,subsampling=1 if alt else 0,optimize=True)
    else:im.convert('RGB').save(o,'AVIF',quality=q,subsampling='4:2:0' if alt else '4:4:4',speed=4,max_threads=1)
    return os.path.getsize(o)
if __name__=='__main__':
    A=json.load(open(v('arazi','arazi.json'),encoding='utf-8'));top=0
    for ad,k in(('cekirdek','cekirdek'),('orta','orta'),('uzak','uzak'),('kiyi','kiyi'),('ova','kiyi')):
        b=gzip.compress(fark_kodla(np.fromfile(v('arazi',ad+'.bin'),'<u2'),A[k]['n']),9,mtime=0);open(v('arazi',ad+'.fark.gz'),'wb').write(b);top+=len(b)
        if os.path.exists(v('arazi',ad+'.bin.gz')):os.remove(v('arazi',ad+'.bin.gz'))
    for f in sorted(glob.glob(v('arazi','ufuk.bin'))+glob.glob(v('bitki','*.bin'))+glob.glob(v('canli','*.bin'))):
        s=gzip.compress(open(f,'rb').read(),9,mtime=0);open(f+'.gz','wb').write(s);top+=len(s)
    print('arazi ve modeller',round(top/1e6,1),'MB')
    if '--doku' in sys.argv:
        L=[]
        for k in('doku','bitki'):
            os.makedirs(v(k,'k'),exist_ok=True)
            for f in sorted(glob.glob(v(k,'*.jpg'))+glob.glob(v(k,'*.webp'))):
                ad,uz=os.path.splitext(os.path.basename(f));renk=ad.endswith(('_a','_govde'))
                if uz=='.webp':L.append((f,v(k,'k',ad+'.webp'),512,0,0));continue
                L+=[(f,v(k,'k',ad+'.jpg'),512,0,renk),(f,v(k,'k',ad+'.avif'),512,74,renk),(f,v(k,ad+'.avif'),0,80,renk)]
        with ProcessPoolExecutor(os.cpu_count()) as p:R=list(p.map(boya,L))
        say=lambda s:round(sum(r for r,i in zip(R,L) if s(i))/1e6,1)
        print('yarim boy (ilk acilis)',say(lambda i:i[2] and i[1].endswith(('.avif','.webp'))),'MB, tam boy AVIF (arkadan)',say(lambda i:not i[2]),'MB, yedek JPG yarim',say(lambda i:i[2] and i[1].endswith('.jpg')),'MB')
