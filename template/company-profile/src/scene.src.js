// Adegan 3D scroll untuk demo Company Profile. Dibundel dengan esbuild (three.js) menjadi scene.js
import {WebGLRenderer,Scene,Color,PerspectiveCamera,DirectionalLight,HemisphereLight,Group,Mesh,BoxGeometry,MeshStandardMaterial,CylinderGeometry,SphereGeometry,PlaneGeometry,ShadowMaterial,EdgesGeometry,LineSegments,LineBasicMaterial,GridHelper,BufferGeometry,Float32BufferAttribute,LineLoop,PCFSoftShadowMap,ACESFilmicToneMapping,MathUtils} from 'three';

const canvas=document.getElementById('gl'),root=document.querySelector('.scene');
const small=matchMedia('(max-width:899px)').matches;
const cl=x=>Math.min(1,Math.max(0,x)),eo=x=>1-Math.pow(1-x,3),sm=x=>x*x*(3-2*x),
  eb=x=>{const c=1.70158,c3=c+1;return 1+c3*Math.pow(x-1,3)+c*Math.pow(x-1,2)};
const PAPER=0xE6E0D3;
const renderer=new WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'});
renderer.setClearColor(PAPER,1);
renderer.shadowMap.enabled=true;renderer.shadowMap.type=PCFSoftShadowMap;
renderer.toneMapping=ACESFilmicToneMapping;renderer.toneMappingExposure=1.08;
const scene=new Scene();
const cam=new PerspectiveCamera(34,1,.5,300);

/* cahaya */
const sun=new DirectionalLight(0xfff1dc,2.7);sun.position.set(-9,15,10);sun.castShadow=true;
sun.shadow.mapSize.set(small?1024:2048,small?1024:2048);sun.shadow.radius=4;sun.shadow.bias=-.0004;
Object.assign(sun.shadow.camera,{left:-15,right:15,top:15,bottom:-15,near:2,far:60});scene.add(sun);
scene.add(new HemisphereLight(0xffffff,0xd6cfbd,1.05));

/* bahan */
const mat=(c,o={})=>new MeshStandardMaterial(Object.assign({color:c,roughness:.85,metalness:0},o));
const plaster=mat(0xf3f0e9),plaster2=mat(0xe4dfd3),conc=mat(0xb9b4a9,{roughness:.95}),wood=mat(0x9b6a40,{roughness:.7}),wood2=mat(0x7d5232,{roughness:.7}),
  terra=mat(0xb4532a),dark=mat(0x1b1b1a,{roughness:.5,metalness:.3}),glass=mat(0x33434d,{roughness:.18,metalness:.35}),
  water=mat(0x6fa3ad,{roughness:.1}),leaf=mat(0x6f7d58,{roughness:1}),leaf2=mat(0x8a9a6b,{roughness:1}),lawn=mat(0xd9d4c2,{roughness:1});
const lineMat=new LineBasicMaterial({color:0x1a1916,transparent:true,opacity:.28});

/* bagian yang naik bertahap */
const parts=[];
function part(m,t0,t1,type,o={}){m.userData={t0,t1,type,by:m.position.y,bx:m.position.x,o};parts.push(m);return m}
function B(w,h,d,m,x,y,z,edge){const g=new BoxGeometry(w,h,d);g.translate(0,h/2,0);const b=new Mesh(g,m);b.position.set(x,y,z);b.castShadow=true;b.receiveShadow=true;
  if(edge){b.add(new LineSegments(new EdgesGeometry(g),lineMat))}return b}
const site=new Group();scene.add(site);
const A=(m,t0,t1,type,o)=>{site.add(part(m,t0,t1,type,o));return m};

A(B(17,.2,13,lawn,0,-.2,0),0,.06,'grow');
A(B(9.2,.12,6.4,conc,0,0,0),.02,.09,'grow');
A(B(7,2.5,4.2,plaster,-.4,.12,0,1),.08,.26,'grow');
A(B(.5,3.2,4.4,terra,-4.2,.12,-.2,1),.12,.28,'grow');
A(B(2.4,2.5,4.2,wood,3.1,.12,0,1),.16,.32,'grow');
A(B(8.0,.16,5.2,plaster2,-.2,2.62,.55,1),.3,.4,'drop',{dy:5});
A(B(6.6,2.4,3.8,plaster,1.2,2.78,-.1,1),.38,.54,'grow');
A(B(6.8,.18,4.2,plaster2,1.2,5.18,-.1,1),.52,.6,'drop',{dy:6});
A(B(5.4,.14,1.7,conc,-.6,0,4.2),.7,.76,'grow');
A(B(4.8,.1,1.2,water,-.6,.06,4.2),.76,.84,'grow');
/* kaca + rangka */
function win(w,h,x,y,z,t0){
  A(B(w,h,.05,glass,x,y,z),t0,t0+.08,'grow');
  const f=.05;[[w+.1,f,.09,x,y-f,z],[w+.1,f,.09,x,y+h,z],[f,h,.09,x-w/2,y,z],[f,h,.09,x+w/2,y,z],[f*.7,h,.08,x,y,z]]
   .forEach(a=>A(B(a[0],a[1],a[2],dark,a[3],a[4],a[5]),t0+.02,t0+.1,'grow'))}
win(4.2,2.1,-1.2,.3,2.12,.6);win(3.6,1.7,-.4,3.2,1.84,.66);
/* kisi kayu jatuh satu per satu */
function slats(w,h,x,y,z,n,m,t0){for(let i=0;i<n;i++){const tt=(i+.5)/n;A(B(.05,h,.14,m,x-w/2+tt*w,y,z),t0+i*.008,t0+i*.008+.07,'drop',{dy:4})}}
slats(2.4,2.5,3.1,.12,2.14,16,wood2,.7);slats(2.2,2.0,3.2,2.98,1.84,12,wood,.74);
/* pohon muncul memantul */
function tree(x,z,s,c,t0){const g=new Group();
  const t=new Mesh(new CylinderGeometry(.06*s,.09*s,1.1*s,10),wood2);t.position.y=.55*s;t.castShadow=true;g.add(t);
  const k=new Mesh(new SphereGeometry(.7*s,24,18),c);k.position.y=1.5*s;k.scale.y=1.1;k.castShadow=true;g.add(k);
  const k2=new Mesh(new SphereGeometry(.45*s,20,14),c===leaf?leaf2:leaf);k2.position.set(.35*s,1.15*s,.2*s);k2.castShadow=true;g.add(k2);
  g.position.set(x,0,z);A(g,t0,t0+.09,'pop')}
[[-5.6,3.5,1.1,leaf],[5.8,3.6,.9,leaf2],[6.2,-3.2,1.2,leaf],[-6.2,-3.6,1.3,leaf2],[-3.5,4.8,.8,leaf],[-6.6,1.2,.9,leaf2],[6.8,.4,1.0,leaf]]
  .forEach((a,i)=>tree(a[0],a[1],a[2],a[3],.84+i*.018));

/* garis gambar kerja (denah) + kisi */
const plan=new Group();scene.add(plan);
const planMat=new LineBasicMaterial({color:0xb4532a,transparent:true,opacity:1});
[[-.4,0,7,4.2],[3.1,0,2.4,4.2],[1.2,-.1,6.6,3.8],[-4.2,-.2,.5,4.4],[-.6,4.2,5.4,1.7],[0,0,9.2,6.4]].forEach(r=>{
  const [x,z,w,d]=r,g=new BufferGeometry();
  g.setAttribute('position',new Float32BufferAttribute([x-w/2,.03,z-d/2,x+w/2,.03,z-d/2,x+w/2,.03,z+d/2,x-w/2,.03,z+d/2],3));
  plan.add(new LineLoop(g,planMat))});
const grid=new GridHelper(26,26,0x1a1916,0x1a1916);grid.position.y=.01;grid.material.transparent=true;grid.material.opacity=.16;scene.add(grid);
const floor=new Mesh(new PlaneGeometry(120,120),new ShadowMaterial({opacity:.2}));floor.rotation.x=-Math.PI/2;floor.position.y=-.2;floor.receiveShadow=true;scene.add(floor);

/* state */
let T=0,shown=-1,active=true,W=1,H=1,px=0,pxs=0,ready=false;
function apply(t){
  for(const m of parts){const u=m.userData,p=cl((t-u.t0)/(u.t1-u.t0));
    if(u.type==='grow'){m.scale.y=Math.max(eo(p),.0001);m.visible=p>0}
    else if(u.type==='drop'){m.position.y=u.by+(1-eo(p))*u.o.dy;m.visible=p>0}
    else if(u.type==='pop'){const s=Math.max(eb(p),.0001);m.scale.setScalar(s);m.visible=p>0}}
  planMat.opacity=1-cl((t-.24)/.22);plan.visible=planMat.opacity>.01;
  grid.material.opacity=.16-.1*cl((t-.3)/.5);
  lineMat.opacity=.1+.22*(1-cl((t-.6)/.4));
}
const tgt={x:0,y:0,z:.5};
function camera(t,time){
  const e=sm(t),az=MathUtils.degToRad(MathUtils.lerp(-38,41,e)+Math.sin(time*.22)*1.1+pxs*3.5),
    el=MathUtils.degToRad(MathUtils.lerp(60,24,e)),r=W/H<.8?MathUtils.lerp(54,38,e):MathUtils.lerp(38,27.5,e);
  tgt.y=MathUtils.lerp(0,2.1,e);
  cam.position.set(tgt.x+r*Math.cos(el)*Math.sin(az),tgt.y+r*Math.sin(el),tgt.z+r*Math.cos(el)*Math.cos(az));
  cam.lookAt(tgt.x,tgt.y,tgt.z);
}
function resize(){
  const r=canvas.getBoundingClientRect();W=Math.max(2,r.width|0);H=Math.max(2,r.height|0);
  renderer.setPixelRatio(Math.min(devicePixelRatio||1,small?1.6:2));renderer.setSize(W,H,false);
  cam.aspect=W/H;cam.fov=W/H<.8?44:34;
  if(W>=900){cam.setViewOffset(W,H,-W*.14,H*.0,W,H)}else{cam.setViewOffset(W,H,0,H*.13,W,H)}
  cam.updateProjectionMatrix();shown=-1;
}
addEventListener('resize',resize);
addEventListener('pointermove',e=>{px=(e.clientX/innerWidth-.5)*2},{passive:true});
new IntersectionObserver(es=>{active=es[0].isIntersecting;if(active)loop()},{rootMargin:'250px'}).observe(root);
let raf=0,t0=performance.now();
function loop(){
  if(raf)return;
  raf=requestAnimationFrame(function f(now){
    raf=0;if(!active)return;
    pxs+=(px-pxs)*.04;
    const t=window.__cpT||0;T+=(t-T)*.14;if(Math.abs(t-T)<.0004)T=t;
    apply(T);camera(T,(now-t0)/1000);renderer.render(scene,cam);
    if(!ready){ready=true;root.classList.add('ready')}
    raf=requestAnimationFrame(f);raf=raf;
    // hentikan loop setelah t konsisten dan pointer diam? tetap jalan untuk goyang halus selama terlihat
  });
}
resize();apply(0);camera(0,0);renderer.render(scene,cam);
window.__cpSceneOk=true;loop();
