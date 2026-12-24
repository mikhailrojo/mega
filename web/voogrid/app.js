const API_URL = 'https://mega.up.railway.app/v1/apps/voogrid/snapshot?country=EE';
const APP_ID = 'voogrid';
const DEVICE_STORAGE_KEY = 'voogrid.web.device';
const COLORS = { home: '#E8590C', neighbour: '#2563EB', other: '#CFCCC4', own: '#8A8780', export: '#B9B6AE', line: '#E6E4DE' };
const CHART = { width: 640, height: 200, top: 10, step: 50 };
const CENTS_DIVIDER = 10;

const getDeviceId = () => {
  const stored = localStorage.getItem(DEVICE_STORAGE_KEY);
  if (stored) {
    return stored;
  }
  const created = `web-${crypto.randomUUID()}`;
  localStorage.setItem(DEVICE_STORAGE_KEY, created);
  return created;
};

const formatCents = (eurPerMwh) => (eurPerMwh / CENTS_DIVIDER).toFixed(1).replace('.', ',');
const formatPercent = (percent) => `${percent > 0 ? '+' : ''}${percent}%`;
const element = (id) => document.getElementById(id);

const renderHero = (snapshot) => {
  const home = snapshot.prices.averages.EE ?? 0;
  const neighbour = snapshot.prices.averages.FI ?? 0;
  const max = Math.max(home, neighbour, 1);
  const percent = snapshot.prices.comparison?.percent ?? 0;
  element('hero-number').textContent = formatPercent(percent);
  element('hero-caption').innerHTML = percent >= 0 ? 'pricier than<br>Finland today' : 'cheaper than<br>Finland today';
  element('bar-ee').style.width = `${(home / max) * 100}%`;
  element('bar-fi').style.width = `${(neighbour / max) * 100}%`;
  element('value-ee').textContent = formatCents(home);
  element('value-fi').textContent = formatCents(neighbour);
  const [, month, day] = snapshot.prices.date.split('-');
  element('live-date').textContent = `${day}.${month}`;
};

const renderKpis = (snapshot) => {
  const finland = snapshot.flows.borders.find((border) => border.country === 'FI');
  element('kpi-import').textContent = `${snapshot.socket.importPercent}%`;
  element('kpi-production').textContent = `${snapshot.system.productionMw}`;
  element('kpi-demand').textContent = `${snapshot.system.consumptionMw}`;
  element('kpi-finland').textContent = finland ? `${finland.direction === 'import' ? '→' : '←'} ${finland.mw}` : '-';
};

const getPoints = (values, max) =>
  values.map((value, index) => [
    (index * CHART.width) / Math.max(1, values.length - 1),
    CHART.top + CHART.height - (Math.max(0, value) / max) * CHART.height,
  ]);

const toPath = (points) => points.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');

const renderHourly = (snapshot) => {
  const home = snapshot.prices.hourly.EE ?? [];
  const neighbour = snapshot.prices.hourly.FI ?? [];
  const hours = snapshot.prices.hours;
  const max = Math.max(CHART.step, Math.ceil(Math.max(...home, ...neighbour) / CHART.step) * CHART.step);
  const homePoints = getPoints(home, max);
  const neighbourPoints = getPoints(neighbour, max);
  const svg = element('hourly');
  const bottom = CHART.top + CHART.height;
  svg.setAttribute('viewBox', `0 0 ${CHART.width} ${bottom + 2}`);
  svg.innerHTML = `
    <line x1="0" y1="${bottom}" x2="${CHART.width}" y2="${bottom}" stroke="${COLORS.line}"/>
    <polygon points="${toPath(homePoints)} ${toPath([...neighbourPoints].reverse())}" fill="${COLORS.home}" fill-opacity="0.1"/>
    <polyline points="${toPath(neighbourPoints)}" fill="none" stroke="${COLORS.neighbour}" stroke-width="2.5" stroke-linejoin="round"/>
    <polyline points="${toPath(homePoints)}" fill="none" stroke="${COLORS.home}" stroke-width="2.5" stroke-linejoin="round"/>
    <line id="cursor" y1="0" y2="${bottom}" stroke="#B9B6AE"/>
    <circle id="cursor-home" r="5" fill="${COLORS.home}" stroke="#fff" stroke-width="2"/>
    <circle id="cursor-neighbour" r="5" fill="${COLORS.neighbour}" stroke="#fff" stroke-width="2"/>`;
  const select = (index) => {
    const [x, homeY] = homePoints[index];
    const [, neighbourY] = neighbourPoints[index];
    element('cursor').setAttribute('x1', x);
    element('cursor').setAttribute('x2', x);
    element('cursor-home').setAttribute('cx', x);
    element('cursor-home').setAttribute('cy', homeY);
    element('cursor-neighbour').setAttribute('cx', x);
    element('cursor-neighbour').setAttribute('cy', neighbourY);
    element('hourly-readout').textContent = `${hours[index]}   EE ${formatCents(home[index])} · FI ${formatCents(neighbour[index])} ¢`;
  };
  const onPointer = (event) => {
    const box = svg.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (event.clientX - box.left) / box.width));
    select(Math.round(ratio * (home.length - 1)));
  };
  svg.addEventListener('pointermove', onPointer);
  svg.addEventListener('pointerdown', onPointer);
  const maxGapIndex = snapshot.prices.maxGap ? hours.indexOf(snapshot.prices.maxGap.hour) : 0;
  select(Math.max(0, maxGapIndex));
  element('hourly-axis').innerHTML = ['00', '06', '12', '18', '24'].map((label) => `<span>${label}</span>`).join('');
};

const renderNeighbours = (snapshot) => {
  const zones = Object.entries(snapshot.prices.averages).sort((first, second) => second[1] - first[1]);
  const max = Math.max(1, ...zones.map(([, price]) => price));
  const color = (zone) => (zone === 'EE' ? COLORS.home : zone === 'FI' ? COLORS.neighbour : COLORS.other);
  element('columns').innerHTML = zones
    .map(([zone, price]) => `<div class="column"><span>${formatCents(price)}</span><div style="height:${Math.round((price / max) * 110)}px;background:${color(zone)}"></div></div>`)
    .join('');
  element('column-labels').innerHTML = zones.map(([zone]) => `<span>${zone}</span>`).join('');
};

const renderBalance = (snapshot) => {
  const total = Math.max(
    snapshot.balance.inflows.reduce((sum, entry) => sum + entry.mw, 0),
    snapshot.balance.outflows.reduce((sum, entry) => sum + entry.mw, 0),
    1,
  );
  const label = (entry) =>
    ({ ownProduction: 'own', demand: 'demand', import: `from ${entry.country}`, export: `to ${entry.country}` })[entry.key] ?? entry.key;
  const color = (entry) =>
    ({ ownProduction: COLORS.own, demand: COLORS.home, import: COLORS.neighbour, export: COLORS.export })[entry.key] ?? COLORS.other;
  const stack = (entries) =>
    entries
      .map((entry) => `<div style="width:${(entry.mw / total) * 100}%;background:${color(entry)}" title="${label(entry)} ${entry.mw} MW">${entry.mw} ${label(entry)}</div>`)
      .join('');
  element('balance-in').innerHTML = stack(snapshot.balance.inflows);
  element('balance-out').innerHTML = stack(snapshot.balance.outflows);
};

const render = (snapshot) => {
  renderHero(snapshot);
  renderKpis(snapshot);
  renderHourly(snapshot);
  renderNeighbours(snapshot);
  renderBalance(snapshot);
  element('live').hidden = false;
};

fetch(API_URL, { headers: { 'x-app-id': APP_ID, 'device-uuid': getDeviceId() } })
  .then((response) => (response.ok ? response.json() : Promise.reject(new Error(String(response.status)))))
  .then(render)
  .catch(() => {
    element('unavailable').hidden = false;
  });
