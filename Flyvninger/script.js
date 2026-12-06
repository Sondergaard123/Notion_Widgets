/* globals d3, topojson */

// =====================================================
//  ÆNDR HER: dit hjemsted og dine rejser
//  status: 'visited' (besøgt) eller 'dream' (drømmerejse)
//  Find koordinater: højreklik på et sted i Google Maps
//  og klik på tallene øverst i menuen (breddegrad, længdegrad).
//  OBS: lon = længdegrad, lat = breddegrad.
// =====================================================
const HOME = { name: 'København', lon: 12.57, lat: 55.68 };

const TRIPS = [
  { name: 'Bangkok',      lon: 100.50, lat: 13.75,  status: 'visited', note: 'Thailand · 2023' },
  { name: 'New York',     lon: -74.00, lat: 40.71,  status: 'visited', note: 'USA · 2022' },
  { name: 'Tokyo',        lon: 139.69, lat: 35.68,  status: 'visited', note: 'Japan · 2024' },
  { name: 'Rom',          lon: 12.50,  lat: 41.90,  status: 'visited', note: 'Italien · 2021' },
  { name: 'Cape Town',    lon: 18.42,  lat: -33.92, status: 'visited', note: 'Sydafrika · 2019' },
  { name: 'Reykjavik',    lon: -21.94, lat: 64.15,  status: 'dream',   note: 'Island · nordlys' },
  { name: 'Sydney',       lon: 151.21, lat: -33.87, status: 'dream',   note: 'Australien' },
  { name: 'Machu Picchu', lon: -72.55, lat: -13.16, status: 'dream',   note: 'Peru' },
  { name: 'Vancouver',    lon: -123.12, lat: 49.28, status: 'dream',   note: 'Canada' },
];

const COLORS = {
  visited: '#3ddc97',
  dream: '#f5b942',
  home: '#ff4d5a',
  trail: '#8fe3ff',
};

// =====================================================
//  Herfra og ned behøver du ikke ændre noget
// =====================================================
const W = 600;
const H = 600;
const R = 232;
const CX = W / 2;
const CY = H / 2;
const N = 72;              // punkter pr. flyverute
const REST_MS = 3500;      // pause mellem flyvninger
const LIMIT = Math.PI / 2 - 0.03;

const svg = d3
  .select('#stage')
  .append('svg')
  .attr('viewBox', `0 0 ${W} ${H}`)
  .attr('preserveAspectRatio', 'xMidYMid meet');

const defs = svg.append('defs');

const seaGradient = defs
  .append('radialGradient')
  .attr('id', 'sea')
  .attr('cx', '35%')
  .attr('cy', '30%')
  .attr('r', '80%');
seaGradient.append('stop').attr('offset', '0%').attr('stop-color', '#2d3340');
seaGradient.append('stop').attr('offset', '100%').attr('stop-color', '#13161b');

const glowGradient = defs.append('radialGradient').attr('id', 'glow');
glowGradient.append('stop').attr('offset', '85%').attr('stop-color', 'rgba(110,160,255,0)');
glowGradient.append('stop').attr('offset', '89%').attr('stop-color', 'rgba(110,160,255,0.22)');
glowGradient.append('stop').attr('offset', '100%').attr('stop-color', 'rgba(110,160,255,0)');

svg
  .append('circle')
  .attr('cx', CX)
  .attr('cy', CY)
  .attr('r', R * 1.12)
  .attr('fill', 'url(#glow)');

const projection = d3
  .geoOrthographic()
  .scale(R)
  .translate([CX, CY])
  .clipAngle(90);

const path = d3.geoPath().projection(projection);

const sphere = svg
  .append('path')
  .datum({ type: 'Sphere' })
  .attr('class', 'sphere')
  .attr('d', path);

const graticule = svg
  .append('path')
  .datum(d3.geoGraticule10())
  .attr('class', 'graticule');

const landLayer = svg.append('g');
const arcLayer = svg.append('g');
const markerLayer = svg.append('g');
const planeLayer = svg.append('g');
const hitLayer = svg.append('g');

// Rotation: [længdegrad, breddegrad]
const rot = [-HOME.lon, -28];
let tween = null;
let dragging = false;
let pauseUntil = 0;
let pinned = null;

function norm(deg) {
  return (((deg % 360) + 540) % 360) - 180;
}

function liftPoint(lonlat, h) {
  const center = [-rot[0], -rot[1]];
  if (d3.geoDistance(lonlat, center) > LIMIT) return null;
  const p = projection(lonlat);
  if (!p) return null;
  return [CX + (p[0] - CX) * (1 + h), CY + (p[1] - CY) * (1 + h)];
}

// Flyets form (peger opad, drejes efter flyveretningen)
const PLANE_PATH = 'M0,-8 L1.8,-2.5 L8,1.5 L8,3.2 L1.8,1.6 L1.4,6 L3.6,7.6 L3.6,8.8 L0,7.6 L-3.6,8.8 L-3.6,7.6 L-1.4,6 L-1.8,1.6 L-8,3.2 L-8,1.5 L-1.8,-2.5 Z';

const label = document.getElementById('label');

function showLabel(t) {
  label.innerHTML =
    '<div class="l-name">' + t.name + '</div>' +
    (t.note ? '<div class="l-note">' + t.note + '</div>' : '') +
    '<div class="l-chip ' + t.status + '">' + (t.visited ? 'Besøgt' : 'Drømmerejse') + '</div>';
  label.classList.add('show');
}

function hideLabel() {
  label.classList.remove('show');
}

// Forbered rejserne
const home = [HOME.lon, HOME.lat];

const trips = TRIPS.map((t, i) => {
  const dest = [t.lon, t.lat];
  const interp = d3.geoInterpolate(home, dest);
  const dist = d3.geoDistance(home, dest);
  const samples = d3.range(N).map(k => interp(k / (N - 1)));
  return Object.assign({}, t, {
    dest,
    dist,
    samples,
    peak: Math.min(0.3, 0.05 + dist * 0.1),
    visited: t.status === 'visited',
    flightMs: 4500 + dist * 2200,
    offset: i * 1300,
    heading: 0,
  });
});

// Opret elementerne for hver rejse
trips.forEach((t) => {
  t.elFaint = arcLayer
    .append('path')
    .attr('class', t.visited ? 'arc-faint' : 'arc-dream');

  if (t.visited) {
    t.elTrail = arcLayer.append('path').attr('class', 'arc-trail');
    t.elPing = markerLayer.append('circle').attr('class', 'ping').attr('r', 0);
    t.elPlane = planeLayer
      .append('path')
      .attr('class', 'plane')
      .attr('d', PLANE_PATH);
  } else {
    t.elRing = markerLayer.append('circle').attr('class', 'dream-ring');
  }

  t.elDot = markerLayer
    .append('circle')
    .attr('class', t.visited ? 'dot-visited' : 'dot-dream')
    .attr('r', 3.8);

  t.elHit = hitLayer
    .append('circle')
    .attr('class', 'hit')
    .attr('r', 11)
    .on('mouseenter', () => showLabel(t))
    .on('mouseleave', () => {
      if (pinned) showLabel(pinned);
      else hideLabel();
    })
    .on('click', () => {
      d3.event.stopPropagation();
      pinned = t;
      showLabel(t);
      tween = [-t.lon, Math.max(-60, Math.min(60, -t.lat))];
    });
});

// Hjemmeprik
const homeRing = markerLayer.append('circle').attr('class', 'home-ring');
const homeDot = markerLayer.append('circle').attr('class', 'home-dot').attr('r', 4.5);

svg.on('click', () => {
  pinned = null;
  hideLabel();
});

// Træk for at dreje globussen
svg.call(
  d3
    .drag()
    .on('start', () => {
      dragging = true;
      tween = null;
    })
    .on('drag', () => {
      rot[0] += d3.event.dx * 0.3;
      rot[1] = Math.max(-75, Math.min(75, rot[1] - d3.event.dy * 0.3));
    })
    .on('end', () => {
      dragging = false;
      pauseUntil = performance.now() + 2500;
    })
);

const urlTsv = 'https://cdn.jsdelivr.net/npm/world-atlas@1.1.4/world/110m.tsv';
const urlTopojson = 'https://cdn.jsdelivr.net/npm/world-atlas@1.1.4/world/110m.json';

Promise.all([d3.tsv(urlTsv), d3.json(urlTopojson)]).then(([tsv, json]) => {
  const continents = tsv.reduce((acc, curr) => {
    acc[curr.iso_n3] = curr.continent;
    return acc;
  }, {});

  const countries = topojson.feature(json, json.objects.countries);

  // Find hvilket land hvert sted ligger i
  const findCountry = lonlat => countries.features.find(f => d3.geoContains(f, lonlat));

  const homeFeature = findCountry(home);
  const visitedIds = new Set();
  const dreamIds = new Set();
  const visitedKeys = new Set();
  const visitedContinents = new Set();

  trips.forEach((t) => {
    const f = findCountry(t.dest);
    t.countryId = f ? f.id : null;
    if (t.visited) {
      visitedKeys.add(f ? 'id' + f.id : 'n' + t.name);
      if (f) {
        visitedIds.add(f.id);
        if (continents[f.id]) visitedContinents.add(continents[f.id]);
      }
    } else if (f) {
      dreamIds.add(f.id);
    }
  });

  document.getElementById('n-countries').textContent = visitedKeys.size;
  document.getElementById('n-continents').textContent = visitedContinents.size;
  document.getElementById('n-trips').textContent = trips.filter(t => t.visited).length;
  document.getElementById('n-dreams').textContent = trips.filter(t => !t.visited).length;

  const land = landLayer
    .selectAll('path')
    .data(countries.features)
    .enter()
    .append('path')
    .attr('class', (d) => {
      if (visitedIds.has(d.id)) return 'country visited';
      if (homeFeature && d.id === homeFeature.id) return 'country homeland';
      if (dreamIds.has(d.id)) return 'country dream';
      return 'country';
    });

  let last = performance.now();

  d3.timer(() => {
    const now = performance.now();
    const dt = Math.min(64, now - last);
    last = now;

    // Rotation: automatisk, træk eller drej hen til et valgt sted
    if (tween) {
      const k = 1 - Math.exp(-dt / 260);
      const dl = norm(tween[0] - rot[0]);
      rot[0] += dl * k;
      rot[1] += (tween[1] - rot[1]) * k;
      if (Math.abs(dl) < 0.15 && Math.abs(tween[1] - rot[1]) < 0.15) {
        tween = null;
        pauseUntil = now + 7000;
      }
    } else if (!dragging && now > pauseUntil) {
      rot[0] += dt * 0.006;
    }

    projection.rotate([rot[0], rot[1], 0]);

    land.attr('d', path);
    graticule.attr('d', path);

    // Hjemmeprik
    const hp = liftPoint(home, 0);
    if (hp) {
      const ph = (now / 2000) % 1;
      homeDot.attr('cx', hp[0]).attr('cy', hp[1]).style('display', null);
      homeRing
        .attr('cx', hp[0])
        .attr('cy', hp[1])
        .attr('r', 5 + ph * 12)
        .style('opacity', 0.8 * (1 - ph))
        .style('display', null);
    } else {
      homeDot.style('display', 'none');
      homeRing.style('display', 'none');
    }

    trips.forEach((t) => {
      // Positioner langs flyveruten
      const pts = t.samples.map((s, k) => liftPoint(s, t.peak * Math.sin(Math.PI * (k / (N - 1)))));

      const buildPath = (upTo) => {
        let d = '';
        let pen = false;
        for (let k = 0; k <= upTo; k++) {
          const p = pts[k];
          if (p) {
            d += (pen ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1);
            pen = true;
          } else {
            pen = false;
          }
        }
        return d;
      };

      t.elFaint.attr('d', buildPath(N - 1));

      // Destinationens prik
      const dp = liftPoint(t.dest, 0);
      if (dp) {
        t.elDot.attr('cx', dp[0]).attr('cy', dp[1]).style('display', null);
        t.elHit.attr('cx', dp[0]).attr('cy', dp[1]).style('display', null);
      } else {
        t.elDot.style('display', 'none');
        t.elHit.style('display', 'none');
      }

      if (t.visited) {
        const x = (now + t.offset) % (t.flightMs + REST_MS);
        const flying = x < t.flightMs;
        const raw = Math.min(1, x / t.flightMs);
        const p = d3.easeSinInOut(raw);
        const idx = p * (N - 1);
        const i0 = Math.min(N - 2, Math.floor(idx));
        const frac = idx - i0;

        // Spor bag flyet, som fader ud efter landing
        const trailOpacity = flying ? 1 : Math.max(0, 1 - (x - t.flightMs) / REST_MS);
        t.elTrail.attr('d', buildPath(Math.floor(idx))).style('opacity', trailOpacity);

        // Flyet
        const a = pts[i0];
        const b = pts[i0 + 1];
        if (flying && a && b) {
          const px = a[0] + (b[0] - a[0]) * frac;
          const py = a[1] + (b[1] - a[1]) * frac;
          t.heading = (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI + 90;
          const s = 0.8 + 0.25 * Math.sin(Math.PI * raw);
          t.elPlane
            .attr('transform', `translate(${px.toFixed(1)} ${py.toFixed(1)}) rotate(${t.heading.toFixed(1)}) scale(${s.toFixed(2)})`)
            .style('display', null);
        } else {
          t.elPlane.style('display', 'none');
        }

        // Ring, der breder sig, når flyet lander
        const since = x - t.flightMs;
        if (!flying && since < 1400 && dp) {
          const q = since / 1400;
          t.elPing
            .attr('cx', dp[0])
            .attr('cy', dp[1])
            .attr('r', 4 + q * 20)
            .style('opacity', 0.9 * (1 - q))
            .style('display', null);
        } else {
          t.elPing.style('display', 'none');
        }
      } else if (dp) {
        // Drømmerejse: pulserende ring
        const q = ((now + t.offset) / 1800) % 1;
        t.elRing
          .attr('cx', dp[0])
          .attr('cy', dp[1])
          .attr('r', 5 + q * 11)
          .style('opacity', 0.75 * (1 - q))
          .style('display', null);
      } else if (t.elRing) {
        t.elRing.style('display', 'none');
      }
    });
  });
});
