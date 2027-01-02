(()=>{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],P=window.PAKET;
const rp=v=>'Rp'+(Math.round(v*10)/10).toString().replace('.',',')+'\u00a0juta';
let n=2,lama=59.8,raf=0;
const diam=matchMedia('(prefers-reduced-motion: reduce)').matches;
function gulir(ke){
  cancelAnimationFrame(raf);const el=$('#total'),dari=lama,t0=performance.now();lama=ke;
  if(diam){el.textContent=rp(ke);return}
  raf=requestAnimationFrame(function f(t){const k=Math.min(1,Math.max(0,(t-t0)/450));el.textContent=rp(dari+(ke-dari)*(1-(1-k)**3));if(k<1)raf=requestAnimationFrame(f)});
}
function hitung(){
  const p=P[+$('input[name=paket]:checked').value],k=$('input[name=kamar]:checked'),per=p.h+ +k.value,tot=per*n,dp=5*n;
  $('#n').value=n;gulir(tot);$('#per').textContent=rp(per);$('#dp').textContent=rp(dp);$('#sisa').textContent=rp(tot-dp);
  const t=`Halo admin Safa Perjalanan, saya sudah hitung: Paket ${p.n}, ${p.t} dari ${p.k}, ${n} orang, sekamar ${k.nextElementSibling.querySelector('b').textContent.toLowerCase()}, perkiraan ${rp(tot)}. (dari demo)`;
  $('#kirim').href='https://wa.me/628197284796?text='+encodeURIComponent(t);
}
function hotel(i){
  const p=P[i];
  for(const[k,v]of[['mk',p.mk],['md',p.md]]){$('#'+k).textContent=v+'\u00a0m';$('#b'+k).style.transform=`scaleX(${v/700})`;$('#w'+k).textContent=`sekitar ${Math.max(2,Math.round(v/60))} menit jalan kaki`}
}
const set=(name,i)=>{$(`input[name=${name}][value="${i}"]`).checked=true};
document.addEventListener('change',e=>{
  const t=e.target;
  if(t.name==='paket'){set('hotel',t.value);hotel(+t.value);hitung()}
  if(t.name==='kamar')hitung();
  if(t.name==='hotel')hotel(+t.value);
});
$$('[data-n]').forEach(b=>b.onclick=()=>{n=Math.min(20,Math.max(1,n+ +b.dataset.n));hitung()});
$$('[data-pilih]').forEach(b=>b.onclick=()=>{const i=b.dataset.pilih;set('paket',i);set('hotel',i);hotel(+i);hitung();$('#biaya').scrollIntoView()});

const tabs=$$('[role=tab]');
function tab(i,f){tabs.forEach((b,x)=>{b.setAttribute('aria-selected',x===i);b.tabIndex=x===i?0:-1;$('#pr'+x).hidden=x!==i});if(f)tabs[i].focus()}
tabs.forEach((b,i)=>{b.onclick=()=>tab(i);b.onkeydown=e=>{const d={ArrowDown:1,ArrowRight:1,ArrowUp:-1,ArrowLeft:-1}[e.key];if(d){e.preventDefault();tab((i+d+tabs.length)%tabs.length,true)}}});

const kunci='safa-bekal',cb=$$('.cek input');
let simpan=[];try{simpan=JSON.parse(localStorage.getItem(kunci))||[]}catch(e){}
cb.forEach(c=>c.checked=simpan.includes(c.dataset.k));
function bekal(){const s=cb.filter(c=>c.checked);$('#ket').textContent=s.length===cb.length?'Semua bekal siap':`${s.length} dari ${cb.length} siap`;$('#bp').style.transform=`scaleX(${s.length/cb.length})`;try{localStorage.setItem(kunci,JSON.stringify(s.map(c=>c.dataset.k)))}catch(e){}}
cb.forEach(c=>c.onchange=bekal);

const nav=$$('.waktu a');
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)nav.forEach(a=>a.hash==='#'+e.target.id?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current'))}),{rootMargin:'-45% 0px -54% 0px'});
$$('main>section').forEach(s=>io.observe(s));
if(!diam){
  const muncul=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.remove('siap');muncul.unobserve(e.target)}}),{threshold:.15});
  $$('.tikets,.foto,.peta').forEach(el=>{if(el.getBoundingClientRect().top>innerHeight){el.classList.add('siap');muncul.observe(el)}});
}
hitung();hotel(0);bekal();
})();
