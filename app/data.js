// National series use the displayed precision. Prefecture households are census counts.
const population = [
  [1970, 104.7], [1975, 111.9], [1980, 117.1], [1985, 121.0],
  [1990, 123.6], [1995, 125.6], [2000, 126.9], [2005, 127.8],
  [2010, 128.1], [2015, 127.1], [2020, 126.1], [2021, 125.5],
  [2022, 125.0], [2023, 124.4], [2024, 123.8], [2025, 123.0],
];

export const ageShares = [
  { label: 'Children', range: '0–14 years', value: 11.2 },
  { label: 'Working age', range: '15–64 years', value: 59.6 },
  { label: 'Older adults', range: '65 years and over', value: 29.3 },
];

export const agePyramid = [
  ['0–4', 2.55, 2.43], ['5–9', 2.72, 2.59], ['10–14', 2.85, 2.71],
  ['15–19', 2.95, 2.81], ['20–24', 3.10, 2.94], ['25–29', 3.15, 2.99],
  ['30–34', 3.20, 3.05], ['35–39', 3.42, 3.27], ['40–44', 3.80, 3.64],
  ['45–49', 4.35, 4.20], ['50–54', 4.85, 4.72], ['55–59', 4.15, 4.08],
  ['60–64', 3.80, 3.78], ['65–69', 3.85, 3.92], ['70–74', 4.35, 4.55],
  ['75–79', 3.90, 4.25], ['80–84', 2.85, 3.45], ['85–89', 1.65, 2.45],
  ['90+', 0.85, 1.95],
];

export const vitalStatistics = [
  [2000, 1191, 962, 1.36], [2005, 1063, 1084, 1.26], [2010, 1071, 1197, 1.39],
  [2015, 1006, 1290, 1.45], [2019, 865, 1381, 1.36], [2020, 841, 1373, 1.33],
  [2021, 811, 1440, 1.30], [2022, 771, 1569, 1.26], [2023, 759, 1576, 1.20],
  [2024, 686, 1605, 1.15],
];

const nominalGdp = [
  [2015, 538], [2018, 556], [2019, 561], [2020, 539],
  [2021, 554], [2022, 569], [2023, 597], [2024, 609],
];

const realGrowth = [
  [2015, 1.6], [2016, 0.8], [2017, 1.7], [2018, 0.6], [2019, 0.0],
  [2020, -4.1], [2021, 2.6], [2022, 0.9], [2023, 1.5], [2024, 0.1],
];

const cpi = [
  [2015, 0.8], [2016, -0.1], [2017, 0.5], [2018, 1.0], [2019, 0.5],
  [2020, 0.0], [2021, -0.2], [2022, 2.5], [2023, 3.2], [2024, 2.7],
];

const unemployment = [
  [2015, 3.4], [2018, 2.4], [2019, 2.4], [2020, 2.8],
  [2021, 2.8], [2022, 2.6], [2023, 2.6], [2024, 2.5],
];

export const indicators = {
  population: { label: 'Total population', unit: 'Million people', precision: 1, rows: population, source: 'Population Census and Statistics Bureau estimates' },
  births: { label: 'Births', unit: 'Thousands of births', precision: 0, rows: vitalStatistics.map(([year, births]) => [year, births]), source: 'Health ministry · Vital Statistics' },
  deaths: { label: 'Deaths', unit: 'Thousands of deaths', precision: 0, rows: vitalStatistics.map(([year, , deaths]) => [year, deaths]), source: 'Health ministry · Vital Statistics' },
  fertility: { label: 'Total fertility rate', unit: 'Births per woman', precision: 2, rows: vitalStatistics.map(([year, , , fertility]) => [year, fertility]), source: 'Health ministry · Vital Statistics' },
  gdp: { label: 'Nominal GDP', unit: 'Trillion yen', precision: 0, rows: nominalGdp, source: 'Cabinet Office · National Accounts' },
  growth: { label: 'Real GDP growth', unit: 'Annual change (%)', precision: 1, rows: realGrowth, source: 'Cabinet Office · National Accounts' },
  cpi: { label: 'CPI inflation', unit: 'Annual change (%)', precision: 1, rows: cpi, source: 'Statistics Bureau · Consumer Price Index' },
  unemployment: { label: 'Unemployment rate', unit: 'Share of labour force (%)', precision: 1, rows: unemployment, source: 'Statistics Bureau · Labour Force Survey' },
};

export const prefectures = [
  ['Hokkaido', 5092, 65, 33.2, 2476846],
  ['Aomori', 1187, 123, 35.9, 511526],
  ['Iwate', 1152, 75, 36.4, 492436],
  ['Miyagi', 2264, 311, 30.5, 982523],
  ['Akita', 914, 79, 39.1, 385187],
  ['Yamagata', 1016, 109, 36.8, 398015],
  ['Fukushima', 1767, 128, 34.3, 742911],
  ['Ibaraki', 2810, 461, 31.0, 1184133],
  ['Tochigi', 1900, 297, 31.3, 796923],
  ['Gunma', 1909, 300, 32.2, 805252],
  ['Saitama', 7346, 1932, 27.3, 3162743],
  ['Chiba', 6280, 1218, 28.9, 2773840],
  ['Tokyo', 14178, 6473, 23.5, 7227180],
  ['Kanagawa', 9234, 3823, 26.4, 4223706],
  ['Niigata', 2137, 170, 35.4, 864750],
  ['Toyama', 1009, 237, 34.9, 403989],
  ['Ishikawa', 1109, 265, 33.0, 469910],
  ['Fukui', 745, 178, 33.8, 291662],
  ['Yamanashi', 795, 178, 34.0, 338853],
  ['Nagano', 2004, 148, 34.6, 832097],
  ['Gifu', 1932, 182, 33.4, 780730],
  ['Shizuoka', 3555, 457, 32.0, 1483472],
  ['Aichi', 7480, 1447, 26.6, 3238301],
  ['Mie', 1744, 302, 32.3, 742598],
  ['Shiga', 1410, 352, 28.3, 571374],
  ['Kyoto', 2538, 551, 30.9, 1190527],
  ['Osaka', 8781, 4613, 28.2, 4135879],
  ['Hyogo', 5370, 640, 31.2, 2402484],
  ['Nara', 1303, 353, 33.6, 544981],
  ['Wakayama', 892, 189, 36.2, 394483],
  ['Tottori', 534, 152, 35.5, 219742],
  ['Shimane', 657, 98, 36.9, 269892],
  ['Okayama', 1861, 262, 32.6, 801409],
  ['Hiroshima', 2759, 326, 31.6, 1243527],
  ['Yamaguchi', 1308, 214, 36.6, 598824],
  ['Tokushima', 695, 168, 36.4, 308210],
  ['Kagawa', 932, 497, 34.5, 406985],
  ['Ehime', 1298, 227, 35.9, 601402],
  ['Kochi', 666, 94, 38.3, 315272],
  ['Fukuoka', 5104, 1025, 29.5, 2323325],
  ['Saga', 801, 329, 32.9, 312680],
  ['Nagasaki', 1279, 310, 35.2, 558230],
  ['Kumamoto', 1718, 232, 33.5, 719154],
  ['Oita', 1106, 175, 35.8, 489249],
  ['Miyazaki', 1052, 136, 35.0, 470055],
  ['Kagoshima', 1559, 170, 34.6, 728179],
  ['Okinawa', 1468, 644, 24.6, 614708],
].map(([name, population, density, elderly, households]) => ({ name, population, density, elderly, households }));

export const regionMetrics = {
  population: { label: 'Population', unit: 'Thousand people', year: 2024, precision: 0 },
  density: { label: 'Density', unit: 'People per km²', year: 2024, precision: 0 },
  elderly: { label: 'Aged 65+', unit: 'Share of residents (%)', year: 2024, precision: 1 },
  households: { label: 'Households', unit: 'Household count', year: 2020, precision: 0 },
};

export const number = (value, precision = 0) => value.toLocaleString('en', {
  minimumFractionDigits: precision,
  maximumFractionDigits: precision,
});

export function latest(key) {
  return indicators[key].rows.at(-1);
}
