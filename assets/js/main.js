/* Alfa Cipta Persada | Software & Digital Solutions
   Satu file JS untuk semua halaman: komponen reusable (navbar, footer, card, button) + render konten dari /data/*.json.
   Setiap halaman memakai <body data-page="..." data-root="...">  (root = "" di root, "../" di subfolder, "/" di 404). */
(() => {
  'use strict';

  const page = document.body.dataset.page || '';
  const root = document.body.dataset.root || '';
  const lang = document.body.dataset.lang || 'id';
  const slug = document.body.dataset.slug || '';
  let UI = {};                                              // string antarmuka (site.json -> ui), per bahasa
  const $ = (s, c = document) => c.querySelector(s);

  /* ---------- Helpers ---------- */
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const PAGE_ROUTE = /^(index\.html|services\.html|creative\.html|work\/|sistem-jastip\.html|template\/(?!kafe|kost-seruni|kopi-pagi|umroh|parfum)|portfolio\.html|contact\.html|blog\/)/;
  const url = (p) => {
    if (/^(https?:|mailto:|tel:|#)/.test(p)) return p;
    return lang === 'en' && PAGE_ROUTE.test(p) ? `${root}en/${p}` : root + p;
  };
  const waLink = (site, msg) =>
    `https://wa.me/${String(site.contact.whatsapp).replace(/\D/g, '')}?text=${encodeURIComponent(msg || (site.contact.waByPage || {})[page] || site.contact.waGreeting || '')}`;
  /* Gabungkan terjemahan ke data dasar: objek digabung per kunci, array berisi {id} digabung per id, lainnya diganti */
  const isObj = (v) => v && typeof v === 'object' && !Array.isArray(v);
  const merge = (a, b) => {
    if (Array.isArray(a) && Array.isArray(b)) {
      const keyed = (arr) => arr.every((x) => isObj(x) && x.id);
      return keyed(a) && keyed(b) ? a.map((x) => { const y = b.find((z) => z.id === x.id); return y ? merge(x, y) : x; }) : b;
    }
    if (isObj(a) && isObj(b)) { const o = { ...a }; Object.keys(b).forEach((k) => { o[k] = k in a ? merge(a[k], b[k]) : b[k]; }); return o; }
    return b;
  };
  const loadJSON = async (name) => {
    const r = await fetch(`${root}data/${name}.json`);
    if (!r.ok) throw new Error(`Gagal memuat ${name}.json`);
    const base = await r.json();
    if (lang === 'id') return base;
    try {
      const t = await fetch(`${root}data/${lang}/${name}.json`);
      return t.ok ? merge(base, await t.json()) : base;
    } catch (_) { return base; }
  };

  /* Data yang dibutuhkan tiap halaman (site.json selalu dimuat) */
  const NEEDS = {
    home: ['services', 'projects', 'stack', 'faq', 'blog'],
    services: ['services', 'stack', 'faq'],
    creative: ['services', 'stack', 'projects'],
    work: ['projects', 'services'],
    jastip: ['jastip'],
    template: ['template'],
    tjastip: ['template'],
    portfolio: ['projects', 'stack'],
    contact: ['services', 'stack'],
    products: ['products'],
    blog: ['blog'],
    article: ['blog'],
    notfound: []
  };

  /* ---------- Icons (outline) ---------- */
  const ICONS = {
    code: '<polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/>',
    layout: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M9 21V9"/>',
    layers: '<polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/>',
    smartphone: '<rect x="5" y="2" width="14" height="20" rx="2"/><line x1="12" y1="18" x2="12.01" y2="18"/>',
    chart: '<line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/>',
    zap: '<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>',
    globe: '<circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>',
    arrow: '<line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/>',
    message: '<path d="M21 11.5a8.4 8.4 0 0 1-9 8.4 8.5 8.5 0 0 1-3.8-.9L3 21l2-5.2A8.4 8.4 0 1 1 21 11.5z"/>',
    mail: '<rect x="2" y="4" width="20" height="16" rx="2"/><polyline points="22 6 12 13 2 6"/>',
    pin: '<path d="M21 10c0 7-9 13-9 13S3 17 3 10a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>',
    instagram: '<rect x="2" y="2" width="20" height="20" rx="5"/><circle cx="12" cy="12" r="4"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/>',
    github: '<path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.9a3.4 3.4 0 0 0-.9-2.6c3.1-.3 6.4-1.5 6.4-7a5.4 5.4 0 0 0-1.5-3.8 5 5 0 0 0-.1-3.8s-1.2-.4-3.9 1.5a13.4 13.4 0 0 0-7 0C6.4 1.6 5.2 2 5.2 2a5 5 0 0 0-.1 3.8A5.4 5.4 0 0 0 3.6 9.6c0 5.4 3.3 6.6 6.4 7a3.4 3.4 0 0 0-.9 2.6V22"/>',
    linkedin: '<path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6z"/><rect x="2" y="9" width="4" height="12"/><circle cx="4" cy="4" r="2"/>',
    link: '<path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/>',
    check: '<polyline points="20 6 9 17 4 12"/>',
    database: '<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/>',
    home: '<path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/>',
    menu: '<line x1="4" y1="7" x2="20" y2="7"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="17" x2="20" y2="17"/>',
    close: '<line x1="6" y1="6" x2="18" y2="18"/><line x1="18" y1="6" x2="6" y2="18"/>',
    tool: '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>'
  };
  const icon = (name) => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[name] || ICONS.code}</svg>`;

  /* ---------- Logo (SVG inline, dua tone silver) ---------- */
  const logoAG = () =>
    `<svg class="logo" viewBox="0 0 48 48" role="img" aria-label="Logo Alfa Cipta Persada"><defs><linearGradient id="aH" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".5" stop-color="#D4D5D9"/><stop offset="1" stop-color="#8B8C92"/></linearGradient><linearGradient id="bH" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#B4B6BB"/><stop offset=".55" stop-color="#7C7E85"/><stop offset="1" stop-color="#55575D"/></linearGradient></defs><polygon class="ch ch1" style="fill:url(#aH)" points="24,8.75 46,32.95 38.6,32.95 24,16.89 9.4,32.95 2,32.95"/><polygon class="ch ch2" style="fill:url(#bH)" points="24,21.79 39.87,39.25 32.47,39.25 24,29.93 15.53,39.25 8.13,39.25"/></svg>`;
  const logoA = (cls = '') =>
    `<svg class="logo ${cls}" viewBox="0 0 48 48" role="img" aria-label="Mark Alfa Cipta Persada"><polygon class="l1" points="24,8.75 46,32.95 38.6,32.95 24,16.89 9.4,32.95 2,32.95"/><polygon class="l2" points="24,21.79 39.87,39.25 32.47,39.25 24,29.93 15.53,39.25 8.13,39.25"/></svg>`;

  /* ---------- Komponen reusable ---------- */
  const brand = (site) =>
    `<a class="brand" href="${esc(url('index.html'))}" aria-label="${esc(site.brand.short)}, ${esc(UI.backHome)}">${logoA()}<span class="brand-text"><span>${esc(site.brand.companyMark[0])}</span> <span>${esc(site.brand.companyMark[1])}</span></span></a>`;

  const button = (label, href, { ghost = false, ext = false, ico = '' } = {}) =>
    `<a class="btn${ghost ? ' btn--ghost' : ''}" href="${esc(url(href))}"${ext ? ' target="_blank" rel="noopener"' : ''}>${esc(label)}${ico ? icon(ico) : ''}</a>`;

  const sectionHead = (eyebrow, title, text, extra = '') =>
    `<div class="section-head${extra ? ' section-head--row' : ''} reveal"><div><span class="eyebrow">${esc(eyebrow)}</span><h2>${esc(title)}</h2>${text ? `<p>${esc(text)}</p>` : ''}</div>${extra}</div>`;

  const pageHero = (eyebrow, title, text) =>
    `<section class="page-hero"><span class="diag diag--tr" aria-hidden="true"></span><div class="container fade-in"><span class="eyebrow">${esc(eyebrow)}</span><h1 class="title-line">${esc(title)}</h1>${text ? `<p>${esc(text)}</p>` : ''}</div></section>`;

  const checklist = (items = []) =>
    `<ul class="checklist">${items.map((t) => `<li>${icon('check')}<span>${esc(t)}</span></li>`).join('')}</ul>`;

  const serviceCard = (s, i = 0) =>
    `<a class="card service-card reveal" style="--d:${i * 0.06}s" href="${esc(url('services.html'))}#${esc(s.id)}"><span class="icon">${icon(s.icon)}</span><h3>${esc(s.title)}</h3><p>${esc(s.short)}</p><span class="card-link">${esc(UI.detail)} ${icon('arrow')}</span></a>`;

  const hostOf = (u) => { try { return new URL(u).host.replace(/^www\./, ''); } catch (_) { return ''; } };
  const thumbOf = (img, alt, link = '') => img
    ? `<div class="thumb thumb--shot"><div class="thumb-bar" aria-hidden="true"><i></i><i></i><i></i>${hostOf(link) ? `<span>${esc(hostOf(link))}</span>` : ''}</div><div class="thumb-img"><img src="${esc(url(img))}" alt="${esc(alt)}" loading="lazy" decoding="async" width="1200" height="575"></div></div>`
    : `<div class="thumb thumb--ph" aria-hidden="true">${logoA()}</div>`;

  const catLabel = (p, cats) => (cats.find((c) => c.id === p.category) || {}).label || p.category;

  /* Kartu proyek di Home (tautan ke portfolio) */
  const projectCard = (p, cats = [], i = 0) =>
    `<a class="card project-card reveal" style="--d:${i * 0.06}s" href="${esc(url('portfolio.html'))}#${esc(p.id)}">${thumbOf(p.image, p.title, p.link)}<div class="project-body"><span class="tag">${esc(catLabel(p, cats))}</span><h3>${esc(p.title)}</h3><p>${esc(p.summary)}</p><div class="tags">${(p.stack || []).map((t) => `<span class="tag">${esc(t)}</span>`).join('')}</div></div></a>`;

  /* Gambar responsif: varian kecil (360w) + utama, dimensi tetap agar tidak menggeser layout (CLS) */
  const picture = (m, { sizes = '100vw', eager = false, alt } = {}) => {
    const set = m.small ? ` srcset="${esc(url(m.small))} 360w,${m.mid ? ` ${esc(url(m.mid))} 540w,` : ''} ${esc(url(m.src))} ${m.w}w" sizes="${esc(sizes)}"` : '';
    return `<img src="${esc(url(m.src))}"${set} alt="${esc(alt !== undefined ? alt : (m.alt || ''))}" width="${m.w}" height="${m.h}" decoding="async"${eager ? ' fetchpriority="high"' : ' loading="lazy"'}>`;
  };

  /* Media karya kreatif (poster, desain, video) di Pilihan Karya */
  const mediaItem = (m, p) => {
    const cap = m.caption ? `<figcaption>${esc(m.caption)}</figcaption>` : '';
    const cls = `cm${m.wide ? ' cm--wide' : ''}${m.center ? ' cm--mid' : ''}${m.type === 'video' ? ' cm--video' : ''}`;
    if (m.type === 'video') {
      return `<figure class="${cls}"><video controls preload="none" playsinline${m.w && m.h ? ` style="aspect-ratio:${m.w}/${m.h}"` : ''}${m.poster ? ` poster="${esc(url(m.poster))}"` : ''} aria-label="${esc(m.alt || p.title)}">${m.webm ? `<source src="${esc(url(m.webm))}" type="video/webm">` : ''}${m.mp4 ? `<source src="${esc(url(m.mp4))}" type="video/mp4">` : ''}</video>${cap}</figure>`;
    }
    return `<figure class="${cls}"><img src="${esc(url(m.src))}" alt="${esc(m.alt || p.title)}" loading="lazy" decoding="async"${m.w && m.h ? ` width="${m.w}" height="${m.h}"` : ''}>${cap}</figure>`;
  };

  /* Kartu proyek di halaman Portfolio (bisa difilter) */
  const projectItem = (p, cats = [], i = 0) => {
    const link = (p.links || (p.link ? [{ url: p.link, label: p.linkLabel }] : [])).map((l) => `<a class="card-link" href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.label || UI.viewProject)} ${icon('arrow')}</a>`).join('');
    const meta = [p.client ? `<p class="meta"><b>${esc(UI.projClient)}:</b> ${esc(p.client)}</p>` : '', p.role ? `<p class="meta"><b>${esc(UI.projRole)}:</b> ${esc(p.role)}</p>` : '', (p.deliverables || []).length ? `<div class="deliv"><b>${esc(UI.projDeliverables)}</b><ul>${p.deliverables.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>` : '', p.note ? `<p class="meta">${esc(p.note)}</p>` : ''].join('');
    const gallery = (p.media || []).length ? `<div class="case-media">${p.media.map((m) => mediaItem(m, p)).join('')}</div>` : '';
    const tagsHtml = `<div class="tags">${(p.stack || []).map((t) => `<span class="tag">${esc(t)}</span>`).join('')}</div>`;
    const head = `<span class="tag">${esc(catLabel(p, cats))}</span><h3>${esc(p.title)}</h3>`;
    const linksHtml = link ? `<div class="links">${link}</div>` : '';
    const open = `<article class="card project-card reveal${p.lead || gallery ? ' is-lead' : ''}${gallery ? ' is-creative' : ''}" id="${esc(p.id)}" data-cat="${esc(p.category)}" style="--d:${(i % 3) * 0.06}s">`;
    if (p.caseStudy) {
      const cover = p.media.find((m) => m.type === 'image' && m.h > m.w);
      const href = url(`work/${p.caseStudy.slug}.html`);
      return `${open}<a class="cs-cover" href="${esc(href)}" tabindex="-1" aria-hidden="true">${picture(cover, { sizes: '(max-width: 860px) 88vw, 400px', alt: '', eager: i === 0 })}</a><div class="project-body cb"><div class="cb-main">${head}<p>${esc(p.summary)}</p><a class="card-link" href="${esc(href)}">${esc(p.caseStudy.view)} ${icon('arrow')}</a></div><div class="cb-side">${tagsHtml}${meta}</div></div></article>`;
    }
    if (gallery) return `${open}<div class="project-body cb"><div class="cb-main">${head}<p>${esc(p.summary)}</p></div><div class="cb-side">${tagsHtml}${meta}${linksHtml}</div></div>${gallery}</article>`;
    return `${open}${thumbOf(p.image, p.title, p.link)}<div class="project-body">${head}${p.need ? `<dl class="case"><div><dt>${esc(UI.caseNeed)}</dt><dd>${esc(p.need)}</dd></div><div><dt>${esc(UI.caseSolution)}</dt><dd>${esc(p.solution)}</dd></div><div><dt>${esc(UI.caseResult)}</dt><dd>${esc(p.result)}</dd></div></dl>` : `<p>${esc(p.summary)}</p>`}${tagsHtml}${meta}${linksHtml}</div></article>`;
  };

  const faqFor = (data) => {
    if (!data.faq) return [];
    const all = data.faq.items || [];
    return page === 'home' ? all.filter((i) => i.home) : all;
  };

  const faqSection = (data) => {
    const items = faqFor(data);
    if (!items.length) return '';
    const f = data.faq;
    const more = page === 'home' ? button(UI.allFaq, 'services.html#faq', { ghost: true, ico: 'arrow' }) : '';
    return `<section class="section" id="faq"><div class="container">
  ${sectionHead(f.eyebrow, f.title, f.text, more)}
  <div class="faq">${items.map((i) => `<details class="faq-item reveal"><summary><span>${esc(i.q)}</span><i aria-hidden="true"></i></summary><div class="faq-a"><p>${esc(i.a)}</p></div></details>`).join('')}</div>
</div></section>`;
  };

  /* ---------- Blog ---------- */
  const fmtDate = (d) => new Intl.DateTimeFormat(lang === 'en' ? 'en-US' : 'id-ID', { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(d));
  const postUrl = (p) => `blog/${p.id}.html`;
  const POST_ART = {
    'biaya-membuat-website-company-profile': `<svg viewBox="0 0 200 130" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect class="d" pathLength="1" style="--i:0" x="12" y="20" width="104" height="88" rx="8"/><path class="d" pathLength="1" style="--i:1" d="M12 40h104"/><circle class="d" pathLength="1" style="--i:2" cx="24" cy="30" r="2"/><circle class="d" pathLength="1" style="--i:2" cx="33" cy="30" r="2"/><path class="d" pathLength="1" style="--i:3" d="M26 58h50M26 70h72M26 82h40"/><rect class="d" pathLength="1" style="--i:4" x="26" y="92" width="26" height="9" rx="3"/><path class="d" pathLength="1" style="--i:5" d="M132 44h56"/><circle class="d" pathLength="1" style="--i:5" cx="150" cy="44" r="6"/><path class="d" pathLength="1" style="--i:6" d="M132 70h56"/><circle class="d" pathLength="1" style="--i:6" cx="174" cy="70" r="6"/><path class="d" pathLength="1" style="--i:7" d="M132 96h56"/><circle class="d" pathLength="1" style="--i:7" cx="160" cy="96" r="6"/></svg>`,
    'kapan-bisnis-butuh-sistem-sendiri': `<svg viewBox="0 0 200 130" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect class="d" pathLength="1" style="--i:0" x="10" y="26" width="84" height="78" rx="6"/><path class="d" pathLength="1" style="--i:1" d="M10 46h84M10 66h84M10 86h84M38 26v78M66 26v78"/><path class="d" pathLength="1" style="--i:2" d="M104 65h26"/><path class="d" pathLength="1" style="--i:2" d="m124 58 7 7-7 7"/><path class="d" pathLength="1" style="--i:3" d="M164 30 192 44 164 58 136 44Z"/><path class="d" pathLength="1" style="--i:4" d="M136 62l28 14 28-14"/><path class="d" pathLength="1" style="--i:5" d="M136 80l28 14 28-14"/><circle class="d" pathLength="1" style="--i:6" cx="164" cy="44" r="3"/></svg>`,
    'checklist-seo-website-baru': `<svg viewBox="0 0 200 130" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect class="d" pathLength="1" style="--i:0" x="10" y="16" width="96" height="98" rx="8"/><rect class="d" pathLength="1" style="--i:1" x="22" y="32" width="10" height="10" rx="2"/><path class="d" pathLength="1" style="--i:1" d="m24 37 3 3 5-6"/><path class="d" pathLength="1" style="--i:2" d="M42 37h46"/><rect class="d" pathLength="1" style="--i:3" x="22" y="56" width="10" height="10" rx="2"/><path class="d" pathLength="1" style="--i:3" d="m24 61 3 3 5-6"/><path class="d" pathLength="1" style="--i:4" d="M42 61h38"/><rect class="d" pathLength="1" style="--i:5" x="22" y="80" width="10" height="10" rx="2"/><path class="d" pathLength="1" style="--i:5" d="M42 85h30"/><circle class="d" pathLength="1" style="--i:6" cx="148" cy="62" r="26"/><path class="d" pathLength="1" style="--i:7" d="m167 81 22 24"/><path class="d" pathLength="1" style="--i:8" d="M136 62h24M148 50v24"/></svg>`,
  };

  const postCard = (p, i = 0) =>
    `<a class="card post-card reveal" style="--d:${i * 0.06}s" href="${esc(url(postUrl(p)))}"><div class="post-art" aria-hidden="true">${POST_ART[p.id] || ''}</div><div class="post-meta"><time datetime="${esc(p.date)}">${esc(fmtDate(p.date))}</time><span>${esc(p.minutes)} ${esc(UI.minRead)}</span></div><h3>${esc(p.title)}</h3><p>${esc(p.excerpt)}</p><div class="tags">${(p.tags || []).map((t) => `<span class="tag">${esc(t)}</span>`).join('')}</div><span class="card-link">${esc(UI.readMore)} ${icon('arrow')}</span></a>`;
  const sortedPosts = (blog) => [...blog.posts].sort((a, b) => b.date.localeCompare(a.date));
  const blogSection = (site, blog) => {
    const i = site.home.blogIntro;
    return `<section class="section"><div class="container">
  ${sectionHead(i.eyebrow, i.title, i.text, button(UI.allArticles, 'blog/', { ghost: true, ico: 'arrow' }))}
  <div class="grid grid--3 post-list">${sortedPosts(blog).slice(0, 3).map(postCard).join('')}</div>
</div></section>`;
  };

  /* Pilihan layanan di formulir: dikelompokkan Software / Creative */
  const svcOptions = (services) => {
    const o = (t) => `<option value="${esc(t)}">${esc(t)}</option>`;
    const cr = (services.creative && services.creative.formOptions) || [];
    return `<option value="">${esc(UI.formServicePh)}</option><optgroup label="${esc(UI.formGroupSoftware)}">${services.services.map((x) => o(x.title)).join('')}</optgroup>${cr.length ? `<optgroup label="${esc(UI.formGroupCreative)}">${cr.map(o).join('')}</optgroup>` : ''}${o(UI.formOther)}`;
  };

  const flyForm = (id, hero, services) => `<form class="fly${hero ? ' fly--hero' : ''}" id="${id}" aria-label="${esc(UI.cardTitle)}"><div class="fly-form">
      <h3>${esc(UI.cardTitle)}</h3><p>${esc(UI.cardSub)}</p>
      <div class="field"><label for="${id}-name">${esc(UI.formName)}</label><input id="${id}-name" name="name" type="text" autocomplete="name" required placeholder="${esc(UI.formNamePh)}"></div>
      <div class="field"><label for="${id}-svc">${esc(UI.formService)}</label><select id="${id}-svc" name="service">${svcOptions(services)}</select></div>
      <div class="field"><label for="${id}-msg">${esc(UI.formMessage)}</label><input id="${id}-msg" name="message" type="text" required placeholder="${esc(UI.formMessagePh)}"></div>
      <button class="btn" type="submit">${esc(UI.sendWa)}</button></div></form>`;

  const ctaBand = (site, withSlot, services) => {
    const c = site.home.cta;
    const body = `<span class="eyebrow">${esc(c.eyebrow)}</span><h2>${esc(c.title)}</h2><p>${esc(c.text)}</p><div class="btn-row">${button(UI.chatWa, waLink(site), { ext: true, ico: 'message' })}${button(UI.contactPage, 'contact.html', { ghost: true })}</div>`;
    return `<section class="cta-band${withSlot ? ' cta-split' : ''}"><span class="diag diag--tr" aria-hidden="true"></span><span class="diag diag--bl" aria-hidden="true"></span><div class="container reveal">${withSlot ? `<div class="cta-text">${body}</div><div class="fly-slot" id="fly-slot">${flyForm('cta-card', false, services)}</div>` : body}</div></section>`;
  };


  /* ---------- Header & Footer ---------- */
  /* Pengalih bahasa: tampil hanya di halaman yang punya padanan */
  const REL = { home: 'index.html', services: 'services.html', creative: 'creative.html', jastip: 'sistem-jastip.html', template: 'template/', tjastip: 'template/jastip.html', portfolio: 'portfolio.html', contact: 'contact.html', blog: 'blog/' };
  const relPath = () => (page === 'article' ? `blog/${slug}.html` : page === 'work' ? `work/${slug}.html` : REL[page]);
  const langSwitch = () => {
    const rel = relPath();
    if (!rel) return '';
    const href = lang === 'en' ? root + rel : `${root}en/${rel}`;
    return `<a class="lang-switch" href="${esc(href)}" hreflang="${esc(UI.switchLang)}" lang="${esc(UI.switchLang)}" aria-label="${esc(UI.switchCode)}: ${esc(UI.switchLabel)}">${esc(UI.switchCode)}</a>`;
  };

  function renderHeader(site) {
    const links = site.nav
      .filter((n) => !n.hidden)
      .map((n) => `<li><a href="${esc(url(n.href))}"${n.page === page || (n.page === 'blog' && page === 'article') || (n.page === 'services' && page === 'creative') || (n.page === 'template' && page === 'tjastip') || (n.page === 'portfolio' && page === 'work') ? ' aria-current="page"' : ''}>${esc(n.label)}</a></li>`)
      .join('');
    $('#site-header').innerHTML = `<div class="container nav">${brand(site)}<nav id="nav-menu" class="nav-menu" aria-label="${esc(UI.menuLabel)}"><ul>${links}</ul><a class="btn btn--sm nav-cta" href="${esc(url('contact.html'))}">${esc(UI.hire)}</a></nav>${langSwitch()}<button class="burger" type="button" aria-label="${esc(UI.menuOpen)}" aria-expanded="false" aria-controls="nav-menu"><span></span><span></span><span></span></button></div>`;
  }

  /* Bar navigasi bawah (ponsel): menu utama selalu terlihat dan mudah dijangkau ibu jari */
  function renderTabbar(site) {
    if (page === 'notfound' || page === 'tjastip' || $('.tabbar')) return;
    const item = (href, ico, label, cur) => `<a class="tab${cur ? ' is-current' : ''}" href="${esc(url(href))}"${cur ? ' aria-current="page"' : ''}>${icon(ico)}<span>${esc(label)}</span></a>`;
    const label = (key) => (site.nav.find((n) => n.page === key) || {}).label || key;
    const nav = document.createElement('nav');
    nav.className = 'tabbar';
    nav.setAttribute('aria-label', UI.menuLabel);
    nav.innerHTML =
      item('index.html', 'home', label('home'), page === 'home') +
      item('services.html', 'layers', label('services'), page === 'services' || page === 'creative') +
      item('template/', 'layout', label('template'), page === 'template') +
      `<a class="tab tab--wa" href="${esc(waLink(site))}" target="_blank" rel="noopener">${icon('message')}<span>${esc(UI.wa)}</span></a>` +
      `<button class="tab tab--menu" type="button" aria-expanded="false" aria-controls="nav-menu">${icon('menu')}<span>Menu</span></button>`;
    document.body.appendChild(nav);
    document.body.classList.add('has-tabbar');
    const header = $('#site-header');
    const btn = $('.tab--menu', nav);
    const sync = () => {
      const open = header.classList.contains('menu-open');
      btn.setAttribute('aria-expanded', String(open));
      btn.innerHTML = `${icon(open ? 'close' : 'menu')}<span>${open ? esc(UI.menuClose.split(' ')[0]) : 'Menu'}</span>`;
    };
    btn.addEventListener('click', () => $('.burger', header).click());
    new MutationObserver(sync).observe(header, { attributes: true, attributeFilter: ['class'] });
  }

  function renderFooter(site) {
    const links = site.nav.filter((n) => !n.hidden).map((n) => `<li><a href="${esc(url(n.href))}">${esc(n.label)}</a></li>`).join('');
    const social = (site.social || [])
      .filter((s) => s.url)
      .map((s) => `<a href="${esc(s.url)}" target="_blank" rel="noopener" aria-label="${esc(s.name)}">${icon(s.icon)}</a>`)
      .join('');
    $('#site-footer').innerHTML = `<span class="diag diag--tr" aria-hidden="true"></span><div class="container"><div class="footer-grid"><div>${brand(site)}<p class="subbrand">${esc(site.brand.name)}</p><p>${esc(site.brand.acpTagline)}. ${esc(site.brand.fullName)} by ${esc(site.owner.name)}.</p>${site.brand.ciptainNote ? `<p class="ciptain">${esc(site.brand.ciptainNote)}</p>` : ''}${social ? `<div class="social">${social}</div>` : ''}</div><div><h3>${esc(UI.footerMenu)}</h3><ul class="footer-links">${links}</ul></div><div><h3>${esc(UI.footerContact)}</h3><ul class="footer-contact"><li>${icon('mail')}<a href="mailto:${esc(site.contact.email)}">${esc(site.contact.email)}</a></li><li>${icon('message')}<a href="${esc(waLink(site))}" target="_blank" rel="noopener">${esc(site.contact.whatsappDisplay)}</a></li><li>${icon('pin')}<span>${esc(site.contact.location)}</span></li></ul></div></div><div class="footer-bottom"><span>&copy; ${new Date().getFullYear()} ${esc(site.brand.fullName)}. ${esc(UI.rights)}</span><span>${esc(site.brand.tagline)}</span></div></div>`;
  }

  /* ---------- Halaman: Home ---------- */
  const SVC_ART = {
    'web-development': `<svg viewBox="0 0 160 110" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect class="d" pathLength="1" style="--i:0" x="14" y="14" width="132" height="86" rx="7"/><path class="d" pathLength="1" style="--i:1" d="M14 32h132"/><circle class="d" pathLength="1" style="--i:2" cx="26" cy="23" r="1.8"/><circle class="d" pathLength="1" style="--i:2" cx="34" cy="23" r="1.8"/><path class="d" pathLength="1" style="--i:3" d="M28 48h50M28 60h36"/><rect class="d" pathLength="1" style="--i:4" x="28" y="74" width="30" height="14" rx="3"/><rect class="d" pathLength="1" style="--i:5" x="88" y="44" width="44" height="42" rx="5"/><path class="d" pathLength="1" style="--i:6" d="m92 80 12-14 9 9 7-7 8 12"/></svg>`,
    'system-development': `<svg viewBox="0 0 160 110" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path class="d" pathLength="1" style="--i:0" d="M80 14 130 34 80 54 30 34Z"/><path class="d" pathLength="1" style="--i:1" d="M30 52l50 20 50-20"/><path class="d" pathLength="1" style="--i:2" d="M30 70l50 20 50-20"/><circle class="d" pathLength="1" style="--i:3" cx="80" cy="34" r="3.5"/></svg>`,
    'application-development': `<svg viewBox="0 0 160 110" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect class="d" pathLength="1" style="--i:0" x="52" y="8" width="56" height="94" rx="10"/><path class="d" pathLength="1" style="--i:1" d="M72 15h16"/><rect class="d" pathLength="1" style="--i:2" x="60" y="28" width="40" height="16" rx="4"/><rect class="d" pathLength="1" style="--i:3" x="60" y="50" width="40" height="16" rx="4"/><path class="d" pathLength="1" style="--i:4" d="M60 76h26"/><path class="d" pathLength="1" style="--i:5" d="M64 92h6M77 92h6M90 92h6"/><rect class="d" pathLength="1" style="--i:6" x="118" y="40" width="28" height="22" rx="5"/><path class="d" pathLength="1" style="--i:7" d="M124 49h16M124 55h9"/></svg>`,
    'business-dashboard': `<svg viewBox="0 0 160 110" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path class="d" pathLength="1" style="--i:0" d="M16 92h128"/><rect class="d" pathLength="1" style="--i:1" x="26" y="66" width="13" height="26" rx="2"/><rect class="d" pathLength="1" style="--i:2" x="48" y="52" width="13" height="40" rx="2"/><rect class="d" pathLength="1" style="--i:3" x="70" y="60" width="13" height="32" rx="2"/><rect class="d" pathLength="1" style="--i:4" x="92" y="38" width="13" height="54" rx="2"/><path class="d" pathLength="1" style="--i:5" d="M24 46 50 36l22 10 28-24 30 10"/><circle class="d" pathLength="1" style="--i:6" cx="130" cy="32" r="3"/></svg>`,
    'automation': `<svg viewBox="0 0 160 110" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect class="d" pathLength="1" style="--i:0" x="10" y="36" width="38" height="34" rx="7"/><path class="d" pathLength="1" style="--i:1" d="M20 50h18M20 58h12"/><circle class="d" pathLength="1" style="--i:2" cx="80" cy="53" r="13"/><circle class="d" pathLength="1" style="--i:3" cx="80" cy="53" r="4"/><path class="d" pathLength="1" style="--i:4" d="M80 34v6M80 66v6M61 53h6M93 53h6"/><rect class="d" pathLength="1" style="--i:5" x="112" y="36" width="38" height="34" rx="7"/><path class="d" pathLength="1" style="--i:6" d="m123 54 6 6 11-12"/><path class="d" pathLength="1" style="--i:7" d="M50 53h14M96 53h14"/><path class="d" pathLength="1" style="--i:8" d="M130 78c0 18-100 18-100 0"/><path class="d" pathLength="1" style="--i:9" d="m25 74 5 6 6-5"/></svg>`,
    'digital-solutions': `<svg viewBox="0 0 160 110" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect class="d" pathLength="1" style="--i:0" x="18" y="24" width="124" height="70" rx="10"/><rect class="d" pathLength="1" style="--i:1" x="34" y="40" width="22" height="18" rx="3"/><path class="d" pathLength="1" style="--i:2" d="M34 49h22M45 40v18"/><path class="d" pathLength="1" style="--i:3" d="M34 76h42M34 84h26"/><path class="d" pathLength="1" style="--i:4" d="M96 54c5 4 5 12 0 16"/><path class="d" pathLength="1" style="--i:5" d="M105 47c9 8 9 20 0 28"/><path class="d" pathLength="1" style="--i:6" d="M114 40c13 12 13 28 0 40"/></svg>`,
  };

  const CR_ART = {
    'creative-direction': `<svg viewBox="0 0 160 110" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect class="d" pathLength="1" style="--i:0" x="12" y="10" width="136" height="90" rx="6"/><rect class="d" pathLength="1" style="--i:1" x="22" y="20" width="40" height="30" rx="3" fill="currentColor" fill-opacity="0.14"/><rect class="d" pathLength="1" style="--i:2" x="68" y="20" width="30" height="16" rx="3"/><rect class="d" pathLength="1" style="--i:3" x="104" y="20" width="34" height="40" rx="3" fill="currentColor" fill-opacity="0.14"/><rect class="d" pathLength="1" style="--i:4" x="68" y="42" width="30" height="22" rx="3"/><circle class="d" pathLength="1" style="--i:5" cx="40" cy="72" r="10" fill="currentColor" fill-opacity="0.5"/><path class="d" pathLength="1" style="--i:6" d="M62 76h30M62 86h20"/><path class="d" pathLength="1" style="--i:7" d="M30 94C60 102 92 98 120 80" stroke-opacity="0.7"/><path class="d" pathLength="1" style="--i:8" d="m113 74 8 5-9 3"/></svg>`,
    'brand-identity': `<svg viewBox="0 0 160 110" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect class="d" pathLength="1" style="--i:0" x="16" y="14" width="62" height="62" rx="12"/><circle class="d" pathLength="1" style="--i:1" cx="47" cy="45" r="20" stroke-opacity="0.6"/><path class="d" pathLength="1" style="--i:2" d="M33 62 47 28 61 62"/><path class="d" pathLength="1" style="--i:3" d="M38.5 52h17"/><path class="d" pathLength="1" style="--i:4" d="M47 8v74M10 45h74" stroke-opacity="0.35"/><rect class="d" pathLength="1" style="--i:5" x="96" y="14" width="20" height="20" rx="4" fill="currentColor" fill-opacity="0.5"/><rect class="d" pathLength="1" style="--i:6" x="120" y="14" width="20" height="20" rx="4" fill="currentColor" fill-opacity="0.25"/><rect class="d" pathLength="1" style="--i:7" x="96" y="38" width="20" height="20" rx="4" fill="currentColor" fill-opacity="0.12"/><rect class="d" pathLength="1" style="--i:8" x="120" y="38" width="20" height="20" rx="4"/><path class="d" pathLength="1" style="--i:9" d="M96 78h44M96 88h30M96 98h38"/><path class="d" pathLength="1" style="--i:10" d="M16 92h62"/></svg>`,
    'graphic-design': `<svg viewBox="0 0 160 110" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect class="d" pathLength="1" style="--i:0" x="40" y="6" width="66" height="96" rx="4"/><rect class="d" pathLength="1" style="--i:1" x="48" y="14" width="50" height="38" rx="2" fill="currentColor" fill-opacity="0.14"/><path class="d" pathLength="1" style="--i:2" d="M48 52 98 14" stroke-opacity="0.6"/><rect class="d" pathLength="1" style="--i:3" x="48" y="60" width="50" height="7" rx="1" fill="currentColor" fill-opacity="0.5"/><rect class="d" pathLength="1" style="--i:4" x="48" y="71" width="36" height="7" rx="1" fill="currentColor" fill-opacity="0.3"/><path class="d" pathLength="1" style="--i:5" d="M48 88h50M48 94h30"/><circle class="d" pathLength="1" style="--i:6" cx="20" cy="28" r="9" fill="currentColor" fill-opacity="0.4"/><circle class="d" pathLength="1" style="--i:7" cx="20" cy="54" r="9"/><rect class="d" pathLength="1" style="--i:8" x="114" y="52" width="34" height="34" rx="5"/><circle class="d" pathLength="1" style="--i:9" cx="131" cy="69" r="8" fill="currentColor" fill-opacity="0.2"/><path class="d" pathLength="1" style="--i:10" d="M30 14h6M38 6v6" stroke-opacity="0.7"/><path class="d" pathLength="1" style="--i:11" d="M116 94h6M112 104v-6" stroke-opacity="0.7"/></svg>`,
    'motion-graphics': `<svg viewBox="0 0 160 110" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect class="d" pathLength="1" style="--i:0" x="12" y="8" width="136" height="64" rx="6"/><path class="d" pathLength="1" style="--i:1" d="M30 58Q76 -6 122 56" stroke-opacity="0.5"/><circle class="d" pathLength="1" style="--i:2" cx="30" cy="58" r="4" fill="currentColor" fill-opacity="0.08"/><circle class="d" pathLength="1" style="--i:3" cx="53" cy="34" r="5" fill="currentColor" fill-opacity="0.14"/><circle class="d" pathLength="1" style="--i:4" cx="76" cy="25" r="6" fill="currentColor" fill-opacity="0.22"/><circle class="d" pathLength="1" style="--i:5" cx="99" cy="33" r="7" fill="currentColor" fill-opacity="0.35"/><circle class="d" pathLength="1" style="--i:6" cx="122" cy="56" r="10" fill="currentColor" fill-opacity="0.55"/><path class="d" pathLength="1" style="--i:7" d="M12 90h136"/><path class="d" pathLength="1" style="--i:8" d="M32 84l5 6-5 6-5-6z" fill="currentColor" fill-opacity="0.5"/><path class="d" pathLength="1" style="--i:9" d="M76 84l5 6-5 6-5-6z"/><path class="d" pathLength="1" style="--i:10" d="M120 84l5 6-5 6-5-6z"/><path class="d" pathLength="1" style="--i:11" d="M92 78v24"/><path class="d" pathLength="1" style="--i:12" d="M88 78h8l-4 5z" fill="currentColor" fill-opacity="0.7"/></svg>`,
    'audio-production': `<svg viewBox="0 0 160 110" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path class="d" pathLength="1" style="--i:0" d="M16 30V38"/><path class="d" pathLength="1" style="--i:1" d="M24 25V43"/><path class="d" pathLength="1" style="--i:2" d="M32 20V48"/><path class="d" pathLength="1" style="--i:3" d="M40 26V42"/><path class="d" pathLength="1" style="--i:4" d="M48 14V54"/><path class="d" pathLength="1" style="--i:5" d="M56 21V47"/><path class="d" pathLength="1" style="--i:6" d="M64 8V60"/><path class="d" pathLength="1" style="--i:7" d="M72 18V50"/><path class="d" pathLength="1" style="--i:8" d="M80 12V56"/><path class="d" pathLength="1" style="--i:9" d="M88 23V45"/><path class="d" pathLength="1" style="--i:10" d="M96 16V52"/><path class="d" pathLength="1" style="--i:11" d="M104 27V41"/><path class="d" pathLength="1" style="--i:12" d="M112 20V48"/><path class="d" pathLength="1" style="--i:13" d="M120 25V43"/><path class="d" pathLength="1" style="--i:14" d="M128 29V39"/><path class="d" pathLength="1" style="--i:15" d="M136 31V37"/><path class="d" pathLength="1" style="--i:16" d="M144 32V36"/><path class="d" pathLength="1" style="--i:17" d="M36 66v34M80 66v34M124 66v34" stroke-opacity="0.5"/><rect class="d" pathLength="1" style="--i:18" x="29" y="78" width="14" height="7" rx="2" fill="currentColor" fill-opacity="0.5"/><rect class="d" pathLength="1" style="--i:19" x="73" y="70" width="14" height="7" rx="2" fill="currentColor" fill-opacity="0.3"/><rect class="d" pathLength="1" style="--i:20" x="117" y="88" width="14" height="7" rx="2" fill="currentColor" fill-opacity="0.5"/></svg>`,
    'creative-quality-control': `<svg viewBox="0 0 160 110" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect class="d" pathLength="1" style="--i:0" x="14" y="10" width="92" height="80" rx="6"/><rect class="d" pathLength="1" style="--i:1" x="22" y="18" width="76" height="10" rx="2" fill="currentColor" fill-opacity="0.14"/><path class="d" pathLength="1" style="--i:2" d="M22 38h50M22 46h64M22 54h40"/><rect class="d" pathLength="1" style="--i:3" x="22" y="62" width="34" height="20" rx="2"/><path class="d" pathLength="1" style="--i:4" d="M90 10v80" stroke-opacity="0.4"/><path class="d" pathLength="1" style="--i:5" d="m118 22 4 4 7-8"/><path class="d" pathLength="1" style="--i:6" d="M134 22h14"/><path class="d" pathLength="1" style="--i:7" d="m118 40 4 4 7-8"/><path class="d" pathLength="1" style="--i:8" d="M134 40h14"/><path class="d" pathLength="1" style="--i:9" d="m118 58 4 4 7-8"/><path class="d" pathLength="1" style="--i:10" d="M134 58h14"/><circle class="d" pathLength="1" style="--i:11" cx="86" cy="76" r="16" fill="currentColor" fill-opacity="0.08"/><path class="d" pathLength="1" style="--i:12" d="M98 88l14 14"/><path class="d" pathLength="1" style="--i:13" d="m79 76 5 5 9-10"/></svg>`
  };

  const FLOW_ART = {
    build: `<svg viewBox="0 0 240 150" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <rect class="d" pathLength="1" style="--i:0" x="22" y="20" width="156" height="104" rx="8"/><path class="d" pathLength="1" style="--i:1" d="M22 42h156"/>
      <path class="d" pathLength="1" style="--i:2" d="M38 62h58M38 78h98M38 94h74"/>
      <rect class="d" pathLength="1" style="--i:3" x="146" y="50" width="62" height="88" rx="9" fill="#0B0B0D"/><path class="d" pathLength="1" style="--i:4" d="M160 70h34M160 84h34M160 98h20"/>
      <circle class="d" pathLength="1" style="--i:2" cx="36" cy="31" r="2"/><circle class="d" pathLength="1" style="--i:2" cx="45" cy="31" r="2"/><rect class="caret" x="117" y="88" width="1.6" height="11" rx=".8" fill="currentColor" stroke="none"/></svg>`,
    automate: `<svg viewBox="0 0 240 150" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <rect class="d" pathLength="1" style="--i:0" x="14" y="52" width="50" height="46" rx="9"/><path class="d" pathLength="1" style="--i:1" d="M27 68h24M27 76h24M27 84h14"/>
      <rect class="d" pathLength="1" style="--i:1" x="95" y="52" width="50" height="46" rx="9"/><circle class="d" pathLength="1" style="--i:2" cx="120" cy="75" r="8"/><path class="d" pathLength="1" style="--i:2" d="M120 61v6M120 83v6M106 75h6M128 75h6"/>
      <rect class="d" pathLength="1" style="--i:2" x="176" y="52" width="50" height="46" rx="9"/><path class="d" pathLength="1" style="--i:4" d="m190 76 7 7 14-16"/>
      <path class="d" pathLength="1" style="--i:3" d="M66 75h27M147 75h27" stroke-dasharray="1"/><circle class="dot" cx="68" cy="75" r="3" fill="currentColor" stroke="none"/></svg>`,
    grow: `<svg viewBox="0 0 240 150" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path class="d" pathLength="1" style="--i:0" d="M22 128h196"/>
      <rect class="b" style="--i:1" x="36" y="100" width="22" height="28" rx="3" fill="currentColor" fill-opacity=".18"/><rect class="b" style="--i:2" x="72" y="86" width="22" height="42" rx="3" fill="currentColor" fill-opacity=".18"/>
      <rect class="b" style="--i:3" x="108" y="70" width="22" height="58" rx="3" fill="currentColor" fill-opacity=".18"/><rect class="b" style="--i:4" x="144" y="52" width="22" height="76" rx="3" fill="currentColor" fill-opacity=".18"/>
      <rect class="b hot" style="--i:5" x="180" y="32" width="22" height="96" rx="3" fill="currentColor" fill-opacity=".28"/>
      <path class="d" pathLength="1" style="--i:6" d="M30 88 76 72l36-16 36-18 40-16"/><path class="d" pathLength="1" style="--i:8" d="m196 18 10 4-4 10"/></svg>`
  };

  const groupHead = (g) => `<div class="group-head reveal"><span class="group-no" aria-hidden="true">${esc(g.no || '')}</span><div><h2>${esc(g.title)}</h2>${g.tagline ? `<p class="group-tag">${esc(g.tagline)}</p>` : ''}<p>${esc(g.text)}</p></div></div>`;

  const creativeCard = (v, i) => `<article class="cr-card reveal" style="--d:${(i % 3) * 0.07}s"><div class="cr-art" data-k="${esc(v.id)}" aria-hidden="true">${SVC_ART[v.id] || ''}</div><span class="cr-no" aria-hidden="true">${String(i + 1).padStart(2, '0')}</span><h3>${esc(v.title)}</h3><p>${esc(v.short)}</p><a class="card-link" href="${esc(url('creative.html'))}#${esc(v.id)}" aria-label="${esc(UI.learnService)}: ${esc(v.title)}">${esc(UI.learnService)} ${icon('arrow')}</a></article>`;

  const flowSection = (f) => `<section class="section section--alt flow"><div class="container">
  ${sectionHead(f.eyebrow, f.title, f.text)}
  <div class="grid grid--3"><i class="flow-rail" aria-hidden="true"></i>${f.items.map((it, i) => `<article class="flow-card reveal" style="--d:${(i * 0.18).toFixed(2)}s"><span class="flow-no" aria-hidden="true">${String(i + 1).padStart(2, '0')}</span><div class="flow-art">${FLOW_ART[it.id] || ''}</div><span class="eyebrow">${esc(it.label)}</span><h3>${esc(it.title)}</h3><p>${esc(it.text)}</p></article>`).join('')}</div>
</div></section>`;

  function renderHome({ site, services, projects, stack, faq, blog }) {
    const h = site.home.hero;
    const featured = projects.projects.filter((p) => p.featured).slice(0, 3);
    return `
<section class="stage" id="stage" aria-label="${esc(site.brand.wordmark.join(' '))}"><div class="pin">
  <canvas id="cv" aria-hidden="true"></canvas>
  <div class="deck" aria-hidden="true">${['icabeee-website', 'kompak', 'icabeee-dashboard', 'jastip-manager'].map((id) => projects.projects.find((x) => x.id === id)).filter((x) => x && x.image).map((x) => `<figure class="card"><div class="bar"><i></i><i></i><i></i><span>${esc(x.title)}</span></div><img src="${esc(url(x.image))}" alt="" decoding="async"></figure>`).join('')}</div>
  <div class="copy" id="copy">
    <span class="eyebrow">${esc(h.eyebrow)}</span>
    <h1>${esc(h.title || site.brand.wordmark.join(' '))}</h1>
    <p class="tagline">${esc(site.brand.tagline)}</p>
    <p class="desc">${esc(h.desc)}</p>
    <div class="btn-row">${button(h.ctaPrimary.label, h.ctaPrimary.href)}</div>
  </div>
  <div class="cap" id="cap" aria-hidden="true"><div class="t">${esc(UI.stageTitle)}</div><div class="n">${esc(UI.stageSub)}</div></div>
  <div class="hint" id="hint" aria-hidden="true"><i></i>${esc(UI.scrollHint)}</div>
</div></section>

${packagesSection(site, site.home.packages)}

<section class="section section--alt"><div class="container">
  ${sectionHead(UI.servicesEyebrow, site.home.servicesIntro.title, site.home.servicesIntro.text, button(UI.allServices, 'services.html', { ghost: true, ico: 'arrow' }))}
  <div class="grid grid--3 svc-list">${services.services.map(serviceCard).join('')}</div>
</div></section>

<section class="section cr-band"><div class="container">
  <div class="cr-band-in reveal">
    <div><span class="eyebrow">${esc(site.home.creativeIntro.eyebrow)}</span><h2>${esc(site.home.creativeIntro.title)}</h2><p>${esc(site.home.creativeIntro.text)}</p><div class="btn-row">${button(site.home.creativeIntro.cta, 'creative.html', { ghost: true, ico: 'arrow' })}</div></div>
    <ol class="cr-list">${services.creative.items.map((v) => `<li><a href="${esc(url('creative.html'))}#${esc(v.id)}">${esc(v.title)}</a></li>`).join('')}</ol>
  </div>
  ${posterRow(((site.home || {}).posters || {}).projects)}
</div></section>

<section class="section"><div class="container">
  ${sectionHead(UI.portfolioEyebrow, site.home.portfolioIntro.title, site.home.portfolioIntro.text, button(UI.viewPortfolio, 'portfolio.html', { ghost: true, ico: 'arrow' }))}
  <div class="grid grid--3 pf-grid">${featured.map((p, i) => projectCard(p, projects.categories, i)).join('')}</div>
</div></section>
${site.home.flow ? flowSection(site.home.flow) : ''}
${blogSection(site, blog)}
${faqSection({ faq })}
${ctaBand(site, true, services)}`;
  }

  /* ---------- Halaman: Services ---------- */
  /* Baris poster bertautan (apa adanya, tanpa teks tambahan) */
  const posterRow = (list = []) => list.length ? `<ul class="poster-row">${list.map((m) => `<li class="reveal"><a href="${esc(m.href)}" target="_blank" rel="noopener"><img src="${esc(url(m.src))}" srcset="${esc(url(m.small))} 360w, ${esc(url(m.mid))} 720w, ${esc(url(m.src))} 1080w" sizes="(max-width: 700px) 78vw, 380px" alt="${esc(m.alt)}" width="${m.w}" height="${m.h}" loading="lazy" decoding="async"></a></li>`).join('')}</ul><div class="poster-prog" aria-hidden="true"><i></i></div>` : '';

  /* Paket & harga: baris tipis, harga di kanan */
  const packageRows = (site, pk) => `<ol class="pk-list pk-cards">${pk.items.map((it) => `<li class="pk-row reveal">
    <div class="pk-main"><h3>${esc(it.name)}</h3><p>${esc(it.text)}</p></div>
    <div class="pk-price"><b>${esc(it.price)}</b>${it.unit ? `<span>${esc(it.unit)}</span>` : ''}</div>
    <div class="pk-go">${it.href ? button(it.cta, it.href, { ghost: true, ico: 'arrow' }) : button(it.cta, waLink(site, it.wa), { ghost: true, ext: true, ico: 'message' })}</div>
  </li>`).join('')}</ol>`;

  const pkMore = (pk) => pk.more ? `<p class="pk-more reveal"><span>${esc(pk.more.text)}</span><a class="card-link" href="${esc(url(pk.more.href))}">${esc(pk.more.cta)} ${icon('arrow')}</a></p>` : '';
  const packagesSection = (site, pk) => pk ? `<section class="section" id="paket"><div class="container">
  ${sectionHead(pk.eyebrow, pk.title, pk.text)}
  ${packageRows(site, pk)}
  ${pkMore(pk)}
</div></section>` : '';

  const detailRows = (list, site) => list.map((v, i) => `
    <article class="card service-detail reveal" id="${esc(v.id)}" style="--d:${(i % 3) * 0.07}s">
      <span class="icon">${icon(v.icon)}</span>
      <div class="svc-art" aria-hidden="true">${SVC_ART[v.id] || ''}</div>
      <h2>${esc(v.title)}</h2>
      <p class="lead">${esc(v.description)}</p>
      ${checklist(v.features)}
      <div class="card-foot">${button(UI.consult, waLink(site, UI.waConsult.replace('{layanan}', v.title)), { ghost: true, ext: true, ico: 'message' })}</div>
    </article>`).join('');

  function renderServices({ site, services, faq }) {
    const s = site.servicesPage, g = s.groups, cr = services.creative;
    return `
${pageHero(s.hero.eyebrow, s.hero.title, s.hero.text)}

<section class="section"><div class="container">
  ${groupHead(g.a)}
  <div class="grid grid--3 svc-detail">${detailRows(services.services, site)}
  </div>
</div></section>

<section class="section section--alt cr-group" id="creative"><div class="container">
  ${groupHead(g.b)}
  <div class="cr-grid">${cr.items.map(creativeCard).join('')}</div>
  <div class="cr-all reveal">${button(g.b.all, 'creative.html', { ghost: true, ico: 'arrow' })}</div>
</div></section>

<section class="section"><div class="container">
  ${sectionHead(s.process.eyebrow, s.process.title, s.process.text)}
  <ol class="process">${services.process.map((p, i) => `<li class="reveal" style="--d:${i * 0.06}s"><span class="step-no">${esc(p.step)}</span><h3>${esc(p.title)}</h3><p>${esc(p.text)}</p></li>`).join('')}</ol>
</div></section>

${faqSection({ faq })}
${ctaBand(site)}`;
  }

  /* ---------- Halaman: Creative & Brand Solutions ---------- */
  function renderCreative({ site, services, projects }) {
    const c = site.creativePage, cr = services.creative;
    const cs = projects && projects.projects.find((x) => x.caseStudy);
    const cover = cs && cs.media.find((m) => m.type === 'image' && m.h > m.w);
    return `
${pageHero(c.hero.eyebrow, c.hero.title, c.hero.text)}

<section class="section"><div class="container">
  <div class="cr-intro reveal"><span class="eyebrow">${esc(c.intro.eyebrow)}</span><h2>${esc(c.intro.title)}</h2><p>${esc(c.intro.text)}</p></div>
</div></section>

<section class="section section--alt"><div class="container">
  ${sectionHead(c.servicesTitle.eyebrow, c.servicesTitle.title, c.servicesTitle.text)}
  <div class="grid grid--3 svc-detail">${detailRows(cr.items, site)}
  </div>
</div></section>

<section class="section"><div class="container cr-campaign">
  <div class="reveal"><span class="eyebrow">${esc(c.campaign.eyebrow)}</span><h2>${esc(c.campaign.title)}</h2><p>${esc(c.campaign.text)}</p></div>
  <div class="reveal">${checklist(c.campaign.items)}</div>
</div></section>

<section class="section section--alt"><div class="container">
  ${sectionHead(c.work.eyebrow, c.work.title, c.work.text, button(c.work.cta, 'portfolio.html', { ghost: true, ico: 'arrow' }))}
  ${cs ? `<a class="cs-teaser reveal" href="${esc(url(`work/${cs.caseStudy.slug}.html`))}"><span class="cs-teaser-img">${picture({ ...cover, src: cover.small || cover.src, w: 360, h: 450, small: '' }, { sizes: '96px', alt: '' })}</span><span><strong>${esc(cs.title)}</strong><em>${esc(cs.caseStudy.view)} ${icon('arrow')}</em></span></a>` : ''}
</div></section>

${ctaBand(site)}`;
  }

  /* ---------- Halaman: Portfolio ---------- */
  function renderPortfolio({ site, projects }) {
    const p = site.portfolioPage;
    return `
${pageHero(p.hero.eyebrow, p.hero.title, p.hero.text)}

<section class="section"><div class="container">
  <div class="filters fbar reveal" role="group" aria-label="${esc(UI.filterLabel)}">${projects.categories.filter((c) => c.id === 'all' || projects.projects.some((x) => x.category === c.id)).map((c, i) => `<button class="chip" type="button" data-filter="${esc(c.id)}" aria-pressed="${i === 0}">${esc(c.label)}<small>${c.id === 'all' ? projects.projects.length : projects.projects.filter((x) => x.category === c.id).length}</small></button>`).join('')}</div>
  <h2 class="sr-only">${esc(p.hero.eyebrow)}</h2>
  <div class="grid grid--3 pf-gallery" id="project-grid">${projects.projects.map((x, i) => projectItem(x, projects.categories, i)).join('')}</div>
  <p class="empty" id="project-empty" hidden>${esc(UI.emptyCat)}</p>
  <p class="note">${esc(p.note)}</p>
</div></section>

${ctaBand(site)}`;
  }

  /* ---------- Halaman: Contact ---------- */
  function renderContact({ site, services }) {
    const c = site.contact;
    const cp = site.contactPage;
    const hasForm = Boolean(c.formEndpoint);
    const buttons = hasForm
      ? `<button class="btn" type="submit" data-channel="form">${esc(UI.send)}</button><button class="btn btn--ghost" type="submit" data-channel="wa">${esc(UI.wa)}</button>`
      : `<button class="btn" type="submit" data-channel="wa">${esc(UI.sendWa)}</button><button class="btn btn--ghost" type="submit" data-channel="mail">${esc(UI.sendMail)}</button>`;
    const social = (site.social || []).filter((s) => s.url).map((s) => `<a href="${esc(s.url)}" target="_blank" rel="noopener" aria-label="${esc(s.name)}">${icon(s.icon)}</a>`).join('');
    return `
${pageHero(cp.hero.eyebrow, cp.hero.title, cp.hero.text)}

<section class="section"><div class="container contact-grid">
  <div class="reveal">
    <form id="contact-form" class="form">
      <div class="field-row">
        <div class="field"><label for="f-name">${esc(UI.formName)}</label><input id="f-name" name="name" type="text" autocomplete="name" required placeholder="${esc(UI.formNamePh)}"></div>
        <div class="field"><label for="f-email">${esc(UI.formEmail)}</label><input id="f-email" name="email" type="email" autocomplete="email" required placeholder="nama@email.com"></div>
      </div>
      <div class="field"><label for="f-service">${esc(UI.formService)}</label>
        <select id="f-service" name="service">${svcOptions(services)}</select></div>
      <div class="field"><label for="f-message">${esc(UI.formMessage)}</label><textarea id="f-message" name="message" required placeholder="${esc(UI.formMessagePh)}"></textarea></div>
      <input type="hidden" name="_subject" value="${esc(UI.formSubject)}">
      <input class="hp" type="text" name="_gotcha" tabindex="-1" autocomplete="off" aria-hidden="true">
      <div class="btn-row">${buttons}</div>
      <p id="form-status" class="form-status" role="status" aria-live="polite"></p>
    </form>
  </div>
  <aside class="card info-card reveal" style="--d:.08s">
    <div class="person"><img src="${esc(url('assets/img/profile-kontak4.webp'))}" alt="${esc(site.owner.name)}" width="128" height="128" decoding="async"><div><strong>${esc(site.owner.name)}</strong><small>${esc(site.owner.role)}</small></div></div>
    <p class="person-say">${esc(cp.person)}</p>
    <h2>${esc(cp.info.title)}</h2>
    <ul class="info-list">
      <li><span class="icon">${icon('mail')}</span><div><small>${esc(UI.infoEmail)}</small><a href="mailto:${esc(c.email)}">${esc(c.email)}</a></div></li>
      <li><span class="icon">${icon('message')}</span><div><small>${esc(UI.infoWa)}</small><a href="${esc(waLink(site))}" target="_blank" rel="noopener">${esc(c.whatsappDisplay)}</a></div></li>
      <li><span class="icon">${icon('pin')}</span><div><small>${esc(UI.infoLoc)}</small><span class="v">${esc(c.location)}</span></div></li>
      <li><span class="icon">${icon('zap')}</span><div><small>${esc(UI.infoResp)}</small><span class="v">${esc(cp.info.response)}</span></div></li>
    </ul>
    ${social ? `<div class="social">${social}</div>` : ''}
  </aside>
</div></section>

<section class="section"><div class="container">
  <h2 class="steps3-title reveal">${esc(cp.steps.title)}</h2>
  <ol class="steps3">${cp.steps.items.map((it, i) => `<li class="reveal" style="--d:${i * 0.08}s"><span class="no">${String(i + 1).padStart(2, '0')}</span><h3>${esc(it.title)}</h3><p>${esc(it.text)}</p></li>`).join('')}</ol>
</div></section>`;
  }

  /* ---------- Halaman: 404 ---------- */
  function renderNotFound({ site }) {
    const n = site.notFound;
    return `<section class="page-hero nf"><span class="diag diag--tr" aria-hidden="true"></span><div class="container fade-in"><span class="nf-code" aria-hidden="true">404</span><span class="eyebrow">${esc(n.eyebrow)}</span><h1 class="title-line">${esc(n.title)}</h1><p>${esc(n.text)}</p><div class="btn-row">${button('Kembali ke Beranda', 'index.html')}${button('Hubungi Kami', 'contact.html', { ghost: true })}</div></div></section>`;
  }

  /* ---------- Halaman: Blog & Artikel ---------- */
  function renderBlog({ site, blog }) {
    const b = site.blogPage;
    return `
${pageHero(b.hero.eyebrow, b.hero.title, b.hero.text)}

<section class="section"><div class="container">
  <div class="grid grid--3 post-list">${sortedPosts(blog).map(postCard).join('')}</div>
</div></section>

${ctaBand(site)}`;
  }

  const bodyBlock = (b) => (b.h ? `<h2>${esc(b.h)}</h2>` : b.ul ? `<ul>${b.ul.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>` : `<p>${esc(b.p)}</p>`);

  function renderArticle({ site, blog }) {
    const post = blog.posts.find((x) => x.id === slug);
    if (!post) return renderNotFound({ site });
    const others = sortedPosts(blog).filter((x) => x.id !== post.id).slice(0, 2);
    return `
<section class="page-hero article-hero"><div class="container fade-in">
  <nav class="crumbs" aria-label="Breadcrumb"><a href="${esc(url('index.html'))}">${esc(UI.breadHome)}</a><span aria-hidden="true">/</span><a href="${esc(url('blog/'))}">${esc(UI.pageNames.blog)}</a></nav>
  <h1 class="title-line">${esc(post.title)}</h1>
  <p class="post-meta"><time datetime="${esc(post.date)}">${esc(fmtDate(post.date))}</time><span>${esc(post.minutes)} ${esc(UI.minRead)}</span></p>
  <div class="post-art post-art--hero" aria-hidden="true">${POST_ART[post.id] || ''}</div>
</div></section>

<section class="section"><div class="container article">
  <div class="prose reveal">${post.body.map(bodyBlock).join('')}</div>
  <div class="article-foot reveal"><a class="back-link" href="${esc(url('blog/'))}">${icon('arrow')} ${esc(UI.backBlog)}</a></div>
</div></section>

${others.length ? `<section class="section section--alt"><div class="container">
  ${sectionHead(UI.pageNames.blog, UI.relatedPosts, '')}
  <div class="grid grid--3">${others.map(postCard).join('')}</div>
</div></section>` : ''}

${ctaBand(site)}`;
  }

  /* ---------- Halaman: Studi kasus karya (Selected Works) ---------- */
  function renderJastip({ site, jastip: j }) {
    const wa = (msg) => waLink(site, msg || j.wa);
    return `
<section class="page-hero jp-hero"><div class="container fade-in">
  <nav class="crumbs" aria-label="Breadcrumb"><a href="${esc(url('index.html'))}">${esc(UI.breadHome)}</a><span aria-hidden="true">/</span><span>${esc(j.hero.eyebrow)}</span></nav>
  <span class="eyebrow">${esc(j.hero.eyebrow)}</span>
  <h1 class="title-line">${esc(j.hero.title)}</h1>
  <p class="jp-lead">${esc(j.hero.text)}</p>
  <div class="jp-hero-foot"><div class="btn-row">${button(j.hero.cta, wa(), { ext: true, ico: 'message' })}</div><p class="jp-price"><small>${esc(j.hero.priceLabel)}</small><b>${esc(j.hero.price)}</b> <span>${esc(j.hero.unit)}</span></p></div>
</div></section>

<section class="section"><div class="container jp-two">
  <div class="reveal"><h2 class="cs-h">${esc(j.problem.title)}</h2></div>
  <ul class="jp-problem reveal">${j.problem.items.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
</div></section>

<section class="section section--alt"><div class="container">
  <h2 class="cs-h reveal">${esc(j.steps.title)}</h2>
  <ol class="jp-steps">${j.steps.items.map((it, i) => `<li class="reveal"><span class="jp-n">0${i + 1}</span><h3>${esc(it.title)}</h3><p>${esc(it.text)}</p></li>`).join('')}</ol>
</div></section>

<section class="section"><div class="container">
  <h2 class="cs-h reveal">${esc(j.features.title)}</h2>
  <ul class="jp-feat">${j.features.items.map((it) => `<li class="reveal"><h3>${esc(it.title)}</h3><p>${esc(it.text)}</p></li>`).join('')}</ul>
</div></section>

<section class="section section--alt"><div class="container">
  ${sectionHead('', j.packages.title, j.packages.text)}
  ${packageRows(site, j.packages)}
  ${pkMore(j.packages)}
</div></section>

<section class="section"><div class="container jp-end reveal">
  <h2 class="cs-h">${esc(j.closing.title)}</h2>
  <p>${esc(j.closing.text)}</p>
  <div class="btn-row">${button(j.closing.cta, wa(), { ext: true, ico: 'message' })}</div>
</div></section>`;
  }

  /* ---------- Halaman: Galeri template ---------- */
  function renderTemplates({ site, template: t }) {
    const g = t.gallery, f = g.featured, s = g.soon, c = g.custom;
    const wa = (m) => waLink(site, m);
    return `
${pageHero(g.hero.eyebrow, g.hero.title, g.hero.text)}

<section class="section"><div class="container">
  ${(() => { const items = [f, ...(g.more || [])], fl = g.filters || {}, cats = [...new Set(items.map((x) => x.cat).filter(Boolean))]; return `
  <div class="tp-chips fbar" role="group" aria-label="${esc(fl.label || '')}">${['all', ...cats].map((k, i) => `<button type="button" class="tp-chip${i ? '' : ' is-on'}" data-tp-filter="${esc(k)}" aria-pressed="${i ? 'false' : 'true'}">${esc(k === 'all' ? fl.all : fl[k] || k)}<small>${k === 'all' ? items.length : items.filter((x) => x.cat === k).length}</small></button>`).join('')}</div>
  <div class="tp-grid">${items.map((x, n) => `
  <article class="tp-card reveal" data-cat="${esc(x.cat || '')}">
    <a class="tp-shot" href="${esc(url(x.demoHref))}" aria-label="${esc(fl.view)}: ${esc(x.name)}"><img src="${esc(url(x.preview + '-600.webp'))}" srcset="${esc(url(x.preview + '-600.webp'))} 600w, ${esc(url(x.preview + '-1200.webp'))} 1200w" sizes="(min-width:1100px) 420px, (min-width:700px) 45vw, 92vw" alt="${esc(x.thumbAlt)}" width="1200" height="800" ${n === 0 ? 'fetchpriority="high" ' : n < 2 ? '' : 'loading="lazy" '}decoding="async"></a>
    <div class="tp-info">
      <h2>${esc(x.name)}</h2>
      <p>${esc(x.text)}</p>
      ${x.price ? `<p class="tp-price"><b>${esc(x.price)}</b></p>` : ''}
      <div class="tp-btns"><a class="btn btn--ghost" href="${esc(url(x.demoHref))}">${esc(x.view || fl.view)}</a><a class="btn" href="${esc(wa(x.wa))}" target="_blank" rel="noopener">${esc(x.order || fl.order)}</a></div>
    </div>
  </article>`).join('')}</div>
  <p class="tp-empty" hidden>${esc(fl.empty || '')}</p>`; })()}
</div></section>

${s.items.length ? `<section class="section section--alt"><div class="container">
  ${sectionHead('', s.title, s.text)}
  <ol class="pk-list tp-soon">${s.items.map((it) => `<li class="pk-row reveal"><div class="pk-main"><h3>${esc(it.name)}</h3></div><div class="pk-price"><span class="tp-status">${esc(s.status)}</span></div><div class="pk-go">${button(s.cta, wa(s.wa.replace('{n}', it.name)), { ghost: true, ext: true, ico: 'message' })}</div></li>`).join('')}</ol>
</div></section>` : ''}

<section class="section"><div class="container">
  <ol class="pk-list"><li class="pk-row reveal"><div class="pk-main"><h3>${esc(c.name)}</h3><p>${esc(c.text)}</p></div><div class="pk-price"></div><div class="pk-go">${button(c.cta, wa(c.wa), { ghost: true, ext: true, ico: 'message' })}</div></li></ol>
</div></section>`;
  }

  /* ---------- Halaman: Demo template Jastip (contoh website penjual, bukan situs Alfa Cipta) ---------- */
  function renderTjastip({ site, template: t }) {
    const d = t.demo;
    const wa = (m) => waLink(site, m);
    const photo = (p) => p.image
      ? `<img src="${esc(url(p.image))}"${p.small ? ` srcset="${esc(url(p.small))} 400w, ${esc(url(p.image))} 800w" sizes="(max-width: 760px) 46vw, 340px"` : ''} alt="${esc(p.alt)}" width="800" height="800" loading="lazy" decoding="async">`
      : `<span class="tj-empty" role="img" aria-label="${esc(p.alt)}"></span>`;
    return `
<div class="tj-strip"><div class="tj-wrap"><a href="${esc(url('template/'))}">&larr; ${esc(d.strip.back)}</a><span>${esc(d.strip.text)}</span><a class="tj-ask" href="${esc(wa())}" target="_blank" rel="noopener">${esc(d.strip.cta)}</a></div></div>
<header class="tj-nav"><div class="tj-wrap"><a class="tj-brand" href="#top">${esc(d.brand)}</a><nav aria-label="${esc(d.brand)}"><ul>${d.nav.map((n) => `<li><a href="${esc(n.href)}">${esc(n.label)}</a></li>`).join('')}</ul></nav><a class="btn btn--sm" href="${esc(wa())}" target="_blank" rel="noopener">${esc(d.hero.order)}</a></div></header>

<section class="tj-hero" id="top"><div class="tj-wrap">
  <h1>${esc(d.hero.title)}</h1>
  <p>${esc(d.hero.text)}</p>
  <div class="btn-row">${button(d.hero.order, wa(), { ext: true, ico: 'message' })}${button(d.hero.catalog, '#katalog', { ghost: true })}</div>
  <p class="tj-note">${esc(d.note)}</p>
</div></section>

<section class="tj-sec" id="cara-order"><div class="tj-wrap">
  <h2>${esc(d.steps.title)}</h2>
  <ol class="tj-steps">${d.steps.items.map((it, i) => `<li class="reveal" style="--d:${i * 0.08}s"><span>0${i + 1}</span><h3>${esc(it.title)}</h3><p>${esc(it.text)}</p></li>`).join('')}</ol>
</div></section>

<section class="tj-sec" id="katalog"><div class="tj-wrap">
  <h2>${esc(d.catalog.title)}</h2>
  <p class="tj-sub">${esc(d.catalog.text)}</p>
  <ul class="tj-grid">${d.catalog.items.map((p, i) => `<li class="reveal" style="--d:${(i % 3) * 0.07}s"><figure>${photo(p)}</figure><h3>${esc(p.name)}</h3><p class="tj-pr">${esc(p.price)}</p><a class="tj-order" href="${esc(wa())}" target="_blank" rel="noopener">${esc(d.catalog.order)}</a></li>`).join('')}</ul>
</div></section>

<section class="tj-sec" id="aturan"><div class="tj-wrap">
  <h2>${esc(d.rules.title)}</h2>
  <ul class="tj-rules">${d.rules.items.map((it, i) => `<li class="reveal" style="--d:${(i % 2) * 0.07}s"><h3>${esc(it.title)}</h3><p>${esc(it.text)}</p></li>`).join('')}</ul>
</div></section>

<section class="tj-sec" id="faq"><div class="tj-wrap">
  <h2>${esc(d.faq.title)}</h2>
  <div class="tj-faq reveal">${d.faq.items.map((it) => `<details><summary>${esc(it.q)}</summary><p>${esc(it.a)}</p></details>`).join('')}</div>
</div></section>

<section class="tj-sec tj-end"><div class="tj-wrap reveal">
  <h2>${esc(d.closing.title)}</h2>
  <p>${esc(d.closing.text)}</p>
  <div class="btn-row">${button(d.closing.cta, wa(), { ext: true, ico: 'message' })}</div>
</div></section>

<footer class="tj-foot"><div class="tj-wrap"><span>${esc(d.foot)}</span><a href="${esc(url('template/'))}">${esc(d.strip.back)}</a></div></footer>`;
  }

  function renderWork({ site, projects, services }) {
    const p = projects.projects.find((x) => x.caseStudy && x.caseStudy.slug === slug);
    if (!p) return renderNotFound({ site });
    const c = p.caseStudy;
    const [m1, m2] = p.media.filter((m) => m.type === 'image');
    const related = ((services.creative || {}).items || []).filter((x) => ['brand-identity', 'graphic-design', 'creative-direction'].includes(x.id));
    return `
<section class="page-hero cs-hero"><div class="container fade-in">
  <nav class="crumbs" aria-label="Breadcrumb"><a href="${esc(url('index.html'))}">${esc(UI.breadHome)}</a><span aria-hidden="true">/</span><a href="${esc(url('portfolio.html'))}">${esc(UI.pageNames.portfolio)}</a></nav>
  <div class="cs-hero-grid">
    <div class="cs-hero-copy">
      <span class="eyebrow">${esc(c.eyebrow)}</span>
      <h1 class="title-line">${esc(p.title)}</h1>
      <p class="cs-lead">${esc(p.summary)}</p>
      <dl class="cs-meta"><div><dt>${esc(UI.projRole)}</dt><dd>${esc(p.role)}</dd></div></dl>
      <ul class="cs-tags">${(p.stack || []).map((t) => `<li>${esc(t)}</li>`).join('')}</ul>
    </div>
  </div>
</div></section>

<section class="section"><div class="container cs-pair">
  <div class="cs-item reveal"><figure class="cs-sq">${picture(m1, { sizes: '(max-width: 860px) 100vw, 460px', eager: true })}</figure><h2 class="cs-h">${esc(c.p1.title)}</h2><p>${esc(c.p1.text)}</p></div>
  <div class="cs-item reveal"><figure class="cs-sq">${picture(m2, { sizes: '(max-width: 860px) 100vw, 460px' })}</figure><h2 class="cs-h">${esc(c.p2.title)}</h2><p>${esc(c.p2.text)}</p></div>
</div></section>

<section class="section section--alt"><div class="container cs-two">
  <div class="reveal"><h2 class="cs-h">${esc(c.scope.title)}</h2>
    <ol class="cs-ledger">${c.scope.items.map((it) => `<li><h3>${esc(it.title)}</h3><p>${esc(it.text)}</p></li>`).join('')}</ol></div>
  <div class="reveal"><h2 class="cs-h">${esc(c.deliverables.title)}</h2>
    <ul class="cs-deliv">${c.deliverables.items.map((it) => `<li><span>${esc(it.title)}</span><b>${esc(it.spec)}</b></li>`).join('')}</ul></div>
</div></section>

<section class="section"><div class="container cs-next reveal">
  <div><h2 class="cs-h">${esc(c.cta.services)}</h2><ul class="cr-list">${related.map((v) => `<li><a href="${esc(url('creative.html'))}#${esc(v.id)}">${esc(v.title)}</a></li>`).join('')}</ul></div>
  <div class="cs-links"><div class="btn-row">${button(c.cta.cta, 'creative.html', { ghost: true, ico: 'arrow' })}</div><a class="back-link" href="${esc(url('portfolio.html'))}">${icon('arrow')} ${esc(c.back)}</a></div>
</div></section>

${ctaBand(site)}`;
  }

  /* ---------- Halaman: Katalog produk (menu disembunyikan lewat nav[].hidden di site.json) ---------- */
  function renderProducts({ site, products }) {
    const pp = site.productsPage;
    const q = new URLSearchParams(location.search).get('p');
    const item = products.products.find((x) => x.id === q);
    const wa = (p) => waLink(site, (products.whatsappTemplate || 'Halo Alfa Cipta Persada, saya ingin memesan: {produk}').replace('{produk}', p.name));
    const banner = products.enabled ? '' : `<div class="preview-banner">${esc(pp.previewNote)}</div>`;

    if (item) {
      document.title = `${item.name} | Alfa Cipta Persada`;
      return `${banner}
<section class="section"><div class="container">
  <a class="back-link" href="${esc(url('products/'))}">${icon('arrow')} Semua produk</a>
  <div class="product-detail">
    <div class="reveal">${thumbOf(item.image, item.name)}</div>
    <div class="reveal" style="--d:.08s">
      <span class="eyebrow">Produk</span>
      <h1 class="title-line">${esc(item.name)}</h1>
      <p class="tagline">${esc(item.tagline)}</p>
      <span class="price">${esc(item.price)}</span>
      <p class="desc">${esc(item.description)}</p>
      ${checklist(item.features)}
      <div class="btn-row">${button('Pesan via WhatsApp', wa(item), { ext: true, ico: 'message' })}${button('Tanya Dulu', 'contact.html', { ghost: true })}</div>
    </div>
  </div>
</div></section>`;
    }

    return `${banner}
${pageHero(pp.hero.eyebrow, pp.hero.title, pp.hero.text)}
<section class="section"><div class="container">
  <div class="grid grid--3">${products.products.map((p, i) => `<a class="card project-card reveal" style="--d:${i * 0.06}s" href="${esc(url('products/'))}?p=${encodeURIComponent(p.id)}">${thumbOf(p.image, p.name)}<div class="project-body"><span class="tag">Produk</span><h3>${esc(p.name)}</h3><p>${esc(p.tagline)}</p><span class="price">${esc(p.price)}</span><span class="card-link">Detail ${icon('arrow')}</span></div></a>`).join('')}</div>
</div></section>
${ctaBand(site)}`;
  }

  const PAGES = {
    home: renderHome,
    services: renderServices,
    creative: renderCreative,
    jastip: renderJastip,
    template: renderTemplates,
    tjastip: renderTjastip,
    work: renderWork,
    portfolio: renderPortfolio,
    contact: renderContact,
    products: renderProducts,
    blog: renderBlog,
    article: renderArticle,
    notfound: renderNotFound
  };

  /* ---------- SEO: JSON-LD (disusun dari site.json + data halaman) ---------- */
  const PAGE_PATH = { home: '', services: 'services.html', creative: 'creative.html', jastip: 'sistem-jastip.html', template: 'template/', tjastip: 'template/jastip.html', work: '', portfolio: 'portfolio.html', contact: 'contact.html', blog: 'blog/', article: '' };
  const PAGE_TYPE = { home: 'WebPage', services: 'WebPage', creative: 'WebPage', jastip: 'WebPage', template: 'CollectionPage', tjastip: 'WebPage', work: 'WebPage', portfolio: 'CollectionPage', contact: 'ContactPage', blog: 'Blog', article: 'WebPage' };

  function injectSEO(site, data = {}) {
    if (!(page in PAGE_PATH)) return;                       // 404 & katalog tersembunyi: tanpa JSON-LD
    const base = site.url.replace(/\/$/, '');
    const abs = (p = '') => `${base}/${String(p).replace(/^\//, '')}`;
    const b = site.brand, c = site.contact, o = site.owner, seo = site.seo || {};
    const lp = lang === 'en' ? 'en/' : '';
    const post = page === 'article' && data.blog ? data.blog.posts.find((x) => x.id === slug) : null;
    const proj = page === 'work' && data.projects ? data.projects.projects.find((x) => x.caseStudy && x.caseStudy.slug === slug) : null;
    const path = lp + (page === 'article' ? `blog/${slug}.html` : page === 'work' ? `work/${slug}.html` : PAGE_PATH[page]);
    const pm = { type: PAGE_TYPE[page], name: post ? post.title : proj ? proj.title : (UI.pageNames || {})[page] };
    const inLang = UI.lang || 'id';
    const sameAs = (site.social || []).map((s) => s.url).filter(Boolean);
    const knows = data.stack ? data.stack.groups.flatMap((g) => g.items) : undefined;
    const orgId = abs('#org'), personId = abs('contact.html#person'), siteId = abs('#website'), pageId = `${abs(path)}#webpage`;
    const metaDesc = (document.querySelector('meta[name="description"]') || {}).content || b.description;
    const place = { '@type': 'PostalAddress', addressLocality: seo.city, addressRegion: seo.region, addressCountry: seo.country };

    const graph = [
      {
        '@type': ['ProfessionalService', 'Organization'], '@id': orgId,
        name: b.fullName, alternateName: [b.name, `${b.fullName} | ${b.name}`], url: abs(),
        logo: { '@type': 'ImageObject', url: abs(b.logoPng), width: 512, height: 512 },
        image: abs(seo.ogImage), description: b.description, slogan: b.tagline,
        email: c.email, telephone: '+' + String(c.whatsapp).replace(/\D/g, ''), address: place,
        areaServed: { '@type': 'Country', name: 'Indonesia' },
        founder: { '@id': personId },
        contactPoint: { '@type': 'ContactPoint', contactType: 'customer service', email: c.email, telephone: '+' + String(c.whatsapp).replace(/\D/g, ''), availableLanguage: ['id', 'en'], areaServed: 'ID' },
        sameAs: sameAs.length ? sameAs : undefined, knowsAbout: knows,
        hasOfferCatalog: data.services ? {
          '@type': 'OfferCatalog', name: UI.offerCatalog,
          itemListElement: [...data.services.services, ...((data.services.creative || {}).items || [])].map((s) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: s.title, description: s.description } }))
        } : undefined
      },
      {
        '@type': 'Person', '@id': personId, name: o.name, jobTitle: o.role, url: abs(lp + 'contact.html'),
        image: o.photoPublished ? { '@type': 'ImageObject', url: abs(o.photo), caption: `${o.name}, ${o.role} ${b.fullName}` } : undefined,
        worksFor: { '@id': orgId }, homeLocation: place, sameAs: sameAs.length ? sameAs : undefined, knowsAbout: knows
      },
      { '@type': 'WebSite', '@id': siteId, url: abs(), name: b.fullName, alternateName: `${b.fullName} | ${b.name}`, inLanguage: ['id', 'en'], publisher: { '@id': orgId } },
      {
        '@type': pm.type, '@id': pageId, url: abs(path), name: document.title, description: metaDesc, inLanguage: inLang,
        isPartOf: { '@id': siteId }, about: { '@id': orgId },
        dateModified: seo.modified || undefined,
        speakable: { '@type': 'SpeakableSpecification', cssSelector: ['h1', '.hero .lead', '.faq-item summary', '.faq-item .faq-a'] },
        primaryImageOfPage: { '@type': 'ImageObject', url: abs(proj ? proj.caseStudy.og : (((seo.pages || {})[page] || {}).ogImage || seo.ogImage)), width: 1200, height: 630 },
        breadcrumb: page === 'home' ? undefined : { '@id': `${abs(path)}#breadcrumb` },
        mainEntity: page === 'portfolio' ? { '@id': `${abs(path)}#projects` } : (post ? { '@id': `${abs(path)}#article` } : (proj ? { '@id': `${abs(path)}#work` } : undefined))
      }
    ];

    /* Penawaran berharga (hanya harga yang tampil di halaman) */
    const money = (str) => {
      const n = [...String(str).matchAll(/(\d+(?:,\d+)?)(?:\s*[–-]\s*(\d+(?:,\d+)?))?\s*(juta|ribu|million|thousand)/gi)][0];
      if (!n) return null;
      const mul = /juta|million/i.test(n[3]) ? 1e6 : 1e3, f = (v) => Math.round(parseFloat(v.replace(',', '.')) * mul);
      return { low: f(n[1]), high: n[2] ? f(n[2]) : undefined };
    };
    const pkList = page === 'home' && site.home.packages ? site.home.packages.items : page === 'jastip' && data.jastip && data.jastip.packages ? (data.jastip.packages.items || []) : [];
    pkList.forEach((p) => {
      const pr = money(p.price);
      if (!pr) return;
      graph.push({
        '@type': 'Service', '@id': `${abs(path)}#offer-${p.id}`, name: p.name, description: p.text, provider: { '@id': orgId }, areaServed: { '@type': 'Country', name: 'Indonesia' },
        offers: { '@type': 'Offer', priceCurrency: 'IDR', availability: 'https://schema.org/InStock', url: abs(path), priceSpecification: { '@type': 'PriceSpecification', priceCurrency: 'IDR', minPrice: pr.low, maxPrice: pr.high, price: pr.high || /mulai|from|starting/i.test(p.price) ? undefined : pr.low } }
      });
    });
    if (page !== 'home') {
      const crumbs = [{ name: UI.breadHome, item: abs(lp) }];
      if (post) crumbs.push({ name: UI.pageNames.blog, item: abs(`${lp}blog/`) });
      if (proj) crumbs.push({ name: UI.pageNames.portfolio, item: abs(`${lp}portfolio.html`) });
      crumbs.push({ name: pm.name, item: abs(path) });
      graph.push({
        '@type': 'BreadcrumbList', '@id': `${abs(path)}#breadcrumb`,
        itemListElement: crumbs.map((x, i) => ({ '@type': 'ListItem', position: i + 1, name: x.name, item: x.item }))
      });
    }
    if (post) {
      graph.push({
        '@type': 'BlogPosting', '@id': `${abs(path)}#article`, headline: post.title, description: post.description,
        datePublished: post.date, dateModified: post.updated || post.date, inLanguage: inLang,
        author: { '@id': personId }, publisher: { '@id': orgId }, mainEntityOfPage: { '@id': pageId },
        image: abs(seo.ogImage), keywords: (post.tags || []).join(', ')
      });
    }
    if (proj) {
      const imgs = proj.media.filter((m) => m.type === 'image');
      graph.push({
        '@type': 'CreativeWork', '@id': `${abs(path)}#work`, url: abs(path), name: proj.title, description: proj.summary,
        inLanguage: inLang, genre: 'Creative & Brand Solutions', creator: { '@id': orgId }, publisher: { '@id': orgId },
        keywords: (proj.stack || []).join(', '), mainEntityOfPage: { '@id': pageId },
        image: [abs(proj.caseStudy.og), ...imgs.map((m) => abs(m.src))],
        hasPart: imgs.map((m) => ({ '@type': 'ImageObject', contentUrl: abs(m.src), width: m.w, height: m.h, description: m.alt }))
      });
    }
    if (page === 'blog' && data.blog) {
      graph.push({
        '@type': 'ItemList', '@id': `${abs(path)}#posts`, numberOfItems: data.blog.posts.length,
        itemListElement: sortedPosts(data.blog).map((x, i) => ({ '@type': 'ListItem', position: i + 1, url: abs(`${lp}blog/${x.id}.html`), name: x.title }))
      });
    }
    if (data.faq && (page === 'home' || page === 'services')) {
      const qs = faqFor(data);
      if (qs.length) graph.push({
        '@type': 'FAQPage', '@id': `${abs(path)}#faq`,
        mainEntity: qs.map((i) => ({ '@type': 'Question', name: i.q, acceptedAnswer: { '@type': 'Answer', text: i.a } }))
      });
    }
    if ((page === 'services' || page === 'creative') && data.services) {
      const items = page === 'creative' ? data.services.creative.items : data.services.services;
      const pth = page === 'creative' ? 'creative.html' : 'services.html';
      items.forEach((s) => graph.push({
        '@type': 'Service', '@id': abs(`${lp}${pth}#${s.id}`), url: abs(`${lp}${pth}#${s.id}`),
        name: s.title, serviceType: s.title, description: s.description,
        provider: { '@id': orgId }, areaServed: { '@type': 'Country', name: 'Indonesia' }
      }));
    }
    if (page === 'portfolio' && data.projects) {
      graph.push({
        '@type': 'ItemList', '@id': `${abs(path)}#projects`, name: UI.portfolioList, numberOfItems: data.projects.projects.length,
        itemListElement: data.projects.projects.map((p, i) => ({
          '@type': 'ListItem', position: i + 1,
          item: {
            '@type': 'CreativeWork', name: p.title, description: p.summary,
            url: p.link || (p.caseStudy ? abs(`${lp}work/${p.caseStudy.slug}.html`) : abs(`${lp}portfolio.html#${p.id}`)), image: (p.image || ((p.media || []).find((m) => m.type === 'image') || {}).src) ? abs(p.image || p.media.find((m) => m.type === 'image').src) : undefined,
            keywords: (p.stack || []).join(', '), creator: { '@id': personId }
          }
        }))
      });
    }

    document.querySelectorAll('script[data-ld]').forEach((n) => n.remove());   // selalu bangun ulang agar mengikuti data terbaru
    const s = document.createElement('script');
    s.type = 'application/ld+json';
    s.dataset.ld = '1';
    s.textContent = JSON.stringify({ '@context': 'https://schema.org', '@graph': graph });
    document.head.appendChild(s);
  }

  /* ---------- Interaksi ---------- */
  function setupHeader() {
    const header = $('#site-header');
    const burger = $('.burger', header);
    const setOpen = (open) => {
      header.classList.toggle('menu-open', open);
      document.body.classList.toggle('no-scroll', open);
      burger.setAttribute('aria-expanded', String(open));
      burger.setAttribute('aria-label', open ? UI.menuClose : UI.menuOpen);
    };
    burger.addEventListener('click', () => setOpen(!header.classList.contains('menu-open')));
    header.addEventListener('click', (e) => { if (e.target.closest('.nav-menu a')) setOpen(false); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setOpen(false); });
    window.matchMedia('(min-width:861px)').addEventListener('change', (e) => { if (e.matches) setOpen(false); });
    const onScroll = () => header.classList.toggle('scrolled', window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* Foto profil: jika assets/img/profile.jpg belum ada, tampilkan placeholder */
  function setupPhotoFallback() {
    document.querySelectorAll('img[data-photo]').forEach((img) => {
      const ph = img.parentElement.querySelector('.photo-ph');
      const fail = () => { img.hidden = true; if (ph) ph.hidden = false; };
      img.addEventListener('error', fail);
      if (img.complete && img.naturalWidth === 0) fail();
    });
  }

  /* Video: thumbnail dulu, baru dimuat dan diputar setelah diketuk (tanpa autoplay) */
  function setupPortfolioFilter() {
    const wrap = $('.filters');
    if (!wrap) return;
    const items = [...document.querySelectorAll('#project-grid [data-cat]')];
    const empty = $('#project-empty');
    wrap.addEventListener('click', (e) => {
      const b = e.target.closest('[data-filter]');
      if (!b) return;
      wrap.querySelectorAll('[data-filter]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      const f = b.dataset.filter;
      let n = 0;
      items.forEach((el) => {
        const show = f === 'all' || el.dataset.cat === f;
        const wasHidden = el.hidden;
        el.hidden = !show;
        if (show) {
          n++;
          if (wasHidden) { el.classList.add('pop'); el.addEventListener('animationend', () => el.classList.remove('pop'), { once: true }); }
        }
      });
      empty.hidden = n > 0;
    });
  }

  function setupContactForm(site) {
    const form = $('#contact-form');
    if (!form) return;
    const status = $('#form-status');
    const say = (t, c = '') => { status.textContent = t; status.className = 'form-status ' + c; };
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (form.elements._gotcha && form.elements._gotcha.value) return;
      const ch = (e.submitter && e.submitter.dataset.channel) || 'wa';
      const f = Object.fromEntries(new FormData(form));
      const text = `${UI.waIntro}\n\n${UI.waName}: ${f.name}\n${UI.waEmail}: ${f.email}\n${UI.waService}: ${f.service || '-'}\n\n${UI.waMsg}:\n${f.message}`;
      if (ch === 'wa') {
        window.open(waLink(site, text), '_blank', 'noopener');
        say(UI.stOpenWa, 'ok');
      } else if (ch === 'mail') {
        location.href = `mailto:${site.contact.email}?subject=${encodeURIComponent(UI.mailSubject + ' ' + f.name)}&body=${encodeURIComponent(text)}`;
        say(UI.stOpenMail, 'ok');
      } else {
        say(UI.stSending);
        const btns = form.querySelectorAll('button');
        btns.forEach((b) => { b.disabled = true; });
        try {
          const r = await fetch(site.contact.formEndpoint, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } });
          if (!r.ok) throw new Error('bad');
          form.reset();
          say(UI.stOk, 'ok');
        } catch (_) {
          say(UI.stErr, 'err');
        } finally {
          btns.forEach((b) => { b.disabled = false; });
        }
      }
    });
  }


  /* Kartu formulir: logo hero terbuka, kartu tumbuh dari kecil ke besar, lalu memudar saat hero ditinggalkan (desktop) */
  /* Cara kami bekerja: garis penuntun terisi mengikuti gulir, tiap tahap menyala saat tercapai */
  function setupPosterRows() {
    document.querySelectorAll('.poster-row').forEach((row) => {
      const bar = row.nextElementSibling;
      if (!bar || !bar.classList.contains('poster-prog')) return;
      const upd = () => {
        const max = row.scrollWidth - row.clientWidth;
        bar.style.setProperty('--p', max > 0 ? (row.scrollLeft / max).toFixed(3) : 0);
      };
      row.addEventListener('scroll', upd, { passive: true });
      upd();
    });
  }

  function setupFlow() {
    const sec = $('.flow');
    if (!sec) return;
    const grid = $('.grid', sec);
    const cards = [...sec.querySelectorAll('.flow-card')];
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (still) { cards.forEach((c) => c.classList.add('is-on')); grid.style.setProperty('--p', 1); return; }
    let ticking = false;
    const update = () => {
      ticking = false;
      const vh = window.innerHeight;
      const r = grid.getBoundingClientRect();
      const wide = window.innerWidth > 860;
      const p = Math.max(0, Math.min(1, wide ? (vh * 0.82 - r.top) / (vh * 0.4) : (vh * 0.78 - r.top) / r.height));
      grid.style.setProperty('--p', p.toFixed(4));
      cards.forEach((c, i) => {
        const need = wide ? i / cards.length + 0.04 : (c.offsetTop + 24) / r.height;
        if (p >= Math.min(need, 0.97)) c.classList.add('is-on');
      });
    };
    const req = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
    window.addEventListener('scroll', req, { passive: true });
    window.addEventListener('resize', req);
    update();
  }

  /* Hero: logo dari butiran persegi terurai saat gulir, lalu tumpukan karya muncul */
  function setupStage() {
    const stage = $('#stage'), cv = $('#cv');
    if (!stage || !cv) return;
    const ctx = cv.getContext('2d'), cards = [...stage.querySelectorAll('.card')];
    const copy = $('#copy'), cap = $('#cap'), hint = $('#hint');
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
    const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
    const out = (t) => 1 - Math.pow(1 - t, 3);
    const CH1 = [[24, 8.75], [46, 32.95], [38.6, 32.95], [24, 16.89], [9.4, 32.95], [2, 32.95]];
    const CH2 = [[24, 21.79], [39.87, 39.25], [32.47, 39.25], [24, 29.93], [15.53, 39.25], [8.13, 39.25]];
    const inPoly = (x, y, q) => { let c = false; for (let i = 0, j = q.length - 1; i < q.length; j = i++) { const a = q[i], b = q[j]; if ((a[1] > y) !== (b[1] > y) && x < ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
    let W = 0, H = 0, P = [], target = 0, cur = 0, seed = 7, lastW = 0, lastH = 0, visible = true, raf = 0;
    const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
    const t0 = performance.now();
    const INTRO = still ? 0 : 2000; let it0 = null;

    function build() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = stage.clientWidth; H = window.innerHeight; lastW = W; lastH = H;
      cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      seed = 7; P = [];
      const mob = W < 700, hdr = 70, bot = mob ? 74 : 24;
      const ch = copy.offsetHeight, top = hdr + 14, bottom = H - ch - Math.max(H * 0.1, bot) - 22;
      const avail = Math.max(120, bottom - top);
      const size = Math.min(W * (mob ? 0.5 : 0.36), avail / 0.72, 420);
      const cell = Math.max(mob ? 4 : 5, Math.round(size / 46));
      const sc = size / 44, ox = W / 2 - 24 * sc, cy = (top + avail / 2), oy = cy - 24 * sc;
      const step = cell / sc;
      for (let gy = 8; gy <= 40; gy += step) for (let gx = 1.5; gx <= 46.5; gx += step) {
        const a = inPoly(gx, gy, CH1), b = !a && inPoly(gx, gy, CH2);
        if (!a && !b) continue;
        const hx = ox + gx * sc, hy = oy + gy * sc, big = rnd() < 0.16;
        P.push({ hx, hy, s: cell * 0.86, sx: rnd() * W, sy: rnd() * H * 1.05, ss: big ? cell * (2.2 + rnd() * 5.5) : cell * (0.7 + rnd() * 1.4),
          al: big ? 0.1 + rnd() * 0.14 : 0.35 + rnd() * 0.4, d: clamp(Math.hypot(hx - W / 2, hy - cy) / (size * 0.8)) * 0.45 + rnd() * 0.25,
          c: a ? [236, 238, 242] : [138, 141, 147], ph: rnd() * 6.28, sp: 0.4 + rnd() * 0.6 });
      }
    }
    const fan = [[-17, -6.5], [-6, -2.2], [6, 2.2], [17, 6.5]];
    function draw(now) {
      const tt = (now - t0) / 1000, p = cur;
      ctx.clearRect(0, 0, W, H);
      const q = clamp((p - 0.2) / 0.36), r = clamp((p - 0.5) / 0.34);
      if (it0 === null) it0 = now;
      const it = INTRO ? clamp((now - it0) / INTRO) : 1;
      for (let i = 0; i < P.length; i++) {
        const o = P[i], us = ease(clamp((q - o.d * 0.6) / (1 - o.d * 0.6)));
        const iu = ease(clamp((it - o.d * 0.5) / (1 - o.d * 0.5))), u = Math.max(us, 1 - iu);
        let x = o.hx + (o.sx - o.hx) * u, y = o.hy + (o.sy - o.hy) * u;
        const dr = u * (1 - r) * 10; x += Math.sin(tt * o.sp + o.ph) * dr; y += Math.cos(tt * o.sp * 0.8 + o.ph) * dr;
        const s = o.s + (o.ss - o.s) * u, tw = Math.sin(tt * 1.6 + o.ph) * 0.5 + 0.5;
        const a = (o.al * u + (1 - u) * (0.9 - tw * 0.18)) * (1 - r * 0.82);
        ctx.fillStyle = `rgba(${o.c[0]},${o.c[1]},${o.c[2]},${a.toFixed(3)})`;
        ctx.fillRect(x - s / 2, y - s / 2, s, s);
      }
      const k = clamp(p / 0.2);
      copy.style.opacity = 1 - ease(k); copy.style.transform = `translateY(${-k * 24}px)`; copy.style.pointerEvents = k > 0.15 ? 'none' : '';
      hint.style.opacity = 1 - clamp(p / 0.08);
      const m = W < 700;
      cards.forEach((card, c) => {
        const e = out(clamp((p - (0.46 + c * 0.07)) / 0.24)), f = ease(clamp((p - 0.74) / 0.2)), k2 = c - (cards.length - 1) / 2;
        const tx = m ? k2 * 9 * f : fan[c][0] * f * W / 100;
        const ty = (1 - e) * H * 0.95 + (m ? (-k2 * 16 - H * 0.07) * f : 0) - c * 3 * (1 - f);
        const rot = (m ? k2 * 3.2 : fan[c][1]) * f + (1 - e) * (c % 2 ? 4 : -4);
        card.style.transform = `translate3d(${tx}px,${ty}px,0) rotate(${rot}deg) scale(${0.86 + 0.14 * e})`;
        card.style.opacity = clamp(e * 1.4); card.style.zIndex = c + 1;
      });
      const ca = ease(clamp((p - 0.8) / 0.14)); cap.style.opacity = ca; cap.style.transform = `translateY(${(1 - ca) * 16}px)`;
    }
    function loop(now) {
      raf = 0;
      if (!visible) return;
      const d = target - cur; cur += still ? d : d * 0.085;
      draw(now);
      if (Math.abs(target - cur) > 0.0004 || !still) raf = requestAnimationFrame(loop);
    }
    const kick = () => { if (!raf && visible) raf = requestAnimationFrame(loop); };
    const onScroll = () => { const r = stage.getBoundingClientRect(); target = clamp(-r.top / Math.max(1, stage.offsetHeight - window.innerHeight)); kick(); };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', () => { if (stage.clientWidth !== lastW || Math.abs(window.innerHeight - lastH) > 140) { build(); } onScroll(); });
    if ('IntersectionObserver' in window) new IntersectionObserver((en) => { visible = en[0].isIntersecting; if (visible) kick(); }, { rootMargin: '120px' }).observe(stage);
    (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(() => { build(); onScroll(); });
    build(); onScroll(); cur = target; kick();
  }

  function setupHeroCard(site) {
    const art = $('#hero-art'), fly = $('#fly');
    document.querySelectorAll('form.fly').forEach((f) => f.addEventListener('submit', (e) => {
      e.preventDefault();
      const d = Object.fromEntries(new FormData(f));
      window.open(waLink(site, `${UI.waIntro}\n\n${UI.waName}: ${d.name}${d.service ? `\n${UI.waService}: ${d.service}` : ''}\n${UI.waMsg}: ${d.message}`), '_blank', 'noopener');
    }));
    if (!art || !fly) return;
    const form = fly.querySelector('.fly-form'), logoEl = art.querySelector('.art-logo');
    const mq = window.matchMedia('(min-width:861px)'), calm = window.matchMedia('(prefers-reduced-motion:reduce)');
    const W = 360, END = 300, KEY = 'acp-hero-card';
    const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
    const ease = (t) => t * t * (3 - 2 * t);
    let flying = false, ticking = false, box = null, on = null, done = false;
    try { done = sessionStorage.getItem(KEY) === '1'; } catch (e) { /* abaikan */ }
    const place = () => {
      const r = art.getBoundingClientRect();
      box = { x: r.left, y: r.top + window.scrollY, w: r.width, h: r.height };
      logoEl.style.width = box.w + 'px'; logoEl.style.height = box.h + 'px';
      logoEl.style.transform = `translate3d(${box.x}px,${box.y}px,0)`;
    };
    const update = () => {
      ticking = false;
      if (!flying || !box) return;
      const lock = fly.matches(':focus-within');
      const y = lock ? 0 : window.scrollY, H = form.offsetHeight || 330;
      const p = lock ? 1 : clamp((y - 20) / 260);
      const open = ease(clamp(p / 0.5));
      const g = ease(clamp((p - 0.2) / 0.8));
      const gone = lock ? 0 : ease(clamp((y - END) / 200));
      const ys = lock ? 0 : y;
      if (gone >= 1) { done = true; try { sessionStorage.setItem(KEY, '1'); } catch (e) { /* abaikan */ } sync(); return; }
      logoEl.style.setProperty('--o', open.toFixed(3));
      art.style.setProperty('--o', open.toFixed(3));
      logoEl.style.opacity = (1 - open).toFixed(3);
      logoEl.style.visibility = open >= 1 ? 'hidden' : 'visible';
      const cx = box.x + box.w / 2, cy = box.y + box.h / 2;
      const up = Math.max(0, ys - END);
      fly.style.width = W + 'px'; fly.style.height = H + 'px';
      fly.style.opacity = (clamp(g * 3) * (1 - gone)).toFixed(3);
      fly.style.transform = `translate3d(${(cx - W / 2).toFixed(1)}px,${(cy - H / 2 - up).toFixed(1)}px,0) scale(${(0.34 + 0.66 * g).toFixed(3)})`;
      form.style.opacity = clamp((g - 0.5) * 2.2).toFixed(3);
      if (gone >= 1) { done = true; sync(); return; }
      const live = g > 0.55 && gone < 0.9;
      if (live !== on) { on = live; fly.classList.toggle('is-form', live); form.querySelectorAll('input,button').forEach((x) => { x.tabIndex = live ? 0 : -1; }); }
    };
    const tick = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
    const sync = () => {
      const want = mq.matches && !calm.matches && !done;
      if (want && !flying) {
        place(); logoEl.classList.add('is-fly'); document.body.appendChild(logoEl);
        flying = true; document.body.appendChild(fly); fly.classList.add('is-fly'); on = null; update();
      } else if (!want && flying) {
        flying = false; fly.classList.remove('is-fly', 'is-form'); fly.removeAttribute('style'); form.removeAttribute('style');
        logoEl.classList.remove('is-fly'); logoEl.removeAttribute('style'); art.appendChild(logoEl); art.appendChild(fly);
        art.style.removeProperty('--o'); box = null;
      } else if (want) { place(); tick(); }
    };
    fly.addEventListener('focusin', tick); fly.addEventListener('focusout', () => setTimeout(tick, 0));
    window.addEventListener('scroll', tick, { passive: true });
    window.addEventListener('resize', sync);
    window.addEventListener('load', sync);
    mq.addEventListener && mq.addEventListener('change', sync);
    sync();
  }

  function setupReveal() {
    const els = document.querySelectorAll('.reveal');
    if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion:reduce)').matches) {
      els.forEach((el) => el.classList.add('is-visible'));
      return;
    }
    const io = new IntersectionObserver((entries) => {
      let k = 0;
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        const el = en.target;
        if (!el.style.getPropertyValue('--d')) el.style.setProperty('--d', (k++ * 0.09).toFixed(2) + 's');
        el.classList.add('is-visible');
        io.unobserve(el);
        setTimeout(() => el.classList.add('is-done'), 1600);
      });
    }, { threshold: 0, rootMargin: '0px 0px -8% 0px' });
    els.forEach((el) => io.observe(el));
  }

  /* Gerak halus: progress baca di atas halaman + sorot cahaya mengikuti kursor pada kartu (hanya perangkat dengan mouse) */
  function setupMotion() {
    if (!$('.scroll-progress')) {
      const bar = document.createElement('div');
      bar.className = 'scroll-progress';
      bar.setAttribute('aria-hidden', 'true');
      document.body.appendChild(bar);
      let queued = false;
      const paint = () => {
        queued = false;
        const prose = document.body.dataset.page === 'article' ? $('.prose') : null;
        if (prose) {
          const r = prose.getBoundingClientRect();
          bar.style.transform = `scaleX(${Math.max(0, Math.min(1, (window.innerHeight * 0.3 - r.top) / Math.max(1, r.height)))})`;
          return;
        }
        const max = document.documentElement.scrollHeight - window.innerHeight;
        bar.style.transform = `scaleX(${max > 0 ? Math.min(1, window.scrollY / max) : 0})`;
      };
      window.addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(paint); } }, { passive: true });
      window.addEventListener('resize', paint);
      paint();
    }
    if (window.matchMedia('(hover:hover) and (pointer:fine)').matches) {
      document.addEventListener('pointermove', (e) => {
        const card = e.target.closest && e.target.closest('.card');
        if (!card) return;
        const r = card.getBoundingClientRect();
        card.style.setProperty('--mx', `${e.clientX - r.left}px`);
        card.style.setProperty('--my', `${e.clientY - r.top}px`);
      }, { passive: true });
    }
  }

  /* ---------- Skeleton (tampil saat data belum siap / sinyal lambat) ---------- */
  const skeleton = () => `<div class="sk-page" role="status" aria-live="polite"><span class="visually-hidden">${document.documentElement.lang === 'en' ? 'Loading content…' : 'Memuat konten…'}</span><div class="container sk-hero" aria-hidden="true"><span class="sk sk-eyebrow"></span><span class="sk sk-title"></span><span class="sk sk-title sk-title--s"></span><span class="sk sk-line"></span><span class="sk sk-line sk-line--s"></span><div class="sk-btns"><span class="sk sk-btn"></span><span class="sk sk-btn"></span></div></div><div class="container sk-grid" aria-hidden="true">${Array.from({ length: 6 }, () => '<div class="sk-card"><span class="sk sk-ico"></span><span class="sk sk-line sk-line--w"></span><span class="sk sk-line"></span><span class="sk sk-line sk-line--s"></span></div>').join('')}</div></div>`;

  /* Gambar: shimmer selama memuat, lalu fade-in */
  function setupImageLoading(root) {
    root.querySelectorAll('img').forEach((img) => {
      if (img.complete) return;
      img.classList.add('img-loading');
      const done = () => img.classList.remove('img-loading');
      img.addEventListener('load', done, { once: true });
      img.addEventListener('error', done, { once: true });
    });
  }

  /* Prefetch halaman tujuan saat disentuh/diarahkan kursor: pindah halaman terasa instan, tanpa membebani muat awal */
  function setupGalleryFilter() {
    document.addEventListener('click', (e) => {
      const b = e.target.closest && e.target.closest('[data-tp-filter]');
      if (!b) return;
      const k = b.dataset.tpFilter, root = b.closest('.container');
      root.querySelectorAll('.tp-chip').forEach((c) => { const on = c === b; c.classList.toggle('is-on', on); c.setAttribute('aria-pressed', on); });
      let n = 0;
      root.querySelectorAll('.tp-card').forEach((c) => { const show = k === 'all' || c.dataset.cat === k; const was = c.hidden; c.hidden = !show; if (show) { n++; if (was) { c.classList.add('pop'); c.addEventListener('animationend', () => c.classList.remove('pop'), { once: true }); } } });
      const em = root.querySelector('.tp-empty'); if (em) em.hidden = n > 0;
    });
  }

  /* Bar filter (Desain, Karya): satu penanda yang meluncur ke pilihan aktif */
  function setupFilterBar() {
    document.querySelectorAll('.fbar').forEach((bar) => {
      /* penanda bisa sudah ada di HTML hasil prerender: pakai ulang, jangan dilewati */
      if (bar.fbarReady) return;
      bar.fbarReady = true;
      const ind = bar.querySelector('.fbar-ind') || bar.insertBefore(document.createElement('span'), bar.firstChild);
      ind.className = 'fbar-ind';
      ind.setAttribute('aria-hidden', 'true');
      const place = (scroll) => {
        const on = bar.querySelector('button[aria-pressed="true"]');
        if (!on) return;
        ind.style.width = `${on.offsetWidth}px`;
        ind.style.transform = `translateX(${on.offsetLeft}px)`;
        if (scroll) bar.scrollTo({ left: on.offsetLeft - (bar.clientWidth - on.offsetWidth) / 2, behavior: 'smooth' });
      };
      const edge = () => {
        bar.classList.toggle('more-l', bar.scrollLeft > 4);
        bar.classList.toggle('more-r', bar.scrollLeft + bar.clientWidth < bar.scrollWidth - 4);
      };
      place(false);
      bar.classList.add('has-ind');
      edge();
      bar.addEventListener('click', (e) => { if (e.target.closest('button')) requestAnimationFrame(() => place(true)); });
      bar.addEventListener('scroll', edge, { passive: true });
      if (window.ResizeObserver) new ResizeObserver(() => { place(false); edge(); }).observe(bar);
      if (document.fonts) document.fonts.ready.then(() => { place(false); edge(); });
    });
  }

  function setupPrefetch() {
    if (navigator.connection && (navigator.connection.saveData || /2g/.test(navigator.connection.effectiveType || ''))) return;
    const seen = new Set();
    const go = (e) => {
      const a = e.target.closest && e.target.closest('a[href]');
      if (!a || a.origin !== location.origin || a.target === '_blank' || a.hash && a.pathname === location.pathname) return;
      if (seen.has(a.pathname)) return;
      seen.add(a.pathname);
      const l = document.createElement('link'); l.rel = 'prefetch'; l.href = a.pathname; l.as = 'document';
      document.head.appendChild(l);
    };
    document.addEventListener('pointerover', go, { passive: true });
    document.addEventListener('touchstart', go, { passive: true });
  }

  /* ---------- Init ---------- */
  async function init() {
    const main = $('#main');
    const prerendered = !!(main && main.dataset.pre) && !/[?&]nopre\b/.test(location.search);
    if (main && !prerendered && page !== 'notfound') {
      document.documentElement.classList.add('js');
      main.setAttribute('aria-busy', 'true');
      main.innerHTML = skeleton();
    }
    try {
      const site = await loadJSON('site');
      const names = NEEDS[page] || [];
      const loaded = await Promise.all(names.map(loadJSON));
      const data = { site };
      names.forEach((n, i) => { data[n] = loaded[i]; });

      UI = site.ui || {};
      /* Halaman sudah berisi HTML statis: jangan dirender ulang (LCP cepat, tanpa kedip), cukup pasang interaksi */
      if (page !== 'tjastip' && !prerendered) { renderHeader(site); renderFooter(site); }
      const render = PAGES[page];
      document.documentElement.classList.add('js');
      if (render && !prerendered) main.innerHTML = render(data);
      main.removeAttribute('aria-busy');
      setupImageLoading(main);
      if (page !== 'tjastip') setupHeader();
      renderTabbar(site);
      setupPhotoFallback();
      setupPortfolioFilter();
      setupContactForm(site);
      setupHeroCard(site);
      setupStage();
      setupFlow();
      setupPosterRows();
      setupPrefetch();
      setupGalleryFilter();
      setupFilterBar();
      injectSEO(site, data);
      setupReveal();
      setupMotion();
      if (prerendered) {
        /* Konten di layar pertama langsung tampil tanpa kedip (sudah terlihat dari HTML statis); sisanya tetap muncul saat di-scroll */
        const atTop = [...main.querySelectorAll('.reveal')].filter((el) => el.getBoundingClientRect().top < window.innerHeight);
        atTop.forEach((el) => { el.style.transition = 'none'; el.classList.add('is-visible'); });
        void main.offsetWidth;
        atTop.forEach((el) => { el.style.transition = ''; });
      }
      if (location.hash) { const t = document.getElementById(location.hash.slice(1)); if (t) t.scrollIntoView(); }
    } catch (err) {
      console.error(err);
      $('#main').innerHTML = '<div class="container notice"><h1>Konten gagal dimuat</h1><p>Jalankan situs lewat server lokal (mis. <code>python -m http.server</code>), bukan dibuka langsung dari file.</p></div>';
    }
  }

  init();
})();
