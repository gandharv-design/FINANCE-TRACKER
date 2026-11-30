# VAULT PRO — Personal Finance & Expense Tracker

A modern, highly interactive Bento-Grid Command Center for personal finance tracking, interactive budget planning, and spending analytics built with HTML5, Tailwind CSS, Chart.js, and modular Vanilla JavaScript.

---

## Visual Aesthetic & Design System

- **Command Center Layout:** Modern Bento-Grid layout with glassmorphism overlays and hover micro-glow transitions.
- **Color Palette:**
  - **Background:** Deep Slate (`#0B0F19`) with subtle radial ambient gradients
  - **Surface Bento Cards:** Elevated Charcoal (`#131A2A`) with `1px solid rgba(255,255,255,0.08)` borders and hover glow transitions
  - **Accents:** Emerald (`#10B981`) for Income/Savings, Rose (`#F43F5E`) for Expenses/Alerts, Amber (`#F59E0B`) for Budget Warnings, and Indigo (`#6366F1`) for primary controls
- **Typography:** Google Fonts `'Inter'` for UI controls and `'JetBrains Mono'` (with `tabular-nums`) for currency amounts, percentages, and metrics.

---

## Core Components & Features

### 1. Top Navigation & Quick-Add Bar
- **Branding & Sync Badge:** Dynamic live sync status indicator and Pro Command Center badge.
- **Month Selector Dropdown:** Seamlessly switch between active and historical months (e.g. November 2026, October 2026, September 2026).
- **Inline Quick-Add Bar:**
  - Segmented Type Switcher (`Expense` / `Income`)
  - Description input with auto-focus
  - Currency amount input ($)
  - Category dropdown dynamically mapped to selected type
  - Date picker (defaults to current date)
  - Immediate reactive state updates across KPIs, budget sliders, charts, tips, and ledger with zero page reload.

### 2. Hero KPI Summary Row (4 Bento Cards)
- **Total Net Balance:** Cumulative net worth pool with monthly surplus/deficit trend badge.
- **Monthly Inflow (Income):** Total earnings with month-over-month growth rate badge.
- **Total Outflow (Expenses):** Total spending with budget capacity utilization badge.
- **Net Savings Rate (%):** Live savings rate with automated tier badges (`Super Saver 40%+`, `Healthy Pace 20%+`, `Modest`, `Deficit`).
- Smooth animated count-up number transitions on state changes.

### 3. Interactive Budget Planner & Category Sliders
- Visual category cards: **Food & Dining**, **Transport & Fuel**, **Shopping & Goods**, **Bills & Utilities**, **Entertainment**, and **Health & Wellness**.
- **Interactive Range Sliders:** Drag on the fly to dynamically adjust category budget caps ($50 to $4,000 in $25 increments).
- **Dynamic Progress Bars:** Color shifts in real time based on spend %:
  - **Emerald (<70%):** Safe zone
  - **Amber (70% - 99.9%):** Warning threshold
  - **Rose (≥100%):** Over-budget alert with dynamic excess amount badge
- Live remaining balance readout (`$X left of $Y` or `Exceeded by $Z`).

### 4. Data Visualizations & Smart Financial Tips
- **Spending Breakdown Donut Chart (Chart.js):**
  - Modern cutout doughnut with center total readout.
  - Custom tooltips displaying category, amount, and exact percentage share.
  - Responsive legend pills below chart with category colored indicators.
- **Income vs. Expense Trend Chart (Chart.js):**
  - 6-month historical inflow vs outflow analysis.
  - Interactive view mode toggle between **Line area** (smooth glowing gradients) and **Grouped bars**.
- **Smart Financial Intelligence Deck (Carousel Widget):**
  - Algorithmic analysis of spend velocity and budget health.
  - Dynamically generates actionable tips:
    1. *Top Spending Category:* Identifies largest expenditure and simulates a 15% reduction savings boost.
    2. *Budget Warning / Exceeded Alert:* Flags categories exceeding safe thresholds with a 1-click "Adjust Budget" action.
    3. *Budget Champion:* Highlights well-managed categories under 50% utilization.
    4. *Growth Trajectory:* Projects annualized liquid savings based on current monthly surplus.
  - Next/Previous controls, progress indicator dots, auto-rotation with hover pause, "Dismiss", and action buttons.

### 5. Filterable & Searchable Transaction Ledger
- **Real-Time Search Bar:** Instantly filter as you type across description, category name, or dollar amount.
- **Category Filter Pills:** Horizontal scrollable pills for instant category segmentation.
- **Type Filter & Sort Selector:** Sort by Newest First, Oldest First, Amount High-to-Low, Amount Low-to-High.
- **Rich Transaction Rows:** Category color dots, icons, formatted timestamps, and color-coded amount badges.
- **CRUD Operations:**
  - **Edit Transaction:** Opens a sleek glassmorphic modal with prefilled data.
  - **Delete Transaction:** Smooth slide-out exit animation before reactive state removal.
- **Export to CSV:** One-click download of all transaction data.
- **Reset Demo Data:** Header button to restore pristine sample dataset anytime.

---

## File Structure

```
c:\finance tracker\
├── index.html                  # Semantic HTML5 layout with Tailwind CSS & Chart.js
├── css\
│   └── styles.css              # Bento glassmorphism, glowing badges, range sliders, animations
├── js\
│   ├── state.js                # Central state manager, localStorage persistence, default dataset
│   ├── charts.js               # Chart.js donut and cashflow trend line/bar configurations
│   ├── tips.js                 # Smart financial tips engine & carousel widget
│   └── app.js                  # Main controller, event listeners, KPI animations, ledger
├── launch_chrome_debug.ps1     # DevTools automation runner
└── README.md                   # Documentation
```

---

## Running the Application

To run the application locally:
```powershell
# In PowerShell:
python -m http.server 8080
```
Open your browser and navigate to:
```
http://localhost:8080/index.html
```
All state, additions, edits, and budget adjustments persist automatically in your browser's `localStorage`.
