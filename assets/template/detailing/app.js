(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const tenang = document.documentElement.classList.contains('tenang');
  const jepit = v => Math.min(1, Math.max(0, v));
  const rentang = (p, a, b) => jepit((p - a) / (b - a));
  const lembut = t => t * t * (3 - 2 * t);

  /* animasi masuk */
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('ada'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -12% 0px' });
  $$('.datang').forEach(el => io.observe(el));

  /* lampu inspeksi */
  const hero = $('.hero'), mobil = $('.mobil'), lampu = $('.lampu'), terang = $('img', lampu), dasar = $('.dasar');
  let W = 0, H = 0, D = 0, x = .5, y = .45, tx = .5, ty = .45, disentuh = -1e9, heroTampak = true;
  const ukurLampu = () => {
    W = mobil.clientWidth; H = mobil.clientHeight; D = lampu.offsetWidth;
    terang.style.width = W + 'px'; terang.style.height = H + 'px';
  };
  const arahkan = e => {
    const r = mobil.getBoundingClientRect();
    tx = jepit((e.clientX - r.left) / r.width); ty = jepit((e.clientY - r.top) / r.height); disentuh = performance.now(); mulai();
  };
  hero.addEventListener('pointermove', arahkan, { passive: true });
  hero.addEventListener('pointerdown', arahkan, { passive: true });
  const gerakLampu = t => {
    if (t - disentuh > 2500) { tx = .5 + Math.sin(t / 1700) * .34; ty = .53 + Math.sin(t / 1100) * .09; }
    x += (tx - x) * .09; y += (ty - y) * .09;
    const px = x * W - D / 2, py = y * H - D / 2;
    lampu.style.transform = `translate3d(${px}px,${py}px,0)`;
    terang.style.transform = `translate3d(${-px}px,${-py}px,0)`;
  };

  /* proses cuci */
  const proses = $('.proses'), layar = $('.layar'), lapis = $$('.l'), langkah = $$('.langkah li'), tepi = $('.tepi'), maju = $('.maju i'), busa = $('.busa');
  const pin = $('.pin');
  let lw = 0, lh = 0, bh = 0, pinggir = 0;
  const gambarBusa = () => {
    lw = pin.clientWidth; lh = pin.clientHeight; pinggir = lh * .16;
    const r = Math.min(window.devicePixelRatio || 1, 1.5); bh = lh * 1.15 + pinggir * 2;
    busa.width = lw * r; busa.height = bh * r; busa.style.height = bh + 'px';
    const c = busa.getContext('2d'); c.scale(r, r);
    let s = 9; const acak = () => (s = (s * 16807) % 2147483647) / 2147483647;
    c.fillStyle = '#e9edf0'; c.fillRect(0, pinggir, lw, bh - pinggir * 2);
    const gelembung = (x, y, j, a) => {
      const g = c.createRadialGradient(x - j * .3, y - j * .35, j * .05, x, y, j);
      g.addColorStop(0, `rgba(255,255,255,${a})`); g.addColorStop(.7, `rgba(236,240,243,${a})`); g.addColorStop(.93, `rgba(196,205,214,${a})`); g.addColorStop(1, `rgba(255,255,255,${a * .7})`);
      c.fillStyle = g; c.beginPath(); c.arc(x, y, j, 0, 7); c.fill();
    };
    const dasarJ = Math.max(15, lw / 60);
    // gumpalan lembut supaya busanya tidak rata
    for (let i = 0; i < lw * bh / 5000; i++) {
      const x = acak() * lw, y = pinggir + acak() * (bh - pinggir * 2), j = 14 + acak() * 46, g = c.createRadialGradient(x, y, 0, x, y, j);
      g.addColorStop(0, acak() < .5 ? 'rgba(255,255,255,.85)' : 'rgba(190,200,210,.35)'); g.addColorStop(1, 'rgba(233,237,240,0)');
      c.fillStyle = g; c.beginPath(); c.arc(x, y, j, 0, 7); c.fill();
    }
    for (const tepiY of [pinggir, bh - pinggir]) {
      const arah = tepiY < bh / 2 ? -1 : 1;
      for (let i = 0; i < lw / 1.6; i++) { const d = acak(); gelembung(acak() * lw, tepiY + arah * d * d * d * pinggir * .7, dasarJ * (1.1 - d) * (.15 + acak() * acak() * 1.5), .96); }
    }
    const n = Math.round(lw * bh / 260);
    for (let i = 0; i < n; i++) { const j = 1.5 + Math.pow(acak(), 5) * dasarJ; gelembung(acak() * lw, pinggir + acak() * (bh - pinggir * 2), j, .7); }
  };
  let kini = -1;
  const gerakProses = () => {
    const r = proses.getBoundingClientRect(), total = r.height - innerHeight;
    if (r.bottom < 0 || r.top > innerHeight) return;
    const p = jepit(-r.top / total);
    const b = rentang(p, .14, .36);               // busa turun
    busa.style.visibility = b > 0 && b < 1 ? 'visible' : 'hidden';
    const atasBusa = -bh + b * (bh + lh);
    busa.style.transform = `translate3d(0,${atasBusa}px,0)`;
    pin.classList.toggle('tertutup', b > 0 && b < 1 && atasBusa + pinggir * .4 < lh && atasBusa + bh - pinggir * .4 > lh * .64);
    const basah = p >= .25;
    const bilas = lembut(rentang(p, .46, .58)), kilau = lembut(rentang(p, .70, .84));
    lapis[1].style.visibility = basah ? 'visible' : 'hidden';
    lapis[2].style.visibility = bilas > 0 ? 'visible' : 'hidden';
    lapis[3].style.visibility = kilau > 0 ? 'visible' : 'hidden';
    // bilas: sapuan air miring. kilap: dibuka oleh batang lampu
    const miring = 24, tb = bilas * (100 + miring);
    lapis[2].style.clipPath = `polygon(0 0,${tb}% 0,${tb - miring}% 100%,0 100%)`;
    lapis[3].style.clipPath = `inset(0 ${(1 - kilau) * 100}% 0 0)`;
    if (kilau > 0 && kilau < 1) { tepi.style.opacity = 1; tepi.style.transform = `translate3d(${kilau * lw}px,0,0)`; }
    else if (bilas > 0 && bilas < 1) { tepi.style.opacity = .85; tepi.style.transform = `translate3d(${(tb - miring / 2) / 100 * lw}px,0,0) rotate(${Math.atan(miring / 100 * lw / lh) * 57.3}deg)`; }
    else tepi.style.opacity = 0;
    const zum = [rentang(p, 0, .26), rentang(p, .25, .58), rentang(p, .46, .84), rentang(p, .70, 1)];
    lapis.forEach((l, i) => l.firstElementChild.style.transform = `scale(${1.12 - zum[i] * .12})`);
    const i = p < .25 ? 0 : p < .52 ? 1 : p < .77 ? 2 : 3;
    if (i !== kini) { kini = i; langkah.forEach((li, n) => { li.classList.toggle('kini', n === i); li.classList.toggle('lalu', n < i); }); }
    maju.style.transform = `scaleX(${p})`;
  };

  /* sebelum sesudah */
  const banding = $('.banding'), geser = $('input', banding);
  let demo = 0;
  const setP = v => banding.style.setProperty('--p', v + '%');
  geser.addEventListener('input', () => { cancelAnimationFrame(demo); demo = -1; setP(geser.value); });
  if (!tenang) {
    const o = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return; o.disconnect(); if (demo) return;
      const t0 = performance.now() + 500;
      const jalan = t => {
        const k = jepit((t - t0) / 2600), v = 50 + Math.sin(k * Math.PI * 2) * 34 * (1 - k * .3);
        geser.value = v; setP(v); if (k < 1) demo = requestAnimationFrame(jalan);
      };
      demo = requestAnimationFrame(jalan);
    }, { threshold: .6 });
    o.observe(banding);
  }

  /* tetesan air */
  const daun = $('.daun'), fotoDaun = $('img', daun), kanvas = $('.tetes'), k = kanvas.getContext('2d');
  let dw = 0, dh = 0, tetes = [], daunTampak = false, lalu = 0, sprite;
  const buatSprite = () => {
    sprite = document.createElement('canvas'); sprite.width = sprite.height = 64;
    const c = sprite.getContext('2d');
    let g = c.createRadialGradient(34, 38, 4, 32, 32, 30);
    g.addColorStop(0, 'rgba(255,255,255,.04)'); g.addColorStop(.72, 'rgba(10,16,24,.28)'); g.addColorStop(.92, 'rgba(6,10,16,.6)'); g.addColorStop(1, 'rgba(6,10,16,0)');
    c.fillStyle = g; c.beginPath(); c.arc(32, 32, 30, 0, 7); c.fill();
    g = c.createRadialGradient(40, 45, 1, 38, 42, 15); g.addColorStop(0, 'rgba(255,255,255,.8)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = g; c.beginPath(); c.arc(38, 42, 15, 0, 7); c.fill();
    c.fillStyle = '#fff'; c.beginPath(); c.ellipse(22, 19, 7, 4.5, -.6, 0, 7); c.fill();
  };
  const ukurDaun = () => { const r = Math.min(window.devicePixelRatio || 1, 2); dw = daun.clientWidth; dh = daun.clientHeight; kanvas.width = dw * r; kanvas.height = dh * r; k.setTransform(r, 0, 0, r, 0, 0); };
  const tambah = (x, y, j) => { if (tetes.length < 110) tetes.push({ x, y, j, v: 0, tunggu: .2 + Math.random() * 1.6 }); };
  daun.addEventListener('pointerdown', e => {
    const r = daun.getBoundingClientRect();
    for (let i = 0; i < 16; i++) { const a = Math.random() * 7, d = Math.random() * 70; tambah(e.clientX - r.left + Math.cos(a) * d, e.clientY - r.top + Math.sin(a) * d, 4 + Math.random() * 10); }
  }, { passive: true });
  const gerakTetes = (t, dt) => {
    if (t - lalu > 260) { lalu = t; tambah(Math.random() * dw, Math.random() * dh * .7, 3 + Math.random() * 9); }
    k.clearRect(0, 0, dw, dh);
    tetes = tetes.filter(d => {
      d.tunggu -= dt;
      if (d.tunggu < 0) { d.v += (140 + d.j * 60) * dt; d.y += d.v * dt; d.x += d.v * dt * .16; }
      const panjang = 1 + Math.min(d.v / 500, .7);
      k.drawImage(sprite, d.x - d.j, d.y - d.j * panjang, d.j * 2, d.j * 2 * panjang);
      return d.y < dh + 30;
    });
    const r = daun.getBoundingClientRect();
    fotoDaun.style.transform = `translate3d(0,${(r.top / innerHeight) * -5}%,0)`;
  };

  /* satu loop, jalan hanya saat perlu */
  let raf = 0, sebelum = 0, gulir = true;
  const loop = t => {
    const dt = Math.min(.05, (t - sebelum) / 1000 || .016); sebelum = t;
    if (heroTampak) gerakLampu(t);
    if (daunTampak) gerakTetes(t, dt);
    if (gulir) { gulir = false; gerakProses(); }
    raf = (heroTampak || daunTampak) && !document.hidden ? requestAnimationFrame(loop) : 0;
  };
  const mulai = () => { if (!raf && !tenang) raf = requestAnimationFrame(loop); };
  if (!tenang) {
    new IntersectionObserver(([e]) => { heroTampak = e.isIntersecting; mulai(); }).observe(hero);
    new IntersectionObserver(([e]) => { daunTampak = e.isIntersecting; mulai(); }).observe(daun);
    addEventListener('scroll', () => { gulir = true; if (!raf) raf = requestAnimationFrame(loop); }, { passive: true });
    document.addEventListener('visibilitychange', mulai);
    let lebar = innerWidth;
    const ukur = () => { ukurLampu(); gambarBusa(); ukurDaun(); gulir = true; mulai(); };
    // bar alamat HP mengubah tinggi saat digulir: gambar ulang hanya kalau lebar berubah
    addEventListener('resize', () => { if (innerWidth !== lebar || Math.abs(pin.clientHeight - lh) > 120) { lebar = innerWidth; ukur(); } });
    buatSprite(); ukur();
    setTimeout(() => { hero.classList.add('nyala'); ukurLampu(); }, 2400);
  }

  /* hitung biaya */
  const form = $('.hitung'), total = $('#total'), pesan = $('#pesan'), nama = $('#nama'), pil = $('.geser i');
  const rp = n => 'Rp' + Math.round(n).toLocaleString('id-ID');
  let tampil = 510000, anim = 0;
  const hitung = () => {
    const u = +form.u.value, ukuran = ['kecil', 'sedang', 'besar'][u];
    pil.style.transform = `translateX(${u * 100}%)`;
    let n = 0; const pilih = [];
    $$('.layanan label', form).forEach(l => {
      const c = $('input', l), h = +c.dataset.h.split(',')[u];
      $('output', l).textContent = rp(h);
      if (c.checked) { n += h; pilih.push(c.value); }
    });
    cancelAnimationFrame(anim);
    const dari = tampil, t0 = performance.now();
    const jalan = t => { const m = tenang ? 1 : jepit((t - t0) / 500); tampil = dari + (n - dari) * (1 - (1 - m) ** 3); total.textContent = rp(tampil); if (m < 1) anim = requestAnimationFrame(jalan); };
    jalan(t0);
    const pesanan = pilih.length
      ? `Halo Studio Kilap, saya${nama.value.trim() ? ' ' + nama.value.trim() : ''} mau pesan: ${pilih.join(', ')} untuk mobil ukuran ${ukuran}. Perkiraan ${rp(n)}.`
      : 'Halo Studio Kilap, saya mau tanya soal pengerjaan mobil.';
    pesan.href = 'https://wa.me/628197284796?text=' + encodeURIComponent(pesanan);
  };
  form.addEventListener('input', hitung);
  hitung();
})();
