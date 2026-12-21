/* ==========================================================================
   Folio — librairie indépendante
   Étagère 3D, livre 3D, conseiller de lecture, vitrine, click & collect, chiffres
   ========================================================================== */
(() => {
  'use strict';

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const KEY = 'folio-state';
  const THEME_KEY = 'folio-theme';

  /* ------------------------------------------------------------ données */
  const GENRES = {
    roman: { label: 'Roman', color: '#e0573a' },
    polar: { label: 'Polar', color: '#7ea3d6' },
    sf: { label: 'Science-fiction', color: '#9b7bd8' },
    jeunesse: { label: 'Jeunesse', color: '#e8b04a' },
    essai: { label: 'Essai', color: '#8fb39a' },
    bd: { label: 'BD', color: '#e88fb0' },
  };

  const BOOKS = [
    { id: 'sel', t: 'Le Sel des jours', a: 'Amira Ben Salah', g: 'roman', price: 24.5, pages: 288, stock: 8, mood: 45, pace: 30, imag: 12, rate: 4.6, votes: 212, sold: 21, c1: '#1f4e5f', c2: '#163a47', c3: '#f2c879', fg: '#fbf3e2', pat: 'sun',
      blurb: "À Kerkennah, trois sœurs rouvrent la saline de leur grand-père le temps d'un été. Entre les bassins qui virent au rose et les secrets de famille qui remontent avec le sel, chacune décide de ce qu'elle garde.", quote: '« Le sel garde tout, même ce qu\'on voudrait oublier. »' },
    { id: 'nuit', t: 'Nuit sur la médina', a: 'Karim Haddad', g: 'polar', price: 29, pages: 352, stock: 5, mood: 82, pace: 86, imag: 8, rate: 4.4, votes: 168, sold: 17, c1: '#1b1d2e', c2: '#111220', c3: '#e0573a', fg: '#f3ead8', pat: 'arch',
      blurb: "Un libraire est retrouvé mort entre deux rayonnages de la médina de Tunis. L'inspectrice Lina Saïdi n'a qu'une nuit et une page arrachée pour remonter la piste, ruelle après ruelle.", quote: '« Dans la médina, chaque porte a deux serrures. »' },
    { id: 'horloges', t: 'Les Horloges de verre', a: 'Lina Moreau', g: 'sf', price: 32, pages: 416, stock: 4, mood: 58, pace: 62, imag: 92, rate: 4.7, votes: 254, sold: 12, c1: '#2c1d4a', c2: '#1d1233', c3: '#7fe0d6', fg: '#efe8ff', pat: 'rings',
      blurb: "Dans une ville où chaque habitant porte une horloge de verre à la place du cœur, une horlogère découvre que le temps de la ville entière est en train de s'arrêter. Il lui reste douze heures.", quote: '« Le temps n\'est pas une ligne. C\'est une fêlure. »' },
    { id: 'phare', t: 'Petit Phare', a: 'Inès Dupré', g: 'jeunesse', price: 18, pages: 48, stock: 12, mood: 6, pace: 38, imag: 70, rate: 4.9, votes: 97, sold: 15, c1: '#f2b84b', c2: '#e2963a', c3: '#2c5c8f', fg: '#2a1b0e', pat: 'waves',
      blurb: "Petit Phare a peur du noir, ce qui est embêtant quand on est un phare. Une nuit de tempête, un bateau perdu va l'obliger à briller plus fort que jamais. Dès 4 ans.", quote: '« Même les petites lumières guident les grands bateaux. »' },
    { id: 'ralentir', t: "L'Art de ralentir", a: 'Sami Trabelsi', g: 'essai', price: 22, pages: 192, stock: 6, mood: 18, pace: 8, imag: 0, rate: 4.2, votes: 88, sold: 7, c1: '#dfe7d6', c2: '#b9c9ad', c3: '#4f7d5d', fg: '#1e2b20', pat: 'lines',
      blurb: "Un essai lumineux sur la lenteur : marcher, cuisiner, écouter, lire. Sami Trabelsi propose trente gestes simples pour reprendre la main sur ses journées sans quitter la ville.", quote: '« Ralentir, c\'est enfin arriver quelque part. »' },
    { id: 'ombres', t: 'Ombres portées', a: 'Claire Vasseur', g: 'polar', price: 26, pages: 320, stock: 0, mood: 88, pace: 74, imag: 18, rate: 4.5, votes: 301, sold: 14, c1: '#2b2b2b', c2: '#161616', c3: '#d8a64a', fg: '#f0e6d2', pat: 'stripes',
      blurb: "Une photographe reconnaît, dans le décor d'une vieille photo de vacances, une femme disparue depuis vingt ans. Plus elle agrandit l'image, plus les ombres se rapprochent.", quote: '« Une photo ne ment jamais. C\'est le photographe. »' },
    { id: 'encre', t: "Mer d'encre", a: 'Youssef Gharbi', g: 'bd', price: 27, pages: 128, stock: 7, mood: 50, pace: 66, imag: 62, rate: 4.6, votes: 133, sold: 10, c1: '#0f3d5c', c2: '#0a2a40', c3: '#f07a5c', fg: '#e9f3fb', pat: 'waves',
      blurb: "Une pieuvre géante crache de l'encre sur les côtes de Bizerte et les pêcheurs ne rapportent plus que des lettres. Une bande dessinée marine, drôle et tendre, en couleurs directes.", quote: '« La mer écrit, il suffit de savoir lire. »' },
    { id: 'carto', t: 'La Cartographe', a: 'Nour Mansour', g: 'roman', price: 28, pages: 464, stock: 3, mood: 55, pace: 44, imag: 38, rate: 4.8, votes: 276, sold: 19, c1: '#7a2f22', c2: '#5b2018', c3: '#e9c07a', fg: '#fbefe0', pat: 'map',
      blurb: "1923. Une jeune femme s'embarque comme cartographe sur une expédition dans le Sud tunisien. Ses cartes sont exactes ; ses carnets, eux, racontent tout ce que les hommes de l'expédition préfèrent taire.", quote: '« On ne dessine bien que ce qu\'on a eu peur de perdre. »' },
    { id: 'orbite', t: "Jardin d'orbite", a: 'Malek Ferchichi', g: 'sf', price: 30, pages: 384, stock: 6, mood: 28, pace: 54, imag: 96, rate: 4.3, votes: 119, sold: 5, c1: '#123a2e', c2: '#0b261e', c3: '#b9e36b', fg: '#eafbe9', pat: 'stars',
      blurb: "Sur une station spatiale à l'abandon, une botaniste et un robot jardinier tentent de faire fleurir le premier olivier en orbite. Un roman d'aventure optimiste et étonnamment drôle.", quote: '« Il faut toujours quelqu\'un pour arroser l\'avenir. »' },
    { id: 'renard', t: 'Le Renard qui lisait', a: 'Sophie Laurent', g: 'jeunesse', price: 16, pages: 40, stock: 9, mood: 10, pace: 30, imag: 58, rate: 4.7, votes: 74, sold: 9, c1: '#e2683c', c2: '#c4532c', c3: '#fff1d6', fg: '#fff7ea', pat: 'moon',
      blurb: "Chaque nuit, un renard se glisse dans la bibliothèque du village pour emprunter un livre. Le jour où la bibliothécaire le surprend, elle lui propose un marché. Dès 3 ans.", quote: '« Un livre, c\'est une forêt qui tient dans la poche. »' },
    { id: 'tozeur', t: 'Dernier train pour Tozeur', a: 'Hédi Kallel', g: 'polar', price: 25, pages: 304, stock: 2, mood: 72, pace: 92, imag: 14, rate: 4.4, votes: 142, sold: 11, c1: '#c9733a', c2: '#a35a2b', c3: '#2a1a10', fg: '#fff2e0', pat: 'rails',
      blurb: "Le Lézard rouge traverse les gorges de Selja avec quarante passagers et un mort dans le wagon-salon. Avant Tozeur, l'un d'eux devra parler. Huis clos ferroviaire à couper le souffle.", quote: '« Dans un train, personne ne descend sans laisser une trace. »' },
    { id: 'bleu', t: 'Penser en bleu', a: 'Rania Jaziri', g: 'essai', price: 24, pages: 240, stock: 5, mood: 34, pace: 22, imag: 10, rate: 4.1, votes: 65, sold: 6, c1: '#2f5fa8', c2: '#234a85', c3: '#f6efe0', fg: '#f6efe0', pat: 'dots',
      blurb: "Pourquoi le bleu de Sidi Bou Saïd nous apaise-t-il ? De la Méditerranée aux écrans, une enquête passionnante sur la couleur qui a changé notre façon de penser.", quote: '« Le bleu est une couleur qui recule pour qu\'on avance. »' },
  ];

  const STANDS = [
    { id: 'coeur', name: 'Coups de cœur', rule: 'Tous les genres', accept: null },
    { id: 'polar', name: "Polars d'hiver", rule: 'Polars uniquement', accept: ['polar'] },
    { id: 'kids', name: 'Coin des petits', rule: 'Jeunesse et BD', accept: ['jeunesse', 'bd'] },
  ];
  const SLOTS = { b: "aujourd'hui 17:00 – 19:00", c: 'demain 10:00 – 12:00', d: 'demain 17:00 – 19:00' };
  const PRESETS = { plage: [20, 55, 25, 350], frisson: [85, 88, 12, 400], evasion: [50, 60, 95, 500], enfant: [5, 35, 65, 60] };

  const defaults = () => ({
    filter: 'all', sel: 'carto',
    adv: { mood: 45, pace: 40, imag: 30, len: 400 },
    win: { coeur: ['sel'], polar: ['nuit'], kids: [] },
    cart: {}, form: { name: '', phone: '', slot: '', wrap: false },
    stock: Object.fromEntries(BOOKS.map(b => [b.id, b.stock])),
    sold: Object.fromEntries(BOOKS.map(b => [b.id, b.sold])),
    units: { roman: 38, polar: 31, sf: 17, jeunesse: 24, essai: 12, bd: 14 },
    sales: [640, 980, 515, 655, 590, 812, 420],
    tickets: 142, orders: 14, resa: 3,
  });

  let S = load();
  function load() {
    try {
      const raw = JSON.parse(localStorage.getItem(KEY));
      if (raw && raw.stock) return Object.assign(defaults(), raw);
    } catch (e) { /* stockage indisponible */ }
    return defaults();
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* ignoré */ } }

  const byId = id => BOOKS.find(b => b.id === id);
  const money = n => new Intl.NumberFormat('fr-FR', { minimumFractionDigits: 3, maximumFractionDigits: 3 }).format(n) + ' DT';
  const int = n => new Intl.NumberFormat('fr-FR').format(Math.round(n));
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* ------------------------------------------------------------ couvertures SVG */
  function wrapTitle(t, max) {
    const words = t.split(' '); const lines = []; let cur = '';
    words.forEach(w => { if ((cur + ' ' + w).trim().length > max && cur) { lines.push(cur); cur = w; } else cur = (cur + ' ' + w).trim(); });
    if (cur) lines.push(cur);
    return lines;
  }
  function pattern(b) {
    const { c2, c3 } = b;
    switch (b.pat) {
      case 'sun': return `<circle cx="100" cy="150" r="52" fill="${c3}"/><g fill="${c2}">${[0, 1, 2, 3, 4, 5].map(i => `<rect x="0" y="${168 + i * 13}" width="200" height="${4 + i}"/>`).join('')}</g><rect x="0" y="198" width="200" height="92" fill="${c2}" opacity=".6"/>`;
      case 'arch': return `<g fill="${c2}">${[20, 80, 140].map(x => `<path d="M${x} 250V160a30 30 0 0 1 60 0v90z"/>`).join('')}</g><g fill="${c3}" opacity=".9"><path d="M80 250V160a30 30 0 0 1 60 0v90z" opacity=".25"/><circle cx="110" cy="130" r="5"/></g><path d="M0 250h200v40H0z" fill="${c3}" opacity=".85"/>`;
      case 'rings': return `<g fill="none" stroke="${c3}">${[64, 50, 36, 22].map((r, i) => `<circle cx="100" cy="150" r="${r}" stroke-width="${1 + i}" opacity="${.35 + i * .18}" stroke-dasharray="${i % 2 ? '4 5' : 'none'}"/>`).join('')}<path d="M100 150V100M100 150l30 18" stroke-width="4" stroke-linecap="round"/></g><circle cx="100" cy="150" r="5" fill="${c3}"/>`;
      case 'waves': return `<g fill="none" stroke="${c3}" stroke-width="5" stroke-linecap="round">${[0, 1, 2, 3].map(i => `<path d="M-10 ${170 + i * 22}q25-16 50 0t50 0 50 0 50 0 50 0" opacity="${.9 - i * .18}"/>`).join('')}</g><path d="M86 160V110h28v50z" fill="${c2}"/><path d="M82 110h36l-6-16H88z" fill="${c3}"/><circle cx="100" cy="102" r="5" fill="#fff4c2"/>`;
      case 'lines': return `<g stroke="${c3}" stroke-width="2" opacity=".75">${[0, 1, 2, 3, 4, 5, 6, 7].map(i => `<path d="M30 ${118 + i * 14}h${140 - i * 12}"/>`).join('')}</g><circle cx="150" cy="128" r="14" fill="none" stroke="${c3}" stroke-width="2.5"/>`;
      case 'stripes': return `<g fill="${c3}" opacity=".85">${[0, 1, 2, 3, 4, 5].map(i => `<path d="M${-40 + i * 50} 290l90-170h8l-90 170z"/>`).join('')}</g><circle cx="140" cy="120" r="22" fill="${c2}" stroke="${c3}" stroke-width="2"/><path d="M60 290c0-46 20-70 40-70s40 24 40 70z" fill="${c2}"/>`;
      case 'map': return `<g fill="none" stroke="${c3}" stroke-width="1.6" opacity=".8"><path d="M30 130c30-20 50 10 80-6s40-14 60 4"/><path d="M24 170c34-14 52 14 84-2s46-12 70 6" stroke-dasharray="5 4"/><path d="M40 214c24-10 44 6 70-4s40-8 54 4"/></g><g fill="${c3}"><circle cx="110" cy="124" r="5"/><path d="M150 196l6-16 6 16-6-4z"/></g><circle cx="150" cy="230" r="22" fill="none" stroke="${c3}" stroke-width="1.5"/><path d="M150 210v40M130 230h40" stroke="${c3}" stroke-width="1"/>`;
      case 'stars': return `<g fill="${c3}">${[[40, 120, 2], [160, 110, 3], [70, 220, 2], [150, 240, 2], [30, 260, 1.5], [180, 190, 1.5], [120, 270, 2]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}</g><circle cx="100" cy="175" r="44" fill="none" stroke="${c3}" stroke-width="3" opacity=".9"/><ellipse cx="100" cy="175" rx="74" ry="16" fill="none" stroke="${c3}" stroke-width="2" opacity=".6"/><path d="M100 196v-30m0 10c-10-2-16-10-16-18 10 0 16 8 16 18zm0-6c8-2 14-8 14-16-8 0-14 6-14 16z" stroke="${c3}" stroke-width="2.5" fill="${c3}"/>`;
      case 'moon': return `<circle cx="140" cy="120" r="30" fill="${c3}"/><circle cx="152" cy="112" r="26" fill="${b.c1}"/><path d="M0 290v-60l30-30 22 22 30-44 30 40 24-24 40 36 24-20v80z" fill="${c2}"/><path d="M78 236l10-26 8 14 8-14 10 26-18 14z" fill="${c3}"/>`;
      case 'rails': return `<circle cx="140" cy="128" r="26" fill="${c3}" opacity=".25"/><g stroke="${c3}" stroke-width="3"><path d="M70 290L96 150M130 290L104 150"/></g><g stroke="${c3}" stroke-width="2.5" opacity=".8">${[0, 1, 2, 3, 4, 5].map(i => `<path d="M${88 - i * 4} ${170 + i * 22}h${24 + i * 8}"/>`).join('')}</g><path d="M0 200c40-20 70-10 100-18s70-6 100 6v102H0z" fill="${c2}" opacity=".5"/>`;
      case 'dots': return `<g fill="${c3}">${Array.from({ length: 36 }, (_, i) => `<circle cx="${30 + (i % 6) * 28}" cy="${120 + Math.floor(i / 6) * 26}" r="${2 + ((i * 7) % 5)}" opacity="${.3 + ((i * 3) % 7) / 10}"/>`).join('')}</g>`;
      default: return '';
    }
  }
  function cover(b) {
    const lines = wrapTitle(b.t, 13);
    const y0 = 40;
    return `<svg viewBox="0 0 200 290" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><rect width="200" height="290" fill="${b.c1}"/>${pattern(b)}<rect x="10" y="10" width="180" height="270" fill="none" stroke="${b.fg}" stroke-opacity=".25"/>${lines.map((l, i) => `<text x="100" y="${y0 + i * 25}" text-anchor="middle" font-family="Fraunces, Georgia, serif" font-weight="600" font-size="22" fill="${b.fg}">${esc(l)}</text>`).join('')}<text x="100" y="${y0 + lines.length * 25 - 2}" text-anchor="middle" font-family="Manrope, sans-serif" font-weight="700" font-size="9" letter-spacing="1.5" fill="${b.fg}" opacity=".8">${esc(b.a.toUpperCase())}</text><text x="100" y="274" text-anchor="middle" font-family="Fraunces, Georgia, serif" font-style="italic" font-size="10" fill="${b.fg}" opacity=".75">Éditions Folio</text></svg>`;
  }

  /* ------------------------------------------------------------ UI de base */
  let toastT;
  function toast(msg, bad = false) {
    const t = $('#toast'); t.textContent = msg; t.classList.toggle('bad', bad); t.classList.add('show');
    clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 2600);
  }

  function initTheme() {
    const btn = $('#themeBtn');
    const sync = () => {
      const light = document.documentElement.dataset.theme === 'light';
      btn.setAttribute('aria-label', light ? 'Passer au thème sombre' : 'Passer au thème clair');
      $('meta[name="theme-color"]').setAttribute('content', light ? '#f6f0e4' : '#14110f');
    };
    btn.addEventListener('click', () => {
      const next = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light';
      document.documentElement.dataset.theme = next;
      try { localStorage.setItem(THEME_KEY, next); } catch (e) { /* ignoré */ }
      sync();
    });
    sync();
  }

  function initNav() {
    const burger = $('#burger'), nav = $('#nav');
    const set = open => {
      nav.classList.toggle('open', open);
      burger.setAttribute('aria-expanded', String(open));
      burger.setAttribute('aria-label', open ? 'Fermer le menu' : 'Ouvrir le menu');
    };
    burger.addEventListener('click', () => set(!nav.classList.contains('open')));
    $$('a', nav).forEach(a => a.addEventListener('click', () => set(false)));
    document.addEventListener('keydown', e => { if (e.key === 'Escape') set(false); });
  }

  function initReveal() {
    const els = $$('.sec-head, .card, .shelf-wrap, .reader, .window');
    if (!('IntersectionObserver' in window)) return;
    els.forEach(el => el.classList.add('reveal'));
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
    els.forEach(el => io.observe(el));
  }

  /* ------------------------------------------------------------ hero */
  function renderHero() {
    const b = byId('horloges');
    $('#heroCover').innerHTML = cover(b);
    $('#heroSpine').style.background = b.c2;
    $('#heroSpine').innerHTML = '';
    $('#heroBook').style.setProperty('--c2', b.c2);
    $('.hb-back').style.background = `linear-gradient(135deg, ${b.c1}, ${b.c2})`;
    $('#heroTitle').textContent = `${b.t} — ${b.a}`;
  }
  function kpis(animate) {
    const vals = { kpiTitles: BOOKS.length, kpiStock: Object.values(S.stock).reduce((a, b) => a + b, 0), kpiResa: S.resa, kpiOrders: S.orders };
    Object.entries(vals).forEach(([id, v]) => {
      const el = $('#' + id);
      if (!animate) { el.textContent = int(v); return; }
      const t0 = performance.now();
      const step = now => { const k = clamp((now - t0) / 1100, 0, 1); el.textContent = int(v * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    });
  }

  /* ------------------------------------------------------------ étagère */
  const small = () => window.matchMedia('(max-width: 520px)').matches;
  function hash(s) { let h = 0; for (const c of s) h = (h * 31 + c.charCodeAt(0)) % 997; return h; }
  function renderGenres() {
    const box = $('#genres');
    const list = [['all', 'Tous']].concat(Object.entries(GENRES).map(([k, g]) => [k, g.label]));
    box.innerHTML = list.map(([k, l]) => `<button class="chip" role="radio" data-g="${k}" aria-checked="${S.filter === k}">${l}</button>`).join('');
    $$('.chip', box).forEach(c => c.addEventListener('click', () => { S.filter = c.dataset.g; save(); renderGenres(); applyFilter(); }));
  }
  function renderShelf() {
    const sm = small();
    const deco = `<div class="deco" aria-hidden="true"><svg viewBox="0 0 60 120"><path d="M14 120h32l4-44H10z" fill="#b8643f"/><path d="M10 76h40v8H10z" fill="#9c5233"/><g fill="#6f9a5c"><path d="M30 76C10 60 6 34 14 20c10 12 16 32 16 56z"/><path d="M30 76c18-18 24-40 18-58-12 12-18 34-18 58z"/><path d="M30 76c-2-26 0-50 6-66 6 20 4 44-6 66z" fill="#8fb37a"/></g></svg></div>`;
    const end = `<div class="deco" aria-hidden="true"><svg viewBox="0 0 40 120"><path d="M2 120V30a10 10 0 0 1 10-10h4v100z" fill="#d8a64a"/><path d="M16 120V20h6v100z" fill="#a37a2c"/><circle cx="12" cy="40" r="4" fill="#fff4" /></svg></div>`;
    $('#shelf').innerHTML = deco + BOOKS.map(b => {
      const wide = window.matchMedia('(min-width: 1100px)').matches;
      const t = Math.round(sm ? 13 + b.pages / 24 : wide ? 22 + b.pages / 10 : 18 + b.pages / 13);
      const h = Math.round((172 + hash(b.id) % 58) * (sm ? .86 : wide ? 1.12 : 1));
      const d = Math.round(h * .69);
      return `<div class="slot"><button class="bk" data-id="${b.id}" style="--t:${t}px;--h:${h}px;--d:${d}px" aria-label="${esc(b.t)}, ${esc(b.a)}, ${GENRES[b.g].label}">
        <span class="bk-spine" style="background:${b.c1};color:${b.fg}"><span class="band" style="background:${b.c3}"></span><span class="st">${esc(b.t)}</span><span class="sa">${esc(b.a.split(' ').slice(-1)[0])}</span></span>
        <span class="bk-cover">${cover(b)}</span>
        ${S.stock[b.id] === 0 ? '<span class="sold">ÉPUISÉ</span>' : ''}
      </button></div>`;
    }).join('') + end;
    $$('#shelf .bk').forEach(el => el.addEventListener('click', () => pick(el.dataset.id, true)));
    applyFilter(); markOut();
  }
  function applyFilter() {
    $$('#shelf .bk').forEach(el => el.classList.toggle('dim', S.filter !== 'all' && byId(el.dataset.id).g !== S.filter));
  }
  function markOut() { $$('#shelf .bk').forEach(el => el.classList.toggle('out', el.dataset.id === S.sel)); }

  function pick(id, user) {
    S.sel = id; save(); markOut(); renderReader(true);
    if (user && small()) {
      const r = $('#reader').getBoundingClientRect();
      if (r.top > window.innerHeight * .55) setTimeout(() => $('#reader').scrollIntoView({ behavior: 'smooth', block: 'start' }), 500);
    }
  }

  /* ------------------------------------------------------------ livre 3D */
  const rot = { rx: -10, ry: -28 };
  function setRot(animate = true) {
    const bk = $('#rbook');
    bk.classList.toggle('drag', !animate);
    bk.style.setProperty('--rx', rot.rx + 'deg'); bk.style.setProperty('--ry', rot.ry + 'deg');
  }
  function renderReader(arrive) {
    const b = byId(S.sel); const bk = $('#rbook');
    bk.style.setProperty('--c1', b.c1); bk.style.setProperty('--c2', b.c2);
    const dpx = Math.round(14 + b.pages / 14); bk.style.setProperty('--d', dpx + 'px');
    $('#rbCover').innerHTML = cover(b);
    $('#rbInside').innerHTML = `<span>${esc(b.quote)}</span>`;
    $('#rbSpine').style.background = b.c2;
    $('#rbSpine').innerHTML = `<span>${esc(b.t)}</span>`;
    $('#rbBack').innerHTML = `<div><b>${esc(b.t)}</b>${esc(b.blurb)}</div><div>${GENRES[b.g].label} · ${b.pages} pages<br>${money(b.price)}</div><span class="ean"></span>`;
    $('#rbPage1').innerHTML = `<h4>${esc(b.t)}</h4><p><i>${esc(b.a)}</i></p><p>${esc(b.blurb)}</p><span class="pn">1</span>`;
    $('#rGenre').textContent = GENRES[b.g].label;
    $('#rGenre').style.color = GENRES[b.g].color;
    $('#rTitle').textContent = b.t;
    $('#rAuthor').textContent = 'par ' + b.a;
    const full = Math.round(b.rate);
    $('#rStars').innerHTML = '★'.repeat(full) + '☆'.repeat(5 - full) + `<small>${String(b.rate).replace('.', ',')} · ${b.votes} avis</small>`;
    $('#rStars').setAttribute('aria-label', `Note des lecteurs : ${String(b.rate).replace('.', ',')} sur 5`);
    $('#rPages').textContent = b.pages;
    $('#rPrice').textContent = money(b.price);
    const st = S.stock[b.id];
    $('#rStock').textContent = st ? `${st} ex.` : 'Épuisé';
    $('#rStock').classList.toggle('none', !st);
    $('#addBtn').textContent = st ? 'Ajouter au panier' : 'Me prévenir au retour';
    $('#rNote').textContent = '';
    bk.classList.remove('open'); $('#openBtn').setAttribute('aria-pressed', 'false'); $('#openBtn').textContent = 'Ouvrir le livre';
    $('#turnBtn').textContent = 'Voir le dos';
    if (arrive) {
      rot.rx = -10; rot.ry = -28; setRot();
      bk.classList.remove('arrive'); void bk.offsetWidth; bk.classList.add('arrive');
    }
  }
  function initReader() {
    const stage = $('#stage');
    let drag = null;
    stage.addEventListener('pointerdown', e => {
      if (e.button !== undefined && e.button !== 0) return;
      drag = { x: e.clientX, y: e.clientY, rx: rot.rx, ry: rot.ry, moved: false };
      stage.classList.add('grabbing');
    });
    window.addEventListener('pointermove', e => {
      if (!drag) return;
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (!drag.moved && Math.abs(dx) < 4 && Math.abs(dy) < 4) return;
      if (!drag.moved) { drag.moved = true; try { stage.setPointerCapture(e.pointerId); } catch (err) { /* ignoré */ } }
      rot.ry = drag.ry + dx * .6; rot.rx = clamp(drag.rx - dy * .3, -45, 45);
      setRot(false); $('#stageHint').style.opacity = 0;
    });
    const end = () => { if (drag) { drag = null; stage.classList.remove('grabbing'); $('#rbook').classList.remove('drag'); } };
    window.addEventListener('pointerup', end); window.addEventListener('pointercancel', end);

    $('#openBtn').addEventListener('click', () => {
      const bk = $('#rbook'); const open = !bk.classList.contains('open');
      if (open) { rot.rx = -6; rot.ry = 0; setRot(); $('#turnBtn').textContent = 'Voir le dos'; }
      bk.classList.toggle('open', open);
      $('#openBtn').setAttribute('aria-pressed', String(open));
      $('#openBtn').textContent = open ? 'Fermer le livre' : 'Ouvrir le livre';
    });
    $('#turnBtn').addEventListener('click', () => {
      const bk = $('#rbook'); bk.classList.remove('open');
      $('#openBtn').setAttribute('aria-pressed', 'false'); $('#openBtn').textContent = 'Ouvrir le livre';
      const back = $('#turnBtn').textContent === 'Voir le dos';
      rot.rx = -8; rot.ry = back ? 180 : 0; setRot();
      $('#turnBtn').textContent = back ? 'Voir la couverture' : 'Voir le dos';
    });
    $('#addBtn').addEventListener('click', () => {
      const b = byId(S.sel);
      if (!S.stock[b.id]) {
        S.resa++; save(); kpis(false);
        $('#rNote').textContent = `C'est noté : on vous prévient dès le retour de « ${b.t} ».`;
        toast('Réservation enregistrée 🔔');
        return;
      }
      if (addToCart(b.id)) $('#rNote').textContent = `« ${b.t} » est dans votre panier.`;
    });
  }

  /* ------------------------------------------------------------ conseiller */
  const MOOD = v => v < 20 ? 'Lumineuse' : v < 40 ? 'Douce' : v < 60 ? 'Douce-amère' : v < 80 ? 'Mélancolique' : 'Sombre';
  const PACE = v => v < 25 ? 'Contemplatif' : v < 50 ? 'Posé' : v < 75 ? 'Soutenu' : 'Haletant';
  const IMAG = v => v < 15 ? 'Pas du tout' : v < 40 ? 'Un peu' : v < 70 ? 'Beaucoup' : 'Totalement';
  function score(b, a) {
    const d = Math.sqrt(((b.mood - a.mood) ** 2 + (b.pace - a.pace) ** 2 + (b.imag - a.imag) ** 2) / 3);
    const pen = Math.max(0, b.pages - a.len) / 6;
    return clamp(Math.round(100 - d * 1.15 - pen), 0, 99);
  }
  const sx = v => 34 + v * 3.4, sy = v => 22 + v * 2.4;
  function buildSky() {
    $('#skyGrid').innerHTML = [0, 25, 50, 75, 100].map(v => `<path class="grid" d="M${sx(v)} 22V262M34 ${sy(v)}H374"/>`).join('');
    $('#skyStars').innerHTML = BOOKS.map(b => `<g class="star" data-id="${b.id}" style="transform:translate(${sx(b.imag)}px,${sy(b.mood)}px)"><circle class="halo" r="12" fill="#ffd98a" opacity="0"/><circle class="core" r="4" fill="#c9d6ff"/><text y="-10" text-anchor="middle">${esc(b.t.length > 18 ? b.t.slice(0, 17) + '…' : b.t)}</text></g>`).join('');
    $$('#skyStars .star').forEach(g => g.addEventListener('click', () => { pick(g.dataset.id, false); toast(`« ${byId(g.dataset.id).t} » posé dans la liseuse`); }));
    $('#ranks').innerHTML = BOOKS.map(b => `<li data-id="${b.id}"><span class="mini">${cover(b)}</span><div class="nm">${esc(b.t)}<small>${esc(b.a)} · ${b.pages} p.</small><div class="meter"><span></span></div></div><div><div class="pc">0 %</div><button class="add-mini" data-id="${b.id}">+ Panier</button></div></li>`).join('');
    $$('#ranks .add-mini').forEach(btn => btn.addEventListener('click', () => {
      const b = byId(btn.dataset.id);
      if (!S.stock[b.id]) { toast(`« ${b.t} » est épuisé`, true); return; }
      addToCart(b.id);
    }));
  }
  function renderAdvisor() {
    const a = S.adv;
    [['rMood', 'mood', 'oMood', MOOD], ['rPace', 'pace', 'oPace', PACE], ['rImag', 'imag', 'oImag', IMAG], ['rLen', 'len', 'oLen', v => v + ' pages']].forEach(([id, k, out, f]) => {
      const r = $('#' + id); r.value = a[k];
      r.style.setProperty('--p', ((a[k] - r.min) / (r.max - r.min) * 100) + '%');
      $('#' + out).textContent = f(a[k]);
    });
    const scored = BOOKS.map(b => ({ b, s: score(b, a) })).sort((x, y) => y.s - x.s);
    const top3 = scored.slice(0, 3).map(x => x.b.id);
    // étoiles
    scored.forEach(({ b, s }) => {
      const g = $(`#skyStars .star[data-id="${b.id}"]`);
      const core = $('.core', g), halo = $('.halo', g), txt = $('text', g);
      const top = top3.includes(b.id);
      core.setAttribute('r', (2.5 + s / 100 * 6).toFixed(1));
      core.setAttribute('fill', top ? '#ffd98a' : s > 60 ? '#dfe7ff' : '#8796bd');
      halo.setAttribute('opacity', top ? .35 : 0);
      txt.style.opacity = top ? 1 : s > 55 ? .55 : .22;
      g.classList.toggle('top', top);
    });
    $('#skyYou').style.transform = `translate(${sx(a.imag)}px,${sy(a.mood)}px)`;
    $('#skyLinks').innerHTML = top3.map(id => { const b = byId(id); return `<path class="link" d="M${sx(a.imag)} ${sy(a.mood)}L${sx(b.imag)} ${sy(b.mood)}"/>`; }).join('');
    const best = scored[0];
    $('#bestMatch').innerHTML = `Meilleure correspondance<br><b>${esc(best.b.t)}</b> · ${best.s} %`;
    // classement animé (FLIP)
    const list = $('#ranks');
    const items = $$('li', list);
    const first = new Map(items.map(li => [li.dataset.id, li.offsetParent ? li.getBoundingClientRect().top : null]));
    scored.forEach(({ b, s }, i) => {
      const li = $(`li[data-id="${b.id}"]`, list);
      li.style.display = i < 6 ? '' : 'none';
      $('.pc', li).textContent = s + ' %';
      $('.meter span', li).style.width = s + '%';
      const btn = $('.add-mini', li); btn.textContent = S.stock[b.id] ? '+ Panier' : 'Épuisé';
      list.appendChild(li);
    });
    $$('li', list).forEach(li => {
      const f = first.get(li.dataset.id);
      if (f == null || li.style.display === 'none') return;
      const dy = f - li.getBoundingClientRect().top;
      if (!dy) return;
      li.style.transition = 'none'; li.style.transform = `translateY(${dy}px)`;
      requestAnimationFrame(() => requestAnimationFrame(() => { li.style.transition = ''; li.style.transform = ''; }));
    });
  }
  function initAdvisor() {
    buildSky();
    [['rMood', 'mood'], ['rPace', 'pace'], ['rImag', 'imag'], ['rLen', 'len']].forEach(([id, k]) => {
      $('#' + id).addEventListener('input', e => { S.adv[k] = +e.target.value; $$('.presets .chip').forEach(c => c.classList.remove('on')); renderAdvisor(); save(); });
    });
    $$('.presets .chip').forEach(c => c.addEventListener('click', () => {
      const [mood, pace, imag, len] = PRESETS[c.dataset.preset];
      S.adv = { mood, pace, imag, len }; save(); renderAdvisor();
      $$('.presets .chip').forEach(x => x.classList.toggle('on', x === c));
    }));
  }

  /* ------------------------------------------------------------ vitrine */
  let armed = null;
  function windowScore() {
    const ids = Object.values(S.win).flat();
    if (!ids.length) return 0;
    const avg = ids.reduce((s, id) => s + byId(id).rate, 0) / ids.length;
    const genres = new Set(ids.map(id => byId(id).g)).size;
    return Math.round(ids.length / 9 * 70 + avg / 5 * 20 + genres / 6 * 10);
  }
  function renderStands() {
    $('#stands').innerHTML = STANDS.map(st => {
      const ids = S.win[st.id];
      return `<div class="stand" data-id="${st.id}" tabindex="0" role="button" aria-label="Présentoir ${esc(st.name)} : ${st.rule.toLowerCase()}, ${ids.length} sur 3">
        <h4>${esc(st.name)}</h4><p class="rule">${st.rule}</p><span class="cnt">${ids.length}/3</span>
        <div class="podium">${[0, 1, 2].map(i => ids[i] ? `<div class="pslot filled" data-id="${ids[i]}">${cover(byId(ids[i]))}<button class="rm" data-stand="${st.id}" data-id="${ids[i]}" aria-label="Retirer ${esc(byId(ids[i]).t)} de la vitrine">×</button></div>` : '<div class="pslot">+</div>').join('')}</div>
      </div>`;
    }).join('');
    $$('#stands .stand').forEach(el => {
      el.addEventListener('click', e => { if (e.target.closest('.rm')) return; if (armed) place(armed, el.dataset.id); });
      el.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target === el) { e.preventDefault(); if (armed) place(armed, el.dataset.id); else toast('Choisissez d\'abord un livre dans le stock'); } });
    });
    $$('#stands .rm').forEach(b => b.addEventListener('click', () => {
      S.win[b.dataset.stand] = S.win[b.dataset.stand].filter(x => x !== b.dataset.id);
      save(); renderWindow(); toast(`« ${byId(b.dataset.id).t} » retiré de la vitrine`);
    }));
    $$('#stands .stand').forEach(el => el.classList.toggle('armed', !!armed));
    const sc = windowScore();
    $('#windowScore').textContent = sc;
    $('#gaugeArc').style.strokeDashoffset = 157 - 157 * sc / 100;
    $('#gaugeArc').style.stroke = sc < 40 ? 'var(--acc)' : sc < 70 ? 'var(--gold)' : 'var(--sage)';
    $('#windowTxt').textContent = sc === 0 ? 'Ajoutez des livres' : sc < 40 ? 'Encore un peu vide' : sc < 70 ? 'Ça attire l\'œil' : 'Vitrine irrésistible ✨';
  }
  function renderTray() {
    const shown = new Set(Object.values(S.win).flat());
    $('#tray').innerHTML = BOOKS.map(b => {
      const st = S.stock[b.id];
      return `<button class="tcard${shown.has(b.id) ? ' shown' : ''}${armed === b.id ? ' sel' : ''}" data-id="${b.id}" aria-pressed="${armed === b.id}" aria-label="${esc(b.t)}, ${GENRES[b.g].label}${st ? '' : ', épuisé'}">${cover(b)}<span class="tag${st ? '' : ' none'}">${st ? GENRES[b.g].label : 'Épuisé'}</span></button>`;
    }).join('');
    $('#trayHint').textContent = armed ? `« ${byId(armed).t} » sélectionné : touchez un présentoir` : 'Glissez un livre ou touchez-le pour le sélectionner';
  }
  function renderWindow() { renderStands(); renderTray(); stats(); }
  function reject(standId, msg) {
    const el = $(`#stands .stand[data-id="${standId}"]`);
    if (el) { el.classList.remove('reject'); void el.offsetWidth; el.classList.add('reject'); }
    toast(msg, true);
  }
  function place(id, standId) {
    const b = byId(id), st = STANDS.find(s => s.id === standId);
    const where = Object.entries(S.win).find(([, ids]) => ids.includes(id));
    armed = null;
    if (!S.stock[id]) { renderWindow(); return reject(standId, `« ${b.t} » est épuisé : on n'expose pas un livre introuvable`); }
    if (st.accept && !st.accept.includes(b.g)) { renderWindow(); return reject(standId, `Refusé : « ${b.t} » (${GENRES[b.g].label.toLowerCase()}) n'a pas sa place dans ${st.name}`); }
    if (where) { renderWindow(); return reject(standId, `« ${b.t} » est déjà en vitrine (${STANDS.find(s => s.id === where[0]).name})`); }
    if (S.win[standId].length >= 3) { renderWindow(); return reject(standId, `${st.name} est complet (3 livres maximum)`); }
    S.win[standId].push(id); save(); renderWindow();
    toast(`« ${b.t} » rejoint ${st.name} ✨`);
    return true;
  }
  function initWindow() {
    const tray = $('#tray');
    let drag = null, suppress = false;
    tray.addEventListener('click', e => {
      const c = e.target.closest('.tcard'); if (!c) return;
      if (suppress) { suppress = false; return; }
      armed = armed === c.dataset.id ? null : c.dataset.id;
      renderTray(); $$('#stands .stand').forEach(el => el.classList.toggle('armed', !!armed));
      const again = $(`.tcard[data-id="${c.dataset.id}"]`, tray); if (again) again.focus();
    });
    tray.addEventListener('pointerdown', e => {
      const c = e.target.closest('.tcard'); if (!c || (e.button !== undefined && e.button !== 0)) return;
      drag = { id: c.dataset.id, x: e.clientX, y: e.clientY, ghost: null, over: null };
    });
    window.addEventListener('pointermove', e => {
      if (!drag) return;
      if (!drag.ghost) {
        if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 7) return;
        drag.ghost = document.createElement('div'); drag.ghost.className = 'drag-ghost'; drag.ghost.innerHTML = cover(byId(drag.id));
        document.body.appendChild(drag.ghost);
        const c = $(`.tcard[data-id="${drag.id}"]`); if (c) c.style.opacity = .35;
      }
      e.preventDefault();
      drag.px = e.clientX; drag.py = e.clientY;
      drag.ghost.style.left = e.clientX + 'px'; drag.ghost.style.top = e.clientY + 'px';
      hover();
      // défilement automatique près des bords pendant le glisser
      if (!drag.raf) drag.raf = requestAnimationFrame(autoScroll);
    }, { passive: false });
    function hover() {
      const el = document.elementFromPoint(drag.px, drag.py);
      const st = el && el.closest('.stand');
      $$('#stands .stand').forEach(s => s.classList.toggle('over', s === st));
      drag.over = st ? st.dataset.id : null;
    }
    function autoScroll() {
      if (!drag || !drag.ghost) return;
      const h = window.innerHeight, y = drag.py;
      const v = y < 110 ? -Math.ceil((110 - y) / 7) : y > h - 80 ? Math.ceil((y - (h - 80)) / 7) : 0;
      if (v) { window.scrollBy(0, v); hover(); }
      drag.raf = requestAnimationFrame(autoScroll);
    }
    const end = () => {
      if (!drag) return;
      const d = drag; drag = null;
      if (d.raf) cancelAnimationFrame(d.raf);
      if (d.ghost) {
        d.ghost.remove(); suppress = true; setTimeout(() => { suppress = false; }, 60);
        $$('#stands .stand').forEach(s => s.classList.remove('over'));
        if (d.over) place(d.id, d.over); else renderTray();
      }
    };
    window.addEventListener('pointerup', end); window.addEventListener('pointercancel', end);
  }

  /* ------------------------------------------------------------ panier */
  function cartQty() { return Object.values(S.cart).reduce((a, b) => a + b, 0); }
  function cartTotal() { return Object.entries(S.cart).reduce((s, [id, q]) => s + byId(id).price * q, 0) + (S.form.wrap && cartQty() ? 3 : 0); }
  function addToCart(id) {
    const b = byId(id); const q = S.cart[id] || 0;
    if (q >= S.stock[id]) { toast(`Plus que ${S.stock[id]} exemplaire${S.stock[id] > 1 ? 's' : ''} de « ${b.t} »`, true); return false; }
    S.cart[id] = q + 1; save(); renderCart();
    const pill = $('.cart-pill'); pill.classList.remove('bump'); void pill.offsetWidth; pill.classList.add('bump');
    toast(`« ${b.t} » ajouté au panier 📚`);
    return true;
  }
  function renderCart() {
    const ids = Object.keys(S.cart);
    $('#cartCount').textContent = cartQty();
    $('#cartEmpty').hidden = ids.length > 0;
    $('#cartList').innerHTML = ids.map(id => {
      const b = byId(id), q = S.cart[id];
      return `<li data-id="${id}"><span class="mini">${cover(b)}</span><div class="nm">${esc(b.t)}<small>${money(b.price)} · ${esc(b.a)}</small></div>
        <div class="qty"><button data-d="-1" aria-label="Retirer un exemplaire de ${esc(b.t)}">−</button><b>${q}</b><button data-d="1" aria-label="Ajouter un exemplaire de ${esc(b.t)}" ${q >= S.stock[id] ? 'disabled' : ''}>+</button></div></li>`;
    }).join('');
    $$('#cartList li').forEach(li => $$('.qty button', li).forEach(btn => btn.addEventListener('click', () => {
      const id = li.dataset.id, q = (S.cart[id] || 0) + +btn.dataset.d;
      if (q <= 0) delete S.cart[id]; else S.cart[id] = Math.min(q, S.stock[id]);
      save(); renderCart();
    })));
    const sub = Object.entries(S.cart).reduce((s, [id, q]) => s + byId(id).price * q, 0);
    const gift = $('#gift');
    $('#giftFill').style.width = clamp(sub / 60 * 100, 0, 100) + '%';
    gift.classList.toggle('won', sub >= 60);
    $('#giftTxt').textContent = sub >= 60 ? '🎁 Marque-page en cuir offert !' : `Plus que ${money(60 - sub)} pour le marque-page offert`;
    $('#cQty').textContent = cartQty();
    $('#cTotal').textContent = money(cartTotal());
    if (ids.length) $('#eCart').textContent = '';
  }
  function initForm() {
    const f = S.form;
    $('#fName').value = f.name; $('#fPhone').value = f.phone; $('#fSlot').value = f.slot; $('#fWrap').checked = f.wrap;
    $('#fName').addEventListener('input', e => { S.form.name = e.target.value; save(); });
    $('#fPhone').addEventListener('input', e => { e.target.value = e.target.value.replace(/\D/g, '').slice(0, 8); S.form.phone = e.target.value; save(); });
    $('#fSlot').addEventListener('change', e => { S.form.slot = e.target.value; save(); });
    $('#fWrap').addEventListener('change', e => { S.form.wrap = e.target.checked; save(); renderCart(); });
    $('#orderForm').addEventListener('submit', e => {
      e.preventDefault();
      const errs = {
        eCart: cartQty() ? '' : 'Votre panier est vide.',
        eName: S.form.name.trim().length >= 3 ? '' : 'Indiquez votre nom (3 caractères minimum).',
        ePhone: /^[2-9]\d{7}$/.test(S.form.phone) ? '' : 'Numéro tunisien à 8 chiffres attendu.',
        eSlot: SLOTS[S.form.slot] ? '' : 'Choisissez un créneau de retrait.',
      };
      Object.entries(errs).forEach(([id, m]) => { $('#' + id).textContent = m; const fld = $('#' + id).closest('.field'); if (fld) fld.classList.toggle('bad', !!m); });
      const firstBad = Object.entries(errs).find(([, m]) => m);
      if (firstBad) { toast(firstBad[1], true); const inp = { eName: '#fName', ePhone: '#fPhone', eSlot: '#fSlot' }[firstBad[0]]; if (inp) $(inp).focus(); return; }
      const qty = cartQty(), total = cartTotal();
      Object.entries(S.cart).forEach(([id, q]) => { S.stock[id] -= q; S.sold[id] += q; S.units[byId(id).g] += q; });
      S.sales[6] = Math.round((S.sales[6] + total) * 1000) / 1000; S.tickets++; S.orders++;
      const name = S.form.name.trim().split(' ')[0];
      const slot = SLOTS[S.form.slot];
      S.cart = {}; S.form = { name: '', phone: '', slot: '', wrap: false };
      save();
      $('#fName').value = ''; $('#fPhone').value = ''; $('#fSlot').value = ''; $('#fWrap').checked = false;
      const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
      $('#modalCode').textContent = 'FOL-' + Array.from({ length: 4 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
      $('#modalText').textContent = `Merci ${name} ! ${qty} livre${qty > 1 ? 's' : ''} pour ${money(total)}, à retirer ${slot} au 12 rue des Libraires, La Marsa.`;
      $('#modal').hidden = false; $('#modalClose').focus();
      renderAll();
    });
    const close = () => { $('#modal').hidden = true; $('#orderBtn').focus(); };
    $('#modalClose').addEventListener('click', close);
    $('#modal').addEventListener('click', e => { if (e.target.id === 'modal') close(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('#modal').hidden) close(); });
  }

  /* ------------------------------------------------------------ chiffres */
  const DAYS = ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'];
  const DAYS_L = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
  function dayOf(i) { const d = new Date(); d.setDate(d.getDate() - (6 - i)); return d.getDay(); }
  function stats() {
    const ca = S.sales.reduce((a, b) => a + b, 0);
    const units = Object.values(S.units).reduce((a, b) => a + b, 0);
    $('#sCa').textContent = int(ca);
    $('#sSold').textContent = int(units);
    $('#sAvg').textContent = (ca / S.tickets).toFixed(1).replace('.', ',');
    $('#sWin').textContent = Object.values(S.win).flat().length;
    // barres
    const max = Math.max(...S.sales);
    const peak = S.sales.indexOf(max);
    $('#bars').innerHTML = S.sales.map((v, i) => `<button class="bar${i === 6 ? ' today' : ''}${i === peak ? ' peak' : ''}" data-i="${i}" aria-label="${i === 6 ? "Aujourd'hui" : DAYS_L[dayOf(i)]} : ${int(v)} DT"><i style="height:0"></i><span>${i === 6 ? 'Auj.' : DAYS[dayOf(i)]}</span></button>`).join('');
    requestAnimationFrame(() => $$('#bars .bar').forEach((b, i) => { $('i', b).style.height = (S.sales[i] / max * 85) + '%'; }));
    $('#peakTxt').textContent = `Meilleure journée : ${peak === 6 ? "aujourd'hui" : DAYS_L[dayOf(peak)]} avec ${int(max)} DT`;
    const tip = $('#tip');
    const show = b => { const i = +b.dataset.i; const r = b.getBoundingClientRect(); tip.textContent = `${i === 6 ? "Aujourd'hui" : DAYS_L[dayOf(i)][0].toUpperCase() + DAYS_L[dayOf(i)].slice(1)} · ${int(S.sales[i])} DT`; tip.style.left = (r.left + r.width / 2) + 'px'; tip.style.top = (r.top + r.height * (1 - S.sales[i] / max * .85)) + 'px'; tip.classList.add('show'); };
    const hide = () => tip.classList.remove('show');
    $$('#bars .bar').forEach(b => {
      b.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') show(b); }); b.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') hide(); });
      b.addEventListener('focus', () => show(b)); b.addEventListener('blur', hide);
      b.addEventListener('click', () => show(b));
    });
    // donut
    const C = 2 * Math.PI * 46; let off = 0;
    const tot = units || 1;
    $('#donut').innerHTML = `<circle cx="60" cy="60" r="46" stroke="var(--card2)"/>` + Object.entries(S.units).map(([g, v]) => {
      const len = v / tot * C; const s = `<circle cx="60" cy="60" r="46" stroke="${GENRES[g].color}" stroke-dasharray="${len.toFixed(2)} ${(C - len).toFixed(2)}" stroke-dashoffset="${(-off).toFixed(2)}" transform="rotate(-90 60 60)"/>`; off += len; return s;
    }).join('');
    $('#donutLegend').innerHTML = Object.entries(S.units).map(([g, v]) => `<li><i style="background:${GENRES[g].color}"></i>${GENRES[g].label}<b>${Math.round(v / tot * 100)} %</b></li>`).join('');
    // meilleures ventes
    const top = Object.entries(S.sold).sort((a, b) => b[1] - a[1]).slice(0, 5);
    $('#topList').innerHTML = top.map(([id, n]) => { const b = byId(id); return `<li data-id="${id}"><span class="mini">${cover(b)}</span><span class="nm">${esc(b.t)}</span><b>${n}</b></li>`; }).join('');
  }

  /* ------------------------------------------------------------ rendu global */
  function renderAll() {
    renderGenres(); renderShelf(); renderReader(false); renderAdvisor(); renderWindow(); renderCart(); kpis(false);
  }

  $('#resetBtn').addEventListener('click', () => {
    S = defaults(); armed = null; save();
    $('#fName').value = ''; $('#fPhone').value = ''; $('#fSlot').value = ''; $('#fWrap').checked = false;
    $$('.err').forEach(e => { e.textContent = ''; }); $$('.field').forEach(f => f.classList.remove('bad'));
    rot.rx = -10; rot.ry = -28; setRot();
    renderAll(); toast('Démo réinitialisée');
  });

  initTheme(); initNav(); renderHero(); initReader(); initAdvisor(); initWindow(); initForm();
  renderGenres(); renderShelf(); renderReader(false); setRot(); renderAdvisor(); renderWindow(); renderCart(); kpis(true);
  initReveal();
  const mode = () => small() + '|' + window.matchMedia('(min-width: 1100px)').matches;
  let lastMode = mode();
  window.addEventListener('resize', () => { if (mode() !== lastMode) { lastMode = mode(); renderShelf(); } });
})();
