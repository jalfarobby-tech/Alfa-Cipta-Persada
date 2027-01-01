(function(){
  'use strict';
  var d=document,w=window,body=d.body;
  var reduce=w.matchMedia('(prefers-reduced-motion:reduce)').matches;
  var hd=d.getElementById('hd'),prog=d.getElementById('prog'),burger=d.getElementById('burger'),nav=d.getElementById('nav');
  var heroImg=d.querySelector('.hero-img .frame img'),hf=d.querySelector('.hero-img .frame');
  var stacks=[].slice.call(d.querySelectorAll('[data-stack]'));
  var steps=d.getElementById('steps'),rail=d.getElementById('railfill');
  var clamp=function(v,a,b){return Math.max(a,Math.min(b,v))};

  /* judul hero masuk setelah halaman siap */
  w.requestAnimationFrame(function(){w.requestAnimationFrame(function(){body.classList.add('loaded')})});

  /* muncul saat terlihat */
  var els=[].slice.call(d.querySelectorAll('[data-r]'));
  if('IntersectionObserver' in w&&!reduce){
    var io=new IntersectionObserver(function(es){
      es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}});
    },{threshold:.12,rootMargin:'0px 0px -6% 0px'});
    els.forEach(function(el){io.observe(el)});
  }else els.forEach(function(el){el.classList.add('in')});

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
    if(reduce)return;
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
