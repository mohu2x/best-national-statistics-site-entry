import { indicators, prefectures } from './data.js';
import { rankChart, updateCharts } from './charts.js';
import {
  aboutPage, economyPage, explorerPage, explorerResults, missingPage, overview,
  populationPage, populationTrend, populationTrendRange, regionsPage, regionTable,
} from './views.js';

const main = document.querySelector('#main');
const navigation = [...document.querySelectorAll('.navigation a')];
const routes = {
  '': { title: 'Overview', view: overview, sections: [] },
  population: { title: 'Population', view: populationPage, sections: ['trend', 'age-pyramid', 'vital-statistics'] },
  economy: { title: 'Economy', view: economyPage, sections: ['output', 'labour', 'trade'] },
  regions: { title: 'Regions', view: regionsPage, sections: ['prefectures', 'ranking'] },
  explorer: { title: 'Data Explorer', view: explorerPage, sections: [] },
  about: { title: 'About & methods', view: aboutPage, sections: ['population-sources', 'economy-sources', 'region-sources', 'update-cadence', 'definitions'] },
};

let openRoute = null;
let regionState;

function refreshRegionTable(focusSelector) {
  const { search, sort, direction, selected } = regionState;
  const filtered = prefectures.filter(({ name }) => name.toLowerCase().includes(search));
  const factor = direction === 'ascending' ? 1 : -1;
  const sorted = filtered.sort((a, b) => {
    const comparison = sort === 'name' ? a.name.localeCompare(b.name) : a[sort] - b[sort];
    return factor * comparison || a.name.localeCompare(b.name);
  });
  const table = document.querySelector('#region-table');
  table.innerHTML = regionTable(sorted, sort, direction, selected);
  if (focusSelector) table.querySelector(focusSelector)?.focus({ preventScroll: true });
  const count = document.querySelector('#region-count');
  count.textContent = search ? `${sorted.length} of ${prefectures.length} prefectures` : `${prefectures.length} prefectures`;
}

function refreshExplorer() {
  const first = document.querySelector('#indicator-first').value;
  const comparing = document.querySelector('#compare-toggle').checked;
  const second = document.querySelector('#indicator-second');
  const preferred = second.value;
  second.replaceChildren(...Object.entries(indicators)
    .filter(([key]) => key !== first).map(([key, { label }]) => new Option(label, key)));
  if (preferred !== first && Object.hasOwn(indicators, preferred)) second.value = preferred;
  document.querySelector('#comparison-field').hidden = !comparing;
  document.querySelector('#explorer-results').innerHTML = explorerResults(first, comparing ? second.value : '');
  updateCharts();
}

function showPage() {
  const hash = location.hash || '#/';
  const path = /^#\/([^/]*)(?:\/([^/]+))?$/.exec(hash);
  const [, name, section] = path ?? [];
  const route = Object.hasOwn(routes, name) ? routes[name] : null;
  const valid = route && (!section || route.sections.includes(section));
  const key = valid ? name : null;
  if (openRoute !== key || !main.firstElementChild) {
    openRoute = key;
    main.innerHTML = valid ? route.view() : missingPage();
    document.title = key === '' ? 'Japan in Numbers — National Statistics Portal'
      : `${valid ? route.title : 'Page not found'} | Japan in Numbers`;
    navigation.forEach((link) => {
      if (valid && link.getAttribute('href') === `#/${name}`) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });
    if (name === 'regions') regionState = { search: '', sort: 'population', direction: 'descending', selected: '' };
    updateCharts();
  }
  if (valid && section) {
    const target = document.getElementById(section);
    target.focus({ preventScroll: true });
    target.scrollIntoView({ block: 'start' });
  } else {
    if (window.__shotReady) main.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }
  window.__shotReady = true;
}

document.querySelector('.skip-link').addEventListener('click', (event) => {
  event.preventDefault();
  main.focus();
});

document.addEventListener('click', (event) => {
  const link = event.target.closest('a[href]');
  if (link?.getAttribute('href') === location.hash && location.hash.split('/').length > 2) {
    event.preventDefault();
    showPage();
  }
});

main.addEventListener('click', (event) => {
  const button = event.target.closest('button');
  if (!button) return;
  const { population, sort, prefecture } = button.dataset;
  if (population) {
    main.querySelectorAll('[data-population]').forEach((choice) => {
      choice.setAttribute('aria-pressed', String(choice === button));
    });
    document.querySelector('#population-range').textContent = populationTrendRange(population);
    document.querySelector('#population-plot').innerHTML = populationTrend(population);
    updateCharts();
  }
  if (sort) {
    if (regionState.sort === sort) {
      regionState.direction = regionState.direction === 'ascending' ? 'descending' : 'ascending';
    } else {
      regionState.direction = sort === 'name' ? 'ascending' : 'descending';
    }
    regionState.sort = sort;
    refreshRegionTable(`[data-sort="${sort}"]`);
  }
  if (prefecture) {
    regionState.selected = regionState.selected === prefecture ? '' : prefecture;
    refreshRegionTable(`[data-prefecture="${prefecture}"]`);
  }
});

main.addEventListener('input', (event) => {
  if (event.target.id === 'prefecture-search') {
    regionState.search = event.target.value.trim().toLowerCase();
    refreshRegionTable();
  }
});

main.addEventListener('change', (event) => {
  const { id, value } = event.target;
  if (id === 'rank-metric') document.querySelector('#rank-chart').innerHTML = rankChart(prefectures, value);
  if (['indicator-first', 'indicator-second', 'compare-toggle'].includes(id)) refreshExplorer();
});

window.addEventListener('hashchange', showPage);
showPage();
