(() => {
  const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
  const P = window.PRODUK, ALT = window.ALT, I = '../assets/template/parfum/img/';
  const rp = (n) => 'Rp' + n.toLocaleString('id-ID');
  const toko = $('#toko'), detail = $('#detail'), atas = $('.atas'), tas = $('#tas');
  document.documentElement.classList.add('js');

  /* ---------- tas ---------- */
  const cari = (id) => P.find((p) => p.id === id);
  let isi = [];
  try { isi = (JSON.parse(localStorage.getItem('saraya-tas')) || []).filter((x) => cari(x.id) && cari(x.id).h[x.ml] && x.q > 0); } catch (e) {}
  const simpan = () => { try { localStorage.setItem('saraya-tas', JSON.stringify(isi)); } catch (e) {} };
  const subtotal = () => isi.reduce((a, x) => a + cari(x.id).h[x.ml] * x.q, 0) + ($('[name=hadiah]').checked && isi.length ? 35000 : 0);
  function gambarTas() {
    $('#jumlah').textContent = isi.reduce((a, x) => a + x.q, 0);
    $('#kirim').hidden = !isi.length;
    $('#total').textContent = rp(subtotal());
    $('#isi-tas').innerHTML = isi.length ? isi.map((x, i) => {
      const p = cari(x.id);
      return `<div class="item"><img src="${I}${p.id}-s.webp" alt=""><div><b>${p.n}</b><span>${x.ml} ml, ${rp(p.h[x.ml])}</span><div class="q"><button type="button" data-i="${i}" data-d="-1" aria-label="Kurangi ${p.n}">&minus;</button><output>${x.q}</output><button type="button" data-i="${i}" data-d="1" aria-label="Tambah ${p.n}">+</button><button type="button" class="hapus" data-i="${i}" data-d="0">Hapus</button></div></div></div>`;
    }).join('') : '<div class="kosong"><p>Tas Anda masih kosong.</p><a class="tombol" href="#koleksi" data-tutup>Lihat koleksi</a></div>';
  }
  const bukaTas = () => { gambarTas(); tas.showModal(); };
  $('#buka-tas').addEventListener('click', bukaTas);
  tas.addEventListener('click', (e) => {
    if (e.target === tas || e.target.closest('[data-tutup]')) return tas.close();
    const b = e.target.closest('[data-d]');
    if (!b) return;
    const i = +b.dataset.i, d = +b.dataset.d;
    isi[i].q = d ? Math.min(isi[i].q + d, 20) : 0;
    if (isi[i].q < 1) isi.splice(i, 1);
    simpan(); gambarTas();
    ($(`[data-i="${i}"][data-d="${d}"]`, tas) || $('[data-tutup]', tas)).focus();
  });
  $('[name=hadiah]').addEventListener('change', gambarTas);
  $('#kirim').addEventListener('submit', (e) => {
    e.preventDefault();
    const f = e.target;
    const t = ['Halo SARAYA, saya mau pesan:', ...isi.map((x) => `- ${cari(x.id).n} ${x.ml} ml x${x.q}`),
      f.hadiah.checked ? 'Bungkus hadiah: ya' : '', `Subtotal: ${rp(subtotal())}`, `Nama: ${f.nama.value}`, `Kota: ${f.kota.value}`, '(dari demo)'].filter(Boolean).join('\n');
    window.open('https://wa.me/628197284796?text=' + encodeURIComponent(t), '_blank', 'noopener');
  });

  /* ---------- halaman aroma ---------- */
  const foto = (n, i) => `<img src="${I}${n}.webp" alt="${ALT[n] || ALT[n.replace('-d', '')] + ', detail'}"${i ? ' loading="lazy"' : ''}>`;
  function gambarDetail(p) {
    detail.innerHTML = `<div class="det"><div><div class="galeri${p.foto.length < 3 ? ' satu-baris' : ''}">${p.foto.map(foto).join('')}</div><p class="geser">Geser untuk foto lain</p></div>
    <div class="info"><h1>${p.n}</h1><p class="ket">${p.f}</p><p class="d">${p.d}</p>
    <div class="ukuran" role="radiogroup" aria-label="Ukuran">${['50', '100'].map((m, i) => `<label><input type="radio" name="ml" value="${m}"${i ? '' : ' checked'}><span>${m} ml</span></label>`).join('')}</div>
    <p class="bayar" aria-live="polite">${rp(p.h['50'])}</p><button type="button" class="tombol" id="tambah">Masukkan ke tas</button>
    <dl class="note"><div><dt>Awal</dt><dd>${p.top}</dd></div><div><dt>Tengah</dt><dd>${p.hati}</dd></div><div><dt>Akhir</dt><dd>${p.dasar}</dd></div></dl>
    <details><summary>Cara pakai</summary><p>Semprot dari jarak 15 cm ke pergelangan, leher, atau pakaian bagian dalam. Jangan digosok.</p></details>
    <details><summary>Pengiriman</summary><p>Dikirim dengan pelindung kaca. Ongkos kirim dan estimasi tiba dikonfirmasi admin lewat WhatsApp.</p></details></div></div>
    <section class="lain"><h2>Aroma lainnya</h2><ul>${P.filter((x) => x !== p).map((x) => `<li><a class="produk" href="#p/${x.id}"><span class="bingkai"><img src="${I}${x.id}-s.webp" alt="${ALT[x.id]}" loading="lazy"></span><span class="nama">${x.n}</span><span class="harga">${rp(x.h['50'])}</span></a></li>`).join('')}</ul></section>`;
    const ml = () => $('[name=ml]:checked', detail).value;
    $('.ukuran', detail).addEventListener('change', () => { $('.bayar', detail).textContent = rp(p.h[ml()]); });
    $('#tambah').addEventListener('click', () => {
      const ada = isi.find((x) => x.id === p.id && x.ml === ml());
      if (ada) ada.q = Math.min(ada.q + 1, 20); else isi.push({ id: p.id, ml: ml(), q: 1 });
      simpan(); bukaTas();
    });
  }

  /* ---------- rute ---------- */
  function rute() {
    const m = location.hash.match(/^#p\/(\w+)/), p = m && cari(m[1]);
    if (tas.open) tas.close();
    const tadi = !detail.hidden;
    toko.hidden = !!p; detail.hidden = !p;
    if (p) { gambarDetail(p); scrollTo({ top: 0, behavior: 'instant' }); document.title = `${p.n} | SARAYA Parfums`; }
    else {
      document.title = 'SARAYA Parfums, contoh desain toko parfum online | Alfa Cipta Persada';
      if (tadi) { const t = location.hash.length > 1 && document.getElementById(location.hash.slice(1)); t ? t.scrollIntoView({ behavior: 'instant' }) : scrollTo({ top: 0, behavior: 'instant' }); }
    }
    gulir();
  }

  /* ---------- gulir: kepala halaman & lapisan aroma ---------- */
  const lapis = $('.lapis'), layar = $('.layar'), butir = $$('.layar li');
  let antre = 0;
  function gulir() {
    antre = 0;
    atas.classList.toggle('padat', !detail.hidden || scrollY > 40);
    atas.style.visibility = '';
    if (toko.hidden) return;
    const r = lapis.getBoundingClientRect();
    const v = Math.min(1, Math.max(0, -r.top / (r.height - innerHeight)));
    layar.style.setProperty('--p', v.toFixed(3));
    const n = Math.min(2, Math.floor(v * 3));
    butir.forEach((b, i) => b.classList.toggle('on', i === n));
    if (r.top <= 0 && r.bottom >= innerHeight) atas.style.visibility = 'hidden';
  }
  addEventListener('scroll', () => { antre = antre || requestAnimationFrame(gulir); }, { passive: true });
  addEventListener('resize', gulir);
  addEventListener('hashchange', rute);

  /* ---------- temukan aroma ---------- */
  const tabs = $$('.rasa button'), fotos = $$('.m-foto img'), teks = $$('.m-teks>div');
  const pilih = (n) => {
    tabs.forEach((t, i) => { t.setAttribute('aria-selected', i === n); t.tabIndex = i === n ? 0 : -1; });
    fotos.forEach((f, i) => f.classList.toggle('on', i === n));
    teks.forEach((t, i) => { t.hidden = i !== n; t.classList.toggle('on', i === n); });
  };
  tabs.forEach((t, i) => {
    t.tabIndex = i ? -1 : 0;
    t.addEventListener('click', () => pilih(i));
    t.addEventListener('keydown', (e) => {
      const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (d) { const n = (i + d + tabs.length) % tabs.length; pilih(n); tabs[n].focus(); }
    });
  });

  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('on'); io.unobserve(e.target); } }), { threshold: .15 });
  $$('.muncul').forEach((e) => io.observe(e));
  gambarTas(); rute();
})();
