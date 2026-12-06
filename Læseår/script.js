// ===== ÆNDR HER: mål, bøger og hvad du læser nu =====
const GOALS = { books: 18, pages: 6000 };
const YEAR = new Date().getFullYear();   // skriv fx 2026, hvis du vil låse året

const BOOKS = [
  { title: 'Sapiens', author: 'Yuval Noah Harari', pages: 512, finished: '2026-01-12', genre: 'Sagprosa', rating: 5, note: 'Eksempel – erstat med dine egne' },
  { title: 'Atomic Habits', author: 'James Clear', pages: 320, finished: '2026-01-29', genre: 'Selvudvikling', rating: 4, note: '' },
  { title: '1984', author: 'George Orwell', pages: 328, finished: '2026-02-09', genre: 'Klassiker', rating: 5, note: '' },
  { title: 'Den lille prins', author: 'Antoine de Saint-Exupéry', pages: 96, finished: '2026-02-14', genre: 'Klassiker', rating: 5, note: '' },
  { title: 'Dune', author: 'Frank Herbert', pages: 612, finished: '2026-03-11', genre: 'Sci-fi', rating: 5, note: '' },
  { title: 'Hobbitten', author: 'J.R.R. Tolkien', pages: 310, finished: '2026-03-25', genre: 'Fantasy', rating: 4, note: '' },
  { title: 'Educated', author: 'Tara Westover', pages: 352, finished: '2026-04-08', genre: 'Biografi', rating: 4, note: '' },
  { title: 'Kafka på stranden', author: 'Haruki Murakami', pages: 505, finished: '2026-05-17', genre: 'Roman', rating: 4, note: '' },
  { title: 'Project Hail Mary', author: 'Andy Weir', pages: 476, finished: '2026-06-20', genre: 'Sci-fi', rating: 5, note: '' },
  { title: 'Deep Work', author: 'Cal Newport', pages: 304, finished: '2026-07-04', genre: 'Selvudvikling', rating: 3, note: '' },
  { title: 'Sofies verden', author: 'Jostein Gaarder', pages: 544, finished: '2026-08-15', genre: 'Roman', rating: 4, note: '' },
  { title: 'Animal Farm', author: 'George Orwell', pages: 112, finished: '2026-09-02', genre: 'Klassiker', rating: 4, note: '' },
  { title: 'Mand ved navn Ove', author: 'Fredrik Backman', pages: 336, finished: '2026-11-05', genre: 'Roman', rating: 5, note: '' },
];

// Det, du læser lige nu (skriv READING = null; hvis du ikke læser noget)
const READING = { title: 'Dracula', author: 'Bram Stoker', pages: 418, read: 190, genre: 'Klassiker' };

// ===== Herfra behøver du ikke ændre noget =====
(() => {
  const $ = id => document.getElementById(id);
  const fmt = n => Math.round(n).toLocaleString('da-DK');
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const hash = s => { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return (h >>> 0) / 4294967295; };
  const gOf = b => (b.genre || '').trim() || 'Andet';
  const gi = new Map();
  const hue = g => { if (!gi.has(g)) gi.set(g, gi.size); return (gi.get(g) * 137.5 + 12) % 360; };
  const bw = p => Math.max(17, Math.min(72, 12 + p * 0.075));
  const C = 314.16;

  const books = BOOKS.map((b, i) => {
    const [y, m, d] = b.finished.split('-').map(Number);
    return Object.assign({}, b, { id: 'b' + i, date: new Date(y, m - 1, d) });
  }).filter(b => b.date.getFullYear() === YEAR).sort((a, b) => a.date - b.date);
  books.forEach(b => hue(gOf(b)));
  if (READING) hue(gOf(READING));

  const now = new Date(), start = new Date(YEAR, 0, 1), end = new Date(YEAR + 1, 0, 1);
  const frac = Math.max(0, Math.min(1, (now - start) / (end - start)));
  const days = (end - start) / 864e5;
  const n = books.length;
  const pages = books.reduce((s, b) => s + b.pages, 0);
  const rd = !!(READING && READING.title);

  // ---------- Overskrift og skema ----------
  $('year').textContent = YEAR;
  const diff = n - GOALS.books * frac, k = Math.round(Math.abs(diff));
  let pace, cls = 'ok';
  if (n >= GOALS.books) { pace = '🎉 Årets bogmål er nået!'; cls = 'good'; }
  else if (frac >= 1) { pace = n + ' af ' + GOALS.books + ' bøger i alt'; cls = 'bad'; }
  else if (Math.abs(diff) < 0.5) pace = 'Lige på skemaet';
  else { pace = k + ' ' + (k === 1 ? 'bog' : 'bøger') + (diff > 0 ? ' foran skema' : ' bagud'); cls = diff > 0 ? 'good' : 'bad'; }
  $('pace').innerHTML = '<b class="' + cls + '">' + pace + '</b>' + (frac < 1 ? ' · ' + Math.ceil((end - now) / 864e5) + ' dage tilbage' : '');

  if (rd) {
    const p = Math.round(READING.read / READING.pages * 100);
    $('reading').innerHTML = '<span>📖 Læser nu</span><b>' + esc(READING.title) + '</b><div class="bar"><i style="width:' + p + '%"></i></div><span>' + p + ' %</span>';
  }

  // ---------- Ringe ----------
  $('rings').innerHTML = [['Bøger', n, GOALS.books, '#f5b942'], ['Sider', pages, GOALS.pages, '#7fb5ff']].map(([l, v, g, c]) =>
    '<div class="ring' + (v >= g ? ' done' : '') + '" style="--c0:' + c + '"><svg viewBox="0 0 120 120"><circle class="tr" cx="60" cy="60" r="50"/>' +
    '<circle class="bar" cx="60" cy="60" r="50" transform="rotate(-90 60 60)" data-p="' + Math.min(1, v / g) + '"/></svg>' +
    '<div class="mid"><b data-v="' + v + '">0</b><span>af ' + fmt(g) + '</span></div><div class="cap">' + l + '</div></div>').join('');
  setTimeout(() => {
    document.querySelectorAll('.ring .bar').forEach(e => { e.style.strokeDashoffset = C * (1 - e.dataset.p); });
    document.querySelectorAll('.mid b').forEach(e => {
      const to = +e.dataset.v, t0 = performance.now();
      const f = t => { const p = Math.min(1, (t - t0) / 1400); e.textContent = fmt(to * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(f); };
      requestAnimationFrame(f);
    });
  }, 60);

  // ---------- Genre-filter ----------
  let sel = null;
  const gc = new Map();
  books.forEach(b => gc.set(gOf(b), (gc.get(gOf(b)) || 0) + 1));
  $('chips').innerHTML = '<button class="chip on" data-g="">Alle <em>' + n + '</em></button>' +
    [...gc].sort((a, b) => b[1] - a[1]).map(([g, c]) => '<button class="chip" data-g="' + esc(g) + '" style="--h:' + hue(g) + '"><i></i>' + esc(g) + ' <em>' + c + '</em></button>').join('');
  function filter() {
    document.querySelectorAll('.book').forEach(e => e.classList.toggle('dim', !!sel && e.dataset.g !== sel));
    document.querySelectorAll('.chip').forEach(c => c.classList.toggle('on', (c.dataset.g || null) === sel));
  }
  $('chips').addEventListener('click', e => {
    const c = e.target.closest('.chip'); if (!c) return;
    const g = c.dataset.g; sel = (g === '' || g === sel) ? null : g; filter();
  });

  // ---------- Reolen ----------
  function cell(it) {
    if (it.k === 'g') return '<div class="ghost" style="--w:' + it.w + 'px;--h:' + (120 + (it.num * 37) % 40) + 'px;--i:' + it.i + '" title="Bog nr. ' + it.num + '">' + it.num + '</div>';
    const b = it.k === 'r' ? Object.assign({}, READING, { id: 'r', rd: 1 }) : it.b;
    const h = it.k === 'r' ? 158 : 118 + Math.round(hash(b.title + (b.author || '')) * 52);
    const hu = (hue(gOf(b)) + hash(b.title) * 16 - 8).toFixed(0), l = 36 + Math.round(hash(b.title + 'l') * 14);
    return '<button class="book' + (b.rd ? ' reading' : '') + (b.rating === 5 ? ' gold' : '') + '" data-id="' + b.id + '" data-g="' + esc(gOf(b)) +
      '" style="--w:' + it.w + 'px;--h:' + h + 'px;--hue:' + hu + ';--l:' + l + '%;--i:' + it.i + '"><span class="t"><span>' + esc(b.title) + '</span></span></button>';
  }

  function shelf() {
    const host = $('case'), avail = (host.clientWidth || 800) - 44;
    const items = books.map((b, i) => ({ k: 'b', b, i, w: bw(b.pages) }));
    if (rd) items.push({ k: 'r', i: n, w: bw(READING.pages) });
    const used0 = n + (rd ? 1 : 0);
    const slots = Math.min(60, Math.max(0, GOALS.books - used0));
    const left = GOALS.pages - pages - (rd ? READING.pages : 0);
    const gw = bw(slots && left > 0 ? Math.max(80, left / slots) : 80);
    for (let s = 0; s < slots; s++) items.push({ k: 'g', w: gw, i: used0 + s, num: used0 + s + 1 });
    const rows = [[]]; let used = 0;
    items.forEach(it => {
      if (used + it.w + 2 > avail && rows[rows.length - 1].length) { rows.push([]); used = 0; }
      rows[rows.length - 1].push(it); used += it.w + 2;
    });
    while (rows.length < 2) rows.push([]);
    host.innerHTML = rows.map(r => '<div class="row">' + r.map(cell).join('') + '</div><div class="board"></div>').join('');
    filter();
  }
  shelf();
  setTimeout(() => document.querySelector('.app').classList.remove('intro'), 2200);
  let rt; window.addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(shelf, 150); });

  // ---------- Info ved hover ----------
  const tip = $('tip');
  $('case').addEventListener('mouseover', e => {
    const el = e.target.closest('.book'); if (!el) return;
    const b = el.dataset.id === 'r' ? Object.assign({}, READING, { rd: 1 }) : books.find(x => x.id === el.dataset.id);
    const p = b.rd ? Math.round(b.read / b.pages * 100) : 0;
    const meta = b.rd ? b.read + ' / ' + b.pages + ' sider · ' + p + ' %' : fmt(b.pages) + ' sider · ' + b.date.toLocaleDateString('da-DK', { day: 'numeric', month: 'long' });
    const r5 = b.rating || 0;
    tip.innerHTML = '<div class="tt">' + esc(b.title) + '</div><div class="ta">' + esc(b.author) + '</div><div class="tm">' + meta + '</div>' +
      (b.rd ? '<div class="tb"><i style="width:' + p + '%"></i></div>' : '<div class="ts">' + '★'.repeat(r5) + '☆'.repeat(5 - r5) + '</div>') +
      (b.note ? '<div class="tn">' + esc(b.note) + '</div>' : '') + '<span class="tc" style="--h:' + hue(gOf(b)) + '">' + esc(gOf(b)) + '</span>';
    const r = el.getBoundingClientRect(), w = tip.offsetWidth, h = tip.offsetHeight;
    tip.style.left = Math.max(8, Math.min(innerWidth - w - 8, r.left + r.width / 2 - w / 2)) + 'px';
    tip.style.top = (r.top - h - 20 < 8 ? r.bottom + 10 : r.top - h - 20) + 'px';
    tip.classList.add('show');
  });
  $('case').addEventListener('mouseout', e => {
    const el = e.target.closest('.book');
    if (el && !el.contains(e.relatedTarget)) tip.classList.remove('show');
  });

  // ---------- Måned for måned ----------
  const mn = new Intl.DateTimeFormat('da-DK', { month: 'short' });
  const cy = now.getFullYear(), nm = YEAR === cy ? now.getMonth() : -1;
  $('months').innerHTML = '<h3>Måned for måned</h3><div class="strip">' + Array.from({ length: 12 }, (_, m) => {
    const l = books.filter(b => b.date.getMonth() === m);
    const fut = YEAR > cy || (YEAR === cy && m > nm);
    return '<div class="m' + (m === nm ? ' now' : '') + (fut ? ' fut' : '') + '"><div class="stack">' +
      l.map(b => '<i title="' + esc(b.title) + '" style="--hue:' + hue(gOf(b)) + ';--hg:' + Math.round(6 + b.pages / 45) + 'px"></i>').join('') +
      '</div><div class="cnt">' + (l.length || '') + '</div><div class="lbl">' + mn.format(new Date(YEAR, m, 1)).replace('.', '') + '</div></div>';
  }).join('') + '</div>';

  // ---------- Statistik ----------
  const mc = Array(12).fill(0);
  books.forEach(b => mc[b.date.getMonth()]++);
  const fav = [...gc].sort((a, b) => b[1] - a[1])[0];
  const bm = mc.indexOf(Math.max.apply(null, mc));
  const th = books.reduce((a, b) => (!a || b.pages > a.pages ? b : a), null);
  const rated = books.filter(b => b.rating);
  const ar = rated.length ? rated.reduce((s, b) => s + b.rating, 0) / rated.length : 0;
  const pj = frac >= 1 || frac < 0.03 ? 1 : 1 / frac;
  const cards = [
    ['📖', 'Sider læst', fmt(pages), fmt(pages / Math.max(1, frac * days)) + ' sider om dagen'],
    ['📚', 'Gns. pr. bog', n ? fmt(pages / n) + ' sider' : '–', ar ? '★ ' + ar.toFixed(1).replace('.', ',') + ' i snit' : ''],
    ['🏆', 'Tykkeste bog', th ? esc(th.title) : '–', th ? fmt(th.pages) + ' sider' : ''],
    ['❤️', 'Favoritgenre', fav ? esc(fav[0]) : '–', fav ? fav[1] + ' bøger' : ''],
    ['📅', 'Bedste måned', n ? new Intl.DateTimeFormat('da-DK', { month: 'long' }).format(new Date(YEAR, bm, 1)) : '–', n ? mc[bm] + ' bøger' : ''],
    ['🔮', 'Prognose', Math.round(n * pj) + ' bøger', '≈ ' + fmt(pages * pj) + ' sider ved årets slut'],
  ];
  $('cards').innerHTML = cards.map(c => '<div class="card"><div>' + c[0] + '</div><div class="k">' + c[1] + '</div><div class="v">' + c[2] + '</div><div class="s">' + c[3] + '</div></div>').join('');
})();
