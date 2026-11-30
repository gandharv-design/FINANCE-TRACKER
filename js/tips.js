/**
 * VAULT Personal Finance - Dynamic Smart Financial Tips Deck
 * Formatted for Indian Rupee (INR / ₹) with Charcoal, Silver & Violet Visual Palette
 */

import { appState } from './state.js';
import { formatINR, formatCompactINR } from './charts.js';

let currentTipIndex = 0;
let tipAutoInterval = null;

export function initTipsDeck() {
  renderTipsDeck();
  setupAutoCycle();
}

/**
 * Generate dynamic tips from current state
 */
export function generateTips() {
  const kpis = appState.getKPIs();
  const breakdown = appState.getCategoryBreakdown();
  const dismissed = appState.data.dismissedTips || [];

  const tips = [];

  // Tip 1: Highest-Spend Category Analysis
  const expenseCats = Object.values(breakdown).filter(c => c.spent > 0);
  if (expenseCats.length > 0) {
    const sortedBySpend = [...expenseCats].sort((a, b) => b.spent - a.spent);
    const topCat = sortedBySpend[0];
    const topCatPct = kpis.totalExpenses > 0 ? ((topCat.spent / kpis.totalExpenses) * 100).toFixed(0) : 0;
    const trimTarget = Math.round(topCat.spent * 0.15);

    tips.push({
      id: `top-spend-${topCat.id}`,
      type: 'analysis',
      icon: 'pie-chart',
      badge: 'Top Expense Category',
      badgeColor: 'badge-violet',
      title: `${topCat.name} drives ${topCatPct}% of monthly spend`,
      description: `You've spent ${formatINR(topCat.spent)} on ${topCat.name}. Optimizing non-essential expenses here by 15% would save an extra ${formatINR(trimTarget)} every month.`,
      actionLabel: 'Set Category Cap',
      actionType: 'focus-category',
      targetCategory: topCat.id
    });
  }

  // Tip 2: Category Overspend or Critical Alert (>= 85% or Over 100%)
  const criticalCat = Object.values(breakdown).find(c => c.percent >= 85);
  if (criticalCat) {
    const isExceeded = criticalCat.spent > criticalCat.budget;
    tips.push({
      id: `budget-alert-${criticalCat.id}`,
      type: 'warning',
      icon: 'alert-triangle',
      badge: isExceeded ? 'Budget Exceeded' : 'Budget Alert',
      badgeColor: 'badge-rose',
      title: isExceeded
        ? `${criticalCat.name} is ${formatINR(criticalCat.spent - criticalCat.budget)} over limit!`
        : `${criticalCat.name} is at ${Math.round(criticalCat.percent)}% of budget`,
      description: isExceeded
        ? `You have exceeded your monthly cap of ${formatINR(criticalCat.budget)}. Adjust your limit or pause non-essential allocations.`
        : `Only ${formatINR(Math.max(0, criticalCat.remaining))} cushion remaining in your ${formatINR(criticalCat.budget)} allocation.`,
      actionLabel: 'Expand Budget',
      actionType: 'adjust-budget',
      targetCategory: criticalCat.id
    });
  }

  // Tip 3: Prudent Category Under 50% Utilization
  const disciplinedCats = Object.values(breakdown).filter(c => c.budget > 0 && c.percent > 0 && c.percent <= 50);
  if (disciplinedCats.length > 0) {
    const bestManaged = [...disciplinedCats].sort((a, b) => a.percent - b.percent)[0];
    tips.push({
      id: `disciplined-${bestManaged.id}`,
      type: 'positive',
      icon: 'sparkles',
      badge: 'Budget Champion',
      badgeColor: 'badge-emerald',
      title: `Disciplined pacing in ${bestManaged.name}`,
      description: `${bestManaged.name} is at just ${Math.round(bestManaged.percent)}% usage (${formatINR(bestManaged.spent)} of ${formatINR(bestManaged.budget)}). You have ${formatINR(bestManaged.remaining)} in reserves!`,
      actionLabel: 'Lock Savings',
      actionType: 'set-alert',
      targetCategory: bestManaged.id
    });
  }

  // Tip 4: Annualized Liquid Savings Projection
  if (kpis.netSavings > 0) {
    const projectedYearly = Math.round(kpis.netSavings * 12);
    const compactYearly = formatCompactINR(projectedYearly);
    tips.push({
      id: 'savings-projection',
      type: 'projection',
      icon: 'trending-up',
      badge: 'Growth Trajectory',
      badgeColor: 'badge-silver',
      title: `Projected Yearly Savings: ${formatINR(projectedYearly)} (${compactYearly})`,
      description: `With a healthy monthly surplus of ${formatINR(kpis.netSavings)} and a ${Math.round(kpis.savingsRate)}% savings rate, maintaining this consistency will build ${compactYearly} in new liquid wealth this year.`,
      actionLabel: 'Celebrate Milestones',
      actionType: 'celebrate',
      targetCategory: null
    });
  } else if (kpis.netSavings < 0) {
    const deficit = Math.abs(Math.round(kpis.netSavings));
    tips.push({
      id: 'deficit-warning',
      type: 'warning',
      icon: 'shield-alert',
      badge: 'Deficit Warning',
      badgeColor: 'badge-rose',
      title: `Monthly deficit of ${formatINR(deficit)}`,
      description: `Expenses exceed incoming cash flow this month. Review discretionary subscriptions to preserve your baseline capital.`,
      actionLabel: 'Audit Expenses',
      actionType: 'audit-expenses',
      targetCategory: null
    });
  }

  const activeTips = tips.filter(t => !dismissed.includes(t.id));
  return activeTips.length > 0 ? activeTips : tips;
}

/**
 * Render the Tips Deck Widget
 */
export function renderTipsDeck() {
  const container = document.getElementById('tipsDeckContainer');
  if (!container) return;

  const tips = generateTips();

  if (tips.length === 0) {
    container.innerHTML = `
      <div class="p-5 text-center text-slate-400 text-sm">
        <p>No active financial tips right now. All budgets are in equilibrium.</p>
        <button id="resetTipsBtn" class="mt-3 text-xs text-violet-400 hover:text-violet-300 underline">
          Restore Dismissed Tips
        </button>
      </div>
    `;
    document.getElementById('resetTipsBtn')?.addEventListener('click', () => {
      appState.resetDismissedTips();
      renderTipsDeck();
    });
    return;
  }

  if (currentTipIndex >= tips.length) {
    currentTipIndex = 0;
  }

  const tip = tips[currentTipIndex];

  container.innerHTML = `
    <div class="relative flex flex-col justify-between h-full tip-card-enter" data-tip-id="${tip.id}">
      <!-- Header row: Badge, Tip counter, Carousel Controls -->
      <div class="flex items-center justify-between mb-3">
        <span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold tracking-wide uppercase ${tip.badgeColor}">
          <span class="w-1.5 h-1.5 rounded-full bg-current"></span>
          ${tip.badge}
        </span>
        <div class="flex items-center gap-1.5">
          <span class="text-[11px] font-mono-nums text-slate-400 mr-1">${currentTipIndex + 1} of ${tips.length}</span>
          <button id="prevTipBtn" class="w-6 h-6 flex items-center justify-center rounded-lg bg-slate-800/80 hover:bg-violet-900/50 text-slate-300 hover:text-white border border-white/5 transition-colors" title="Previous tip">
            <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M15 19l-7-7 7-7"/></svg>
          </button>
          <button id="nextTipBtn" class="w-6 h-6 flex items-center justify-center rounded-lg bg-slate-800/80 hover:bg-violet-900/50 text-slate-300 hover:text-white border border-white/5 transition-colors" title="Next tip">
            <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M9 5l7 7-7 7"/></svg>
          </button>
        </div>
      </div>

      <!-- Tip Body -->
      <div class="my-auto py-1">
        <h4 class="text-sm font-semibold text-white tracking-tight mb-1.5">${tip.title}</h4>
        <p class="text-xs text-slate-300 leading-relaxed">${tip.description}</p>
      </div>

      <!-- Tip Action Bar -->
      <div class="flex items-center justify-between pt-3 mt-2 border-t border-white/5">
        <button id="dismissTipBtn" class="text-xs text-slate-400 hover:text-slate-200 transition-colors flex items-center gap-1">
          <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/></svg>
          Dismiss
        </button>
        <button id="actionTipBtn" class="text-xs font-semibold px-3 py-1.5 rounded-lg bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-500 hover:to-purple-500 text-white shadow-sm hover:shadow-violet-500/30 transition-all flex items-center gap-1.5">
          <span>${tip.actionLabel}</span>
          <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14 5l7 7m0 0l-7 7m7-7H3"/></svg>
        </button>
      </div>

      <!-- Progress indicator dots -->
      <div class="flex items-center justify-center gap-1.5 mt-3 pt-1">
        ${tips.map((_, i) => `
          <button class="tip-dot w-2 h-1.5 rounded-full transition-all ${i === currentTipIndex ? 'w-5 bg-violet-500 shadow-sm shadow-violet-500/50' : 'bg-slate-700 hover:bg-slate-500'}" data-index="${i}"></button>
        `).join('')}
      </div>
    </div>
  `;

  // Bind actions
  document.getElementById('prevTipBtn')?.addEventListener('click', prevTip);
  document.getElementById('nextTipBtn')?.addEventListener('click', nextTip);
  
  document.getElementById('dismissTipBtn')?.addEventListener('click', () => {
    appState.dismissTip(tip.id);
    renderTipsDeck();
    if (window.showToast) {
      window.showToast('Tip dismissed', 'info');
    }
  });

  document.getElementById('actionTipBtn')?.addEventListener('click', () => {
    handleTipAction(tip);
  });

  container.querySelectorAll('.tip-dot').forEach(dot => {
    dot.addEventListener('click', (e) => {
      currentTipIndex = parseInt(e.currentTarget.getAttribute('data-index'));
      renderTipsDeck();
    });
  });
}

function prevTip() {
  const tips = generateTips();
  if (tips.length <= 1) return;
  currentTipIndex = (currentTipIndex - 1 + tips.length) % tips.length;
  renderTipsDeck();
}

function nextTip() {
  const tips = generateTips();
  if (tips.length <= 1) return;
  currentTipIndex = (currentTipIndex + 1) % tips.length;
  renderTipsDeck();
}

function setupAutoCycle() {
  const container = document.getElementById('tipsDeckContainer');
  if (!container) return;

  if (tipAutoInterval) clearInterval(tipAutoInterval);

  tipAutoInterval = setInterval(() => {
    const tips = generateTips();
    if (tips.length > 1) {
      currentTipIndex = (currentTipIndex + 1) % tips.length;
      renderTipsDeck();
    }
  }, 10000);

  container.addEventListener('mouseenter', () => {
    if (tipAutoInterval) clearInterval(tipAutoInterval);
  });

  container.addEventListener('mouseleave', () => {
    setupAutoCycle();
  });
}

function handleTipAction(tip) {
  if (tip.actionType === 'focus-category' || tip.actionType === 'adjust-budget') {
    const slider = document.querySelector(`input[data-category="${tip.targetCategory}"]`);
    if (slider) {
      slider.scrollIntoView({ behavior: 'smooth', block: 'center' });
      slider.focus();
      slider.classList.add('ring-2', 'ring-violet-500');
      setTimeout(() => slider.classList.remove('ring-2', 'ring-violet-500'), 2500);
      if (window.showToast) {
        window.showToast(`Adjust budget limit for ${tip.targetCategory.toUpperCase()}`, 'violet');
      }
    }
  } else if (tip.actionType === 'set-alert') {
    if (window.showToast) {
      window.showToast(`🔔 Rupee spend alert enabled for this allocation.`, 'emerald');
    }
  } else if (tip.actionType === 'celebrate') {
    if (typeof confetti === 'function') {
      confetti({
        particleCount: 90,
        spread: 75,
        colors: ['#8b5cf6', '#cbd5e1', '#ffffff', '#10b981'],
        origin: { y: 0.6 }
      });
    }
    if (window.showToast) {
      window.showToast(`✨ Outstanding financial health! Keep compounding your reserves.`, 'emerald');
    }
  } else if (tip.actionType === 'audit-expenses') {
    const searchInput = document.getElementById('ledgerSearchInput');
    if (searchInput) {
      searchInput.scrollIntoView({ behavior: 'smooth', block: 'center' });
      searchInput.focus();
    }
    if (window.showToast) {
      window.showToast(`Search ledger to audit recurring expenses`, 'amber');
    }
  }
}
