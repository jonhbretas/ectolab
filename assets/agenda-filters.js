const byId = id => document.getElementById(id);
const all = selector => [...document.querySelectorAll(selector)];
const year = byId('year');
const month = byId('periodMonth');
const category = byId('category');
const city = byId('city');
const search = byId('search');
const free = byId('freeOnly');
const streams = all('[data-stream]');
const blocks = all('.month-block');
const months = ['jan','fev','mar','abr','mai','jun','jul','ago','set','out','nov','dez'];
const groups = ['oficina','dinamica'];
const normalize = text => text.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().trim();
const events = all('.agenda-row').map(row => ({
  row,
  year: row.closest('.month-block').dataset.year,
  month: row.dataset.month,
  category: row.dataset.cat,
  city: row.dataset.cat === 'dinamica' ? row.querySelector('.agenda-row__meta span').textContent.trim() : '',
  group: groups.includes(row.dataset.cat) ? row.dataset.cat : 'cursos',
  free: !!row.querySelector('.price.free'),
  text: normalize(row.textContent + (row.dataset.cat === 'dinamica' ? ' Dinâmica Interassistencial de Paracirurgia' : '')),
}));
const years = [...new Set(events.map(e => e.year))].sort();
const params = new URLSearchParams(location.search);
const focusSlug = params.get('focus')?.replace('-dip-dinamica-interassistencial-de-paracirurgia', '-dip');
// Antes da escala nacional, os links de Porto Alegre não incluíam a cidade.
const target = events.find(e => e.row.dataset.slug === focusSlug)
  || events.find(e => e.row.dataset.slug === focusSlug + '-porto-alegre');
let group = target?.group || params.get('grupo') || 'cursos';

for (const y of years) year.add(new Option(y,y));
const cities = [...new Set(events.map(e => e.city).filter(Boolean))].sort((a,b) => a.localeCompare(b,'pt-BR'));
for (const name of cities) city.add(new Option(name,name));
for (const [index, key] of ['all', ...months].entries()) {
  const button = document.createElement('button');
  if (index) {
    const label = new Date(2000,index-1,1).toLocaleString('pt-BR',{month:'long'});
    const full = label[0].toUpperCase()+label.slice(1);
    month.add(new Option(full,key));
    button.textContent = full.slice(0,3);
    button.setAttribute('aria-label',full);
  } else button.textContent = 'Ano todo';
  button.value = key;
  button.onclick = () => { month.value = key; apply(true); };
  byId('months').append(button);
}

function clearFilters() {
  month.value = category.value = 'all';
  city.value = '';
  search.value = '';
  free.checked = false;
}

function updateURL() {
  const url = new URL(location.href);
  url.searchParams.delete('focus');
  const filters = {grupo:group, ano:year.value, mes:month.value, categoria:category.value,
    cidade:city.value, busca:search.value.trim(), gratis:free.checked ? '1' : ''};
  for (const [key,value] of Object.entries(filters)) {
    if (!value || value === 'all') url.searchParams.delete(key);
    else url.searchParams.set(key,value);
  }
  history.replaceState(null,'',url);
}

function apply(navigate = false) {
  const period = events.filter(e => e.year === year.value);
  const inGroup = (e,key) => key === 'tudo' || e.group === key;
  if (!period.some(e => inGroup(e,group))) group = 'tudo';
  for (const btn of streams) {
    const key = btn.dataset.stream;
    const count = period.filter(e => inGroup(e,key)).length;
    btn.querySelector('span').textContent = count;
    btn.disabled = !count;
    btn.setAttribute('aria-pressed',key === group);
  }
  const pool = period.filter(e => inGroup(e,group));
  for (const btn of highlights) {
    btn.hidden = new Date(btn.dataset.enddate + 'T00:00:00') < today ||
      !pool.some(e => e.row.dataset.slug === btn.dataset.slug);
  }
  document.querySelector('.destaques').hidden = highlights.every(btn => btn.hidden);
  for (const option of category.options) {
    option.hidden = option.value !== 'all' && !pool.some(e => e.category === option.value);
  }
  if (!category.value || category.selectedOptions[0].hidden) category.value='all';
  byId('categoryRow').hidden = groups.includes(group);
  const isDip = group === 'dinamica' || category.value === 'dinamica';
  byId('cityRow').hidden = !isDip;
  for (const option of city.options) {
    option.hidden = !!option.value && !pool.some(e => e.city === option.value);
  }
  if (!isDip || !city.value || city.selectedOptions[0].hidden) city.value = '';
  const words = normalize(search.value).split(/\s+/);
  const matches = e => words.every(word => e.text.includes(word));
  const filtered = pool.filter(e =>
    (category.value === 'all' || category.value === e.category) &&
    (!city.value || city.value === e.city) &&
    (!free.checked || e.free) && matches(e));
  for (const [index,option] of [...month.options].entries()) {
    const btn = byId('months').children[index];
    const available = filtered.some(e => e.month === option.value);
    btn.disabled = option.disabled = index > 0 && !available && option.value !== month.value;
    btn.setAttribute('aria-pressed',option.value === month.value);
  }
  const visible = new Set(filtered.filter(e => month.value === 'all' || month.value === e.month));
  for (const event of events) event.row.hidden = !visible.has(event);
  const countText = n => n + (n === 1 ? ' atividade' : ' atividades');
  for (const block of blocks) {
    const n = block.querySelectorAll('.agenda-row:not([hidden])').length;
    block.hidden = n === 0;
    block.querySelector('.mcount').textContent = countText(n);
  }
  byId('dipNote').hidden = !isDip;
  byId('visCount').textContent = countText(visible.size);
  byId('exportSelection').textContent = year.value + ' · ' + month.selectedOptions[0].text + ' · ' + countText(visible.size);
  byId('download').disabled = !visible.size;
  byId('emptyState').hidden = !!visible.size;
  if (!visible.size) {
    const elsewhere = search.value.trim() && period.filter(matches).length;
    byId('emptyReset').dataset.keepSearch = String(Boolean(elsewhere));
    byId('emptyHint').textContent = elsewhere
      ? countText(elsewhere) + ' em ' + year.value + ' para essa busca sem os filtros atuais.'
      : 'Tente outro termo ou consulte a programação do ano inteiro.';
    byId('emptyReset').textContent = elsewhere ? 'Mostrar resultados' : 'Ver todas as atividades';
  }
  byId('resetBtn').hidden = !city.value && !search.value && !free.checked && month.value === 'all' && category.value === 'all';
  if (navigate) {
    updateURL();
    if (byId('agenda').getBoundingClientRect().top < 0) byId('controls').scrollIntoView();
  }
}

streams.forEach(btn => btn.onclick = () => {
  group = btn.dataset.stream;
  category.value = 'all';
  apply(true);
});
year.onchange = () => { clearFilters(); apply(true); };
month.onchange = category.onchange = city.onchange = free.onchange = () => apply(true);
search.oninput = () => apply(true);
byId('resetBtn').onclick = () => { clearFilters(); apply(true); };
byId('emptyReset').onclick = () => {
  const term = search.value;
  const keepSearch = byId('emptyReset').dataset.keepSearch === 'true';
  group = 'tudo';
  clearFilters();
  if (keepSearch) search.value = term;
  apply(true);
};
byId('download').onclick = () => byId('exportDialog').showModal();

function showEvent(event) {
  if (!event) return;
  clearFilters();
  year.value = event.year;
  group = event.group;
  apply();
  const row = event.row;
  row.classList.add('is-focus');
  row.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
  row.focus({preventScroll:true});
  setTimeout(() => row.classList.remove('is-focus'),4000);
}

const today = new Date();
today.setHours(0,0,0,0);
const highlights = all('.feat');
for (const btn of highlights) {
  btn.onclick = () => {
    showEvent(events.find(e => e.row.dataset.slug === btn.dataset.slug));
    updateURL();
  };
}
year.value = target?.year || (years.includes(params.get('ano')) ? params.get('ano') : years[0]);
month.value = months.includes(params.get('mes')) ? params.get('mes') : 'all';
category.value = params.get('categoria') || 'all';
city.value = params.get('cidade') || '';
search.value = params.get('busca') || '';
free.checked = params.get('gratis') === '1';
apply();
if (target) window.addEventListener('load', () => showEvent(target));

function shortcut() {
  const box = byId('agenda').getBoundingClientRect();
  byId('backFilters').hidden = box.top > 0 || box.bottom < innerHeight / 2;
}
window.addEventListener('scroll', shortcut, {passive:true});
shortcut();

// Linhas do cabeçalho inspiradas na dupla hélice da marca.
for (let i=0; i<38; i++) {
  const line = document.createElementNS('http://www.w3.org/2000/svg','path');
  line.setAttribute('d', 'M0 '+(98+i*4)+' C315 '+(475-i*7)+' 482 '+(-170+i*6)+' 880 '+(48+i*5));
  byId('threads').append(line);
}
