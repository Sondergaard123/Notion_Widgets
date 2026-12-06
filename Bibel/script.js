// =====================================================
//  Bibelhjul: 66 bøger og 1189 kapitler i ét hjul.
//  Tryk på et kapitel eller en bog for at markere læsning.
//  Du behøver ikke ændre noget her.
// =====================================================
const SECTIONS = [
  ['Loven', '#f5b942', 5], ['Historie', '#ff7a59', 12], ['Poesi', '#e879c6', 5],
  ['Profeter', '#9b8cff', 17], ['Evangelier', '#3ddc97', 5], ['Breve', '#5cc8ff', 21],
  ['Åbenbaringen', '#ff4d5a', 1],
];

const RAW = '1 Mosebog:50|2 Mosebog:40|3 Mosebog:27|4 Mosebog:36|5 Mosebog:34|Josva:24|Dommerne:21|Rut:4|1 Samuel:31|2 Samuel:24|1 Kongebog:22|2 Kongebog:25|1 Krønikebog:29|2 Krønikebog:36|Ezra:10|Nehemias:13|Ester:10|Job:42|Salmerne:150|Ordsprogene:31|Prædikeren:12|Højsangen:8|Esajas:66|Jeremias:52|Klagesangene:5|Ezekiel:48|Daniel:12|Hosea:14|Joel:3|Amos:9|Obadias:1|Jonas:4|Mika:7|Nahum:3|Habakkuk:3|Zefanias:3|Haggaj:2|Zakarias:14|Malakias:3|Matthæus:28|Markus:16|Lukas:24|Johannes:21|Apostlenes Gerninger:28|Romerbrevet:16|1 Korinterbrev:16|2 Korinterbrev:13|Galaterbrevet:6|Efeserbrevet:6|Filipperbrevet:4|Kolossenserbrevet:4|1 Thessalonikerbrev:5|2 Thessalonikerbrev:3|1 Timoteusbrev:6|2 Timoteusbrev:4|Titusbrevet:3|Filemonbrevet:1|Hebræerbrevet:13|Jakobsbrevet:5|1 Petersbrev:5|2 Petersbrev:3|1 Johannesbrev:5|2 Johannesbrev:1|3 Johannesbrev:1|Judasbrevet:1|Åbenbaringen:22';

const GAP = 0.9;
const CX = 300, CY = 300;
const BOOK_R = [186, 214], CH_R = [222, 262];

// ---------- data ----------
const books = [];
let secIdx = 0, secLeft = SECTIONS[0][2];
RAW.split('|').forEach((s, i) => {
  const [name, n] = s.split(':');
  if (!secLeft) { secIdx++; secLeft = SECTIONS[secIdx][2]; }
  secLeft--;
  books.push({ i, name, n: +n, sec: secIdx, color: SECTIONS[secIdx][1] });
});
const TOTAL = books.reduce((a, b) => a + b.n, 0);
const STEP = (360 - books.length * GAP) / TOTAL;
const flat = [];
books.forEach(b => { for (let c = 1; c <= b.n; c++) flat.push({ b, c, k: b.i + ':' + c }); });

// ---------- lager ----------
const KEY = 'bibelhjul.v1';
let read = {};
try { read = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { read = {}; }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(read)); } catch (e) {} };

// ---------- geometri ----------
const pt = (a, r) => {
  const t = ((a - 90) * Math.PI) / 180;
  return (CX + r * Math.cos(t)).toFixed(2) + ' ' + (CY + r * Math.sin(t)).toFixed(2);
};
const arc = (a0, a1, r0, r1) => {
  const L = a1 - a0 > 180 ? 1 : 0;
  return `M${pt(a0, r1)}A${r1} ${r1} 0 ${L} 1 ${pt(a1, r1)}L${pt(a1, r0)}A${r0} ${r0} 0 ${L} 0 ${pt(a0, r0)}Z`;
};

let cur = GAP / 2, svg = '';
books.forEach(b => {
  b.a0 = cur;
  for (let c = 1; c <= b.n; c++) {
    const a1 = cur + STEP;
    svg += `<path class="ch" data-k="${b.i}:${c}" style="--c:${b.color}" d="${arc(cur, a1, CH_R[0], CH_R[1])}"><title>${b.name} ${c}</title></path>`;
    cur = a1;
  }
  b.a1 = cur;
  svg += `<path class="bk" data-b="${b.i}" style="--c:${b.color}" d="${arc(b.a0, b.a1, BOOK_R[0], BOOK_R[1])}"><title>${b.name}</title></path>`;
  cur += GAP;
});
const svgEl = document.getElementById('svg');
svgEl.innerHTML = svg;

// ---------- hjælpere ----------
const $ = id => document.getElementById(id);
const day0 = d => { const x = new Date(d); x.setHours(0, 0, 0, 0); return x.getTime(); };
const isRead = k => k in read;
const countBook = b => { let n = 0; for (let c = 1; c <= b.n; c++) if (isRead(b.i + ':' + c)) n++; return n; };
let sel = null;

function nextChapter() {
  const keys = Object.keys(read);
  if (keys.length === TOTAL) return null;
  let start = 0;
  if (keys.length) {
    const lastK = keys.reduce((a, b) => (read[b] > read[a] ? b : a));
    start = flat.findIndex(f => f.k === lastK) + 1;
  }
  for (let j = 0; j < TOTAL; j++) {
    const f = flat[(start + j) % TOTAL];
    if (!isRead(f.k)) return f;
  }
  return null;
}

// ---------- tegn status ----------
const chEls = {}, bkEls = {};
svgEl.querySelectorAll('.ch').forEach(el => { chEls[el.dataset.k] = el; });
svgEl.querySelectorAll('.bk').forEach(el => { bkEls[el.dataset.b] = el; });

function update() {
  Object.keys(chEls).forEach(k => chEls[k].classList.toggle('on', isRead(k)));
  books.forEach(b => {
    const p = countBook(b) / b.n;
    bkEls[b.i].style.opacity = 0.22 + 0.78 * p;
    bkEls[b.i].classList.toggle('sel', sel === b.i);
  });

  const done = Object.keys(read).length;
  const pct = Math.floor((done / TOTAL) * 100);
  const nxt = nextChapter();
  $('center').innerHTML =
    `<b class="pct">${pct}<small>%</small></b><span>${done} af ${TOTAL} kapitler</span>` +
    (nxt
      ? `<em>Næste: ${nxt.b.name} ${nxt.c}</em><button id="next">Marker som læst</button>`
      : '<em>Hele Bibelen er læst</em>');

  const stamps = Object.values(read).map(day0);
  const days = new Set(stamps);
  const today = day0(Date.now());
  let streak = 0, t = days.has(today) ? today : today - 864e5;
  while (days.has(t)) { streak++; t -= 864e5; }
  const todayN = stamps.filter(d => d === today).length;
  $('stats').innerHTML =
    `<div><b>${streak}</b><span>dage i træk</span></div>` +
    `<div><b>${todayN}</b><span>kapitler i dag</span></div>` +
    `<div><b>${books.filter(b => countBook(b) === b.n).length}</b><span>bøger færdige</span></div>`;

  $('legend').innerHTML = SECTIONS.map((s, i) => {
    const bs = books.filter(b => b.sec === i);
    const p = Math.round((bs.reduce((a, b) => a + countBook(b), 0) / bs.reduce((a, b) => a + b.n, 0)) * 100);
    return `<span><i style="background:${s[1]}"></i>${s[0]} ${p}%</span>`;
  }).join('');

  panel();
}

function panel() {
  const el = $('panel');
  if (sel === null) {
    el.innerHTML = '<h2>Vælg en bog</h2><p class="hint">Tryk på en bog i den inderste ring, eller direkte på et kapitel i den yderste.</p>';
    return;
  }
  const b = books[sel];
  let g = '';
  for (let c = 1; c <= b.n; c++) {
    g += `<button class="cb ${isRead(b.i + ':' + c) ? 'on' : ''}" style="--c:${b.color}" data-k="${b.i}:${c}">${c}</button>`;
  }
  el.innerHTML =
    `<h2>${b.name}</h2><p class="hint">${countBook(b)} af ${b.n} kapitler læst</p>` +
    `<div class="grid">${g}</div>` +
    `<div class="row"><button id="all">Marker hele bogen</button><button id="clear">Ryd bogen</button></div>`;
}

// ---------- handlinger ----------
function toggle(k) {
  if (isRead(k)) delete read[k]; else read[k] = Date.now();
  save();
}
function setBook(b, on) {
  for (let c = 1; c <= b.n; c++) {
    const k = b.i + ':' + c;
    if (on && !isRead(k)) read[k] = Date.now();
    if (!on) delete read[k];
  }
  save();
}

document.addEventListener('click', e => {
  const t = e.target;
  const ch = t.closest('[data-k]');
  if (ch) {
    toggle(ch.dataset.k);
    if (ch.closest('svg')) sel = +ch.dataset.k.split(':')[0];
    return update();
  }
  const bk = t.closest('[data-b]');
  if (bk) { sel = sel === +bk.dataset.b ? null : +bk.dataset.b; return update(); }
  if (t.id === 'next') { const n = nextChapter(); if (n) { toggle(n.k); sel = n.b.i; update(); } return; }
  if (t.id === 'all') { setBook(books[sel], true); return update(); }
  if (t.id === 'clear') { setBook(books[sel], false); return update(); }
});

$('export').onclick = () => {
  const c = $('code'); c.value = btoa(JSON.stringify(read)); c.select();
  try { document.execCommand('copy'); $('msg').textContent = 'Koden er kopieret. Indsæt den på den anden enhed.'; }
  catch (e) { $('msg').textContent = 'Kopiér koden manuelt.'; }
};
$('import').onclick = () => {
  try {
    const data = JSON.parse(atob($('code').value.trim()));
    if (!data || typeof data !== 'object' || Array.isArray(data)) throw 0;
    read = data; save(); update();
    $('msg').textContent = 'Importeret: ' + Object.keys(data).length + ' kapitler.';
  } catch (e) { $('msg').textContent = 'Koden kunne ikke læses. Tjek, at du har kopieret hele koden.'; }
};

update();
