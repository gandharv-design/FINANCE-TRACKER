/**
 * VAULT Personal Finance - Central State Management & Storage
 * Configured for Indian Rupee (INR / ₹) with realistic economic baselines
 */

const STORAGE_KEY = 'VAULT_FINANCE_STATE_V2_INR';

export const CATEGORIES = {
  // Expense Categories
  food: {
    id: 'food',
    name: 'Food & Dining',
    type: 'expense',
    icon: 'utensils',
    color: '#708675',
    defaultBudget: 25000
  },
  transport: {
    id: 'transport',
    name: 'Transport & Fuel',
    type: 'expense',
    icon: 'car',
    color: '#7c8b87',
    defaultBudget: 12000
  },
  shopping: {
    id: 'shopping',
    name: 'Shopping & Lifestyle',
    type: 'expense',
    icon: 'shopping-bag',
    color: '#ad877c',
    defaultBudget: 20000
  },
  bills: {
    id: 'bills',
    name: 'Rent & Utilities',
    type: 'expense',
    icon: 'zap',
    color: '#87976a',
    defaultBudget: 45000
  },
  entertainment: {
    id: 'entertainment',
    name: 'Entertainment & OTT',
    type: 'expense',
    icon: 'film',
    color: '#a18f74',
    defaultBudget: 10000
  },
  health: {
    id: 'health',
    name: 'Health & Wellness',
    type: 'expense',
    icon: 'heart-pulse',
    color: '#6f927a',
    defaultBudget: 8000
  },

  // Income Categories
  salary: {
    id: 'salary',
    name: 'Primary Salary',
    type: 'income',
    icon: 'briefcase',
    color: '#536f58',
    defaultBudget: 0
  },
  freelance: {
    id: 'freelance',
    name: 'Freelance & Retainer',
    type: 'income',
    icon: 'laptop',
    color: '#788b9b',
    defaultBudget: 0
  },
  investments: {
    id: 'investments',
    name: 'Mutual Funds & Equity',
    type: 'income',
    icon: 'trending-up',
    color: '#73896e',
    defaultBudget: 0
  },
  other_income: {
    id: 'other_income',
    name: 'Other Inflow',
    type: 'income',
    icon: 'plus-circle',
    color: '#8a9087',
    defaultBudget: 0
  }
};

const DEFAULT_DEMO_DATA = {
  selectedMonth: '2026-11',
  startingNetWorth: -263383.00, // Calibrates the default November demo balance to ₹2,00,000.
  dismissedTips: [],
  budgets: {
    '2026-11': {
      food: 25000,
      transport: 12000,
      shopping: 20000,
      bills: 45000,
      entertainment: 10000,
      health: 8000
    },
    '2026-10': {
      food: 25000,
      transport: 12000,
      shopping: 22000,
      bills: 45000,
      entertainment: 10000,
      health: 8000
    },
    '2026-09': {
      food: 24000,
      transport: 12000,
      shopping: 18000,
      bills: 45000,
      entertainment: 9000,
      health: 8000
    }
  },
  transactions: [
    // --- November 2026 (Active Month in INR) ---
    {
      id: 'tx-202611-01',
      date: '2026-11-01',
      description: 'Tech Systems Core Salary (Direct Credit)',
      amount: 185000.00,
      type: 'income',
      category: 'salary'
    },
    {
      id: 'tx-202611-02',
      date: '2026-11-02',
      description: 'Gated Society 3BHK Apartment Rent',
      amount: 32000.00,
      type: 'expense',
      category: 'bills'
    },
    {
      id: 'tx-202611-03',
      date: '2026-11-03',
      description: 'Nature’s Basket & Zepto Weekly Groceries',
      amount: 4850.00,
      type: 'expense',
      category: 'food'
    },
    {
      id: 'tx-202611-05',
      date: '2026-11-05',
      description: 'State Electricity Board Power Bill',
      amount: 3450.00,
      type: 'expense',
      category: 'bills'
    },
    {
      id: 'tx-202611-07',
      date: '2026-11-07',
      description: 'Zara & Myntra Festive Apparel',
      amount: 5800.00,
      type: 'expense',
      category: 'shopping'
    },
    {
      id: 'tx-202611-09',
      date: '2026-11-09',
      description: 'HPCL Power95 Fuel & Fastag Auto Top-up',
      amount: 3400.00,
      type: 'expense',
      category: 'transport'
    },
    {
      id: 'tx-202611-10',
      date: '2026-11-10',
      description: 'Fine Dining Buffet with Family',
      amount: 4250.00,
      type: 'expense',
      category: 'food'
    },
    {
      id: 'tx-202611-12',
      date: '2026-11-12',
      description: 'Fintech Mobile UI Consultation Retainer',
      amount: 45000.00,
      type: 'income',
      category: 'freelance'
    },
    {
      id: 'tx-202611-14',
      date: '2026-11-14',
      description: 'Cult.fit Elite Gym Membership Renewal',
      amount: 2200.00,
      type: 'expense',
      category: 'health'
    },
    {
      id: 'tx-202611-16',
      date: '2026-11-16',
      description: 'Netflix 4K & Spotify Premium Family Duo',
      amount: 998.00,
      type: 'expense',
      category: 'entertainment'
    },
    {
      id: 'tx-202611-18',
      date: '2026-11-18',
      description: 'Blinkit Superstore Organic Haul',
      amount: 3120.00,
      type: 'expense',
      category: 'food'
    },
    {
      id: 'tx-202611-19',
      date: '2026-11-19',
      description: 'Uber Premier Airport Ride & Tolls',
      amount: 1450.00,
      type: 'expense',
      category: 'transport'
    },
    {
      id: 'tx-202611-21',
      date: '2026-11-21',
      description: 'Croma Tech Ergonomic Desk Accessories',
      amount: 2850.00,
      type: 'expense',
      category: 'shopping'
    },
    {
      id: 'tx-202611-22',
      date: '2026-11-22',
      description: 'Nifty 50 Index Fund Quarterly Dividend Yield',
      amount: 12500.00,
      type: 'income',
      category: 'investments'
    },
    {
      id: 'tx-202611-24',
      date: '2026-11-24',
      description: 'Blue Tokai Artisan Coffee & Bakery',
      amount: 1150.00,
      type: 'expense',
      category: 'food'
    },
    {
      id: 'tx-202611-26',
      date: '2026-11-26',
      description: 'PVR INOX IMAX 3D Screening & Snacks',
      amount: 1420.00,
      type: 'expense',
      category: 'entertainment'
    },
    {
      id: 'tx-202611-27',
      date: '2026-11-27',
      description: 'Airtel Xstream Gigabit Fiber Internet',
      amount: 1299.00,
      type: 'expense',
      category: 'bills'
    },
    {
      id: 'tx-202611-29',
      date: '2026-11-29',
      description: 'Apollo Pharmacy Daily Health & Vitamins',
      amount: 1180.00,
      type: 'expense',
      category: 'health'
    },

    // --- October 2026 (Historical) ---
    {
      id: 'tx-202610-01',
      date: '2026-10-01',
      description: 'Tech Systems Core Salary',
      amount: 185000.00,
      type: 'income',
      category: 'salary'
    },
    {
      id: 'tx-202610-02',
      date: '2026-10-02',
      description: 'Apartment Monthly Rent',
      amount: 32000.00,
      type: 'expense',
      category: 'bills'
    },
    {
      id: 'tx-202610-04',
      date: '2026-10-04',
      description: 'Supermarket Groceries',
      amount: 14500.00,
      type: 'expense',
      category: 'food'
    },
    {
      id: 'tx-202610-10',
      date: '2026-10-10',
      description: 'Design Sprint Consulting',
      amount: 35000.00,
      type: 'income',
      category: 'freelance'
    },
    {
      id: 'tx-202610-15',
      date: '2026-10-15',
      description: 'Diwali Gifts & Electronics',
      amount: 16500.00,
      type: 'expense',
      category: 'shopping'
    },
    {
      id: 'tx-202610-18',
      date: '2026-10-18',
      description: 'Fuel & Metro Rides',
      amount: 4800.00,
      type: 'expense',
      category: 'transport'
    },
    {
      id: 'tx-202610-25',
      date: '2026-10-25',
      description: 'Utilities & Bills',
      amount: 4500.00,
      type: 'expense',
      category: 'bills'
    },

    // --- September 2026 (Historical) ---
    {
      id: 'tx-202609-01',
      date: '2026-09-01',
      description: 'Tech Systems Core Salary',
      amount: 185000.00,
      type: 'income',
      category: 'salary'
    },
    {
      id: 'tx-202609-02',
      date: '2026-09-02',
      description: 'Apartment Monthly Rent',
      amount: 32000.00,
      type: 'expense',
      category: 'bills'
    },
    {
      id: 'tx-202609-08',
      date: '2026-09-08',
      description: 'Groceries Haul',
      amount: 15200.00,
      type: 'expense',
      category: 'food'
    },
    {
      id: 'tx-202609-14',
      date: '2026-09-14',
      description: 'Vehicle Service & Fuel',
      amount: 6200.00,
      type: 'expense',
      category: 'transport'
    },
    {
      id: 'tx-202609-24',
      date: '2026-09-24',
      description: 'Mutual Fund SIP Payout',
      amount: 11000.00,
      type: 'income',
      category: 'investments'
    }
  ]
};

class StateManager {
  constructor() {
    this.listeners = new Set();
    this.data = this.loadFromStorage();
  }

  loadFromStorage() {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed.transactions && parsed.budgets) {
          const isUntouchedDemo =
            parsed.startingNetWorth === 850000 &&
            JSON.stringify(parsed.transactions) === JSON.stringify(DEFAULT_DEMO_DATA.transactions);
          if (isUntouchedDemo) {
            parsed.startingNetWorth = DEFAULT_DEMO_DATA.startingNetWorth;
          }
          return parsed;
        }
      }
    } catch (e) {
      console.warn('Failed to load state from localStorage, falling back to defaults', e);
    }
    return JSON.parse(JSON.stringify(DEFAULT_DEMO_DATA));
  }

  saveToStorage() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.data));
    } catch (e) {
      console.error('Failed to save state to localStorage', e);
    }
    this.notify();
  }

  resetToDemo() {
    this.data = JSON.parse(JSON.stringify(DEFAULT_DEMO_DATA));
    this.saveToStorage();
  }

  subscribe(callback) {
    this.listeners.add(callback);
    return () => this.listeners.delete(callback);
  }

  notify() {
    for (const callback of this.listeners) {
      try {
        callback(this);
      } catch (err) {
        console.error('Error in state subscriber callback', err);
      }
    }
  }

  // --- Month Management ---
  getSelectedMonth() {
    return this.data.selectedMonth || '2026-11';
  }

  setSelectedMonth(month) {
    this.data.selectedMonth = month;
    if (!this.data.budgets[month]) {
      this.data.budgets[month] = {
        food: 25000,
        transport: 12000,
        shopping: 20000,
        bills: 45000,
        entertainment: 10000,
        health: 8000
      };
    }
    this.saveToStorage();
  }

  getAvailableMonths() {
    const monthsSet = new Set(Object.keys(this.data.budgets));
    this.data.transactions.forEach(t => {
      const m = t.date.substring(0, 7);
      monthsSet.add(m);
    });
    return Array.from(monthsSet).sort().reverse();
  }

  // --- Transactions ---
  getTransactions(month = this.getSelectedMonth()) {
    return this.data.transactions
      .filter(tx => tx.date.startsWith(month))
      .sort((a, b) => new Date(b.date) - new Date(a.date));
  }

  getAllTransactions() {
    return [...this.data.transactions].sort((a, b) => new Date(b.date) - new Date(a.date));
  }

  addTransaction(tx) {
    const newTx = {
      id: 'tx-' + Date.now() + '-' + Math.random().toString(36).substr(2, 6),
      date: tx.date || new Date().toISOString().split('T')[0],
      description: tx.description.trim(),
      amount: parseFloat(tx.amount) || 0,
      type: tx.type, // 'income' or 'expense'
      category: tx.category
    };

    this.data.transactions.unshift(newTx);
    this.saveToStorage();
    return newTx;
  }

  updateTransaction(id, updatedFields) {
    const idx = this.data.transactions.findIndex(t => t.id === id);
    if (idx !== -1) {
      this.data.transactions[idx] = {
        ...this.data.transactions[idx],
        ...updatedFields,
        amount: parseFloat(updatedFields.amount) || this.data.transactions[idx].amount
      };
      this.saveToStorage();
      return this.data.transactions[idx];
    }
    return null;
  }

  deleteTransaction(id) {
    const initialLen = this.data.transactions.length;
    this.data.transactions = this.data.transactions.filter(t => t.id !== id);
    if (this.data.transactions.length !== initialLen) {
      this.saveToStorage();
      return true;
    }
    return false;
  }

  // --- Budgets ---
  getBudgets(month = this.getSelectedMonth()) {
    if (!this.data.budgets[month]) {
      this.data.budgets[month] = {
        food: 25000,
        transport: 12000,
        shopping: 20000,
        bills: 45000,
        entertainment: 10000,
        health: 8000
      };
    }
    return { ...this.data.budgets[month] };
  }

  setBudget(category, amount, month = this.getSelectedMonth()) {
    if (!this.data.budgets[month]) {
      this.data.budgets[month] = {};
    }
    this.data.budgets[month][category] = Math.max(0, parseFloat(amount) || 0);
    this.saveToStorage();
  }

  // --- Tips State ---
  dismissTip(tipKey) {
    if (!this.data.dismissedTips) this.data.dismissedTips = [];
    if (!this.data.dismissedTips.includes(tipKey)) {
      this.data.dismissedTips.push(tipKey);
      this.saveToStorage();
    }
  }

  resetDismissedTips() {
    this.data.dismissedTips = [];
    this.saveToStorage();
  }

  // --- KPI & Analytics Calculations ---
  getKPIs(month = this.getSelectedMonth()) {
    const txs = this.getTransactions(month);
    let totalIncome = 0;
    let totalExpenses = 0;

    txs.forEach(t => {
      if (t.type === 'income') {
        totalIncome += t.amount;
      } else {
        totalExpenses += t.amount;
      }
    });

    const netSavings = totalIncome - totalExpenses;
    const savingsRate = totalIncome > 0 ? (netSavings / totalIncome) * 100 : 0;

    // Previous month comparison
    const [y, m] = month.split('-').map(Number);
    const prevDate = new Date(y, m - 2, 1);
    const prevMonthStr = `${prevDate.getFullYear()}-${String(prevDate.getMonth() + 1).padStart(2, '0')}`;
    const prevTxs = this.getTransactions(prevMonthStr);

    let prevIncome = 0;
    let prevExpenses = 0;
    prevTxs.forEach(t => {
      if (t.type === 'income') prevIncome += t.amount;
      else prevExpenses += t.amount;
    });

    const incomeGrowthPct = prevIncome > 0 ? ((totalIncome - prevIncome) / prevIncome) * 100 : 0;
    const expenseChangePct = prevExpenses > 0 ? ((totalExpenses - prevExpenses) / prevExpenses) * 100 : 0;

    // Cumulative balance calculation
    let cumulativeNet = this.data.startingNetWorth || 850000;
    this.data.transactions.forEach(t => {
      if (t.date.substring(0, 7) <= month) {
        if (t.type === 'income') cumulativeNet += t.amount;
        else cumulativeNet -= t.amount;
      }
    });

    const budgets = this.getBudgets(month);
    const totalBudget = Object.values(budgets).reduce((sum, b) => sum + b, 0);
    const budgetUtilizationPct = totalBudget > 0 ? (totalExpenses / totalBudget) * 100 : 0;

    // Financial Health Score (0 to 100)
    // Based on savings rate (40%), budget adherence (40%), and inflow surplus (20%)
    let healthScore = 50;
    if (savingsRate >= 40) healthScore += 25;
    else if (savingsRate >= 20) healthScore += 15;
    else if (savingsRate > 0) healthScore += 5;
    else healthScore -= 20;

    if (budgetUtilizationPct <= 75) healthScore += 25;
    else if (budgetUtilizationPct <= 90) healthScore += 15;
    else if (budgetUtilizationPct <= 100) healthScore += 5;
    else healthScore -= 20;

    healthScore = Math.max(10, Math.min(98, Math.round(healthScore)));

    return {
      month,
      totalBalance: cumulativeNet,
      totalIncome,
      totalExpenses,
      netSavings,
      savingsRate: Math.max(0, savingsRate),
      totalBudget,
      budgetUtilizationPct,
      incomeGrowthPct,
      expenseChangePct,
      healthScore
    };
  }

  getCategoryBreakdown(month = this.getSelectedMonth()) {
    const txs = this.getTransactions(month);
    const budgets = this.getBudgets(month);
    const breakdown = {};

    Object.keys(CATEGORIES).forEach(catId => {
      if (CATEGORIES[catId].type === 'expense') {
        breakdown[catId] = {
          ...CATEGORIES[catId],
          spent: 0,
          budget: budgets[catId] !== undefined ? budgets[catId] : (CATEGORIES[catId].defaultBudget || 15000),
          percent: 0,
          remaining: 0,
          isOver: false
        };
      }
    });

    txs.forEach(t => {
      if (t.type === 'expense' && breakdown[t.category]) {
        breakdown[t.category].spent += t.amount;
      }
    });

    Object.keys(breakdown).forEach(catId => {
      const item = breakdown[catId];
      item.remaining = item.budget - item.spent;
      item.isOver = item.spent > item.budget;
      item.percent = item.budget > 0 ? (item.spent / item.budget) * 100 : (item.spent > 0 ? 100 : 0);
    });

    return breakdown;
  }

  getHistoricalMonthlyTotals(numMonths = 6) {
    const months = [];
    const [currY, currM] = this.getSelectedMonth().split('-').map(Number);

    for (let i = numMonths - 1; i >= 0; i--) {
      const d = new Date(currY, currM - 1 - i, 1);
      const mStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      const label = d.toLocaleString('en-IN', { month: 'short' });
      months.push({ key: mStr, label });
    }

    const incomeSeries = [];
    const expenseSeries = [];
    const labels = [];

    months.forEach(({ key, label }) => {
      labels.push(label);
      const txs = this.getTransactions(key);
      let inc = 0;
      let exp = 0;
      txs.forEach(t => {
        if (t.type === 'income') inc += t.amount;
        else exp += t.amount;
      });
      incomeSeries.push(inc);
      expenseSeries.push(exp);
    });

    return { labels, incomeSeries, expenseSeries };
  }
}

export const appState = new StateManager();
