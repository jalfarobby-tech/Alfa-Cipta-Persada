// Adegan 3D scroll untuk demo Company Profile. Dibundel dengan esbuild (three.js) menjadi scene.js
import {WebGLRenderer,Scene,PerspectiveCamera,DirectionalLight,HemisphereLight,PointLight,Group,Mesh,BoxGeometry,MeshStandardMaterial,MeshPhysicalMaterial,CylinderGeometry,SphereGeometry,PlaneGeometry,ShadowMaterial,EdgesGeometry,LineSegments,LineBasicMaterial,GridHelper,BufferGeometry,Float32BufferAttribute,LineLoop,PCFSoftShadowMap,ACESFilmicToneMapping,MathUtils,Color,PMREMGenerator,CanvasTexture,RepeatWrapping,SRGBColorSpace} from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {Fog,IcosahedronGeometry} from 'three';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';

const canvas=document.getElementById('gl'),root=document.querySelector('.scene');
const small=matchMedia('(max-width:899px)').matches;
const cl=x=>Math.min(1,Math.max(0,x)),eo=x=>1-Math.pow(1-x,3),sm=x=>x*x*(3-2*x),
  eb=x=>{const c=1.70158,c3=c+1;return 1+c3*Math.pow(x-1,3)+c*Math.pow(x-1,2)};
const PAPER=0x0F1110;
const renderer=new WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'});
renderer.setClearColor(PAPER,1);
renderer.shadowMap.enabled=true;renderer.shadowMap.type=PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;
renderer.toneMapping=ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;
const scene=new Scene();
const pm=new PMREMGenerator(renderer);scene.environment=pm.fromScene(new RoomEnvironment(),.04).texture;scene.environmentIntensity=.5;pm.dispose();
scene.fog=new Fog(PAPER,55,110);
const cam=new PerspectiveCamera(34,1,2.5,170);

/* cahaya */
const sun=new DirectionalLight(0xffe9d0,3);sun.position.set(-9,15,10);sun.castShadow=true;
const SM=small?1536:3072;sun.shadow.mapSize.set(SM,SM);sun.shadow.radius=5;sun.shadow.bias=-.0003;sun.shadow.normalBias=.02;
Object.assign(sun.shadow.camera,{left:-15,right:15,top:15,bottom:-15,near:2,far:60});scene.add(sun);
const hemi=new HemisphereLight(0xc9d6de,0x1a1c1b,.8);scene.add(hemi);
const warm1=new PointLight(0xffa862,0,18,1.6),warm2=new PointLight(0xffa862,0,18,1.6);
warm1.position.set(-1.2,1.8,3.6);warm2.position.set(3.4,4.2,3.2);scene.add(warm1,warm2);

/* tekstur kecil buatan kode */
function tex(fn,size=256,rep=[1,1]){const c=document.createElement('canvas');c.width=c.height=size;fn(c.getContext('2d'),size);
  const t=new CanvasTexture(c);t.wrapS=t.wrapT=RepeatWrapping;t.repeat.set(rep[0],rep[1]);t.colorSpace=SRGBColorSpace;t.anisotropy=4;return t}
const rnd=(()=>{let s=7;return()=>(s=(s*16807)%2147483647)/2147483647})();
const woodTex=tex((g,n)=>{g.fillStyle='#b8793e';g.fillRect(0,0,n,n);for(let i=0;i<70;i++){const x=rnd()*n,w=1+rnd()*3;g.fillStyle=`rgba(${rnd()>.5?'60,30,10':'230,170,110'},${.08+rnd()*.14})`;g.fillRect(x,0,w,n)}});
const woodTexD=tex((g,n)=>{g.fillStyle='#8c5a2e';g.fillRect(0,0,n,n);for(let i=0;i<70;i++){const x=rnd()*n,w=1+rnd()*3;g.fillStyle=`rgba(${rnd()>.5?'30,15,5':'200,140,90'},${.08+rnd()*.14})`;g.fillRect(x,0,w,n)}});
const noiseTex=(base,amt)=>tex((g,n)=>{g.fillStyle=base;g.fillRect(0,0,n,n);for(let i=0;i<2600;i++){const v=rnd()>.5?255:0;g.fillStyle=`rgba(${v},${v},${v},${rnd()*amt})`;g.fillRect(rnd()*n,rnd()*n,1+rnd()*2,1+rnd()*2)}},256,[3,3]);

/* bahan */
const mat=(c,o={})=>new MeshStandardMaterial(Object.assign({color:c,roughness:.85,metalness:0},o));
const nb=noiseTex('#808080',.5),plaster=mat(0xffffff,{map:noiseTex('#d9d5cb',.07),bumpMap:nb,bumpScale:.6,roughness:.96}),plaster2=mat(0xffffff,{map:noiseTex('#b9b5ab',.08),bumpMap:nb,bumpScale:.6,roughness:.96}),
  conc=mat(0xffffff,{map:noiseTex('#8a8c87',.12),bumpMap:nb,bumpScale:1,roughness:.97}),wood=mat(0xffffff,{map:woodTex,roughness:.6}),wood2=mat(0xffffff,{map:woodTexD,roughness:.6}),
  terra=mat(0xf25c1f,{roughness:.7}),dark=mat(0x0a0b0a,{roughness:.4,metalness:.4}),
  glass=new MeshPhysicalMaterial({color:0x6f8ea0,roughness:.06,metalness:.6,clearcoat:1,clearcoatRoughness:.05,envMapIntensity:1.5,emissive:0xffa35a,emissiveIntensity:0}),
  water=new MeshStandardMaterial({color:0x3f9db4,roughness:.08,metalness:.1,emissive:0x2fb5d0,emissiveIntensity:0}),
  leaf=mat(0x55734f,{roughness:1}),leaf2=mat(0x7b9670,{roughness:1}),lawn=mat(0x1d201e,{roughness:1}),
  lamp=new MeshStandardMaterial({color:0xffd9a8,emissive:0xffa35a,emissiveIntensity:0});
lawn.polygonOffset=true;lawn.polygonOffsetFactor=2;lawn.polygonOffsetUnits=2;conc.polygonOffset=true;conc.polygonOffsetFactor=1;conc.polygonOffsetUnits=1;
const lineMat=new LineBasicMaterial({color:0xffffff,transparent:true,opacity:.28});

/* bagian yang naik bertahap */
const parts=[];
function part(m,t0,t1,type,o={}){m.userData={t0,t1,type,by:m.position.y,bx:m.position.x,o};parts.push(m);return m}
function B(w,h,d,m,x,y,z){const r=Math.min(.045,Math.min(w,h,d)/2.6);const g=new RoundedBoxGeometry(w,h,d,2,r);g.translate(0,h/2,0);const b=new Mesh(g,m);b.position.set(x,y,z);b.castShadow=true;b.receiveShadow=true;return b}
const site=new Group();scene.add(site);
const A=(m,t0,t1,type,o)=>{site.add(part(m,t0,t1,type,o));return m};

A(B(17,.2,13,lawn,0,-.2,0),0,.06,'grow');
A(B(9.2,.12,6.4,conc,0,0,0),.02,.09,'grow');
A(B(16,.6,.15,conc,0,0,-5.7),.04,.12,'grow');
A(B(7,2.5,4.2,plaster,-.4,.12,0),.08,.26,'grow');
A(B(.5,3.2,4.4,terra,-4.2,.12,-.2,1),.12,.28,'grow');
A(B(2.4,2.5,4.28,wood,3.1,.12,-.02),.16,.32,'grow');
A(B(8.0,.16,5.2,plaster2,-.2,2.62,.55,1),.3,.4,'drop',{dy:5});
A(B(6.6,2.4,3.8,plaster,1.2,2.78,-.1,1),.38,.54,'grow');
A(B(6.8,.18,4.2,plaster2,1.2,5.18,-.1,1),.52,.6,'drop',{dy:6});
A(B(5.4,.14,1.7,conc,-.6,0,4.2),.7,.76,'grow');
A(B(4.8,.1,1.2,water,-.6,.06,4.2),.76,.84,'grow');
/* tangga, pintu, perabot luar */
A(B(1.7,.15,.8,conc,1.5,0,2.55),.66,.72,'grow');A(B(1.4,.12,.5,conc,1.5,.15,2.35),.68,.74,'grow');
A(B(.9,2.0,.08,dark,1.5,.24,2.13),.68,.76,'grow');A(B(.05,.35,.05,terra,1.15,1.0,2.19),.72,.78,'grow');
[[3.3,3.7],[4.2,3.7]].forEach((a,i)=>{A(B(.7,.16,1.7,plaster,a[0]+.3*i,0,a[1]+.5),.78+i*.02,.84+i*.02,'drop',{dy:2});A(B(.7,.5,.12,plaster,a[0]+.3*i,.16,a[1]-.32),.8+i*.02,.86+i*.02,'drop',{dy:2})});
[[-2.8,3.0],[4.9,1.6]].forEach((a,i)=>{A(B(.9,.5,.5,conc,a[0],0,a[1]),.74,.8,'grow');const g=new Group();const k=new Mesh(new IcosahedronGeometry(.42,2),leaf2);k.position.y=.95;k.castShadow=true;g.add(k);g.position.set(a[0],0,a[1]);A(g,.78,.86,'pop')});
[[-5,2.6],[5.6,3.0],[.2,5.7]].forEach((a,i)=>{const g=new Group();const p=new Mesh(new CylinderGeometry(.04,.05,1.1,10),dark);p.position.y=.55;p.castShadow=true;g.add(p);const s=new Mesh(new SphereGeometry(.13,14,12),lamp);s.position.y=1.2;g.add(s);g.position.set(a[0],0,a[1]);A(g,.86+i*.02,.93+i*.02,'pop')});
/* kaca + rangka */
function win(w,h,x,y,z,t0,mul){
  A(B(w,h,.05,glass,x,y,z),t0,t0+.08,'grow');
  const f=.05;[[w+.1,f,.09,x,y-f,z],[w+.1,f,.09,x,y+h,z],[f,h,.09,x-w/2,y,z],[f,h,.09,x+w/2,y,z],[f*.7,h,.08,x,y,z],[w,.03,.07,x,y+h*.5,z]]
   .forEach(a=>A(B(a[0],a[1],a[2],dark,a[3],a[4],a[5]),t0+.02,t0+.1,'grow'))}
win(4.2,2.1,-1.2,.3,2.12,.6);win(3.6,1.7,-.4,3.2,1.84,.66);
/* kisi kayu jatuh satu per satu */
function slats(w,h,x,y,z,n,m,t0){for(let i=0;i<n;i++){const tt=(i+.5)/n;A(B(.05,h,.14,m,x-w/2+tt*w,y,z),t0+i*.008,t0+i*.008+.07,'drop',{dy:4})}}
slats(2.4,2.5,3.1,.12,2.14,16,wood2,.7);slats(2.2,2.0,3.2,2.98,1.84,12,wood,.74);
/* pohon muncul memantul */
function tree(x,z,s,c,t0){const g=new Group();
  const t=new Mesh(new CylinderGeometry(.06*s,.09*s,1.1*s,10),wood2);t.position.y=.55*s;t.castShadow=true;g.add(t);
  const k=new Mesh(new IcosahedronGeometry(.7*s,3),c);k.position.y=1.5*s;k.scale.set(1,1.15,.95);k.rotation.y=x;k.castShadow=true;g.add(k);
  const k2=new Mesh(new IcosahedronGeometry(.45*s,2),c===leaf?leaf2:leaf);k2.position.set(.35*s,1.15*s,.2*s);k2.castShadow=true;g.add(k2);
  g.position.set(x,0,z);A(g,t0,t0+.09,'pop')}
[[-5.6,3.5,1.1,leaf],[5.8,3.6,.9,leaf2],[6.2,-3.2,1.2,leaf],[-6.2,-3.6,1.3,leaf2],[-3.5,4.8,.8,leaf],[-6.6,1.2,.9,leaf2],[6.8,.4,1.0,leaf]]
  .forEach((a,i)=>tree(a[0],a[1],a[2],a[3],.84+i*.018));

/* garis gambar kerja (denah) + kisi */
const plan=new Group();scene.add(plan);
const planMat=new LineBasicMaterial({color:0xf25c1f,transparent:true,opacity:1});
[[-.4,0,7,4.2],[3.1,0,2.4,4.2],[1.2,-.1,6.6,3.8],[-4.2,-.2,.5,4.4],[-.6,4.2,5.4,1.7],[0,0,9.2,6.4]].forEach(r=>{
  const [x,z,w,d]=r,g=new BufferGeometry();
  g.setAttribute('position',new Float32BufferAttribute([x-w/2,.03,z-d/2,x+w/2,.03,z-d/2,x+w/2,.03,z+d/2,x-w/2,.03,z+d/2],3));
  plan.add(new LineLoop(g,planMat))});
const grid=new GridHelper(26,26,0xffffff,0xffffff);grid.position.y=.02;grid.material.transparent=true;grid.material.opacity=.12;scene.add(grid);
const floor=new Mesh(new PlaneGeometry(120,120),new ShadowMaterial({opacity:.5}));floor.rotation.x=-Math.PI/2;floor.position.y=-.2;floor.receiveShadow=true;scene.add(floor);

/* state */
let T=-1,active=true,W=1,H=1,px=0,pxs=0,ready=false,pr=1,ema=16,frames=0,lastMove=0,last=0;
const sunA=new Color(0xffe9d0),sunB=new Color(0xffad70),tmp=new Color();
function apply(t){
  for(const m of parts){const u=m.userData,p=cl((t-u.t0)/(u.t1-u.t0));
    if(u.type==='grow'){m.scale.y=Math.max(eo(p),.0001);m.visible=p>0}
    else if(u.type==='drop'){m.position.y=u.by+(1-eo(p))*u.o.dy;m.visible=p>0}
    else if(u.type==='pop'){const s=Math.max(sm(p),.0001);m.scale.setScalar(s);m.visible=p>0}}
  planMat.opacity=1-cl((t-.24)/.22);plan.visible=planMat.opacity>.01;
  grid.material.opacity=.12-.07*cl((t-.3)/.5);
  lineMat.opacity=.08+.2*(1-cl((t-.6)/.4));
  /* senja: lampu menyala di akhir */
  const g=sm(cl((t-.86)/.13));
  glass.emissiveIntensity=g*.9;water.emissiveIntensity=g*.9;lamp.emissiveIntensity=g*2.2;
  warm1.intensity=g*(small?14:22);warm2.intensity=g*(small?10:16);
  tmp.copy(sunA).lerp(sunB,g);sun.color.copy(tmp);sun.intensity=3-g*1.15;hemi.intensity=.8-g*.3;
  renderer.shadowMap.needsUpdate=true;
}
const tgt={x:0,y:0,z:.5};
function camera(t,time){
  const m=W/H<.8,e=sm(t),o=sm(cl(t/.2)),
    az=MathUtils.degToRad(MathUtils.lerp(-70,41,eo(t))+Math.sin(time*.22)*1.1+pxs*3.5),
    el=MathUtils.degToRad(MathUtils.lerp(22,64,o)+(MathUtils.lerp(0,-41,sm(cl((t-.2)/.8))))),
    r0=m?13:10,r1=m?54:38,r2=m?38:27.5,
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
