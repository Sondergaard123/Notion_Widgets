/* globals d3, topojson */

/* Idéen: .viz-containeren indeholder
- en donut, der viser døgnets timer
- en roterende globus, hvor midten viser, hvor det er middag lige nu
*/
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

const arc = d3
  .arc()
  .innerRadius(size / 2 - 25)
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

// GLOBUS
const urlTsv = 'https://cdn.jsdelivr.net/npm/world-atlas@1.1.4/world/110m.tsv';
const urlTopojson = 'https://cdn.jsdelivr.net/npm/world-atlas@1.1.4/world/110m.json';

Promise.all([
  d3.tsv(urlTsv),
  d3.json(urlTopojson)
])
.then(([tsv, json]) => {
  // land-id -> kontinent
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

  // fint net af længde- og breddegrader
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

  // Tegn globussen for et givent tidspunkt (millisekunder)
  // Midten af globussen er det sted, hvor solen står højest (det er middag)
  function draw(time) {
    const date = new Date(time);
    const utcHours = date.getUTCHours()
      + date.getUTCMinutes() / 60
      + date.getUTCSeconds() / 3600
      + date.getUTCMilliseconds() / 3600000;

    projection.rotate([(utcHours - 12) * 15, -TILT, 0]);
    paths.attr('d', geoPath);
    graticule.attr('d', geoPath);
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
