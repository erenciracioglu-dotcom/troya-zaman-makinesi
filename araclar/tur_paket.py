# Ham anlatim kayitlarini yayina hazirlar: ses duzeyini esitler, 48 kbit/s tek kanal mp3 yapar, cumle anlarini yanina koyar. Kullanim: python araclar/tur_paket.py <ham klasor>
import json,os,re,shutil,subprocess,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from tur_metin import M
kl=sys.argv[1];O=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','varlik','ses');top=0
for d in('tr','en'):
    os.makedirs(os.path.join(O,d),exist_ok=True)
    for a,*_ in M:
        g=os.path.join(kl,d,a+'.mp3');c=os.path.join(O,d,a+'.mp3')
        if not os.path.exists(g):print('YOK',d,a);continue
        if not(os.path.exists(c) and os.path.getmtime(c)>os.path.getmtime(g)):
            f='highpass=f=70,loudnorm=I=-18:TP=-2:LRA=8';r=subprocess.run(['ffmpeg','-hide_banner','-i',g,'-af',f+':print_format=json','-f','null','-'],capture_output=True,text=True,encoding='utf-8',errors='replace').stderr
            q=json.loads(re.findall(r'\{[^{}]+\}',r)[-1]);f+=':measured_I=%s:measured_TP=%s:measured_LRA=%s:measured_thresh=%s:offset=%s:linear=true'%(q['input_i'],q['input_tp'],q['input_lra'],q['input_thresh'],q['target_offset'])
            subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-y','-i',g,'-af',f,'-ac','1','-ar','32000','-c:a','libmp3lame','-b:a','48k','-map_metadata','-1','-id3v2_version','0','-write_xing','0',c],check=True)
        top+=os.path.getsize(c)
H=json.load(open(os.path.join(kl,'hiza.json'),encoding='utf-8'))
json.dump({d:{a:{k:v for k,v in q.items() if k in('s','c')} for a,q in H[d].items()} for d in H},open(os.path.join(O,'hiza.json'),'w',encoding='utf-8'),ensure_ascii=False,indent=0)
print('toplam %.2f MB'%(top/1e6))
