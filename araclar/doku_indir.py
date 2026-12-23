# Poly Haven dokularini (CC0) 1k JPG olarak arastirma/ham/ph_doku altina indirir. Kaldigi yerden surer.
import json,os,sys,urllib.request,time
KOK=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));H=os.path.join(KOK,'arastirma','ham','ph_doku');os.makedirs(H,exist_ok=True)
L=['rock_2','rock_05','clay_plaster','plaster_stone_wall_01','rustic_stone_wall_02','rough_wood','dirt_floor','reed_roof_03','dry_ground_rocks','gravel_ground_01','withered_grass','leafy_grass','worn_rock_natural_01','excavated_soil_wall','marble_01','brown_mud_dry','burned_ground_01','clay_floor_001']
B={'User-Agent':'troya-zaman-makinesi (kisisel proje)'}
def al(u,p):
    if os.path.exists(p) and os.path.getsize(p)>1000: return
    for d in range(4):
        try:
            with urllib.request.urlopen(urllib.request.Request(u,headers=B),timeout=40) as r: v=r.read()
            open(p,'wb').write(v);return
        except Exception as e: print('tekrar',u,e);time.sleep(1.5)
for a in L:
    j=os.path.join(H,a+'.json');al('https://api.polyhaven.com/files/'+a,j);F=json.load(open(j,encoding='utf-8'))
    for k,s in(('Diffuse','d'),('nor_gl','n'),('Rough','r'),('AO','a'),('Displacement','h')):
        if k not in F: print('yok',a,k,list(F)[:14]);continue
        c=F[k].get('1k') or F[k]['2k'];c=c.get('jpg') or c.get('png');al(c['url'],os.path.join(H,f'{a}_{s}.jpg'))
    print('tamam',a,flush=True)
