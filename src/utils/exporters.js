import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'
import * as XLSX from 'xlsx'
import { formatCurrency, formatNumber, formatRoas } from './currency'

function getDateStamp() {
  return new Date().toISOString().slice(0, 10)
}

export function exportCsv({ inputs, current, projected, whatIfActive, forecast, scenarios }) {
  const c = inputs.currency
  const active = whatIfActive ? projected : current

  const lines = [
    ['Revenue Simulator — Client Media Plan', getDateStamp()],
    ...(inputs.clientName ? [['Client', inputs.clientName]] : []),
    ...(inputs.campaignName ? [['Campaign', inputs.campaignName]] : []),
    ...(inputs.agencyName ? [['Prepared By', inputs.agencyName]] : []),
    ['Currency', c],
    [],
    ['KPI Summary', 'Current', ...(whatIfActive ? ['Projected'] : [])],
    ['Monthly Ad Spend', formatCurrency(current.adSpend, c), ...(whatIfActive ? [formatCurrency(projected.adSpend, c)] : [])],
    ...(inputs.agencyFeeEnabled
      ? [
          ['Agency Management Fee', formatCurrency(current.agencyFee, c), ...(whatIfActive ? [formatCurrency(projected.agencyFee, c)] : [])],
          ['Total Investment', formatCurrency(current.totalInvestment, c), ...(whatIfActive ? [formatCurrency(projected.totalInvestment, c)] : [])],
          ['MER (Total ROI)', formatRoas(current.mer), ...(whatIfActive ? [formatRoas(projected.mer)] : [])],
        ]
      : []),
    ['Traffic', Math.round(current.traffic), ...(whatIfActive ? [Math.round(projected.traffic)] : [])],
    ['Form Leads', Math.round(current.formLeads), ...(whatIfActive ? [Math.round(projected.formLeads)] : [])],
    ['Call Leads', Math.round(current.callLeads), ...(whatIfActive ? [Math.round(projected.callLeads)] : [])],
    ['WhatsApp Leads', Math.round(current.waLeads), ...(whatIfActive ? [Math.round(projected.waLeads)] : [])],
    ['Total Leads', Math.round(current.totalLeads), ...(whatIfActive ? [Math.round(projected.totalLeads)] : [])],
    ['Sales', current.sales.toFixed(2), ...(whatIfActive ? [projected.sales.toFixed(2)] : [])],
    ['Revenue', formatCurrency(current.revenue, c), ...(whatIfActive ? [formatCurrency(projected.revenue, c)] : [])],
    ['Net Profit', formatCurrency(current.profit, c), ...(whatIfActive ? [formatCurrency(projected.profit, c)] : [])],
    ['ROAS', formatRoas(current.roas), ...(whatIfActive ? [formatRoas(projected.roas)] : [])],
    ['CPL', formatCurrency(current.cpl, c), ...(whatIfActive ? [formatCurrency(projected.cpl, c)] : [])],
    ['CPA', formatCurrency(current.cpa, c), ...(whatIfActive ? [formatCurrency(projected.cpa, c)] : [])],
    ...(active.mediaMixRows?.length
      ? [
          [],
          ['Platform Media Mix'],
          ['Platform', 'Share %', 'Budget', 'Est. CPC', 'Est. Clicks', 'Est. Leads'],
          ...active.mediaMixRows.map((r) => [
            r.name,
            `${r.sharePct.toFixed(1)}%`,
            formatCurrency(r.budget, c),
            formatCurrency(r.cpc, c),
            Math.round(r.clicks),
            Math.round(r.estLeads || 0),
          ]),
        ]
      : []),
    ...(scenarios?.length
      ? [
          [],
          ['3-Tier Scenario Comparison'],
          ['Scenario', 'Traffic', 'Leads', 'Sales', 'Revenue', 'ROAS', 'Net Profit'],
          ...scenarios.map((s) => [
            s.label,
            Math.round(s.traffic),
            Math.round(s.totalLeads),
            s.sales.toFixed(1),
            formatCurrency(s.revenue, c),
            formatRoas(s.roas),
            formatCurrency(s.profit, c),
          ]),
        ]
      : []),
    [],
    ['12-Month Forecast (Active Scenario)', `Total 12M Revenue: ${formatCurrency(forecast[11]?.cumRevenue || 0, c)}`],
    ['Month', 'Ad Spend', 'Leads', 'Sales', 'Revenue', 'Profit', 'Efficiency'],
    ...forecast.map((r) => [
      r.month,
      formatCurrency(r.adSpend, c),
      Math.round(r.leads),
      r.sales.toFixed(1),
      formatCurrency(r.revenue, c),
      formatCurrency(r.profit, c),
      `${r.efficiencyPct}%`,
    ]),
  ]

  const csvContent = lines
    .map((row) =>
      row.map((cell) => `"${String(cell ?? '').replace(/"/g, '""')}"`).join(',')
    )
    .join('\n')

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
  triggerDownload(blob, `media-plan-${getDateStamp()}.csv`)
}

export function exportExcel({ inputs, current, projected, whatIfActive, forecast, scenarios }) {
  const c = inputs.currency
  const active = whatIfActive ? projected : current
  const wb = XLSX.utils.book_new()

  const summaryRows = [
    ...(inputs.clientName ? [{ Metric: 'Client', Current: inputs.clientName }] : []),
    ...(inputs.campaignName ? [{ Metric: 'Campaign', Current: inputs.campaignName }] : []),
    ...(inputs.agencyName ? [{ Metric: 'Prepared By', Current: inputs.agencyName }] : []),
    { Metric: 'Currency', Current: c, ...(whatIfActive ? { Projected: c } : {}) },
    { Metric: 'Monthly Ad Spend', Current: formatCurrency(current.adSpend, c), ...(whatIfActive ? { Projected: formatCurrency(projected.adSpend, c) } : {}) },
    ...(inputs.agencyFeeEnabled
      ? [
          { Metric: 'Agency Fee', Current: formatCurrency(current.agencyFee, c), ...(whatIfActive ? { Projected: formatCurrency(projected.agencyFee, c) } : {}) },
          { Metric: 'Total Investment', Current: formatCurrency(current.totalInvestment, c), ...(whatIfActive ? { Projected: formatCurrency(projected.totalInvestment, c) } : {}) },
          { Metric: 'MER (Total ROI)', Current: formatRoas(current.mer), ...(whatIfActive ? { Projected: formatRoas(projected.mer) } : {}) },
        ]
      : []),
    { Metric: 'Traffic', Current: Math.round(current.traffic), ...(whatIfActive ? { Projected: Math.round(projected.traffic) } : {}) },
    { Metric: 'Total Leads', Current: Math.round(current.totalLeads), ...(whatIfActive ? { Projected: Math.round(projected.totalLeads) } : {}) },
    { Metric: 'Sales', Current: Number(current.sales.toFixed(2)), ...(whatIfActive ? { Projected: Number(projected.sales.toFixed(2)) } : {}) },
    { Metric: 'Revenue', Current: formatCurrency(current.revenue, c), ...(whatIfActive ? { Projected: formatCurrency(projected.revenue, c) } : {}) },
    { Metric: 'Net Profit', Current: formatCurrency(current.profit, c), ...(whatIfActive ? { Projected: formatCurrency(projected.profit, c) } : {}) },
    { Metric: 'ROAS', Current: formatRoas(current.roas), ...(whatIfActive ? { Projected: formatRoas(projected.roas) } : {}) },
    { Metric: 'CPL', Current: formatCurrency(current.cpl, c), ...(whatIfActive ? { Projected: formatCurrency(projected.cpl, c) } : {}) },
    { Metric: 'CPA', Current: formatCurrency(current.cpa, c), ...(whatIfActive ? { Projected: formatCurrency(projected.cpa, c) } : {}) },
  ]
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(summaryRows), 'KPI Summary')

  if (active.mediaMixRows?.length) {
    const mixRows = active.mediaMixRows.map((r) => ({
      Platform: r.name,
      'Share %': `${r.sharePct.toFixed(1)}%`,
      Budget: formatCurrency(r.budget, c),
      'Est. CPC': formatCurrency(r.cpc, c),
      'Est. Clicks': Math.round(r.clicks),
      'Est. Leads': Math.round(r.estLeads || 0),
    }))
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(mixRows), 'Platform Media Mix')
  }

  if (scenarios?.length) {
    const scenRows = scenarios.map((s) => ({
      Scenario: `${s.label} (${s.badge})`,
      Traffic: Math.round(s.traffic),
      Leads: Math.round(s.totalLeads),
      Sales: Number(s.sales.toFixed(1)),
      Revenue: formatCurrency(s.revenue, c),
      ROAS: formatRoas(s.roas),
      'Net Profit': formatCurrency(s.profit, c),
    }))
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(scenRows), '3-Tier Scenarios')
  }

  const forecastRows = forecast.map((r) => ({
    Month: r.month,
    'Ad Spend': formatCurrency(r.adSpend, c),
    Leads: Math.round(r.leads),
    Sales: Number(r.sales.toFixed(1)),
    Revenue: formatCurrency(r.revenue, c),
    Profit: formatCurrency(r.profit, c),
    'Cumulative Revenue': formatCurrency(r.cumRevenue, c),
    Efficiency: `${r.efficiencyPct}%`,
  }))
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(forecastRows), '12-Month Forecast')

  XLSX.writeFile(wb, `media-plan-${getDateStamp()}.xlsx`)
}

export function exportPdf({ inputs, current, projected, whatIfActive, forecast, scenarios }) {
  const c = inputs.currency
  const active = whatIfActive ? projected : current
  const doc = new jsPDF()

  doc.setFontSize(18)
  doc.setTextColor(15, 23, 42)
  doc.text(inputs.campaignName || 'Client Media Plan & Revenue Forecast', 14, 20)

  doc.setFontSize(10)
  doc.setTextColor(100, 116, 139)
  const subParts = [
    inputs.clientName ? `Prepared for: ${inputs.clientName}` : null,
    inputs.agencyName ? `By: ${inputs.agencyName}` : null,
    `Date: ${getDateStamp()}`,
    `Currency: ${c}`,
  ].filter(Boolean)
  doc.text(subParts.join('  |  '), 14, 27)

  const kpiHead = whatIfActive ? [['Metric', 'Current', 'Projected']] : [['Metric', 'Value']]
  const kpiBody = [
    ['Monthly Ad Spend', formatCurrency(current.adSpend, c), ...(whatIfActive ? [formatCurrency(projected.adSpend, c)] : [])],
    ...(inputs.agencyFeeEnabled
      ? [
          ['Agency Fee', formatCurrency(current.agencyFee, c), ...(whatIfActive ? [formatCurrency(projected.agencyFee, c)] : [])],
          ['Total Investment', formatCurrency(current.totalInvestment, c), ...(whatIfActive ? [formatCurrency(projected.totalInvestment, c)] : [])],
          ['MER (Total ROI)', formatRoas(current.mer), ...(whatIfActive ? [formatRoas(projected.mer)] : [])],
        ]
      : []),
    ['Traffic', formatNumber(Math.round(current.traffic)), ...(whatIfActive ? [formatNumber(Math.round(projected.traffic))] : [])],
    ['Total Leads', formatNumber(Math.round(current.totalLeads)), ...(whatIfActive ? [formatNumber(Math.round(projected.totalLeads))] : [])],
    ['Sales', current.sales.toFixed(2), ...(whatIfActive ? [projected.sales.toFixed(2)] : [])],
    ['Revenue', formatCurrency(current.revenue, c), ...(whatIfActive ? [formatCurrency(projected.revenue, c)] : [])],
    ['Net Profit', formatCurrency(current.profit, c), ...(whatIfActive ? [formatCurrency(projected.profit, c)] : [])],
    ['ROAS', formatRoas(current.roas), ...(whatIfActive ? [formatRoas(projected.roas)] : [])],
    ['CPL', formatCurrency(current.cpl, c), ...(whatIfActive ? [formatCurrency(projected.cpl, c)] : [])],
    ['CPA', formatCurrency(current.cpa, c), ...(whatIfActive ? [formatCurrency(projected.cpa, c)] : [])],
  ]

  autoTable(doc, {
    startY: 34,
    head: kpiHead,
    body: kpiBody,
    theme: 'striped',
    headStyles: { fillColor: [37, 99, 235] },
  })

  if (active.mediaMixRows?.length) {
    const mixY = doc.lastAutoTable.finalY + 10
    doc.setFontSize(13)
    doc.setTextColor(15, 23, 42)
    doc.text('Platform Media Mix Breakdown', 14, mixY)
    autoTable(doc, {
      startY: mixY + 4,
      head: [['Platform', 'Share', 'Budget', 'Est. CPC', 'Clicks', 'Est. Leads']],
      body: active.mediaMixRows.map((r) => [
        r.name,
        `${r.sharePct.toFixed(1)}%`,
        formatCurrency(r.budget, c, { compact: true }),
        formatCurrency(r.cpc, c),
        formatNumber(Math.round(r.clicks)),
        formatNumber(Math.round(r.estLeads || 0)),
      ]),
      theme: 'grid',
      headStyles: { fillColor: [30, 41, 59] },
    })
  }

  if (scenarios?.length) {
    const scenY = doc.lastAutoTable.finalY + 10
    doc.setFontSize(13)
    doc.setTextColor(15, 23, 42)
    doc.text('3-Tier Scenario Comparison', 14, scenY)
    autoTable(doc, {
      startY: scenY + 4,
      head: [['Scenario', 'Traffic', 'Leads', 'Sales', 'Revenue', 'ROAS', 'Profit']],
      body: scenarios.map((s) => [
        `${s.label} (${s.badge})`,
        formatNumber(Math.round(s.traffic)),
        formatNumber(Math.round(s.totalLeads)),
        s.sales.toFixed(1),
        formatCurrency(s.revenue, c, { compact: true }),
        formatRoas(s.roas),
        formatCurrency(s.profit, c, { compact: true }),
      ]),
      theme: 'grid',
      headStyles: { fillColor: [16, 185, 129] },
    })
  }

  const finalY = doc.lastAutoTable.finalY + 10
  doc.setFontSize(13)
  doc.setTextColor(15, 23, 42)
  doc.text('12-Month Forecast', 14, finalY)

  autoTable(doc, {
    startY: finalY + 4,
    head: [['Month', 'Ad Spend', 'Leads', 'Sales', 'Revenue', 'Profit', 'Efficiency']],
    body: forecast.map((r) => [
      r.month,
      formatCurrency(r.adSpend, c, { compact: true }),
      Math.round(r.leads),
      r.sales.toFixed(1),
      formatCurrency(r.revenue, c, { compact: true }),
      formatCurrency(r.profit, c, { compact: true }),
      `${r.efficiencyPct}%`,
    ]),
    theme: 'grid',
    headStyles: { fillColor: [15, 23, 42] },
  })

  doc.save(`media-plan-${getDateStamp()}.pdf`)
}

function triggerDownload(blob, filename) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}
