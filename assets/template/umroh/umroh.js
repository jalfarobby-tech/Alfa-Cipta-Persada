(()=>{
if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
const s=document.querySelector('.masuk'),l=s.querySelector('.layar'),g=s.querySelector('.gerbang'),im=g.querySelector('img'),t=document.querySelector('.tutup');
// titik tengah dan ukuran bukaan pintu pada foto gerbang (pecahan dari lebar/tinggi)
const CX=.641,CY=.56,BW=.2,BH=.5,RASIO=2048/1152;
let vw,vh,w,h,x,y,zoom,ox,oy,tunggu=false;
const cl=v=>Math.min(1,Math.max(0,v)),halus=v=>v*v*(3-2*v);
function ukur(){vw=l.clientWidth;vh=l.clientHeight;h=Math.max(vh,vw/RASIO);w=h*RASIO;
  x=Math.min(0,Math.max(vw-w,vw/2-CX*w));y=(vh-h)/2;ox=CX*w;oy=CY*h;
  zoom=Math.max(vw/(BW*w),vh/(BH*h))*1.15;
  Object.assign(im.style,{width:w+'px',height:h+'px',transformOrigin:ox+'px '+oy+'px'});gambar();}
function gambar(){tunggu=false;
  const p=cl(-s.getBoundingClientRect().top/(s.offsetHeight-vh||1)),m=halus(cl(p/.78));
  // geser bukaan pintu ke tengah layar sambil membesar
  const dx=(vw/2-(x+ox))*m,dy=(vh/2-(y+oy))*m;
  im.style.transform=`translate(${x+dx}px,${y+dy}px) scale(${Math.pow(zoom,m)})`;
  g.style.opacity=1-cl((p-.46)/.3);
  s.style.setProperty('--p',p.toFixed(3));
  const r=t.getBoundingClientRect();if(r.top<innerHeight&&r.bottom>0)t.style.setProperty('--y',((r.top+r.height/2-innerHeight/2)*-.1).toFixed(1));}
const minta=()=>{if(!tunggu){tunggu=true;requestAnimationFrame(gambar)}};
addEventListener('scroll',minta,{passive:true});addEventListener('resize',ukur);ukur();
if('IntersectionObserver'in window){document.documentElement.classList.add('js');
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('tampak');io.unobserve(e.target)}}),{rootMargin:'0px 0px -8% 0px'});
  document.querySelectorAll('.buka').forEach(e=>io.observe(e));}
})();
