(()=>{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const film=$('.film'),calm=matchMedia('(prefers-reduced-motion: reduce)').matches,hemat=navigator.connection&&navigator.connection.saveData;
// foto film dimuat bertahap; Ka'bah segera, Nabawi setelah halaman selesai
const muat=c=>$$(c+' [data-srcset],'+c+' [data-src]').forEach(e=>{for(const k of ['srcset','src'])if(e.dataset[k]){e[k]=e.dataset[k];delete e.dataset[k]}});
muat('.a1');
const mulai=()=>{if(calm||hemat)return;muat('.a2');const n=$('.a2 img');n.decode().catch(()=>{}).then(()=>film.classList.add('jalan'))};
document.readyState==='complete'?mulai():addEventListener('load',mulai);
// pilih jadwal
const r=$$('input[name=paket]'),p=$$('.pk'),dok=$('.dok');
const pilih=()=>{const v=r.find(x=>x.checked).value;p.forEach(e=>e.hidden=e.dataset.i!==v);const a=p[+v];
  dok.querySelector('span').textContent=a.dataset.nama;dok.querySelector('b').textContent=a.dataset.harga;dok.querySelector('a').href=a.dataset.wa};
r.forEach(x=>x.addEventListener('change',pilih));pilih();
if(!('IntersectionObserver'in window))return;
// jeda film saat tidak terlihat, tampilkan bilah harga setelahnya
new IntersectionObserver(([e])=>{film.classList.toggle('diam',!e.isIntersecting);dok.classList.toggle('ada',!e.isIntersecting)},{threshold:.15}).observe(film);
document.documentElement.classList.add('js');
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('tampak');io.unobserve(e.target)}}),{rootMargin:'0px 0px -10% 0px'});
$$('.sec').forEach(e=>io.observe(e));
})();
