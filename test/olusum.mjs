import {sahneKur} from './yukleyici.mjs';
const t0=performance.now();const {yapilar,v}=await sahneKur();console.log('sure',Math.round(performance.now()-t0),'ms; parca',yapilar.parcalar.length,'ucgen',Math.round(yapilar.ucgen),'hata',yapilar.hata||'yok');
const E={};for(const b of yapilar.parca)for(const [i,m] of b.m.entries()){if(!m)continue;const p=m.geometry.attributes.position,n=m.geometry.index.count/3;const k=b.evre+(i?' ince':' kaba');E[k]=E[k]||{ucgen:0,kose:0,ag:0};E[k].ucgen+=n;E[k].kose+=p.count;E[k].ag++;let bad=0;for(let q=0;q<p.array.length;q++)if(!isFinite(p.array[q]))bad++;if(bad)console.log('NaN',k,bad);}
console.table(E);console.log('engel',yapilar.engeller.length,'doseme',yapilar.dosemeler.length,'hendek',yapilar.hendekler.length);
