/* globals d3, topojson */

/* Idéen: .viz-containeren indeholder
- en donut, der viser døgnets timer
- en markør på donuten, der viser hvad klokken er hos dig
- en roterende globus, hvor midten viser, hvor det er middag lige nu
- en skygge, der viser, hvor det er nat
- en prik, der viser, hvor du selv er
*/

// ÆNDR HER, hvis du vil have et andet sted end København
const YOU_ARE_HERE = { lon: 12.57, lat: 55.68 };
const YOU_TIMEZONE = 'Europe/Copenhagen';

const viz = d3.select('.viz');

const margin = 10;
const size = 500 - (margin * 2);

const svg = viz
  .append('svg')
  .attr('viewBox', `0 0 ${size + (margin * 2)} ${size + (margin * 2)}`)
  .style('cursor', 'pointer');

/* Gradienter til donut og tekst
   (skift fra dag til nat midt i figuren) */
const defs = svg.append('defs');

const gradientDonut = defs
  .append('linearGradient')
  .attr('id', 'gradient-donut')
  .attr('gradientUnits', 'userSpaceOnUse')
  .attr('x1', 0.5)
  .attr('x2', 0.5)
  .attr('y1', 0)
  .attr('y2', 1);

gradientDonut.append('stop').attr('stop-color', '#FCC548').attr('offset', 0);
gradientDonut.append('stop').attr('stop-color', '#3a3a3a').attr('offset', 1);

const gradientText = defs
  .append('linearGradient')
  .attr('id', 'gradient-text')
  .attr('gradientUnits', 'userSpaceOnUse')
  .attr('x1', 0.5)
  .attr('x2', 0.5)
  .attr('y1', 0)
  .attr('y2', 1);

gradientText.append('stop').attr('stop-color', '#3a3a3a').attr('offset', 0);
gradientText.append('stop').attr('stop-color', '#f8f5f1').attr('offset', 1);

const group = svg
  .append('g')
  .attr('transform', `translate(${margin} ${margin})`);

/* Donut: én bue pr. time.
   Middag, kl. 18, midnat og kl. 6 fylder dobbelt så meget som de andre.
   Middag ligger øverst. */
const cardinal = [
  { point: 0, label: 'Midnight' },
  { point: 6, label: '6' },
  { point: 12, label: 'Noon' },
  { point: 18, label: '6' },
];

const hours = d3.range(24).map(hour => ({
  hour,
  value: cardinal.map(({ point }) => point).includes(hour) ? 2 : 1,
}));

const ringInner = size / 2 - 25;

const arc = d3
  .arc()
  .innerRadius(ringInner)
  .outerRadius(size / 2);

const pie = d3
  .pie()
  .value(d => d.value)
  .sort(null)
  .padAngle(0.008)
  .startAngle(Math.PI - Math.PI / 14)
  .endAngle(Math.PI * 3 - Math.PI / 14);

// DONUT
const center = group
  .append('g')
  .attr('transform', `translate(${size / 2} ${size / 2})`);

center
  .append('g')
  .selectAll('path')
  .data(pie(hours))
  .enter()
  .append('path')
  .attr('d', arc)
  .attr('fill', 'url(#gradient-donut)')
  .attr('data-hour', d => d.data.hour);

// Tekster for de fire hovedtidspunkter
center
  .append('g')
  .selectAll('text')
  .data(pie(hours))
  .enter()
  .append('text')
  .attr('text-anchor', 'middle')
  .attr('dominant-baseline', d => (d.data.hour === 0 || d.data.hour === 12 ? 'middle' : 'initial'))
  .attr('fill', 'url(#gradient-text)')
  .text((d) => {
    const cardinalIndex = cardinal.findIndex(({ point }) => point === d.data.hour);
    return cardinalIndex !== -1 ? cardinal[cardinalIndex].label : '';
  })
  .attr('x', (d) => {
    const [x] = arc.centroid(d);
    return x;
  })
  .attr('y', (d) => {
    const [, y] = arc.centroid(d);
    return y;
  })
  .attr('dy', d => (d.data.hour === 6 || d.data.hour === 18 ? -5 : 1));

// "am" / "pm" under 6-tallene
center
  .append('g')
  .selectAll('text')
  .data(pie(hours))
  .enter()
  .append('text')
  .attr('text-anchor', 'middle')
  .attr('dominant-baseline', d => (d.data.hour === 0 || d.data.hour === 12 ? 'middle' : 'initial'))
  .attr('fill', 'url(#gradient-text)')
  .text((d) => {
    if (d.data.hour === 6) return 'am';
    if (d.data.hour === 18) return 'pm';
    return '';
  })
  .attr('x', (d) => {
    const [x] = arc.centroid(d);
    return x;
  })
  .attr('y', (d) => {
    const [, y] = arc.centroid(d);
    return y;
  })
  .attr('dy', 15);

// TIDSMARKØR PÅ RINGEN
// En lille trekant mellem globussen og ringen, der peger ud mod det aktuelle klokkeslæt.
// Tegnet øverst (kl. 12) og drejet rundt om midten.
const marker = center
  .append('g')
  .attr('class', 'time-marker');

marker
  .append('path')
  .attr('d', `M0,${-ringInner + 2} L7,${-ringInner + 15} L-7,${-ringInner + 15} Z`);

// Klokkeslæt (0-24, med decimaler) i din tidszone
const clockFormat = new Intl.DateTimeFormat('en-GB', {
  timeZone: YOU_TIMEZONE,
  hour: 'numeric',
  minute: 'numeric',
  second: 'numeric',
  hourCycle: 'h23',
});

function localHours(time) {
  try {
    const parts = clockFormat.formatToParts(new Date(time));
    const get = type => parseInt(parts.find(p => p.type === type).value, 10);
    return (get('hour') % 24) + get('minute') / 60 + get('second') / 3600;
  } catch (e) {
    const d = new Date(time);
    return d.getHours() + d.getMinutes() / 60 + d.getSeconds() / 3600;
  }
}

function updateMarker(time) {
  // middag (12) = øverst, midnat (0) = nederst, 6 = venstre, 18 = højre
  const degrees = (localHours(time) / 24) * 360 + 180;
  marker.attr('transform', `rotate(${degrees})`);
}

// SOLENS POSITION
// Finder det punkt på jorden, hvor solen står lige over hovedet
function sunPosition(date) {
  const rad = Math.PI / 180;

  // dag på året (1-366)
  const startOfYear = Date.UTC(date.getUTCFullYear(), 0, 0);
  const dayOfYear = (date.getTime() - startOfYear) / 86400000;

  // solens deklination (hvor langt nord/syd solen står, ændrer sig med årstiderne)
  const declination = -23.44 * Math.cos(rad * (360 / 365) * (dayOfYear + 10));

  // tidsækvationen (solen går lidt for hurtigt/langsomt i løbet af året)
  const B = rad * (360 / 364) * (dayOfYear - 81);
  const eqTimeMinutes = 9.87 * Math.sin(2 * B) - 7.53 * Math.cos(B) - 1.5 * Math.sin(B);

  const utcHours = date.getUTCHours()
    + date.getUTCMinutes() / 60
    + date.getUTCSeconds() / 3600
    + date.getUTCMilliseconds() / 3600000;

  let lon = (12 - utcHours - eqTimeMinutes / 60) * 15;
  lon = ((lon + 540) % 360) - 180; // hold længdegraden mellem -180 og 180

  return { lon, lat: declination, utcHours };
}

// GLOBUS
const urlTsv = 'https://cdn.jsdelivr.net/npm/world-atlas@1.1.4/world/110m.tsv';
const urlTopojson = 'https://cdn.jsdelivr.net/npm/world-atlas@1.1.4/world/110m.json';

Promise.all([
  d3.tsv(urlTsv),
  d3.json(urlTopojson)
])
.then(([tsv, json]) => {
  const continents = tsv.reduce((acc, curr) => {
    acc[curr.iso_n3] = curr.continent;
    return acc;
  }, {});

  const continentsArray = [...new Set(Object.values(continents))];
  const countries = topojson.feature(json, json.objects.countries);

  // Ortografisk projektion = en rigtig globus set udefra
  const TILT = 25; // hvor mange grader nordpå man kigger på globussen fra
  const projection = d3
    .geoOrthographic()
    .scale(size / 2 - 42)
    .translate([size / 2, size / 2])
    .clipAngle(90);

  const geoPath = d3.geoPath().projection(projection);

  const globe = group.append('g');

  // havet (kuglen)
  globe
    .append('path')
    .datum({ type: 'Sphere' })
    .attr('class', 'sphere')
    .attr('d', geoPath);

  // net af længde- og breddegrader
  const graticule = globe
    .append('path')
    .datum(d3.geoGraticule10())
    .attr('class', 'graticule');

  // landene
  const paths = globe
    .append('g')
    .selectAll('path')
    .data(countries.features)
    .enter()
    .append('path')
    .attr('class', 'country')
    .attr('fill', d => `hsl(${360 / continentsArray.length * continentsArray.findIndex(continent => continent === continents[d.id])}, 90%, 80%)`);

  // NAT-SKYGGEN
  // Flere lag oven på hinanden giver en blød kant (tusmørke).
  const NIGHT_RADII = [90, 84, 78, 72, 66];
  const nightCircle = d3.geoCircle().precision(2);

  const nightPaths = globe
    .append('g')
    .selectAll('path')
    .data(NIGHT_RADII)
    .enter()
    .append('path')
    .attr('class', 'night');

  // DIN PLACERING
  const youGeo = { type: 'Point', coordinates: [YOU_ARE_HERE.lon, YOU_ARE_HERE.lat] };
  const dotPath = d3.geoPath().projection(projection).pointRadius(4.5);
  const ringPath = d3.geoPath().projection(projection).pointRadius(11);

  const youRing = globe.append('path').attr('class', 'you-ring');
  const youDot = globe.append('path').attr('class', 'you-dot');

  // Tegn globussen og markøren for et givent tidspunkt (millisekunder)
  function draw(time) {
    const date = new Date(time);
    const sun = sunPosition(date);

    // Midten af globussen er der, hvor det er middag (som på uret omkring)
    projection.rotate([(sun.utcHours - 12) * 15, -TILT, 0]);

    paths.attr('d', geoPath);
    graticule.attr('d', geoPath);

    // Mørkets midtpunkt er det modsatte sted af solen
    const antiLon = ((sun.lon + 180 + 540) % 360) - 180;
    nightCircle.center([antiLon, -sun.lat]);
    nightPaths.attr('d', r => geoPath(nightCircle.radius(r)()));

    // Prikken forsvinder af sig selv, når stedet er på bagsiden af globussen
    youRing.attr('d', ringPath(youGeo));
    youDot.attr('d', dotPath(youGeo));

    // Markøren på ringen
    updateMarker(time);
  }

  // Live-tid eller tidsforløb (en hel dag på ca. 20 sekunder)
  const TIMELAPSE_SPEED = 86400 / 20;
  let speed = 1;
  let simTime = Date.now();
  let lastTick = performance.now();
  let lastDraw = 0;

  svg.on('click', () => {
    speed = speed === 1 ? TIMELAPSE_SPEED : 1;
    if (speed === 1) simTime = Date.now();
    lastDraw = 0;
  });

  d3.timer(() => {
    const now = performance.now();

    if (speed === 1) {
      simTime = Date.now();
      // i live-tilstand er det nok at tegne en gang i sekundet
      if (now - lastDraw < 1000) {
        lastTick = now;
        return;
      }
    } else {
      simTime += (now - lastTick) * speed;
    }

    lastTick = now;
    lastDraw = now;
    draw(simTime);
  });
});
