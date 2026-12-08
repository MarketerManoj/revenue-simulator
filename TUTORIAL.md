# Revenue Simulator — Complete User Tutorial

## 1. Overview
The **Revenue Simulator** is an interactive Lead Generation Economics & Media Planner built with React, Vite, and Tailwind CSS. It lets marketers, agencies, and business owners forecast leads, sales, ROAS, net profit, LTV:CAC, breakeven thresholds, and 12-month growth across multiple currencies (`INR ₹`, `USD $`, `EUR €`, `GBP £`, `AED د.إ`).

---

## 2. Step-by-Step Usage Guide

### Step 1: Select Currency
Use the currency dropdown in the top-right header (`INR`, `USD`, `EUR`, `GBP`, `AED`). Switching currencies automatically converts your Ad Spend, CPC, and Average Selling Price and adjusts slider ranges and formatting (e.g., `₹1.00L` for INR, `$100.0K` for USD).

### Step 2: Configure Traffic & Ad Spend
- **Monthly Ad Spend**: Total monthly paid media budget.
- **CPC**: Average Cost Per Click.
- **CPC from Keyword Sheet**: Upload a `.csv` or `.xlsx` file (such as a Google Keyword Planner export) containing `low` and `high` bid columns. The app calculates each keyword's midpoint and updates your CPC automatically.
- **Manual traffic input**:
  - **ON**: Enter `Total Traffic` directly.
  - **OFF**: Traffic is calculated as `Monthly Ad Spend ÷ CPC`.

### Step 3: Impression Model (Optional)
Enable **Impression-based modeling** to simulate search/display reach:
- `Captured Impressions = Monthly Impressions × Impression Share %`
- `Traffic = Captured Impressions × CTR %`
- `Effective CPC = Base CPC × (1 + (7 − Quality Score) × 0.10)`
- `Implied Spend = Traffic × Effective CPC`

### Step 4: Multi-Channel Lead Rates
Model leads from three channels simultaneously:
1. **Form Leads**: `Traffic × Form CVR %`
2. **Call Leads**: `Traffic × Call Click % × Connect % × Valid %`
3. **WhatsApp Leads**: `Traffic × Click % × Conversation Start % × Valid %`

### Step 5: Sales Funnel & Unit Economics (LTV)
- **Detailed mode ON**: Models `Qualification % → Appointment % → Sales Conversion %`.
- **Detailed mode OFF**: Uses a single `Lead-to-Sale Rate %` slider (and cleanly hides Qualification/Appointment cards and deltas).
- **LTV Modeling**: Calculates churn-adjusted Lifetime Gross Profit (`LTV`), `CAC`, `LTV:CAC`, and `Payback` period in months.

### Step 6: What-If Scenarios & Media Plan Export
- Use **What Happens If…** sliders to test changes in Traffic, CVR, Funnel rates, Avg Price, or Ad Spend and compare **Current vs Projected** metrics side by side.
- Check **Biggest Growth Levers** to see which single improvement adds the most monthly revenue.
- Check **Breakeven Thresholds** (`Max CPC`, `Min CVR`, `Min Ticket Size`) to ensure campaign safety.
- Click **PDF**, **Excel**, or **CSV** under **Generate Media Plan** to export your simulation.

---

## 3. Deploying to Vercel
1. Push this folder to a GitHub/GitLab/Bitbucket repository (or run `vercel` CLI inside `D:\Umar Tazkeer\Revenue-Simulator`).
2. Vercel auto-detects Vite (`npm run build`, output directory `dist`, configured in `vercel.json`).
