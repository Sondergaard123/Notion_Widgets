(async () => {
  const $ = id => document.getElementById(id);
  const fmt = n => Math.round(n).toLocaleString('da-DK');
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const hash = s => {
    let h = 2166136261;
    for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); }
    return (h >>> 0) / 4294967295;
  };

  // ---------- Hent bøger (fra Notion, hvis adressen er sat, ellers books.js) ----------
  let list = BOOKS;
  let current = READING;

  if (typeof NOTION_URL === 'string' && NOTION_URL) {
    try {
      const r = await fetch(NOTION_URL);
      const d = await r.json();
      list = d.books || [];
      current = d.reading || null;
    } catch (e) {
      console.log('Kunne ikke hente fra Notion – bruger listen i books.js');
    }
  }

  const books = list
    .map((b, i) => {
      const [y, m, d] = String(b.finished).split('T')[0].split('-').map(Number);
      return Object.assign({}, b, { id: 'b' + i, date: new Date(y, m - 1, d) });
    })
    .filter(b => !isNaN(b.date) && b.date.getFullYear() === YEAR)
    .sort((a, b) => a.date - b.date);

  const n = books.length;
  const pages = books.reduce((s, b) => s + (b.pages || 0), 0);

  // ---------- Overskrift ----------
  const now = new Date();
  const start = new Date(YEAR, 0, 1);
  const end = new Date(YEAR + 1, 0, 1);
  const frac = Math.max(0, Math.min(1, (now - start) / (end - start)));

  $('year').textContent = YEAR;
  $('n').textContent = n;
  $('goal').textContent = '/ ' + GOAL + ' bøger';

  const diff = n - GOAL * frac;
  const k = Math.round(Math.abs(diff));
  let pace = '';
  if (n >= GOAL) pace = '🎉 Målet er nået!';
  else if (frac > 0 && frac < 1) {
    if (Math.abs(diff) < 0.5) pace = 'Lige på skemaet';
    else pace = k + (k === 1 ? ' bog ' : ' bøger ') + (diff > 0 ? 'foran skema' : 'bagud');
  }
  $('sub').textContent = [fmt(pages) + ' sider læst', pace].filter(Boolean).join(' · ');
  if (n >= GOAL) document.querySelector('.count').classList.add('done');

  // ---------- Læser nu ----------
  if (current && current.title) {
    const p = Math.round(((current.read || 0) / (current.pages || 1)) * 100);
    $('reading').innerHTML =
      '📖 Læser nu: <b>' + esc(current.title) + '</b>' +
      '<span class="bar"><i style="width:' + p + '%"></i></span>' + p + ' %';
  }

  // ---------- Hylden ----------
  const PALETTE = [[8, 42], [28, 48], [44, 46], [140, 26], [180, 30], [210, 36], [255, 28], [330, 32]];
  const widthOf = p => Math.max(22, Math.min(44, 12 + (p || 300) * 0.06));

  function colorOf(b) {
    const [h, s] = PALETTE[Math.floor(hash(b.title) * PALETTE.length)];
    const l = 34 + Math.round(hash(b.title + 'l') * 12);
    return '--h:' + h + ';--s:' + s + '%;--l:' + l + '%';
  }

  function cell(it, f) {
    const w = (it.w * f).toFixed(1);
    if (it.k === 'g') {
      return '<div class="ghost" style="--w:' + w + 'px;--i:' + it.i + '">' + it.num + '</div>';
    }
    const b = it.b;
    const h = it.k === 'r' ? 150 : 118 + Math.round(hash(b.title + (b.author || '')) * 36);
    const fs = Math.max(8, Math.min(12, it.w * f * 0.3)).toFixed(1);
    return '<button class="book' + (it.k === 'r' ? ' current' : '') + (b.rating === 5 ? ' gold' : '') +
      '" data-id="' + (it.k === 'r' ? 'r' : b.id) + '" style="--w:' + w + 'px;--h:' + h + 'px;--fs:' + fs + 'px;--i:' + it.i + ';' + colorOf(b) + '">' +
      '<span class="t"><span>' + esc(b.title) + '</span></span></button>';
  }

  function render() {
    const host = $('shelf');
    const avail = (host.clientWidth || 700) - 48;
    const items = books.map((b, i) => ({ k: 'b', b, i, w: widthOf(b.pages) }));
    if (current && current.title) items.push({ k: 'r', b: current, i: items.length, w: widthOf(current.pages) });
    for (let s = items.length; s < GOAL; s++) items.push({ k: 'g', i: s, w: 30, num: s + 1 });

    const gap = 3;
    const total = items.reduce((t, it) => t + it.w, 0) + gap * (items.length - 1);
    const f = Math.min(1, avail / total);

    host.innerHTML = '<div class="row">' + items.map(it => cell(it, f)).join('') + '</div><div class="board"></div>';
  }

  render();
  setTimeout(() => document.querySelector('.app').classList.remove('intro'), 2200);

  let timer;
  window.addEventListener('resize', () => {
    clearTimeout(timer);
    timer = setTimeout(render, 150);
  });

  // ---------- Info ved hover ----------
  const tip = $('tip');

  $('shelf').addEventListener('mouseover', (e) => {
    const el = e.target.closest('.book');
    if (!el) return;

    const isCurrent = el.dataset.id === 'r';
    const b = isCurrent ? current : books.find(x => x.id === el.dataset.id);
    if (!b) return;

    let meta;
    if (isCurrent) {
      meta = 'Læser nu · ' + (b.read || 0) + ' / ' + b.pages + ' sider';
    } else {
      meta = fmt(b.pages) + ' sider · ' + b.date.toLocaleDateString('da-DK', { day: 'numeric', month: 'long' });
    }
    const stars = !isCurrent && b.rating ? '<div class="ts">' + '★'.repeat(b.rating) + '☆'.repeat(5 - b.rating) + '</div>' : '';

    tip.innerHTML = '<div class="tt">' + esc(b.title) + '</div>' +
      '<div class="ta">' + esc(b.author) + '</div>' +
      '<div class="tm">' + meta + '</div>' + stars;

    const r = el.getBoundingClientRect();
    const w = tip.offsetWidth;
    const h = tip.offsetHeight;
    tip.style.left = Math.max(8, Math.min(innerWidth - w - 8, r.left + r.width / 2 - w / 2)) + 'px';
    tip.style.top = (r.top - h - 18 < 8 ? r.bottom + 10 : r.top - h - 18) + 'px';
    tip.classList.add('show');
  });

  $('shelf').addEventListener('mouseout', (e) => {
    const el = e.target.closest('.book');
    if (el && !el.contains(e.relatedTarget)) tip.classList.remove('show');
  });
})();
