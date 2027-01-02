// Adegan 3D scroll untuk demo Company Profile. Dibundel dengan esbuild (three.js) menjadi scene.js
import {WebGLRenderer,Scene,PerspectiveCamera,DirectionalLight,HemisphereLight,PointLight,Group,Mesh,MeshStandardMaterial,MeshPhysicalMaterial,MeshBasicMaterial,CylinderGeometry,SphereGeometry,IcosahedronGeometry,PlaneGeometry,ShadowMaterial,LineBasicMaterial,GridHelper,BufferGeometry,Float32BufferAttribute,LineLoop,PCFSoftShadowMap,ACESFilmicToneMapping,MathUtils,Color,PMREMGenerator,CanvasTexture,RepeatWrapping,SRGBColorSpace,Fog,BackSide,DoubleSide} from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

const canvas=document.getElementById('gl'),root=document.querySelector('.scene');
const small=matchMedia('(max-width:899px)').matches;
const cl=x=>Math.min(1,Math.max(0,x)),eo=x=>1-Math.pow(1-x,3),sm=x=>x*x*(3-2*x);
const PAPER=0x0F1110;
const renderer=new WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'});
renderer.setClearColor(PAPER,1);
renderer.shadowMap.enabled=true;renderer.shadowMap.type=PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;
renderer.toneMapping=ACESFilmicToneMapping;renderer.toneMappingExposure=1.08;
const scene=new Scene();scene.fog=new Fog(PAPER,55,115);
const cam=new PerspectiveCamera(34,1,2.5,170);

/* langit senja untuk pantulan kaca dan cahaya sekitar */
(function(){
  const c=document.createElement('canvas');c.width=8;c.height=256;const g=c.getContext('2d'),gr=g.createLinearGradient(0,0,0,256);
  gr.addColorStop(0,'#3d5f86');gr.addColorStop(.45,'#9db6c8');gr.addColorStop(.62,'#f2c79a');gr.addColorStop(.7,'#d9824a');gr.addColorStop(.74,'#2a2522');gr.addColorStop(1,'#141312');
  g.fillStyle=gr;g.fillRect(0,0,8,256);
  const t=new CanvasTexture(c);t.colorSpace=SRGBColorSpace;
  const e=new Scene();e.add(new Mesh(new SphereGeometry(50,24,16),new MeshBasicMaterial({map:t,side:BackSide})));
  const soft=new Mesh(new PlaneGeometry(26,10),new MeshBasicMaterial({color:0xfff1dc,side:DoubleSide}));soft.position.set(-22,24,18);soft.lookAt(0,0,0);soft.material.color.multiplyScalar(6);e.add(soft);
  const pm=new PMREMGenerator(renderer);scene.environment=pm.fromScene(e,.02).texture;scene.environmentIntensity=.7;pm.dispose();
})();

/* cahaya */
const sun=new DirectionalLight(0xffe4c4,3.2);sun.position.set(-9,15,11);sun.castShadow=true;
const SM=small?1536:3072;sun.shadow.mapSize.set(SM,SM);sun.shadow.radius=5;sun.shadow.bias=-.0003;sun.shadow.normalBias=.02;
Object.assign(sun.shadow.camera,{left:-16,right:16,top:16,bottom:-16,near:2,far:60});scene.add(sun);
const hemi=new HemisphereLight(0xbfd2de,0x1a1c1b,.7);scene.add(hemi);
const warm1=new PointLight(0xffa862,0,20,1.5),warm2=new PointLight(0xffa862,0,20,1.5),warm3=new PointLight(0xffa862,0,16,1.6);
warm1.position.set(-.4,2.2,.5);warm2.position.set(.5,1.4,5.2);warm3.position.set(0,2.6,3.4);scene.add(warm1,warm2,warm3);

/* tekstur buatan kode (resolusi tinggi) */
const rnd=(()=>{let s=11;return()=>(s=(s*16807)%2147483647)/2147483647})();
function tex(fn,size=512,rep=[1,1],srgb=true){const c=document.createElement('canvas');c.width=c.height=size;fn(c.getContext('2d'),size);
  const t=new CanvasTexture(c);t.wrapS=t.wrapT=RepeatWrapping;t.repeat.set(rep[0],rep[1]);if(srgb)t.colorSpace=SRGBColorSpace;t.anisotropy=8;return t}
const grain=(g,n,k,a)=>{for(let i=0;i<k;i++){const v=rnd()>.5?255:0;g.fillStyle=`rgba(${v},${v},${v},${rnd()*a})`;g.fillRect(rnd()*n,rnd()*n,1+rnd()*2,1+rnd()*2)}};
const plasterTex=tex((g,n)=>{g.fillStyle='#e2ddd2';g.fillRect(0,0,n,n);grain(g,n,9000,.07)},512,[2,2]);
const bumpN=tex((g,n)=>{g.fillStyle='#808080';g.fillRect(0,0,n,n);grain(g,n,12000,.5)},512,[2,2],false);
const stoneTex=tex((g,n)=>{let y=0;while(y<n){const h=14+rnd()*30,l=150+rnd()*40;g.fillStyle=`rgb(${l+14},${l+2},${l-22})`;g.fillRect(0,y,n,h);for(let i=0;i<300;i++){g.fillStyle=`rgba(${rnd()>.5?'90,70,50':'255,245,225'},${rnd()*.1})`;g.fillRect(rnd()*n,y+rnd()*h,8+rnd()*40,1)}g.fillStyle='rgba(60,45,30,.55)';g.fillRect(0,y+h-2,n,2);y+=h}grain(g,n,5000,.06)},512,[1.3,1.3]);
const stoneBump=tex((g,n)=>{g.fillStyle='#9a9a9a';g.fillRect(0,0,n,n);let y=0;while(y<n){const h=14+rnd()*30;g.fillStyle='#202020';g.fillRect(0,y+h-3,n,3);y+=h}grain(g,n,8000,.4)},512,[1.3,1.3],false);
const woodMap=(base,dark,light)=>tex((g,n)=>{g.fillStyle=base;g.fillRect(0,0,n,n);const b=n/8;for(let k=0;k<8;k++){g.fillStyle=`rgba(0,0,0,${.05+rnd()*.1})`;g.fillRect(k*b,0,b,n);for(let i=0;i<40;i++){g.fillStyle=`rgba(${rnd()>.5?dark:light},${.06+rnd()*.14})`;g.fillRect(k*b+rnd()*b,0,1+rnd()*2,n)}g.fillStyle='rgba(20,10,0,.75)';g.fillRect(k*b,0,2,n)}},512,[1,1]);
const woodT=woodMap('#a8683a','50,22,6','235,170,110'),woodD=woodMap('#6f4224','25,10,2','180,120,80');
const paveTex=tex((g,n)=>{g.fillStyle='#8e8f8a';g.fillRect(0,0,n,n);grain(g,n,9000,.1);g.fillStyle='rgba(20,20,18,.7)';g.fillRect(0,0,n,3);g.fillRect(0,0,3,n);g.fillRect(0,n/2-1,n,3);g.fillRect(n/2-1,0,3,n)},512,[5,4]);
const paveBump=tex((g,n)=>{g.fillStyle='#a0a0a0';g.fillRect(0,0,n,n);g.fillStyle='#000';g.fillRect(0,0,n,4);g.fillRect(0,0,4,n);g.fillRect(0,n/2-2,n,4);g.fillRect(n/2-2,0,4,n);grain(g,n,6000,.3)},512,[5,4],false);
const lawnTex=tex((g,n)=>{g.fillStyle='#1e271f';g.fillRect(0,0,n,n);for(let i=0;i<7000;i++){g.fillStyle=`rgba(${60+rnd()*40},${90+rnd()*50},${50+rnd()*30},${.1+rnd()*.25})`;g.fillRect(rnd()*n,rnd()*n,1,2+rnd()*3)}},512,[6,5]);

/* bahan */
const mat=(c,o={})=>new MeshStandardMaterial(Object.assign({color:c,roughness:.85,metalness:0},o));
const plaster=mat(0xffffff,{map:plasterTex,bumpMap:bumpN,bumpScale:.5,roughness:.95}),
  plasterD=mat(0x3b3d3b,{map:plasterTex,bumpMap:bumpN,bumpScale:.5,roughness:.9}),
  stone=mat(0xffffff,{map:stoneTex,bumpMap:stoneBump,bumpScale:2,roughness:.88}),
  wood=mat(0xffffff,{map:woodT,roughness:.5}),wood2=mat(0xffffff,{map:woodD,roughness:.55}),
  pave=mat(0xffffff,{map:paveTex,bumpMap:paveBump,bumpScale:1.5,roughness:.92}),
  metal=mat(0x16181a,{roughness:.35,metalness:.85}),terra=mat(0xf25c1f,{roughness:.6}),
  cush=mat(0xece7dc,{roughness:1}),sofa=mat(0x2a2b2c,{roughness:.9}),
  glass=new MeshPhysicalMaterial({color:0xa9c4d2,roughness:.03,metalness:.1,clearcoat:1,clearcoatRoughness:.02,envMapIntensity:2.4,transparent:true,opacity:.3,depthWrite:false}),
  inner=new MeshStandardMaterial({color:0xcdb79a,roughness:.9,emissive:0xffa352,emissiveIntensity:.06}),
  innerFloor=new MeshStandardMaterial({color:0x9a6a40,roughness:.6,emissive:0xffa352,emissiveIntensity:.04}),
  water=new MeshStandardMaterial({color:0x1f7288,roughness:.04,metalness:.15,envMapIntensity:1.6,emissive:0x2fb5d0,emissiveIntensity:0}),
  leaf=mat(0x4d6a47,{roughness:1}),leaf2=mat(0x6f8b63,{roughness:1}),leaf3=mat(0x39523a,{roughness:1}),
  lawn=new MeshStandardMaterial({map:lawnTex,roughness:1}),
  lamp=new MeshStandardMaterial({color:0xffd9a8,emissive:0xffa35a,emissiveIntensity:0});
[lawn,pave].forEach(m=>{m.polygonOffset=true;m.polygonOffsetFactor=2;m.polygonOffsetUnits=2});
glass.onBeforeCompile=()=>{};

/* bagian yang naik bertahap */
const parts=[];
function part(m,t0,t1,type,o={}){m.userData={t0,t1,type,by:m.position.y,o};parts.push(m);return m}
function B(w,h,d,m,x,y,z,r){const rr=r??Math.min(.04,Math.min(w,h,d)/2.6);const g=new RoundedBoxGeometry(w,h,d,2,rr);g.translate(0,h/2,0);const b=new Mesh(g,m);b.position.set(x,y,z);b.castShadow=m!==glass;b.receiveShadow=true;if(m===glass)b.renderOrder=3;return b}
const site=new Group();scene.add(site);
const A=(m,t0,t1,type,o)=>{site.add(part(m,t0,t1,type,o));return m};

/* tapak */
A(B(22,.2,17,lawn,0,-.2,1.6,.02),0,.06,'grow');
A(B(11.4,.15,9.8,pave,0,0,1.3,.02),.03,.11,'grow');
/* lantai dasar */
A(B(1.7,2.95,4.4,stone,-3.55,.15,-.1),.1,.22,'grow');                 /* dinding batu */
A(B(8.4,.1,4.2,innerFloor,-.55,.15,0,.01),.14,.2,'grow');             /* lantai dalam */
A(B(4.3,2.6,.08,inner,-.7,.15,-1.55),.16,.26,'grow');                 /* dinding belakang ruang tamu */
A(B(2.3,2.95,4.3,wood,3.3,.15,-.05),.16,.3,'grow');                   /* volume kayu */
A(B(.18,2.6,4.2,plaster,-2.6,.15,0),.18,.28,'grow');                  /* sirip kiri kaca */
A(B(.18,2.6,4.2,plaster,1.9,.15,0),.18,.28,'grow');
/* perabot dalam */
A(B(2.0,.5,.85,sofa,-1.2,.17,-.8),.24,.3,'grow');A(B(1.0,.32,.6,wood2,-1.2,.17,.2),.26,.32,'grow');A(B(.5,.9,.5,leaf3,.9,.17,-1.05,.2),.26,.32,'grow');
/* kaca lantai dasar + rangka */
A(B(4.35,2.55,.05,glass,-.35,.2,2.08),.28,.38,'grow');
[[-2.5],[-1.42],[-.3],[.82],[1.78]].forEach((a,i)=>A(B(.06,2.6,.09,metal,a[0],.17,2.1,.01),.32+i*.01,.4+i*.01,'grow'));
A(B(4.5,.07,.09,metal,-.35,2.76,2.1,.01),.34,.42,'grow');
/* pilar */
[-2.5,-.3,1.8].forEach((x,i)=>A(B(.14,2.95,.14,metal,x,.15,3.25,.02),.3+i*.01,.4+i*.01,'grow'));
/* lantai atas menjorok */
A(B(7.4,.08,1.3,wood,-.1,3.0,2.7,.01),.34,.42,'drop',{dy:5});
A(B(7.4,2.5,4.6,plaster,-.1,3.08,.55),.38,.54,'grow');
A(B(3.6,2.5,4.62,plasterD,2.0,3.08,.55,.03),.44,.56,'grow');
A(B(5.0,1.3,.04,inner,-1.2,3.7,2.86,.01),.5,.56,'grow');
A(B(5.0,1.3,.05,glass,-1.2,3.7,2.9),.52,.6,'grow');
[[-3.7],[-2.45],[-1.2],[.05],[1.3]].forEach((a,i)=>A(B(.05,1.4,.08,metal,a[0],3.65,2.93,.01),.54+i*.008,.6+i*.008,'grow'));
A(B(5.1,.05,.08,metal,-1.2,4.98,2.93,.01),.54,.6,'grow');A(B(5.1,.05,.08,metal,-1.2,3.65,2.93,.01),.54,.6,'grow');
for(let i=0;i<9;i++)A(B(.05,2.1,.16,wood2,1.0+i*.32,3.3,2.92,.01),.56+i*.006,.64+i*.006,'drop',{dy:3});
/* atap */
A(B(7.8,.22,5.0,plasterD,-.1,5.58,.6,.02),.58,.66,'drop',{dy:6});
A(B(7.8,.05,5.0,metal,-.1,5.8,.6,.01),.62,.68,'grow');
/* kolam */
A(B(6.6,.18,.28,stone,.5,.15,3.42,.02),.66,.72,'grow');A(B(6.6,.18,.28,stone,.5,.15,5.78,.02),.66,.72,'grow');
A(B(.28,.18,2.64,stone,-2.66,.15,4.6,.02),.66,.72,'grow');A(B(.28,.18,2.64,stone,3.66,.15,4.6,.02),.66,.72,'grow');
A(B(6.0,.1,2.16,water,.5,.18,4.6,.01),.7,.78,'grow');
/* tangga + pintu */
A(B(1.6,.16,.8,pave,3.4,.15,2.3,.02),.68,.74,'grow');A(B(.95,2.1,.08,metal,3.4,.3,2.13,.01),.7,.78,'grow');A(B(.04,.4,.05,terra,3.0,1.1,2.19,.01),.74,.8,'grow');
/* sun lounger */
[[4.7,3.6],[4.7,4.7]].forEach((a,i)=>{A(B(.7,.16,1.9,wood,a[0],.15,a[1]),.76+i*.02,.82+i*.02,'drop',{dy:2});A(B(.62,.14,1.7,cush,a[0],.31,a[1]),.78+i*.02,.84+i*.02,'drop',{dy:2})});
/* lampu */
[[-4.9,1.5],[4.9,-.2],[-1.8,6.05],[2.9,6.05]].forEach((a,i)=>{const g=new Group();const p=new Mesh(new CylinderGeometry(.035,.045,.9,10),metal);p.position.y=.45;p.castShadow=true;g.add(p);const s=new Mesh(new SphereGeometry(.11,14,12),lamp);s.position.y=.98;g.add(s);g.position.set(a[0],.15,a[1]);A(g,.84+i*.015,.9+i*.015,'pop')});
/* downlight di bawah sirap */
for(let i=0;i<6;i++){const d=new Mesh(new CylinderGeometry(.07,.07,.02,14),lamp);d.position.set(-3.1+i*1.24,2.98,2.7);A(d,.62+i*.01,.66+i*.01,'pop')}
/* tanaman */
function tree(x,z,sc,c,t0,cc){const g=new Group();
  const t=new Mesh(new CylinderGeometry(.06*sc,.1*sc,1.2*sc,10),wood2);t.position.y=.6*sc;t.castShadow=true;g.add(t);
  [[0,1.7,0,.78],[.38,1.3,.2,.48],[-.35,1.35,-.18,.42],[.05,2.1,-.1,.4]].forEach((q,k)=>{const m=new Mesh(new IcosahedronGeometry(q[3]*sc,3),k%2?(cc||leaf2):c);m.position.set(q[0]*sc,q[1]*sc,q[2]*sc);m.scale.set(1,1.12,.96);m.rotation.y=x+k;m.castShadow=true;g.add(m)});
  g.position.set(x,0,z);A(g,t0,t0+.09,'pop')}
function palm(x,z,sc,t0,lean){const g=new Group();const h=3.6*sc;
  for(let k=0;k<4;k++){const seg=new Mesh(new CylinderGeometry((.07-.008*k)*sc,(.08-.008*k)*sc,h/4,10),wood2);seg.position.set(lean*k*.05*sc,h/8+k*h/4,0);seg.rotation.z=-lean*.07;seg.castShadow=true;g.add(seg)}
  const fg=new SphereGeometry(1,10,6);fg.scale(.11,.025,1);fg.translate(0,0,1);
  for(let i=0;i<11;i++){const f=new Mesh(fg,i%2?leaf:leaf2);f.rotation.order='YXZ';f.rotation.y=i*.571+lean;f.rotation.x=-.2+((i*37)%10)/10*.75;f.scale.setScalar(sc*(1.0+((i*13)%5)*.08));f.position.set(lean*.2*sc,h,0);f.castShadow=true;g.add(f)}
  g.position.set(x,.15,z);A(g,t0,t0+.1,'pop')}
function shrub(x,z,sc,c,t0){const m=new Mesh(new IcosahedronGeometry(.5*sc,2),c);m.scale.set(1.2,.7,1);m.position.set(x,.15+.3*sc,z);m.castShadow=true;A(m,t0,t0+.07,'pop')}
tree(-6.6,-3.4,1.5,leaf,.78,leaf3);tree(6.8,-3.0,1.4,leaf2,.8);tree(-6.6,3.2,1.2,leaf2,.82);tree(6.9,3.6,1.1,leaf,.84,leaf3);
palm(-5.1,5.0,1,.8,.6);palm(5.5,1.4,1.1,.83,-.5);palm(-5.3,-1.4,1.2,.86,.4);
[[-4.6,3.6],[-4.3,6.2],[5.2,6.1],[-1,-3.35],[1.6,-3.35],[4.3,-3.4],[-3.8,-3.4],[5.6,5.2]].forEach((a,i)=>shrub(a[0],a[1],.9+((i*7)%4)*.15,i%2?leaf:leaf3,.84+i*.01));
A(B(8.8,.9,.5,leaf3,0,.15,-3.1,.25),.78,.86,'grow');

/* garis gambar kerja (denah) + kisi */
const plan=new Group();scene.add(plan);
const planMat=new LineBasicMaterial({color:0xf25c1f,transparent:true,opacity:1});
[[-.5,0,8.4,4.2],[3.3,0,2.3,4.3],[-.1,.55,7.4,4.6],[-3.55,-.1,1.7,4.4],[.5,4.6,6.0,2.2],[0,1.3,11.4,9.8]].forEach(r=>{
  const [x,z,w,d]=r,g=new BufferGeometry();
  g.setAttribute('position',new Float32BufferAttribute([x-w/2,.03,z-d/2,x+w/2,.03,z-d/2,x+w/2,.03,z+d/2,x-w/2,.03,z+d/2],3));
  plan.add(new LineLoop(g,planMat))});
const grid=new GridHelper(28,28,0xffffff,0xffffff);grid.position.y=.02;grid.material.transparent=true;grid.material.opacity=.12;scene.add(grid);
const floor=new Mesh(new PlaneGeometry(140,140),new ShadowMaterial({opacity:.55}));floor.rotation.x=-Math.PI/2;floor.position.y=-.2;floor.receiveShadow=true;scene.add(floor);

/* state */
let T=-1,active=true,W=1,H=1,px=0,pxs=0,ready=false,pr=1,ema=16,frames=0,lastMove=0,last=0;
const sunA=new Color(0xffe4c4),sunB=new Color(0xffa866),tmp=new Color();
function apply(t){
  for(const m of parts){const u=m.userData,p=cl((t-u.t0)/(u.t1-u.t0));
    if(u.type==='grow'){m.scale.y=Math.max(eo(p),.0001);m.visible=p>0}
    else if(u.type==='drop'){m.position.y=u.by+(1-eo(p))*u.o.dy;m.visible=p>0}
    else if(u.type==='pop'){const s=Math.max(sm(p),.0001);m.scale.setScalar(s);m.visible=p>0}}
  planMat.opacity=1-cl((t-.24)/.22);plan.visible=planMat.opacity>.01;
  grid.material.opacity=.12-.07*cl((t-.3)/.5);
  /* senja: lampu menyala di akhir */
  const g=sm(cl((t-.86)/.13));
  water.emissiveIntensity=g*.7;lamp.emissiveIntensity=g*2.6;inner.emissiveIntensity=.06+g*1.5;innerFloor.emissiveIntensity=.04+g*.5;glass.opacity=.3-g*.1;
  warm1.intensity=g*(small?9:14);warm2.intensity=g*(small?10:16);warm3.intensity=g*(small?8:12);
  tmp.copy(sunA).lerp(sunB,g);sun.color.copy(tmp);sun.intensity=3.2-g*1.3;hemi.intensity=.7-g*.25;
  renderer.shadowMap.needsUpdate=true;
}
const tgt={x:0,y:0,z:.5};
function camera(t,time){
  const m=W/H<.8,e=sm(t),o=sm(cl(t/.2)),
    az=MathUtils.degToRad(MathUtils.lerp(-70,41,eo(t))+Math.sin(time*.22)*1.1+pxs*3.5),
    el=MathUtils.degToRad(MathUtils.lerp(22,64,o)+(MathUtils.lerp(0,-41,sm(cl((t-.2)/.8))))),
    r0=m?13:10,r1=m?54:38,r2=m?37:25,
    r=t<.2?MathUtils.lerp(r0,r1,o):MathUtils.lerp(r1,r2,sm((t-.2)/.8));
  tgt.y=MathUtils.lerp(.4,2.1,e);tgt.x=MathUtils.lerp(0,0,e);
  cam.position.set(tgt.x+r*Math.cos(el)*Math.sin(az),tgt.y+r*Math.sin(el),tgt.z+r*Math.cos(el)*Math.cos(az));
  cam.lookAt(tgt.x,tgt.y,tgt.z);
}
function setPR(v){pr=v;renderer.setPixelRatio(pr);renderer.setSize(W,H,false)}
function resize(){
  const r=canvas.getBoundingClientRect();W=Math.max(2,r.width|0);H=Math.max(2,r.height|0);
  pr=Math.min(devicePixelRatio||1,small?2:2.25);setPR(pr);
  cam.aspect=W/H;cam.fov=W/H<.8?44:34;
  if(W>=900){cam.setViewOffset(W,H,-W*.14,0,W,H)}else{cam.setViewOffset(W,H,0,H*.13,W,H)}
  cam.updateProjectionMatrix();T=-1;
}
addEventListener('resize',resize);
addEventListener('pointermove',e=>{px=(e.clientX/innerWidth-.5)*2;lastMove=performance.now()},{passive:true});
new IntersectionObserver(es=>{active=es[0].isIntersecting;if(active)loop()},{rootMargin:'250px'}).observe(root);
let raf=0;const t0=performance.now();
function loop(){
  if(raf)return;
  raf=requestAnimationFrame(function f(now){
    raf=0;if(!active)return;
    raf=requestAnimationFrame(f);
    const t=window.__cpT||0,moving=Math.abs(t-T)>.0004,recent=now-lastMove<1500;
    /* hemat baterai: saat diam, HP tidak menggambar ulang, laptop 30 fps */
    if(!moving&&!recent&&(small||now-last<30)&&ready)return;
    const dt=now-last;last=now;
    pxs+=(px-pxs)*.05;
    T+=(t-T)*.16;if(Math.abs(t-T)<.0004)T=t;
    apply(T);camera(T,(now-t0)/1000);renderer.render(scene,cam);
    if(!ready){ready=true;root.classList.add('ready');dispatchEvent(new Event('cp-ready'))}
    /* kualitas adaptif: turunkan resolusi bila terasa berat */
    if(moving&&dt>0&&dt<200){ema=ema*.92+dt*.08;if(++frames%45===0&&ema>26&&pr>1){setPR(Math.max(1,pr*.8));ema=16}}
  });
}
resize();apply(0);camera(0,0);renderer.render(scene,cam);
window.__cpSceneOk=true;loop();
