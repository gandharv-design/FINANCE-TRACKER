/**
 * VAULT Personal Finance - Main Application Controller
 */

import { appState, CATEGORIES } from './state.js';
import { initCharts, updateCharts, setTrendViewMode, formatINR, formatCompactINR } from './charts.js';
import { initTipsDeck, renderTipsDeck } from './tips.js';
import { authManager, DEMO_PASSWORD, DEMO_EMAIL } from './auth.js';

// Global Toast utility
window.showToast = function (message, type = 'info', title = '') {
  const container = document.getElementById('toast-container');
  if (!container) return;

  const toast = document.createElement('div');
  toast.className = 'toast-item';

  let iconSvg = '';
  let borderStyle = '';

  switch (type) {
    case 'emerald':
    case 'success':
      borderStyle = 'border-emerald-500/30';
      iconSvg = `<div class="w-7 h-7 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center flex-shrink-0">
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/></svg>
      </div>`;
      break;
    case 'rose':
    case 'danger':
      borderStyle = 'border-rose-500/30';
      iconSvg = `<div class="w-7 h-7 rounded-full bg-rose-500/20 text-rose-400 flex items-center justify-center flex-shrink-0">
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/></svg>
      </div>`;
      break;
    case 'amber':
    case 'warning':
      borderStyle = 'border-amber-500/30';
      iconSvg = `<div class="w-7 h-7 rounded-full bg-amber-500/20 text-amber-400 flex items-center justify-center flex-shrink-0">
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/></svg>
      </div>`;
      break;
    case 'indigo':
    default:
      borderStyle = 'border-indigo-500/30';
      iconSvg = `<div class="w-7 h-7 rounded-full bg-indigo-500/20 text-indigo-400 flex items-center justify-center flex-shrink-0">
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
      </div>`;
  }

  toast.innerHTML = `
    ${iconSvg}
    <div class="flex-1 min-w-0">
      ${title ? `<p class="text-xs font-semibold text-white truncate">${title}</p>` : ''}
      <p class="text-xs text-slate-200 leading-snug">${message}</p>
    </div>
    <button class="text-slate-400 hover:text-white p-1" onclick="this.parentElement.remove()">
      <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/></svg>
    </button>
  `;

  container.appendChild(toast);

  setTimeout(() => {
    toast.classList.add('exit');
    setTimeout(() => toast.remove(), 250);
  }, 4000);
};

// Filter & Search State
let ledgerFilter = {
  searchQuery: '',
  category: 'all',
  type: 'all',
  sortBy: 'date-desc'
};

/**
 * Animated Count-Up for numbers (Indian Rupee en-IN format)
 */
const countUpCache = new Map();
function animateValue(elementId, start, end, duration = 800, isCurrency = true, isPercent = false) {
  const obj = document.getElementById(elementId);
  if (!obj) return;

  const currentCached = countUpCache.get(elementId);
  if (currentCached !== undefined) {
    start = currentCached;
  }
  countUpCache.set(elementId, end);

  let startTimestamp = null;
  const step = (timestamp) => {
    if (!startTimestamp) startTimestamp = timestamp;
    const progress = Math.min((timestamp - startTimestamp) / duration, 1);
    // Ease-out expo
    const easeProgress = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
    const current = start + (end - start) * easeProgress;

    if (isCurrency) {
      obj.textContent = '₹' + current.toLocaleString('en-IN', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
      });
    } else if (isPercent) {
      obj.textContent = current.toFixed(1) + '%';
    } else {
      obj.textContent = Math.round(current).toLocaleString('en-IN');
    }

    if (progress < 1) {
      window.requestAnimationFrame(step);
    } else {
      if (isCurrency) {
        obj.textContent = '₹' + end.toLocaleString('en-IN', {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2
        });
      } else if (isPercent) {
        obj.textContent = end.toFixed(1) + '%';
      }
    }
  };
  window.requestAnimationFrame(step);
}

// Format date nicely
function formatDateDisplay(dateStr) {
  const parts = dateStr.split('-');
  if (parts.length === 3) {
    const d = new Date(parts[0], parts[1] - 1, parts[2]);
    return d.toLocaleDateString('en-IN', { month: 'short', day: 'numeric', year: 'numeric' });
  }
  return dateStr;
}

/**
 * Update Hero KPI Summary Row & Visual Figures
 */
function updateHeroKPIs() {
  const kpis = appState.getKPIs();

  animateValue('kpiTotalBalance', 0, kpis.totalBalance, 700, true);
  animateValue('kpiMonthlyIncome', 0, kpis.totalIncome, 700, true);
  animateValue('kpiTotalExpenses', 0, kpis.totalExpenses, 700, true);
  animateValue('kpiSavingsRate', 0, kpis.savingsRate, 700, false, true);

  // Net surplus tag
  const balanceTrendEl = document.getElementById('kpiBalanceTrend');
  if (balanceTrendEl) {
    const sign = kpis.netSavings >= 0 ? '+' : '';
    balanceTrendEl.textContent = `${sign}${formatINR(Math.round(kpis.netSavings))} net this month`;
    balanceTrendEl.className = `text-[11px] font-semibold px-2 py-0.5 rounded-full inline-flex items-center gap-1 ${
      kpis.netSavings >= 0 ? 'badge-emerald' : 'badge-rose'
    }`;
  }

  // Income growth badge
  const incomeTrendEl = document.getElementById('kpiIncomeTrend');
  if (incomeTrendEl) {
    const growthSign = kpis.incomeGrowthPct >= 0 ? '+' : '';
    incomeTrendEl.textContent = `${growthSign}${kpis.incomeGrowthPct.toFixed(1)}% vs last mo`;
    incomeTrendEl.className = `text-[11px] font-semibold px-2 py-0.5 rounded-full inline-flex items-center gap-1 ${
      kpis.incomeGrowthPct >= 0 ? 'badge-emerald' : 'badge-amber'
    }`;
  }

  // Expense budget usage badge
  const expenseTrendEl = document.getElementById('kpiExpenseTrend');
  if (expenseTrendEl) {
    expenseTrendEl.textContent = `${Math.round(kpis.budgetUtilizationPct)}% of monthly budget`;
    expenseTrendEl.className = `text-[11px] font-semibold px-2 py-0.5 rounded-full inline-flex items-center gap-1 ${
      kpis.budgetUtilizationPct > 100
        ? 'badge-rose'
        : kpis.budgetUtilizationPct > 80
        ? 'badge-amber'
        : 'badge-emerald'
    }`;
  }

  // Savings rate status badge
  const savingsTrendEl = document.getElementById('kpiSavingsTrend');
  if (savingsTrendEl) {
    let label = 'On Track';
    let badgeClass = 'badge-emerald';
    if (kpis.savingsRate >= 40) {
      label = 'Super Saver (40%+)';
      badgeClass = 'badge-violet';
    } else if (kpis.savingsRate >= 20) {
      label = 'Healthy Pace (20%+)';
      badgeClass = 'badge-silver';
    } else if (kpis.savingsRate > 0) {
      label = 'Modest Savings';
      badgeClass = 'badge-amber';
    } else {
      label = 'Deficit Mode';
      badgeClass = 'badge-rose';
    }
    savingsTrendEl.textContent = label;
    savingsTrendEl.className = `text-[11px] font-semibold px-2 py-0.5 rounded-full inline-flex items-center gap-1 ${badgeClass}`;
  }

  // Update Visual Figures & Financial Health Gauge Banner
  const healthCircle = document.getElementById('healthScoreCircle');
  const healthValue = document.getElementById('healthScoreValue');
  const healthTier = document.getElementById('healthScoreTier');
  const heroSurplusCompact = document.getElementById('heroSurplusCompact');

  if (healthCircle && healthValue) {
    healthValue.textContent = kpis.healthScore;
    const circumference = 238.76;
    const offset = circumference - (kpis.healthScore / 100) * circumference;
    healthCircle.style.strokeDashoffset = offset;

    if (healthTier) {
      if (kpis.healthScore >= 80) {
        healthTier.textContent = 'Prime Standing (Top 5%)';
        healthTier.className = 'text-[11px] font-bold text-violet-300 mt-0.5';
      } else if (kpis.healthScore >= 60) {
        healthTier.textContent = 'Disciplined Standing';
        healthTier.className = 'text-[11px] font-bold text-emerald-400 mt-0.5';
      } else {
        healthTier.textContent = 'Attention Needed';
        healthTier.className = 'text-[11px] font-bold text-amber-400 mt-0.5';
      }
    }
  }

  if (heroSurplusCompact) {
    const yearly = kpis.netSavings * 12;
    heroSurplusCompact.textContent = formatINR(yearly);
  }
}

/**
 * Render Category Budget Planner Cards with Interactive Range Sliders (INR)
 */
function renderBudgetPlanner() {
  const container = document.getElementById('budgetCategoryGrid');
  if (!container) return;

  const breakdown = appState.getCategoryBreakdown();

  container.innerHTML = Object.values(breakdown)
    .map(cat => {
      const pct = Math.min(cat.percent, 100);
      let progressClass = 'progress-safe';
      let statusBadge = '';

      if (cat.percent >= 100) {
        progressClass = 'progress-danger';
        const overAmt = formatINR(Math.round(cat.spent - cat.budget));
        statusBadge = `<span class="text-[10px] uppercase tracking-wide font-bold px-2 py-0.5 rounded badge-rose">Over Budget (+${overAmt})</span>`;
      } else if (cat.percent >= 70) {
        progressClass = 'progress-warn';
        statusBadge = `<span class="text-[10px] uppercase tracking-wide font-medium px-2 py-0.5 rounded badge-amber">${Math.round(cat.percent)}% Used</span>`;
      } else {
        progressClass = 'progress-safe';
        statusBadge = `<span class="text-[10px] uppercase tracking-wide font-medium px-2 py-0.5 rounded badge-emerald">${Math.round(cat.percent)}% Safe</span>`;
      }

      const remainingText = cat.isOver
        ? `Exceeded by ${formatINR(Math.round(cat.spent - cat.budget))}`
        : `${formatINR(Math.round(cat.remaining))} left of ${formatINR(Math.round(cat.budget))}`;

      return `
        <div class="bento-card p-4 transition-all hover:border-violet-500/40" id="budget-card-${cat.id}">
          <div class="flex items-center justify-between mb-2">
            <div class="flex items-center gap-2.5">
              <div class="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0" style="background-color: ${cat.color}20; color: ${cat.color}">
                ${getCategoryIconSvg(cat.icon)}
              </div>
              <div>
                <h4 class="text-xs font-semibold text-white tracking-wide">${cat.name}</h4>
                <p class="text-[11px] text-silverMuted font-mono-nums">${remainingText}</p>
              </div>
            </div>
            ${statusBadge}
          </div>

          <!-- Progress Bar -->
          <div class="w-full bg-slate-900/90 rounded-full h-2 mb-3 overflow-hidden p-0.5 border border-silver-border">
            <div class="progress-bar-fill h-full rounded-full ${progressClass}" style="width: ${pct}%"></div>
          </div>

          <!-- Amount summary & Live Slider -->
          <div class="flex items-center justify-between text-xs mb-1.5 font-mono-nums">
            <span class="text-silverMuted">Spent: <strong class="text-white">${formatINR(Math.round(cat.spent))}</strong></span>
            <div class="flex items-center gap-1">
              <span class="text-silverMuted">Cap:</span>
              <span class="font-bold text-violet-400" id="budget-val-${cat.id}">${formatINR(Math.round(cat.budget))}</span>
            </div>
          </div>

          <!-- Interactive Range Slider -->
          <div class="pt-1">
            <div class="flex items-center gap-2">
              <span class="text-[10px] font-mono-nums text-silverMuted">₹1k</span>
              <input 
                type="range" 
                class="budget-slider" 
                data-category="${cat.id}"
                min="1000" 
                max="100000" 
                step="500" 
                value="${cat.budget}"
                aria-label="Set monthly budget for ${cat.name}"
              />
              <span class="text-[10px] font-mono-nums text-silverMuted">₹1L</span>
            </div>
          </div>
        </div>
      `;
    })
    .join('');

  // Attach Slider Listeners
  container.querySelectorAll('input.budget-slider').forEach(slider => {
    slider.addEventListener('input', (e) => {
      const catId = e.target.getAttribute('data-category');
      const newBudget = parseFloat(e.target.value);
      
      const valDisplay = document.getElementById(`budget-val-${catId}`);
      if (valDisplay) valDisplay.textContent = `${formatINR(newBudget)}`;

      // Update state
      appState.setBudget(catId, newBudget);
      
      // Update this category card UI live
      const card = document.getElementById(`budget-card-${catId}`);
      if (card) {
        const breakdown = appState.getCategoryBreakdown();
        const cat = breakdown[catId];
        if (cat) {
          const pct = Math.min(cat.percent, 100);
          const progressBar = card.querySelector('.progress-bar-fill');
          if (progressBar) {
            progressBar.style.width = `${pct}%`;
            progressBar.className = `progress-bar-fill h-full rounded-full ${
              cat.percent >= 100 ? 'progress-danger' : cat.percent >= 70 ? 'progress-warn' : 'progress-safe'
            }`;
          }
          const remainingEl = card.querySelector('p.font-mono-nums');
          if (remainingEl) {
            remainingEl.textContent = cat.isOver
              ? `Exceeded by ${formatINR(Math.round(cat.spent - cat.budget))}`
              : `${formatINR(Math.round(cat.remaining))} left of ${formatINR(Math.round(cat.budget))}`;
          }
        }
      }

      // Real-time update progress bar & KPIs
      updateHeroKPIs();
      updateCharts();
      renderTipsDeck();
    });

    slider.addEventListener('change', (e) => {
      const catId = e.target.getAttribute('data-category');
      renderBudgetPlanner();
      window.showToast(`Updated ${catId.toUpperCase()} budget limit`, 'violet');
    });
  });
}

/**
 * Returns Category Icon SVG
 */
function getCategoryIconSvg(iconName) {
  switch (iconName) {
    case 'utensils':
      return `<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M18 8h1a4 4 0 010 8h-1M2 8h16v9a4 4 0 01-4 4H6a4 4 0 01-4-4V8z"/><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 1v3M10 1v3M14 1v3"/></svg>`;
    case 'car':
      return `<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 17a2 2 0 11-4 0 2 2 0 014 0zM19 17a2 2 0 11-4 0 2 2 0 014 0z"/><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16V6a1 1 0 00-1-1H4a1 1 0 00-1 1v10a1 1 0 001 1h1m8-1a1 1 0 01-1 1H9m4-1V8a1 1 0 011-1h2.586a1 1 0 01.707.293l3.414 3.414a1 1 0 01.293.707V16a1 1 0 01-1 1h-1m-6-1a1 1 0 001 1h1M5 17a2 2 0 104 0m-4 0a2 2 0 114 0m6 0a2 2 0 104 0m-4 0a2 2 0 114 0"/></svg>`;
    case 'shopping-bag':
      return `<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"/></svg>`;
    case 'zap':
      return `<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z"/></svg>`;
    case 'film':
      return `<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 4v16M17 4v16M3 8h4m10 0h4M3 12h18M3 16h4m10 0h4M4 20h16a1 1 0 001-1V5a1 1 0 00-1-1H4a1 1 0 00-1 1v14a1 1 0 001 1z"/></svg>`;
    case 'heart-pulse':
      return `<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"/></svg>`;
    case 'briefcase':
      return `<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/></svg>`;
    case 'laptop':
      return `<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/></svg>`;
    case 'trending-up':
      return `<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"/></svg>`;
    default:
      return `<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"/></svg>`;
  }
}

/**
 * Populate Quick-Add Category Dropdown based on Type
 */
function updateQuickAddCategoryOptions(type = 'expense') {
  const select = document.getElementById('quickAddCategory');
  if (!select) return;

  const filtered = Object.values(CATEGORIES).filter(c => c.type === type);
  select.innerHTML = filtered
    .map(c => `<option value="${c.id}">${c.name}</option>`)
    .join('');
}

/**
 * Filterable & Searchable Transaction Ledger
 */
function renderLedger() {
  const container = document.getElementById('ledgerTbody');
  const countBadge = document.getElementById('ledgerCountBadge');
  if (!container) return;

  let txs = appState.getTransactions();

  // Search filter
  if (ledgerFilter.searchQuery) {
    const q = ledgerFilter.searchQuery.toLowerCase();
    txs = txs.filter(t => {
      const cat = CATEGORIES[t.category]?.name || '';
      return t.description.toLowerCase().includes(q) ||
             cat.toLowerCase().includes(q) ||
             t.amount.toString().includes(q);
    });
  }

  // Category filter
  if (ledgerFilter.category !== 'all') {
    txs = txs.filter(t => t.category === ledgerFilter.category);
  }

  // Type filter
  if (ledgerFilter.type !== 'all') {
    txs = txs.filter(t => t.type === ledgerFilter.type);
  }

  // Sort
  txs.sort((a, b) => {
    switch (ledgerFilter.sortBy) {
      case 'date-asc':
        return new Date(a.date) - new Date(b.date);
      case 'amount-desc':
        return b.amount - a.amount;
      case 'amount-asc':
        return a.amount - b.amount;
      case 'date-desc':
      default:
        return new Date(b.date) - new Date(a.date);
    }
  });

  if (countBadge) {
    countBadge.textContent = `${txs.length} record${txs.length === 1 ? '' : 's'}`;
  }

  if (txs.length === 0) {
    container.innerHTML = `
      <tr>
        <td colspan="5" class="py-12 text-center text-slate-500">
          <div class="flex flex-col items-center justify-center gap-2">
            <svg class="w-8 h-8 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"/></svg>
            <p class="text-sm">No transactions match your search criteria.</p>
            <button id="clearLedgerFiltersBtn" class="text-xs text-indigo-400 hover:text-indigo-300 underline mt-1">
              Reset Filters
            </button>
          </div>
        </td>
      </tr>
    `;
    document.getElementById('clearLedgerFiltersBtn')?.addEventListener('click', () => {
      ledgerFilter.searchQuery = '';
      ledgerFilter.category = 'all';
      ledgerFilter.type = 'all';
      document.getElementById('ledgerSearchInput').value = '';
      document.querySelectorAll('.filter-pill').forEach(p => p.classList.remove('active', 'bg-indigo-600', 'text-white'));
      document.querySelector('.filter-pill[data-category="all"]')?.classList.add('active', 'bg-indigo-600', 'text-white');
      renderLedger();
    });
    return;
  }

  container.innerHTML = txs
    .map(tx => {
      const catInfo = CATEGORIES[tx.category] || { name: tx.category, color: '#94a3b8', icon: 'zap' };
      const isIncome = tx.type === 'income';
      const amountClass = isIncome ? 'text-emerald-400' : 'text-rose-400';
      const amountPrefix = isIncome ? '+' : '-';

      return `
        <tr class="ledger-row border-b border-white/[0.04]" id="tx-row-${tx.id}">
          <!-- Transaction Info -->
          <td class="py-3 px-4">
            <div class="flex items-center gap-3">
              <div class="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0" style="background-color: ${catInfo.color}20; color: ${catInfo.color}">
                ${getCategoryIconSvg(catInfo.icon)}
              </div>
              <div class="min-w-0">
                <p class="text-xs font-semibold text-white truncate max-w-xs md:max-w-md">${escapeHtml(tx.description)}</p>
                <div class="flex items-center gap-2 mt-0.5">
                  <span class="inline-block w-1.5 h-1.5 rounded-full" style="background-color: ${catInfo.color}"></span>
                  <span class="text-[11px] text-slate-400 truncate">${catInfo.name}</span>
                </div>
              </div>
            </div>
          </td>

          <!-- Date -->
          <td class="py-3 px-4 text-xs text-slate-400 font-mono-nums whitespace-nowrap">
            ${formatDateDisplay(tx.date)}
          </td>

          <!-- Type Badge -->
          <td class="py-3 px-4 whitespace-nowrap">
            <span class="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wider ${
              isIncome ? 'badge-emerald' : 'badge-rose'
            }">
              ${tx.type}
            </span>
          </td>

          <!-- Amount -->
          <td class="py-3 px-4 text-right font-mono-nums text-xs font-bold ${amountClass} whitespace-nowrap">
            ${amountPrefix}${formatINR(tx.amount)}
          </td>

          <!-- Actions -->
          <td class="py-3 px-4 text-right whitespace-nowrap">
            <div class="flex items-center justify-end gap-1">
              <button 
                class="edit-tx-btn p-1.5 rounded hover:bg-slate-700/60 text-slate-400 hover:text-indigo-400 transition-colors"
                data-id="${tx.id}"
                title="Edit Transaction"
              >
                <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"/></svg>
              </button>
              <button 
                class="delete-tx-btn p-1.5 rounded hover:bg-rose-500/20 text-slate-400 hover:text-rose-400 transition-colors"
                data-id="${tx.id}"
                title="Delete Transaction"
              >
                <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
              </button>
            </div>
          </td>
        </tr>
      `;
    })
    .join('');

  // Bind edit & delete buttons
  container.querySelectorAll('.edit-tx-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const id = e.currentTarget.getAttribute('data-id');
      openEditModal(id);
    });
  });

  container.querySelectorAll('.delete-tx-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const id = e.currentTarget.getAttribute('data-id');
      handleDeleteTransaction(id);
    });
  });
}

function escapeHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

/**
 * Handle Delete Transaction with smooth exit transition
 */
function handleDeleteTransaction(id) {
  const row = document.getElementById(`tx-row-${id}`);
  if (row) {
    row.classList.add('ledger-row-exit');
    setTimeout(() => {
      appState.deleteTransaction(id);
      window.showToast('Transaction removed', 'rose');
    }, 280);
  } else {
    appState.deleteTransaction(id);
  }
}

/**
 * Edit Transaction Modal Handling
 */
let editingTransactionId = null;

function openEditModal(id) {
  const tx = appState.getAllTransactions().find(t => t.id === id);
  if (!tx) return;

  editingTransactionId = id;
  const modal = document.getElementById('editTxModal');
  if (!modal) return;

  document.getElementById('editTxDesc').value = tx.description;
  document.getElementById('editTxAmount').value = tx.amount;
  document.getElementById('editTxDate').value = tx.date;
  document.getElementById('editTxType').value = tx.type;

  // Populate categories based on type
  updateEditModalCategoryOptions(tx.type);
  document.getElementById('editTxCategory').value = tx.category;

  modal.classList.remove('hidden');
  modal.classList.add('flex');
}

function closeEditModal() {
  const modal = document.getElementById('editTxModal');
  if (!modal) return;
  modal.classList.add('hidden');
  modal.classList.remove('flex');
  editingTransactionId = null;
}

function updateEditModalCategoryOptions(type) {
  const select = document.getElementById('editTxCategory');
  if (!select) return;
  const filtered = Object.values(CATEGORIES).filter(c => c.type === type);
  select.innerHTML = filtered
    .map(c => `<option value="${c.id}">${c.name}</option>`)
    .join('');
}

/**
 * Quick-Add Form Submission
 */
function setupQuickAddBar() {
  const form = document.getElementById('quickAddForm');
  const typeIncomeRadio = document.getElementById('typeIncome');
  const typeExpenseRadio = document.getElementById('typeExpense');
  const dateInput = document.getElementById('quickAddDate');

  // Set default date to today or current active month
  if (dateInput) {
    const today = new Date().toISOString().split('T')[0];
    dateInput.value = today;
  }

  // Type change listeners
  const handleTypeChange = (type) => {
    updateQuickAddCategoryOptions(type);
    const labelExpense = document.getElementById('labelExpense');
    const labelIncome = document.getElementById('labelIncome');

    if (labelExpense && labelIncome) {
      const expSpan = labelExpense.querySelector('span');
      const incSpan = labelIncome.querySelector('span');
      if (type === 'income') {
        if (incSpan) incSpan.className = 'text-white font-semibold flex items-center justify-center gap-1.5 bg-emerald-600/30 border border-emerald-500/50 rounded-lg py-1 px-2 shadow-sm';
        if (expSpan) expSpan.className = 'text-slate-400 hover:text-white flex items-center justify-center gap-1.5 py-1 px-2 border border-transparent';
      } else {
        if (expSpan) expSpan.className = 'text-white font-semibold flex items-center justify-center gap-1.5 bg-rose-600/30 border border-rose-500/50 rounded-lg py-1 px-2 shadow-sm';
        if (incSpan) incSpan.className = 'text-slate-400 hover:text-white flex items-center justify-center gap-1.5 py-1 px-2 border border-transparent';
      }
    }
  };

  typeIncomeRadio?.addEventListener('change', () => handleTypeChange('income'));
  typeExpenseRadio?.addEventListener('change', () => handleTypeChange('expense'));
  handleTypeChange('expense');

  form?.addEventListener('submit', (e) => {
    e.preventDefault();

    const descInput = document.getElementById('quickAddDesc');
    const amountInput = document.getElementById('quickAddAmount');
    const categorySelect = document.getElementById('quickAddCategory');
    const type = typeIncomeRadio?.checked ? 'income' : 'expense';
    const date = dateInput?.value || new Date().toISOString().split('T')[0];

    const description = descInput?.value.trim();
    const amount = parseFloat(amountInput?.value);

    if (!description) {
      window.showToast('Please enter a description', 'amber');
      descInput?.focus();
      return;
    }

    if (isNaN(amount) || amount <= 0) {
      window.showToast('Please enter a valid amount greater than ₹0', 'amber');
      amountInput?.focus();
      return;
    }

    // Add transaction
    appState.addTransaction({
      description,
      amount,
      type,
      category: categorySelect.value,
      date
    });

    // Check if month differs from selected
    const txMonth = date.substring(0, 7);
    if (txMonth !== appState.getSelectedMonth()) {
      appState.setSelectedMonth(txMonth);
      updateMonthSelector();
    }

    // Reset inputs
    descInput.value = '';
    amountInput.value = '';
    descInput.focus();

    if (type === 'income' && amount >= 25000 && typeof confetti === 'function') {
      confetti({ particleCount: 90, spread: 75, colors: ['#8b5cf6', '#cbd5e1', '#ffffff', '#10b981'], origin: { y: 0.6 } });
    }

    window.showToast(
      `${type === 'income' ? '+' : '-'}${formatINR(amount)} recorded!`,
      type === 'income' ? 'emerald' : 'violet',
      'Transaction Added'
    );
  });
}

/**
 * Month Selector Setup
 */
function updateMonthSelector() {
  const select = document.getElementById('monthSelector');
  if (!select) return;

  const months = appState.getAvailableMonths();
  const current = appState.getSelectedMonth();

  select.innerHTML = months
    .map(m => {
      const [y, mo] = m.split('-').map(Number);
      const d = new Date(y, mo - 1, 1);
      const label = d.toLocaleString('en-IN', { month: 'long', year: 'numeric' });
      return `<option value="${m}" ${m === current ? 'selected' : ''}>${label}</option>`;
    })
    .join('');
}

function setupMonthSelector() {
  const select = document.getElementById('monthSelector');
  if (!select) return;

  updateMonthSelector();

  select.addEventListener('change', (e) => {
    appState.setSelectedMonth(e.target.value);
    window.showToast(`Switched view to ${select.options[select.selectedIndex].text}`, 'indigo');
  });
}

/**
 * Filter Pills & Search in Ledger
 */
function setupLedgerControls() {
  const searchInput = document.getElementById('ledgerSearchInput');
  const sortSelect = document.getElementById('ledgerSortSelect');
  const typeFilterSelect = document.getElementById('ledgerTypeFilter');
  const categoryPillsContainer = document.getElementById('categoryPillsContainer');

  searchInput?.addEventListener('input', (e) => {
    ledgerFilter.searchQuery = e.target.value;
    renderLedger();
  });

  sortSelect?.addEventListener('change', (e) => {
    ledgerFilter.sortBy = e.target.value;
    renderLedger();
  });

  typeFilterSelect?.addEventListener('change', (e) => {
    ledgerFilter.type = e.target.value;
    renderLedger();
  });

  // Render Category Filter Pills
  if (categoryPillsContainer) {
    const expensePills = Object.values(CATEGORIES)
      .filter(c => c.type === 'expense')
      .map(c => `
        <button 
          class="filter-pill px-3 py-1 text-xs rounded-full border border-slate-700/80 text-silverMuted hover:text-white hover:border-violet-500/50 whitespace-nowrap transition-all"
          data-category="${c.id}"
        >
          ${c.name}
        </button>
      `).join('');

    categoryPillsContainer.innerHTML = `
      <button 
        class="filter-pill active px-3 py-1 text-xs rounded-full bg-violet-600 text-white font-medium whitespace-nowrap transition-all shadow-sm shadow-violet-500/30"
        data-category="all"
      >
        All Categories
      </button>
      ${expensePills}
    `;

    categoryPillsContainer.querySelectorAll('.filter-pill').forEach(pill => {
      pill.addEventListener('click', (e) => {
        categoryPillsContainer.querySelectorAll('.filter-pill').forEach(p => {
          p.classList.remove('active', 'bg-violet-600', 'text-white', 'font-medium', 'shadow-sm', 'shadow-violet-500/30');
          p.classList.add('text-silverMuted', 'border-slate-700/80');
        });
        pill.classList.add('active', 'bg-violet-600', 'text-white', 'font-medium', 'shadow-sm', 'shadow-violet-500/30');
        pill.classList.remove('text-silverMuted', 'border-slate-700/80');

        ledgerFilter.category = pill.getAttribute('data-category');
        renderLedger();
      });
    });
  }

  // Export CSV
  document.getElementById('exportCsvBtn')?.addEventListener('click', () => {
    exportTransactionsToCSV();
  });
}

function exportTransactionsToCSV() {
  const txs = appState.getTransactions();
  if (txs.length === 0) {
    window.showToast('No transactions to export', 'amber');
    return;
  }

  const headers = ['Date', 'Description', 'Type', 'Category', 'Amount (INR / ₹)'];
  const rows = txs.map(t => [
    t.date,
    `"${t.description.replace(/"/g, '""')}"`,
    t.type,
    CATEGORIES[t.category]?.name || t.category,
    t.amount.toFixed(2)
  ]);

  const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
  const encodedUri = encodeURI(csvContent);
  const link = document.createElement('a');
  link.setAttribute('href', encodedUri);
  link.setAttribute('download', `vault_inr_transactions_${appState.getSelectedMonth()}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  window.showToast('INR Ledger CSV downloaded', 'emerald');
}

/**
 * Setup Edit Modal Listeners
 */
function setupEditModal() {
  const modal = document.getElementById('editTxModal');
  const form = document.getElementById('editTxForm');
  const cancelBtn = document.getElementById('cancelEditBtn');
  const closeBtn = document.getElementById('closeEditModalBtn');
  const typeSelect = document.getElementById('editTxType');

  typeSelect?.addEventListener('change', (e) => {
    updateEditModalCategoryOptions(e.target.value);
  });

  cancelBtn?.addEventListener('click', closeEditModal);
  closeBtn?.addEventListener('click', closeEditModal);

  modal?.addEventListener('click', (e) => {
    if (e.target === modal) closeEditModal();
  });

  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!editingTransactionId) return;

    const desc = document.getElementById('editTxDesc').value.trim();
    const amount = parseFloat(document.getElementById('editTxAmount').value);
    const date = document.getElementById('editTxDate').value;
    const type = document.getElementById('editTxType').value;
    const category = document.getElementById('editTxCategory').value;

    if (!desc || isNaN(amount) || amount <= 0) {
      window.showToast('Please check the values entered', 'amber');
      return;
    }

    appState.updateTransaction(editingTransactionId, {
      description: desc,
      amount,
      date,
      type,
      category
    });

    closeEditModal();
    window.showToast('Transaction updated', 'emerald');
  });
}

/**
 * Setup Header Buttons
 */
function setupHeaderActions() {
  document.getElementById('resetDemoBtn')?.addEventListener('click', () => {
    if (confirm('Reset all demo data and budgets to factory defaults?')) {
      appState.resetToDemo();
      updateMonthSelector();
      window.showToast('Demo data successfully restored!', 'emerald');
    }
  });

  // Chart View Toggle (Line vs Bar)
  const lineToggleBtn = document.getElementById('chartViewLineBtn');
  const barToggleBtn = document.getElementById('chartViewBarBtn');

  lineToggleBtn?.addEventListener('click', () => {
    lineToggleBtn.classList.add('bg-violet-600', 'text-white');
    lineToggleBtn.classList.remove('text-silverMuted');
    barToggleBtn?.classList.remove('bg-violet-600', 'text-white');
    barToggleBtn?.classList.add('text-silverMuted');
    setTrendViewMode('line');
  });

  barToggleBtn?.addEventListener('click', () => {
    barToggleBtn.classList.add('bg-violet-600', 'text-white');
    barToggleBtn.classList.remove('text-silverMuted');
    lineToggleBtn?.classList.remove('bg-violet-600', 'text-white');
    lineToggleBtn?.classList.add('text-silverMuted');
    setTrendViewMode('bar');
  });
}

/**
 * Setup Left Sidebar Navigation Menu & Mobile Drawer
 */
function setupSidebarNavigation() {
  const sidebar = document.getElementById('appSidebar');
  const backdrop = document.getElementById('sidebarBackdrop');
  const openBtn = document.getElementById('openSidebarBtn');
  const closeBtn = document.getElementById('closeSidebarBtn');
  const navTabs = document.querySelectorAll('.nav-tab-btn');

  // Open mobile sidebar
  openBtn?.addEventListener('click', () => {
    sidebar?.classList.remove('-translate-x-full');
    backdrop?.classList.remove('hidden');
  });

  // Close mobile sidebar
  const closeSidebar = () => {
    sidebar?.classList.add('-translate-x-full');
    backdrop?.classList.add('hidden');
  };

  closeBtn?.addEventListener('click', closeSidebar);
  backdrop?.addEventListener('click', closeSidebar);

  // Tab click & smooth scrolling
  navTabs.forEach(tab => {
    tab.addEventListener('click', (e) => {
      navTabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');

      if (window.innerWidth < 768) {
        closeSidebar();
      }
    });
  });

  // ScrollSpy to sync active tab with scroll position
  const sections = [
    { id: 'section-home', tabId: 'tab-home' },
    { id: 'section-budgets', tabId: 'tab-budgets' },
    { id: 'section-analytics', tabId: 'tab-analytics' },
    { id: 'section-insights', tabId: 'tab-insights' },
    { id: 'section-ledger', tabId: 'tab-ledger' }
  ];

  const observerOptions = {
    root: null,
    rootMargin: '-20% 0px -70% 0px',
    threshold: 0
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const matching = sections.find(s => s.id === entry.target.id);
        if (matching) {
          navTabs.forEach(t => t.classList.remove('active'));
          document.getElementById(matching.tabId)?.classList.add('active');
        }
      }
    });
  }, observerOptions);

  sections.forEach(s => {
    const el = document.getElementById(s.id);
    if (el) observer.observe(el);
  });
}

/**
 * Setup Authentication, Login Screen & Logout Controller
 */
function setupAuthentication() {
  const loginScreen = document.getElementById('loginScreen');
  const appLayout = document.getElementById('appLayout');
  const loginForm = document.getElementById('loginForm');
  const loginEmail = document.getElementById('loginEmail');
  const loginPassword = document.getElementById('loginPassword');
  const loginCard = document.getElementById('loginCard');
  const loginErrorBanner = document.getElementById('loginErrorBanner');
  const loginErrorText = document.getElementById('loginErrorText');
  const fillDemoPassBtn = document.getElementById('fillDemoPassBtn');
  const togglePassBtn = document.getElementById('togglePasswordVisibilityBtn');
  const eyeIcon = document.getElementById('eyeIcon');
  const rememberMeCheckbox = document.getElementById('rememberMeCheckbox');
  const lockVaultBtn = document.getElementById('lockVaultBtn');
  const sidebarUserName = document.getElementById('sidebarUserName');
  const sidebarUserEmail = document.getElementById('sidebarUserEmail');

  const updateAuthUI = () => {
    const isAuth = authManager.isAuthenticated();
    if (isAuth) {
      loginScreen?.classList.add('hidden');
      appLayout?.classList.remove('hidden');

      const user = authManager.getUser();
      if (sidebarUserEmail) sidebarUserEmail.textContent = user.email;
      if (sidebarUserName) sidebarUserName.textContent = user.name;

      // Refresh charts and numbers when layout becomes visible
      setTimeout(() => {
        updateHeroKPIs();
        updateCharts();
      }, 50);
    } else {
      loginScreen?.classList.remove('hidden');
      appLayout?.classList.add('hidden');
      loginPassword.value = '';
      loginErrorBanner?.classList.add('hidden');
    }
  };

  // Initial State Check
  updateAuthUI();

  // Quick fill demo password
  fillDemoPassBtn?.addEventListener('click', () => {
    if (loginPassword) {
      loginPassword.value = DEMO_PASSWORD;
      loginPassword.focus();
      window.showToast('Demo password filled: vault2026', 'violet');
    }
  });

  // Toggle Password Show/Hide
  let isPasswordVisible = false;
  togglePassBtn?.addEventListener('click', () => {
    isPasswordVisible = !isPasswordVisible;
    if (loginPassword) {
      loginPassword.type = isPasswordVisible ? 'text' : 'password';
    }
    if (eyeIcon) {
      eyeIcon.innerHTML = isPasswordVisible
        ? `<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l18 18"/>`
        : `<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/>`;
    }
  });

  // Login Form Submission
  loginForm?.addEventListener('submit', (e) => {
    e.preventDefault();

    const email = loginEmail?.value;
    const password = loginPassword?.value;
    const rememberMe = rememberMeCheckbox?.checked ?? true;

    const result = authManager.login(email, password, rememberMe);

    if (result.success) {
      loginErrorBanner?.classList.add('hidden');
      updateAuthUI();

      if (typeof confetti === 'function') {
        confetti({
          particleCount: 80,
          spread: 70,
          colors: ['#8b5cf6', '#cbd5e1', '#ffffff', '#10b981'],
          origin: { y: 0.5 }
        });
      }

      window.showToast(`Welcome back, ${result.user.name}!`, 'emerald', 'Vault Unlocked');
    } else {
      if (loginErrorBanner && loginErrorText) {
        loginErrorText.textContent = result.error;
        loginErrorBanner.classList.remove('hidden');
      }

      // Add shake animation
      loginCard?.classList.add('shake-error');
      setTimeout(() => loginCard?.classList.remove('shake-error'), 450);
      loginPassword?.focus();
    }
  });

  // Lock Vault / Sign Out
  lockVaultBtn?.addEventListener('click', () => {
    if (confirm('Lock the Vault and sign out?')) {
      authManager.logout();
      updateAuthUI();
      window.showToast('Vault locked securely', 'violet', 'Signed Out');
    }
  });
}

/**
 * Main Application Bootstrapper
 */
document.addEventListener('DOMContentLoaded', () => {
  // 1. Initialize Views & Controls
  updateHeroKPIs();
  renderBudgetPlanner();
  initCharts();
  initTipsDeck();
  renderLedger();

  // 2. Setup interactive listeners
  setupAuthentication();
  setupSidebarNavigation();
  setupQuickAddBar();
  setupMonthSelector();
  setupLedgerControls();
  setupEditModal();
  setupHeaderActions();

  // 3. Subscribe to reactive state updates
  appState.subscribe(() => {
    updateHeroKPIs();
    renderBudgetPlanner();
    updateCharts();
    renderTipsDeck();
    renderLedger();
  });
});
