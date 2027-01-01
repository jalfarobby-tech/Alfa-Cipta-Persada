(()=>{
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
if(calm||!('IntersectionObserver'in window))return;
document.documentElement.classList.add('js');
// kartu muncul berurutan, harga menghitung naik
const io=new IntersectionObserver(es=>es.filter(e=>e.isIntersecting).forEach((e,i)=>{const el=e.target;io.unobserve(el);
  setTimeout(()=>{el.classList.add('muncul');const b=el.querySelector('[data-n]');if(!b)return;const to=+b.dataset.n;let t0;
    const f=t=>{t0??=t;const k=Math.min(1,(t-t0)/900);b.textContent=(to*(.6+.4*(1-(1-k)**3))).toFixed(1).replace('.',',');if(k<1)requestAnimationFrame(f)};requestAnimationFrame(f)},i*90)}),{threshold:.15});
document.querySelectorAll('.ubin').forEach(e=>io.observe(e));
// kartu miring dan berkilau mengikuti kursor
if(matchMedia('(pointer:fine)').matches)document.querySelectorAll('.ubin').forEach(c=>{
  c.addEventListener('pointermove',e=>{const r=c.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;
    c.style.setProperty('--mx',x+'px');c.style.setProperty('--my',y+'px');
    if(c.tagName!=='DETAILS'){c.style.setProperty('--ry',(x/r.width-.5)*5+'deg');c.style.setProperty('--rx',(.5-y/r.height)*5+'deg')}});
  c.addEventListener('pointerleave',()=>['--mx','--my','--rx','--ry'].forEach(p=>c.style.removeProperty(p)));});
})();
