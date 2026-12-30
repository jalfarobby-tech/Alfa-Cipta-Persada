(() => {
  const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)];
  const rp = (n) => 'Rp' + n.toLocaleString('id-ID');

  /* warna, foto, dan teks halaman depan mengikuti minuman yang dipilih */
  let now = 'aren';
  $$('.picks button').forEach((b) => b.addEventListener('click', () => {
    const d = b.dataset; now = d.k;
    $$('.picks button').forEach((x) => x.setAttribute('aria-pressed', x === b));
    $$('#shot img').forEach((i) => { const on = i.dataset.k === d.k; if (on) i.loading = 'eager'; i.classList.toggle('on', on); });
    document.documentElement.style.setProperty('--hero', d.bg);
    document.documentElement.style.setProperty('--on', d.fg);
    $('meta[name=theme-color]').content = d.bg;
    $('#nowname').textContent = d.name;
    $('#nowtext').textContent = d.text;
    $('#nowprice').textContent = rp(+d.price);
  }));
  $('#add').addEventListener('click', () => {
    $(`.step[data-id="${now}"] button[data-d="1"]`).click();
  });

  /* keranjang: jumlah, total, dan pesan WhatsApp */
  const qty = {};
  const update = () => {
    let n = 0, sum = 0; const lines = [];
    $$('.step').forEach((s) => {
      const q = qty[s.dataset.id] || 0;
      s.querySelector('output').textContent = q;
      s.classList.toggle('has', q > 0);
      if (q) { n += q; sum += q * s.dataset.price; lines.push(`${q}x ${s.dataset.name}`); }
    });
    const cart = $('#cart');
    cart.hidden = !n;
    document.body.classList.toggle('has-cart', n > 0);
    $('#count').textContent = `${n} item`;
    $('#total').textContent = rp(sum);
    const mode = $('input[name=mode]:checked').value;
    cart.href = 'https://wa.me/628197284796?text=' + encodeURIComponent(`Halo, saya coba demo Kedai Teduh.\n${lines.join('\n')}\nTotal: ${rp(sum)}\n${mode}`);
  };
  document.addEventListener('click', (e) => {
    const b = e.target.closest('.step button'); if (!b) return;
    const id = b.parentElement.dataset.id;
    qty[id] = Math.min(20, Math.max(0, (qty[id] || 0) + Number(b.dataset.d)));
    update();
  });
  $$('input[name=mode]').forEach((r) => r.addEventListener('change', update));

  /* dekatkan satu sudut ruangan */
  const room = $('#room');
  $$('.spots button').forEach((b) => b.addEventListener('click', () => {
    $$('.spots button').forEach((x) => x.setAttribute('aria-pressed', x === b));
    const z = +b.dataset.z, x = +b.dataset.x, y = +b.dataset.y;
    room.style.transform = `translate(${(50 - x) * z * (z > 1 ? 1 : 0)}%, ${(50 - y) * z * (z > 1 ? 1 : 0)}%) scale(${z})`;
    $('#roomtext').textContent = b.dataset.t;
  }));

  /* status buka, waktu Jambi (WIB) */
  const h = Number(new Intl.DateTimeFormat('en-GB', { hour: '2-digit', hourCycle: 'h23', timeZone: 'Asia/Jakarta' }).format(new Date()));
  const open = h >= 8 && h < 22;
  $('#status').textContent = open ? 'Buka, tutup 22.00' : 'Tutup, buka 08.00';
  $('#status').classList.toggle('open', open);
})();
