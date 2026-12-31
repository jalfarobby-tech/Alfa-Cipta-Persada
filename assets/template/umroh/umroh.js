(()=>{
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
if(!calm&&'IntersectionObserver'in window){
  document.documentElement.classList.add('gerak');
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('on');io.unobserve(e.target)}}),{threshold:0});
  document.querySelectorAll('.rv').forEach(el=>io.observe(el));
}
const b=document.querySelector('.tips'),t=b.querySelector('.isi-tips');
const tips=[t.textContent,'Bandingkan jarak hotel, bukan cuma harganya.','Berangkat bersama orang tua? Pesan kursi roda dari sekarang.','Tanyakan apa saja yang belum termasuk.','Cek izin PPIU sebelum transfer uang muka.'];
let i=0,jeda=calm;
b.onclick=()=>{if(calm){t.textContent=tips[++i%tips.length]}else{jeda=!jeda;b.classList.toggle('jeda',jeda)}};
if(!calm)setInterval(()=>{if(jeda||document.hidden)return;t.textContent=tips[++i%tips.length]},4000);
})();
(()=>{const f=document.querySelector('.layang'),a=document.querySelector('.aksi');if(!('IntersectionObserver'in window))return;new IntersectionObserver(([e])=>f.hidden=e.isIntersecting).observe(a)})();
