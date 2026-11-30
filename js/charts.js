/**
 * VAULT Personal Finance - Chart.js Visualizations
 * Tailored for Indian Rupee (INR / ₹) with Charcoal, Silver & Violet Theme
 */

import { appState, CATEGORIES } from './state.js';

let donutChartInstance = null;
let trendChartInstance = null;

// Currency formatter utility for Indian Rupee
export const formatINR = (val) => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(val);
};

// Compact Indian notation (e.g. ₹1.5L, ₹45k)
export const formatCompactINR = (val) => {
  if (val >= 10000000) {
    return '₹' + (val / 10000000).toFixed(1) + 'Cr';
  } else if (val >= 100000) {
    return '₹' + (val / 100000).toFixed(1) + 'L';
  } else if (val >= 1000) {
    return '₹' + (val / 1000).toFixed(0) + 'k';
  }
  return '₹' + Math.round(val);
};

export function initCharts() {
  initDonutChart();
  initTrendChart();
}

/**
 * Spending Breakdown Donut Chart
 */
function initDonutChart() {
  const canvas = document.getElementById('spendingDonutChart');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  const breakdown = appState.getCategoryBreakdown();
  const labels = [];
  const data = [];
  const colors = [];

  Object.values(breakdown).forEach(cat => {
    if (cat.spent > 0) {
      labels.push(cat.name);
      data.push(cat.spent);
      colors.push(cat.color);
    }
  });

  if (data.length === 0) {
    labels.push('No Expenses');
    data.push(1);
    colors.push('#2a344e');
  }

  donutChartInstance = new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels,
      datasets: [
        {
          data,
          backgroundColor: colors,
          borderColor: '#111522',
          borderWidth: 3,
          hoverBorderColor: '#ffffff',
          hoverBorderWidth: 2,
          hoverOffset: 7
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: '74%',
      plugins: {
        legend: {
          display: false
        },
        tooltip: {
          backgroundColor: 'rgba(17, 21, 34, 0.95)',
          titleColor: '#f8fafc',
          bodyColor: '#cbd5e1',
          borderColor: 'rgba(226, 232, 240, 0.18)',
          borderWidth: 1,
          padding: 12,
          cornerRadius: 10,
          boxPadding: 6,
          usePointStyle: true,
          callbacks: {
            label: function (context) {
              const val = context.parsed;
              const total = context.dataset.data.reduce((a, b) => a + b, 0);
              const pct = total > 0 ? ((val / total) * 100).toFixed(1) : 0;
              const formatted = formatINR(val);
              return ` ${context.label}: ${formatted} (${pct}%)`;
            }
          }
        }
      },
      animation: {
        animateScale: true,
        animateRotate: true,
        duration: 800,
        easing: 'easeOutQuart'
      }
    }
  });

  renderDonutLegend();
}

/**
 * Render custom modern legend pills below Donut Chart
 */
function renderDonutLegend() {
  const legendContainer = document.getElementById('donutLegendContainer');
  if (!legendContainer) return;

  const breakdown = appState.getCategoryBreakdown();
  const activeCategories = Object.values(breakdown).filter(c => c.spent > 0);
  const totalSpent = activeCategories.reduce((sum, c) => sum + c.spent, 0);

  // Update center metric
  const centerAmountEl = document.getElementById('donutCenterAmount');
  if (centerAmountEl) {
    centerAmountEl.textContent = formatINR(totalSpent);
  }

  if (activeCategories.length === 0) {
    legendContainer.innerHTML = `<span class="text-xs text-slate-400 italic">No expenses recorded this month</span>`;
    return;
  }

  legendContainer.innerHTML = activeCategories
    .map(c => {
      const pct = totalSpent > 0 ? ((c.spent / totalSpent) * 100).toFixed(0) : 0;
      return `
        <div class="flex items-center justify-between text-xs py-1 px-1.5 rounded hover:bg-white/5 transition-colors">
          <div class="flex items-center gap-2 truncate">
            <span class="w-2.5 h-2.5 rounded-full flex-shrink-0" style="background-color: ${c.color}"></span>
            <span class="text-slate-300 truncate font-medium">${c.name}</span>
          </div>
          <div class="flex items-center gap-2 flex-shrink-0 font-mono-nums">
            <span class="text-slate-400 text-[11px]">${pct}%</span>
            <span class="text-white font-semibold">${formatINR(Math.round(c.spent))}</span>
          </div>
        </div>
      `;
    })
    .join('');
}

/**
 * Income vs Expense Cashflow Trend Chart
 */
let trendViewMode = 'line';

export function setTrendViewMode(mode) {
  trendViewMode = mode;
  updateTrendChart();
}

function initTrendChart() {
  const canvas = document.getElementById('cashflowTrendChart');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  const { labels, incomeSeries, expenseSeries } = appState.getHistoricalMonthlyTotals(6);

  // Gradient fills for lines (Violet for Income, Rose/Silver for Expenses)
  const incomeGrad = ctx.createLinearGradient(0, 0, 0, 220);
  incomeGrad.addColorStop(0, 'rgba(139, 92, 246, 0.4)');
  incomeGrad.addColorStop(1, 'rgba(139, 92, 246, 0.0)');

  const expenseGrad = ctx.createLinearGradient(0, 0, 0, 220);
  expenseGrad.addColorStop(0, 'rgba(244, 63, 94, 0.32)');
  expenseGrad.addColorStop(1, 'rgba(244, 63, 94, 0.0)');

  trendChartInstance = new Chart(ctx, {
    type: trendViewMode === 'bar' ? 'bar' : 'line',
    data: {
      labels,
      datasets: [
        {
          label: 'Inflow (Income)',
          data: incomeSeries,
          borderColor: '#8b5cf6',
          backgroundColor: trendViewMode === 'bar' ? 'rgba(139, 92, 246, 0.85)' : incomeGrad,
          borderWidth: 2.5,
          tension: 0.38,
          fill: trendViewMode !== 'bar',
          pointBackgroundColor: '#8b5cf6',
          pointBorderColor: '#0a0d14',
          pointBorderWidth: 2,
          pointRadius: 4,
          pointHoverRadius: 6,
          borderRadius: trendViewMode === 'bar' ? 4 : 0
        },
        {
          label: 'Outflow (Expenses)',
          data: expenseSeries,
          borderColor: '#f43f5e',
          backgroundColor: trendViewMode === 'bar' ? 'rgba(244, 63, 94, 0.85)' : expenseGrad,
          borderWidth: 2.5,
          tension: 0.38,
          fill: trendViewMode !== 'bar',
          pointBackgroundColor: '#f43f5e',
          pointBorderColor: '#0a0d14',
          pointBorderWidth: 2,
          pointRadius: 4,
          pointHoverRadius: 6,
          borderRadius: trendViewMode === 'bar' ? 4 : 0
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      interaction: {
        mode: 'index',
        intersect: false
      },
      plugins: {
        legend: {
          display: true,
          position: 'top',
          align: 'end',
          labels: {
            boxWidth: 10,
            boxHeight: 10,
            usePointStyle: true,
            color: '#cbd5e1',
            font: {
              family: 'Inter',
              size: 11,
              weight: '500'
            },
            padding: 12
          }
        },
        tooltip: {
          backgroundColor: 'rgba(17, 21, 34, 0.95)',
          titleColor: '#f8fafc',
          bodyColor: '#cbd5e1',
          borderColor: 'rgba(226, 232, 240, 0.18)',
          borderWidth: 1,
          padding: 12,
          cornerRadius: 10,
          callbacks: {
            label: function (ctx) {
              const val = ctx.parsed.y;
              return ` ${ctx.dataset.label}: ${formatINR(val)}`;
            },
            afterBody: function (items) {
              if (items.length >= 2) {
                const inc = items[0].parsed.y;
                const exp = items[1].parsed.y;
                const net = inc - exp;
                const sign = net >= 0 ? '+' : '';
                return [` Net Surplus: ${sign}${formatINR(net)}`];
              }
              return [];
            }
          }
        }
      },
      scales: {
        x: {
          grid: {
            color: 'rgba(226, 232, 240, 0.05)',
            tickLength: 6
          },
          ticks: {
            color: '#94a3b8',
            font: {
              family: 'Inter',
              size: 11
            }
          }
        },
        y: {
          grid: {
            color: 'rgba(226, 232, 240, 0.05)'
          },
          ticks: {
            color: '#94a3b8',
            font: {
              family: 'JetBrains Mono',
              size: 10
            },
            callback: function (val) {
              return formatCompactINR(val);
            }
          }
        }
      }
    }
  });
}

/**
 * Updates all charts when state changes
 */
export function updateCharts() {
  updateDonutChart();
  updateTrendChart();
}

export function updateDonutChart() {
  if (!donutChartInstance) return;

  const breakdown = appState.getCategoryBreakdown();
  const labels = [];
  const data = [];
  const colors = [];

  Object.values(breakdown).forEach(cat => {
    if (cat.spent > 0) {
      labels.push(cat.name);
      data.push(cat.spent);
      colors.push(cat.color);
    }
  });

  if (data.length === 0) {
    labels.push('No Expenses');
    data.push(1);
    colors.push('#2a344e');
  }

  donutChartInstance.data.labels = labels;
  donutChartInstance.data.datasets[0].data = data;
  donutChartInstance.data.datasets[0].backgroundColor = colors;
  donutChartInstance.update();

  renderDonutLegend();
}

export function updateTrendChart() {
  if (!trendChartInstance) return;

  const { labels, incomeSeries, expenseSeries } = appState.getHistoricalMonthlyTotals(6);
  const canvas = document.getElementById('cashflowTrendChart');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  trendChartInstance.config.type = trendViewMode === 'bar' ? 'bar' : 'line';

  const incomeGrad = ctx.createLinearGradient(0, 0, 0, 220);
  incomeGrad.addColorStop(0, 'rgba(139, 92, 246, 0.4)');
  incomeGrad.addColorStop(1, 'rgba(139, 92, 246, 0.0)');

  const expenseGrad = ctx.createLinearGradient(0, 0, 0, 220);
  expenseGrad.addColorStop(0, 'rgba(244, 63, 94, 0.32)');
  expenseGrad.addColorStop(1, 'rgba(244, 63, 94, 0.0)');

  trendChartInstance.data.labels = labels;
  trendChartInstance.data.datasets[0].data = incomeSeries;
  trendChartInstance.data.datasets[0].backgroundColor = trendViewMode === 'bar' ? 'rgba(139, 92, 246, 0.85)' : incomeGrad;
  trendChartInstance.data.datasets[0].fill = trendViewMode !== 'bar';
  trendChartInstance.data.datasets[0].borderRadius = trendViewMode === 'bar' ? 4 : 0;

  trendChartInstance.data.datasets[1].data = expenseSeries;
  trendChartInstance.data.datasets[1].backgroundColor = trendViewMode === 'bar' ? 'rgba(244, 63, 94, 0.85)' : expenseGrad;
  trendChartInstance.data.datasets[1].fill = trendViewMode !== 'bar';
  trendChartInstance.data.datasets[1].borderRadius = trendViewMode === 'bar' ? 4 : 0;

  trendChartInstance.update();
}
