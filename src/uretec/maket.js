// Troya III-V'e ozgu ureticiler. maket: bilinmeyen evler, kil maket bloklari. Kapi, pencere, doku yoktur; hangi evlerin gercekten kazildigi bakar bakmaz anlasilsin diye.
import {EK} from './esya.js';import {D} from './yigin.js';import {yer} from '../veri.js';
const V=p=>yer(p[0],p[1]);
export const Maket={
  // ufak taslardan basamakli yol: ust ve alt eksenin uclari; yukselti ve genislik kayittan
  basamak(e){const Y=this.Y,r=this.r,p=this.pid(e,'tas'),A=V(e.ust),B=V(e.alt),w=e.olcu.genislik.d,H=e.olcu.yukselti.d,m=e.olcu.basamak.d,L=Math.hypot(B[0]-A[0],B[1]-A[1]),d=[(B[0]-A[0])/L,(B[1]-A[1])/L],n=[-d[1],d[0]],dh=H/m,dl=L/m,q=(s,t)=>[A[0]+d[0]*s+n[0]*t,A[1]+d[1]*s+n[1]*t],g=(s,t,y)=>{const o=q(s,t);return [o[0],y,o[1]];};
    for(let i=0;i<m;i++){const y=e.taban-dh*i,s0=i*dl,s1=s0+dl,yp=[g(s0,w/2,y),g(s1,w/2,y),g(s1,-w/2,y),g(s0,-w/2,y)];Y.parca(p).merkez(yp[0][0],y,yp[0][2],.2,1,r.r());Y.yuz(yp[0],yp[1],yp[2],yp[3],[0,1,0],D.YOL,{olc:.5,ton:.05+r.s_()*.08,ao0:.85,ao1:.8});
      if(this.kalite<1){Y.yuz(g(s1,w/2,y),g(s1,w/2,y-dh),g(s1,-w/2,y-dh),g(s1,-w/2,y),[d[0],0,d[1]],D.MOLOZ,{olc:.6});continue;}
      // basamagin on kenarinda bir sira ufak yassi tas; arkasinda ikinci, seyrek sira
      for(const [k,kr] of[[0,0],[1,.45]])for(let t=-w/2-(k?0:.06);t<w/2;){const l=r.a(.15,.36),b=r.a(.20,.32);if(r.r()<kr){t+=l;continue;}const c=q(s1-b/2-k*.33+r.s_()*.015,t+l/2),u=[n[0]+d[0]*r.s_()*.07,n[1]+d[1]*r.s_()*.07],kn=r.r();Y.merkez(c[0],y,c[1],.3,0,r.r());const h=y+.004+r.r()*.03,dk=kn<.5?D.KIREC:kn<.88?D.KIREC2:D.KAYA,tn=r.s_()*.45-.12;if(this.kalite>0)this.iriTas(c,u,[-u[1],u[0]],l-.008,b,y-dh-.05,h,dk,{n:4,kose:5,asin:.022,ton:tn,gomme:-.4});else Y.kutu(c[0],c[1],u[0],u[1],l-.018,b,y-dh-.06,h,dk,{olc:.8,ton:tn,altsiz:1});t+=l;}
      this.kayit?.(e,{tur:'doseme',P:[q(s0,w/2),q(s1,w/2),q(s1,-w/2),q(s0,-w/2)],y});}
    if(this.kalite<1)for(let i=0;i<m;i++)this.kayit?.(e,{tur:'doseme',P:[q(i*dl,w/2),q(i*dl+dl,w/2),q(i*dl+dl,-w/2),q(i*dl,-w/2)],y:e.taban-dh*i});},
  maket(e){const Y=this.Y,r=this.r,p=this.pid(e,'maket');
    for(const [R,H,l,w,a,h] of e.kutular){const c=V([R,H]),u=this.donYon(a*Math.PI/180),n=[-u[1],u[0]],K=[[1,1],[1,-1],[-1,-1],[-1,1]].map(([s,t])=>[c[0]+u[0]*s*l/2+n[0]*t*(w/2-.03),c[1]+u[1]*s*l/2+n[1]*t*(w/2-.03)]),Z=K.map(q=>this.z(q[0],q[1])),ta=Math.min(...Z,this.z(...c))-(e.dilim==='VIe'?2.6:.5),/* VI'nin basinda zemin yuzyillarca yukselir: govde derine iner */us=Math.max(...Z,this.z(...c))+h,pah=.10,I=K.map(q=>[c[0]+(q[0]-c[0])*(1-pah*2/l),c[1]+(q[1]-c[1])*(1-pah*2/w)]);
      const O=(K[1][0]-K[0][0])*(K[2][1]-K[1][1])-(K[1][1]-K[0][1])*(K[2][0]-K[1][0])>0?[0,1,2,3]:[3,2,1,0],Q=O.map(i=>K[i]),J=O.map(i=>I[i]),ton=r.s_()*.35;Y.parca(p);
      for(let i=0;i<4;i++){const j=(i+1)%4,A=Q[i],B=Q[j],m=[(A[0]+B[0])/2-c[0],(A[1]+B[1])/2-c[1]],L=Math.hypot(...m)||1,nx=m[0]/L,nz=m[1]/L;Y.merkez((A[0]+B[0])/2,ta,(A[1]+B[1])/2,.3,1,r.r());
        const v=(q,y,nn,ao)=>Y.k(q[0],y,q[1],...nn,(q[0]+q[1])*.3%8,y*.3%8,EK.MAKET,ton,ao);
        const a0=v(A,ta,[nx,0,nz],.55),b0=v(B,ta,[nx,0,nz],.55),a1=v(A,ta+1.1,[nx,0,nz],.86),b1=v(B,ta+1.1,[nx,0,nz],.86),a2=v(A,us-pah,[nx,.12,nz],1),b2=v(B,us-pah,[nx,.12,nz],1),a3=v(J[i],us,[nx*.55,.83,nz*.55],1),b3=v(J[j],us,[nx*.55,.83,nz*.55],1);
        Y.u4(b0,a0,a1,b1);Y.u4(b1,a1,a2,b2);Y.u4(b2,a2,a3,b3);}
      Y.merkez(c[0],us,c[1],.6,1,r.r());const T=J.map(q=>Y.k(q[0],us,q[1],0,1,0,q[0]*.3%8,q[1]*.3%8,EK.MAKET,ton+.1,1));Y.u4(T[3],T[2],T[1],T[0]);
      if(this.kalite===0){Y.cokCizgi?.(Q,us-pah,us-pah);}
      this.engel?.([c[0]-u[0]*(l/2-w/2+.02),c[1]-u[1]*(l/2-w/2+.02)],[c[0]+u[0]*(l/2-w/2+.02),c[1]+u[1]*(l/2-w/2+.02)],w/2,ta,us,us,p,p);}
  }};
