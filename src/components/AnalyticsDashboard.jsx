import {
  AlertTriangle,
  Briefcase,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  FileText,
  Layers,
  Lightbulb,
  Sparkles,
  TrendingUp,
} from 'lucide-react'
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { formatCurrency, formatNumber, formatRoas } from '../utils/currency'
import { exportCsv, exportExcel, exportPdf } from '../utils/exporters'
import InfoTooltip from './InfoTooltip'

const PIE_COLORS = ['#2563eb', '#10b981', '#f59e0b']

function KpiCard({ label, value, deltaText, deltaPositive, tooltip, highlight = false }) {
  return (
    <div
      className={`rounded-xl border p-3.5 transition-all ${
        highlight
          ? 'border-blue-200 bg-linear-to-br from-blue-50/80 to-white shadow-2xs'
          : 'border-slate-200 bg-white shadow-2xs'
      }`}
    >
      <div className="flex items-center text-[10px] font-bold uppercase tracking-wider text-slate-500">
        <span>{label}</span>
        <InfoTooltip text={tooltip} />
      </div>
      <div className="mt-1 flex flex-wrap items-baseline gap-2">
        <span className="text-lg sm:text-xl font-extrabold text-slate-900 tracking-tight">
          {value}
        </span>
        {deltaText && (
          <span
            className={`text-xs font-semibold px-1.5 py-0.5 rounded-md ${
              deltaPositive
                ? 'bg-emerald-50 text-emerald-700'
                : 'bg-rose-50 text-rose-700'
            }`}
          >
            {deltaText}
          </span>
        )}
      </div>
    </div>
  )
}

export default function AnalyticsDashboard({
  inputs,
  current,
  projected,
  whatIfActive,
  breakeven,
  growthLevers,
  forecast,
  scenarios,
  presentMode,
}) {
  const c = inputs.currency
  const active = whatIfActive ? projected : current

  const formatDeltaCurrency = (proj, curr) => {
    if (!whatIfActive) return null
    const diff = proj - curr
    if (Math.abs(diff) < 0.01) return null
    return {
      text: formatCurrency(diff, c, { showSign: true }),
      positive: diff > 0,
    }
  }

  const formatDeltaNumber = (proj, curr, decimals = 0, suffix = '') => {
    if (!whatIfActive) return null
    const diff = proj - curr
    if (Math.abs(diff) < 0.01) return null
    const sign = diff > 0 ? '+' : ''
    return {
      text: `${sign}${formatNumber(diff, decimals)}${suffix}`,
      positive: diff > 0,
    }
  }

  const revDelta = formatDeltaCurrency(projected.revenue, current.revenue)
  const profitDelta = formatDeltaCurrency(projected.profit, current.profit)
  const salesDelta = formatDeltaNumber(projected.sales, current.sales, 2)
  const leadsDelta = formatDeltaNumber(projected.totalLeads, current.totalLeads, 0)
  const trafficDelta = formatDeltaNumber(projected.traffic, current.traffic, 0)

  const roasDelta =
    whatIfActive && Number.isFinite(projected.roas) && Number.isFinite(current.roas)
      ? Math.abs(projected.roas - current.roas) >= 0.01
        ? {
            text: `${projected.roas - current.roas > 0 ? '+' : ''}${(
              projected.roas - current.roas
            ).toFixed(2)}x`,
            positive: projected.roas > current.roas,
          }
        : null
      : null

  const cplDelta = formatDeltaCurrency(projected.cpl, current.cpl)
  const cpaDelta = formatDeltaCurrency(projected.cpa, current.cpa)

  // Warnings for Insights Banner
  const warnings = []
  if (active.profit < 0) {
    warnings.push('Net profit is currently negative — reduce CPC, improve CVR, or raise ticket size.')
  } else if (Number.isFinite(active.roas) && active.roas < 1.5) {
    warnings.push(`ROAS (${formatRoas(active.roas)}) is below the 1.5x safety threshold.`)
  }
  if (!breakeven.cpcSafe) {
    warnings.push(
      `Effective CPC (${formatCurrency(breakeven.currentCpc, c)}) exceeds Max Breakeven CPC (${formatCurrency(breakeven.maxCpc, c)}).`
    )
  }
  if (!breakeven.cvrSafe) {
    warnings.push(
      `Blended CVR (${breakeven.currentCvr.toFixed(2)}%) is below Min Breakeven CVR (${breakeven.minCvr.toFixed(2)}%).`
    )
  }
  if (inputs.ltvEnabled && Number.isFinite(active.ltvCacRatio) && active.ltvCacRatio < 3) {
    warnings.push(`LTV:CAC (${active.ltvCacRatio.toFixed(2)}x) is below the 3.0x benchmark.`)
  }

  const topLever = growthLevers[0]
  const maxLeverRev = topLever ? topLever.revenue : 1

  // Chart data
  const funnelData = [
    { name: 'Traffic', value: Math.round(active.traffic) },
    { name: 'Leads', value: Math.round(active.totalLeads) },
    ...(inputs.detailedFunnel
      ? [
          { name: 'Qualified', value: Math.round(active.qualified || 0) },
          { name: 'Appointments', value: Math.round(active.appointments || 0) },
        ]
      : []),
    { name: 'Sales', value: Number(active.sales.toFixed(1)) },
  ]

  const totalLeadsSafe = active.totalLeads > 0 ? active.totalLeads : 1
  const pieData = [
    {
      name: 'Form',
      value: Math.round(active.formLeads),
      pct: Math.round((active.formLeads / totalLeadsSafe) * 100),
    },
    {
      name: 'Call',
      value: Math.round(active.callLeads),
      pct: Math.round((active.callLeads / totalLeadsSafe) * 100),
    },
    {
      name: 'WhatsApp',
      value: Math.round(active.waLeads),
      pct: Math.round((active.waLeads / totalLeadsSafe) * 100),
    },
  ]

  const comparisonData = [
    {
      name: 'Revenue',
      Current: Math.round(current.revenue),
      Projected: Math.round(projected.revenue),
    },
    {
      name: 'Profit',
      Current: Math.round(current.profit),
      Projected: Math.round(projected.profit),
    },
  ]

  const comparisonTableRows = [
    { label: 'Traffic', curr: current.traffic, proj: projected.traffic, type: 'num' },
    { label: 'Form Leads', curr: current.formLeads, proj: projected.formLeads, type: 'num' },
    { label: 'Call Leads', curr: current.callLeads, proj: projected.callLeads, type: 'num' },
    { label: 'WA Leads', curr: current.waLeads, proj: projected.waLeads, type: 'num' },
    { label: 'Total Leads', curr: current.totalLeads, proj: projected.totalLeads, type: 'num' },
    ...(inputs.detailedFunnel
      ? [{ label: 'Qualified', curr: current.qualified, proj: projected.qualified, type: 'num' }]
      : []),
    { label: 'Sales', curr: current.sales, proj: projected.sales, type: 'dec' },
    { label: 'Revenue', curr: current.revenue, proj: projected.revenue, type: 'curr' },
    { label: 'CPL', curr: current.cpl, proj: projected.cpl, type: 'curr', invertColor: true },
    { label: 'CPA', curr: current.cpa, proj: projected.cpa, type: 'curr', invertColor: true },
    { label: 'ROAS', curr: current.roas, proj: projected.roas, type: 'roas' },
    { label: 'Profit', curr: current.profit, proj: projected.profit, type: 'curr' },
  ]

  const formatCell = (val, type) => {
    if (type === 'curr') return formatCurrency(val, c)
    if (type === 'roas') return formatRoas(val)
    if (type === 'dec') return val.toFixed(2)
    return formatNumber(Math.round(val))
  }

  return (
    <div className="space-y-5">
      {/* Executive Pitch Banner (Present Mode or when Client/Agency is set) */}
      {(presentMode || inputs.clientName || inputs.agencyName) && (
        <div className="rounded-xl border border-slate-200 bg-linear-to-r from-slate-900 via-slate-800 to-blue-900 px-5 py-4 text-white shadow-sm flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-white/10 text-blue-200">
              <Briefcase className="h-5 w-5" />
            </div>
            <div>
              <div className="text-[11px] uppercase tracking-wider text-blue-200 font-semibold">
                {inputs.clientName ? `Prepared for ${inputs.clientName}` : 'Client Media Plan Proposal'}
                {inputs.agencyName ? ` • By ${inputs.agencyName}` : ''}
              </div>
              <h2 className="text-base sm:text-lg font-bold text-white">
                {inputs.campaignName || 'Lead Generation Media Plan'}
              </h2>
            </div>
          </div>
          <div className="text-right text-xs text-slate-200">
            <div>
              Monthly Budget:{' '}
              <span className="font-bold text-white">
                {formatCurrency(active.adSpend, c, { compact: true })}
              </span>
            </div>
            {inputs.agencyFeeEnabled && (
              <div>
                Total Investment:{' '}
                <span className="font-bold text-emerald-300">
                  {formatCurrency(active.totalInvestment, c, { compact: true })}
                </span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* KPI Metric Grid */}
      <div className="space-y-3">
        {/* Row 1 */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <KpiCard
            label="Revenue"
            value={formatCurrency(current.revenue, c, { compact: true })}
            deltaText={revDelta?.text}
            deltaPositive={revDelta?.positive}
            tooltip="Projected monthly gross revenue = Sales × Avg Selling Price."
            highlight
          />
          <KpiCard
            label="ROAS"
            value={formatRoas(current.roas)}
            deltaText={roasDelta?.text}
            deltaPositive={roasDelta?.positive}
            tooltip="Return on Ad Spend = Revenue ÷ Monthly Ad Spend."
            highlight
          />
        </div>

        {/* Row 2 */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <KpiCard
            label="Profit"
            value={formatCurrency(current.profit, c, { compact: true })}
            deltaText={profitDelta?.text}
            deltaPositive={profitDelta?.positive}
            tooltip="Net Profit = (Revenue × Gross Margin %) − Ad Spend."
          />
          <KpiCard
            label="Sales"
            value={current.sales.toFixed(2)}
            deltaText={salesDelta?.text}
            deltaPositive={salesDelta?.positive}
            tooltip="Expected closed deals based on leads and funnel conversion."
          />
          <KpiCard
            label="Total Leads"
            value={formatNumber(Math.round(current.totalLeads))}
            deltaText={leadsDelta?.text}
            deltaPositive={leadsDelta?.positive}
            tooltip="Combined valid Form, Call, and WhatsApp leads."
          />
        </div>

        {/* Row 3 */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <KpiCard
            label="CPL"
            value={formatCurrency(current.cpl, c)}
            deltaText={cplDelta?.text}
            deltaPositive={cplDelta ? !cplDelta.positive : undefined}
            tooltip="Cost Per Lead = Ad Spend ÷ Total Leads."
          />
          <KpiCard
            label="CPA"
            value={formatCurrency(current.cpa, c)}
            deltaText={cpaDelta?.text}
            deltaPositive={cpaDelta ? !cpaDelta.positive : undefined}
            tooltip="Cost Per Acquisition = Ad Spend ÷ Sales."
          />
          <KpiCard
            label="Blended CVR"
            value={`${current.blendedCvr.toFixed(2)}%`}
            tooltip="Total Leads ÷ Total Traffic across all lead channels."
          />
        </div>

        {/* Row 4 */}
        <div className="grid grid-cols-3 gap-3">
          <KpiCard label="Form Leads" value={formatNumber(Math.round(current.formLeads))} />
          <KpiCard label="Call Leads" value={formatNumber(Math.round(current.callLeads))} />
          <KpiCard label="WA Leads" value={formatNumber(Math.round(current.waLeads))} />
        </div>

        {/* Row 5 */}
        <div
          className={`grid gap-3 ${
            inputs.detailedFunnel ? 'grid-cols-1 sm:grid-cols-3' : 'grid-cols-1'
          }`}
        >
          <KpiCard
            label="Traffic"
            value={formatNumber(Math.round(current.traffic))}
            deltaText={trafficDelta?.text}
            deltaPositive={trafficDelta?.positive}
          />
          {inputs.detailedFunnel && (
            <>
              <KpiCard
                label="Qualified"
                value={formatNumber(Math.round(current.qualified || 0))}
              />
              <KpiCard
                label="Appointments"
                value={formatNumber(Math.round(current.appointments || 0))}
              />
            </>
          )}
        </div>

        {/* Conditional Agency Fee / MER Row */}
        {inputs.agencyFeeEnabled && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <KpiCard
              label="Agency Fee"
              value={formatCurrency(active.agencyFee, c)}
              tooltip="Monthly agency management retainer."
            />
            <KpiCard
              label="Total Investment"
              value={formatCurrency(active.totalInvestment, c, { compact: true })}
              tooltip="Monthly Ad Spend + Agency Management Fee."
            />
            <KpiCard
              label="MER (Total ROI)"
              value={formatRoas(active.mer)}
              tooltip="Marketing Efficiency Ratio = Revenue ÷ Total Investment."
            />
          </div>
        )}

        {/* Conditional Impression Row */}
        {inputs.impressionModel && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <KpiCard
              label="Captured Impressions"
              value={formatNumber(Math.round(active.capturedImpressions))}
              tooltip="Monthly Impressions × Impression Share %."
            />
            <KpiCard label="CTR" value={`${inputs.ctr}%`} />
            <KpiCard
              label="Effective CPC"
              value={formatCurrency(active.effectiveCpc, c)}
              tooltip="Base CPC adjusted by Quality Score."
            />
            <KpiCard
              label="Implied Spend"
              value={formatCurrency(active.adSpend, c, { compact: true })}
              tooltip="Traffic × Effective CPC."
            />
          </div>
        )}

        {/* Conditional LTV Row */}
        {inputs.ltvEnabled && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <KpiCard
              label="LTV (Gross Profit)"
              value={formatCurrency(active.ltv, c)}
              tooltip="Churn-adjusted Lifetime Gross Profit per customer."
            />
            <KpiCard
              label="CAC"
              value={formatCurrency(active.cac, c)}
              tooltip="Customer Acquisition Cost (same as CPA)."
            />
            <KpiCard
              label="LTV:CAC"
              value={formatRoas(active.ltvCacRatio)}
              tooltip="Target benchmark is 3.0x or higher."
            />
            <KpiCard
              label="Payback"
              value={`${active.paybackMonths.toFixed(1)} mo`}
              tooltip="Months required to recover CAC from customer gross profit."
            />
          </div>
        )}
      </div>

      {/* Platform Media Mix Breakdown */}
      {inputs.mediaMixEnabled && active.mediaMixRows?.length > 0 && (
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Layers className="h-4 w-4 text-blue-600" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                Platform Media Mix Allocation
              </h3>
            </div>
            <span className="text-[11px] font-medium text-slate-500">
              Blended CPC: <strong className="text-slate-800">{formatCurrency(active.effectiveCpc, c)}</strong>
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-left text-slate-500">
                  <th className="py-2 pr-3 font-semibold">Platform</th>
                  <th className="py-2 px-3 text-right font-semibold">Share</th>
                  <th className="py-2 px-3 text-right font-semibold">Monthly Budget</th>
                  <th className="py-2 px-3 text-right font-semibold">Est. CPC</th>
                  <th className="py-2 px-3 text-right font-semibold">Est. Clicks</th>
                  <th className="py-2 pl-3 text-right font-semibold">Est. Leads</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {active.mediaMixRows.map((row) => (
                  <tr key={row.id} className="hover:bg-slate-50/70">
                    <td className="py-2 pr-3 font-semibold text-slate-800">{row.name}</td>
                    <td className="py-2 px-3 text-right text-slate-600">{row.sharePct.toFixed(1)}%</td>
                    <td className="py-2 px-3 text-right font-medium text-slate-900">
                      {formatCurrency(row.budget, c)}
                    </td>
                    <td className="py-2 px-3 text-right text-slate-600">
                      {formatCurrency(row.cpc, c)}
                    </td>
                    <td className="py-2 px-3 text-right text-slate-700">
                      {formatNumber(Math.round(row.clicks))}
                    </td>
                    <td className="py-2 pl-3 text-right font-semibold text-blue-700">
                      {formatNumber(Math.round(row.estLeads || 0))}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 3-Tier Scenario Comparison (Client Pitch) */}
      {scenarios?.length > 0 && (
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-blue-600" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                3-Scenario Projection (Conservative vs Expected vs Aggressive)
              </h3>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {scenarios.map((s, idx) => {
              const isExpected = idx === 1
              return (
                <div
                  key={s.label}
                  className={`rounded-xl border p-3.5 space-y-2 ${
                    isExpected
                      ? 'border-blue-300 bg-blue-50/50 shadow-2xs'
                      : 'border-slate-200 bg-slate-50/50'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-900">{s.label}</span>
                    <span
                      className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                        isExpected
                          ? 'bg-blue-600 text-white'
                          : idx === 0
                            ? 'bg-slate-200 text-slate-700'
                            : 'bg-emerald-100 text-emerald-700'
                      }`}
                    >
                      {s.badge}
                    </span>
                  </div>
                  <div className="text-lg font-extrabold text-slate-900">
                    {formatCurrency(s.revenue, c, { compact: true })}
                    <span className="text-[11px] font-medium text-slate-500 ml-1">rev</span>
                  </div>
                  <div className="grid grid-cols-2 gap-1.5 text-[11px] pt-1 border-t border-slate-200/70">
                    <div>
                      <span className="text-slate-500">Leads:</span>{' '}
                      <strong className="text-slate-800">{formatNumber(Math.round(s.totalLeads))}</strong>
                    </div>
                    <div>
                      <span className="text-slate-500">Sales:</span>{' '}
                      <strong className="text-slate-800">{s.sales.toFixed(1)}</strong>
                    </div>
                    <div>
                      <span className="text-slate-500">ROAS:</span>{' '}
                      <strong className="text-blue-700">{formatRoas(s.roas)}</strong>
                    </div>
                    <div>
                      <span className="text-slate-500">Profit:</span>{' '}
                      <strong className={s.profit >= 0 ? 'text-emerald-700' : 'text-rose-600'}>
                        {formatCurrency(s.profit, c, { compact: true })}
                      </strong>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* Insights Banner */}
      <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-4 space-y-2">
        <div className="flex items-start gap-2.5">
          <Lightbulb className="h-4 w-4 text-blue-600 mt-0.5 shrink-0" />
          <div className="text-xs text-slate-800 leading-relaxed">
            {topLever ? (
              <>
                <span className="font-semibold text-blue-900">
                  Your biggest lever is {topLever.label}.
                </span>{' '}
                Improving this adds{' '}
                <span className="font-bold text-emerald-700">
                  +{formatCurrency(topLever.revenue, c)}
                </span>{' '}
                in monthly revenue.
              </>
            ) : (
              <span>Adjust traffic or conversion inputs to see growth insights.</span>
            )}
          </div>
        </div>
        {warnings.length > 0 && (
          <div className="space-y-1 pt-1 border-t border-blue-200/70">
            {warnings.map((w, i) => (
              <div key={i} className="flex items-center gap-2 text-xs text-amber-800">
                <AlertTriangle className="h-3.5 w-3.5 text-amber-600 shrink-0" />
                <span>{w}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Growth Levers + Breakeven Thresholds */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Growth Levers */}
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
            Biggest Growth Levers
          </h3>
          <div className="space-y-2.5">
            {growthLevers.map((lever) => {
              const widthPct = Math.max(4, Math.round((lever.revenue / maxLeverRev) * 100))
              return (
                <div key={lever.id} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-700">{lever.label}</span>
                    <span className="font-bold text-emerald-600">
                      +{formatCurrency(lever.revenue, c)}
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-blue-600 transition-all duration-300"
                      style={{ width: `${widthPct}%` }}
                    />
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Breakeven Thresholds */}
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
            Breakeven Thresholds
          </h3>
          <div className="space-y-2.5">
            {[
              {
                label: 'Max CPC to Break Even',
                threshold: formatCurrency(breakeven.maxCpc, c),
                currentVal: `Current: ${formatCurrency(breakeven.currentCpc, c)}`,
                safe: breakeven.cpcSafe,
              },
              {
                label: 'Min CVR to Break Even',
                threshold: `${breakeven.minCvr.toFixed(2)}%`,
                currentVal: `Current: ${breakeven.currentCvr.toFixed(2)}%`,
                safe: breakeven.cvrSafe,
              },
              {
                label: 'Min Ticket Size',
                threshold: formatCurrency(breakeven.minTicketSize, c),
                currentVal: `Current: ${formatCurrency(breakeven.currentAsp, c)}`,
                safe: breakeven.ticketSafe,
              },
            ].map((item) => (
              <div
                key={item.label}
                className="flex items-center justify-between rounded-lg border border-slate-100 bg-slate-50 px-3 py-2.5"
              >
                <div>
                  <div className="text-xs font-semibold text-slate-800">{item.label}</div>
                  <div className="text-[11px] text-slate-500">{item.currentVal}</div>
                </div>
                <div className="text-right">
                  <div className="text-sm font-bold text-slate-900">{item.threshold}</div>
                  <span
                    className={`inline-flex items-center gap-1 text-[11px] font-semibold ${
                      item.safe ? 'text-emerald-600' : 'text-amber-600'
                    }`}
                  >
                    {item.safe ? (
                      <>
                        <CheckCircle2 className="h-3 w-3" /> Safe
                      </>
                    ) : (
                      <>
                        <AlertTriangle className="h-3 w-3" /> At risk
                      </>
                    )}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Conditional Current vs Projected Table */}
      {whatIfActive && (
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs space-y-3">
          <div className="flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-blue-600" />
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
              Current vs Projected Impact
            </h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-left text-slate-500">
                  <th className="py-2 pr-3 font-semibold">Metric</th>
                  <th className="py-2 px-3 text-right font-semibold">Current</th>
                  <th className="py-2 px-3 text-right font-semibold">Projected</th>
                  <th className="py-2 px-3 text-right font-semibold">Delta</th>
                  <th className="py-2 pl-3 text-right font-semibold">%</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {comparisonTableRows.map((row) => {
                  const diff = row.proj - row.curr
                  const pct =
                    row.curr !== 0 && Number.isFinite(row.curr) && Number.isFinite(row.proj)
                      ? (diff / Math.abs(row.curr)) * 100
                      : 0
                  const isPositive = row.invertColor ? diff < 0 : diff > 0
                  const isZero = Math.abs(diff) < 0.005 || !Number.isFinite(diff)

                  return (
                    <tr key={row.label} className="hover:bg-slate-50/70">
                      <td className="py-2 pr-3 font-medium text-slate-800">{row.label}</td>
                      <td className="py-2 px-3 text-right text-slate-600">
                        {formatCell(row.curr, row.type)}
                      </td>
                      <td className="py-2 px-3 text-right font-semibold text-slate-900">
                        {formatCell(row.proj, row.type)}
                      </td>
                      <td
                        className={`py-2 px-3 text-right font-semibold ${
                          isZero
                            ? 'text-slate-400'
                            : isPositive
                              ? 'text-emerald-600'
                              : 'text-rose-600'
                        }`}
                      >
                        {!Number.isFinite(diff)
                          ? '—'
                          : `${diff > 0 ? '+' : ''}${formatCell(diff, row.type)}`}
                      </td>
                      <td
                        className={`py-2 pl-3 text-right font-medium ${
                          isZero
                            ? 'text-slate-400'
                            : isPositive
                              ? 'text-emerald-600'
                              : 'text-rose-600'
                        }`}
                      >
                        {isZero ? '0.0%' : `${pct > 0 ? '+' : ''}${pct.toFixed(1)}%`}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 12-Month Forecast */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
              12-Month Forecast (Cumulative Revenue & Profit)
            </h3>
            <p className="text-[11px] text-slate-500">
              Models +5%/mo gradual budget scaling with diminishing efficiency (100% → 94%)
            </p>
          </div>
          <div className="text-right">
            <span className="text-[11px] text-slate-500">12M Cumulative Revenue: </span>
            <span className="text-xs font-bold text-blue-700">
              {formatCurrency(forecast[11]?.cumRevenue || 0, c, { compact: true })}
            </span>
          </div>
        </div>

        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={forecast} margin={{ top: 10, right: 12, left: 4, bottom: 0 }}>
              <defs>
                <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#2563eb" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#2563eb" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="profGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#64748b' }} />
              <YAxis
                tick={{ fontSize: 11, fill: '#64748b' }}
                tickFormatter={(v) => formatCurrency(v, c, { compact: true })}
                width={64}
              />
              <Tooltip
                formatter={(val, name) => [formatCurrency(val, c), name]}
                contentStyle={{ fontSize: '12px', borderRadius: '8px' }}
              />
              <Legend wrapperStyle={{ fontSize: '12px' }} />
              <Area
                type="monotone"
                dataKey="cumRevenue"
                name="Cumulative Revenue"
                stroke="#2563eb"
                strokeWidth={2}
                fill="url(#revGrad)"
              />
              <Area
                type="monotone"
                dataKey="cumProfit"
                name="Cumulative Profit"
                stroke="#10b981"
                strokeWidth={2}
                fill="url(#profGrad)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Monthly Breakdown Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-left text-slate-500">
                <th className="py-2 pr-2 font-semibold">Month</th>
                <th className="py-2 px-2 text-right font-semibold">Ad Spend</th>
                <th className="py-2 px-2 text-right font-semibold">Leads</th>
                <th className="py-2 px-2 text-right font-semibold">Sales</th>
                <th className="py-2 px-2 text-right font-semibold">Revenue</th>
                <th className="py-2 pl-2 text-right font-semibold">Efficiency</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {forecast.map((r) => (
                <tr key={r.month} className="hover:bg-slate-50/70">
                  <td className="py-1.5 pr-2 font-semibold text-slate-800">{r.month}</td>
                  <td className="py-1.5 px-2 text-right text-slate-700">
                    {formatCurrency(r.adSpend, c, { compact: true })}
                  </td>
                  <td className="py-1.5 px-2 text-right text-slate-700">
                    {formatNumber(Math.round(r.leads))}
                  </td>
                  <td className="py-1.5 px-2 text-right text-slate-700">
                    {r.sales.toFixed(1)}
                  </td>
                  <td className="py-1.5 px-2 text-right font-semibold text-slate-900">
                    {formatCurrency(r.revenue, c, { compact: true })}
                  </td>
                  <td className="py-1.5 pl-2 text-right text-slate-600">
                    {r.efficiencyPct}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Bottom Charts */}
      <div
        className={`grid grid-cols-1 gap-4 ${
          whatIfActive ? 'lg:grid-cols-3' : 'lg:grid-cols-2'
        }`}
      >
        {/* Funnel Chart */}
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
            Funnel
          </h3>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={funnelData}
                layout="vertical"
                margin={{ top: 4, right: 16, left: 16, bottom: 4 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" horizontal={false} />
                <XAxis type="number" tick={{ fontSize: 11, fill: '#64748b' }} />
                <YAxis
                  dataKey="name"
                  type="category"
                  tick={{ fontSize: 11, fill: '#334155' }}
                  width={84}
                />
                <Tooltip contentStyle={{ fontSize: '12px', borderRadius: '8px' }} />
                <Bar dataKey="value" fill="#2563eb" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Lead Source Split */}
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
            Lead Source Split
          </h3>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="45%"
                  innerRadius={44}
                  outerRadius={72}
                  paddingAngle={3}
                >
                  {pieData.map((entry, idx) => (
                    <Cell key={entry.name} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(val, name, props) => [
                    `${val} leads (${props.payload.pct}%)`,
                    name,
                  ]}
                  contentStyle={{ fontSize: '12px', borderRadius: '8px' }}
                />
                <Legend
                  verticalAlign="bottom"
                  formatter={(value, entry) => `${value} (${entry.payload.pct}%)`}
                  wrapperStyle={{ fontSize: '11px' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Conditional Revenue Comparison */}
        {whatIfActive && (
          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
              Revenue Comparison
            </h3>
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={comparisonData} margin={{ top: 8, right: 12, left: 4, bottom: 4 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#334155' }} />
                  <YAxis
                    tick={{ fontSize: 11, fill: '#64748b' }}
                    tickFormatter={(v) => formatCurrency(v, c, { compact: true })}
                    width={60}
                  />
                  <Tooltip
                    formatter={(val) => formatCurrency(val, c)}
                    contentStyle={{ fontSize: '12px', borderRadius: '8px' }}
                  />
                  <Legend wrapperStyle={{ fontSize: '11px' }} />
                  <Bar dataKey="Current" fill="#94a3b8" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="Projected" fill="#2563eb" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}
      </div>

      {/* Generate Media Plan Export Bar */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
            Generate Media Plan
          </h3>
          <p className="text-[11px] text-slate-500">
            Export KPIs, What-If projections, and 12-month forecast in {c}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => exportPdf({ inputs, current, projected, whatIfActive, forecast, scenarios })}
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <FileText className="h-3.5 w-3.5" />
            PDF
          </button>
          <button
            type="button"
            onClick={() => exportExcel({ inputs, current, projected, whatIfActive, forecast, scenarios })}
            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-700 transition-colors cursor-pointer"
          >
            <FileSpreadsheet className="h-3.5 w-3.5" />
            Excel
          </button>
          <button
            type="button"
            onClick={() => exportCsv({ inputs, current, projected, whatIfActive, forecast, scenarios })}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" />
            CSV
          </button>
        </div>
      </div>
    </div>
  )
}
