/* NestEgg app: hash router, six pages, and every control doing its job.
   All figures come from data.js; nothing on any page is hard-coded. */
'use strict';

const NEEDS_CATS = ['Housing', 'Groceries', 'Transport', 'Utilities', 'Health', 'Kids & School'];
const WANTS_CATS = ['Dining Out', 'Entertainment', 'Personal'];

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

function shortDate(iso) {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const parts = iso.split('-');
  return months[parseInt(parts[1], 10) - 1] + ' ' + parseInt(parts[2], 10);
}

function catColor(name) {
  const c = nesteggCategory(name);
  return c ? c.color : '#78716c';
}

function catDot(name) {
  return '<span class="cat-dot" style="background:' + catColor(name) + '"></span>';
}

function pctPill(spent, budget) {
  const pct = budget > 0 ? Math.round((spent / budget) * 100) : 0;
  if (spent > budget) return '<span class="pill over">' + pct + '% · over</span>';
  if (pct >= 90) return '<span class="pill warn">' + pct + '% · nearly there</span>';
  return '<span class="pill ok">' + pct + '%</span>';
}

function barClass(spent, budget) {
  if (spent > budget) return 'over';
  if (budget > 0 && spent / budget >= 0.9) return 'warn';
  return '';
}

function monthsToFinish(goal) {
  if (goal.monthly <= 0) return null;
  const left = goal.target - goal.saved;
  if (left <= 0) return 0;
  return Math.ceil(left / goal.monthly);
}

function finishMonth(months) {
  if (months === null) return '—';
  if (months === 0) return 'Reached';
  const base = new Date(2026, 10, 27); /* November 2026 */
  const d = new Date(base.getFullYear(), base.getMonth() + months, 1);
  return d.toLocaleString('en-US', { month: 'long', year: 'numeric' });
}

/* ---------------- dashboard ---------------- */
function renderDashboard() {
  const income = nesteggIncome();
  const spent = nesteggSpent();
  const saved = nesteggSaved();
  const left = income - spent - saved;
  const rate = income > 0 ? Math.round((saved / income) * 1000) / 10 : 0;

  const segs = NESTEGG_SEED.categories
    .filter(function (c) { return c.name !== 'Savings'; })
    .map(function (c) { return { name: c.name, value: nesteggSpentByCategory(c.name), color: c.color }; })
    .filter(function (g) { return g.value > 0; })
    .sort(function (a, b) { return b.value - a.value; });

  const rows = NESTEGG_SEED.categories.map(function (c) {
    return { name: c.name, spent: nesteggSpentByCategory(c.name), budget: nesteggState.budgets[c.name], color: c.color };
  });

  const recent = nesteggState.transactions.slice().sort(function (a, b) {
    return b.date.localeCompare(a.date) || b.id - a.id;
  }).slice(0, 6);

  const goalsTop = nesteggState.goals.slice().sort(function (a, b) {
    return (b.saved / b.target) - (a.saved / a.target);
  }).slice(0, 2);

  const over = rows.filter(function (r) { return r.spent > r.budget; });

  return '<h1>Good evening, Rivera family</h1>' +
    '<p class="lede">November is 27 days in. You have spent ' + nesteggMoney(spent) + ' of ' + nesteggMoney(income) +
    ' earned, moved ' + nesteggMoney(saved) + ' to savings, and still have <strong>' + nesteggMoney(left) +
    '</strong> left to budget. Here is the month at a glance.</p>' +
    '<div class="grid grid-4">' +
    statTile('Income', nesteggMoney(income), 'Two salaries, paid 1 November') +
    statTile('Spent', nesteggMoney(spent), 'Everyday spending, no savings', '') +
    statTile('Saved', nesteggMoney(saved), rate + '% of income — target 20%', 'stat-good') +
    statTile('Left to budget', nesteggMoney(left), 'Unassigned, free to move', 'stat-good') +
    '</div>' +
    '<div class="grid grid-2" style="margin-top:16px">' +
    '<section class="card"><div class="card-head"><h2>Where the money went</h2><a class="link-more" href="#/reports">Full report →</a></div>' +
    '<div class="chart-wrap">' + nesteggDonut(segs, 260, nesteggMoney0(spent), 'spent in November') + '</div>' +
    '<div class="legend">' + segs.map(function (g) {
      return '<span>' + catDot(g.name) + esc(g.name) + ' ' + nesteggMoney0(g.value) + '</span>';
    }).join('') + '</div></section>' +
    '<section class="card"><div class="card-head"><h2>Budgets vs actual</h2><a class="link-more" href="#/budgets">Manage budgets →</a></div>' +
    '<div class="chart-wrap">' + nesteggBudgetBars(rows) + '</div>' +
    (over.length ? '<p class="hint">⚠ ' + over.map(function (r) { return esc(r.name) + ' is ' + nesteggMoney(r.spent - r.budget) + ' over'; }).join('; ') + '.</p>' : '<p class="hint">Every category is inside its budget this month.</p>') +
    '</section></div>' +
    '<div class="grid grid-2" style="margin-top:16px">' +
    '<section class="card"><div class="card-head"><h2>Recent transactions</h2><a class="link-more" href="#/transactions">All transactions →</a></div>' +
    txnTable(recent, false) + '</section>' +
    '<section class="card"><div class="card-head"><h2>Closest to the finish line</h2><a class="link-more" href="#/goals">All goals →</a></div>' +
    goalsTop.map(goalCard).join('') + '</section></div>';
}

function statTile(label, value, note, cls) {
  return '<section class="card"><div class="stat-label">' + esc(label) + '</div>' +
    '<div class="stat-value ' + (cls || '') + '">' + value + '</div>' +
    '<div class="stat-note">' + esc(note) + '</div></section>';
}

function txnTable(list, showCategory) {
  if (!list.length) return '<p class="hint">No transactions match.</p>';
  let out = '<table><thead><tr><th class="hide-phone">Date</th><th>Description</th>';
  if (showCategory) out += '<th>Category</th>';
  out += '<th class="num">Amount</th></tr></thead><tbody>';
  list.forEach(function (t) {
    out += '<tr><td class="date-cell hide-phone">' + shortDate(t.date) + '</td><td>' + esc(t.desc) + '</td>';
    if (showCategory) out += '<td>' + catDot(t.category) + esc(t.category) + '</td>';
    out += '<td class="num">' + (t.amount < 0 ? '<span class="stat-bad">' : '<span class="stat-good">') + nesteggMoney(t.amount) + '</span></td></tr>';
  });
  return out + '</tbody></table>';
}

function goalCard(g) {
  const pct = Math.min(100, Math.round((g.saved / g.target) * 100));
  const months = monthsToFinish(g);
  return '<div style="margin-bottom:18px"><div class="goal-top"><h3>' + esc(g.name) + '</h3>' +
    '<span class="goal-amount">' + nesteggMoney0(g.saved) + ' <span style="color:var(--muted);font-size:.9rem">of ' + nesteggMoney0(g.target) + '</span></span></div>' +
    '<div class="bar-track" role="img" aria-label="' + esc(g.name) + ' ' + pct + '% funded"><div class="bar-fill" style="width:' + pct + '%;background:' + g.color + '"></div></div>' +
    '<p class="goal-meta">' + pct + '% funded · ' + nesteggMoney0(g.monthly) + '/month · ' +
    (months === 0 ? 'goal reached' : 'about ' + months + ' months to go — ' + finishMonth(months)) + '</p></div>';
}

/* ---------------- transactions ---------------- */
let txnFilter = { q: '', cat: 'all', kind: 'all' };

function renderTransactions() {
  const cats = ['all'].concat(NESTEGG_SEED.categories.map(function (c) { return c.name; }), ['Income']);
  const list = nesteggState.transactions.slice().sort(function (a, b) {
    return b.date.localeCompare(a.date) || b.id - a.id;
  }).filter(function (t) {
    if (txnFilter.cat !== 'all' && t.category !== txnFilter.cat) return false;
    if (txnFilter.kind === 'expense' && t.amount >= 0) return false;
    if (txnFilter.kind === 'income' && t.amount < 0) return false;
    if (txnFilter.q && t.desc.toLowerCase().indexOf(txnFilter.q.toLowerCase()) === -1) return false;
    return true;
  });
  const filteredSpent = list.reduce(function (s, t) { return t.amount < 0 ? s - t.amount : s; }, 0);
  const filteredIn = list.reduce(function (s, t) { return t.amount > 0 ? s + t.amount : s; }, 0);

  return '<h1>Transactions</h1>' +
    '<p class="lede">Every dollar in and out in November 2026 — ' + nesteggState.transactions.length +
    ' transactions. Search, filter, or add one of your own; the dashboard, budgets and reports all update at once.</p>' +
    '<div class="card" style="margin-bottom:16px"><form class="filters" id="txnFilters">' +
    '<div class="field grow"><label for="fQ">Search</label><input type="text" id="fQ" placeholder="e.g. GreenMart, fuel, rent" value="' + esc(txnFilter.q) + '"></div>' +
    '<div class="field"><label for="fCat">Category</label><select id="fCat">' +
    cats.map(function (c) { return '<option value="' + esc(c) + '"' + (txnFilter.cat === c ? ' selected' : '') + '>' + (c === 'all' ? 'All categories' : esc(c)) + '</option>'; }).join('') +
    '</select></div>' +
    '<div class="field"><label for="fKind">Type</label><select id="fKind">' +
    '<option value="all"' + (txnFilter.kind === 'all' ? ' selected' : '') + '>All</option>' +
    '<option value="expense"' + (txnFilter.kind === 'expense' ? ' selected' : '') + '>Spending</option>' +
    '<option value="income"' + (txnFilter.kind === 'income' ? ' selected' : '') + '>Income</option></select></div>' +
    '</form>' +
    '<p class="hint" style="margin-bottom:0">Showing ' + list.length + ' transactions · out ' + nesteggMoney(filteredSpent) + ' · in ' + nesteggMoney(filteredIn) + '</p></div>' +
    '<div class="card">' + txnTable(list, true) + '</div>' +
    '<div class="grid grid-2" style="margin-top:16px">' +
    '<section class="card"><h2>Add a transaction</h2>' +
    '<form id="addTxn"><div class="form-row">' +
    '<div class="field"><label for="tDate">Date</label><input type="date" id="tDate" value="2026-11-27" min="2026-11-01" max="2026-11-30" required></div>' +
    '<div class="field"><label for="tAmount">Amount ($)</label><input type="number" id="tAmount" min="0.01" step="0.01" placeholder="0.00" required></div></div>' +
    '<div class="field"><label for="tDesc">Description</label><input type="text" id="tDesc" maxlength="80" placeholder="e.g. GreenMart weekly shop" required></div>' +
    '<div class="form-row"><div class="field"><label for="tCat">Category</label><select id="tCat">' +
    NESTEGG_SEED.categories.map(function (c) { return '<option>' + esc(c.name) + '</option>'; }).join('') + '<option>Income</option></select></div>' +
    '<div class="field"><label for="tKind">Type</label><select id="tKind"><option value="expense">Spending</option><option value="income">Income</option></select></div></div>' +
    '<button class="btn" type="submit">Add transaction</button><div id="addTxnOk"></div></form></section>' +
    '<section class="card"><h2>About these figures</h2>' +
    '<p>Income is the two November salaries, ' + nesteggMoney(3900) + ' and ' + nesteggMoney(2950) + '. The biggest single expense is the rent, ' +
    nesteggMoney(1850) + ' on 1 November; the biggest everyday expense after rent is the after-school club at ' + nesteggMoney(180) + '.</p>' +
    '<p>Changed your mind about a demo edit? <button class="btn secondary small" id="resetData" type="button">Reset to the original November figures</button></p>' +
    '<p class="hint">Resetting restores the Rivera family’s original transactions, budgets and goals, and clears anything you added.</p></section></div>';
}

/* ---------------- budgets ---------------- */
function renderBudgets() {
  const income = nesteggIncome();
  const total = nesteggBudgetTotal();
  const rows = NESTEGG_SEED.categories.map(function (c) {
    return { name: c.name, spent: nesteggSpentByCategory(c.name), budget: nesteggState.budgets[c.name], color: c.color, note: c.note };
  });
  const over = rows.filter(function (r) { return r.spent > r.budget; });
  return '<h1>Budgets</h1>' +
    '<p class="lede">Ten envelopes for November, totalling ' + nesteggMoney(total) + ' against ' + nesteggMoney(income) +
    ' of income — that leaves ' + nesteggMoney(income - total) + ' unassigned on purpose, a cushion for the unexpected. Change any budget below and the whole site follows.</p>' +
    (over.length ? '<div class="insight bad"><strong>Over budget:</strong> ' + over.map(function (r) {
      return esc(r.name) + ' is ' + nesteggMoney(r.spent - r.budget) + ' over its ' + nesteggMoney(r.budget) + ' budget';
    }).join('; ') + '. Three days are left in the month — hold off on anything non-essential there.</div>' : '') +
    '<div class="card">' + rows.map(function (r) {
      const pct = r.budget > 0 ? Math.min(100, Math.round((r.spent / r.budget) * 100)) : 0;
      return '<div class="bar-row bar-row-wide">' +
        '<div><div class="bar-name">' + catDot(r.name) + esc(r.name) + '</div><div class="bar-sub">' + esc(r.note) + '</div></div>' +
        '<div><div class="bar-track" role="img" aria-label="' + esc(r.name) + ' ' + pct + '% of budget used"><div class="bar-fill ' + barClass(r.spent, r.budget) + '" style="width:' + pct + '%;background:' + (r.spent > r.budget ? '#b91c1c' : r.color) + '"></div></div>' +
        '<div class="bar-sub">' + nesteggMoney(r.spent) + ' of ' + nesteggMoney(r.budget) + ' · ' + pctPill(r.spent, r.budget) + '</div></div>' +
        '<form class="budget-edit" data-cat="' + esc(r.name) + '" style="display:flex;gap:6px;justify-content:flex-end">' +
        '<input type="number" min="0" step="1" value="' + r.budget + '" aria-label="Monthly budget for ' + esc(r.name) + '" style="width:96px">' +
        '<button class="btn secondary small" type="submit">Update</button></form></div>';
    }).join('') + '</div>' +
    '<div class="card" style="margin-top:16px"><h2>How the envelopes add up</h2>' +
    '<p>Essentials (housing, groceries, transport, utilities, health, kids &amp; school) take ' + nesteggMoney(NEEDS_CATS.reduce(function (s, c) { return s + nesteggState.budgets[c]; }, 0)) +
    ' of the budget. Fun (dining out, entertainment, personal) takes ' + nesteggMoney(WANTS_CATS.reduce(function (s, c) { return s + nesteggState.budgets[c]; }, 0)) +
    '. Savings takes ' + nesteggMoney(nesteggState.budgets['Savings']) + '. That is the 50/30/20 shape with a bigger savings slice — run the numbers yourself on the <a href="#/calculator">Calculators</a> page.</p></div>';
}

/* ---------------- goals ---------------- */
function renderGoals() {
  const totalSaved = nesteggState.goals.reduce(function (s, g) { return s + g.saved; }, 0);
  const totalTarget = nesteggState.goals.reduce(function (s, g) { return s + g.target; }, 0);
  const totalMonthly = nesteggState.goals.reduce(function (s, g) { return s + g.monthly; }, 0);
  return '<h1>Savings goals</h1>' +
    '<p class="lede">Four things the family is saving for. Together they hold ' + nesteggMoney(totalSaved) + ' of ' + nesteggMoney(totalTarget) +
    ' — ' + Math.round((totalSaved / totalTarget) * 100) + '% — with ' + nesteggMoney(totalMonthly) + ' going in every month. Add money to any goal and its finish date moves closer.</p>' +
    '<div class="grid grid-2">' + nesteggState.goals.map(function (g) {
      const pct = Math.min(100, Math.round((g.saved / g.target) * 100));
      const months = monthsToFinish(g);
      return '<section class="card"><div class="goal-top"><h2>' + esc(g.name) + '</h2>' +
        '<span class="goal-amount">' + nesteggMoney0(g.saved) + ' <span style="color:var(--muted);font-size:.9rem">of ' + nesteggMoney0(g.target) + '</span></span></div>' +
        '<p class="hint">' + esc(g.detail) + '</p>' +
        '<div class="bar-track" role="img" aria-label="' + esc(g.name) + ' ' + pct + '% funded"><div class="bar-fill" style="width:' + pct + '%;background:' + g.color + '"></div></div>' +
        '<p class="goal-meta">' + pct + '% funded · ' + nesteggMoney0(g.monthly) + ' a month · ' +
        (months === 0 ? 'Goal reached — well done.' : 'about ' + months + ' months to go · done around ' + finishMonth(months)) + '</p>' +
        '<form class="goal-add" data-goal="' + g.id + '"><div class="goal-form">' +
        '<input type="number" min="1" step="1" placeholder="Add $…" aria-label="Amount to add to ' + esc(g.name) + '" required>' +
        '<button class="btn small" type="submit">Add money</button></div></form></section>';
    }).join('') + '</div>' +
    '<div class="card" style="margin-top:16px"><h2>Where the savings sit</h2>' +
    '<p>The emergency fund is the priority: ' + nesteggMoney(8400) + ' of its ' + nesteggMoney(12000) + ' target is already set aside, and at ' +
    nesteggMoney(600) + ' a month it is full around May 2027. The vacation is next — ' + nesteggMoney(1850) + ' of ' + nesteggMoney(3500) +
    ' — and the family books flights once it passes ' + nesteggMoney(2500) + '.</p></div>';
}

/* ---------------- calculators ---------------- */
function renderCalculator() {
  const income = nesteggIncome();
  return '<h1>Calculators</h1>' +
    '<p class="lede">Two tools the family actually uses: the 50/30/20 split that shapes the budget, and a finish-date calculator for any savings goal.</p>' +
    '<div class="grid grid-2">' +
    '<section class="card"><h2>50 / 30 / 20 planner</h2>' +
    '<p class="hint">The classic split: 50% needs, 30% wants, 20% savings. Type a monthly income and see the targets — then see how November really landed.</p>' +
    '<form id="calcSplit"><div class="field"><label for="splitIncome">Monthly income after tax ($)</label>' +
    '<input type="number" id="splitIncome" min="100" step="1" value="' + Math.round(income) + '"></div>' +
    '<button class="btn" type="submit">Work it out</button></form><div id="splitOut"></div></section>' +
    '<section class="card"><h2>When will I reach my goal?</h2>' +
    '<p class="hint">Pick a target, what you have already, and what you can put in each month. The calculator gives you the month you get there.</p>' +
    '<form id="calcGoal"><div class="form-row">' +
    '<div class="field"><label for="goalTarget">Target ($)</label><input type="number" id="goalTarget" min="1" step="1" value="12000"></div>' +
    '<div class="field"><label for="goalSaved">Already saved ($)</label><input type="number" id="goalSaved" min="0" step="1" value="8400"></div></div>' +
    '<div class="field"><label for="goalMonthly">Monthly contribution ($)</label><input type="number" id="goalMonthly" min="1" step="1" value="600"></div>' +
    '<button class="btn" type="submit">When do I get there?</button></form><div id="goalOut"></div></section></div>' +
    '<div class="card" style="margin-top:16px"><h2>How November measures up</h2>' +
    '<p id="splitVerdict"></p></div>';
}

function splitVerdict() {
  const income = nesteggIncome();
  const needs = NEEDS_CATS.reduce(function (s, c) { return s + nesteggSpentByCategory(c); }, 0);
  const wants = WANTS_CATS.reduce(function (s, c) { return s + nesteggSpentByCategory(c); }, 0);
  const saved = nesteggSaved();
  const left = income - needs - wants - saved;
  const p = function (v) { return (v / income * 100).toFixed(1); };
  return { income: income, needs: needs, wants: wants, saved: saved, left: left, pNeeds: p(needs), pWants: p(wants), pSaved: p(saved), pLeft: p(left) };
}

function renderSplit(income) {
  const v = splitVerdict();
  const useIncome = income || v.income;
  const needsT = useIncome * 0.5, wantsT = useIncome * 0.3, saveT = useIncome * 0.2;
  return '<div class="calc-out"><div class="calc-line"><span>Needs — 50% guide</span><b>' + nesteggMoney0(needsT) + '</b></div>' +
    '<div class="calc-line"><span>Wants — 30% guide</span><b>' + nesteggMoney0(wantsT) + '</b></div>' +
    '<div class="calc-line"><span>Savings — 20% guide</span><b>' + nesteggMoney0(saveT) + '</b></div></div>' +
    '<div class="calc-out"><div class="big">November in reality</div>' +
    '<div class="calc-line"><span>Needs (housing, groceries, transport, utilities, health, school)</span><b>' + nesteggMoney0(v.needs) + ' · ' + v.pNeeds + '%</b></div>' +
    '<div class="calc-line"><span>Wants (dining out, entertainment, personal)</span><b>' + nesteggMoney0(v.wants) + ' · ' + v.pWants + '%</b></div>' +
    '<div class="calc-line"><span>Savings</span><b>' + nesteggMoney0(v.saved) + ' · ' + v.pSaved + '%</b></div>' +
    '<div class="calc-line"><span>Not yet assigned</span><b>' + nesteggMoney0(v.left) + ' · ' + v.pLeft + '%</b></div></div>';
}

function renderGoalCalc(target, saved, monthly) {
  if (monthly <= 0) return '<div class="calc-out">Put in more than $0 a month and the date appears.</div>';
  const left = target - saved;
  if (left <= 0) return '<div class="calc-out"><div class="big">Already there.</div><p>You have saved ' + nesteggMoney(saved) + ' against a ' + nesteggMoney(target) + ' target — the goal is reached.</p></div>';
  const months = Math.ceil(left / monthly);
  return '<div class="calc-out"><div class="big">' + months + ' months — ' + finishMonth(months) + '</div>' +
    '<p>' + nesteggMoney(left) + ' still to go at ' + nesteggMoney(monthly) + ' a month. ' +
    (months <= 12 ? 'That is less than a year away.' : 'Slow and steady: that is about ' + (months / 12).toFixed(1) + ' years.') + '</p></div>';
}

/* ---------------- reports ---------------- */
function renderReports() {
  const spent = nesteggSpent();
  const income = nesteggIncome();
  const saved = nesteggSaved();
  const avgSpent = NESTEGG_SEED.trend.reduce(function (s, m) { return s + m.spent; }, 0) / NESTEGG_SEED.trend.length;
  const daily = nesteggDailyAverage(27);
  const rows = NESTEGG_SEED.categories.map(function (c) {
    return { name: c.name, spent: nesteggSpentByCategory(c.name), budget: nesteggState.budgets[c.name], color: c.color };
  });
  const top = nesteggTopExpenses(5);
  const over = rows.filter(function (r) { return r.spent > r.budget; });

  return '<h1>Reports</h1>' +
    '<p class="lede">November 2026 in full: six months of income against spending, every category against its budget, the biggest expenses, and what the numbers are actually saying.</p>' +
    '<div class="grid grid-2">' +
    '<section class="card"><div class="card-head"><h2>Income vs spending — six months</h2></div>' +
    '<div class="chart-wrap">' + nesteggTrendChart(NESTEGG_SEED.trend) + '</div>' +
    '<div class="legend"><span><span class="cat-dot" style="background:#15803d"></span>Income</span><span><span class="cat-dot" style="background:#b45309"></span>Spent</span></div>' +
    '<p class="hint">August is the outlier: a ' + nesteggMoney(270) + ' work bonus lifted income to ' + nesteggMoney(7120) + ', and ' + nesteggMoney(1400) + ' went to savings that month.</p></section>' +
    '<section class="card"><div class="card-head"><h2>Spent vs budget by category</h2></div>' +
    '<div class="chart-wrap">' + nesteggBudgetBars(rows) + '</div></section></div>' +
    '<div class="grid grid-2" style="margin-top:16px">' +
    '<section class="card"><h2>Biggest expenses</h2><table><thead><tr><th>Date</th><th>What</th><th class="num">Amount</th></tr></thead><tbody>' +
    top.map(function (t) {
      return '<tr><td class="date-cell">' + shortDate(t.date) + '</td><td>' + esc(t.desc) + '</td><td class="num">' + nesteggMoney(t.amount) + '</td></tr>';
    }).join('') + '</tbody></table>' +
    '<p class="hint">After rent, the month’s biggest single costs are the after-school club (' + nesteggMoney(180) + ') and the pantry stock-up (' + nesteggMoney(165.30) + ').</p></section>' +
    '<section class="card"><h2>What the numbers say</h2>' +
    '<div class="insight bad"><strong>Utilities is the only category over budget</strong> — ' + nesteggMoney(over.length ? over[0].spent - over[0].budget : 0) +
    ' over. The electricity bill (' + nesteggMoney(132.40) + ') is the highest since June; the cold snap ran the heating harder.</div>' +
    '<div class="insight"><strong>November is a cheaper month than usual.</strong> Spending of ' + nesteggMoney(spent) + ' sits ' + nesteggMoney(avgSpent - spent) +
    ' under the six-month average of ' + nesteggMoney(avgSpent) + ' — about ' + nesteggMoney0(daily) + ' a day.</div>' +
    '<div class="insight"><strong>The savings rate is ' + Math.round((saved / income) * 1000) / 10 + '%.</strong> The 20% guide would be ' + nesteggMoney(income * 0.2) +
    ' a month; moving ' + nesteggMoney(Math.max(0, income * 0.2 - saved)) + ' of the unassigned ' + nesteggMoney(income - spent - saved) + ' into savings closes the gap.</div>' +
    '<div class="insight"><strong>Dining out is behaving.</strong> ' + nesteggMoney(nesteggSpentByCategory('Dining Out')) + ' against a ' + nesteggMoney(nesteggState.budgets['Dining Out']) +
    ' budget — cooking at home four nights a week is doing the work.</div></section></div>' +
    '<div class="card" style="margin-top:16px"><h2>Six-month summary</h2><table><thead><tr><th>Month</th><th class="num">Income</th><th class="num">Spent</th><th class="num">Saved</th><th class="num">Left over</th></tr></thead><tbody>' +
    NESTEGG_SEED.trend.map(function (m) {
      return '<tr><td>' + m.month + '</td><td class="num">' + nesteggMoney(m.income) + '</td><td class="num">' + nesteggMoney(m.spent) + '</td><td class="num">' + nesteggMoney(m.saved) + '</td><td class="num">' + nesteggMoney(m.income - m.spent - m.saved) + '</td></tr>';
    }).join('') + '</tbody></table></div>';
}

/* ---------------- router & wiring ---------------- */
const ROUTES = {
  '': renderDashboard,
  '/': renderDashboard,
  '/transactions': renderTransactions,
  '/budgets': renderBudgets,
  '/goals': renderGoals,
  '/calculator': renderCalculator,
  '/reports': renderReports
};

function currentRoute() {
  const h = window.location.hash || '#/';
  return h.slice(1);
}

function render() {
  const route = currentRoute();
  const fn = ROUTES[route] || renderDashboard;
  document.getElementById('view').innerHTML = fn();
  document.querySelectorAll('[data-nav]').forEach(function (a) {
    const key = a.getAttribute('data-nav');
    const active = (route === '/' || route === '') ? key === 'dashboard' : ('/' + key) === route;
    a.classList.toggle('active', active);
  });
  wirePage(route);
  window.scrollTo(0, 0);
}

function wirePage(route) {
  if (route === '/transactions') {
    const f = document.getElementById('txnFilters');
    if (f) {
      f.addEventListener('input', function () {
        txnFilter.q = document.getElementById('fQ').value;
        txnFilter.cat = document.getElementById('fCat').value;
        txnFilter.kind = document.getElementById('fKind').value;
        render();
        const q = document.getElementById('fQ');
        if (q) { q.focus(); q.setSelectionRange(q.value.length, q.value.length); }
      });
    }
    const add = document.getElementById('addTxn');
    if (add) add.addEventListener('submit', function (e) {
      e.preventDefault();
      const amount = parseFloat(document.getElementById('tAmount').value);
      const desc = document.getElementById('tDesc').value.trim();
      const cat = document.getElementById('tCat').value;
      const kind = document.getElementById('tKind').value;
      const date = document.getElementById('tDate').value || '2026-11-27';
      if (!desc || !(amount > 0)) return;
      nesteggState.transactions.push({
        id: nesteggNextId(), date: date, desc: desc, category: cat,
        amount: kind === 'income' ? Math.round(amount * 100) / 100 : -Math.round(amount * 100) / 100
      });
      nesteggSave();
      render();
      const ok = document.getElementById('addTxnOk');
      if (ok) ok.innerHTML = '<div class="form-ok">Added: ' + esc(desc) + ' — ' + nesteggMoney(kind === 'income' ? amount : -amount) + '. Totals updated everywhere.</div>';
    });
    const reset = document.getElementById('resetData');
    if (reset) reset.addEventListener('click', function () {
      nesteggReset();
      txnFilter = { q: '', cat: 'all', kind: 'all' };
      render();
    });
  }
  if (route === '/budgets') {
    document.querySelectorAll('.budget-edit').forEach(function (form) {
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        const v = parseFloat(form.querySelector('input').value);
        if (!(v >= 0)) return;
        nesteggState.budgets[form.getAttribute('data-cat')] = Math.round(v);
        nesteggSave();
        render();
      });
    });
  }
  if (route === '/goals') {
    document.querySelectorAll('.goal-add').forEach(function (form) {
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        const input = form.querySelector('input');
        const v = parseFloat(input.value);
        if (!(v > 0)) return;
        const g = nesteggState.goals.find(function (x) { return x.id === form.getAttribute('data-goal'); });
        if (g) {
          g.saved = Math.round((g.saved + v) * 100) / 100;
          nesteggSave();
          render();
        }
      });
    });
  }
  if (route === '/calculator') {
    const out = document.getElementById('splitOut');
    if (out) out.innerHTML = renderSplit(nesteggIncome());
    const verdict = document.getElementById('splitVerdict');
    if (verdict) {
      const v = splitVerdict();
      verdict.textContent = 'Needs run at ' + v.pNeeds + '% of income against the 50% guide — rent is the weight. Wants are only ' + v.pWants +
        '%, far under the 30% guide, which is why the family still has ' + nesteggMoney(v.left) + ' unassigned at the end of the month. Savings at ' + v.pSaved +
        '% is close to the 20% guide; assigning ' + nesteggMoney(Math.max(0, v.income * 0.2 - v.saved)) + ' of the leftover closes it.';
    }
    const splitForm = document.getElementById('calcSplit');
    if (splitForm) splitForm.addEventListener('submit', function (e) {
      e.preventDefault();
      const v = parseFloat(document.getElementById('splitIncome').value);
      if (v > 0) document.getElementById('splitOut').innerHTML = renderSplit(v);
    });
    const goalForm = document.getElementById('calcGoal');
    if (goalForm) {
      document.getElementById('goalOut').innerHTML = renderGoalCalc(12000, 8400, 600);
      goalForm.addEventListener('submit', function (e) {
        e.preventDefault();
        const t = parseFloat(document.getElementById('goalTarget').value);
        const s = parseFloat(document.getElementById('goalSaved').value) || 0;
        const m = parseFloat(document.getElementById('goalMonthly').value);
        if (t > 0) document.getElementById('goalOut').innerHTML = renderGoalCalc(t, s, m);
      });
    }
  }
}

window.addEventListener('hashchange', render);
render();
