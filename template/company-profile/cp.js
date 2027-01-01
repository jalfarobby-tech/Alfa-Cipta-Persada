(function(){
  'use strict';
  var d=document,w=window,body=d.body;
  var reduce=w.matchMedia('(prefers-reduced-motion:reduce)').matches;
  var hd=d.getElementById('hd'),prog=d.getElementById('prog'),burger=d.getElementById('burger'),nav=d.getElementById('nav');
  var heroImg=d.querySelector('.hero-img .frame img'),hf=d.querySelector('.hero-img .frame');
  var stacks=[].slice.call(d.querySelectorAll('[data-stack]'));
  var steps=d.getElementById('steps'),rail=d.getElementById('railfill');
  var clamp=function(v,a,b){return Math.max(a,Math.min(b,v))};

  /* judul besar dipecah per kata; gambar dapat tirai pembuka */
  [].forEach.call(d.querySelectorAll('.big'),function(h){
    var words=h.textContent.trim().split(/\s+/);h.setAttribute('aria-label',words.join(' '));
    h.innerHTML=words.map(function(t,i){return '<span class="w" aria-hidden="true"><span style="--i:'+i+'">'+t+'</span></span> '}).join('');
  });
  [].forEach.call(d.querySelectorAll('.proj-img,.about-img,.cara-img,.hero-img .frame'),function(e){e.classList.add('cur');e.setAttribute('data-r','');e.style.transform='none'});
  /* pratinjau foto mengikuti kursor pada daftar layanan (laptop) */
  var peek=d.getElementById('peek');
  if(peek&&w.matchMedia('(hover:hover) and (min-width:900px)').matches){
    var pi=peek.querySelector('img'),tx=0,ty=0,cx=0,cy=0,run=false;
    function pf(){cx+=(tx-cx)*.16;cy+=(ty-cy)*.16;peek.style.transform='translate3d('+cx.toFixed(1)+'px,'+cy.toFixed(1)+'px,0) scale('+(peek.classList.contains('on')?1:.92)+')';if(Math.abs(tx-cx)+Math.abs(ty-cy)>.5||peek.classList.contains('on'))w.requestAnimationFrame(pf);else run=false}
    [].forEach.call(d.querySelectorAll('#svc .row'),function(r){
      r.addEventListener('pointerenter',function(e){pi.src=r.dataset.img;peek.classList.add('on');tx=e.clientX+30;ty=e.clientY-190;if(!run){cx=tx;cy=ty;run=true;pf()}});
      r.addEventListener('pointermove',function(e){tx=e.clientX+30;ty=Math.max(10,Math.min(innerHeight-390,e.clientY-190))});
      r.addEventListener('pointerleave',function(){peek.classList.remove('on')});
    });
  }
  var band=d.getElementById('bandimg');
  var pars=[].slice.call(d.querySelectorAll('.proj-img img,.cara-img img,.about-img img'));pars.forEach(function(i){i.parentNode.classList.add('par')});
  if(!reduce&&w.matchMedia('(hover:hover) and (min-width:900px)').matches){
    [].forEach.call(d.querySelectorAll('.btn-lg,.nav-cta'),function(b){
      b.addEventListener('pointermove',function(e){var r=b.getBoundingClientRect();b.style.transform='translate3d('+((e.clientX-r.left-r.width/2)*.14).toFixed(1)+'px,'+((e.clientY-r.top-r.height/2)*.22).toFixed(1)+'px,0)'});
      b.addEventListener('pointerleave',function(){b.style.transform=''});
    });
  }

  /* adegan 3D */
  var gl=d.documentElement.classList.contains('gl'),sc=d.querySelector('.scene');
  var caps=[].slice.call(d.querySelectorAll('.cap')),intro=d.getElementById('intro'),tlbar=d.getElementById('tlbar'),tls=[].slice.call(d.querySelectorAll('#tlsteps li')),cue=d.getElementById('cue');
  var veil=d.getElementById('veil'),veilGone=false;
  function unveil(){if(veilGone)return;veilGone=true;body.classList.add('loaded');if(veil){veil.classList.add('out');setTimeout(function(){veil.style.display='none'},1100)}}
  if(gl&&sc){
    var start=function(){import('./scene.js').then(function(){if(!w.__cpSceneOk)throw 0}).catch(function(){d.documentElement.classList.remove('gl');unveil()})};
    var go=function(){('requestIdleCallback' in w)?w.requestIdleCallback(start,{timeout:600}):setTimeout(start,120)};
    d.readyState==='complete'?go():w.addEventListener('load',go);
    w.addEventListener('cp-ready',function(){setTimeout(unveil,350)});
    setTimeout(unveil,4200);
  }else{if(veil)veil.style.display='none'}
  function scenePaint(vh){
    var r=sc.getBoundingClientRect(),t=clamp(-r.top/Math.max(sc.offsetHeight-vh,1),0,1);w.__cpT=t;
    intro.style.opacity=(1-clamp((t-.05)/.07,0,1)).toFixed(3);intro.style.transform='translate3d(0,'+(-t*140).toFixed(1)+'px,0)';
    cue.style.opacity=(1-clamp(t/.04,0,1)).toFixed(3);
    caps.forEach(function(c){var a=+c.dataset.a,b=+c.dataset.b;
      c.classList.toggle('on',t>=a&&t<b)});
    tlbar.style.transform='scaleX('+t.toFixed(4)+')';
    tls.forEach(function(li,i){li.classList.toggle('on',t>=[.12,.36,.6,.84][i]-.001)});
  }

  /* judul hero masuk setelah halaman siap */
  if(!(gl&&sc))w.requestAnimationFrame(function(){w.requestAnimationFrame(unveil)});

  /* muncul saat terlihat */
  var els=[].slice.call(d.querySelectorAll('[data-r]'));
  if('IntersectionObserver' in w&&!reduce){
    var io=new IntersectionObserver(function(es){
      es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}});
    },{threshold:.12,rootMargin:'0px 0px -6% 0px'});
    els.forEach(function(el){io.observe(el)});
  }else els.forEach(function(el){el.classList.add('in')});

  var cta=d.getElementById('kontak');
  if(cta){if('IntersectionObserver' in w&&!reduce){new IntersectionObserver(function(es,o){if(es[0].isIntersecting){cta.classList.add('in');o.disconnect()}},{threshold:.15}).observe(cta)}else cta.classList.add('in')}

  /* menu HP */
  function setMenu(o){if(o)nav.style.paddingTop=Math.max(hd.getBoundingClientRect().bottom,0)+28+'px';body.classList.toggle('menu-open',o);body.classList.toggle('lock',o);burger.setAttribute('aria-expanded',o);burger.setAttribute('aria-label',o?'Tutup menu':'Buka menu')}
  burger.addEventListener('click',function(){setMenu(!body.classList.contains('menu-open'))});
  nav.addEventListener('click',function(e){if(e.target.closest('a'))setMenu(false)});
  d.addEventListener('keydown',function(e){if(e.key==='Escape')setMenu(false)});
  w.matchMedia('(min-width:900px)').addEventListener('change',function(){setMenu(false)});

  /* gerak mengikuti scroll */
  var ticking=false;
  function frame(){
    ticking=false;
    var y=w.pageYOffset,vh=w.innerHeight,H=d.documentElement.scrollHeight-vh;
    hd.classList.toggle('on',y>40);
    prog.style.transform='scaleX('+(H>0?clamp(y/H,0,1):0)+')';
    if(gl&&sc&&sc.offsetParent!==null)scenePaint(vh);
    if(reduce)return;
    for(var k=0;k<pars.length;k++){var pr=pars[k].parentNode.getBoundingClientRect();if(pr.bottom>-50&&pr.top<vh+50){pars[k].style.translate='0 '+((pr.top+pr.height/2-vh/2)*-.07).toFixed(1)+'px'}}
    if(band){var br=band.parentNode.parentNode.getBoundingClientRect();if(br.bottom>0&&br.top<vh){band.style.transform='translate3d(0,'+((br.top+br.height/2-vh/2)*-.12).toFixed(1)+'px,0)'}}
    if(heroImg){var r=hf.getBoundingClientRect();if(r.bottom>0&&r.top<vh){heroImg.style.setProperty('--py',((r.top+r.height/2-vh/2)*-.05).toFixed(1)+'px')}}
    for(var i=0;i<stacks.length-1;i++){
      var a=stacks[i],b=stacks[i+1],ar=a.getBoundingClientRect(),br=b.getBoundingClientRect();
      var p=clamp(1-(br.top-ar.top)/Math.max(ar.height,1),0,1);
      a.style.transform='scale('+(1-p*.05).toFixed(4)+')';
      a.style.filter=p>0.02?'brightness('+(1-p*.14).toFixed(3)+')':'';
    }
    if(steps&&rail){var s=steps.getBoundingClientRect();rail.style.transform='scaleY('+clamp((vh*.6-s.top)/s.height,0,1).toFixed(4)+')'}
  }
  function tick(){if(!ticking){ticking=true;w.requestAnimationFrame(frame)}}
  w.addEventListener('scroll',tick,{passive:true});w.addEventListener('resize',tick);
  frame();
})();
