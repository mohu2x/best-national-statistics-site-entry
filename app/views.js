import { agePyramid, ageShares, indicators, latest, number, prefectures, regionMetrics, vitalStatistics } from './data.js';
import { lineChart, pyramidChart, rankChart } from './charts.js';

const arrow = '<span aria-hidden="true">↗</span>';
const rightArrow = '<span aria-hidden="true">→</span>';
const escape = (value) => String(value).replace(/[&<>"']/g, (char) => `&#${char.charCodeAt(0)};`);
const options = (items, selected) => items.map(([key, label]) =>
  `<option value="${key}"${key === selected ? ' selected' : ''}>${label}</option>`).join('');

function source(text, target = 'population-sources') {
  return `<p class="source"><a href="#/about/${target}">Source</a> · ${text}</p>`;
}

function pageIntro(title, description, links = []) {
  return `<div class="page-intro">
    <h1>${title}</h1><p>${description}</p>
    ${links.length ? `<nav class="jump-links" aria-label="On this page">${links.map(([href, label]) => `<a href="${href}">${label} <span aria-hidden="true">↓</span></a>`).join('')}</nav>` : ''}
  </div>`;
}

function heading(title, description, extra = '') {
  return `<div class="panel-heading"><div><h2>${title}</h2><p>${description}</p></div>${extra}</div>`;
}

function stat(label, value, unit, context) {
  return `<div class="stat"><span class="stat-label">${label}</span>
    <strong>${value}${unit ? `<small>${unit}</small>` : ''}</strong>
    <span class="stat-context">${context}</span></div>`;
}

function table(caption, columns, rows, firstHeader = true) {
  return `<div class="table-scroll" role="region" aria-label="${caption}" tabindex="0">
    <table><caption class="sr-only">${caption}</caption><thead><tr>${columns.map((label) => `<th scope="col">${label}</th>`).join('')}</tr></thead>
    <tbody>${rows.map((row) => `<tr>${row.map((value, index) => index === 0 && firstHeader ? `<th scope="row">${value}</th>` : `<td>${value}</td>`).join('')}</tr>`).join('')}</tbody></table>
  </div>`;
}

function indicatorTable(key) {
  const { label, rows, precision, unit } = indicators[key];
  return table(`${label} by year`, ['Year', unit], rows.toReversed().map(([year, value]) => [year, number(value, precision)]));
}

const indicatorOptions = Object.entries(indicators).map(([key, { label }]) => [key, label]);
const populationChoices = [
  ['population', 'Population'], ['births', 'Births'], ['deaths', 'Deaths'], ['fertility', 'Fertility'],
];

export function overview() {
  const [year, population] = latest('population');
  const [gdpYear, gdp] = latest('gdp');
  const [labourYear, unemployment] = latest('unemployment');
  const [cpiYear, cpi] = latest('cpi');
  const shares = ageShares.map(({ label, range, value }, index) => `<li>
    <span class="age-dot age-${index}" aria-hidden="true"></span>
    <span><strong>${label}</strong><small>${range}</small></span>
    <b>${number(value, 1)}<small>%</small></b>
  </li>`).join('');
  const highlights = [
    ['population', 'Population', 'Births, deaths and the age pyramid', 'See how the size and age of the population have changed.'],
    ['economy', 'Economy', 'Output, prices and work', 'Track GDP, consumer prices, employment and trade.'],
    ['regions', 'Regions', 'Compare all 47 prefectures', 'Rank and compare prefectures by size, density and age.'],
  ];
  return `<section class="hero" aria-labelledby="hero-title">
    <div class="hero-content">
      <p class="hero-label"><span aria-hidden="true"></span> National Statistics Portal</p>
      <h1 id="hero-title">Japan in Numbers</h1>
      <p class="hero-copy">Explore Japan’s people, economy and 47 prefectures.</p>
      <a class="hero-link" href="#/explorer">Explore the data ${rightArrow}</a>
    </div>
    <img src="./archipelago.svg" class="hero-map" alt="" width="520" height="275">
  </section>

  <section class="at-a-glance" aria-label="Japan at a glance">
    <div class="snapshot">
      ${stat('Population', number(population, 1), 'M', `${year} · census`)}
      ${stat('Median age', '49.9', 'yrs', '2024 · population')}
      ${stat('Nominal GDP', `¥${number(gdp)}`, 'tn', `${gdpYear} · current prices`)}
      ${stat('Unemployment', number(unemployment, 1), '%', `${labourYear} · annual average`)}
      ${stat('CPI inflation', '+' + number(cpi, 1), '%', `${cpiYear} · all items`)}
    </div>
    <a class="text-link snapshot-source" href="#/about">Sources and methods ${arrow}</a>
  </section>

  <div class="overview-grid">
    <section class="panel trend-panel" id="population-trend">
      ${heading('Population over time', '1970–2025 · million people', '<a class="text-link panel-link" href="#/population">Population data ' + arrow + '</a>')}
      ${lineChart(['population'], { mode: 'area', peak: true })}
      <div class="trend-footer"><span><b>5.1 million fewer people</b> than at the 2010 peak.</span><a class="text-link" href="#/explorer">View series ${rightArrow}</a></div>
    </section>
    <section class="panel age-panel" id="age-structure">
      ${heading('Age structure', 'Share of residents by age · 2024')}
      <div class="age-bar" role="img" aria-label="11.2% children, 59.6% working age, 29.3% older adults">
        ${ageShares.map(({ value }, index) => `<span class="age-${index}" style="flex-grow:${value}"></span>`).join('')}
      </div>
      <ul class="age-legend">${shares}</ul>
      <a class="text-link" href="#/population/age-pyramid">View the age pyramid ${rightArrow}</a>
    </section>
  </div>
  <section class="secondary-section" aria-labelledby="household-title">
    <h2 id="household-title">Households and longevity</h2>
    <div class="secondary-stats">
      ${stat('Households', '55.8', 'M', '2020 · Population Census')}
      ${stat('Average household size', '2.21', 'people', '2020 · private households')}
      ${stat('One-person households', '38', '%', '2020 · private households')}
      ${stat('Life expectancy at birth', '81.1 / 87.1', 'yrs', '2023 · men / women')}
    </div>
    ${source('2020 Population Census and health ministry life tables')}
  </section>
  <section class="secondary-section" aria-labelledby="topics-title">
    <h2 id="topics-title">Explore by topic</h2>
    <div class="topic-grid">${highlights.map(([path, label, title, description]) => `<a href="#/${path}" class="topic">
      <small>${label}</small><span class="topic-arrow">${arrow}</span><strong>${title}</strong><p>${description}</p>
    </a>`).join('')}</div>
  </section>`;
}

export function populationTrendRange(key) {
  const { rows } = indicators[key];
  return `Selected years · ${rows[0][0]}–${rows.at(-1)[0]}`;
}

export function populationTrend(key) {
  const { label, rows, unit, precision } = indicators[key];
  const [year, value] = rows.at(-1);
  return `<div class="trend-summary"><div><strong>${number(value, precision)}</strong><span>${unit}</span></div><span>${label} · ${year}</span></div>
    ${lineChart([key], { mode: 'area', peak: key === 'population' })}
    ${source(indicators[key].source)}`;
}

export function populationPage() {
  return `${pageIntro('Population', 'Track changes in Japan’s population, births, deaths and age structure.', [
    ['#/population/trend', 'Population trends'], ['#/population/age-pyramid', 'Age pyramid'], ['#/population/vital-statistics', 'Vital statistics'],
  ])}
  <div class="population-grid">
    <section class="panel" id="trend" tabindex="-1">
      <div class="panel-heading"><div><h2>Population trends</h2><p id="population-range">${populationTrendRange('population')}</p></div></div>
      <div class="segments" role="group" aria-label="Population metric">
        ${populationChoices.map(([key, label]) => `<button type="button" data-population="${key}" aria-pressed="${key === 'population'}">${label}</button>`).join('')}
      </div>
      <div id="population-plot" aria-live="polite">${populationTrend('population')}</div>
    </section>
    <section class="panel pyramid-panel" id="age-pyramid" tabindex="-1">
      ${heading('Age pyramid', 'Population by five-year age group · 2024', '<span class="unit-tag">Millions</span>')}
      <div class="legend pyramid-legend"><span><i class="legend-men"></i> Men</span><span><i class="legend-women"></i> Women</span></div>
      ${pyramidChart()}
      <details><summary>Age pyramid data</summary>
      ${table('Age pyramid data, 2024', ['Age', 'Men (M)', 'Women (M)'], agePyramid.toReversed().map(([age, men, women]) => [age, number(men, 2), number(women, 2)]))}</details>
      ${source('Age profile in this edition · see coverage note')}
    </section>
  </div>
  <section class="panel section-panel" id="vital-statistics" tabindex="-1">
    ${heading('Vital statistics', 'Births, deaths and total fertility rate · selected years, 2000–2024')}
    ${table('Vital statistics by year', ['Year', 'Births (thousands)', 'Deaths (thousands)', 'Births per woman'],
      vitalStatistics.toReversed().map(([year, births, deaths, rate]) => [year, number(births), number(deaths), number(rate, 2)]))}
    ${source('Health ministry · Vital Statistics')}
  </section>`;
}

function comparisonLegend(keys) {
  return `<div class="legend chart-legend">${keys.map((key, index) =>
    `<span><i class="series-${index}"></i>${keys.length > 1 ? (index === 0 ? 'Left: ' : 'Right: ') : ''}${indicators[key].label} · ${indicators[key].unit}</span>`).join('')}</div>`;
}

export function economyPage() {
  const [gdpYear, gdp] = latest('gdp');
  const [growthYear, growth] = latest('growth');
  const [cpiYear, cpi] = latest('cpi');
  const [labourYear, unemployment] = latest('unemployment');
  return `${pageIntro('Economy', 'Follow output, prices, work and trade in the Japanese economy.', [
    ['#/economy/output', 'Output and prices'], ['#/economy/labour', 'Labour'], ['#/economy/trade', 'Trade'],
  ])}
  <div class="snapshot economy-stats" aria-label="Economic indicators">
    ${stat('Nominal GDP', '¥' + number(gdp), 'tn', `${gdpYear} · current prices`)}
    ${stat('Real GDP growth', '+' + number(growth, 1), '%', `${growthYear} · annual change`)}
    ${stat('CPI inflation', '+' + number(cpi, 1), '%', `${cpiYear} · all items`)}
    ${stat('Unemployment', number(unemployment, 1), '%', `${labourYear} · annual average`)}
  </div>
  <div class="economy-grid" id="output" tabindex="-1">
    <section class="panel">
      ${heading('GDP and real growth', 'National accounts · selected years, 2015–2024')}
      ${comparisonLegend(['gdp', 'growth'])}
      ${lineChart(['gdp', 'growth'])}
      <details><summary>GDP and real growth data</summary>
      <div class="split-tables">${['gdp', 'growth'].map((key) => `<div><h3>${indicators[key].label}</h3>${indicatorTable(key)}</div>`).join('')}</div></details>
      ${source('Cabinet Office · National Accounts', 'economy-sources')}
    </section>
    <section class="panel">
      ${heading('Consumer price inflation', 'Annual change in the all-items CPI (%) · 2015–2024')}
      ${lineChart(['cpi'], { mode: 'bars' })}
      <details><summary>Annual CPI data</summary>${indicatorTable('cpi')}</details>
      ${source('Statistics Bureau · Consumer Price Index', 'economy-sources')}
    </section>
  </div>
  <div class="economy-grid section-panel">
    <section class="panel" id="labour" tabindex="-1">
      ${heading('Labour market', 'Unemployment rate (%) · selected years, 2015–2024')}
      ${lineChart(['unemployment'])}
      <div class="inline-stats">
        ${stat('Labour force', '69.6', 'M', '2024 · people')}
        ${stat('Employed', '67.8', 'M', '2024 · people')}
        ${stat('Employment rate', '≈80', '%', '2024 · ages 15–64')}
      </div>
      <details><summary>Annual unemployment data</summary>${indicatorTable('unemployment')}</details>
      ${source('Statistics Bureau · Labour Force Survey', 'economy-sources')}
    </section>
    <section class="panel" id="trade" tabindex="-1">
      ${heading('Merchandise trade', 'Exports and imports of goods · 2024 · trillion yen')}
      <div class="trade-chart" role="img" aria-label="Exports 107.1 trillion yen and imports 112.5 trillion yen in 2024">
        ${[['Exports', 107.1], ['Imports', 112.5]].map(([label, value]) => `<div>
          <span>${label}</span><strong>¥${number(value, 1)}tn</strong>
          <svg viewBox="0 0 120 11" preserveAspectRatio="none" aria-hidden="true"><rect class="rank-track" width="120" height="11"/><rect class="rank-bar" width="${value}" height="11"/></svg>
        </div>`).join('')}
      </div>
      ${table('Merchandise trade, 2024', ['Year', 'Exports', 'Imports', 'Balance'], [[2024, '¥107.1tn', '¥112.5tn', '−¥5.4tn']])}
      ${source('Japan Customs · Trade Statistics', 'economy-sources')}
      <div class="inline-stats trade-context">
        ${stat('GDP per person', '≈$33,800', '', '2023 · current US dollars')}
        ${stat('Gross public debt', '≈237', '%', '2024 · share of GDP')}
      </div>
      ${source('World Bank national accounts and IMF 2025 Article IV report', 'economy-sources')}
    </section>
  </div>`;
}

const regionColumns = [
  ['name', 'Prefecture', ''], ['population', 'Population', '2024 · thousands'],
  ['density', 'Density', '2024 · people/km²'], ['elderly', 'Aged 65+', '2024 · %'],
  ['households', 'Households', '2020 · count'],
];

export function regionTable(rows, sort, direction, open) {
  const headers = regionColumns.map(([key, label, unit]) =>
    `<th scope="col"${sort === key ? ` aria-sort="${direction}"` : ''}><button type="button" data-sort="${key}">
      <span>${label} <i aria-hidden="true">${sort === key ? (direction === 'ascending' ? '↑' : '↓') : '↕'}</i></span>
      ${unit ? `<small>${unit}</small>` : ''}</button></th>`).join('');
  const body = rows.map((row) => {
    const { name, population, density, elderly, households } = row;
    const expanded = open === name;
    return `<tr class="${expanded ? 'selected-prefecture' : ''}">
      <th scope="row"><button class="prefecture-name" type="button" data-prefecture="${name}" aria-expanded="${expanded}"${expanded ? ' aria-controls="prefecture-detail"' : ''}>${name} <span aria-hidden="true">${expanded ? '−' : '+'}</span></button></th>
      <td>${number(population)}</td><td>${number(density)}</td><td>${number(elderly, 1)}%</td><td>${number(households)}</td>
    </tr>${expanded ? `<tr class="prefecture-detail-row"><td colspan="5"><section class="prefecture-detail" id="prefecture-detail" aria-label="${name} details">
      <h3>${name}</h3><dl>${Object.entries(regionMetrics).map(([key, metric]) => `<div>
        <dt>${metric.label} · ${metric.year}</dt><dd>${number(row[key], metric.precision)}<small> ${metric.unit.toLowerCase()}</small></dd>
      </div>`).join('')}</dl>
      <p>Population estimates, regional indicators and the 2020 Population Census</p>
    </section></td></tr>` : ''}`;
  }).join('');
  return `<table><caption class="sr-only">Japan’s prefectures and regional indicators</caption>
    <thead><tr>${headers}</tr></thead><tbody>${body || '<tr><td colspan="5" class="no-results">No prefectures match this search.</td></tr>'}</tbody></table>`;
}

export function regionsPage() {
  const rankingOptions = ['population', 'density', 'elderly'].map((key) => [key, regionMetrics[key].label]);
  return `${pageIntro('Regions', 'Compare population, density, age and households across Japan’s 47 prefectures.', [
    ['#/regions/prefectures', 'Prefecture table'], ['#/regions/ranking', 'Top 10 ranking'],
  ])}
  <div class="regions-grid">
    <section class="panel region-panel" id="prefectures" tabindex="-1">
      ${heading('Prefecture table', 'Select a prefecture to see its figures.')}
      <div class="region-tools">
        <label class="search-field" for="prefecture-search"><span class="sr-only">Search prefectures</span>
          <svg viewBox="0 0 20 20" width="17" height="17" aria-hidden="true"><circle cx="8" cy="8" r="4.8"/><path d="m12 12 4.3 4.3"/></svg>
          <input type="search" id="prefecture-search" autocomplete="off" placeholder="Search prefectures">
        </label>
        <p class="results-count" id="region-count" aria-live="polite">47 prefectures</p>
      </div>
      <div class="table-scroll region-table" id="region-table" role="region" aria-label="Scrollable prefecture table" tabindex="0">
      ${regionTable(prefectures.toSorted((a, b) => b.population - a.population), 'population', 'descending', '')}
      </div>
      ${source('2024 regional figures and 2020 Population Census', 'region-sources')}
    </section>
    <section class="panel rank-panel" id="ranking" tabindex="-1">
      ${heading('Top 10 prefectures', 'Ranked from highest to lowest')}
      <label class="select-field" for="rank-metric"><span>Rank by</span><select id="rank-metric">${options(rankingOptions, 'population')}</select></label>
      <div id="rank-chart" aria-live="polite">${rankChart(prefectures, 'population')}</div>
    </section>
  </div>`;
}

export function explorerResults(first, second) {
  const keys = second ? [first, second] : [first];
  const { label, rows, precision, unit } = indicators[first];
  const [year, value] = rows.at(-1);
  return `<section class="panel explorer-chart">
    ${heading(second ? 'Indicator comparison' : label, second ? 'Each series uses its own labelled scale.' : `${unit} · ${rows[0][0]}–${year}`,
      second ? '' : `<div class="explorer-latest"><strong>${number(value, precision)}</strong><span>${year}</span></div>`)}
    ${comparisonLegend(keys)}
    ${lineChart(keys, { mode: second ? 'line' : 'area', peak: !second && first === 'population' })}
  </section>
  <div class="${second ? 'explorer-tables comparison-tables' : 'explorer-tables'}">${keys.map((key) => `<section class="panel">
    ${heading(indicators[key].label + ' data', 'All observations in this edition')}
    ${indicatorTable(key)}
    ${source(indicators[key].source, ['population', 'births', 'deaths', 'fertility'].includes(key) ? 'population-sources' : 'economy-sources')}
  </section>`).join('')}</div>`;
}

export function explorerPage() {
  return `${pageIntro('Data Explorer', 'Choose a national indicator, or compare two series across the same years.')}
  <div class="explorer-controls panel">
    <label class="select-field" for="indicator-first"><span>Indicator</span><select id="indicator-first">${options(indicatorOptions, 'population')}</select></label>
    <label class="check-field"><input type="checkbox" id="compare-toggle"><span>Compare indicators</span></label>
    <label class="select-field" for="indicator-second" id="comparison-field" hidden><span>Compare with</span><select id="indicator-second">${options(indicatorOptions.slice(1), 'fertility')}</select></label>
  </div>
  <div id="explorer-results" aria-live="polite">${explorerResults('population')}</div>`;
}

export function aboutPage() {
  const definitions = [
    ['Total fertility rate (TFR)', 'The number of births a woman would have over her lifetime if the age-specific fertility rates of the reference year stayed constant.'],
    ['Consumer Price Index (CPI)', 'A measure of how the price of a basket of household goods and services changes. Inflation here is the change in the annual average all-items index from the previous year.'],
    ['Population density', 'The number of residents divided by the prefecture’s area in square kilometres.'],
    ['Real GDP growth', 'The annual change in economic output after accounting for price changes. Nominal GDP measures output at the prices of the reference year.'],
    ['Unemployment rate', 'The share of the labour force without work and available for work while seeking it. The labour force includes both the employed and the unemployed.'],
  ];
  return `${pageIntro('About &amp; methods', 'Where the numbers come from, how they are presented and what the indicators mean.', [
    ['#/about/population-sources', 'Sources'], ['#/about/update-cadence', 'Update cadence'], ['#/about/definitions', 'Definitions'],
  ])}
  <div class="methods-grid">
    <div class="methods-sources">
      <section class="panel" id="population-sources" tabindex="-1">
        <h2>Population and households</h2>
        <p>The Statistics Bureau’s five-year Population Census anchors the national series. Population estimates fill the intervening years shown here. The 2025 value is the rounded census count. The 2020 household figures come from the Population Census.</p>
        <p>Age shares are rounded independently and total 100.1%. The age pyramid is an approximate profile whose age groups count 126.12 million in total. Use the separate population series for the national headcount and the age-share series for national proportions.</p>
        <p>The health ministry’s Vital Statistics count registered births and deaths. Its life tables estimate life expectancy at birth. Some years in the rounded vital series can differ from figures for a narrower nationality or residency group.</p>
      </section>
      <section class="panel" id="economy-sources" tabindex="-1">
        <h2>Economy, prices and trade</h2>
        <p>The Cabinet Office’s national accounts provide GDP in current yen and real growth. The World Bank’s national accounts series provides GDP per person in current US dollars. Gross public debt uses the IMF’s 2024 estimate from its 2025 Article IV report.</p>
        <p>The Statistics Bureau’s Consumer Price Index and Labour Force Survey supply the annual price and employment series. Japan Customs tracks the value of goods crossing the border. The trade balance shown here subtracts imports from exports.</p>
      </section>
      <section class="panel" id="region-sources" tabindex="-1">
        <h2>Prefecture comparisons</h2>
        <p>Population, density and the share aged 65 or over are rounded 2024 regional figures. Household counts come from the 2020 Population Census, as compiled in table 2–15 of the Japan Statistical Yearbook. They include both private and institutional households.</p>
      </section>
    </div>
    <aside class="methods-notes">
      <section class="panel" id="update-cadence" tabindex="-1">
        <h2>Update cadence</h2>
        <p>This edition is a fixed snapshot. The census runs every five years, while population estimates and vital statistics are published more frequently. GDP, prices, labour and trade use annual figures in this portal.</p>
        <p>Publication schedules and revisions vary by series. Use each figure’s year label when comparing topics.</p>
      </section>
      <section class="panel" id="definitions" tabindex="-1">
        <h2>Definitions</h2>
        <dl class="definitions">${definitions.map(([term, meaning]) => `<dt>${term}</dt><dd>${meaning}</dd>`).join('')}</dl>
      </section>
    </aside>
  </div>`;
}

export function missingPage() {
  return `<section class="page-intro"><h1>Page not found</h1>
    <p>Choose a topic from the navigation, or return to the overview.</p>
    <a class="text-link" href="#/">Back to the overview ${rightArrow}</a></section>`;
}
