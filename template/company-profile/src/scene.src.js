// Adegan 3D scroll untuk demo Company Profile: menara dibangun lantai demi lantai. Dibundel dengan esbuild (three.js) menjadi scene.js
import {WebGLRenderer,Scene,PerspectiveCamera,DirectionalLight,HemisphereLight,PointLight,Group,Mesh,MeshStandardMaterial,MeshBasicMaterial,CylinderGeometry,SphereGeometry,IcosahedronGeometry,PlaneGeometry,ShadowMaterial,LineBasicMaterial,GridHelper,BufferGeometry,Float32BufferAttribute,LineLoop,PCFSoftShadowMap,ACESFilmicToneMapping,MathUtils,Color,PMREMGenerator,CanvasTexture,RepeatWrapping,SRGBColorSpace,Fog,BackSide,DoubleSide,Sprite,SpriteMaterial,AdditiveBlending,Shape,Path,ShapeGeometry} from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

const canvas=document.getElementById('gl'),root=document.querySelector('.scene');
const small=matchMedia('(max-width:899px)').matches;
const cl=x=>Math.min(1,Math.max(0,x)),eo=x=>1-Math.pow(1-x,3),sm=x=>x*x*(3-2*x);
const PAPER=0x0F1110;
const renderer=new WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'});
renderer.setClearColor(PAPER,1);
renderer.shadowMap.enabled=true;renderer.shadowMap.type=PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;
renderer.toneMapping=ACESFilmicToneMapping;renderer.toneMappingExposure=1.1;let beat=0,shadowDirty=true,lastSt=-1,nextFl=0,flOn=1,flOn2=1;
const scene=new Scene();scene.fog=new Fog(PAPER,45,115);
const cam=new PerspectiveCamera(34,1,2.5,190);

/* langit senja untuk pantulan kaca */
(function(){
  const c=document.createElement('canvas');c.width=8;c.height=256;const g=c.getContext('2d'),gr=g.createLinearGradient(0,0,0,256);
  gr.addColorStop(0,'#0a1630');gr.addColorStop(.4,'#1f3a5e');gr.addColorStop(.58,'#b97c5e');gr.addColorStop(.66,'#c4552b');gr.addColorStop(.72,'#141211');gr.addColorStop(1,'#0a0a0a');
  g.fillStyle=gr;g.fillRect(0,0,8,256);
  const t=new CanvasTexture(c);t.colorSpace=SRGBColorSpace;
  const e=new Scene();e.add(new Mesh(new SphereGeometry(50,24,16),new MeshBasicMaterial({map:t,side:BackSide})));
  const soft=new Mesh(new PlaneGeometry(30,10),new MeshBasicMaterial({color:0xfff1dc,side:DoubleSide}));soft.position.set(-22,22,20);soft.lookAt(0,0,0);soft.material.color.multiplyScalar(4);e.add(soft);
  const pm=new PMREMGenerator(renderer);scene.environment=pm.fromScene(e,.02).texture;scene.environmentIntensity=.9;pm.dispose();
})();

/* cahaya */
const sun=new DirectionalLight(0xffdcb4,3.2);sun.position.set(-12,16,13);sun.castShadow=true;
const SM=small?1536:3072;sun.shadow.mapSize.set(SM,SM);sun.shadow.radius=5;sun.shadow.bias=-.0003;sun.shadow.normalBias=.03;
Object.assign(sun.shadow.camera,{left:-22,right:22,top:22,bottom:-22,near:2,far:80});scene.add(sun);
const hemi=new HemisphereLight(0xb6c9dc,0x171818,.65);scene.add(hemi);
const warm1=new PointLight(0xffa862,0,22,1.5),warm2=new PointLight(0xffa862,0,20,1.5);
warm1.position.set(0,1.6,6.2);warm2.position.set(-5,1.5,-1);scene.add(warm1,warm2);

/* tekstur buatan kode */
const rnd=(()=>{let s=23;return()=>(s=(s*16807)%2147483647)/2147483647})();
function cv(w,h,fn){const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);return c}
function tx(c,rep,srgb=true){const t=new CanvasTexture(c);t.wrapS=t.wrapT=RepeatWrapping;t.repeat.set(rep[0],rep[1]);if(srgb)t.colorSpace=SRGBColorSpace;t.anisotropy=8;return t}
const grain=(g,n,k,a)=>{for(let i=0;i<k;i++){const v=rnd()>.5?255:0;g.fillStyle=`rgba(${v},${v},${v},${rnd()*a})`;g.fillRect(rnd()*n,rnd()*n,1+rnd()*2,1+rnd()*2)}};
const concC=cv(512,512,(g,n)=>{g.fillStyle='#b9b8b2';g.fillRect(0,0,n,n);grain(g,n,9000,.1)}),concBump=cv(512,512,(g,n)=>{g.fillStyle='#808080';g.fillRect(0,0,n,n);grain(g,n,12000,.5)});
const paveC=cv(512,512,(g,n)=>{g.fillStyle='#9a9a95';g.fillRect(0,0,n,n);grain(g,n,9000,.1);g.fillStyle='rgba(20,20,18,.7)';g.fillRect(0,0,n,3);g.fillRect(0,0,3,n);g.fillRect(0,n/2-1,n,3);g.fillRect(n/2-1,0,3,n)});
const paveB=cv(512,512,(g,n)=>{g.fillStyle='#a0a0a0';g.fillRect(0,0,n,n);g.fillStyle='#000';g.fillRect(0,0,n,4);g.fillRect(0,0,4,n);g.fillRect(0,n/2-2,n,4);g.fillRect(n/2-2,0,4,n);grain(g,n,6000,.3)});
const asphC=cv(512,512,(g,n)=>{g.fillStyle='#3b3e41';g.fillRect(0,0,n,n);grain(g,n,14000,.12)});

/* kaca gedung: pola jendela acak, sebagian menyala */
function glassTex(cols,rows,lit,w=256,h=64,dim=1){
  const cell=[w/cols,h/rows],col=cv(w,h,(g)=>{g.fillStyle='#0d1824';g.fillRect(0,0,w,h)}),em=cv(w,h,(g)=>{g.fillStyle='#000';g.fillRect(0,0,w,h)});
  const gc=col.getContext('2d'),ge=em.getContext('2d');
  for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){const x=c*cell[0]+1.5,y=r*cell[1]+1.5,ww=cell[0]-3,hh=cell[1]-3;
    const gr=gc.createLinearGradient(0,y,0,y+hh);gr.addColorStop(0,dim<1?'#1c3246':'#35607f');gr.addColorStop(1,dim<1?'#101f2d':'#1d3a52');gc.fillStyle=gr;gc.fillRect(x,y,ww,hh);
    if(rnd()<lit){const k=.55+rnd()*.45;ge.fillStyle=`rgb(${255*k|0},${190*k|0},${120*k|0})`;ge.fillRect(x,y,ww,hh)}}
  return [col,em]}
const winMul=[];
function winMat(cols,rows,lit,rep=[1,1],w,h,dim){const [c,e]=glassTex(cols,rows,lit,w,h,dim);
  const m=new MeshStandardMaterial({map:tx(c,rep),emissiveMap:tx(e,rep),emissive:0xffffff,emissiveIntensity:.08,color:0xffffff,metalness:.85,roughness:.14,envMapIntensity:1.9});winMul.push(m);return m}

/* tekstur genangan air: bagian gelap = genangan (lebih bening, memantul) */
const mkBlobs=(n,r0,r1)=>{const a=[];for(let i=0;i<n;i++)a.push([rnd()*512,rnd()*512,r0+rnd()*(r1-r0),.6+rnd()*.9]);return a};
const blobsP=mkBlobs(12,16,40),blobsA=mkBlobs(24,10,30);
function puddleCv(bl,base,wet){return cv(512,512,(g,n)=>{g.fillStyle=base;g.fillRect(0,0,n,n);bl.forEach(b=>{[[0,0],[n,0],[0,n],[-n,0],[0,-n]].forEach(o=>{g.save();g.translate(b[0]+o[0],b[1]+o[1]);g.scale(1,b[3]);const gr=g.createRadialGradient(0,0,0,0,0,b[2]);gr.addColorStop(0,wet);gr.addColorStop(.3,wet);gr.addColorStop(1,base);g.fillStyle=gr;g.beginPath();g.arc(0,0,b[2],0,7);g.fill();g.restore()})})})}
const puAlphaP=puddleCv(blobsP,'#ffffff','#8c8c8c'),puRoughP=puddleCv(blobsP,'#9a9a9a','#0c0c0c'),puAlphaA=puddleCv(blobsA,'#ffffff','#a8a8a8'),puRoughA=puddleCv(blobsA,'#9a9a9a','#101010');
const glowC=cv(128,128,(g)=>{const gr=g.createRadialGradient(64,64,0,64,64,64);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.25,'rgba(255,255,255,.45)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,128,128)});
const glowT=(()=>{const t=new CanvasTexture(glowC);t.colorSpace=SRGBColorSpace;return t})();
const glows=[];let lampFG=null;
function glow(col,size,k,parent,x,y,z){const m=new SpriteMaterial({map:glowT,color:col,blending:AdditiveBlending,transparent:true,depthWrite:false,opacity:0,fog:false});const sp=new Sprite(m);sp.scale.set(size,size,1);sp.position.set(x,y,z);parent.add(sp);glows.push([m,k]);return sp}
function pool(parent,x,z,size,k){const m=new MeshBasicMaterial({map:glowT,color:0xffa35a,blending:AdditiveBlending,transparent:true,depthWrite:false,opacity:0});const p=new Mesh(new PlaneGeometry(size,size),m);p.rotation.x=-Math.PI/2;p.position.set(x,.03,z);parent.add(p);glows.push([m,k])}

/* bahan */
const mat=(c,o={})=>new MeshStandardMaterial(Object.assign({color:c,roughness:.85,metalness:0},o));
const conc=mat(0xffffff,{map:tx(concC,[2,2]),bumpMap:tx(concBump,[2,2],false),bumpScale:.6,roughness:.93}),
  slabM=mat(0xe9e7e1,{roughness:.8}),dark=mat(0x2a2c2d,{roughness:.85,bumpMap:tx(concBump,[2,2],false),bumpScale:.5}),
  pave=mat(0xffffff,{map:tx(paveC,[3,3]),bumpMap:tx(paveB,[3,3],false),bumpScale:1.4,roughness:.92}),
  asph=new MeshStandardMaterial({map:tx(asphC,[.12,.12]),alphaMap:tx(puAlphaA,[.05,.05],false),roughnessMap:tx(puRoughA,[.05,.05],false),roughness:1,metalness:.1,envMapIntensity:1.5,transparent:true}),
  plazaM=new MeshStandardMaterial({map:tx(paveC,[3,3]),bumpMap:tx(paveB,[3,3],false),bumpScale:1.2,alphaMap:tx(puAlphaP,[1,1],false),roughnessMap:tx(puRoughP,[1,1],false),roughness:1,metalness:.1,envMapIntensity:1.6,transparent:true}),
  metal=mat(0x17191b,{roughness:.35,metalness:.85}),terra=mat(0xf25c1f,{roughness:.55}),
  leaf=mat(0x4d6a47,{roughness:1}),leaf2=mat(0x6f8b63,{roughness:1}),leaf3=mat(0x39523a,{roughness:1}),
  lamp=new MeshStandardMaterial({color:0xffd9a8,emissive:0xffa35a,emissiveIntensity:0}),lampF=new MeshStandardMaterial({color:0xffd9a8,emissive:0xffa35a,emissiveIntensity:0}),neon=new MeshStandardMaterial({color:0xffd9a8,emissive:0xff8a3d,emissiveIntensity:0}),
  beacon=new MeshStandardMaterial({color:0xff3b30,emissive:0xff2a20,emissiveIntensity:0}),
  headM=new MeshStandardMaterial({color:0xfff2dc,emissive:0xfff0d0,emissiveIntensity:0}),tailM=new MeshStandardMaterial({color:0xff3b30,emissive:0xff2a20,emissiveIntensity:0}),
  mark=new MeshStandardMaterial({map:tx(cv(256,16,(g,w,h)=>{g.clearRect(0,0,w,h);g.fillStyle='#e8e4da';g.fillRect(0,4,w*.5,8)}),[12,1]),transparent:true,roughness:.5,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3,depthWrite:false}),
  curb=mat(0x5b5e5f,{roughness:.9}),
  carA=mat(0x1a1d22,{roughness:.3,metalness:.7}),carB=mat(0x8a2b1c,{roughness:.3,metalness:.7}),carC=mat(0xc9ccd0,{roughness:.3,metalness:.7});
[asph,plazaM].forEach(m=>{m.polygonOffset=true;m.polygonOffsetFactor=2;m.polygonOffsetUnits=2});

/* bagian yang naik bertahap */
const parts=[];
function part(m,t0,t1,type,o={}){m.userData={t0,t1,type,by:m.position.y,o};parts.push(m);return m}
function B(w,h,d,m,x,y,z,r){const rr=r??Math.min(.03,Math.min(w,h,d)/2.6);const g=new RoundedBoxGeometry(w,h,d,2,rr);g.translate(0,h/2,0);const b=new Mesh(g,m);b.position.set(x,y,z);b.castShadow=true;b.receiveShadow=true;return b}
const site=new Group();scene.add(site);
const A=(m,t0,t1,type,o)=>{site.add(part(m,t0,t1,type,o));return m};

/* tapak */
{const sh=new Shape();sh.moveTo(-75,-75);sh.lineTo(75,-75);sh.lineTo(75,75);sh.lineTo(-75,75);sh.lineTo(-75,-75);
 const hp=new Path();hp.moveTo(-6.4,-7.6);hp.lineTo(-6.4,5.2);hp.lineTo(6.4,5.2);hp.lineTo(6.4,-7.6);hp.lineTo(-6.4,-7.6);sh.holes.push(hp);
 const ag=new ShapeGeometry(sh);ag.rotateX(-Math.PI/2);const am=new Mesh(ag,asph);am.receiveShadow=true;am.position.y=0;A(am,0,.05,'pop');
 const pg=new Mesh(new PlaneGeometry(13,13),plazaM);pg.rotation.x=-Math.PI/2;pg.position.set(0,.1,-1.2);pg.receiveShadow=true;A(pg,.03,.1,'pop')}
/* bangunan sekitar */
const cityMats=[[6,14],[5,16],[7,12],[4,18]];
for(let i=0;i<16;i++){const a=i/16*Math.PI*2+rnd()*.3,R=11+rnd()*7,w=1.6+rnd()*1.8,d=1.6+rnd()*1.8,h=2.5+rnd()*5.5;
  const x=Math.cos(a)*R,z=Math.sin(a)*R;if((z>4&&Math.abs(x)<7)||(x<-4&&z>-2)||(x>8&&z>3))continue;
  const cm=cityMats[i%4],m=winMat(cm[0],cm[1],.3,[1,Math.max(1,h/5)],128,256,.5);
  A(B(w,h,d,m,x,0,z,.03),.02+rnd()*.14,.22+rnd()*.16,'grow')}
/* podium */
A(B(9,1.3,7,dark,0,0,0,.04),.08,.18,'grow');
A(B(8.2,.85,.06,winMat(14,3,.4,[1,1],256,96),0,.22,3.54,.01),.16,.22,'grow');
A(B(3,.07,1.7,metal,0,1.05,4.3,.01),.2,.26,'drop',{dy:3});[-1.3,1.3].forEach(x=>A(B(.07,1.05,.07,metal,x,0,5.05,.01),.22,.27,'grow'));
A(B(3,.05,.05,neon,0,1.02,5.14,.01),.24,.28,'grow');glow(0xff9a50,3.2,.5,site,0,.7,5.2);pool(site,0,4.6,7,.6);
/* inti beton dan lantai */
const FH=.5,NF=22,Y0=1.3;
A(B(1.7,FH*NF+.2,1.7,conc,0,Y0,0,.02),.12,.5,'grow');
for(let i=0;i<NF;i++){const w=i<16?4.4:3.5,t0=.14+i*.02;
  A(B(w+.14,.07,w+.14,slabM,0,Y0+i*FH,0,.01),t0,t0+.025,'grow');
  A(B(w,FH-.08,w,winMat(12,1,.32,[1,1],256,40),0,Y0+i*FH+.07,0,.01),t0+.015,t0+.04,'grow')}
/* mahkota + antena */
const top=Y0+NF*FH;
A(B(3.6,.14,3.6,slabM,0,top,0,.01),.58,.62,'grow');
A(B(1.6,.7,1.6,dark,-.5,top+.14,.3,.02),.6,.66,'grow');A(B(.9,.5,.9,conc,.9,top+.14,-.6,.02),.62,.68,'grow');
A(new Mesh((()=>{const g=new CylinderGeometry(.025,.05,2.2,8);g.translate(0,1.1,0);return g})(),metal).translateY(top+.14).translateX(.2),.64,.72,'grow');
const bm=new Mesh(new SphereGeometry(.09,14,12),beacon);bm.position.set(.2,top+2.42,0);A(bm,.7,.74,'pop');glow(0xff3b30,1.2,1,site,.2,top+2.42,0);
/* crane */
const crane=new Group(),cr=new Group();cr.position.set(-5.2,0,-4.2);
const mast=B(.26,15.5,.26,terra,0,0,0,.02);cr.add(mast);
crane.position.y=15.5;cr.add(crane);
crane.add(B(10,.24,.34,terra,1.6,0,0,.02));crane.add(B(3.2,.24,.34,terra,-4.2,0,0,.02));crane.add(B(.7,.7,.7,conc,-5.4,-.7,0,.02));crane.add(B(.5,.55,.5,metal,.3,-.55,0,.02));
const cab=new Mesh(new CylinderGeometry(.012,.012,6,6),metal);cab.position.set(5.2,-3,0);crane.add(cab);crane.add(B(.22,.22,.22,terra,5.2,-6.1,0,.02));
const mp=new Mesh(new CylinderGeometry(.01,.01,2.2,6),metal);mp.position.set(.2,1.1,0);crane.add(mp);
const apex=new Mesh(new CylinderGeometry(.02,.02,1.4,6),terra);apex.position.set(0,.8,0);crane.add(apex);
cr.children.forEach(c=>{c.castShadow=true});
A(cr,.04,.16,'pop');
parts[parts.length-1].userData.out=[.74,.86];
/* jalan: trotoar, marka, zebra cross, mobil lewat */
const RH=9.4,RC=-1.2;
[[0,RC+7.1,15.2,1.2],[0,RC-7.1,15.2,1.2],[7.1,RC,1.2,13.0],[-7.1,RC,1.2,13.0]].forEach((q,i)=>A(B(q[2],.12,q[3],curb,q[0],0,q[1],.02),.06+i*.01,.14+i*.01,'grow'));
[[0,RC+RH,2*RH,1],[0,RC-RH,2*RH,1],[RH,RC,1,2*RH],[-RH,RC,1,2*RH]].forEach((q,i)=>{const mk=new Mesh(new PlaneGeometry(q[2]>q[3]?q[2]:.2,q[2]>q[3]?.2:q[3]),mark);mk.material=mark;mk.rotation.x=-Math.PI/2;mk.position.set(q[0],.03,q[1]);mk.receiveShadow=true;A(mk,.08,.16,'pop')});
for(let i=0;i<8;i++)A(B(.2,.02,1.5,carC,-1.6+i*.46,.02,RC+RH-.75,.005),.1,.16,'grow');
const cars=[],carMats=[carA,carB,carC,carA,carC];
for(let i=0;i<5;i++){const g=new Group(),cm=carMats[i];
  const b=B(.42,.2,.95,cm,0,.05,0,.05);g.add(b);const c=B(.36,.17,.5,carA,0,.25,-.08,.05);g.add(c);
  [-.14,.14].forEach(x=>{const h=B(.09,.05,.03,headM,x,.13,.49,.01);g.add(h);const t2=B(.09,.05,.03,tailM,x,.13,-.49,.01);g.add(t2)});
  glow(0xfff0d0,.9,.8,g,0,.16,.7);glow(0xff3020,.6,.7,g,0,.16,-.6);
  g.visible=false;scene.add(g);cars.push(g)}
/* plaza: lampu dan pohon */
[[-5.6,5.6],[5.6,5.6],[-5.6,-3.6],[5.6,-3.6],[-6,1],[6,1]].forEach((a,i)=>{const g=new Group();const p=new Mesh(new CylinderGeometry(.035,.05,1.5,10),metal);p.position.y=.75;p.castShadow=true;g.add(p);const s=new Mesh(new SphereGeometry(.12,14,12),i===3?lampF:lamp);s.position.y=1.6;g.add(s);{const sp=glow(0xffb070,1.5,.9,g,0,1.6,0);if(i===3)lampFG=sp.material}pool(g,0,0,5.2,.55);g.position.set(a[0],.12,a[1]);A(g,.78+i*.015,.86+i*.015,'pop')});
function tree(x,z,sc,c,t0){const g=new Group();
  const t=new Mesh(new CylinderGeometry(.06*sc,.1*sc,1.2*sc,10),metal);t.position.y=.6*sc;t.castShadow=true;g.add(t);
  [[0,1.7,0,.78],[.38,1.3,.2,.48],[-.35,1.35,-.18,.42]].forEach((q,k)=>{const m=new Mesh(new IcosahedronGeometry(q[3]*sc,3),k%2?leaf2:c);m.position.set(q[0]*sc,q[1]*sc,q[2]*sc);m.scale.set(1,1.12,.96);m.rotation.y=x+k;m.castShadow=true;g.add(m)});
  g.position.set(x,.12,z);A(g,t0,t0+.08,'pop')}
[[-4.6,5.8],[4.6,5.8],[-6.2,3.2],[6.2,3.2],[-6.2,-1.6],[6.2,-1.6],[-3,-5.6],[3,-5.6]].forEach((a,i)=>tree(a[0],a[1],.85+(i%3)*.15,i%2?leaf:leaf3,.76+i*.012));

/* pantulan di genangan: salinan terbalik di bawah tanah (tanpa bayangan) */
const mir=new Group();mir.scale.y=-1;scene.add(mir);const mirs=[];
parts.forEach(p=>{const skip=p.material&&(p.material===asph||p.material===plazaM);
  if(skip||p.userData.t0<0)return;
  if(small&&p.material&&winMul.includes(p.material)&&p.position.length()>9)return;
  const c=p.clone();c.traverse(o=>{o.castShadow=false;o.receiveShadow=false});mir.add(c);mirs.push([p,c])});
function syncMir(){for(let i=0;i<mirs.length;i++){const p=mirs[i][0],c=mirs[i][1];c.position.copy(p.position);c.scale.copy(p.scale);c.visible=p.visible;c.rotation.copy(p.rotation)}}

/* garis gambar kerja (denah) + kisi */
const plan=new Group();scene.add(plan);
const planMat=new LineBasicMaterial({color:0xf25c1f,transparent:true,opacity:1});
[[0,0,4.4,4.4],[0,0,9,7],[0,1.2,13,13],[-5.2,-4.2,1.2,1.2]].forEach(r=>{
  const [x,z,w,d]=r,g=new BufferGeometry();
  g.setAttribute('position',new Float32BufferAttribute([x-w/2,.03,z-d/2,x+w/2,.03,z-d/2,x+w/2,.03,z+d/2,x-w/2,.03,z+d/2],3));
  plan.add(new LineLoop(g,planMat))});
const grid=new GridHelper(34,34,0xffffff,0xffffff);grid.position.y=.02;grid.material.transparent=true;grid.material.opacity=.1;scene.add(grid);

/* keyframe waktu */
const KEYS=[[0,0xffc79a,1.9,-62,16,.5,.8,0x2b3a4c],[.4,0xfff1de,3.8,-12,62,.9,1.3,0x4a6684],[.7,0xffa463,3,58,11,.6,.9,0x3a2a2a],[.9,0x86a6e0,.75,40,34,.22,.5,0x0f1110]].map(k=>({t:k[0],col:new Color(k[1]),i:k[2],az:MathUtils.degToRad(k[3]),el:MathUtils.degToRad(k[4]),h:k[5],env:k[6],sky:new Color(k[7])}));
const _k={col:new Color(),sky:new Color(),i:0,az:0,el:0,h:0,env:0};
function ToD(t){let a=KEYS[0],b=KEYS[0];for(let i=0;i<KEYS.length;i++){if(t>=KEYS[i].t){a=KEYS[i];b=KEYS[Math.min(i+1,KEYS.length-1)]}}
  const f=a===b?0:sm(cl((t-a.t)/(b.t-a.t)));
  _k.col.copy(a.col).lerp(b.col,f);_k.sky.copy(a.sky).lerp(b.sky,f);
  _k.i=MathUtils.lerp(a.i,b.i,f);_k.az=MathUtils.lerp(a.az,b.az,f);_k.el=MathUtils.lerp(a.el,b.el,f);_k.h=MathUtils.lerp(a.h,b.h,f);_k.env=MathUtils.lerp(a.env,b.env,f);return _k}

/* state */
let T=-1,active=true,W=1,H=1,px=0,pxs=0,ready=false,pr=1,ema=16,frames=0,lastMove=0,last=0;
const sunA=new Color(0xffdcb4),sunB=new Color(0x86a6e0),tmp=new Color();
function apply(t){
  for(const m of parts){const u=m.userData,p=cl((t-u.t0)/(u.t1-u.t0));
    if(u.type==='grow'){m.scale.y=Math.max(eo(p),.0001);m.visible=p>0}
    else if(u.type==='drop'){m.position.y=u.by+(1-eo(p))*u.o.dy;m.visible=p>0}
    else if(u.type==='pop'){let s=sm(p);if(u.out){s*=1-sm(cl((t-u.out[0])/(u.out[1]-u.out[0])))}s=Math.max(s,.0001);m.scale.setScalar(s);m.visible=p>0&&s>.001}}
  planMat.opacity=1-cl((t-.24)/.22);plan.visible=planMat.opacity>.01;
  grid.material.opacity=.1-.06*cl((t-.3)/.5);
  /* senja: lampu menyala di akhir */
  const g=sm(cl((t-.8)/.16)),now=performance.now();
  const st=t<.22?0:t<.42?1:t<.62?2:t<.82?3:4;if(st!==lastSt){lastSt=st;beat=1}
  if(now>nextFl){flOn=Math.random()>.3?1:.2;flOn2=Math.random()>.5?1:.35;nextFl=now+70+Math.random()*200}
  const wi=.08+g*1.6+beat*.35*(.15+g);winMul.forEach(m=>{m.emissiveIntensity=wi});
  if(winMul[9])winMul[9].emissiveIntensity=wi*(g>.5?flOn2:1);if(winMul[31])winMul[31].emissiveIntensity=wi*(g>.5?flOn:1);
  lamp.emissiveIntensity=g*2.6+beat*.6;lampF.emissiveIntensity=g*2.6*flOn;neon.emissiveIntensity=g*3;beacon.emissiveIntensity=g*(.6+.4*Math.sin(now*.004))*3;
  glows.forEach((q,i)=>{q[0].opacity=q[1]*(g*(q[0]===lampFG?.4+.6*flOn:1)+beat*.12)});
  warm1.intensity=g*(small?10:16);warm2.intensity=g*(small?8:12);
  crane.rotation.y=now*.00012+.6;
  /* waktu: pagi -> siang -> sore -> malam mengikuti gulir */
  const k=ToD(t);sun.color.copy(k.col);sun.intensity=k.i;sun.position.set(Math.sin(k.az)*Math.cos(k.el)*22,Math.sin(k.el)*22,Math.cos(k.az)*Math.cos(k.el)*22);
  hemi.intensity=k.h;scene.environmentIntensity=k.env;renderer.setClearColor(k.sky);scene.fog.color.copy(k.sky);
  const P=8*RH,sp=now*.0026;
  cars.forEach((c,i)=>{c.visible=t>.64;if(!c.visible)return;const d=((sp+i*P/5)%P+P)%P,L=2*RH,Hc=RH-.6;let x,z,an;
    if(d<L){x=-Hc+d*Hc/RH;z=RC+Hc;an=Math.PI/2}else if(d<2*L){x=Hc;z=RC+Hc-(d-L)*Hc/RH;an=Math.PI}else if(d<3*L){x=Hc-(d-2*L)*Hc/RH;z=RC-Hc;an=-Math.PI/2}else{x=-Hc;z=RC-Hc+(d-3*L)*Hc/RH;an=0}
    c.position.set(x,.12,z);c.rotation.y=an});
  headM.emissiveIntensity=g*3;tailM.emissiveIntensity=g*3;
  renderer.toneMappingExposure=1.1+g*.1+beat*.22;
  syncMir();
  if(shadowDirty){renderer.shadowMap.needsUpdate=true;shadowDirty=false}
}
const tgt={x:0,y:0,z:0};
function camera(t,time){
  const m=W/H<.8,e=sm(t),o=sm(cl(t/.2)),u=sm(cl((t-.2)/.8)),
    az=MathUtils.degToRad(MathUtils.lerp(-70,34,eo(t))+Math.sin(time*.22)*1.7+pxs*3.5),
    el=MathUtils.degToRad(MathUtils.lerp(20,58,o)+MathUtils.lerp(0,-44,u)),
    r0=m?16:13,r1=m?62:44,r2=m?58:38,
    r=t<.2?MathUtils.lerp(r0,r1,o):MathUtils.lerp(r1,r2,u);
  tgt.y=MathUtils.lerp(.4,m?8.2:7.4,e);
  cam.position.set(r*Math.cos(el)*Math.sin(az),tgt.y+r*Math.sin(el),r*Math.cos(el)*Math.cos(az));
  cam.lookAt(0,tgt.y,0);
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
    const idle=!moving&&!recent&&beat<.02;
    if(ready&&idle){const gap=T>.8?(small?66:33):(small?1e9:33);if(now-last<gap)return}
    const dt=now-last;last=now;
    pxs+=(px-pxs)*.05;
    T+=(t-T)*.16;if(Math.abs(t-T)<.0004)T=t;
    if(moving||!ready)shadowDirty=true;beat*=.93;if(beat<.005)beat=0;
    apply(T);camera(T,(now-t0)/1000);renderer.render(scene,cam);
    if(!ready){ready=true;root.classList.add('ready');dispatchEvent(new Event('cp-ready'))}
    /* kualitas adaptif: turunkan resolusi bila terasa berat */
    if(moving&&dt>0&&dt<200){ema=ema*.92+dt*.08;if(++frames%45===0&&ema>26&&pr>1){setPR(Math.max(1,pr*.8));ema=16}}
  });
}
resize();apply(0);camera(0,0);renderer.render(scene,cam);
window.__cpSceneOk=true;loop();
