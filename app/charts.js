/* NestEgg charts: small hand-built SVG charts, no library, no network.
   Every chart is a pure function of the figures it is given. */
'use strict';

function nesteggSvgOpen(width, height, label) {
  return '<svg viewBox="0 0 ' + width + ' ' + height + '" width="' + width + '" height="' + height +
    '" role="img" aria-label="' + label + '" xmlns="http://www.w3.org/2000/svg">';
}

/* Donut of spending by category. segments: [{name, value, color}]. */
function nesteggDonut(segments, size, centerTop, centerBottom) {
  const total = segments.reduce(function (s, g) { return s + g.value; }, 0) || 1;
  const cx = size / 2, cy = size / 2, r = size / 2 - 14, inner = r * 0.62;
  let angle = -Math.PI / 2;
  let parts = '';
  segments.forEach(function (g) {
    if (g.value <= 0) return;
    const frac = g.value / total;
    const a0 = angle, a1 = angle + frac * Math.PI * 2;
    angle = a1;
    const large = (a1 - a0) > Math.PI ? 1 : 0;
    const x0 = cx + r * Math.cos(a0), y0 = cy + r * Math.sin(a0);
    const x1 = cx + r * Math.cos(a1), y1 = cy + r * Math.sin(a1);
    const xi1 = cx + inner * Math.cos(a1), yi1 = cy + inner * Math.sin(a1);
    const xi0 = cx + inner * Math.cos(a0), yi0 = cy + inner * Math.sin(a0);
    parts += '<path d="M ' + x0.toFixed(1) + ' ' + y0.toFixed(1) +
      ' A ' + r + ' ' + r + ' 0 ' + large + ' 1 ' + x1.toFixed(1) + ' ' + y1.toFixed(1) +
      ' L ' + xi1.toFixed(1) + ' ' + yi1.toFixed(1) +
      ' A ' + inner + ' ' + inner + ' 0 ' + large + ' 0 ' + xi0.toFixed(1) + ' ' + yi0.toFixed(1) +
      ' Z" fill="' + g.color + '"><title>' + g.name + ': ' + nesteggMoney(g.value) + '</title></path>';
  });
  return nesteggSvgOpen(size, size, 'Spending by category') + parts +
    '<text x="' + cx + '" y="' + (cy - 4) + '" text-anchor="middle" class="donut-center" font-size="21">' + centerTop + '</text>' +
    '<text x="' + cx + '" y="' + (cy + 18) + '" text-anchor="middle" font-size="12" fill="#78716c">' + centerBottom + '</text></svg>';
}

/* Horizontal bars: spent vs budget per category. rows: [{name, spent, budget, color}]. */
function nesteggBudgetBars(rows) {
  const max = Math.max.apply(null, rows.map(function (r) { return Math.max(r.spent, r.budget); }).concat([1]));
  const rowH = 34, labelW = 118, valueW = 100, gap = 8;
  const width = 700, barW = width - labelW - valueW - gap * 2;
  const height = rows.length * rowH + 8;
  let out = nesteggSvgOpen(width, height, 'Spent against budget by category');
  rows.forEach(function (r, i) {
    const y = 8 + i * rowH;
    const budgetW = Math.max(2, (r.budget / max) * barW);
    const spentW = Math.max(r.spent > 0 ? 2 : 0, (r.spent / max) * barW);
    const over = r.spent > r.budget;
    out += '<text x="0" y="' + (y + 15) + '" font-size="12" fill="#1c1917">' + r.name + '</text>';
    out += '<rect x="' + labelW + '" y="' + (y + 2) + '" width="' + budgetW.toFixed(1) + '" height="12" rx="6" fill="#e7e0d2"/>';
    out += '<rect x="' + labelW + '" y="' + (y + 2) + '" width="' + spentW.toFixed(1) + '" height="12" rx="6" fill="' + (over ? '#b91c1c' : r.color) + '"/>';
    out += '<text x="' + (labelW + barW + gap) + '" y="' + (y + 15) + '" font-size="12" fill="#44403c">' + nesteggMoney0(r.spent) + ' / ' + nesteggMoney0(r.budget) + '</text>';
  });
  return out + '</svg>';
}

/* Grouped bars: income vs spending for six months. months: [{month, income, spent}]. */
function nesteggTrendChart(months) {
  const width = 640, height = 260, padL = 46, padB = 30, padT = 14;
  const max = Math.max.apply(null, months.map(function (m) { return Math.max(m.income, m.spent); }).concat([1]));
  const plotW = width - padL - 14, plotH = height - padT - padB;
  const slot = plotW / months.length, barW = 22;
  let out = nesteggSvgOpen(width, height, 'Income and spending, last six months');
  [0.25, 0.5, 0.75, 1].forEach(function (f) {
    const y = padT + plotH * (1 - f);
    out += '<line x1="' + padL + '" y1="' + y.toFixed(1) + '" x2="' + (width - 14) + '" y2="' + y.toFixed(1) + '" stroke="#e7e0d2" stroke-width="1"/>';
    out += '<text x="' + (padL - 6) + '" y="' + (y + 4).toFixed(1) + '" text-anchor="end" class="axis-label">' + nesteggMoney0(max * f) + '</text>';
  });
  months.forEach(function (m, i) {
    const x0 = padL + i * slot + (slot - barW * 2 - 6) / 2;
    const hI = (m.income / max) * plotH, hS = (m.spent / max) * plotH;
    out += '<rect x="' + x0.toFixed(1) + '" y="' + (padT + plotH - hI).toFixed(1) + '" width="' + barW + '" height="' + hI.toFixed(1) + '" rx="3" fill="#15803d"><title>' + m.month + ' income ' + nesteggMoney(m.income) + '</title></rect>';
    out += '<rect x="' + (x0 + barW + 6).toFixed(1) + '" y="' + (padT + plotH - hS).toFixed(1) + '" width="' + barW + '" height="' + hS.toFixed(1) + '" rx="3" fill="#b45309"><title>' + m.month + ' spent ' + nesteggMoney(m.spent) + '</title></rect>';
    out += '<text x="' + (padL + i * slot + slot / 2).toFixed(1) + '" y="' + (height - 10) + '" text-anchor="middle" class="axis-label">' + m.month + '</text>';
  });
  return out + '</svg>';
}
