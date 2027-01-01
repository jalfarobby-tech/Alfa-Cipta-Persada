import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { WA, src, rp, DRINKS, SNACKS, SEATS, ITEMS } from './data.js';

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

function Seats({ seat, setSeat }) {
  const view = useRef(null);
  const i = SEATS.findIndex((s) => s.id === seat);
  const swipe = useRef(null);
  const pan = (e) => {
    if (calm()) return;
    const r = view.current.getBoundingClientRect();
    view.current.style.setProperty('--px', ((e.clientX - r.left) / r.width - 0.5).toFixed(3));
    view.current.style.setProperty('--py', ((e.clientY - r.top) / r.height - 0.5).toFixed(3));
  };
  const up = (e) => {
    if (swipe.current === null) return;
    const d = e.clientX - swipe.current;
    swipe.current = null;
    if (Math.abs(d) > 45) setSeat(SEATS[(i - Math.sign(d) + SEATS.length) % SEATS.length].id);
  };
  return (
    <section className="room wrap" id="tempat">
      <Slide as="h2">Pilih tempat duduk</Slide>
      <p className="lead">Kalau minum di sini, pilihanmu ikut terkirim bersama pesanan.</p>
      <Slide from="right" className="place">
        <div className="view" ref={view} onPointerMove={pan} onPointerDown={(e) => { swipe.current = e.clientX; }} onPointerUp={up} onPointerCancel={() => { swipe.current = null; }}>
          {SEATS.map((s, k) => (
            <img key={s.id} className={k === i ? 'on' : k < i ? 'before' : 'after'} src={src(s.id)} width="1200" height="900" alt={k === i ? `Area ${s.name.toLowerCase()}` : ''} loading="lazy" draggable="false" />
          ))}
        </div>
        <div className="seats" role="radiogroup" aria-label="Tempat duduk">
          {SEATS.map((s) => (
            <label key={s.id} className="seat">
              <input type="radio" name="seat" checked={seat === s.id} onChange={() => setSeat(s.id)} />
              <span><b>{s.name}</b><small>{s.count}</small><em>{s.text}</em></span>
            </label>
          ))}
        </div>
      </Slide>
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
