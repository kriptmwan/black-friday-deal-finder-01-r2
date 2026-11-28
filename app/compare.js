// DealBeacon — cross-store comparison strip and price-history bars.
// A compare group is the same product listed at two or more stores; the
// cheapest listing is highlighted and the dearer ones say so in plain words.
import { DEALS } from './deals.js';

function money(n) { return '$' + n.toFixed(2).replace(/\.00$/, ''); }
function discountPct(d) { return Math.round((1 - d.p / d.u) * 100); }

export function renderCompareStrip(group) {
  const name = group[0].n.replace(/ \(matte pink\)$/, '').replace(/ \(IZ372HD\)$/, '');
  const best = Math.min(...group.map((d) => d.p));
  const cells = [...group].sort((a, b) => a.p - b.p).map((d) => {
    const over = d.p - best;
    return `<div class="compare-cell${d.p === best ? ' best' : ''}">
      <div class="cell-store">${d.s}${d.p === best ? ' ★ cheapest' : ''}</div>
      <div class="cell-price">${money(d.p)}</div>
      <div>was ${money(d.u)} · ${discountPct(d)}% off</div>
      ${over > 0 ? `<div class="cell-save">${money(over)} more than cheapest</div>` : '<div class="cell-save">Best price</div>'}
    </div>`;
  }).join('');
  return `<div class="compare-row"><h3>${name}</h3><div class="compare-cells">${cells}</div></div>`;
}

// Price-history bars: each point is a price the sources actually reported
// (usual list price, an earlier sale price where one was reported, today).
// Bar height is relative to the highest point shown.
export function renderHistoryBars(deal) {
  const points = deal.h || [['Usual', deal.u], ['Today', deal.p]];
  const top = Math.max(...points.map(([, p]) => p));
  const bars = points.map(([label, price], i) => {
    const height = Math.max(12, Math.round((price / top) * 72));
    const cls = i === points.length - 1 ? 'history-bar today' : 'history-bar';
    return `<div class="${cls}"><div class="bar" style="height:${height}px"></div><div class="bar-label">${money(price)}</div><div>${label}</div></div>`;
  }).join('');
  return `<div class="history">${bars}</div><p class="meta">History from the sources listed below; only prices a source reported are shown.</p>`;
}

export function compareGroups() {
  const groups = {};
  for (const d of DEALS) if (d.g) (groups[d.g] ||= []).push(d);
  return Object.values(groups);
}
