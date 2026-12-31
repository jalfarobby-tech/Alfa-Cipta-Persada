(() => {
  const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)];
  const rp = (n) => 'Rp' + n.toLocaleString('id-ID');
  const rows = $$('.row:not(.off)'), qty = {};
  const sheet = $('#sheet');

  /* buka atau tutup mengikuti jam perangkat pengunjung */
  const isOpen = () => { const h = new Date().getHours(); return h >= 7 && h < 17; };

  const update = () => {
    let n = 0, sum = 0; const lines = [];
    rows.forEach((r) => {
      const { id, name, price } = r.dataset, q = qty[id] || 0;
      $$(`.qty[data-id="${id}"]`).forEach((c) => { c.classList.toggle('has', q > 0); c.querySelector('output').textContent = q; });
      if (q) { n += q; sum += q * price; lines.push(`• ${q} x ${name}: ${rp(q * price)}`); }
    });
    const open = isOpen();
    $('#status').textContent = open ? 'Buka sekarang' : 'Sedang tutup';
    $('#status').classList.toggle('buka', open);
    $('#open').hidden = !n;
    $('#empty').hidden = !!n;
    $('#empty').textContent = open ? 'Belum ada pesanan. Mau kopi dulu?' : 'Kami sudah tutup. Buka lagi jam 07.00.';
    $('#count').textContent = `${n} item`;
    $('#total').textContent = $('#grand').textContent = rp(sum);
    $('#none').hidden = !!n;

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
    const btn = e.target.closest('.qty button');
    if (btn) {
      const id = btn.parentElement.dataset.id, inSheet = sheet.contains(btn), d = btn.dataset.d;
      qty[id] = Math.min(20, Math.max(0, (qty[id] || 0) + Number(d)));
      update();
      if (inSheet) { fill(); $(`#items .qty[data-id="${id}"] button[data-d="${d}"]`)?.focus(); }
      return;
    }
    if (e.target.closest('#order2[href="#menu"]')) sheet.close();
  });
  $('#open').addEventListener('click', () => { fill(); update(); sheet.showModal(); });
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

  update();
  setInterval(update, 60000);
})();
