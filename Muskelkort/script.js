// =====================================================
//  ÆNDR HER: hvor mange dage en muskel er "frisk",
//  før den er helt falmet til grå.
// =====================================================
const FADE_DAYS = 7;

// Herfra og ned behøver du ikke ændre noget
const NAMES = {
  shoulders: 'Skuldre', chest: 'Bryst', biceps: 'Biceps', forearms: 'Underarme',
  abs: 'Mave', quads: 'Forlår', calves: 'Lægge', traps: 'Nakke og trapez',
  back: 'Ryg', triceps: 'Triceps', lowback: 'Lænd', glutes: 'Baller', hamstrings: 'Baglår',
};
const FRONT = ['shoulders', 'chest', 'biceps', 'forearms', 'abs', 'quads', 'calves'];
const BACK = ['shoulders', 'traps', 'back', 'triceps', 'forearms', 'lowback', 'glutes', 'hamstrings', 'calves'];
const LEVELS = [['Let', 1], ['Middel', 2], ['Hård', 3]];

// Venstre halvdel af kroppen. Højre side spejles automatisk.
const P = {
  shoulders: 'M88 58Q62 56 48 70Q40 84 46 98Q58 100 66 90Q70 74 88 66Z',
  chest: 'M100 68Q80 64 70 70Q64 84 68 94Q82 104 100 98Z',
  biceps: 'M45 102Q39 120 42 140Q52 144 58 138Q62 118 60 102Q52 106 45 102Z',
  forearms: 'M41 146Q36 172 37 194Q46 198 54 194Q58 170 58 144Q50 150 41 146Z',
  abs: 'M100 104Q84 106 78 104Q76 130 80 158Q90 166 100 164Z',
  quads: 'M100 176Q82 170 72 176Q62 214 66 256Q80 264 92 258Q100 220 100 176Z',
  calves: 'M68 268Q62 300 66 340Q76 346 84 340Q90 300 86 268Q76 262 68 268Z',
  traps: 'M100 46Q86 54 70 60Q66 68 74 76Q88 78 100 96Z',
  back: 'M100 98Q84 80 74 80Q64 98 70 128Q84 136 100 132Z',
  lowback: 'M100 136Q84 138 78 134Q76 150 80 164L100 168Z',
  glutes: 'M100 172Q78 168 72 184Q72 206 100 210Z',
  hamstrings: 'M100 214Q80 212 70 218Q64 240 68 258Q82 264 92 258Q100 236 100 214Z',
};
P.triceps = P.biceps;
const SIL = 'M92 44L90 56Q60 58 46 66Q36 80 36 110L32 190Q36 200 56 198L66 150Q64 170 68 180Q60 230 62 280L60 345Q66 356 90 354Q100 330 100 290L100 44Z';
const MIRROR = 'translate(200 0) scale(-1 1)';

// ---------- lager ----------
const KEY = 'muskelkort.v1';
let logs = [];
try { logs = JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { logs = []; }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(logs)); } catch (e) {} };

// ---------- hjælpere ----------
const $ = id => document.getElementById(id);
const day0 = d => { const x = new Date(d); x.setHours(0, 0, 0, 0); return x.getTime(); };
const today = day0(Date.now());
const daysSince = ts => Math.round((today - day0(ts)) / 864e5);
const iso = ts => { const d = new Date(ts); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
const fmt = ts => new Date(ts).toLocaleDateString('da-DK', { day: 'numeric', month: 'short' });
const ago = d => d === Infinity ? 'Aldrig' : d === 0 ? 'I dag' : d === 1 ? 'I går' : d + ' dage siden';
const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
const REST = [52, 58, 69], FRESH = [61, 220, 151];

function last(m) {
  const l = logs.filter(x => x.m === m);
  return l.length ? l.reduce((a, b) => (b.t > a.t ? b : a)) : null;
}
const since = m => { const l = last(m); return l ? daysSince(l.t) : Infinity; };

// ---------- tegn kroppen ----------
function figure(list, dx) {
  const muscles = list.map(id =>
    `<g class="m" data-m="${id}" tabindex="0" role="button" aria-label="${NAMES[id]}"><title>${NAMES[id]}</title>` +
    `<path d="${P[id]}"/><path d="${P[id]}" transform="${MIRROR}"/></g>`).join('');
  return `<g transform="translate(${dx} 0)">
    <path class="sil" d="${SIL}"/><path class="sil" d="${SIL}" transform="${MIRROR}"/>
    <circle class="sil" cx="100" cy="26" r="16"/>${muscles}</g>`;
}
$('body').innerHTML = figure(FRONT, 0) + figure(BACK, 220);

let sel = null;

// ---------- farver og liste ----------
function paint() {
  Object.keys(NAMES).forEach(m => {
    const d = since(m);
    const f = d === Infinity ? 0 : Math.max(0, 1 - d / FADE_DAYS);
    const c = mix(REST, FRESH, f);
    document.querySelectorAll(`[data-m="${m}"]`).forEach(g => {
      g.style.setProperty('--c', `rgb(${c})`);
      g.style.filter = f > 0.45 ? `drop-shadow(0 0 ${3 + f * 5}px rgba(61,220,151,${f * 0.6}))` : 'none';
      g.classList.toggle('sel', m === sel);
    });
  });

  const order = Object.keys(NAMES).sort((a, b) => since(b) - since(a));
  $('list').innerHTML = order.map(m => {
    const d = since(m);
    const f = d === Infinity ? 0 : Math.max(0, 1 - d / FADE_DAYS);
    return `<li data-m="${m}" class="${m === sel ? 'sel' : ''}"><i style="background:rgb(${mix(REST, FRESH, f)})"></i><b>${NAMES[m]}</b><span>${ago(d)}</span></li>`;
  }).join('');

  // statistik
  const days = new Set(logs.map(l => day0(l.t)));
  let streak = 0, t = days.has(today) ? today : today - 864e5;
  while (days.has(t)) { streak++; t -= 864e5; }
  const week = [...days].filter(x => today - x < 7 * 864e5).length;
  const worst = order[0];
  $('stats').innerHTML =
    `<div><b>${streak}</b><span>dage i træk</span></div>` +
    `<div><b>${week}</b><span>dage denne uge</span></div>` +
    `<div class="warn"><b>${NAMES[worst]}</b><span>mest glemt</span></div>`;

  detail();
}

function detail() {
  const el = $('detail');
  if (!sel) {
    el.innerHTML = '<h2>Log din træning</h2><p class="hint">Tryk på en muskel på kroppen eller i listen for at logge den.</p>';
    return;
  }
  const hist = logs.filter(l => l.m === sel).sort((a, b) => b.t - a.t).slice(0, 5);
  el.innerHTML = `
    <h2>${NAMES[sel]}</h2>
    <p class="hint">Sidst trænet: ${ago(since(sel)).toLowerCase()}</p>
    <label class="date">Dato <input type="date" id="date" value="${iso(Date.now())}" max="${iso(Date.now())}"></label>
    <div class="row">${LEVELS.map(([n, v]) => `<button class="lv" data-v="${v}">${n}</button>`).join('')}</div>
    <ul class="hist">${hist.map(h => `<li>${fmt(h.t)} · ${LEVELS[h.i - 1][0]}<button data-del="${h.id}" aria-label="Slet">×</button></li>`).join('')}</ul>`;
}

function pulse(m) {
  document.querySelectorAll(`[data-m="${m}"].m`).forEach(g => {
    g.classList.remove('pulse'); void g.getBoundingClientRect(); g.classList.add('pulse');
  });
}

// ---------- events ----------
function select(m) { sel = sel === m ? null : m; paint(); }

document.addEventListener('click', e => {
  const m = e.target.closest('[data-m]');
  if (m) return select(m.dataset.m);
  const lv = e.target.closest('.lv');
  if (lv && sel) {
    const v = $('date').value;
    const t = v ? new Date(v + 'T12:00:00').getTime() : Date.now();
    logs.push({ id: Date.now() + Math.random(), m: sel, t, i: +lv.dataset.v });
    save(); paint(); pulse(sel);
    return;
  }
  const del = e.target.closest('[data-del]');
  if (del) { logs = logs.filter(l => String(l.id) !== del.dataset.del); save(); paint(); }
});
document.addEventListener('keydown', e => {
  const m = e.target.closest && e.target.closest('.m');
  if (m && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); select(m.dataset.m); }
});

$('export').onclick = () => {
  const c = $('code'); c.value = btoa(unescape(encodeURIComponent(JSON.stringify(logs)))); c.select();
  try { document.execCommand('copy'); $('msg').textContent = 'Koden er kopieret. Indsæt den på den anden enhed.'; }
  catch (e) { $('msg').textContent = 'Kopiér koden manuelt.'; }
};
$('import').onclick = () => {
  try {
    const data = JSON.parse(decodeURIComponent(escape(atob($('code').value.trim()))));
    if (!Array.isArray(data)) throw 0;
    logs = data; save(); paint(); $('msg').textContent = 'Importeret: ' + data.length + ' logninger.';
  } catch (e) { $('msg').textContent = 'Koden kunne ikke læses. Tjek, at du har kopieret hele koden.'; }
};

paint();
