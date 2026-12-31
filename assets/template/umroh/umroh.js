(()=>{
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const G=window.gsap, gerak=!calm&&G&&window.ScrollTrigger;
const tips=['Cek masa berlaku paspor sebelum pilih tanggal.','Bandingkan jarak hotel, bukan cuma harganya.','Berangkat bersama orang tua? Pesan kursi roda dari sekarang.'];
const bub=$('.gelembung'), teks=bub.querySelector('span');
let i=0, jeda=false;
const ganti=()=>{teks.textContent=tips[++i%tips.length];if(gerak)G.fromTo(bub,{scale:.6,opacity:0},{scale:1,opacity:1,duration:.5,ease:'back.out(2)'})};
bub.onclick=()=>{if(calm)ganti();else{jeda=!jeda;bub.classList.toggle('jeda',jeda)}};
if(!calm)setInterval(()=>{if(!jeda&&!document.hidden)ganti()},4000);
if(!gerak)return;
G.registerPlugin(ScrollTrigger);
const st=(t,extra)=>Object.assign({trigger:t,start:'top 85%',once:true},extra);

G.from('.kiri',{xPercent:-60,opacity:0,duration:1.2,ease:'power3.out'});
G.from('.kanan',{xPercent:60,opacity:0,duration:1.2,ease:'power3.out'});
G.from('.sapa',{y:30,opacity:0,delay:.5,duration:.8});
G.fromTo('.latar',{yPercent:0},{yPercent:8,ease:'none',scrollTrigger:{trigger:'.hero',start:'top top',end:'bottom top',scrub:true}});
G.to('.apung',{y:-12,duration:2.2,yoyo:true,repeat:-1,ease:'sine.inOut'});
G.from('.layang',{scale:0,delay:1,duration:.6,ease:'back.out(2.2)'});

$$('.masuk').forEach((el,n)=>G.from(el,{x:n%2?90:-90,opacity:0,duration:.9,ease:'power3.out',scrollTrigger:st(el)}));
$$('[data-hitung]').forEach(el=>{const to=+el.dataset.hitung,d=+el.dataset.des||0,o={v:0};
  const f=()=>el.textContent=o.v.toLocaleString('id-ID',{minimumFractionDigits:d,maximumFractionDigits:d});
  G.to(o,{v:to,duration:1.6,ease:'power2.out',onStart:f,onUpdate:f,scrollTrigger:st(el,{start:'top 92%'})});});
$$('.kol').forEach(k=>G.from(k.querySelectorAll('li'),{x:-24,opacity:0,stagger:.12,duration:.4,scrollTrigger:st(k)}));
G.from('.org',{y:60,opacity:0,stagger:.2,duration:.7,scrollTrigger:st('.orang3')});
G.from('.bento>*',{y:40,opacity:0,stagger:.1,duration:.6,scrollTrigger:st('.bento')});
const par=(t,a,b,tr)=>G.fromTo(t,{y:a},{y:b,ease:'none',scrollTrigger:{trigger:tr,start:'top bottom',end:'bottom top',scrub:1}});
par('.tengah',-50,50,'.bimbing');const k=innerWidth<821?.3:1;par('.paspor',40*k,-40*k,'.izin');par('.stempel',60*k,-40*k,'.izin');
G.to('.paspor img',{y:-10,rotation:1.5,duration:3,yoyo:true,repeat:-1,ease:'sine.inOut'});
G.fromTo('.lentera',{rotation:-4},{rotation:4,transformOrigin:'50% 0',duration:2.4,yoyo:true,repeat:-1,ease:'sine.inOut'});
G.fromTo('.maskot img',{rotation:-2},{rotation:2,transformOrigin:'50% 90%',duration:1.8,yoyo:true,repeat:-1,ease:'sine.inOut'});
G.to('.jalan',{xPercent:-50,duration:40,repeat:-1,ease:'none'});

$$('details').forEach(d=>{const s=d.querySelector('summary'),b=d.querySelector('.jw');
  s.addEventListener('click',e=>{e.preventDefault();G.killTweensOf(b);
    if(d.open&&!d.dataset.tutup){d.dataset.tutup=1;G.to(b,{height:0,duration:.35,onComplete:()=>{d.open=false;delete d.dataset.tutup;G.set(b,{clearProps:'height'});ScrollTrigger.refresh()}})}
    else{delete d.dataset.tutup;d.open=true;G.fromTo(b,{height:0},{height:'auto',duration:.35,onComplete:()=>ScrollTrigger.refresh()})}});});

if(matchMedia('(pointer:fine)').matches){
  const img=$('.latar picture'),x=G.quickTo(img,'x',{duration:1}),y=G.quickTo(img,'y',{duration:1});
  $('.hero').addEventListener('mousemove',e=>{x((e.clientX/innerWidth-.5)*-24);y((e.clientY/innerHeight-.5)*-16)});
  $$('.paket').forEach(c=>{G.set(c,{transformPerspective:1100});
    c.addEventListener('mousemove',e=>{const r=c.getBoundingClientRect();G.to(c,{rotationY:((e.clientX-r.left)/r.width-.5)*6,rotationX:-((e.clientY-r.top)/r.height-.5)*6,duration:.4})});
    c.addEventListener('mouseleave',()=>G.to(c,{rotationX:0,rotationY:0,duration:.6}));});
}
addEventListener('load',()=>ScrollTrigger.refresh());
})();
