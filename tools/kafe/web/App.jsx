import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { WA, src, walkSrc, rp, DRINKS, SNACKS, SEATS, ITEMS } from './data.js';

const N = DRINKS.length;
const mod = (n) => ((n % N) + N) % N;
/* jarak terpendek di meja putar: -2 .. 2 */
const offsetOf = (i, pos) => { const d = mod(i - pos); return d > N / 2 ? d - N : d; };
const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const useIso = typeof window === 'undefined' ? useEffect : useLayoutEffect;

/* gambar minuman terbang ke keranjang */
function fly(id, from) {
  if (!from || calm() || !from.animate) return;
  const a = from.getBoundingClientRect();
  const size = 72;
  const img = document.createElement('img');
  img.src = src(id);
  img.alt = '';
  img.className = 'flyer';
  Object.assign(img.style, { left: `${a.left + a.width / 2 - size / 2}px`, top: `${a.top + a.height / 2 - size / 2}px` });
  document.body.appendChild(img);
  const dx = window.innerWidth / 2 - (a.left + a.width / 2);
  const dy = window.innerHeight - 40 - (a.top + a.height / 2);
  const anim = img.animate([
    { transform: 'translate(0,0) scale(1)', opacity: 1 },
    { transform: `translate(${dx * 0.45}px,${Math.min(dy * 0.2, 0) - 90}px) scale(1.25) rotate(-8deg)`, opacity: 1, offset: 0.4 },
    { transform: `translate(${dx}px,${dy}px) scale(.3) rotate(10deg)`, opacity: 0.3 },
  ], { duration: 750, easing: 'cubic-bezier(.4,.1,.4,1)' });
  anim.onfinish = anim.oncancel = () => img.remove();
}

/* kartu miring mengikuti kursor atau jari */
const tilt = {
  onPointerMove(e) {
    if (calm()) return;
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--rx', `${((e.clientY - r.top) / r.height - 0.5) * -9}deg`);
    e.currentTarget.style.setProperty('--ry', `${((e.clientX - r.left) / r.width - 0.5) * 11}deg`);
  },
  onPointerLeave(e) { e.currentTarget.style.removeProperty('--rx'); e.currentTarget.style.removeProperty('--ry'); },
};

/* muncul dari samping saat digulir; tanpa JS isinya tetap kelihatan */
function Slide({ as: Tag = 'div', from = 'left', delay = 0, className = '', children, ...rest }) {
  const ref = useRef(null);
  useIso(() => {
    const el = ref.current;
    if (calm() || !('IntersectionObserver' in window) || el.getBoundingClientRect().top < window.innerHeight * 0.92) return;
    el.classList.add('wait', 'from-' + from);
    const io = new IntersectionObserver(([x]) => {
      if (x.isIntersecting || x.boundingClientRect.top < 0) { el.classList.remove('wait'); io.disconnect(); }
    });
    io.observe(el);
    return () => io.disconnect();
  }, [from]);
  return <Tag ref={ref} className={`slide ${className}`} style={{ '--delay': `${delay}ms` }} {...rest}>{children}</Tag>;
}

function Stepper({ name, q, onChange }) {
  return (
    <span className={'step' + (q ? ' has' : '')}>
      {q > 0 && <button type="button" className="minus" aria-label={`Kurangi ${name}`} onClick={() => onChange(-1)}>−</button>}
      {q > 0 && <output key={q} aria-label={`Jumlah ${name}`}>{q}</output>}
      <button type="button" className="plus" aria-label={`Tambah ${name}`} onClick={(e) => onChange(1, e.currentTarget)}>+</button>
    </span>
  );
}

function Hero({ pos, setPos, add }) {
  const active = mod(pos), drink = DRINKS[active];
  const stage = useRef(null);
  const drag = useRef(null);
  const [dx, setDx] = useState(0);
  const [prev, setPrev] = useState(drink.bg);
  const last = useRef(drink.bg);
  useEffect(() => {
    const t = setTimeout(() => { last.current = drink.bg; setPrev(drink.bg); }, 800);
    setPrev(last.current);
    return () => clearTimeout(t);
  }, [drink.bg]);

  const down = (e) => {
    if (e.button > 0) return;
    drag.current = { x: e.clientX, w: stage.current.offsetWidth };
    stage.current.setPointerCapture(e.pointerId);
  };
  const move = (e) => {
    const s = stage.current;
    if (drag.current) { setDx((e.clientX - drag.current.x) / drag.current.w); return; }
    if (e.pointerType !== 'mouse' || calm()) return;
    const r = s.getBoundingClientRect();
    s.style.setProperty('--px', ((e.clientX - r.left) / r.width - 0.5).toFixed(3));
    s.style.setProperty('--py', ((e.clientY - r.top) / r.height - 0.5).toFixed(3));
  };
  const up = (e) => {
    if (!drag.current) return;
    const d = (e.clientX - drag.current.x) / drag.current.w;
    drag.current = null;
    setDx(0);
    if (Math.abs(d) > 0.1) setPos(pos - Math.sign(d) * Math.max(1, Math.round(Math.abs(d) * 2)));
  };
  const cancel = () => { drag.current = null; setDx(0); };
  const leave = () => { stage.current.style.removeProperty('--px'); stage.current.style.removeProperty('--py'); };

  return (
    <header className="hero" style={{ '--bg': drink.bg, '--deep': drink.deep, backgroundColor: prev }}>
      <div className="wipe" key={drink.id} aria-hidden="true" />
      <div className="strip wrap">
        <a href="./">Semua desain</a>
        <a href={`https://wa.me/${WA}?text=${encodeURIComponent('Halo, saya mau tanya desain Kafe.')}`} target="_blank" rel="noopener">Tanya desain ini</a>
      </div>
      <nav className="nav wrap" aria-label="Utama">
        <a className="brand" href="#atas">Kedai Teduh</a>
        <span className="links"><a href="#menu">Menu</a><a href="#tempat">Tempat</a><a href="#lokasi">Lokasi</a></span>
      </nav>
      <div className="intro wrap">
        <h1>Kopi mulai Rp12.000.</h1>
        <p>Buka setiap hari, 08.00 sampai 22.00. Minum di sini atau bawa pulang.</p>
      </div>
      <div className={'stage' + (dx ? ' dragging' : '')} ref={stage} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={cancel} onPointerLeave={leave}
        role="group" aria-roledescription="meja putar" aria-label="Geser untuk ganti minuman">
        <span className="bigname" key={drink.id} aria-hidden="true">{drink.short}</span>
        <span className="floor" aria-hidden="true" />
        {DRINKS.map((d, i) => {
          let o = offsetOf(i, pos) + dx * 2;
          if (o > N / 2) o -= N; else if (o < -N / 2) o += N;
          const a = Math.min(Math.abs(o), 2.5);
          return (
            <div className="glass" key={d.id} style={{ '--o': o, '--a': a, zIndex: 10 - Math.round(a * 3), opacity: a > 1.6 ? 0 : 1 - a * 0.35 }}>
              <img src={src(d.id)} width="720" height="900" alt={i === active ? d.name : ''} draggable="false" />
            </div>
          );
        })}
      </div>
      <div className="now wrap" aria-live="polite">
        <div className="nowtext" key={drink.id}>
          <h2>{drink.name}</h2>
          <p>{drink.text}</p>
        </div>
        <div className="turn">
          <button type="button" className="arrow" aria-label="Minuman sebelumnya" onClick={() => setPos(pos - 1)}><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7" /></svg></button>
          <button type="button" className="buybtn" onClick={() => add(drink.id, 1, stage.current)}>Tambah <b key={drink.id}>{rp(drink.price)}</b></button>
          <button type="button" className="arrow" aria-label="Minuman berikutnya" onClick={() => setPos(pos + 1)}><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7" /></svg></button>
        </div>
        <div className="dots">
          {DRINKS.map((d, i) => (
            <button type="button" key={d.id} aria-pressed={i === active} onClick={() => setPos(pos + offsetOf(i, pos))}>
              <i style={{ background: d.bg }} />{d.short}
            </button>
          ))}
        </div>
      </div>
    </header>
  );
}

function Menu({ qty, add }) {
  return (
    <section className="menu wrap" id="menu">
      <Slide as="h2">Menu</Slide>
      <ul className="cards">
        {DRINKS.map((d, i) => (
          <Slide as="li" key={d.id} from={i % 2 ? 'right' : 'left'} delay={(i % 5) * 70}>
            <div className="card" style={{ '--c': d.bg, '--d': d.deep }} {...tilt}>
              <div className="pic"><img src={src(d.id)} width="720" height="900" alt="" loading="lazy" /></div>
              <div className="info">
                <h3>{d.name}</h3>
                <p>{d.text}</p>
                <div className="buy"><b>{rp(d.price)}</b><Stepper name={d.name} q={qty[d.id] || 0} onChange={(n, el) => add(d.id, n, el && el.closest('.card').querySelector('img'))} /></div>
              </div>
            </div>
          </Slide>
        ))}
      </ul>
      <Slide as="h2" className="subhead">Teman ngopi</Slide>
      <ul className="foods">
        {SNACKS.map((s, i) => (
          <Slide as="li" key={s.id} from={i % 2 ? 'right' : 'left'}>
            <div><h3>{s.name}</h3><p>{s.text}</p></div>
            <b>{rp(s.price)}</b>
            <Stepper name={s.name} q={qty[s.id] || 0} onChange={(n) => add(s.id, n)} />
          </Slide>
        ))}
      </ul>
    </section>
  );
}

/* satu ruangan selayar penuh: digulir, kamera jalan dari bar ke meja lalu ke jendela */
const STEP = 18, FRAMES = STEP * (SEATS.length - 1) + 1;
const STOPS = [0.04, 0.5, 0.96];
const ease = (t) => Math.min(1, Math.max(0, t));
/* posisi gulir (0..1) ke nomor frame, dengan jeda di tiap tempat */
const frameAt = (p) => STEP * (ease((p - 0.12) / 0.32) + ease((p - 0.56) / 0.32));

function Seats({ seat, setSeat }) {
  const box = useRef(null), canvas = useRef(null);
  const [at, setAt] = useState(0);

  useEffect(() => {
    const sec = box.current, cv = canvas.current, ctx = cv.getContext('2d');
    let set = '', frames = [], ready = [], raf = 0, cur = 0, target = 0, near = false, shown = null;
    const draw = () => {
      let n = Math.round(cur), img = null;
      for (let k = 0; k < FRAMES && !img; k++) img = [n - k, n + k].map((i) => ready[i] && frames[i]).find(Boolean);
      if (!img || img === shown) return;
      shown = img;
      const s = Math.max(cv.width / img.naturalWidth, cv.height / img.naturalHeight);
      const w = img.naturalWidth * s, h = img.naturalHeight * s;
      ctx.drawImage(img, (cv.width - w) / 2, (cv.height - h) / 2, w, h);
      cv.classList.add('ready');
    };
    const tick = () => {
      cur += (target - cur) * 0.2;
      if (Math.abs(target - cur) < 0.05) cur = target;
      draw();
      raf = cur === target ? 0 : requestAnimationFrame(tick);
    };
    const load = () => {
      const want = window.innerHeight > window.innerWidth ? 'p' : 'l';
      if (!near || want === set) return;
      set = want;
      ready = [];
      const mine = ready;
      frames = Array.from({ length: FRAMES }, (_, n) => {
        const img = new Image();
        img.src = walkSrc(want, n);
        /* didekode di latar dulu supaya guliran tidak tersendat */
        img.decode().then(() => { mine[n] = true; if (!raf) raf = requestAnimationFrame(tick); }, () => {});
        return img;
      });
    };
    const scroll = () => {
      const r = sec.getBoundingClientRect();
      const p = ease(-r.top / Math.max(1, r.height - cv.clientHeight));
      const stop = p < 0.28 ? 0 : p < 0.72 ? 1 : 2;
      setAt(stop);
      /* gerak dikurangi: langsung loncat ke tiap tempat */
      target = calm() ? stop * STEP : frameAt(p);
      if (calm()) cur = target;
      if (!raf) raf = requestAnimationFrame(tick);
    };
    const size = () => {
      /* kanvas tidak perlu lebih tajam daripada gambarnya (630x1120 di HP, 1280x720 di desktop) */
      const tall = window.innerHeight > window.innerWidth;
      const d = Math.min(window.devicePixelRatio || 1, (tall ? 1120 : 720) / Math.max(1, cv.clientHeight));
      const w = Math.round(cv.clientWidth * d), h = Math.round(cv.clientHeight * d);
      /* bilah alamat HP memicu resize; kanvas hanya diganti kalau ukurannya berubah */
      if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; shown = null; }
      load(); scroll();
    };
    const io = new IntersectionObserver(([x]) => { if (x.isIntersecting) { near = true; load(); io.disconnect(); } }, { rootMargin: '150% 0px' });
    io.observe(sec);
    size();
    window.addEventListener('scroll', scroll, { passive: true });
    window.addEventListener('resize', size);
    return () => { io.disconnect(); cancelAnimationFrame(raf); window.removeEventListener('scroll', scroll); window.removeEventListener('resize', size); };
  }, []);

  const go = (k) => {
    const sec = box.current;
    const top = sec.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: top + STOPS[k] * (sec.offsetHeight - canvas.current.clientHeight), behavior: calm() ? 'auto' : 'smooth' });
  };
  const s = SEATS[at], chosen = seat === s.id;

  return (
    <section className="walk" id="tempat" ref={box}>
      <div className="pin">
        <picture>
          <source media="(orientation: portrait)" srcSet={walkSrc('p', 0)} />
          <img src={walkSrc('l', 0)} alt="Ruangan Kedai Teduh: bar, meja berdua, dan bangku di jendela" loading="lazy" />
        </picture>
        <canvas ref={canvas} aria-hidden="true" />
        <div className="head wrap">
          <h2>Pilih tempat duduk</h2>
          <p>Gulir untuk keliling ruangan.</p>
        </div>
        <div className="cap wrap">
          <div className="capin" key={s.id} aria-live="polite">
            <h3>{s.name}</h3>
            <p><b>{s.count}.</b> {s.text}</p>
          </div>
          <button type="button" className="sit" aria-pressed={chosen} onClick={() => setSeat(s.id)}>{chosen ? 'Tempat pilihanmu' : 'Duduk di sini'}</button>
          <div className="stops">
            {SEATS.map((x, k) => (
              <button type="button" key={x.id} aria-current={k === at ? 'true' : undefined} onClick={() => go(k)}>{x.name}</button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function Visit() {
  const [now, setNow] = useState(null);
  useEffect(() => {
    const read = () => {
      const p = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone: 'Asia/Jakarta' }).formatToParts(new Date());
      const get = (t) => Number(p.find((x) => x.type === t).value);
      setNow(get('hour') + get('minute') / 60);
    };
    read();
    const t = setInterval(read, 60000);
    return () => clearInterval(t);
  }, []);
  const open = now !== null && now >= 8 && now < 22;
  return (
    <section className="visit wrap" id="lokasi">
      <Slide as="h2">Mampir ke sini</Slide>
      <Slide className="hours">
        <p className={'status' + (open ? ' open' : '')}>{now === null ? 'Buka setiap hari' : open ? 'Sekarang buka, tutup 22.00' : 'Sekarang tutup, buka 08.00'}</p>
        <div className="day" aria-hidden="true">
          <span className="span" />
          {now !== null && <span className="mark" style={{ left: `${(now / 24) * 100}%` }} />}
        </div>
        <div className="scale" aria-hidden="true"><span style={{ left: '33.333%' }}>08.00</span><span style={{ left: '91.666%' }}>22.00</span></div>
      </Slide>
      <Slide as="dl" from="right">
        <div><dt>Alamat</dt><dd>Jalan Contoh No. 12, Jambi</dd></div>
        <div><dt>Jam</dt><dd>08.00 sampai 22.00</dd></div>
        <div><dt>Bayar</dt><dd>Tunai atau QRIS</dd></div>
      </Slide>
    </section>
  );
}

function Cart({ qty, add, mode, setMode, seat, setSeat }) {
  const box = useRef(null);
  const lines = ITEMS.filter((x) => qty[x.id]);
  const count = lines.reduce((n, x) => n + qty[x.id], 0);
  const total = lines.reduce((n, x) => n + qty[x.id] * x.price, 0);
  const seatName = SEATS.find((s) => s.id === seat).name;
  const href = `https://wa.me/${WA}?text=` + encodeURIComponent(
    `Halo, saya coba demo Kedai Teduh.\n${lines.map((x) => `${qty[x.id]}x ${x.name}`).join('\n')}\nTotal: ${rp(total)}\n${mode}${mode === 'Minum di sini' ? `, tempat: ${seatName}` : ''}`);
  const close = () => box.current.close();
  useEffect(() => { if (!count && box.current.open) box.current.close(); document.body.classList.toggle('has-cart', count > 0); }, [count]);
  return (
    <>
      {count > 0 && (
        <button type="button" className="cart" onClick={() => box.current.showModal()}>
          <span key={count} className="count">{count}</span>
          <span className="sum"><small>Total pesanan</small><b>{rp(total)}</b></span>
          <em>Lihat pesanan</em>
        </button>
      )}
      <dialog ref={box} className="sheet" aria-labelledby="judul-pesanan" onClick={(e) => { if (e.target === box.current) close(); }}>
        {count > 0 && <div className="paper">
          <div className="sheethead"><h2 id="judul-pesanan">Pesananmu</h2><button type="button" onClick={close}>Tutup</button></div>
          <ul className="lines">
            {lines.map((x) => (
              <li key={x.id}>
                <span><b>{x.name}</b><small>{rp(x.price * qty[x.id])}</small></span>
                <Stepper name={x.name} q={qty[x.id]} onChange={(n) => add(x.id, n)} />
              </li>
            ))}
          </ul>
          <div className="choice" role="radiogroup" aria-label="Cara ambil">
            {['Minum di sini', 'Bawa pulang'].map((m) => (
              <label key={m}><input type="radio" name="mode" checked={mode === m} onChange={() => setMode(m)} /><span>{m}</span></label>
            ))}
          </div>
          {mode === 'Minum di sini' && (
            <div className="choice three" role="radiogroup" aria-label="Duduk di">
              {SEATS.map((s) => (
                <label key={s.id}><input type="radio" name="seat2" checked={seat === s.id} onChange={() => setSeat(s.id)} /><span>{s.name}</span></label>
              ))}
            </div>
          )}
          <p className="total"><span>Total</span><b key={total}>{rp(total)}</b></p>
          <a className="send" href={href} target="_blank" rel="noopener">Kirim ke WhatsApp</a>
        </div>}
      </dialog>
    </>
  );
}

export default function App() {
  const [pos, setPos] = useState(0);
  const [qty, setQty] = useState({});
  const [mode, setMode] = useState('Minum di sini');
  const [seat, setSeat] = useState('bar');
  const add = useCallback((id, n, from) => {
    setQty((q) => ({ ...q, [id]: Math.min(20, Math.max(0, (q[id] || 0) + n)) }));
    if (n > 0 && from) fly(id, from);
  }, []);
  const bg = DRINKS[mod(pos)].bg;
  useEffect(() => { document.querySelector('meta[name=theme-color]').content = bg; }, [bg]);
  return (
    <div id="atas">
      <Hero pos={pos} setPos={setPos} add={add} />
      <main>
        <Menu qty={qty} add={add} />
        <Seats seat={seat} setSeat={setSeat} />
        <Visit />
      </main>
      <footer className="wrap">Contoh desain dari Alfa Cipta Persada. Nama, menu, harga, dan alamat hanya contoh. Gambar adalah render 3D.</footer>
      <Cart qty={qty} add={add} mode={mode} setMode={setMode} seat={seat} setSeat={setSeat} />
    </div>
  );
}
