// Troya Müzesi'nin yerel çerçevesi: u giriş rampası boyunca (doğuya), v kuzeye, h giriş meydanının kotundan (±0,00) metre.
// Arazi, ot, ağaç, kamera ve yapı üreteci aynı kaydı (B.muze, B.muze.bahce) buradan okur.
import {yer} from './veri.js';
export class MuzeYer{
  constructor(v){const L=v?.yapilar||[],e=L.find(q=>q.id==='B.muze'),b=L.find(q=>q.id==='B.muze.bahce'),o=L.find(q=>q.id==='B.muze.otopark');this.var=!!e?.cerceve;this.cukurlar=[];this.bas=9e9;this.O=[1e7,1e7];this.U=[1,0];this.V=[0,-1];if(!this.var)return;
    const {c,a}=e.cerceve,f=a*Math.PI/180,C=Math.cos(f),S=Math.sin(f),P=(u,w)=>yer(c[0]+u*C-w*S,c[1]+u*S+w*C),q=P(1,0),r=P(0,1);this.O=P(0,0);this.U=[q[0]-this.O[0],q[1]-this.O[1]];this.V=[r[0]-this.O[0],r[1]-this.O[1]];
    this.sifir=e.sifir;this.bas=e.zaman.yapim[0]+.5;this.cukurlar=e.cukur.map(k=>k.slice(0,4));this.parseller=b?.parsel||[];this.kuzey=b?.kuzey||[];this.kapsam=b?.kapsam||[];this.oto=o?{alan:[o.alan2,o.giris],cit:o.citler||[]}:null;}
  get batiya(){return Math.atan2(this.U[0],this.U[1]);} // giriş rampasından aşağı bakış yönü (kamera açısı)
  w(u,v){return [this.O[0]+this.U[0]*u+this.V[0]*v,this.O[1]+this.U[1]*u+this.V[1]*v];}
  uv(x,z){const a=x-this.O[0],b=z-this.O[1];return [a*this.U[0]+b*this.U[1],a*this.V[0]+b*this.V[1]];}
  yakin(x,z){return this.var&&Math.abs(x-this.O[0])<250&&Math.abs(z-this.O[1])<250;}
  // toprağın açık olduğu yerler: yapının çukuru, rampalar, avlu, ışıklıklar
  cukur(x,z,yil,pay=0){if(yil<this.bas||!this.yakin(x,z))return false;const [u,v]=this.uv(x,z);return this.cukurlar.some(k=>u>k[0]-pay&&u<k[1]+pay&&v>k[2]-pay&&v<k[3]+pay);}
  // yol duvarının (bahçenin kuzey sınırı) v'si
  kuzeyV(u){const K=this.kuzey;let i=0;while(i<K.length-2&&K[i+1][0]<u)i++;const a=K[i],b=K[i+1];return a[1]+(b[1]-a[1])*(u-a[0])/(b[0]-a[0]);}
  // bahçe parseli: {t: bitki türü, k: kenara uzaklık}. t -1: yol, döşeme, otopark; 8: otoparkın çitleri. Yerleşkenin dışında null
  parsel(x,z){if(!this.yakin(x,z))return null;const [u,v]=this.uv(x,z),icte=K=>{let ic=false;for(let i=0,j=K.length-1;i<K.length;j=i++)if((K[i][1]>v)!==(K[j][1]>v)&&u<(K[j][0]-K[i][0])*(v-K[i][1])/(K[j][1]-K[i][1])+K[i][0])ic=!ic;return ic;};
    if(this.oto&&u>112.4&&this.oto.alan.some(icte)){for(const [a,b,c,d] of this.oto.cit)if(u>a&&u<b&&v>c&&v<d){const D=[b-u,u-a,d-v,v-c],k=Math.min(...D);return {t:8,k,u,v,yan:[D.indexOf(k)+1,k]};}return {t:-1,k:0,u,v};}
    if(!icte(this.kapsam))return null;
    for(const p of this.parseller){const v1=p[3]??this.kuzeyV(u)-.7;if(u>p[0]&&u<p[1]&&v>p[2]&&v<v1)return {t:p[4],k:Math.min(u-p[0],p[1]-u,v-p[2],v1-v),u,v};}return {t:-1,k:0,u,v};}
}
export const MUZE_GLSL=/* glsl */`uniform vec4 uMuzE;uniform vec4 uMuzC[10];uniform float uMuzV;
bool muzeCukur(vec2 p,float y){vec2 q=p-uMuzE.xy;if(y<uMuzV||dot(q,q)>36000.)return false;vec2 w=vec2(dot(q,uMuzE.zw),dot(q,vec2(uMuzE.w,-uMuzE.z)));for(int i=0;i<10;i++){vec4 c=uMuzC[i];if(w.x>c.x&&w.x<c.y&&w.y>c.z&&w.y<c.w)return true;}return false;}
`;
