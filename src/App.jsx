import {
  Activity,
  BookOpen,
  Check,
  Globe,
  Minimize2,
  MonitorPlay,
  RotateCcw,
  Share2,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import AnalyticsDashboard from './components/AnalyticsDashboard'
import SidebarInputs from './components/SidebarInputs'
import TutorialModal from './components/TutorialModal'
import { CURRENCIES } from './utils/currency'
import { decodePlanFromUrl, encodePlanToUrl } from './utils/shareLink'
import {
  calculate12MonthForecast,
  calculateBreakeven,
  calculateGrowthLevers,
  calculateMetrics,
  calculateThreeScenarios,
  DEFAULT_WHAT_IF,
  getInitialInputs,
  hasActiveWhatIf,
} from './utils/simulator'

function roundToStep(val, step, min, max) {
  const rounded = Math.round(val / step) * step
  const fixed = Number(rounded.toFixed(2))
  return Math.min(max, Math.max(min, fixed))
}

export default function App() {
  const initialPlan = useMemo(() => decodePlanFromUrl(), [])

  const [inputs, setInputs] = useState(
    () => initialPlan?.inputs || getInitialInputs('INR')
  )
  const [whatIf, setWhatIf] = useState(
    () => initialPlan?.whatIf || DEFAULT_WHAT_IF
  )
  const [tutorialOpen, setTutorialOpen] = useState(false)
  const [presentMode, setPresentMode] = useState(false)
  const [copiedLink, setCopiedLink] = useState(false)

  const handleCurrencyChange = (nextCode) => {
    if (nextCode === inputs.currency) return
    const prevCurr = CURRENCIES[inputs.currency] || CURRENCIES.INR
    const nextCurr = CURRENCIES[nextCode] || CURRENCIES.INR
    const factor = nextCurr.rateFromInr / prevCurr.rateFromInr
    const p = nextCurr.presets

    setInputs((prev) => ({
      ...prev,
      currency: nextCode,
      monthlyAdSpend: roundToStep(
        prev.monthlyAdSpend * factor,
        p.adSpendStep,
        p.adSpendMin,
        p.adSpendMax
      ),
      cpc: roundToStep(prev.cpc * factor, p.cpcStep, p.cpcMin, p.cpcMax),
      avgSellingPrice: roundToStep(
        prev.avgSellingPrice * factor,
        p.aspStep,
        p.aspMin,
        p.aspMax
      ),
      agencyFeeFixed: roundToStep(
        prev.agencyFeeFixed * factor,
        p.adSpendStep,
        0,
        p.adSpendMax
      ),
      platforms: (prev.platforms || []).map((pl) => ({
        ...pl,
        cpc: roundToStep(pl.cpc * factor, p.cpcStep, 0.1, p.cpcMax * 4),
      })),
    }))

    setWhatIf((prev) => ({
      ...prev,
      avgPriceDelta: roundToStep(
        prev.avgPriceDelta * factor,
        p.aspStep,
        p.aspDeltaMin,
        p.aspDeltaMax
      ),
      adSpendDelta: roundToStep(
        prev.adSpendDelta * factor,
        p.adSpendStep,
        p.adSpendDeltaMin,
        p.adSpendDeltaMax
      ),
    }))
  }

  const handleResetAll = () => {
    setInputs(getInitialInputs(inputs.currency))
    setWhatIf(DEFAULT_WHAT_IF)
    if (window.location.search.includes('plan=')) {
      window.history.replaceState({}, '', window.location.pathname)
    }
  }

  const handleApplyPreset = (patch) => {
    setInputs((prev) => ({ ...prev, ...patch }))
    setWhatIf(DEFAULT_WHAT_IF)
  }

  const handleCopyShareLink = async () => {
    const shareUrl = encodePlanToUrl(inputs, whatIf)
    try {
      await navigator.clipboard.writeText(shareUrl)
      setCopiedLink(true)
      setTimeout(() => setCopiedLink(false), 2500)
    } catch {
      window.history.replaceState({}, '', shareUrl)
      setCopiedLink(true)
      setTimeout(() => setCopiedLink(false), 2500)
    }
  }

  const whatIfActive = useMemo(
    () => hasActiveWhatIf(whatIf, inputs.detailedFunnel),
    [whatIf, inputs.detailedFunnel]
  )

  const current = useMemo(() => calculateMetrics(inputs, DEFAULT_WHAT_IF), [inputs])
  const projected = useMemo(() => calculateMetrics(inputs, whatIf), [inputs, whatIf])

  const breakeven = useMemo(
    () => calculateBreakeven(inputs, current),
    [inputs, current]
  )
  const growthLevers = useMemo(
    () => calculateGrowthLevers(inputs, current),
    [inputs, current]
  )
  const forecast = useMemo(
    () => calculate12MonthForecast(inputs, whatIfActive ? projected : current),
    [inputs, whatIfActive, projected, current]
  )
  const scenarios = useMemo(
    () => calculateThreeScenarios(inputs, whatIfActive ? whatIf : DEFAULT_WHAT_IF),
    [inputs, whatIfActive, whatIf]
  )

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      {/* Top Sticky Header */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-xs">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 h-16 flex items-center justify-between gap-2 sm:gap-3">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white shadow-xs">
              <Activity className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <h1 className="text-sm sm:text-lg font-extrabold tracking-tight text-slate-900 truncate">
                Revenue Simulator
              </h1>
              <p className="hidden md:block text-xs text-slate-500 truncate">
                Lead Generation Economics &amp; Client Media Planner
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* Switchable Currency */}
            <div className="flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2 py-1.5">
              <Globe className="h-3.5 w-3.5 text-slate-500 hidden sm:block" />
              <select
                aria-label="Select Currency"
                value={inputs.currency}
                onChange={(e) => handleCurrencyChange(e.target.value)}
                className="bg-transparent text-xs font-semibold text-slate-800 focus:outline-none cursor-pointer"
              >
                {Object.values(CURRENCIES).map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Present Mode Toggle */}
            <button
              type="button"
              onClick={() => setPresentMode((v) => !v)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                presentMode
                  ? 'bg-slate-900 border-slate-900 text-white'
                  : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              {presentMode ? (
                <>
                  <Minimize2 className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Exit Present</span>
                </>
              ) : (
                <>
                  <MonitorPlay className="h-3.5 w-3.5 text-blue-600" />
                  <span className="hidden sm:inline">Present Mode</span>
                </>
              )}
            </button>

            {/* Copy Client Link */}
            <button
              type="button"
              onClick={handleCopyShareLink}
              title="Copy shareable client link"
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                copiedLink
                  ? 'bg-emerald-50 border-emerald-300 text-emerald-700'
                  : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              {copiedLink ? (
                <>
                  <Check className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Copied!</span>
                </>
              ) : (
                <>
                  <Share2 className="h-3.5 w-3.5 text-slate-600" />
                  <span className="hidden sm:inline">Share Link</span>
                </>
              )}
            </button>

            {/* Tutorial & Guide */}
            <button
              type="button"
              onClick={() => setTutorialOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-50 border border-blue-200 px-2.5 py-1.5 text-xs font-semibold text-blue-700 hover:bg-blue-100 transition-colors cursor-pointer"
            >
              <BookOpen className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Tutorial</span>
            </button>

            {/* Reset All */}
            {!presentMode && (
              <button
                type="button"
                onClick={handleResetAll}
                title="Reset all inputs"
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 transition-colors cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 mx-auto w-full max-w-[1440px] px-4 sm:px-6 py-6">
        <div
          className={
            presentMode
              ? 'max-w-6xl mx-auto'
              : 'grid grid-cols-1 lg:grid-cols-[360px_1fr] gap-6 items-start'
          }
        >
          {!presentMode && (
            <SidebarInputs
              inputs={inputs}
              setInputs={setInputs}
              whatIf={whatIf}
              setWhatIf={setWhatIf}
              whatIfActive={whatIfActive}
              onResetWhatIf={() => setWhatIf(DEFAULT_WHAT_IF)}
            />
          )}
          <AnalyticsDashboard
            inputs={inputs}
            current={current}
            projected={projected}
            whatIfActive={whatIfActive}
            breakeven={breakeven}
            growthLevers={growthLevers}
            forecast={forecast}
            scenarios={scenarios}
            presentMode={presentMode}
          />
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white py-4 px-4 sm:px-6">
        <div className="mx-auto max-w-[1440px] flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
          <span>Revenue Simulator — Lead Generation Economics &amp; Client Media Planner</span>
          <button
            type="button"
            onClick={() => setTutorialOpen(true)}
            className="text-blue-600 font-medium hover:underline cursor-pointer"
          >
            Open Interactive Tutorial &amp; Formulas
          </button>
        </div>
      </footer>

      <TutorialModal
        open={tutorialOpen}
        onClose={() => setTutorialOpen(false)}
        onApplyPreset={handleApplyPreset}
      />
    </div>
  )
}
