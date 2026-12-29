/* Adegan 3D demo kafe. Bangun ulang:
   npm i three esbuild && npx esbuild tools/kafe/scene.js --bundle --minify --format=iife --outfile=assets/template/kafe/kafe.js */
import * as T from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

const stage = document.getElementById('stage');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Tekstur dibuat di canvas, tanpa file gambar ---------- */
let seed = 7;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
function tex(size, draw, color = true) {
  const c = document.createElement('canvas'); c.width = c.height = size;
  draw(c.getContext('2d'), size);
  const t = new T.CanvasTexture(c);
  if (color) t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 8; t.wrapS = t.wrapT = T.RepeatWrapping;
  return t;
}
const speckle = (g, s, n, a) => { for (let i = 0; i < n; i++) { g.fillStyle = rnd() > 0.5 ? `rgba(255,255,255,${a * rnd()})` : `rgba(0,0,0,${a * rnd()})`; g.fillRect(rnd() * s, rnd() * s, 1 + rnd() * 2, 1 + rnd() * 2); } };
/* motif tegel: seperempat lingkaran di tiap sudut dan bunga empat kelopak */
const tegel = (g, s) => {
  g.fillStyle = '#e6e1cf'; g.fillRect(0, 0, s, s);
  const h = s / 2;
  [[0, 0], [s, 0], [0, s], [s, s]].forEach(([x, y]) => {
    g.fillStyle = '#174c3e'; g.beginPath(); g.arc(x, y, s * 0.3, 0, 7); g.fill();
    g.fillStyle = '#d99a1e'; g.beginPath(); g.arc(x, y, s * 0.15, 0, 7); g.fill();
  });
  g.save(); g.translate(h, h);
  for (let i = 0; i < 4; i++) {
    g.rotate(Math.PI / 2);
    g.fillStyle = '#174c3e'; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(s * 0.17, s * 0.14, 0, s * 0.38); g.quadraticCurveTo(-s * 0.17, s * 0.14, 0, 0); g.fill();
  }
  g.fillStyle = '#a8432a'; g.beginPath(); g.arc(0, 0, s * 0.06, 0, 7); g.fill();
  g.restore();
  g.strokeStyle = '#9c9683'; g.lineWidth = s * 0.012; g.strokeRect(0, 0, s, s);
  speckle(g, s, 2600, 0.14);
};
const liquidTex = (base, foam, art) => tex(512, (g, s) => {
  const r = g.createRadialGradient(s / 2, s / 2, 20, s / 2, s / 2, s / 2);
  r.addColorStop(0, base); r.addColorStop(0.82, base); r.addColorStop(1, foam);
  g.fillStyle = r; g.fillRect(0, 0, s, s);
  if (art) { /* latte art rosetta */
    g.strokeStyle = art; g.lineCap = 'round';
    for (let i = 0; i < 7; i++) { const y = 140 + i * 36, w = 130 - i * 14; g.lineWidth = 18 - i; g.beginPath(); g.moveTo(256 - w, y - 26); g.quadraticCurveTo(256, y + 48, 256 + w, y - 26); g.stroke(); }
    g.lineWidth = 8; g.beginPath(); g.moveTo(256, 120); g.lineTo(256, 420); g.stroke();
  }
  speckle(g, s, 1800, 0.12);
});

/* ---------- Adegan ---------- */
let renderer;
try { renderer = new T.WebGLRenderer({ antialias: true, alpha: true }); }
catch (e) { stage.classList.add('no-3d'); }

if (renderer) {
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
  stage.prepend(renderer.domElement);
  const scene = new T.Scene();
  const pm = new T.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.55;
  const cam = new T.PerspectiveCamera(34, 1, 0.1, 100);
  const sun = new T.DirectionalLight('#ffe2b0', 2.4);
  sun.position.set(-4, 7, 3); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); sun.shadow.radius = 6;
  Object.assign(sun.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4 });
  scene.add(sun);
  const world = new T.Group(); scene.add(world);
  const mesh = (geo, mat, parent = world) => { const m = new T.Mesh(geo, mat); m.castShadow = m.receiveShadow = true; parent.add(m); return m; };

  /* meja tegel: ubin satu-satu dengan tepi membulat */
  const tile = new T.MeshPhysicalMaterial({ map: tex(512, tegel), roughness: 0.42, clearcoat: 0.5, clearcoatRoughness: 0.35 });
  const tileGeo = new RoundedBoxGeometry(1.34, 0.22, 1.34, 3, 0.05);
  for (let x = -1; x <= 1; x++) for (let z = -1; z <= 1; z++) mesh(tileGeo, tile).position.set(x * 1.36, -0.11, z * 1.36);

  const clay = tex(256, (g, s) => { g.fillStyle = '#efe9da'; g.fillRect(0, 0, s, s); speckle(g, s, 2400, 0.3); });
  const ceramic = new T.MeshPhysicalMaterial({ map: clay, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.12, side: T.DoubleSide });
  const green = new T.MeshPhysicalMaterial({ color: '#174c3e', roughness: 0.2, clearcoat: 1 });
  const lathe = (pts) => new T.LatheGeometry(pts.map(([x, y]) => new T.Vector2(x, y)), 72);

  /* cangkir keramik (minuman panas) */
  const hot = new T.Group(); world.add(hot);
  mesh(lathe([[0, 0.02], [0.9, 0.02], [1.34, 0.1], [1.42, 0.17], [1.36, 0.19], [0.95, 0.11], [0, 0.11]]), ceramic, hot);
  mesh(lathe([[0, 0.12], [0.54, 0.12], [0.62, 0.2], [0.82, 0.62], [0.9, 1.22], [0.87, 1.27], [0.82, 1.23], [0.74, 0.66], [0.55, 0.3], [0, 0.27]]), ceramic, hot);
  const rim = mesh(new T.TorusGeometry(0.865, 0.032, 12, 90), green, hot); rim.rotation.x = Math.PI / 2; rim.position.y = 1.255;
  const handle = mesh(new T.TorusGeometry(0.34, 0.085, 20, 50, Math.PI * 1.25), ceramic, hot); handle.position.set(0.9, 0.76, 0); handle.rotation.z = -Math.PI * 0.62;
  const surfaceMat = new T.MeshPhysicalMaterial({ roughness: 0.3, clearcoat: 0.6 });
  const surface = mesh(new T.CircleGeometry(0.815, 72), surfaceMat, hot); surface.rotation.x = -Math.PI / 2; surface.position.y = 1.13;

  /* gelas es */
  const iced = new T.Group(); world.add(iced); iced.visible = false;
  const glass = new T.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.03, transparent: true, opacity: 0.2, clearcoat: 1, side: T.DoubleSide, depthWrite: false, envMapIntensity: 2.4 });
  const drinkMat = new T.MeshPhysicalMaterial({ roughness: 0.18, clearcoat: 0.8 });
  const drink = mesh(new T.CylinderGeometry(0.73, 0.6, 1.5, 72), drinkMat, iced); drink.position.y = 0.86;
  const g1 = mesh(lathe([[0, 0.04], [0.62, 0.04], [0.66, 0.1], [0.84, 2.1]]), glass, iced); g1.castShadow = false;
  const lip = mesh(new T.TorusGeometry(0.84, 0.022, 10, 90), new T.MeshPhysicalMaterial({ color: '#dfeee8', roughness: 0.05 }), iced); lip.rotation.x = Math.PI / 2; lip.position.y = 2.1;
  const ice = new T.MeshPhysicalMaterial({ color: '#f4fbff', roughness: 0.06, transparent: true, opacity: 0.55, clearcoat: 1, envMapIntensity: 2 });
  const iceGeo = new RoundedBoxGeometry(0.4, 0.4, 0.4, 4, 0.09);
  [[-0.24, 1.65, 0.1, 0.4], [0.28, 1.68, -0.18, 1.1], [0.08, 1.72, 0.3, 2.2]].forEach(([x, y, z, r]) => { const c = mesh(iceGeo, ice, iced); c.position.set(x, y, z); c.rotation.set(r, r * 1.7, r * 0.4); });
  const straw = mesh(new T.CylinderGeometry(0.06, 0.06, 2.2, 20), green, iced); straw.position.set(0.26, 1.75, 0.05); straw.rotation.z = -0.24;

  /* biji kopi: bola lonjong dengan belahan di tengah */
  const beanGeo = new T.SphereGeometry(0.17, 40, 30);
  const p = beanGeo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const groove = y > 0 ? Math.exp(-Math.pow((x - Math.sin(z * 22) * 0.012) / 0.024, 2)) * 0.06 : 0;
    p.setXYZ(i, x * 0.8, (y - groove) * 0.56, z * 1.12);
  }
  beanGeo.computeVertexNormals();
  const bean = new T.MeshPhysicalMaterial({ map: tex(128, (g, s) => { g.fillStyle = '#4a2413'; g.fillRect(0, 0, s, s); speckle(g, s, 900, 0.3); }), roughness: 0.34, clearcoat: 0.4 });
  [[-1.55, 0.09, 0.9], [-1.25, 0.09, 1.3], [-1.75, 0.09, 1.42], [1.5, 0.09, 1.15], [1.75, 0.09, -0.6], [-1.5, 0.09, -1.3], [-1.3, 0.2, 1.05]].forEach(([x, y, z]) => { const b = mesh(beanGeo, bean); b.position.set(x, y, z); b.rotation.set(rnd() * 0.3, rnd() * 6, rnd() * 0.3); });
  const floaters = [[-1.7, 2.1, -0.4], [1.65, 2.35, -0.2], [1.85, 1.25, 0.9], [-1.55, 1.15, 0.8], [0.3, 2.85, -1.1]].map(([x, y, z], i) => { const b = mesh(beanGeo, bean); b.position.set(x, y, z); b.rotation.set(i, i * 2.1, i * 0.7); b.userData = { y, i }; b.scale.setScalar(1.15); return b; });

  /* gula aren */
  const aren = new T.MeshStandardMaterial({ map: tex(256, (g, s) => { g.fillStyle = '#8a4b1d'; g.fillRect(0, 0, s, s); speckle(g, s, 3000, 0.4); }), roughness: 0.75 });
  [[1.35, 0.17, -1.35, 0.3], [1.65, 0.17, -1.05, 1]].forEach(([x, y, z, r]) => { const m = mesh(new RoundedBoxGeometry(0.42, 0.34, 0.42, 3, 0.08), aren); m.position.set(x, y, z); m.rotation.y = r; });

  /* uap */
  const puff = tex(128, (g, s) => { const r = g.createRadialGradient(64, 64, 2, 64, 64, 62); r.addColorStop(0, 'rgba(255,255,255,.55)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, s, s); });
  const steam = Array.from({ length: 14 }, (_, i) => { const s = new T.Sprite(new T.SpriteMaterial({ map: puff, transparent: true, depthWrite: false, opacity: 0 })); s.userData.o = i / 14; hot.add(s); return s; });

  /* ---------- Pilihan menu mengganti isi ---------- */
  const DRINKS = {
    aren: { iced: true, color: '#b97b45' },
    tubruk: { iced: false, tex: liquidTex('#1d0d05', '#6b3d1c') },
    latte: { iced: false, tex: liquidTex('#a96a39', '#d9b98d', '#f6ead3') },
    pandan: { iced: true, color: '#a9c58a' },
    jeruk: { iced: true, color: '#e8961c' },
  };
  let spin = -0.35, target = spin, pop = 1;
  function pick(key) {
    const d = DRINKS[key]; if (!d) return;
    iced.visible = d.iced; hot.visible = !d.iced;
    if (d.iced) drinkMat.color.set(d.color); else { surfaceMat.map = d.tex; surfaceMat.needsUpdate = true; }
    pop = calm ? 1 : 0; target += calm ? 0 : Math.PI * 2;
    wake();
  }
  document.querySelectorAll('input[name=minum]').forEach((r) => r.addEventListener('change', () => pick(r.value)));

  /* geser untuk memutar; geser vertikal tetap menggulir halaman */
  let down = null;
  const el = renderer.domElement;
  el.addEventListener('pointerdown', (e) => { down = e.clientX; el.setPointerCapture(e.pointerId); });
  el.addEventListener('pointermove', (e) => { if (down === null) return; target += (e.clientX - down) * 0.01; down = e.clientX; wake(); });
  ['pointerup', 'pointercancel'].forEach((n) => el.addEventListener(n, () => { down = null; }));
  stage.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); target += e.key === 'ArrowLeft' ? -0.4 : 0.4; wake(); } });

  function size() {
    const w = stage.clientWidth, h = stage.clientHeight;
    renderer.setSize(w, h, false); cam.aspect = w / h;
    const d = Math.max(10.2, 10.6 / cam.aspect);
    cam.position.set(0, d * 0.5, d * 0.86); cam.lookAt(0, 0.8, 0); cam.updateProjectionMatrix(); wake();
  }
  let raf = 0, seen = true;
  function frame(ms) {
    raf = 0;
    const t = ms / 1000;
    spin += (target - spin) * (calm ? 1 : 0.08);
    pop = Math.min(1, pop + 0.045);
    world.rotation.y = spin;
    const k = 0.86 + 0.14 * (1 - Math.pow(1 - pop, 3));
    hot.scale.setScalar(k); iced.scale.setScalar(k);
    if (!calm) floaters.forEach((b) => { b.position.y = b.userData.y + Math.sin(t * 0.9 + b.userData.i * 1.6) * 0.14; b.rotation.x += 0.004; b.rotation.y += 0.006; });
    steam.forEach((s, i) => { const q = ((calm ? 0 : t * 0.16) + s.userData.o) % 1; s.position.set(Math.sin(q * 6 + i) * 0.22 * q, 1.2 + q * 1.6, Math.cos(q * 5 + i * 2) * 0.16 * q); s.scale.setScalar(0.35 + q * 0.6); s.material.opacity = Math.sin(q * Math.PI) * 0.22; });
    renderer.render(scene, cam);
    if (seen && (!calm || Math.abs(target - spin) > 0.001)) wake();
  }
  function wake() { if (!raf) raf = requestAnimationFrame(frame); }
  new ResizeObserver(size).observe(stage);
  new IntersectionObserver((e) => { seen = e[0].isIntersecting; if (seen) wake(); }).observe(stage);
  pick(document.querySelector('input[name=minum]:checked').value);
  stage.classList.add('ready');
}
