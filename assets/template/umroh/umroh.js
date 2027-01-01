(()=>{
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
// tombol chat disembunyikan saat hero atau footer terlihat supaya tidak menimpa isi
if('IntersectionObserver'in window){const f=$('.layang'),v=new Set(),io=new IntersectionObserver(es=>{es.forEach(e=>e.isIntersecting?v.add(e.target):v.delete(e.target));f.classList.toggle('sembunyi',v.size>0)});$$('.hero,footer').forEach(e=>io.observe(e));}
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

const hp=innerWidth<821;
G.from('.kiri b',{x:-90,opacity:0,duration:1.1,ease:'power3.out'});
G.from('.kanan b',{x:90,opacity:0,duration:1.1,ease:'power3.out'});
G.from('.sapa',{y:24,opacity:0,delay:.4,duration:.7});
const h=G.timeline({defaults:{ease:'none'},scrollTrigger:{trigger:'.hero',start:'top top',end:'bottom top',scrub:true}});
h.to('.latar picture',{scale:1.18},0).to('.kiri',{x:hp?-70:-220,opacity:.15},0).to('.kanan',{x:hp?70:220,opacity:.15},0)
 .to('.l1',{y:hp?-30:-70},0).to('.l2',{y:hp?-60:-170},0);
G.utils.toArray('.lampu img').forEach((el,n)=>G.fromTo(el,{rotation:-3-n%2},{rotation:3+n%2,duration:2.4+n*.4,yoyo:true,repeat:-1,ease:'sine.inOut'}));
G.to('.apung',{y:-8,duration:2.2,yoyo:true,repeat:-1,ease:'sine.inOut'});

// tumpukan paket: kartu sebelumnya mengecil saat tertutup
const m=$$('.masuk');
m.forEach((el,n)=>{const p=el.querySelector('.paket');
  G.from(p,{x:(n%2?1:-1)*(hp?30:80),opacity:0,duration:.7,ease:'power3.out',scrollTrigger:st(el,{start:'top 90%'})});
  if(m[n+1]&&getComputedStyle(el).position==='sticky')G.to(el,{scale:.955,ease:'none',scrollTrigger:{trigger:m[n+1],start:'top 80%',end:'top 20%',scrub:true}});});
// count-up: mulai dari angka dengan jumlah digit sama supaya lebar tetap
$$('[data-hitung]').forEach(el=>{const to=+el.dataset.hitung,d=+el.dataset.des||0,o={v:Math.max(to*.6,10**Math.floor(Math.log10(to)))};
  const f=()=>el.textContent=o.v.toLocaleString('id-ID',{minimumFractionDigits:d,maximumFractionDigits:d});
  G.to(o,{v:to,duration:1.3,ease:'power2.out',onStart:f,onUpdate:f,scrollTrigger:st(el,{start:'top 92%'})});});
$$('.kol').forEach(k=>G.from(k.querySelectorAll('li'),{x:-20,opacity:0,stagger:.08,duration:.35,scrollTrigger:st(k)}));
G.from('.org',{x:40,opacity:0,stagger:.15,duration:.6,scrollTrigger:st('.temani')});
G.from('.bento>*',{y:30,opacity:0,stagger:.08,duration:.5,scrollTrigger:st('.bento')});
const par=(t,a,b,tr)=>G.fromTo(t,{y:a},{y:b,ease:'none',scrollTrigger:{trigger:tr,start:'top bottom',end:'bottom top',scrub:1}});
const k=hp?.4:1;
par('.l3',-30*k,70*k,'.bimbing');par('.paspor',30*k,-30*k,'.izin');par('.stempel',40*k,-20*k,'.izin');

// maskot bergoyang dan berkedip
G.fromTo('.badan',{rotation:-1.5},{rotation:1.5,duration:1.8,yoyo:true,repeat:-1,ease:'sine.inOut'});
G.to('.kelopak',{scaleY:1,duration:.09,yoyo:true,repeat:1,ease:'none',onComplete(){this.delay(2.5+Math.random()*2);this.restart(true)}});

// iringan unta dua lapis, hanya jalan saat terlihat
[['.belakang',60],['.depan',24],['.kafilah',30]].forEach(([s,d])=>G.to(s,{xPercent:-25,duration:d,repeat:-1,ease:'none',scrollTrigger:{trigger:'.iringan',toggleActions:'play pause resume pause'}}));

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
