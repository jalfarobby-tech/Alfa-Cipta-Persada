// Adegan 3D: gerbang terbuka, kamera masuk, masjid berputar. Bangun: npx esbuild masjid.src.js --bundle --minify --format=iife --outfile=../masjid.js
import * as T from 'three';

const hero = document.querySelector('.masuk'), cv = hero.querySelector('canvas');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
let r;
try { r = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, powerPreference: 'high-performance' }); }
catch (e) { hero.classList.add('tanpa3d'); }
if (r) jalan();

function jalan() {
  r.setPixelRatio(Math.min(devicePixelRatio, 1.5));
  const s = new T.Scene(), cam = new T.PerspectiveCamera(45, 1, .5, 500);
  s.fog = new T.Fog(0x1a2450, 90, 220);
  const mat = (c, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: .75, ...o });
  const batu = mat(0xeadfc6), batu2 = mat(0xcdb98f), hijau = mat(0x1f7a5c, { roughness: .4, metalness: .25 }),
    emas = mat(0xffc95c, { roughness: .25, metalness: .7, emissive: 0x5a3a00 }), nyala = new T.MeshBasicMaterial({ color: 0xffc46b }),
    lantai = mat(0x9c8a72, { roughness: .35, metalness: .15 }), dinding = mat(0x8a5f3d), kayu = mat(0x4a2814, { roughness: .55 });
  const add = (g, m, x = 0, y = 0, z = 0, p = s) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); p.add(o); return o; };

  s.add(new T.HemisphereLight(0xaebcff, 0x6b4a2a, 1.5));
  const sun = new T.DirectionalLight(0xffd9a0, 2.2); sun.position.set(20, 30, 40); s.add(sun);
  const lampu = new T.PointLight(0xffb45c, 260, 45); lampu.position.set(0, 5, 11); s.add(lampu);

  // pola bintang delapan, digambar sekali lalu diulang
  const pola = (dasar, tinta, ulang) => {
    const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d');
    x.fillStyle = dasar; x.fillRect(0, 0, 256, 256); x.strokeStyle = tinta; x.lineWidth = 4;
    const kotak = (cx, cy, rad, a) => { x.beginPath(); for (let i = 0; i < 4; i++) { const t = a + i * Math.PI / 2; x[i ? 'lineTo' : 'moveTo'](cx + Math.cos(t) * rad, cy + Math.sin(t) * rad); } x.closePath(); x.stroke(); };
    [[128, 128], [0, 0], [256, 0], [0, 256], [256, 256]].forEach(([a, b]) => { kotak(a, b, 92, 0); kotak(a, b, 92, Math.PI / 4); kotak(a, b, 34, Math.PI / 8); });
    const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(ulang, ulang); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4;
    return t;
  };
  dinding.color.set(0xffffff); dinding.map = pola('#7d5436', '#a9804f', 1 / 5);
  lantai.color.set(0xffffff); lantai.map = pola('#3d3450', '#6a5a63', 45); lantai.roughness = .8; lantai.metalness = 0;

  // lengkung runcing khas masjid
  const lengkung = (w, h, path = new T.Shape()) => {
    const a = w / 2, sp = h * .62;
    path.moveTo(-a, 0); path.lineTo(-a, sp);
    path.bezierCurveTo(-a, h * .83, -a * .3, h * .88, 0, h);
    path.bezierCurveTo(a * .3, h * .88, a, h * .83, a, sp);
    path.lineTo(a, 0); path.lineTo(-a, 0);
    return path;
  };
  const jendela = new T.ShapeGeometry(lengkung(1, 1.8), 10);
  const bingkai = new T.ShapeGeometry(lengkung(1.35, 2.1), 10);

  // puncak kubah: tiang, bola bertingkat, bulan sabit
  const sabit = new T.TorusGeometry(.5, .1, 8, 24, Math.PI * 1.5);
  function puncak(p, y, k) {
    const g = new T.Group(); g.position.y = y; g.scale.setScalar(k); p.add(g);
    add(new T.CylinderGeometry(.07, .1, 2.1, 8), emas, 0, 1, 0, g);
    [[.38, .35], [.27, 1.05], [.18, 1.6]].forEach(([rad, h]) => add(new T.SphereGeometry(rad, 14, 10), emas, 0, h, 0, g));
    add(sabit, emas, 0, 2.5, 0, g).rotation.z = Math.PI * .75;
    return g;
  }
  function kubah(p, rad, x, y, z, m) {
    const pts = [[1, 0], [1.08, .25], [1.06, .55], [.9, .85], [.62, 1.08], [.3, 1.24], [.08, 1.38], [0, 1.45]]
      .map(([a, b]) => new T.Vector2(a * rad, b * rad));
    add(new T.CylinderGeometry(rad * 1.04, rad * 1.04, rad * .35, 28), batu2, x, y - rad * .17, z, p);
    add(new T.LatheGeometry(new T.SplineCurve(pts).getPoints(28), 32), m, x, y, z, p);
    const g = new T.Group(); g.position.set(x, 0, z); p.add(g); puncak(g, y + rad * 1.4, Math.min(1, rad * .32));
  }

  // masjid, simetris di empat sisi supaya bagus diputar
  const masjid = new T.Group(); s.add(masjid);
  add(new T.CylinderGeometry(12.5, 13, .7, 8), batu2, 0, .35, 0, masjid).rotation.y = Math.PI / 8;
  add(new T.BoxGeometry(10, 5, 10), batu, 0, 3.2, 0, masjid);
  add(new T.BoxGeometry(10.5, .45, 10.5), batu2, 0, 5.9, 0, masjid);
  for (let i = 0; i < 4; i++) {
    const sisi = new T.Group(); sisi.rotation.y = i * Math.PI / 2; masjid.add(sisi);
    [-3.3, 0, 3.3].forEach(x => {
      const k = x ? 1.2 : 2;
      add(bingkai, batu2, x - 0, .7, 5.02, sisi).scale.setScalar(k);
      add(jendela, nyala, x, .7, 5.04, sisi).scale.setScalar(k);
    });
    for (let x = -4.6; x <= 4.7; x += .92) add(new T.ConeGeometry(.22, .55, 4), batu, x, 6.4, 5.1, sisi);
  }
  add(new T.CylinderGeometry(3.5, 3.5, 2, 16), batu, 0, 7.1, 0, masjid);
  for (let i = 0; i < 16; i++) {
    const a = (i + .5) * Math.PI / 8, w = add(jendela, nyala, Math.sin(a) * 3.48, 6.4, Math.cos(a) * 3.48, masjid);
    w.rotation.y = a; w.scale.setScalar(.6);
  }
  kubah(masjid, 3.5, 0, 8.4, 0, hijau);
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => {
    kubah(masjid, 1.15, a * 3.6, 6.4, b * 3.6, batu);
    const x = a * 7.4, z = b * 7.4;
    add(new T.CylinderGeometry(.75, .9, 7, 8), batu, x, 4.2, z, masjid);
    add(new T.CylinderGeometry(1.15, .8, .6, 8), batu2, x, 7.9, z, masjid);
    add(new T.CylinderGeometry(.55, .65, 4.2, 8), batu, x, 10.2, z, masjid);
    add(new T.CylinderGeometry(.9, .6, .5, 8), batu2, x, 12.4, z, masjid);
    add(new T.CylinderGeometry(.42, .42, 1.6, 8), nyala, x, 13.4, z, masjid);
    kubah(masjid, .7, x, 14.4, z, hijau);
  });

  // bola-bola emas dan bulan sabit yang mengitari kubah
  const orbit = new T.Group(); orbit.position.y = 10; orbit.rotation.set(.16, 0, .1); s.add(orbit);
  const putar = new T.Group(); orbit.add(putar);
  const bola = new T.SphereGeometry(.26, 12, 8);
  for (let i = 0; i < 28; i++) {
    const a = i / 28 * Math.PI * 2;
    add(bola, emas, Math.cos(a) * 6.2, 0, Math.sin(a) * 6.2, putar).scale.setScalar(i % 7 ? .55 : 1.25);
  }
  add(new T.TorusGeometry(6.2, .025, 6, 120), emas, 0, 0, 0, orbit).rotation.x = Math.PI / 2;
  const bulan = add(new T.TorusGeometry(.9, .2, 10, 32, Math.PI * 1.4), emas, 7.6, 0, 0, putar);

  add(new T.CircleGeometry(160, 48), lantai).rotation.x = -Math.PI / 2;

  // gerbang
  const G = 60, W = 9, H = 13;
  const tembok = new T.Shape(); tembok.moveTo(-90, 0); tembok.lineTo(90, 0); tembok.lineTo(90, 90); tembok.lineTo(-90, 90); tembok.lineTo(-90, 0);
  tembok.holes.push(lengkung(W, H, new T.Path()));
  add(new T.ExtrudeGeometry(tembok, { depth: 1.5, bevelEnabled: false, curveSegments: 24 }), dinding, 0, 0, G - 1.5);
  const garis = (w, h, z, tebal) => {
    const pts = lengkung(w, h).getPoints(30).slice(0, -1).map(p => new T.Vector3(p.x, p.y, z));
    add(new T.TubeGeometry(new T.CatmullRomCurve3(pts, false, 'catmullrom', .05), 160, tebal, 8), emas);
  };
  garis(W + .3, H + .25, G + .15, .16); garis(W + 1.8, H + 1.5, G + .12, .07);
  [-1, 1].forEach(sx => {
    [3.2, 8].forEach(y => { const badan = [[0, -.7], [.25, -.55], [.55, -.2], [.5, .35], [.2, .55], [.3, .65], [0, .9]].map(([a, b]) => new T.Vector2(a, b));
      add(new T.LatheGeometry(badan, 8), nyala, sx * 6.6, y + 1, G + .7);
      [-.2, .35].forEach(d => add(new T.TorusGeometry(.56, .05, 6, 8), emas, sx * 6.6, y + 1 + d, G + .7).rotation.x = Math.PI / 2);
      add(new T.ConeGeometry(.4, .45, 8), emas, sx * 6.6, y + 2, G + .7); add(new T.CylinderGeometry(.04, .04, 2.4, 6), emas, sx * 6.6, y + 2.6, G + .7); });
  });
  // dua daun pintu, mengikuti bentuk lengkung
  const daun = [-1, 1].map(sx => {
    const h = new T.Group(); h.position.set(sx * W / 2, 0, G - .7); s.add(h);
    const a = W / 2, sp = H * .62, sh = new T.Shape(), f = p => -sx * p; // 0 = engsel, a = tengah
    sh.moveTo(0, 0); sh.lineTo(0, sp); sh.bezierCurveTo(0, H * .83, f(a * .7), H * .88, f(a), H); sh.lineTo(f(a), 0); sh.lineTo(0, 0);
    add(new T.ExtrudeGeometry(sh, { depth: .35, bevelEnabled: false, curveSegments: 20 }), kayu, 0, 0, 0, h);
    [1.6, 4.4, 7.2].forEach(y => {
      const o = add(new T.TorusGeometry(1.05, .07, 6, 8), emas, f(a / 2), y, .4, h); o.rotation.z = Math.PI / 8;
      add(new T.SphereGeometry(.22, 10, 8), emas, f(a / 2), y, .45, h);
    });
    add(new T.TorusGeometry(.42, .09, 8, 20), emas, f(a - .55), 5.8, .55, h);
    return { h, sx };
  });

  // bintang
  const pos = [];
  for (let i = 0; i < 420; i++) pos.push((Math.random() - .5) * 320, 8 + Math.random() * 130, -90 - Math.random() * 60);
  const bg = new T.BufferGeometry(); bg.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  s.add(new T.Points(bg, new T.PointsMaterial({ color: 0xfff1cf, size: 1.6, sizeAttenuation: false, fog: false })));

  let dekat, jauh, asp;
  const ukur = () => {
    const w = cv.clientWidth, h = cv.clientHeight; r.setSize(w, h, false); asp = w / h; cam.aspect = asp; cam.updateProjectionMatrix();
    dekat = Math.max(19, 12 / (.828 * asp)); jauh = Math.max(36, 24 / (.828 * asp));
  };
  new ResizeObserver(() => { ukur(); gambar(0); }).observe(cv); ukur();

  const cl = v => Math.min(1, Math.max(0, v)), ease = v => v * v * (3 - 2 * v), mix = T.MathUtils.lerp;
  let p = calm ? 1 : 0, sudut = .5, lalu = 0, tampak = true;
  function gambar(t) {
    const dt = Math.min(.05, (t - lalu) / 1000 || 0); lalu = t;
    const target = calm ? 1 : cl(-hero.getBoundingClientRect().top / (hero.offsetHeight - innerHeight || 1));
    p = calm ? 1 : p + (target - p) * (dt ? Math.min(1, dt * 7) : 1);
    const buka = ease(cl((p - .04) / .34)), maju = ease(cl((p - .26) / .58));
    daun.forEach(d => d.h.rotation.y = -d.sx * buka * 1.75);
    cam.position.set(0, mix(6, asp < 1 ? 17 : 14, maju), mix(G + dekat, jauh, maju));
    cam.lookAt(0, mix(6.6, asp < 1 ? 2.5 : 4, maju), mix(G, 0, maju));
    if (!calm) { sudut += dt * .22; putar.rotation.y -= dt * .55; bulan.rotation.z += dt; }
    masjid.rotation.y = sudut * maju;
    r.render(s, cam);
    hero.style.setProperty('--p', p.toFixed(3));
    hero.classList.toggle('dalam', p > .78); hero.classList.toggle('luar', p < .12);
  }
  new IntersectionObserver(([e]) => { tampak = e.isIntersecting; r.setAnimationLoop(tampak && !calm ? gambar : null); if (calm) gambar(0); }).observe(hero);
  hero.classList.add('siap');
}
