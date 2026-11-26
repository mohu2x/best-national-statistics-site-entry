import { agePyramid, indicators, number, regionMetrics } from './data.js';

const chartColors = ['#087465', '#a34b3f'];
const escape = (value) => String(value).replace(/[&<>"']/g, (char) => `&#${char.charCodeAt(0)};`);

export function lineChart(keys, { mode = 'line', peak = false } = {}) {
  const description = keys.map((key) => indicators[key].label).join(' and ');
  return `<div class="plot" data-series="${keys.join(',')}" data-mode="${mode}" data-peak="${peak}" role="img" aria-label="${description} chart"></div>`;
}

function scaleFor(rows, key) {
  const values = rows.map(([, value]) => value);
  if (key === 'population') return { low: 100, high: 132, ticks: [100, 110, 120, 130] };
  if (key === 'gdp') return { low: 520, high: 620, ticks: [520, 545, 570, 595, 620] };
  if (key === 'fertility') return { low: 1.1, high: 1.5, ticks: [1.1, 1.2, 1.3, 1.4, 1.5] };

  const minimum = Math.min(0, ...values);
  const maximum = Math.max(...values);
  const interval = (maximum - minimum) / 4;
  const magnitude = 10 ** Math.floor(Math.log10(interval));
  const step = [1, 2, 2.5, 5, 10].find((factor) => factor * magnitude >= interval) * magnitude;
  const low = Math.floor(minimum / step) * step;
  const high = Math.ceil(maximum / step) * step;
  const ticks = Array.from({ length: Math.round((high - low) / step) + 1 }, (_, index) => low + index * step);
  return { low, high, ticks };
}

function drawLineChart(element, width) {
  if (width < 160) return;
  const keys = element.dataset.series.split(',');
  const series = keys.map((key) => indicators[key]);
  const dual = keys.length > 1;
  const bars = element.dataset.mode === 'bars';
  const area = element.dataset.mode === 'area';
  const peak = element.dataset.peak === 'true';
  const isNarrow = width < 405;
  const height = Number(element.offsetHeight) || 242;
  const left = isNarrow ? 36 : 44;
  const right = width - (dual ? 37 : 20);
  const top = peak ? 22 : 15;
  const bottom = height - 30;
  const years = [...new Set(series.flatMap(({ rows }) => rows.map(([year]) => year)))].sort((a, b) => a - b);
  const firstYear = years[0];
  const lastYear = years.at(-1);
  const yearPadding = bars ? 0.5 : 0;
  const x = (year) => left + (right - left) * (year - firstYear + yearPadding) / (lastYear - firstYear + 2 * yearPadding);
  const scales = series.map(({ rows }, index) => scaleFor(rows, keys[index]));
  const y = (value, index) => {
    const { low, high } = scales[index];
    return bottom - (bottom - top) * (value - low) / (high - low);
  };
  const tickText = (value) => number(value, Math.abs(value % 1) > 0.00001 ? 1 : 0);
  const tickMarkup = scales.map(({ ticks }, index) => ticks.map((value) => {
    const at = y(value, index);
    return `${index === 0 ? `<line class="${value === 0 ? 'zero-line' : 'grid-line'}" x1="${left}" x2="${right}" y1="${at}" y2="${at}"/>` : ''}
      <text class="axis-label" ${dual ? `fill="${chartColors[index]}"` : ''} x="${index ? right + 8 : left - 8}" y="${at + 4}" text-anchor="${index ? 'start' : 'end'}">${tickText(value)}</text>`;
  }).join('')).join('');
  const labels = keys[0] === 'population' && !dual
    ? (isNarrow ? [1970, 1990, 2010, 2025] : [1970, 1980, 1990, 2000, 2010, 2020, 2025])
    : years.filter((year, index) => index === 0 || index === years.length - 1
      || (index < years.length - 2 && index % (isNarrow ? 3 : 2) === 0));
  const yearsMarkup = labels.map((year, index) => {
    const anchor = index === 0 ? 'start' : index === labels.length - 1 ? 'end' : 'middle';
    const barOffset = bars && anchor !== 'middle' ? (anchor === 'start' ? -10 : 10) : 0;
    return `<text x="${x(year) + barOffset}" y="${height - 8}" text-anchor="${anchor}" class="axis-label">${year}</text>`;
  }).join('');

  const shapes = series.map(({ label, precision, rows, unit }, index) => {
    const points = rows.map(([year, value]) => [x(year), y(value, index)]);
    const color = chartColors[index];
    const line = points.map(([atX, atY], n) => `${n === 0 ? 'M' : 'L'}${atX},${atY}`).join(' ');
    if (bars) {
      const zero = y(0, index);
      const barWidth = Math.min(31, (right - left) / (lastYear - firstYear + 1) * 0.55);
      return rows.map(([year, value], n) => {
        const [atX, atY] = points[n];
        return `<rect x="${atX - barWidth / 2}" y="${value === 0 ? zero - 1 : Math.min(atY, zero)}" width="${barWidth}" height="${Math.max(2, Math.abs(atY - zero))}" rx="2" fill="${value < 0 ? '#bc6a5b' : color}" opacity="${n === rows.length - 1 ? 1 : 0.76}"><title>${year} · ${number(value, precision)} · ${unit}</title></rect>`;
      }).join('');
    }
    const gradientId = 'wash-' + keys.join('-');
    const fill = area ? `<defs><linearGradient id="${gradientId}" x2="0" y2="1" gradientUnits="objectBoundingBox">
      <stop stop-color="#4da994" stop-opacity=".32"/><stop offset="1" stop-color="#72b7a4" stop-opacity=".06"/></linearGradient></defs>
      <path d="${line} L${points.at(-1)[0]},${bottom} L${points[0][0]},${bottom} Z" fill="url(#${gradientId})"/>` : '';
    const dots = points.map(([atX, atY], n) => {
      const [year, value] = rows[n];
      const last = n === points.length - 1;
      return `<circle cx="${atX}" cy="${atY}" r="${last ? 5 : 2.6}" fill="${last && peak ? '#ad5749' : color}" stroke="#fff" stroke-width="${last ? 2 : 1}"/>
        <circle class="point-hit" cx="${atX}" cy="${atY}" r="8" fill="transparent"><title>${year} · ${label} · ${number(value, precision)} ${unit.toLowerCase()}</title></circle>`;
    }).join('');
    return `${fill}<path d="${line}" fill="none" stroke="${color}" stroke-width="2.8" stroke-linejoin="round" stroke-linecap="round"/>${dots}`;
  }).join('');

  let annotation = '';
  if (peak) {
    const [peakYear, peakValue] = series[0].rows.reduce((best, row) => row[1] > best[1] ? row : best);
    annotation = `<path d="M${x(peakYear)},${y(peakValue, 0) - 2}V${bottom}" class="peak-line"/>
      <text x="${x(peakYear) - 9}" y="${y(peakValue, 0) - 10}" text-anchor="end" class="peak-label">${peakYear} peak · ${number(peakValue, 1)}M</text>`;
  }

  element.innerHTML = `<svg viewBox="0 0 ${width} ${height}" aria-hidden="true">
    ${tickMarkup}${yearsMarkup}${annotation}${shapes}
  </svg>`;
}

export function pyramidChart() {
  const rows = agePyramid.toReversed();
  const center = 192;
  const gap = 22;
  const scale = 29.4;
  const rowHeight = 12;
  const bars = rows.map(([age, male, female], index) => {
    const y = 8 + index * rowHeight;
    return `<rect x="${center - gap - male * scale}" y="${y}" width="${male * scale}" height="8" rx="1.8" class="pyramid-men"/>
      <text x="${center}" y="${y + 7.5}" text-anchor="middle" class="pyramid-age">${age}</text>
      <rect x="${center + gap}" y="${y}" width="${female * scale}" height="8" rx="1.8" class="pyramid-women"/>
      <title>${age} years · Men ${number(male, 2)} million · Women ${number(female, 2)} million</title>`;
  });
  const ticks = [-5, -2.5, 0, 2.5, 5].map((tick) => {
    const x = center + (tick === 0 ? 0 : Math.sign(tick) * gap + tick * scale);
    return `<text x="${x}" y="254" text-anchor="middle" class="axis-label">${Math.abs(tick)}</text>`;
  });
  return `<svg class="pyramid" viewBox="0 0 384 260" role="img" aria-label="Age pyramid in millions by sex, 2024">
    ${bars.map((row) => `<g>${row}</g>`).join('')}${ticks.join('')}
  </svg>`;
}

export function rankChart(rows, key) {
  const { precision, unit, label, year } = regionMetrics[key];
  const ranked = rows.toSorted((a, b) => b[key] - a[key] || a.name.localeCompare(b.name)).slice(0, 10);
  const max = ranked[0][key];
  return `<p class="ranking-unit">${unit} · ${year}</p>
    <ol class="ranking" aria-label="Ten prefectures ranked by ${label.toLowerCase()}">
    ${ranked.map((row) => `<li>
      <span class="rank-name">${escape(row.name)}</span>
      <svg viewBox="0 0 100 8" preserveAspectRatio="none" aria-hidden="true">
        <rect width="100" height="8" class="rank-track"/><rect width="${100 * row[key] / max}" height="8" class="rank-bar"/>
      </svg>
      <strong>${number(row[key], precision)}${key === 'elderly' ? '%' : ''}</strong>
    </li>`).join('')}
  </ol>`;
}

const observer = new ResizeObserver((entries) => {
  for (const { target, contentRect } of entries) drawLineChart(target, Math.floor(contentRect.width));
});

export function updateCharts() {
  observer.disconnect();
  document.querySelectorAll('[data-series]').forEach((element) => {
    drawLineChart(element, element.clientWidth);
    observer.observe(element);
  });
}
