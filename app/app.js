// DealBeacon — render, search, filter, sort and hash routing.
// All state lives in the URL hash so every view (full grid, sorted grid,
// category, deal detail) is a plain link a screenshot can open.
import { DEALS, CHECKED, DEAL_COUNT_NOTE, SOURCES } from './deals.js';
import { renderCompareStrip, renderHistoryBars } from './compare.js';

export const STORE_SEARCH = {
  Amazon: (q) => `https://www.amazon.com/s?k=${encodeURIComponent(q)}`,
  Walmart: (q) => `https://www.walmart.com/search?q=${encodeURIComponent(q)}`,
  Target: (q) => `https://www.target.com/s?searchTerm=${encodeURIComponent(q)}`,
  'Best Buy': (q) => `https://www.bestbuy.com/site/searchpage.jsp?st=${encodeURIComponent(q)}`,
  Newegg: (q) => `https://www.newegg.com/p/pl?d=${encodeURIComponent(q)}`,
  Costco: (q) => `https://www.costco.com/CatalogSearch?dept=All&keyword=${encodeURIComponent(q)}`,
  "Kohl's": (q) => `https://www.kohls.com/search.jsp?search=${encodeURIComponent(q)}`,
  'Home Depot': (q) => `https://www.homedepot.com/s/${encodeURIComponent(q)}`,
};

const VERDICT_RANK = { 'NEW LOW': 0, STRONG: 1, ROUTINE: 2, INFLATED: 3 };
const VERDICT_CLASS = { 'NEW LOW': 'v-newlow', STRONG: 'v-strong', ROUTINE: 'v-routine', INFLATED: 'v-inflated' };

export function discountPct(d) { return Math.round((1 - d.p / d.u) * 100); }
export function savingUsd(d) { return +(d.u - d.p).toFixed(2); }
export function money(n) { return '$' + n.toFixed(2).replace(/\.00$/, ''); }
export function storeLink(d) { return (STORE_SEARCH[d.s] || STORE_SEARCH.Amazon)(d.n); }

function readHash() {
  const out = {};
  for (const part of location.hash.replace(/^#\/?/, '').split('&')) {
    const [k, v] = part.split('=');
    if (k) out[decodeURIComponent(k)] = decodeURIComponent(v || '');
  }
  return out;
}

function heroDeals() {
  return DEALS.filter((d) => d.v === 'NEW LOW')
    .sort((a, b) => savingUsd(b) - savingUsd(a))
    .slice(0, 5);
}

function sortDeals(list, sort) {
  const copy = [...list];
  if (sort === 'discount') copy.sort((a, b) => discountPct(b) - discountPct(a));
  else if (sort === 'saving') copy.sort((a, b) => savingUsd(b) - savingUsd(a));
  else if (sort === 'price') copy.sort((a, b) => a.p - b.p);
  else copy.sort((a, b) => VERDICT_RANK[a.v] - VERDICT_RANK[b.v] || discountPct(b) - discountPct(a));
  return copy;
}

function cardHtml(d) {
  return `<article class="card">
    <span class="badge ${VERDICT_CLASS[d.v]}">${d.v}</span>
    <h3><a href="#/deal=${d.id}">${d.n}</a></h3>
    <div class="price-row"><span class="sale">${money(d.p)}</span><span class="usual">${money(d.u)}</span><span class="off">${discountPct(d)}% off</span></div>
    <p class="evidence">${d.w}</p>
    <p class="meta">${d.s} · checked ${CHECKED} · via ${d.r}</p>
    <a class="store-link" href="${storeLink(d)}" target="_blank" rel="noopener">View at ${d.s} →</a>
  </article>`;
}

function renderHero() {
  document.getElementById('heroGrid').innerHTML = heroDeals().map((d, i) => `
    <div class="hero-card">
      <span class="rank">#${i + 1} lowest price</span>
      <h3><a href="#/deal=${d.id}">${d.n}</a></h3>
      <div class="price-row"><span class="sale">${money(d.p)}</span><span class="usual">${money(d.u)}</span><span class="off">${discountPct(d)}% off</span></div>
      <p class="store-line">${d.s} · checked ${CHECKED}</p>
    </div>`).join('');
}

function renderGrid(params) {
  const q = (params.q || '').toLowerCase();
  const cat = params.cat || '';
  const store = params.store || '';
  const minOff = +(params.off || 0);
  const sort = params.sort || 'verdict';
  let list = DEALS.filter((d) =>
    (!q || d.n.toLowerCase().includes(q) || d.s.toLowerCase().includes(q)) &&
    (!cat || d.c === cat) &&
    (!store || d.s === store) &&
    discountPct(d) >= minOff);
  list = sortDeals(list, sort);
  document.getElementById('dealGrid').innerHTML = list.map(cardHtml).join('');
  document.getElementById('resultCount').textContent =
    `Showing ${list.length} of ${DEALS.length} deals` +
    (sort === 'discount' ? ' · sorted by biggest discount' :
     sort === 'saving' ? ' · sorted by biggest saving' :
     sort === 'price' ? ' · sorted by lowest price' : ' · sorted by best verdict first');
  document.getElementById('emptyNote').hidden = list.length > 0;
  return list;
}

function renderDetail(id) {
  const d = DEALS.find((x) => x.id === id);
  const section = document.getElementById('detailSection');
  const body = document.getElementById('detailBody');
  if (!d) { section.hidden = true; body.innerHTML = ''; return; }
  section.hidden = false;
  const group = DEALS.filter((x) => d.g && x.g === d.g);  body.innerHTML = `<div class="detail">
    <span class="badge ${VERDICT_CLASS[d.v]}">${d.v}</span>
    <h2>${d.n}</h2>
    <div class="price-row"><span class="sale">${money(d.p)}</span><span class="usual">${money(d.u)}</span><span class="off">${discountPct(d)}% off · save ${money(savingUsd(d))}</span></div>
    <p>${d.w}</p>
    <table class="detail-table">
      <tr><td>Store</td><td>${d.s}</td></tr>
      <tr><td>Category</td><td>${d.c}</td></tr>
      <tr><td>Checked</td><td>${CHECKED} · price read via ${d.r}</td></tr>
      <tr><td>Buy</td><td><a href="${storeLink(d)}" target="_blank" rel="noopener">View this exact product at ${d.s} →</a></td></tr>
    </table>
    <h3>Price history</h3>
    ${renderHistoryBars(d)}
    ${group.length > 1 ? `<h3>Same product at other stores</h3>${renderCompareStrip(group)}` : ''}
  </div>`;
}

function renderChips(params) {
  const cats = [...new Set(DEALS.map((d) => d.c))];
  document.getElementById('categoryChips').innerHTML = cats.map((c) =>
    `<button class="chip" data-cat="${c}" aria-pressed="${params.cat === c}">${c}</button>`).join('');
  document.querySelectorAll('.chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      const next = { ...readHash(), cat: chip.dataset.cat === readHash().cat ? '' : chip.dataset.cat };
      location.hash = '#/' + Object.entries(next).filter(([, v]) => v).map(([k, v]) => `${k}=${encodeURIComponent(v)}`).join('&');
    });
  });
}

function fillSelects() {
  const catSel = document.getElementById('categoryPick');
  [...new Set(DEALS.map((d) => d.c))].forEach((c) => {
    const o = document.createElement('option'); o.value = c; o.textContent = c; catSel.appendChild(o);
  });
  const storeSel = document.getElementById('storePick');
  [...new Set(DEALS.map((d) => d.s))].forEach((s) => {
    const o = document.createElement('option'); o.value = s; o.textContent = s; storeSel.appendChild(o);
  });
}

function render() {
  const params = readHash();
  document.getElementById('searchBox').value = params.q || '';
  document.getElementById('categoryPick').value = params.cat || '';
  document.getElementById('storePick').value = params.store || '';
  document.getElementById('discountPick').value = params.off || '0';
  document.getElementById('sortPick').value = params.sort || 'verdict';
  renderHero();
  renderCompareStripInto();
  renderChips(params);
  renderGrid(params);
  renderDetail(params.deal || '');
  // View modes are real site states, not screenshot tricks: ?view=grid
  // shows the finder alone (hero/compare hidden), and a deal link shows
  // that deal's page alone. Headless screenshots cannot capture a
  // programmatically scrolled viewport (they come out blank), so views
  // move content instead of scrolling to it.
  document.body.classList.toggle('grid-view', params.view === 'grid');
  document.body.classList.toggle('detail-view', !!params.deal);
  document.getElementById('statsLine').textContent = DEAL_COUNT_NOTE + ` · checked ${CHECKED}`;
  document.getElementById('sourcesLine').textContent = 'Sources: ' + SOURCES.join('; ') + '.';
}

function renderCompareStripInto() {
  const groups = {};
  for (const d of DEALS) if (d.g) (groups[d.g] ||= []).push(d);
  document.getElementById('compareStrip').innerHTML =
    Object.values(groups).map(renderCompareStrip).join('');
}

function bindControls() {
  const push = () => {
    const next = {
      q: document.getElementById('searchBox').value,
      cat: document.getElementById('categoryPick').value,
      store: document.getElementById('storePick').value,
      off: document.getElementById('discountPick').value,
      sort: document.getElementById('sortPick').value,
    };
    const kept = Object.entries(next).filter(([, v]) => v && v !== '0' && v !== 'verdict');
    location.hash = '#/' + kept.map(([k, v]) => `${k}=${encodeURIComponent(v)}`).join('&');
  };
  document.getElementById('searchBox').addEventListener('input', push);
  for (const id of ['categoryPick', 'storePick', 'discountPick', 'sortPick']) {
    document.getElementById(id).addEventListener('change', push);
  }
  window.addEventListener('hashchange', render);
}

fillSelects();
bindControls();
render();
