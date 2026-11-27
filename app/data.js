/* NestEgg data: the Rivera family's November 2026 budget.
   One source of truth: every total on the site is computed from these
   transactions, budgets and goals, so the dashboard, budgets, goals and
   reports can never disagree. Amounts are US dollars. Expenses are
   negative, income is positive. */
'use strict';

const NESTEGG_SEED = {
  household: {
    name: 'The Rivera family',
    members: 'Maya & Jordan, with Mia (9) and Leo (7)',
    home: 'Maple Court, 2-bedroom flat',
    month: 'November 2026',
    monthLabel: 'November 2026'
  },
  incomeSources: [
    { who: 'Maya Rivera', what: 'Salary — product designer', amount: 3900 },
    { who: 'Jordan Rivera', what: 'Salary — secondary-school teacher', amount: 2950 }
  ],
  categories: [
    { name: 'Housing', budget: 1850, color: '#14532d', note: 'Rent, due on the 1st' },
    { name: 'Groceries', budget: 720, color: '#15803d', note: 'Weekly shop at GreenMart' },
    { name: 'Transport', budget: 380, color: '#0e7490', note: 'Fuel, passes, insurance' },
    { name: 'Utilities', budget: 310, color: '#b45309', note: 'Power, water, internet, phones' },
    { name: 'Dining Out', budget: 260, color: '#be185d', note: 'Restaurants and takeaway' },
    { name: 'Entertainment', budget: 180, color: '#6d28d9', note: 'Streaming, cinema, outings' },
    { name: 'Health', budget: 240, color: '#0f766e', note: 'Gym, pharmacy, dentist' },
    { name: 'Kids & School', budget: 420, color: '#a16207', note: 'Clubs, supplies, trips' },
    { name: 'Personal', budget: 200, color: '#334155', note: 'Haircuts, clothing, gifts' },
    { name: 'Savings', budget: 1200, color: '#b45309', note: 'Auto-transfer on the 1st and 15th' }
  ],
  transactions: [
    { id: 1, date: '2026-11-01', desc: 'Maya Rivera — salary (November)', category: 'Income', amount: 3900.00 },
    { id: 2, date: '2026-11-01', desc: 'Jordan Rivera — salary (November)', category: 'Income', amount: 2950.00 },
    { id: 3, date: '2026-11-01', desc: 'Maple Court rent — November', category: 'Housing', amount: -1850.00 },
    { id: 4, date: '2026-11-01', desc: 'Metro monthly pass (2)', category: 'Transport', amount: -95.00 },
    { id: 5, date: '2026-11-01', desc: 'FitLife gym membership', category: 'Health', amount: -29.00 },
    { id: 6, date: '2026-11-01', desc: 'Auto-transfer to emergency fund', category: 'Savings', amount: -600.00 },
    { id: 7, date: '2026-11-02', desc: 'GreenMart weekly shop', category: 'Groceries', amount: -142.60 },
    { id: 8, date: '2026-11-02', desc: 'StreamFlix + MusicHub', category: 'Entertainment', amount: -15.99 },
    { id: 9, date: '2026-11-03', desc: 'Shell fuel — Honda CR-V', category: 'Transport', amount: -48.20 },
    { id: 10, date: '2026-11-03', desc: 'School supplies — Mia & Leo', category: 'Kids & School', amount: -86.40 },
    { id: 11, date: '2026-11-04', desc: 'Fiber internet — November', category: 'Utilities', amount: -79.99 },
    { id: 12, date: '2026-11-05', desc: 'SafeDrive car insurance', category: 'Transport', amount: -128.00 },
    { id: 13, date: '2026-11-06', desc: 'City Power — electricity', category: 'Utilities', amount: -132.40 },
    { id: 14, date: '2026-11-07', desc: 'Trattoria Luna — family dinner', category: 'Dining Out', amount: -64.50 },
    { id: 15, date: '2026-11-08', desc: 'GreenMart weekly shop', category: 'Groceries', amount: -118.45 },
    { id: 16, date: '2026-11-08', desc: 'Haircut — Maya & Jordan', category: 'Personal', amount: -45.00 },
    { id: 17, date: '2026-11-09', desc: 'Pharmacy — prescriptions', category: 'Health', amount: -38.60 },
    { id: 18, date: '2026-11-10', desc: 'City Water', category: 'Utilities', amount: -54.60 },
    { id: 19, date: '2026-11-10', desc: 'After-school club — November', category: 'Kids & School', amount: -180.00 },
    { id: 20, date: '2026-11-11', desc: 'Shell fuel — Honda CR-V', category: 'Transport', amount: -52.75 },
    { id: 21, date: '2026-11-12', desc: 'Mobile plan (2 lines)', category: 'Utilities', amount: -68.00 },
    { id: 22, date: '2026-11-13', desc: 'Dental check-up — Leo', category: 'Health', amount: -120.00 },
    { id: 23, date: '2026-11-14', desc: 'Sushi Go — lunch', category: 'Dining Out', amount: -48.25 },
    { id: 24, date: '2026-11-15', desc: 'GreenMart weekly shop + pantry stock-up', category: 'Groceries', amount: -165.30 },
    { id: 25, date: '2026-11-15', desc: 'Auto-transfer to emergency fund', category: 'Savings', amount: -600.00 },
    { id: 26, date: '2026-11-16', desc: 'Cinema — movie night (4 tickets)', category: 'Entertainment', amount: -42.00 },
    { id: 27, date: '2026-11-17', desc: 'Winter jumpers — clothing', category: 'Personal', amount: -78.30 },
    { id: 28, date: '2026-11-18', desc: 'Science museum field trip', category: 'Kids & School', amount: -65.00 },
    { id: 29, date: '2026-11-19', desc: 'Shell fuel — Honda CR-V', category: 'Transport', amount: -46.90 },
    { id: 30, date: '2026-11-20', desc: 'Community theatre — The Nutcracker', category: 'Entertainment', amount: -89.00 },
    { id: 31, date: '2026-11-21', desc: 'The Burger Joint', category: 'Dining Out', amount: -72.80 },
    { id: 32, date: '2026-11-22', desc: 'GreenMart weekly shop', category: 'Groceries', amount: -96.80 },
    { id: 33, date: '2026-11-24', desc: 'Bookstore — reading list', category: 'Kids & School', amount: -42.50 },
    { id: 34, date: '2026-11-25', desc: 'Pizza night — takeaway', category: 'Dining Out', amount: -39.90 },
    { id: 35, date: '2026-11-26', desc: 'Corner Bakery & Deli', category: 'Groceries', amount: -87.25 }
  ],
  goals: [
    { id: 'g1', name: 'Emergency fund', detail: 'Six months of essential spending, kept in a separate savings account.', target: 12000, saved: 8400, monthly: 600, color: '#14532d' },
    { id: 'g2', name: 'Family vacation — Bali', detail: 'Flights and a week by the sea in July 2027, for all four of us.', target: 3500, saved: 1850, monthly: 250, color: '#0e7490' },
    { id: 'g3', name: 'New car down payment', detail: 'Replace the 2016 CR-V with a hybrid when the time comes.', target: 6000, saved: 2300, monthly: 200, color: '#b45309' },
    { id: 'g4', name: "Kids' college fund", detail: 'A small monthly start for Mia and Leo, growing with them.', target: 25000, saved: 4100, monthly: 150, color: '#6d28d9' }
  ],
  trend: [
    { month: 'Jun 2026', income: 6850, spent: 4380, saved: 1200 },
    { month: 'Jul 2026', income: 6850, spent: 4610, saved: 1200 },
    { month: 'Aug 2026', income: 7120, spent: 4290, saved: 1400 },
    { month: 'Sep 2026', income: 6850, spent: 4475, saved: 1200 },
    { month: 'Oct 2026', income: 6850, spent: 4180, saved: 1200 },
    { month: 'Nov 2026', income: 6850, spent: 4223.48, saved: 1200 }
  ]
};

/* ---- state: seed data, with the family's own edits kept in this browser ---- */
const NESTEGG_KEY = 'nestegg-v1';

function nesteggLoadState() {
  try {
    const raw = window.localStorage.getItem(NESTEGG_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.transactions) || !Array.isArray(parsed.goals)) return null;
    return parsed;
  } catch (e) {
    return null;
  }
}

function nesteggFreshState() {
  return {
    transactions: NESTEGG_SEED.transactions.map(function (t) { return Object.assign({}, t); }),
    budgets: Object.fromEntries(NESTEGG_SEED.categories.map(function (c) { return [c.name, c.budget]; })),
    goals: NESTEGG_SEED.goals.map(function (g) { return Object.assign({}, g); })
  };
}

const nesteggState = nesteggLoadState() || nesteggFreshState();

function nesteggSave() {
  try {
    window.localStorage.setItem(NESTEGG_KEY, JSON.stringify(nesteggState));
  } catch (e) { /* private mode: the site still works for this visit */ }
}

function nesteggReset() {
  const fresh = nesteggFreshState();
  nesteggState.transactions = fresh.transactions;
  nesteggState.budgets = fresh.budgets;
  nesteggState.goals = fresh.goals;
  nesteggSave();
}

/* ---- figures: everything below is computed from the transactions ---- */
function nesteggMoney(n) {
  const sign = n < 0 ? '−' : '';
  return sign + '$' + Math.abs(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function nesteggMoney0(n) {
  const sign = n < 0 ? '−' : '';
  return sign + '$' + Math.abs(Math.round(n)).toLocaleString('en-US');
}

function nesteggIncome() {
  return nesteggState.transactions.reduce(function (s, t) { return t.amount > 0 ? s + t.amount : s; }, 0);
}

function nesteggSpentByCategory(category) {
  return nesteggState.transactions.reduce(function (s, t) {
    return (t.category === category && t.amount < 0) ? s - t.amount : s;
  }, 0);
}

function nesteggSpent() {
  return nesteggState.transactions.reduce(function (s, t) {
    return (t.amount < 0 && t.category !== 'Savings') ? s - t.amount : s;
  }, 0);
}

function nesteggSaved() {
  return nesteggState.transactions.reduce(function (s, t) {
    return (t.category === 'Savings' && t.amount < 0) ? s - t.amount : s;
  }, 0);
}

function nesteggBudgetTotal() {
  return Object.values(nesteggState.budgets).reduce(function (s, b) { return s + b; }, 0);
}

function nesteggCategory(name) {
  return NESTEGG_SEED.categories.find(function (c) { return c.name === name; }) || null;
}

function nesteggDailyAverage(days) {
  return nesteggSpent() / days;
}

function nesteggTopExpenses(n) {
  return nesteggState.transactions
    .filter(function (t) { return t.amount < 0 && t.category !== 'Savings'; })
    .slice().sort(function (a, b) { return a.amount - b.amount; }).slice(0, n);
}

function nesteggNextId() {
  return nesteggState.transactions.reduce(function (m, t) { return Math.max(m, t.id); }, 0) + 1;
}
