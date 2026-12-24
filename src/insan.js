// Insanlar: agi okuma, govdeyi bukme, yuzu ve kumasi boyama. Aglar araclar/insan_uret.py ile uretilir; hepsi HAYALI figurlerdir.
import {ORTAK,GOK_LUT,ISIK} from './glsl.js';
import {ikili} from './veri.js';
// etek ucu bordur (m), bayrak: 1 sakal, 2 kadin, 4 migfer ve mizrak, 8 kup, 32 kollari az sallanan (bas ortusu, manto), 64 bugunun ziyaretcisi, 128 kazi iscisi, 256 pantolonlu
export const KISIM={erkek:[0,1],genc:[0,0],ihtiyar:[0,1],muhafiz:[0,5],kadin:[.095,2],testili:[.095,10],ortulu:[.095,34],isci:[0,1],yuklu:[0,1],gezgin:[0,320],gezgin2:[0,320],gezginK:[0,322],gezginE:[0,66],manto:[0,33],mantoK:[.095,34],amele:[0,384],ameleY:[0,384]};
// kose 20 bayt: Int16 yer (1/8192 m), Int8 normal ve ikinci bez siniri, Uint8 malzeme ve kemik, Int8 malzeme sinirlari (sac, giysi, esya) ve islenmis golge
export async function agOku(u){const b=await ikili(u),h=new Uint32Array(b,0,2),n=h[0],m=h[1];let o=8;const Q=new Int16Array(b,o,n*4);o+=n*8;const N=new Int8Array(b,o,n*4);o+=n*4;const K=new Uint8Array(b,o,n*4);o+=n*4;const C=new Int8Array(b,o,n*4);o+=n*4;const P=new Float32Array(n*3),A=new Float32Array(n*4),E=new Float32Array(n);
  for(let i=0;i<n;i++){P[i*3]=Q[i*4]/8192;P[i*3+1]=Q[i*4+1]/8192;P[i*3+2]=Q[i*4+2]/8192;A[i*4]=K[i*4];A[i*4+1]=K[i*4+1];A[i*4+2]=K[i*4+2];A[i*4+3]=K[i*4+3]/255;E[i]=N[i*4+3]/127;}return {P,N,A,C,E,I:new Uint16Array(b,o,m)};}
export const VS=ORTAK+`in vec4 aK,aC;in float aE;in vec4 iP,iQ,iR,iS,iB,iC;out vec3 vP;out vec3 vN;out vec3 vL;out vec4 vC;out float vE;flat out vec4 vR;flat out vec4 vS;flat out vec4 vM; // iP xyz yon; iQ faz genlik olcek durus; iB sol, iC sag bacak: kalca, diz, bilek, parmak (adim.js)
vec3 rx(vec3 p,vec3 o,float a){vec3 q=p-o;float c=cos(a),s=sin(a);return o+vec3(q.x,q.y*c-q.z*s,q.y*s+q.z*c);}
vec3 ry(vec3 p,float a){float c=cos(a),s=sin(a);return vec3(p.x*c+p.z*s,p.y,-p.x*s+p.z*c);}
float bB;uniform vec2 uBd;
// kazma vurusu: yavas kalkar, hizli iner (0 asagida, 1 yukarida)
float vurus(float f){float t=fract(f/6.2832);return t<.62?smoothstep(0.,.62,t):1.-smoothstep(.62,.78,t);}
// bacagin o yukseklikteki yeri (z) ve egimi: uzun giysi bacagi izler
vec2 bacakZ(vec4 L,float y){float a=L.x+.0143,b=L.x-L.y-.0626;vec2 D=vec2(.42*sin(a),.92-.42*cos(a)),N=D+vec2(.4158*sin(b),-.4158*cos(b));if(y>D.y){float t=(.92-y)/max(.05,.92-D.y);return vec2(D.x*t,-D.x/max(.05,.92-D.y));}float t=clamp((D.y-y)/max(.05,D.y-N.y),0.,1.);return vec2(mix(D.x,N.x,t),t<1.?-(N.x-D.x)/max(.05,D.y-N.y):0.);}
void etekBuk(inout vec3 p,inout vec3 n){vec2 a=(bacakZ(iB,p.y+.075)+bacakZ(iB,p.y-.075))*.5,b=(bacakZ(iC,p.y+.075)+bacakZ(iC,p.y-.075))*.5,c=mix(b,a,smoothstep(-.10,.10,p.x));float on=smoothstep(-.09,.09,p.z),k=on*(c.x>0.?1.:.32)+(1.-on)*(c.x<0.?1.:.32),z=c.x*k;p.z+=z;p.y+=.42*z*z/max(.12,.92-p.y);n=normalize(vec3(n.x,n.y-n.z*c.y*k,n.z));}
void buk(inout vec3 p,inout vec3 n,float k,float f,float A,float d){float sol=(k==2.||k==4.||k==6.||k==8.)?1.:-1.;float s=sin(f)*sol;
  if(k>5.5){vec4 L=sol>0.?iB:iC;if(k>7.5){float w=smoothstep(.074,.090,p.z)*smoothstep(.075,.055,p.y)*L.w;vec3 o=vec3(sol*.098,.012,.078);p=rx(p,o,-w);n=rx(n,vec3(0),-w);w=smoothstep(.128,.072,position.y)*L.z;o=vec3(sol*.094,.085,-.020);p=rx(p,o,-w);n=rx(n,vec3(0),-w);o=vec3(sol*.092,.50,.006);p=rx(p,o,L.y);n=rx(n,vec3(0),L.y);}vec3 o=vec3(sol*.09,.92,0.);p=rx(p,o,-L.x);n=rx(n,vec3(0),-L.x);}
  else if(k>1.5){float ku=-s*A*(uBd.y>31.&&uBd.y<63.?.13:.42),di=.18+A*.25,ic=0.;bool kazi=mod(uBd.y,256.)>127.; // d: 1 basinda kup, 2 konusan, 3 yuk tasiyan, 4 egilmis calisan, 5 kollarini kavusturmus
    if(d>.5&&d<1.5&&sol<0.){ku=2.62;di=.55;}
    if(d>1.5&&d<2.5){float v=fract(iS.w*23.7+iR.w*5.1+sol*.31),e=smoothstep(.30,.42,v);ku=mix(.06,.35+.12*sin(f*.5+v*9.),e);di=mix(.25,1.05+.35*sin(f*.83+v*20.)*sin(f*.31),e);ic=.35*e;}
    if(d>2.5&&d<3.5){if(kazi){ku=.12;di=2.20;ic=.36;}else if(sol<0.){ku=1.92;di=1.58;}}
    if(d>3.5&&d<4.5){if(kazi){float y=vurus(f);ku=.78+1.25*y;di=.30+.35*y;}else{ku=1.02+.20*sin(f+sol*.7);di=.30+.14*sin(f*1.0+1.+sol);}ic=.50;}
    if(d>4.5&&d<5.5){ku=.98;di=1.42;}
    if(sol<0.&&uBd.y>3.5&&uBd.y<5.5){ku=.30;di=1.20;}
    float om=sol*.17;if(k>3.5){vec3 o=vec3(sol*.222,1.115,-.022);p=rx(p,o,-di);n=rx(n,vec3(0),-di);}vec3 o=vec3(om,1.37,-.012);p=rx(p,o,-ku);n=rx(n,vec3(0),-ku);if(ic>0.){p=o+ry(p-o,-sol*ic);n=ry(n,-sol*ic);}}
  else if(k>.5){float a=.05*sin(f*.31);p=ry(p,bB);n=ry(n,bB);p=rx(p,vec3(0.,1.44,0.),a);n=rx(n,vec3(0),a);}}
void main(){float f=iQ.x,A=iQ.y,d=iQ.w;vec3 r=fract(iS.w*vec3(37.1,61.7,89.3)+iR.w*vec3(5.3,9.1,3.7))*2.-1.;
  // yakindan gecen birine basini cevirir; kimse yoksa ara sira cevreye bakar. Basinda ya da omzunda yuk olan az doner
  vec3 G=uGoz-iP.xyz;float u=length(G.xz),b=atan(G.x,G.z)-iP.w;b=atan(sin(b),cos(b));float w=smoothstep(7.,3.6,u)*smoothstep(2.4,1.7,abs(b))*step(abs(G.y-1.5),1.7),yuk=d>3.5&&d<4.5?0.:(d>.5&&d<1.5)||(d>2.5&&d<3.5)?.22:1.05;
  bB=mix(.26*sin(f*.23+iS.w*40.)*sin(f*.11+iR.w*17.),clamp(b*.85,-yuk,yuk),w);if(d>3.5&&d<4.5)bB=0.;
  vec3 p=position,n=normal;if(aK.y==1.||aK.z==1.){float t=smoothstep(1.46,1.51,p.y);vec3 o=vec3(0.,1.565,-.010);p=mix(p,o+(p-o)*(1.+r*vec3(.060,.045,.045)),t);p.z+=r.y*.0045*smoothstep(1.588,1.560,p.y)*smoothstep(1.530,1.552,p.y)*smoothstep(.080,.105,p.z);}
  if((aK.y==6.||aK.y==7.)&&aK.w>.004&&position.y<.86)etekBuk(p,n);else{vec3 q=p,m=n;buk(p,n,aK.y,f,A,d);buk(q,m,aK.z,f,A,d);p=mix(p,q,aK.w);n=normalize(mix(n,m,aK.w));}
  if(d>3.5&&d<4.5&&aK.y<5.5){float e=mod(uBd.y,256.)>127.?.85-.42*vurus(f):.92+.07*sin(f);e*=aK.y>1.5?1.:smoothstep(.85,1.1,position.y);p=rx(p,vec3(0.,.95,0.),e);n=rx(n,vec3(0),e);}
  // nefes ve agirlik degistirme
  p.z+=.0022*sin(f*1.1+1.)*smoothstep(1.05,1.25,position.y)*smoothstep(1.45,1.35,position.y)*step(.03,position.z)*(1.-A);
  if(A>.001){/* govde: omuzlar kalcaya ters doner, agirlik basan ayaga gecer, kalca iner cikar */float us=aK.y>1.5&&aK.y<5.5?1.:smoothstep(1.02,1.30,position.y)*smoothstep(1.55,1.46,position.y),w=.085*sin(f)*A*us;p=ry(p,w);n=ry(n,w);w=.045*A*(aK.y>1.5&&aK.y<5.5?1.:smoothstep(.88,1.12,position.y));p=rx(p,vec3(0.,.95,0.),w);n=rx(n,vec3(0),w);p.x-=cos(f)*A*.014*smoothstep(0.,.9,position.y);p.y-=A*(.0268+.0182*cos(2.*f-3.6));}
  p.x+=(1.-A)*.010*sin(f*.21+iS.w*9.)*smoothstep(.2,1.,position.y);
  p*=iQ.z;p=ry(p,iP.w);n=ry(n,iP.w);vec3 W=iP.xyz+p;vP=W;vN=n;vL=position;vC=aC;vE=aE;vR=iR;vS=iS;
  float h=2.7+2.6*fract(iS.w*17.3+iR.w*7.),g=fract(uSaniye/h+iS.w*7.)*h;vM=vec4(aK.x,iP.w+(aK.y==1.?bB:0.),smoothstep(0.,.07,g)*smoothstep(.21,.12,g),clamp((b-bB)*.0052,-.0032,.0032)*w);gl_Position=projectionMatrix*viewMatrix*vec4(W,1.);}`;
export const FS=ORTAK+GOK_LUT+ISIK+`in vec3 vP;in vec3 vN;in vec3 vL;in vec4 vC;in float vE;flat in vec4 vR;flat in vec4 vS;flat in vec4 vM;layout(location=0) out vec4 o;uniform vec2 uBd;
bool bayrak(int b){return (int(uBd.y+.5)&b)!=0;}
vec3 yonD(vec3 g){float c=cos(vM.y),s=sin(vM.y);return vec3(g.x*c+g.z*s,g.y,-g.x*s+g.z*c);}
vec3 kabart(vec3 N,vec3 q,vec3 k,float g){vec3 a=q*k;float h=vg3(a);vec3 t=yonD(vec3(vg3(a+vec3(.4,0,0))-h,(vg3(a+vec3(0,.4,0))-h)*k.y/k.x,vg3(a+vec3(0,0,.4))-h));return normalize(N-(t-N*dot(t,N))*g);}
float can(vec2 d,float r){return exp(-dot(d,d)/(r*r));}
vec3 yuz(vec3 q,vec3 ten,vec3 kil,inout float ru){bool K=bayrak(2);float X=abs(q.x),sg=q.x<0.?-1.:1.,aa=max(fwidth(q.y)*.8,.00025);
  float kan=can(vec2(X-.043,q.y-1.560),.022)*.36+can(vec2(X,q.y-1.557),.013)*.34+smoothstep(.071,.079,X)*.45;vec3 a=ten*mix(vec3(1.),vec3(1.12,.86,.81),clamp(kan,0.,1.));
  float gx=(X-.031)*(K?.94:1.),gy=(q.y-1.5905)*(K?.90:1.);a*=1.-.24*can(vec2(gx*.8,gy+.001),.0125);
  if(!K&&!bayrak(1))a*=mix(vec3(1.),vec3(.80,.81,.84),.75*smoothstep(1.545,1.515,q.y+.35*(.04-min(X,.04)))*smoothstep(1.462,1.480,q.y));
  float lx=X/.0225,ly=q.y-1.5244,us=.0076*(1.-lx*lx)-.0014*can(vec2(X,0.),.0035),al=-.0098*(1.-lx*lx*1.05),du=smoothstep(.0014,-.0006,max(ly-us,al-ly))*step(lx,1.);a=mix(a,a*(K?vec3(1.0,.62,.57):vec3(.95,.76,.71)),du*.8);ru=mix(ru,.42,du);a*=1.-.68*smoothstep(.0011+aa,.0003,abs(ly+.0010*lx*lx))*smoothstep(1.04,.80,lx);
  a*=1.-.75*smoothstep(.0036,.0018,length(vec2(X-.0064,(q.y-1.5484)*1.25)))*step(.082,q.z);
  float ky=1.6086+.0044*smoothstep(.011,.034,X)-.0052*smoothstep(.036,.055,X),kk=mix(.0042,.0015,smoothstep(.018,.054,X))*(K?.68:1.),ks=smoothstep(kk+aa,kk*.4,abs(q.y-ky))*smoothstep(.008,.014,X)*smoothstep(.057,.050,X);a=mix(a,kil*1.1,clamp(ks*(.62+.55*vg3(q*vec3(520.,190.,60.))),0.,1.)*.88);
  float U=.0066*(1.-pow(min(1.,abs(gx+.0014)/.0150),2.2)),A=-.0045*(1.-pow(min(1.,abs(gx-.0010)/.0152),2.));U=mix(U,A+.0003,vM.z);float ic=smoothstep(-aa,aa,min(U-gy,gy-A))*step(abs(gx),.0150);
  float r=length(vec2(q.x-sg*.031-vM.w,gy-.0008)),s1=fract(vS.w*53.7+vR.w*3.);vec3 ir=mix(vec3(.050,.026,.012),s1>.82?vec3(.085,.095,.060):vec3(.13,.070,.030),smoothstep(.0028,.0050,r))*(.8+.4*step(.5,s1));vec3 E=mix(vec3(.45,.41,.365)*(1.-.35*smoothstep(.007,.0145,abs(gx))),ir,smoothstep(.0063+aa,.0063-aa,r));E=mix(E,vec3(.008),smoothstep(.0026+aa,.0026-aa,r));E*=.42+.58*smoothstep(0.,.0042,U-gy);
  a=mix(a,E,ic);ru=mix(ru,.14,ic);a=mix(a,vec3(.022,.016,.012),smoothstep(.0015+aa,.0004,abs(gy-U-.0007))*smoothstep(.0166,.0145,abs(gx))*(K?.92:.78));a*=1.-.34*smoothstep(.0011+aa,.0002,abs(gy-A+.0006))*smoothstep(.0155,.012,abs(gx))*(1.-ic);a*=1.-.26*smoothstep(.0013+aa,.0003,abs(gy-.0066*(1.-pow(min(1.,abs(gx)/.0175),2.))-.0044))*smoothstep(.0175,.010,abs(gx));
  return a;}
void main(){if(kesildi(vP))discard;if(kanitIci(vP)>.5){vec3 n=normalize(vN);float f=abs(dot(n,normalize(uGoz-vP)));float y=abs(fract(vL.y*5.)-.5);float h=step(.5-min(.5,fwidth(vL.y*5.)*.6),y);if(f>.30&&h<.5)discard;o=vec4(vec3(.62,.90,1.)*uSH[0].g*1.5,1.);return;}
  float yk=distance(vP,uGoz);if(yk<.95&&rast2(gl_FragCoord.xy)>smoothstep(.45,.95,yk))discard;vec3 N=normalize(vN);if(!gl_FrontFacing)N=-N;vec3 q=vL;float X=abs(q.x),m=floor(vM.x+.5),yo=smoothstep(26.,9.,yk);
  float tk=(vg3(q*vec3(240.,70.,240.))-.5)*.5*yo;
  if(vC.w>0.)m=m>3.5?m:q.y<.4||bayrak(128)&&q.y<1.6||bayrak(4)&&q.y<1.5&&q.x>-.1?4.:5.;else if(vC.x+tk*smoothstep(.9,.2,abs(vC.x))>0.)m=3.;else if(vC.y>0.)m=vE>0.?2.:1.;else m=0.;if(bayrak(256)&&m<.5&&q.y>.075&&q.y<.93&&X<.185)m=2.;/* bukulen dizin ardinda ten gorunmesin */
  bool kumas=m>.5&&m<2.5;float g=vg3(q*24.),g2=vg3(q*7.+vS.w*30.),ru=.9,s0=vS.w;vec3 alb,kil=s0>.86?vec3(.36,.345,.32):s0<.34?vec3(.017,.013,.011):s0<.68?vec3(.034,.022,.014):vec3(.058,.032,.016);
  if(m<.5){alb=vec3(.46,.29,.19)*(.70+.5*vR.w)*(.92+.16*g)*(.95+.10*vg3(q*170.));ru=.56;
    if(q.y>1.46&&q.z>-.03){if(yk<20.)alb=yuz(q,alb,kil,ru);else alb*=mix(.30,1.,smoothstep(.006,.014,length((vec2(X-.031,q.y-1.592))*vec2(.9,1.8))+step(q.z,.05)));}
    else if(q.y<.98&&X>.19)alb*=mix(vec3(1.),vec3(1.06,.90,.86),smoothstep(.86,.80,q.y));if(yk<9.){if(q.y>1.612&&q.y<1.660&&s0>.90)N=normalize(N+vec3(0.,1.,0.)*sin(q.y*780.+4.*vg3(q*60.))*.16*yo);N=kabart(N,q,vec3(330.,330.,330.),.12*smoothstep(9.,2.,yk));}}
  else if(m<1.5)alb=vR.rgb;else if(m<2.5)alb=vS.rgb;
  else if(m<3.5){float t=vg3(q*vec3(170.,20.,170.)),t2=vg3(q*vec3(420.,40.,420.)+3.);alb=kil*(.55+.55*t+.45*t2);ru=.62;N=kabart(N,q,vec3(210.,30.,210.),.55*yo);}
  else if(m<4.5){alb=bayrak(64)?(fract(s0*7.)>.55?vec3(.50,.49,.46):vec3(.060,.055,.055)):bayrak(128)&&q.y>.4?vec3(.40,.28,.15)*(.75+.5*vg3(q*vec3(60.,160.,60.))):vec3(.20,.115,.06)*(.75+.5*g2);if(bayrak(4)&&q.y>.4&&q.y<1.5){float d=length(vec2((q.x-.13)/.205,(q.y-1.02)/.345));alb=mix(vec3(.33,.20,.115)*(.7+.6*g2),vec3(.10,.055,.030),smoothstep(.90,.93,d)*smoothstep(1.02,.99,d));}ru=.68;}
  else{alb=vec3(.50,.34,.20)*(.78+.44*g2);
    if(bayrak(64)){float h=fract(s0*13.);alb=(h<.24?vec3(.58,.55,.48):h<.44?vec3(.045,.065,.13):h<.64?vec3(.29,.25,.16):h<.80?vec3(.36,.055,.045):vec3(.050,.050,.052))*(.85+.3*g2);}else if(bayrak(128)){if(q.y<1.5){bool dm=length(q-vec3(-.452,.445,.472))<.20;alb=dm?vec3(.10,.085,.075)*(.7+.6*g2):vec3(.36,.24,.13)*(.75+.5*vg3(q*vec3(60.,60.,14.)));ru=dm?.5:.8;}else alb=vec3(.24,.030,.024)*(.85+.3*g2);}
    else if(bayrak(4)){bool tn=q.y>1.89||q.y>1.58&&X<.13;alb=tn?vec3(.36,.215,.085)*(.8+.4*vg3(q*40.)):vec3(.30,.20,.115)*(.7+.6*vg3(q*vec3(90.,7.,90.)));ru=tn?.40:.75;}
    else if(bayrak(8)&&q.y>1.70){float b=smoothstep(.0035,.0015,abs(abs(q.y-1.865)-.022))+smoothstep(.0028,.0012,abs(q.y-1.955));alb*=mix(vec3(1.),vec3(.42,.30,.26),min(1.,b)*(.7+.3*g));}}
  if(kumas){alb*=.82+.30*g2;float lf=vg3(q*vec3(46.,420.,46.))*.5+vg3(q*vec3(420.,46.,420.))*.5;alb*=1.+(lf-.5)*.34*smoothstep(7.,2.5,yk);if(uBd.x>0.&&q.y<uBd.x&&q.y>.036){float s=smoothstep(.0065,.0045,abs(q.y-uBd.x+.010))+smoothstep(.016,.013,abs(q.y-.058));alb=mix(alb,vS.rgb*(.8+.3*g2),clamp(s,0.,1.));}
    alb*=mix(1.,.78,smoothstep(.30,.02,q.y));if(yk<45.)N=kabart(N,q,vec3(24.,3.2,24.),.62*smoothstep(45.,12.,yk));if(yk<6.)N=kabart(N,q,vec3(170.,170.,170.),.16*smoothstep(6.,2.,yk));}
  float bo=clamp(vC.z,0.,1.);alb*=mix(.74,1.,smoothstep(.15,.75,bo));float ao=mix(.55,1.,smoothstep(-.6,.5,N.y))*mix(.35,1.,bo),gl=golge(vP,N);vec4 c=aydinlat(vP,N,alb,ru,ao,gl);float nl=dot(N,uGunes);
  if(m<.5)c.rgb+=alb*vec3(1.,.50,.36)*uGunesR*gl*.055*smoothstep(-.35,.10,nl)*smoothstep(.55,.02,nl);
  else if(m>2.5&&m<3.5){vec3 H=normalize(uGunes+normalize(uGoz-vP)),T=normalize(vec3(0.,1.,0.)-N*N.y+1e-4);float th=dot(T,H);c.rgb+=(kil+.012)*uGunesR*gl*pow(max(0.,1.-th*th),26.)*.55*doygun(nl+.2)*bo;}
  else if(kumas)c.rgb+=alb*uGunesR*doygun(dot(-N,uGunes))*.06*gl;
  o=vec4(sis(c.rgb,vP),c.a);}`;
