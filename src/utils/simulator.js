import { CURRENCIES } from './currency'

export const DEFAULT_WHAT_IF = {
  trafficChangePct: 0,
  formCvrDelta: 0,
  callClickDelta: 0,
  waClickDelta: 0,
  qualificationDelta: 0,
  appointmentDelta: 0,
  salesConvDelta: 0,
  leadToSaleDelta: 0,
  avgPriceDelta: 0,
  adSpendDelta: 0,
}

export function getDefaultPlatforms(currencyCode = 'INR') {
  const p = (CURRENCIES[currencyCode] || CURRENCIES.INR).presets
  const baseCpc = p.cpc
  return [
    { id: 'google', name: 'Google Search', enabled: true, share: 50, cpc: Number((baseCpc * 1.25).toFixed(2)) },
    { id: 'meta', name: 'Meta Ads (FB/IG)', enabled: true, share: 35, cpc: Number((baseCpc * 0.75).toFixed(2)) },
    { id: 'linkedin', name: 'LinkedIn Ads', enabled: false, share: 15, cpc: Number((baseCpc * 3.5).toFixed(2)) },
    { id: 'youtube', name: 'YouTube / Display', enabled: true, share: 15, cpc: Number((baseCpc * 0.6).toFixed(2)) },
  ]
}

export function getInitialInputs(currencyCode = 'INR') {
  const p = (CURRENCIES[currencyCode] || CURRENCIES.INR).presets
  return {
    currency: currencyCode,
    // Client & Pitch Info
    clientName: '',
    campaignName: 'Lead Generation Media Plan',
    agencyName: '',

    monthlyAdSpend: p.monthlyAdSpend,
    cpc: p.cpc,
    manualTraffic: true,
    totalTraffic: 5000,

    // Multi-platform Media Mix
    mediaMixEnabled: false,
    platforms: getDefaultPlatforms(currencyCode),

    // Agency Fee
    agencyFeeEnabled: false,
    agencyFeeType: 'percent', // 'percent' | 'fixed'
    agencyFeePercent: 15,
    agencyFeeFixed: Math.round(p.monthlyAdSpend * 0.15),

    // Impression model
    impressionModel: false,
    monthlyImpressions: 100000,
    ctr: 5,
    impressionShare: 60,
    qualityScore: 7,

    // Form leads
    formCvr: 2,

    // Call leads
    callClickRate: 1.5,
    callConnectRate: 60,
    callValidRate: 50,

    // WhatsApp leads
    waClickRate: 3,
    waConvStartRate: 70,
    waValidRate: 40,

    // Sales funnel
    detailedFunnel: true,
    qualificationRate: 50,
    appointmentRate: 60,
    salesConversion: 25,
    leadToSaleRate: 7.5,
    avgSellingPrice: p.avgSellingPrice,
    grossMargin: 70,

    // LTV modeling
    ltvEnabled: false,
    customerLifetime: 12,
    repeatPurchaseRate: 30,
    monthlyChurn: 5,
    referralRate: 10,
  }
}

export function hasActiveWhatIf(whatIf, detailedFunnel) {
  return (
    whatIf.trafficChangePct !== 0 ||
    whatIf.formCvrDelta !== 0 ||
    whatIf.callClickDelta !== 0 ||
    whatIf.waClickDelta !== 0 ||
    (detailedFunnel && (whatIf.qualificationDelta !== 0 || whatIf.appointmentDelta !== 0 || whatIf.salesConvDelta !== 0)) ||
    (!detailedFunnel && whatIf.leadToSaleDelta !== 0) ||
    whatIf.avgPriceDelta !== 0 ||
    whatIf.adSpendDelta !== 0
  )
}

function clamp(val, min, max) {
  return Math.min(max, Math.max(min, val))
}

export function calculateMediaMixBreakdown(inputs, adSpend) {
  const active = (inputs.platforms || []).filter((pl) => pl.enabled && pl.share > 0)
  const totalShare = active.reduce((s, pl) => s + pl.share, 0)
  if (!active.length || totalShare <= 0) {
    return { rows: [], totalClicks: 0, weightedCpc: inputs.cpc, totalShare: 0 }
  }

  let totalClicks = 0
  const rows = active.map((pl) => {
    const normShare = (pl.share / totalShare) * 100
    const budget = adSpend * (normShare / 100)
    const cpc = Math.max(0.1, pl.cpc)
    const clicks = budget / cpc
    totalClicks += clicks
    return {
      id: pl.id,
      name: pl.name,
      sharePct: normShare,
      budget,
      cpc,
      clicks,
    }
  })

  const weightedCpc = totalClicks > 0 ? adSpend / totalClicks : inputs.cpc
  return { rows, totalClicks, weightedCpc, totalShare }
}

export function calculateMetrics(inputs, whatIf = DEFAULT_WHAT_IF) {
  const effectiveFormCvr = clamp(inputs.formCvr + whatIf.formCvrDelta, 0, 100)
  const effectiveCallClick = clamp(inputs.callClickRate + whatIf.callClickDelta, 0, 100)
  const effectiveWaClick = clamp(inputs.waClickRate + whatIf.waClickDelta, 0, 100)

  const effectiveQualRate = clamp(inputs.qualificationRate + whatIf.qualificationDelta, 0, 100)
  const effectiveApptRate = clamp(inputs.appointmentRate + whatIf.appointmentDelta, 0, 100)
  const effectiveSalesConv = clamp(inputs.salesConversion + whatIf.salesConvDelta, 0, 100)
  const effectiveLeadToSale = clamp(inputs.leadToSaleRate + whatIf.leadToSaleDelta, 0, 100)

  const effectiveAsp = Math.max(0, inputs.avgSellingPrice + whatIf.avgPriceDelta)

  // Effective CPC & Traffic calculation
  let capturedImpressions = 0
  let effectiveCpc = inputs.cpc
  let baseTraffic = 0
  let baseAdSpend = inputs.monthlyAdSpend
  let mediaMixRows = []

  if (inputs.impressionModel) {
    capturedImpressions = inputs.monthlyImpressions * (inputs.impressionShare / 100)
    baseTraffic = capturedImpressions * (inputs.ctr / 100)
    const qsMultiplier = 1 + (7 - inputs.qualityScore) * 0.1
    effectiveCpc = Math.max(0.1, inputs.cpc * qsMultiplier)
    baseAdSpend = baseTraffic * effectiveCpc
  } else if (inputs.mediaMixEnabled) {
    const mix = calculateMediaMixBreakdown(inputs, baseAdSpend)
    baseTraffic = mix.totalClicks
    effectiveCpc = mix.weightedCpc
    mediaMixRows = mix.rows
  } else if (inputs.manualTraffic) {
    baseTraffic = inputs.totalTraffic
    effectiveCpc = baseTraffic > 0 ? baseAdSpend / baseTraffic : inputs.cpc
  } else {
    effectiveCpc = inputs.cpc
    baseTraffic = effectiveCpc > 0 ? baseAdSpend / effectiveCpc : 0
  }

  // Apply What-If Traffic & Ad Spend deltas
  const adSpend = Math.max(0, baseAdSpend + whatIf.adSpendDelta)
  let traffic = baseTraffic * Math.max(0, 1 + whatIf.trafficChangePct / 100)

  if (!inputs.impressionModel && inputs.mediaMixEnabled) {
    const mix = calculateMediaMixBreakdown(inputs, adSpend)
    mediaMixRows = mix.rows
    if (whatIf.trafficChangePct === 0) {
      traffic = mix.totalClicks
    }
  } else if (!inputs.impressionModel && !inputs.manualTraffic && whatIf.trafficChangePct === 0) {
    traffic = effectiveCpc > 0 ? adSpend / effectiveCpc : 0
  }

  // Agency fee & Total Investment
  let agencyFee = 0
  if (inputs.agencyFeeEnabled) {
    agencyFee =
      inputs.agencyFeeType === 'percent'
        ? adSpend * (inputs.agencyFeePercent / 100)
        : inputs.agencyFeeFixed
  }
  const totalInvestment = adSpend + agencyFee

  // Leads by channel
  const formLeads = traffic * (effectiveFormCvr / 100)
  const callLeads =
    traffic *
    (effectiveCallClick / 100) *
    (inputs.callConnectRate / 100) *
    (inputs.callValidRate / 100)
  const waLeads =
    traffic *
    (effectiveWaClick / 100) *
    (inputs.waConvStartRate / 100) *
    (inputs.waValidRate / 100)

  const totalLeads = formLeads + callLeads + waLeads
  const blendedCvr = traffic > 0 ? (totalLeads / traffic) * 100 : 0

  // Enrich media mix rows with estimated leads share
  if (mediaMixRows.length > 0) {
    mediaMixRows = mediaMixRows.map((row) => ({
      ...row,
      estLeads: row.clicks * (blendedCvr / 100),
    }))
  }

  // Funnel conversion
  let qualified = null
  let appointments = null
  let netLeadToSale = 0

  if (inputs.detailedFunnel) {
    qualified = totalLeads * (effectiveQualRate / 100)
    appointments = qualified * (effectiveApptRate / 100)
    netLeadToSale =
      (effectiveQualRate / 100) *
      (effectiveApptRate / 100) *
      (effectiveSalesConv / 100)
  } else {
    netLeadToSale = effectiveLeadToSale / 100
  }

  const sales = totalLeads * netLeadToSale
  const revenue = sales * effectiveAsp
  const grossProfit = revenue * (inputs.grossMargin / 100)
  const profit = grossProfit - totalInvestment

  const roas = adSpend > 0 ? revenue / adSpend : revenue > 0 ? Infinity : 0
  const mer = totalInvestment > 0 ? revenue / totalInvestment : revenue > 0 ? Infinity : 0
  const cpl = totalLeads > 0 ? adSpend / totalLeads : 0
  const cpa = sales > 0 ? adSpend / sales : 0

  // LTV Modeling (Monthly Churn always impacts retention factor)
  const c = clamp(inputs.monthlyChurn, 0, 100) / 100
  const L = Math.max(1, inputs.customerLifetime)
  const retentionFactor = c === 0 ? 1 : (1 - Math.pow(1 - c, L)) / (c * L)
  const repeatFactor = (inputs.repeatPurchaseRate / 100) * retentionFactor
  const referralFactor = inputs.referralRate / 100

  const ltvRevenue = effectiveAsp * (1 + repeatFactor + referralFactor)
  const ltv = ltvRevenue * (inputs.grossMargin / 100)
  const cac = sales > 0 ? totalInvestment / sales : 0
  const ltvCacRatio = cac > 0 ? ltv / cac : ltv > 0 ? Infinity : 0
  const monthlyValuePerCust = ltv / L
  const paybackMonths = monthlyValuePerCust > 0 ? cac / monthlyValuePerCust : 0

  return {
    capturedImpressions,
    effectiveCpc,
    adSpend,
    agencyFee,
    totalInvestment,
    mediaMixRows,
    traffic,
    formLeads,
    callLeads,
    waLeads,
    totalLeads,
    blendedCvr,
    qualified,
    appointments,
    sales,
    revenue,
    grossProfit,
    profit,
    roas,
    mer,
    cpl,
    cpa,
    netLeadToSale,
    effectiveAsp,
    ltvRevenue,
    ltv,
    cac,
    ltvCacRatio,
    paybackMonths,
  }
}

export function calculateThreeScenarios(inputs, activeWhatIf) {
  const buildTier = (label, badge, trafficMult, cvrMult) => {
    const tierInputs = {
      ...inputs,
      formCvr: clamp(inputs.formCvr * cvrMult, 0.1, 100),
      callClickRate: clamp(inputs.callClickRate * cvrMult, 0.1, 100),
      waClickRate: clamp(inputs.waClickRate * cvrMult, 0.1, 100),
    }
    const tierWhatIf = {
      ...activeWhatIf,
      trafficChangePct: (1 + activeWhatIf.trafficChangePct / 100) * trafficMult * 100 - 100,
    }
    const m = calculateMetrics(tierInputs, tierWhatIf)
    return { label, badge, ...m }
  }

  return [
    buildTier('Conservative', 'Safe Floor', 0.8, 0.85),
    buildTier('Expected', 'Base Plan', 1.0, 1.0),
    buildTier('Aggressive', 'Scale Target', 1.3, 1.15),
  ]
}

export function calculateBreakeven(inputs, current) {
  const valuePerLead =
    current.netLeadToSale * inputs.avgSellingPrice * (inputs.grossMargin / 100)

  const maxCpc = (current.blendedCvr / 100) * valuePerLead
  const minCvr = valuePerLead > 0 ? (current.effectiveCpc / valuePerLead) * 100 : 0
  const minTicketSize =
    current.sales > 0 && inputs.grossMargin > 0
      ? current.totalInvestment / (current.sales * (inputs.grossMargin / 100))
      : 0

  return {
    maxCpc,
    currentCpc: current.effectiveCpc,
    cpcSafe: current.effectiveCpc <= maxCpc,
    minCvr,
    currentCvr: current.blendedCvr,
    cvrSafe: current.blendedCvr >= minCvr,
    minTicketSize,
    currentAsp: inputs.avgSellingPrice,
    ticketSafe: inputs.avgSellingPrice >= minTicketSize,
  }
}

export function calculateGrowthLevers(inputs, current) {
  const currPresets = (CURRENCIES[inputs.currency] || CURRENCIES.INR).presets
  const aspStep = currPresets.aspLeverStep

  const levers = [
    {
      id: 'formCvr',
      label: 'Landing Page CVR (+1%)',
      revenue: calculateMetrics({ ...inputs, formCvr: inputs.formCvr + 1 }).revenue - current.revenue,
    },
    {
      id: 'traffic',
      label: 'Traffic (+10% traffic & spend)',
      revenue:
        calculateMetrics(inputs, { ...DEFAULT_WHAT_IF, trafficChangePct: 10 }).revenue -
        current.revenue,
    },
    {
      id: 'callClick',
      label: 'Call Click Rate (+1%)',
      revenue:
        calculateMetrics({ ...inputs, callClickRate: inputs.callClickRate + 1 }).revenue -
        current.revenue,
    },
    {
      id: 'waClick',
      label: 'WhatsApp Click Rate (+1%)',
      revenue:
        calculateMetrics({ ...inputs, waClickRate: inputs.waClickRate + 1 }).revenue -
        current.revenue,
    },
    inputs.detailedFunnel
      ? {
          id: 'salesConv',
          label: 'Sales Conversion (+1%)',
          revenue:
            calculateMetrics({
              ...inputs,
              salesConversion: Math.min(100, inputs.salesConversion + 1),
            }).revenue - current.revenue,
        }
      : {
          id: 'leadToSale',
          label: 'Lead-to-Sale Rate (+1%)',
          revenue:
            calculateMetrics({
              ...inputs,
              leadToSaleRate: Math.min(100, inputs.leadToSaleRate + 1),
            }).revenue - current.revenue,
        },
    {
      id: 'asp',
      label: `Avg Selling Price (+${currPresets ? (CURRENCIES[inputs.currency]?.symbol || '') + aspStep : aspStep})`,
      revenue:
        calculateMetrics({ ...inputs, avgSellingPrice: inputs.avgSellingPrice + aspStep })
          .revenue - current.revenue,
    },
  ]

  if (inputs.impressionModel) {
    const nextIs = Math.min(100, inputs.impressionShare + 10)
    levers.push({
      id: 'impressionShare',
      label: 'Impression Share (+10%)',
      revenue:
        calculateMetrics({ ...inputs, impressionShare: nextIs }).revenue - current.revenue,
    })
  }

  return levers
    .filter((l) => l.revenue > 0)
    .sort((a, b) => b.revenue - a.revenue)
}

export function calculate12MonthForecast(inputs, activeMetrics) {
  const rows = []
  let cumRevenue = 0
  let cumProfit = 0

  for (let i = 0; i < 12; i++) {
    const scaleFactor = 1 + i * 0.05
    const efficiency = 1 - i * 0.00545

    const monthSpend = activeMetrics.adSpend * scaleFactor
    const monthFee =
      inputs.agencyFeeEnabled
        ? inputs.agencyFeeType === 'percent'
          ? monthSpend * (inputs.agencyFeePercent / 100)
          : inputs.agencyFeeFixed
        : 0
    const monthLeads = activeMetrics.totalLeads * scaleFactor * efficiency
    const monthSales = activeMetrics.sales * scaleFactor * efficiency
    const monthRevenue = activeMetrics.revenue * scaleFactor * efficiency
    const monthGrossProfit = monthRevenue * (inputs.grossMargin / 100)
    const monthProfit = monthGrossProfit - (monthSpend + monthFee)

    cumRevenue += monthRevenue
    cumProfit += monthProfit

    rows.push({
      month: `M${i + 1}`,
      adSpend: monthSpend,
      leads: monthLeads,
      sales: monthSales,
      revenue: monthRevenue,
      profit: monthProfit,
      cumRevenue,
      cumProfit,
      efficiencyPct: Math.round(efficiency * 100),
    })
  }

  return rows
}
