(() => {
  const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)];
  const rp = (n) => 'Rp' + n.toLocaleString('id-ID');
  const rows = $$('.row:not(.off)'), qty = {};
  const sheet = $('#sheet');

  /* buka atau tutup mengikuti jam perangkat pengunjung */
  const isOpen = () => { const h = new Date().getHours(); return h >= 7 && h < 17; };

  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* garis jam buka 07.00 sampai 17.00 */
  const clock = () => {
    const d = new Date(), m = d.getHours() * 60 + d.getMinutes(), open = isOpen();
    $('#now').style.setProperty('--at', Math.min(1, Math.max(0, (m - 420) / 600)));
    const rest = 1020 - m;
    $('#left').textContent = open ? `Tutup ${rest >= 60 ? Math.floor(rest / 60) + ' jam ' : ''}${rest % 60 ? (rest % 60) + ' menit ' : ''}lagi.` : m < 420 ? 'Buka pagi ini jam 07.00.' : 'Buka lagi besok jam 07.00.';
  };

  /* foto kecil terbang ke keranjang */
  const fly = (img) => {
    if (calm || !img) return;
    const a = img.getBoundingClientRect(), b = $('#bar').getBoundingClientRect(), c = img.cloneNode();
    c.className = 'flyer'; c.alt = '';
    Object.assign(c.style, { left: a.left + 'px', top: a.top + 'px', width: a.width + 'px', height: a.height + 'px' });
    document.body.append(c);
    c.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${b.left + 24 - a.left - a.width / 2}px,${b.top + 14 - a.top - a.height / 2}px) scale(.2) rotate(-12deg)`, opacity: 0.6 }], { duration: 560, easing: 'cubic-bezier(.5,-0.2,.7,1)' }).onfinish = () => {
      c.remove();
      $('#open').animate([{ transform: 'scale(1.14)' }, { transform: 'none' }], { duration: 260, easing: 'ease-out' });
    };
  };

  const update = () => {
    let n = 0, sum = 0; const lines = [];
    rows.forEach((r) => {
      const { id, name, price } = r.dataset, q = qty[id] || 0;
      $$(`.qty[data-id="${id}"]`).forEach((c) => { c.classList.toggle('has', q > 0); c.querySelector('output').textContent = q; });
      if (q) { n += q; sum += q * price; lines.push(`• ${q} x ${name}: ${rp(q * price)}`); }
    });
    const open = isOpen();
    clock();
    $$('.slip:not(:disabled)').forEach((s) => { const q = qty[s.dataset.add] || 0; s.querySelector('em').textContent = q ? q + 'x' : ''; s.classList.toggle('has', q > 0); });
    rows.forEach((r) => r.classList.toggle('picked', !!qty[r.dataset.id]));
    $('#status').textContent = open ? 'Buka sekarang' : 'Sedang tutup';
    $('#status').classList.toggle('buka', open);
    $('#open').hidden = !n;
    $('#empty').hidden = !!n;
    $('#empty').textContent = open ? 'Belum ada pesanan. Mau kopi dulu?' : 'Kami sudah tutup. Buka lagi jam 07.00.';
    $('#count').textContent = `${n} item`;
    $('#total').textContent = $('#grand').textContent = rp(sum);
    $('#none').hidden = !!n;

    /* foto menu yang dipilih, paling banyak tiga, di batang keranjang */
    $('#bar').classList.toggle('filled', n > 0);
    const picked = rows.filter((r) => qty[r.dataset.id]);
    $('#thumbs').replaceChildren(...picked.slice(-3).map((r) => Object.assign(document.createElement('img'), { src: r.querySelector('img').getAttribute('src'), alt: '' })));
    if (picked.length > 3) $('#thumbs').append(Object.assign(document.createElement('i'), { textContent: `+${picked.length - 3}` }));

    const mode = $('input[name=mode]:checked').value;
    const name = $('#name').value.trim(), memo = $('#memo').value.trim();
    const msg = ['Halo Kopi Pagi, saya mau pesan:', '', ...lines, '', `Total: ${rp(sum)}`, mode, name && `Nama: ${name}`, memo && `Catatan: ${memo}`]
      .filter((x) => x !== '').join('\n').replace('pesan:\n', 'pesan:\n\n').replace('\nTotal', '\n\nTotal');
    [$('#order'), $('#order2')].forEach((a) => {
      const send = open && n > 0;
      a.textContent = !open ? 'Lihat menu besok' : n ? 'Pesan via WhatsApp' : 'Lihat menu';
      a.href = send ? 'https://wa.me/628197284796?text=' + encodeURIComponent(msg) : '#menu';
      if (send) { a.target = '_blank'; a.rel = 'noopener'; } else a.removeAttribute('target');
    });
  };

  /* daftar di lembar rincian, dibuat dari baris menu */
  const fill = () => {
    $('#items').replaceChildren(...rows.filter((r) => qty[r.dataset.id]).map((r) => {
      const li = document.createElement('li'), info = document.createElement('div'), b = document.createElement('b');
      info.textContent = r.dataset.name;
      b.textContent = rp(r.dataset.price * qty[r.dataset.id]);
      info.append(b);
      li.append(info, r.querySelector('.qty').cloneNode(true));
      return li;
    }));
  };

  document.addEventListener('click', (e) => {
    const slip = e.target.closest('.slip');
    if (slip) {
      const id = slip.dataset.add;
      if ((qty[id] || 0) < 20) { qty[id] = (qty[id] || 0) + 1; update(); fly(slip.querySelector('img')); }
      if (!calm) slip.animate([0, 7, -5, 3, -1, 0].map((r) => ({ transform: `rotate(${r}deg)` })), { duration: 900, easing: 'ease-out' });
      $('#live').textContent = `${slip.querySelector('.nm').textContent} ditambahkan, jumlah ${qty[id]}.`;
      return;
    }
    const btn = e.target.closest('.qty button');
    if (btn) {
      const id = btn.parentElement.dataset.id, inSheet = sheet.contains(btn), d = btn.dataset.d;
      qty[id] = Math.min(20, Math.max(0, (qty[id] || 0) + Number(d)));
      update();
      if (!inSheet && d === '1') fly(btn.closest('.row').querySelector('img'));
      if (inSheet) { fill(); $(`#items .qty[data-id="${id}"] button[data-d="${d}"]`)?.focus(); }
      return;
    }
    if (e.target.closest('#order2[href="#menu"]')) sheet.close();
  });
  $('#open').addEventListener('click', () => { fill(); update(); $('#when').textContent = new Date().toLocaleString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }); sheet.showModal(); });
  $('#close').addEventListener('click', () => sheet.close());
  sheet.addEventListener('click', (e) => { if (e.target === sheet) sheet.close(); });
  sheet.addEventListener('input', update);

  /* kategori aktif mengikuti posisi gulir */
  const tabs = $$('.cats a'), groups = $$('.group');
  const spy = () => {
    let cur = 0;
    groups.forEach((g, i) => { if (g.getBoundingClientRect().top < innerHeight * 0.4) cur = i; });
    if (innerHeight + scrollY >= document.body.scrollHeight - 4) cur = groups.length - 1;
    tabs.forEach((t, i) => (i === cur ? t.setAttribute('aria-current', 'true') : t.removeAttribute('aria-current')));
  };
  addEventListener('scroll', spy, { passive: true });
  tabs.forEach((t, i) => t.addEventListener('click', () => setTimeout(() => tabs.forEach((x, j) => (i === j ? x.setAttribute('aria-current', 'true') : x.removeAttribute('aria-current'))), 60)));

  /* kertas menu berayun sekali saat papan terlihat */
  if (!calm) new IntersectionObserver((es, o) => es.forEach((x) => {
    if (!x.isIntersecting) return;
    o.disconnect();
    $$('.slip').forEach((s, i) => s.animate([9, -6, 3.5, -1.5, 0].map((r) => ({ transform: `rotate(${r}deg)` })), { duration: 1300, delay: i * 70, easing: 'ease-out', fill: 'backwards' }));
  }), { threshold: 0.35 }).observe($('.rail'));

  /* bagian halaman meluncur masuk saat terlihat */
  if (!calm) {
    const from = new Map();
    const io = new IntersectionObserver((es) => es.filter((x) => x.isIntersecting).forEach((x, i) => {
      const el = x.target;
      io.unobserve(el);
      el.style.opacity = '';
      el.animate([{ opacity: 0, transform: from.get(el) }, { opacity: 1, transform: 'none' }], { duration: 1150, delay: i * 150, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' });
    }), { rootMargin: '0px 0px -14% 0px' });
    const enter = (sel, how) => $$(sel).forEach((el, i) => { from.set(el, how(i)); el.style.opacity = '0'; io.observe(el); });
    enter('.info div', (i) => `translateX(${i % 2 ? 48 : -48}px)`);
    enter('.board-head, .group h2', () => 'translateX(-72px)');
    enter('.rail li', () => 'translateY(-48px)');
    enter('.shots img', () => 'translateX(96px) rotate(3deg)');
    enter('.row', (i) => `translateX(${i % 2 ? 72 : -72}px)`);
  }

  /* tiga langkah seduh: foto berganti mengikuti gulir */
  const seq = $('.seq');
  if (seq && !calm) {
    seq.classList.add('jalan');
    const items = [...seq.querySelectorAll('li')];
    const clamp = (v) => Math.min(1, Math.max(0, v));
    let wait = false;
    const draw = () => {
      wait = false;
      const r = seq.getBoundingClientRect(), p = clamp(-r.top / (r.height - innerHeight));
      const t = [1, clamp((p - 0.18) / 0.24), clamp((p - 0.6) / 0.24)];
      const cur = t[2] > 0.5 ? 2 : t[1] > 0.5 ? 1 : 0;
      items.forEach((li, i) => {
        li.style.setProperty('--t', t[i]);
        li.classList.toggle('on', i === cur);
      });
      seq.style.setProperty('--p', p);
    };
    addEventListener('scroll', () => { if (!wait) { wait = true; requestAnimationFrame(draw); } }, { passive: true });
    addEventListener('resize', draw);
    draw();
  }

  update();
  setInterval(update, 60000);
})();
