/* =====================================================
   আবহাওয়া অ্যাপ – মূল জাভাস্ক্রিপ্ট
   এপিআই: Open-Meteo (বিনামূল্যে, API key লাগে না)
   ===================================================== */
'use strict';

/* ---------- ১. বহুভাষা টেক্সট (বাংলা ও ইংরেজি) ---------- */
const I18N = {
  bn: {
    brand: 'আবহাওয়া', searchPh: 'শহর খুঁজুন…', search: 'খুঁজুন',
    feels: 'অনুভূত তাপমাত্রা', humidity: 'আর্দ্রতা', wind: 'বাতাসের গতি', rain: 'বৃষ্টির সম্ভাবনা',
    hourly: 'আগামী ২৪ ঘণ্টা', daily: '৭ দিনের পূর্বাভাস',
    tTemp: 'তাপমাত্রা', tRain: 'বৃষ্টি', tHum: 'আর্দ্রতা', tWind: 'বাতাস',
    source: 'তথ্যসূত্র: Open-Meteo (ECMWF, DWD, NOAA ইত্যাদি জাতীয় আবহাওয়া সংস্থার মডেল)',
    loading: 'আবহাওয়ার তথ্য আনা হচ্ছে…', notFound: 'এই নামে কোনো শহর পাওয়া যায়নি। অন্য নাম লিখে চেষ্টা করুন।',
    fail: 'তথ্য আনা যায়নি। ইন্টারনেট সংযোগ দেখে আবার চেষ্টা করুন।',
    today: 'আজ', kmh: 'কিমি/ঘণ্টা', other: 'EN', locale: 'bn-BD', title: 'আবহাওয়া | Weather',
    codes: { 0: 'পরিষ্কার আকাশ', 1: 'প্রায় পরিষ্কার', 2: 'আংশিক মেঘলা', 3: 'মেঘলা', 45: 'কুয়াশা', 48: 'ঘন কুয়াশা',
      51: 'হালকা গুঁড়িগুঁড়ি বৃষ্টি', 53: 'গুঁড়িগুঁড়ি বৃষ্টি', 55: 'ঘন গুঁড়িগুঁড়ি বৃষ্টি', 61: 'হালকা বৃষ্টি', 63: 'মাঝারি বৃষ্টি',
      65: 'ভারী বৃষ্টি', 71: 'হালকা তুষারপাত', 73: 'তুষারপাত', 75: 'ভারী তুষারপাত', 80: 'হালকা বৃষ্টির ঝাপটা',
      81: 'বৃষ্টির ঝাপটা', 82: 'প্রবল বৃষ্টির ঝাপটা', 95: 'বজ্রসহ বৃষ্টি', 96: 'শিলাবৃষ্টিসহ বজ্রপাত', 99: 'প্রবল শিলাবৃষ্টি' }
  },
  en: {
    brand: 'Weather', searchPh: 'Search city…', search: 'Search',
    feels: 'Feels like', humidity: 'Humidity', wind: 'Wind speed', rain: 'Chance of rain',
    hourly: 'Next 24 hours', daily: '7-day forecast',
    tTemp: 'Temp', tRain: 'Rain', tHum: 'Humidity', tWind: 'Wind',
    source: 'Data: Open-Meteo (models from ECMWF, DWD, NOAA and other national weather services)',
    loading: 'Loading weather data…', notFound: 'No city found with that name. Try another spelling.',
    fail: 'Could not load data. Check your connection and try again.',
    today: 'Today', kmh: 'km/h', other: 'বাং', locale: 'en-US', title: 'Weather | আবহাওয়া',
    codes: { 0: 'Clear sky', 1: 'Mostly clear', 2: 'Partly cloudy', 3: 'Overcast', 45: 'Fog', 48: 'Rime fog',
      51: 'Light drizzle', 53: 'Drizzle', 55: 'Heavy drizzle', 61: 'Light rain', 63: 'Moderate rain', 65: 'Heavy rain',
      71: 'Light snow', 73: 'Snow', 75: 'Heavy snow', 80: 'Light showers', 81: 'Showers', 82: 'Violent showers',
      95: 'Thunderstorm', 96: 'Thunderstorm with hail', 99: 'Severe hail storm' }
  }
};

/* ---------- ২. আবহাওয়া কোড → আইকন ও আকাশের রং ---------- */
function iconFor(code, isDay) {
  if (code === 0) return isDay ? '☀️' : '🌙';
  if (code <= 2) return isDay ? '⛅' : '☁️';
  if (code === 3) return '☁️';
  if (code <= 48) return '🌫️';
  if (code <= 55) return '🌦️';
  if (code <= 65 || (code >= 80 && code <= 82)) return '🌧️';
  if (code <= 77) return '❄️';
  return '⛈️';
}
function skyFor(code, isDay) {
  if (code >= 95) return ['#4b4f7a', '#1c1d3a'];
  if ((code >= 51 && code <= 65) || (code >= 80 && code <= 82)) return ['#4f7f9c', '#1f3d52'];
  if (code === 3 || code === 45 || code === 48) return ['#7f93a3', '#3c4b58'];
  return isDay ? ['#1e90d6', '#0f3d5e'] : ['#243b6b', '#0a1328'];
}
/* কোডের কাছাকাছি বর্ণনা খোঁজা (যেমন ৬৭ থাকলে ৬৫ এর বর্ণনা) */
function describe(code) {
  const c = I18N[state.lang].codes;
  const keys = Object.keys(c).map(Number).sort((a, b) => a - b);
  let best = keys[0];
  keys.forEach(k => { if (k <= code) best = k; });
  return c[best];
}

/* ---------- ৩. অ্যাপের অবস্থা (state) ---------- */
const state = {
  lang: 'en',
  unit: localStorage.getItem('unit') || 'C',
  place: null,       // { name, lat, lon }
  data: null,        // এপিআই থেকে পাওয়া তথ্য
  metric: 'temp',
  chart: null
};
const $ = id => document.getElementById(id);

/* ---------- ৪. সংখ্যা ও তাপমাত্রা ফরম্যাট ---------- */
/* বাংলা ভাষায় সংখ্যা বাংলা অঙ্কে দেখাবে */
const num = (n, d = 0) => Number(n).toLocaleString(I18N[state.lang].locale, { maximumFractionDigits: d });
/* সেলসিয়াস থেকে ফারেনহাইটে রূপান্তর */
const conv = c => state.unit === 'F' ? c * 9 / 5 + 32 : c;
const tempStr = c => num(conv(c)) + '°';

/* ---------- ৫. ভাষা প্রয়োগ ---------- */
function applyLang(lang) {
  state.lang = lang;
  const t = I18N[lang];
  document.documentElement.lang = lang;
  document.title = t.title;
  document.querySelectorAll('[data-i18n]').forEach(el => el.textContent = t[el.dataset.i18n]);
  document.querySelectorAll('[data-i18n-ph]').forEach(el => el.placeholder = t[el.dataset.i18nPh]);
  document.querySelectorAll('[data-i18n-title]').forEach(el => el.title = t[el.dataset.i18nTitle]);
  $('langBtn').textContent = t.other;
  $('year').textContent = num(new Date().getFullYear());
  if (state.data) render();
}

/* ---------- ৬. ভূ-অবস্থান ও স্বয়ংক্রিয় ভাষা নির্ধারণ ---------- */
/* ব্রাউজারের টাইমজোন দিয়ে দ্রুত অনুমান (লোকেশন অনুমতি না দিলেও কাজ করে) */
function guessLangFromTimezone() {
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
  return tz === 'Asia/Dhaka' ? 'bn' : 'en';
}
/* স্থানাঙ্ক থেকে দেশ বের করা (BigDataCloud – কী ছাড়া ফ্রি) */
async function countryFromCoords(lat, lon) {
  try {
    const r = await fetch(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=en`);
    const j = await r.json();
    return { code: j.countryCode, city: j.city || j.locality || j.principalSubdivision };
  } catch { return null; }
}
/* ব্যবহারকারীর অবস্থান নেওয়া; না পেলে null */
function getPosition() {
  return new Promise(res => {
    if (!navigator.geolocation) return res(null);
    navigator.geolocation.getCurrentPosition(
      p => res({ lat: p.coords.latitude, lon: p.coords.longitude }),
      () => res(null), { timeout: 8000, maximumAge: 600000 });
  });
}

/* ---------- ৭. এপিআই কল ---------- */
/* শহরের নাম থেকে স্থানাঙ্ক খোঁজা */
async function searchCities(q) {
  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=5&language=${state.lang}`;
  const r = await fetch(url);
  const j = await r.json();
  return j.results || [];
}
/* আবহাওয়ার তথ্য আনা (সবসময় সেলসিয়াসে আনি, ফারেনহাইট ক্লায়েন্টে হিসাব হয়) */
async function loadWeather() {
  const { lat, lon } = state.place;
  setStatus(I18N[state.lang].loading);
  $('content').hidden = true;
  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}` +
      `&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m,wind_direction_10m,is_day` +
      `&hourly=temperature_2m,precipitation_probability,relative_humidity_2m,wind_speed_10m` +
      `&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max` +
      `&timezone=auto&forecast_days=7`;
    const r = await fetch(url);
    if (!r.ok) throw new Error('http');
    state.data = await r.json();
    setStatus('');
    $('content').hidden = false;
    render();
  } catch {
    setStatus(I18N[state.lang].fail, true);
  }
}
function setStatus(msg, isError = false) {
  const el = $('status');
  el.textContent = msg; el.hidden = !msg; el.classList.toggle('error', isError);
}

/* ---------- ৮. পেজে তথ্য দেখানো ---------- */
function render() {
  const d = state.data, c = d.current, t = I18N[state.lang];
  /* বর্তমান ঘণ্টার সূচক খোঁজা, যাতে আগামী ২৪ ঘণ্টা দেখানো যায় */
  const start = Math.max(0, d.hourly.time.findIndex(x => x >= c.time.slice(0, 13) + ':00'));
  const rainNow = d.hourly.precipitation_probability[start] ?? 0;

  $('place').textContent = state.place.name;
  $('dateLine').textContent = new Date(c.time).toLocaleDateString(t.locale, { weekday: 'long', day: 'numeric', month: 'long' });
  $('condition').textContent = describe(c.weather_code);
  $('icon').textContent = iconFor(c.weather_code, c.is_day);
  $('temp').textContent = tempStr(c.temperature_2m) + state.unit;
  const [a, b] = skyFor(c.weather_code, c.is_day);
  $('hero').style.setProperty('--sky-a', a); $('hero').style.setProperty('--sky-b', b);

  /* কার্ড */
  $('feelsVal').textContent = tempStr(c.apparent_temperature) + state.unit;
  $('humVal').textContent = num(c.relative_humidity_2m) + '%';
  $('humBar').style.width = c.relative_humidity_2m + '%';
  $('windVal').textContent = num(c.wind_speed_10m) + ' ' + t.kmh;
  $('windArrow').style.transform = `rotate(${c.wind_direction_10m + 180}deg)`; // বাতাস যেদিকে যাচ্ছে
  $('rainVal').textContent = num(rainNow) + '%';
  $('rainBar').style.width = rainNow + '%';

  /* ৭ দিনের কার্ড */
  $('daily').innerHTML = d.daily.time.map((day, i) => {
    const name = i === 0 ? t.today : new Date(day).toLocaleDateString(t.locale, { weekday: 'short' });
    return `<div class="day"><b>${name}</b><div class="di">${iconFor(d.daily.weather_code[i], 1)}</div>
      <span class="hi">${tempStr(d.daily.temperature_2m_max[i])}</span>
      <span class="lo">${tempStr(d.daily.temperature_2m_min[i])}</span>
      <div class="rn">💧 ${num(d.daily.precipitation_probability_max[i] ?? 0)}%</div></div>`;
  }).join('');

  drawChart(start);
}

/* ---------- ৯. ইন্টারেক্টিভ গ্রাফ (Chart.js) ---------- */
function drawChart(start) {
  const h = state.data.hourly, t = I18N[state.lang];
  const range = k => h[k].slice(start, start + 24);
  const labels = h.time.slice(start, start + 24).map(x => new Date(x).toLocaleTimeString(t.locale, { hour: 'numeric' }));
  /* প্রতিটি ট্যাবের জন্য ডেটা, রং ও চার্টের ধরন */
  const cfg = {
    temp: { data: range('temperature_2m').map(conv), label: t.tTemp + ' °' + state.unit, color: '#e8743b', type: 'line' },
    rain: { data: range('precipitation_probability'), label: t.tRain + ' %', color: '#2a5bd7', type: 'bar' },
    hum:  { data: range('relative_humidity_2m'), label: t.tHum + ' %', color: '#0e9f8e', type: 'line' },
    wind: { data: range('wind_speed_10m'), label: t.tWind + ' ' + t.kmh, color: '#7c5cd6', type: 'line' }
  }[state.metric];

  if (state.chart) state.chart.destroy();
  const dark = matchMedia('(prefers-color-scheme: dark)').matches;
  const grid = dark ? '#22394a' : '#e1eaf0', txt = dark ? '#93a9b8' : '#5b7080';
  state.chart = new Chart($('chart'), {
    type: cfg.type,
    data: { labels, datasets: [{
      label: cfg.label, data: cfg.data, borderColor: cfg.color, backgroundColor: cfg.color + (cfg.type === 'bar' ? 'cc' : '33'),
      fill: cfg.type === 'line', tension: .4, pointRadius: 2, pointHoverRadius: 6, borderRadius: 6
    }] },
    options: {
      responsive: true, maintainAspectRatio: false,
      interaction: { mode: 'index', intersect: false },   // হোভার/টাচে মান দেখায়
      plugins: { legend: { display: false } },
      scales: {
        x: { grid: { display: false }, ticks: { color: txt, maxTicksLimit: 8 } },
        y: { grid: { color: grid }, ticks: { color: txt }, beginAtZero: state.metric !== 'temp',
             suggestedMax: (state.metric === 'rain' || state.metric === 'hum') ? 100 : undefined }
      }
    }
  });
}

/* ---------- ১০. সার্চ ও সাজেশন ---------- */
let timer;
$('searchInput').addEventListener('input', e => {
  clearTimeout(timer);                                  // প্রতি অক্ষরে নয়, থামলে খুঁজবে
  const q = e.target.value.trim();
  if (q.length < 2) return ($('suggestions').hidden = true);
  timer = setTimeout(async () => {
    try { showSuggestions(await searchCities(q)); } catch { /* উপেক্ষা */ }
  }, 300);
});
function showSuggestions(list) {
  const ul = $('suggestions');
  ul.innerHTML = '';
  list.forEach(c => {
    const li = document.createElement('li');
    li.innerHTML = `${c.name} <small>${[c.admin1, c.country].filter(Boolean).join(', ')}</small>`;
    li.tabIndex = 0;
    const pick = () => choosePlace({ name: c.name, lat: c.latitude, lon: c.longitude });
    li.addEventListener('click', pick);
    li.addEventListener('keydown', e => e.key === 'Enter' && pick());
    ul.appendChild(li);
  });
  ul.hidden = !list.length;
}
function choosePlace(p) {
  state.place = p;
  $('suggestions').hidden = true;
  $('searchInput').value = '';
  loadWeather();
}
/* সাবমিট করলে প্রথম ফলাফল নেওয়া হয় */
$('searchForm').addEventListener('submit', async e => {
  e.preventDefault();
  const q = $('searchInput').value.trim();
  if (!q) return;
  try {
    const r = await searchCities(q);
    if (!r.length) return setStatus(I18N[state.lang].notFound, true);
    choosePlace({ name: r[0].name, lat: r[0].latitude, lon: r[0].longitude });
  } catch { setStatus(I18N[state.lang].fail, true); }
});
document.addEventListener('click', e => { if (!e.target.closest('.search')) $('suggestions').hidden = true; });

/* ---------- ১১. বাটনের ইভেন্ট ---------- */
/* একক পরিবর্তন: °C ↔ °F (পছন্দ মনে রাখে) */
function setUnit(u) {
  state.unit = u; localStorage.setItem('unit', u);
  $('unitC').classList.toggle('active', u === 'C'); $('unitC').setAttribute('aria-pressed', u === 'C');
  $('unitF').classList.toggle('active', u === 'F'); $('unitF').setAttribute('aria-pressed', u === 'F');
  if (state.data) render();
}
$('unitC').onclick = () => setUnit('C');
$('unitF').onclick = () => setUnit('F');
/* ভাষা বাটন: ব্যবহারকারী নিজে বদলালে সেটিই সংরক্ষিত থাকে */
$('langBtn').onclick = () => {
  const next = state.lang === 'bn' ? 'en' : 'bn';
  localStorage.setItem('lang', next);
  applyLang(next);
};
/* গ্রাফের ট্যাব */
document.querySelectorAll('.tab').forEach(b => b.onclick = () => {
  document.querySelectorAll('.tab').forEach(x => x.classList.remove('active'));
  b.classList.add('active'); state.metric = b.dataset.metric;
  if (state.data) render();
});

/* ---------- ১২. অ্যাপ চালু ---------- */
async function init() {
  setUnit(state.unit);
  const saved = localStorage.getItem('lang');
  applyLang(saved || guessLangFromTimezone());          // আগে টাইমজোন দিয়ে দ্রুত ভাষা ঠিক করি
  setStatus(I18N[state.lang].loading);

  const pos = await getPosition();
  if (pos) {
    const geo = await countryFromCoords(pos.lat, pos.lon);
    /* ব্যবহারকারী আগে নিজে ভাষা বেছে না থাকলে দেশ অনুযায়ী ভাষা: BD → বাংলা, অন্য → ইংরেজি */
    if (!saved && geo && geo.code) applyLang(geo.code === 'BD' ? 'bn' : 'en');
    state.place = { name: (geo && geo.city) || (state.lang === 'bn' ? 'আপনার অবস্থান' : 'Your location'), lat: pos.lat, lon: pos.lon };
  } else {
    /* অনুমতি না পেলে ডিফল্ট শহর: ঢাকা */
    state.place = { name: state.lang === 'bn' ? 'ঢাকা' : 'Dhaka', lat: 23.8103, lon: 90.4125 };
  }
  loadWeather();
}
init();
