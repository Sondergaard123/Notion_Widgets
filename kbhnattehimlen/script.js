/* globals d3, Astronomy */

// =====================================================
//  ÆNDR HER: dit sted. Find koordinater i Google Maps
//  (højreklik på stedet). lat = breddegrad, lon = længdegrad.
// =====================================================
const PLACE = { name: 'København', lat: 55.68, lon: 12.57, tz: 'Europe/Copenhagen' };

// =====================================================
//  Herfra og ned behøver du ikke ændre noget
// =====================================================
const DATA = 'https://cdn.jsdelivr.net/gh/ofrohn/d3-celestial@master/data/';

const BODIES = [
  ['Sun', 'Solen', '#ffd66b'], ['Moon', 'Månen', '#f4f1e0'], ['Mercury', 'Merkur', '#c9c2b6'],
  ['Venus', 'Venus', '#fff3c4'], ['Mars', 'Mars', '#ff6a4d'], ['Jupiter', 'Jupiter', '#ffd9a0'],
  ['Saturn', 'Saturn', '#e8d08c'],
];
const PLANET_R = { Mercury: 2.8, Venus: 4.6, Mars: 3.4, Jupiter: 4.2, Saturn: 3.6 };

const STAR_NAMES = {
  32349: 'Sirius', 69673: 'Arcturus', 91262: 'Vega', 24608: 'Capella', 24436: 'Rigel',
  37279: 'Procyon', 27989: 'Betelgeuse', 97649: 'Altair', 21421: 'Aldebaran', 80763: 'Antares',
  65474: 'Spica', 37826: 'Pollux', 102098: 'Deneb', 49669: 'Regulus', 11767: 'Polaris (Nordstjernen)',
  36850: 'Castor', 113368: 'Fomalhaut', 25336: 'Bellatrix', 54061: 'Dubhe',
};
const CON = {
  UMa: 'Store Bjørn', UMi: 'Lille Bjørn', Ori: 'Orion', Cas: 'Cassiopeia', Cyg: 'Svanen',
  Lyr: 'Lyren', Aql: 'Ørnen', Leo: 'Løven', Sco: 'Skorpionen', Tau: 'Tyren', Gem: 'Tvillingerne',
  Aur: 'Kusken', Boo: 'Hyrden', Per: 'Perseus', And: 'Andromeda', Peg: 'Pegasus', Dra: 'Dragen',
  Cep: 'Cepheus', Cnc: 'Krebsen', Vir: 'Jomfruen', Lib: 'Vægten', Sgr: 'Skytten', Cap: 'Stenbukken',
  Aqr: 'Vandbæreren', Psc: 'Fiskene', Ari: 'Vædderen', CMa: 'Store Hund', CMi: 'Lille Hund',
  Her: 'Herkules', Oph: 'Slangebæreren', Cet: 'Hvalen', Eri: 'Eridanus', Lep: 'Haren',
};

const $ = id => document.getElementById(id);
const cv = $('sky'), ctx = cv.getContext('2d');
const proj = d3.geoAzimuthalEquidistant().clipAngle(90).reflectX(true);
const gpath = d3.geoPath(proj, ctx);
const obs = new Astronomy.Observer(PLACE.lat, PLACE.lon, 0);

const zenithTop = d3.scaleLinear().domain([-18, 0])
  .range(['#02040a', '#060b1c']).clamp(true);
const horizonCol = d3.scaleLinear().domain([-18, -6, 0, 10])
  .range(['#0b1330', '#1c2660', '#4a3a68', '#2e4a86']).clamp(true);
const starColor = d3.interpolateRgbBasis(['#9bb0ff', '#ffffff', '#ffd9a0', '#ff9a5c']);

let W, H, R, cx, cy, dpr;
let stars = [], lines = null, cons = [];
let off = 0, playing = false, showLines = true;
let date = new Date(), lst = 0, sunAlt = -30, moonPhase = 0;
let objs = [], pinned = null, hover = null, meteors = [];

// ---------- størrelse ----------
function resize() {
  dpr = window.devicePixelRatio || 1;
  W = innerWidth; H = innerHeight;
  cv.width = W * dpr; cv.height = H * dpr;
  cv.style.width = W + 'px'; cv.style.height = H + 'px';
  const sz = Math.min(W, H - 60);
  R = sz / 2 - 30; cx = W / 2; cy = (H - 50) / 2;
  proj.scale(R / (Math.PI / 2)).translate([cx, cy]);
}

// ---------- astronomi ----------
const dirName = az => ['N', 'NØ', 'Ø', 'SØ', 'S', 'SV', 'V', 'NV'][Math.round(az / 45) % 8];

function body(name) {
  const j = Astronomy.Equator(name, date, obs, false, true);
  const d = Astronomy.Equator(name, date, obs, true, true);
  const h = Astronomy.Horizon(date, obs, d.ra, d.dec, 'normal');
  return { ll: [j.ra * 15, j.dec], alt: h.altitude, az: h.azimuth };
}

function compute() {
  date = new Date(Date.now() + off);
  lst = (((Astronomy.SiderealTime(date) * 15 + PLACE.lon) % 360) + 360) % 360;
  proj.rotate([-lst, -PLACE.lat]);
  const zen = [lst, PLACE.lat];

  stars.forEach((s) => {
    const dist = d3.geoDistance([s.lon, s.lat], zen);
    s.alt = 90 - (dist * 180) / Math.PI;
    s.on = s.alt > 0;
    if (s.on) { const p = proj([s.lon, s.lat]); s.x = p[0]; s.y = p[1]; }
  });

  objs = [];
  BODIES.forEach(([id, name, color]) => {
    const b = body(id);
    if (id === 'Sun') sunAlt = b.alt;
    const p = proj(b.ll);
    const o = { key: id, name, color, x: p[0], y: p[1], alt: b.alt, az: b.az, body: true };
    if (id === 'Moon') { moonPhase = Astronomy.MoonPhase(date); o.mag = null; }
    else if (id !== 'Sun') o.mag = Astronomy.Illumination(id, date).mag;
    o.sub = b.alt > 0 ? `Højde ${Math.round(b.alt)}° mod ${dirName(b.az)}` : 'Under horisonten';
    objs.push(o);
  });
  stars.forEach((s) => {
    if (s.on && STAR_NAMES[s.id]) {
      objs.push({ key: 's' + s.id, name: STAR_NAMES[s.id], color: '#cfe0ff', x: s.x, y: s.y,
        alt: s.alt, mag: s.m, sub: `Stjerne · højde ${Math.round(s.alt)}°`, star: true });
    }
  });
  hud();
}

// ---------- tekst ----------
const fT = new Intl.DateTimeFormat('da-DK', { hour: '2-digit', minute: '2-digit', timeZone: PLACE.tz });
const fD = new Intl.DateTimeFormat('da-DK', { weekday: 'long', day: 'numeric', month: 'long', timeZone: PLACE.tz });
let lastRows = '';

function hud() {
  $('time').textContent = fT.format(date);
  $('date').textContent = PLACE.name + ' · ' + fD.format(date);
  $('state').textContent = sunAlt > 0 ? 'Dag' : sunAlt > -6 ? 'Tusmørke' : sunAlt > -18 ? 'Mørkt' : 'Nat';
  const lit = Math.round(((1 - Math.cos((moonPhase * Math.PI) / 180)) / 2) * 100);
  $('moon').textContent = `Månen ${lit}% · ${moonPhase < 180 ? 'tiltagende' : 'aftagende'}`;

  const rows = objs.filter(o => o.body).map(o =>
    `<div class="row ${pinned === o.key ? 'sel' : ''}" data-k="${o.key}"><i style="background:${o.color}"></i>` +
    `<b>${o.name}</b><span>${o.alt > 0 ? Math.round(o.alt) + '° ' + dirName(o.az) : 'under horisonten'}</span></div>`).join('');
  if (rows !== lastRows) { $('bodies').innerHTML = rows; lastRows = rows; }

  const o = objs.find(x => x.key === (hover || pinned));
  const el = $('info');
  if (o && o.alt > 0) {
    el.innerHTML = `<b>${o.name}</b><span>${o.sub}</span>` +
      (o.mag != null ? `<span>Lysstyrke ${o.mag.toFixed(1)}</span>` : '');
    el.classList.add('show');
  } else el.classList.remove('show');
}

// ---------- tegning ----------
function moonDisc(x, y, r) {
  const c = Math.cos((moonPhase * Math.PI) / 180);
  ctx.save(); ctx.translate(x, y);
  if (moonPhase > 180) ctx.scale(-1, 1);
  ctx.fillStyle = '#262b3a'; ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fill();
  ctx.fillStyle = '#f4f1e0'; ctx.beginPath();
  ctx.arc(0, 0, r, -Math.PI / 2, Math.PI / 2, false);
  ctx.ellipse(0, 0, Math.abs(c) * r, r, 0, Math.PI / 2, -Math.PI / 2, c > 0);
  ctx.fill(); ctx.restore();
}

function glow(x, y, r, color, a) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color); g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.globalAlpha = a; ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
}

function draw(t) {
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, W, H);
  const night = 1; // stjernekort: himlen er altid mørk, så du kan se stjernerne

  ctx.save();
  ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.clip();

  const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, R);
  g.addColorStop(0, zenithTop(sunAlt)); g.addColorStop(0.55, zenithTop(sunAlt));
  g.addColorStop(1, horizonCol(sunAlt));
  ctx.fillStyle = g; ctx.fillRect(cx - R, cy - R, R * 2, R * 2);

  ctx.strokeStyle = 'rgba(255,255,255,0.06)'; ctx.setLineDash([2, 5]); ctx.lineWidth = 1;
  [30, 60].forEach((a) => { ctx.beginPath(); ctx.arc(cx, cy, R * (1 - a / 90), 0, 7); ctx.stroke(); });
  ctx.setLineDash([]);

  if (showLines && lines) {
    ctx.beginPath(); lines.forEach(f => gpath(f));
    ctx.strokeStyle = `rgba(130,170,255,${0.32 * night})`; ctx.lineWidth = 0.8; ctx.stroke();
    ctx.fillStyle = `rgba(170,200,255,${0.55 * night})`; ctx.font = 'italic 11px ui-sans-serif, sans-serif'; ctx.textAlign = 'center';
    cons.forEach((c) => {
      if (d3.geoDistance(c.ll, [lst, PLACE.lat]) < 1.45) { const p = proj(c.ll); ctx.fillText(c.name, p[0], p[1]); }
    });
  }

  stars.forEach((s) => {
    if (!s.on) return;
    let a = s.base * night * Math.min(1, s.alt / 10 + 0.3);
    if (s.m < 3.4) a *= 0.82 + 0.18 * Math.sin(t / 380 + s.i);
    ctx.globalAlpha = Math.min(1, a);
    ctx.fillStyle = s.col;
    if (s.r < 0.9) ctx.fillRect(s.x - 0.5, s.y - 0.5, 1, 1);
    else { ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, 7); ctx.fill(); }
    if (s.m < 1.6) glow(s.x, s.y, s.r * 5, s.col, 0.45 * night);
  });
  ctx.globalAlpha = 1;

  // sjældne stjerneskud om natten
  if (night > 0.5 && Math.random() < 0.003) {
    const a = Math.random() * 7, d = Math.random() * R * 0.8;
    meteors.push({ x: cx + Math.cos(a) * d, y: cy + Math.sin(a) * d, ang: Math.random() * 7, t0: t });
  }
  meteors = meteors.filter(m => t - m.t0 < 800);
  meteors.forEach((m) => {
    const q = (t - m.t0) / 800, len = 110, hx = m.x + Math.cos(m.ang) * q * 140, hy = m.y + Math.sin(m.ang) * q * 140;
    const tx = hx - Math.cos(m.ang) * len * (1 - q * 0.4), ty = hy - Math.sin(m.ang) * len * (1 - q * 0.4);
    const lg = ctx.createLinearGradient(tx, ty, hx, hy);
    lg.addColorStop(0, 'rgba(255,255,255,0)'); lg.addColorStop(1, `rgba(255,255,255,${1 - q})`);
    ctx.strokeStyle = lg; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(hx, hy); ctx.stroke();
  });

  // sol, måne og planeter
  objs.forEach((o) => {
    if (!o.body || o.alt < -0.5) return;
    if (o.key === 'Sun') { glow(o.x, o.y, 70, 'rgba(255,214,107,0.9)', 0.9); ctx.fillStyle = '#fff3c4'; ctx.beginPath(); ctx.arc(o.x, o.y, 11, 0, 7); ctx.fill(); }
    else if (o.key === 'Moon') { glow(o.x, o.y, 46, 'rgba(230,235,255,0.7)', 0.55 * night + 0.2); moonDisc(o.x, o.y, 12); }
    else { const r = PLANET_R[o.key]; glow(o.x, o.y, r * 6, o.color, 0.6); ctx.fillStyle = o.color; ctx.beginPath(); ctx.arc(o.x, o.y, r, 0, 7); ctx.fill(); }
    ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.font = '600 11px ui-sans-serif, sans-serif'; ctx.textAlign = 'left';
    ctx.fillText(o.name, o.x + 14, o.y + 4);
  });

  objs.forEach((o) => {
    if (o.star && o.mag < 1.2 && o.alt > 3) { ctx.fillStyle = 'rgba(210,225,255,0.65)'; ctx.font = '10px ui-sans-serif, sans-serif'; ctx.textAlign = 'left'; ctx.fillText(o.name.split(' ')[0], o.x + 7, o.y - 6); }
  });

  const sel = objs.find(o => o.key === (hover || pinned));
  if (sel && sel.alt > 0) {
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5; ctx.globalAlpha = 0.6 + 0.4 * Math.sin(t / 250);
    ctx.beginPath(); ctx.arc(sel.x, sel.y, 16 + 2 * Math.sin(t / 250), 0, 7); ctx.stroke(); ctx.globalAlpha = 1;
  }
  ctx.restore();

  // ring med kompas
  ctx.beginPath(); ctx.arc(cx, cy, R + 26, 0, Math.PI * 2);
  ctx.moveTo(cx + R + 3, cy); ctx.arc(cx, cy, R + 3, 0, Math.PI * 2, true);
  ctx.fillStyle = '#202228'; ctx.fill();
  for (let i = 0; i < 72; i++) {
    const a = (i * 5 * Math.PI) / 180, big = i % 9 === 0, r0 = R + (big ? 6 : 8), r1 = R + 12;
    ctx.strokeStyle = big ? '#f5b942' : 'rgba(245,185,66,0.35)'; ctx.lineWidth = big ? 2 : 1;
    ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0); ctx.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1); ctx.stroke();
  }
  ctx.font = '700 12px ui-sans-serif, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  [['N', 0, -1, '#ff4d5a'], ['V', 1, 0], ['S', 0, 1], ['Ø', -1, 0]].forEach(([l, x, y, c]) => {
    ctx.fillStyle = c || '#f5b942'; ctx.fillText(l, cx + x * (R + 19), cy + y * (R + 19));
  });
  ctx.textBaseline = 'alphabetic';
}

// ---------- løkke ----------
let lastT = performance.now(), lastCompute = 0;
function frame(t) {
  const dt = t - lastT; lastT = t;
  if (playing) {
    off += dt * 1200;
    if (off > 720 * 60000) off = -720 * 60000;
    $('slider').value = Math.round(off / 60000);
    compute(); lastCompute = t;
  } else if (t - lastCompute > 1000) { compute(); lastCompute = t; }
  draw(t);
  requestAnimationFrame(frame);
}

// ---------- events ----------
function pick(e) {
  let best = null, bd = 18;
  objs.forEach((o) => {
    if (o.alt <= 0) return;
    const d = Math.hypot(o.x - e.clientX, o.y - e.clientY);
    if (d < bd) { bd = d; best = o.key; }
  });
  return best;
}
cv.addEventListener('pointermove', (e) => { hover = pick(e); cv.style.cursor = hover ? 'pointer' : 'default'; hud(); });
cv.addEventListener('pointerleave', () => { hover = null; hud(); });
cv.addEventListener('click', (e) => { const k = pick(e); pinned = k && k !== pinned ? k : null; hud(); });
$('bodies').addEventListener('click', (e) => {
  const r = e.target.closest('.row'); if (!r) return;
  pinned = pinned === r.dataset.k ? null : r.dataset.k; lastRows = ''; hud();
});
$('slider').addEventListener('input', (e) => { off = +e.target.value * 60000; compute(); });
$('now').onclick = () => { off = 0; playing = false; $('play').classList.remove('on'); $('slider').value = 0; compute(); };
$('play').onclick = () => { playing = !playing; $('play').classList.toggle('on', playing); $('play').textContent = playing ? 'Stop' : 'Spol tiden'; };
$('lines').onclick = () => { showLines = !showLines; $('lines').classList.toggle('on', showLines); };
addEventListener('resize', () => { resize(); compute(); });

// ---------- start ----------
resize(); compute(); requestAnimationFrame(frame);

Promise.all([d3.json(DATA + 'stars.6.json'), d3.json(DATA + 'constellations.lines.json'), d3.json(DATA + 'constellations.json')])
  .then(([sj, lj, cj]) => {
    stars = sj.features.map((f, i) => {
      const m = +f.properties.mag, bv = parseFloat(f.properties.bv);
      return { i, id: +f.id, lon: f.geometry.coordinates[0], lat: f.geometry.coordinates[1], m,
        r: Math.max(0.45, 0.42 * (6.4 - m)), base: Math.min(1, 0.35 + (6.2 - m) * 0.2),
        col: starColor(Math.min(1, Math.max(0, ((isNaN(bv) ? 0.6 : bv) + 0.3) / 1.8))) };
    });
    lines = lj.features;
    cons = cj.features.map(f => ({ ll: f.geometry.coordinates, name: CON[f.id] || '' })).filter(c => c.name);
    $('msg').style.display = 'none';
    compute();
  })
  .catch(() => { $('msg').textContent = 'Kunne ikke hente stjernedata. Tjek din internetforbindelse.'; });
