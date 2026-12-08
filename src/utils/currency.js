export const CURRENCIES = {
  INR: {
    code: 'INR',
    symbol: '₹',
    label: 'INR (₹)',
    locale: 'en-IN',
    rateFromInr: 1,
    presets: {
      monthlyAdSpend: 100000,
      adSpendMin: 10000,
      adSpendMax: 1000000,
      adSpendStep: 5000,
      cpc: 20,
      cpcMin: 1,
      cpcMax: 200,
      cpcStep: 1,
      avgSellingPrice: 25000,
      aspMin: 1000,
      aspMax: 500000,
      aspStep: 1000,
      aspLeverStep: 1000,
      aspDeltaMin: -25000,
      aspDeltaMax: 200000,
      adSpendDeltaMin: -100000,
      adSpendDeltaMax: 500000,
    },
  },
  USD: {
    code: 'USD',
    symbol: '$',
    label: 'USD ($)',
    locale: 'en-US',
    rateFromInr: 1 / 85,
    presets: {
      monthlyAdSpend: 2500,
      adSpendMin: 200,
      adSpendMax: 50000,
      adSpendStep: 100,
      cpc: 2,
      cpcMin: 0.2,
      cpcMax: 50,
      cpcStep: 0.2,
      avgSellingPrice: 500,
      aspMin: 25,
      aspMax: 15000,
      aspStep: 25,
      aspLeverStep: 50,
      aspDeltaMin: -500,
      aspDeltaMax: 5000,
      adSpendDeltaMin: -2500,
      adSpendDeltaMax: 15000,
    },
  },
  EUR: {
    code: 'EUR',
    symbol: '€',
    label: 'EUR (€)',
    locale: 'en-US',
    rateFromInr: 1 / 92,
    presets: {
      monthlyAdSpend: 2500,
      adSpendMin: 200,
      adSpendMax: 50000,
      adSpendStep: 100,
      cpc: 2,
      cpcMin: 0.2,
      cpcMax: 50,
      cpcStep: 0.2,
      avgSellingPrice: 500,
      aspMin: 25,
      aspMax: 15000,
      aspStep: 25,
      aspLeverStep: 50,
      aspDeltaMin: -500,
      aspDeltaMax: 5000,
      adSpendDeltaMin: -2500,
      adSpendDeltaMax: 15000,
    },
  },
  GBP: {
    code: 'GBP',
    symbol: '£',
    label: 'GBP (£)',
    locale: 'en-GB',
    rateFromInr: 1 / 108,
    presets: {
      monthlyAdSpend: 2000,
      adSpendMin: 200,
      adSpendMax: 40000,
      adSpendStep: 100,
      cpc: 1.5,
      cpcMin: 0.2,
      cpcMax: 40,
      cpcStep: 0.2,
      avgSellingPrice: 400,
      aspMin: 20,
      aspMax: 12000,
      aspStep: 20,
      aspLeverStep: 50,
      aspDeltaMin: -400,
      aspDeltaMax: 4000,
      adSpendDeltaMin: -2000,
      adSpendDeltaMax: 12000,
    },
  },
  AED: {
    code: 'AED',
    symbol: 'د.إ',
    label: 'AED (د.إ)',
    locale: 'en-US',
    rateFromInr: 1 / 23,
    presets: {
      monthlyAdSpend: 10000,
      adSpendMin: 500,
      adSpendMax: 150000,
      adSpendStep: 500,
      cpc: 5,
      cpcMin: 0.5,
      cpcMax: 100,
      cpcStep: 0.5,
      avgSellingPrice: 1500,
      aspMin: 100,
      aspMax: 40000,
      aspStep: 100,
      aspLeverStep: 100,
      aspDeltaMin: -1500,
      aspDeltaMax: 15000,
      adSpendDeltaMin: -10000,
      adSpendDeltaMax: 50000,
    },
  },
}

export function formatCurrency(value, currencyCode = 'INR', options = {}) {
  const { compact = false, decimals = null, showSign = false } = options
  const curr = CURRENCIES[currencyCode] || CURRENCIES.INR

  if (value === null || value === undefined || Number.isNaN(value)) return '—'
  if (!Number.isFinite(value)) return '∞'

  const sign = value < 0 ? '-' : showSign && value > 0 ? '+' : ''
  const abs = Math.abs(value)

  if (compact) {
    if (currencyCode === 'INR') {
      if (abs >= 1e7) return `${sign}${curr.symbol}${(abs / 1e7).toFixed(2)}Cr`
      if (abs >= 1e5) return `${sign}${curr.symbol}${(abs / 1e5).toFixed(2)}L`
      if (abs >= 1e3) return `${sign}${curr.symbol}${(abs / 1e3).toFixed(1)}K`
    } else {
      if (abs >= 1e9) return `${sign}${curr.symbol}${(abs / 1e9).toFixed(2)}B`
      if (abs >= 1e6) return `${sign}${curr.symbol}${(abs / 1e6).toFixed(2)}M`
      if (abs >= 1e3) return `${sign}${curr.symbol}${(abs / 1e3).toFixed(1)}K`
    }
  }

  const maxDec =
    decimals !== null
      ? decimals
      : abs >= 1000
        ? 0
        : abs >= 10
          ? 2
          : 2

  const formatted = new Intl.NumberFormat(curr.locale, {
    minimumFractionDigits: 0,
    maximumFractionDigits: maxDec,
  }).format(abs)

  return `${sign}${curr.symbol}${formatted}`
}

export function formatNumber(value, decimals = 0) {
  if (value === null || value === undefined || Number.isNaN(value)) return '—'
  if (!Number.isFinite(value)) return '∞'
  return new Intl.NumberFormat('en-IN', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value)
}

export function formatRoas(value) {
  if (value === null || value === undefined || Number.isNaN(value)) return '—'
  if (!Number.isFinite(value)) return '∞'
  return `${value.toFixed(2)}x`
}
