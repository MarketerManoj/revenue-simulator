import {
  BarChart3,
  Briefcase,
  FileSpreadsheet,
  Filter,
  FlaskConical,
  Layers,
  MessageCircle,
  Phone,
  RotateCcw,
  Target,
  TrendingUp,
  Upload,
  Wallet,
  X,
} from 'lucide-react'
import { useRef, useState } from 'react'
import { CURRENCIES, formatCurrency } from '../utils/currency'
import { parseKeywordSheet } from '../utils/keywordParser'
import InfoTooltip from './InfoTooltip'
import SliderControl from './SliderControl'
import SwitchControl from './SwitchControl'

function SectionCard({ icon: Icon, title, badge, children }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs space-y-3.5">
      <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-2.5">
        <div className="flex items-center gap-2">
          <Icon className="h-4 w-4 text-blue-600 shrink-0" />
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-800">
            {title}
          </h2>
        </div>
        {badge}
      </div>
      <div className="space-y-3">{children}</div>
    </div>
  )
}

export default function SidebarInputs({
  inputs,
  setInputs,
  whatIf,
  setWhatIf,
  whatIfActive,
  onResetWhatIf,
}) {
  const fileInputRef = useRef(null)
  const [kwResult, setKwResult] = useState(null)
  const [kwError, setKwError] = useState('')
  const [showKwList, setShowKwList] = useState(false)

  const curr = CURRENCIES[inputs.currency] || CURRENCIES.INR
  const p = curr.presets

  const updateInput = (key, val) => {
    setInputs((prev) => ({ ...prev, [key]: val }))
  }

  const updateWhatIf = (key, val) => {
    setWhatIf((prev) => ({ ...prev, [key]: val }))
  }

  const updatePlatform = (id, patch) => {
    setInputs((prev) => ({
      ...prev,
      platforms: (prev.platforms || []).map((pl) =>
        pl.id === id ? { ...pl, ...patch } : pl
      ),
    }))
  }

  const activeShareSum = (inputs.platforms || [])
    .filter((pl) => pl.enabled)
    .reduce((s, pl) => s + pl.share, 0)

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    setKwError('')
    try {
      const result = await parseKeywordSheet(file)
      setKwResult(result)
      updateInput('cpc', Math.min(p.cpcMax, Math.max(p.cpcMin, result.avgCpc)))
    } catch (err) {
      setKwError(err.message || 'Failed to parse keyword sheet.')
      setKwResult(null)
    } finally {
      e.target.value = ''
    }
  }

  const clearKeywords = () => {
    setKwResult(null)
    setKwError('')
    setShowKwList(false)
  }

  return (
    <aside className="space-y-4">
      {/* 0. Client & Pitch Details */}
      <SectionCard icon={Briefcase} title="Client & Pitch Details">
        <div className="space-y-2.5">
          <div>
            <label className="block text-[11px] font-medium text-slate-600 mb-1">
              Client Name
            </label>
            <input
              type="text"
              placeholder="e.g., Acme Healthcare"
              value={inputs.clientName}
              onChange={(e) => updateInput('clientName', e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs text-slate-800 focus:border-blue-500 focus:bg-white focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-[11px] font-medium text-slate-600 mb-1">
              Campaign / Plan Title
            </label>
            <input
              type="text"
              placeholder="e.g., Q1 Lead Generation Plan"
              value={inputs.campaignName}
              onChange={(e) => updateInput('campaignName', e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs text-slate-800 focus:border-blue-500 focus:bg-white focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-[11px] font-medium text-slate-600 mb-1">
              Prepared By (Agency / Consultant)
            </label>
            <input
              type="text"
              placeholder="e.g., Growth Studio"
              value={inputs.agencyName}
              onChange={(e) => updateInput('agencyName', e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs text-slate-800 focus:border-blue-500 focus:bg-white focus:outline-none"
            />
          </div>
        </div>
      </SectionCard>

      {/* 1. Traffic & Ad Spend */}
      <SectionCard icon={TrendingUp} title="Traffic & Ad Spend">
        <SliderControl
          label="Monthly Ad Spend"
          value={inputs.monthlyAdSpend}
          onChange={(v) => updateInput('monthlyAdSpend', v)}
          min={p.adSpendMin}
          max={p.adSpendMax}
          step={p.adSpendStep}
          prefix={curr.symbol}
          tooltip="Total monthly budget across all ad platforms."
        />

        <SliderControl
          label="CPC"
          value={inputs.cpc}
          onChange={(v) => updateInput('cpc', v)}
          min={p.cpcMin}
          max={p.cpcMax}
          step={p.cpcStep}
          prefix={curr.symbol}
          tooltip="Average Cost Per Click across your paid campaigns."
        />

        {/* Keyword Sheet Upload */}
        <div className="space-y-2 pt-1">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-700 flex items-center">
              CPC from Keyword Sheet
              <InfoTooltip text="Upload a .csv or .xlsx sheet containing 'low' and 'high' bid columns to auto-calculate average CPC." />
            </span>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept=".csv,.xlsx,.xls"
            onChange={handleFileChange}
            className="hidden"
          />

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="w-full flex items-center justify-center gap-2 rounded-lg border border-dashed border-slate-300 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700 hover:border-blue-400 hover:bg-blue-50/50 hover:text-blue-700 transition-colors"
          >
            <Upload className="h-3.5 w-3.5" />
            <span>Upload keyword sheet (.csv / .xlsx)</span>
          </button>

          {kwError && (
            <div className="rounded-lg bg-rose-50 border border-rose-200 px-2.5 py-2 text-[11px] text-rose-700">
              {kwError}
            </div>
          )}

          {kwResult && (
            <div className="rounded-lg border border-blue-200 bg-blue-50/70 p-2.5 space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setShowKwList((v) => !v)}
                  className="text-left text-[11px] font-semibold text-blue-800 hover:underline"
                >
                  {kwResult.keywords.length} keywords → Avg CPC ·{' '}
                  {formatCurrency(kwResult.avgCpc, inputs.currency)}
                </button>
                <button
                  type="button"
                  onClick={clearKeywords}
                  title="Clear keyword sheet"
                  className="rounded p-0.5 text-blue-600 hover:bg-blue-100"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
              {showKwList && (
                <div className="max-h-28 overflow-y-auto space-y-1 border-t border-blue-200/70 pt-1.5 text-[10px] text-slate-700">
                  {kwResult.keywords.map((kw, idx) => (
                    <div key={idx} className="flex justify-between gap-2">
                      <span className="truncate">{kw.keyword}</span>
                      <span className="shrink-0 font-mono text-slate-600">
                        {kw.low}–{kw.high} → {kw.midpoint.toFixed(1)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        <SwitchControl
          label="Manual traffic input"
          checked={inputs.manualTraffic}
          onChange={(v) => updateInput('manualTraffic', v)}
          tooltip="When ON, enter Total Traffic manually. When OFF, Traffic = Ad Spend ÷ CPC (unless Impression Model is ON)."
        />

        {inputs.manualTraffic && !inputs.impressionModel && !inputs.mediaMixEnabled && (
          <SliderControl
            label="Total Traffic"
            value={inputs.totalTraffic}
            onChange={(v) => updateInput('totalTraffic', v)}
            min={100}
            max={100000}
            step={100}
            tooltip="Total monthly visitors / clicks landing on your funnel."
          />
        )}

        {inputs.impressionModel && (
          <p className="rounded-lg bg-amber-50 border border-amber-200 px-2.5 py-1.5 text-[11px] text-amber-800">
            Impression Model is active: Traffic &amp; Effective Spend are driven by Impressions × Impression Share × CTR.
          </p>
        )}

        {!inputs.impressionModel && inputs.mediaMixEnabled && (
          <p className="rounded-lg bg-blue-50 border border-blue-200 px-2.5 py-1.5 text-[11px] text-blue-800">
            Platform Media Mix is active: Traffic &amp; Blended CPC are calculated from your platform budget split below.
          </p>
        )}
      </SectionCard>

      {/* 1B. Multi-Platform Media Mix */}
      <SectionCard
        icon={Layers}
        title="Platform Media Mix"
        badge={
          inputs.mediaMixEnabled ? (
            <span
              className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                Math.round(activeShareSum) === 100
                  ? 'bg-emerald-50 text-emerald-700'
                  : 'bg-amber-50 text-amber-700'
              }`}
            >
              Total: {activeShareSum}%
            </span>
          ) : null
        }
      >
        <SwitchControl
          label="Split budget across platforms"
          checked={inputs.mediaMixEnabled}
          onChange={(v) => updateInput('mediaMixEnabled', v)}
          tooltip="Allocate Monthly Ad Spend across Google, Meta, LinkedIn, and YouTube with platform-specific CPCs."
        />

        {inputs.mediaMixEnabled && (
          <div className="space-y-2.5 pt-1">
            {(inputs.platforms || []).map((pl) => (
              <div
                key={pl.id}
                className={`rounded-lg border p-2.5 space-y-2 ${
                  pl.enabled
                    ? 'border-slate-200 bg-slate-50/70'
                    : 'border-slate-100 bg-slate-50/30 opacity-60'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <label className="flex items-center gap-2 text-xs font-semibold text-slate-800 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={pl.enabled}
                      onChange={(e) => updatePlatform(pl.id, { enabled: e.target.checked })}
                      className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                    />
                    <span>{pl.name}</span>
                  </label>
                </div>
                {pl.enabled && (
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <span className="block text-[10px] text-slate-500 mb-0.5">
                        Budget Share %
                      </span>
                      <input
                        type="number"
                        min={0}
                        max={100}
                        step={5}
                        value={pl.share}
                        onChange={(e) =>
                          updatePlatform(pl.id, {
                            share: Math.max(0, Math.min(100, parseFloat(e.target.value) || 0)),
                          })
                        }
                        className="w-full rounded border border-slate-200 bg-white px-2 py-1 text-xs font-medium text-slate-800"
                      />
                    </div>
                    <div>
                      <span className="block text-[10px] text-slate-500 mb-0.5">
                        Est. CPC ({curr.symbol})
                      </span>
                      <input
                        type="number"
                        min={0.1}
                        step={p.cpcStep}
                        value={pl.cpc}
                        onChange={(e) =>
                          updatePlatform(pl.id, {
                            cpc: Math.max(0.1, parseFloat(e.target.value) || 0.1),
                          })
                        }
                        className="w-full rounded border border-slate-200 bg-white px-2 py-1 text-xs font-medium text-slate-800"
                      />
                    </div>
                  </div>
                )}
              </div>
            ))}
            <p className="text-[10px] text-slate-500">
              Note: Shares are automatically normalized to 100% of your Monthly Ad Spend.
            </p>
          </div>
        )}
      </SectionCard>

      {/* 1C. Agency Management Fee */}
      <SectionCard icon={Wallet} title="Agency Fee & Total ROI">
        <SwitchControl
          label="Include agency management fee"
          checked={inputs.agencyFeeEnabled}
          onChange={(v) => updateInput('agencyFeeEnabled', v)}
          tooltip="Factor in agency retainer (% of spend or fixed) to show Total Investment and MER (True ROI)."
        />

        {inputs.agencyFeeEnabled && (
          <div className="space-y-3 pt-1">
            <div className="grid grid-cols-2 gap-1.5 rounded-lg bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => updateInput('agencyFeeType', 'percent')}
                className={`rounded-md py-1 text-xs font-semibold transition-colors cursor-pointer ${
                  inputs.agencyFeeType === 'percent'
                    ? 'bg-white text-blue-700 shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                % of Ad Spend
              </button>
              <button
                type="button"
                onClick={() => updateInput('agencyFeeType', 'fixed')}
                className={`rounded-md py-1 text-xs font-semibold transition-colors cursor-pointer ${
                  inputs.agencyFeeType === 'fixed'
                    ? 'bg-white text-blue-700 shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Fixed Retainer
              </button>
            </div>

            {inputs.agencyFeeType === 'percent' ? (
              <SliderControl
                label="Agency Fee %"
                value={inputs.agencyFeePercent}
                onChange={(v) => updateInput('agencyFeePercent', v)}
                min={1}
                max={50}
                step={1}
                suffix="%"
              />
            ) : (
              <SliderControl
                label="Fixed Monthly Fee"
                value={inputs.agencyFeeFixed}
                onChange={(v) => updateInput('agencyFeeFixed', v)}
                min={0}
                max={p.adSpendMax}
                step={p.adSpendStep}
                prefix={curr.symbol}
              />
            )}
          </div>
        )}
      </SectionCard>

      {/* 2. Impression Model */}
      <SectionCard icon={BarChart3} title="Impression Model">
        <SwitchControl
          label="Enable impression-based modeling"
          checked={inputs.impressionModel}
          onChange={(v) => updateInput('impressionModel', v)}
          tooltip="Model traffic from available search/social impressions, Impression Share, CTR, and Quality Score."
        />

        {inputs.impressionModel && (
          <div className="space-y-3 pt-1">
            <SliderControl
              label="Monthly Impressions"
              value={inputs.monthlyImpressions}
              onChange={(v) => updateInput('monthlyImpressions', v)}
              min={1000}
              max={5000000}
              step={1000}
              tooltip="Total available market impressions per month."
            />
            <SliderControl
              label="Impression Share"
              value={inputs.impressionShare}
              onChange={(v) => updateInput('impressionShare', v)}
              min={1}
              max={100}
              step={1}
              suffix="%"
              tooltip="% of total available impressions you capture. Directly scales captured impressions and traffic."
            />
            <SliderControl
              label="CTR"
              value={inputs.ctr}
              onChange={(v) => updateInput('ctr', v)}
              min={0.1}
              max={20}
              step={0.1}
              suffix="%"
              tooltip="Click-Through Rate on captured impressions."
            />
            <SliderControl
              label="Quality Score"
              value={inputs.qualityScore}
              onChange={(v) => updateInput('qualityScore', v)}
              min={1}
              max={10}
              step={1}
              suffix="/10"
              tooltip="Higher Quality Score lowers your Effective CPC (QS 7 = 1.0x Base CPC, QS 10 = 0.7x, QS 4 = 1.3x)."
            />
          </div>
        )}
      </SectionCard>

      {/* 3. Form Leads */}
      <SectionCard icon={FileSpreadsheet} title="Form Leads">
        <SliderControl
          label="Form CVR"
          value={inputs.formCvr}
          onChange={(v) => updateInput('formCvr', v)}
          min={0.1}
          max={20}
          step={0.1}
          suffix="%"
          tooltip="Percentage of website visitors who submit a lead form."
        />
      </SectionCard>

      {/* 4. Call Leads */}
      <SectionCard icon={Phone} title="Call Leads">
        <SliderControl
          label="Call Click Rate"
          value={inputs.callClickRate}
          onChange={(v) => updateInput('callClickRate', v)}
          min={0.1}
          max={10}
          step={0.1}
          suffix="%"
          tooltip="Percentage of visitors who click the call button."
        />
        <SliderControl
          label="Call Connect Rate"
          value={inputs.callConnectRate}
          onChange={(v) => updateInput('callConnectRate', v)}
          min={1}
          max={100}
          step={1}
          suffix="%"
        />
        <SliderControl
          label="Valid Lead Rate"
          value={inputs.callValidRate}
          onChange={(v) => updateInput('callValidRate', v)}
          min={1}
          max={100}
          step={1}
          suffix="%"
        />
      </SectionCard>

      {/* 5. WhatsApp Leads */}
      <SectionCard icon={MessageCircle} title="WhatsApp Leads">
        <SliderControl
          label="Click Rate"
          value={inputs.waClickRate}
          onChange={(v) => updateInput('waClickRate', v)}
          min={0.1}
          max={15}
          step={0.1}
          suffix="%"
          tooltip="Percentage of visitors who click the WhatsApp CTA."
        />
        <SliderControl
          label="Conversation Start Rate"
          value={inputs.waConvStartRate}
          onChange={(v) => updateInput('waConvStartRate', v)}
          min={1}
          max={100}
          step={1}
          suffix="%"
        />
        <SliderControl
          label="Valid Lead Rate"
          value={inputs.waValidRate}
          onChange={(v) => updateInput('waValidRate', v)}
          min={1}
          max={100}
          step={1}
          suffix="%"
        />
      </SectionCard>

      {/* 6. Sales Funnel */}
      <SectionCard icon={Filter} title="Sales Funnel">
        <SwitchControl
          label="Detailed mode"
          checked={inputs.detailedFunnel}
          onChange={(v) => updateInput('detailedFunnel', v)}
          tooltip="Model Qualification, Appointment, and Sales Conversion separately, or use a single Lead-to-Sale rate."
        />

        {inputs.detailedFunnel ? (
          <>
            <SliderControl
              label="Qualification Rate"
              value={inputs.qualificationRate}
              onChange={(v) => updateInput('qualificationRate', v)}
              min={1}
              max={100}
              step={1}
              suffix="%"
            />
            <SliderControl
              label="Appointment Rate"
              value={inputs.appointmentRate}
              onChange={(v) => updateInput('appointmentRate', v)}
              min={1}
              max={100}
              step={1}
              suffix="%"
            />
            <SliderControl
              label="Sales Conversion"
              value={inputs.salesConversion}
              onChange={(v) => updateInput('salesConversion', v)}
              min={1}
              max={100}
              step={1}
              suffix="%"
            />
          </>
        ) : (
          <SliderControl
            label="Lead-to-Sale Rate"
            value={inputs.leadToSaleRate}
            onChange={(v) => updateInput('leadToSaleRate', v)}
            min={0.5}
            max={50}
            step={0.5}
            suffix="%"
          />
        )}

        <SliderControl
          label="Avg Selling Price"
          value={inputs.avgSellingPrice}
          onChange={(v) => updateInput('avgSellingPrice', v)}
          min={p.aspMin}
          max={p.aspMax}
          step={p.aspStep}
          prefix={curr.symbol}
        />
        <SliderControl
          label="Gross Margin"
          value={inputs.grossMargin}
          onChange={(v) => updateInput('grossMargin', v)}
          min={1}
          max={100}
          step={1}
          suffix="%"
        />
      </SectionCard>

      {/* 7. Unit Economics (LTV) */}
      <SectionCard icon={Target} title="Unit Economics (LTV)">
        <SwitchControl
          label="Enable LTV modeling"
          checked={inputs.ltvEnabled}
          onChange={(v) => updateInput('ltvEnabled', v)}
          tooltip="Project Lifetime Value, CAC, LTV:CAC ratio, and Payback period."
        />

        {inputs.ltvEnabled && (
          <div className="space-y-3 pt-1">
            <SliderControl
              label="Customer Lifetime"
              value={inputs.customerLifetime}
              onChange={(v) => updateInput('customerLifetime', v)}
              min={1}
              max={60}
              step={1}
              suffix="mo"
              tooltip="Average customer relationship duration in months."
            />
            <SliderControl
              label="Repeat Purchase Rate"
              value={inputs.repeatPurchaseRate}
              onChange={(v) => updateInput('repeatPurchaseRate', v)}
              min={0}
              max={200}
              step={5}
              suffix="%"
              tooltip="Additional purchases as a % of initial order, scaled by churn retention."
            />
            <SliderControl
              label="Monthly Churn"
              value={inputs.monthlyChurn}
              onChange={(v) => updateInput('monthlyChurn', v)}
              min={0}
              max={30}
              step={0.5}
              suffix="%"
              tooltip="Monthly customer attrition rate. Reduces effective repeat purchase retention."
            />
            <SliderControl
              label="Referral Rate"
              value={inputs.referralRate}
              onChange={(v) => updateInput('referralRate', v)}
              min={0}
              max={50}
              step={1}
              suffix="%"
              tooltip="Referred revenue generated per acquired customer."
            />
          </div>
        )}
      </SectionCard>

      {/* 8. What Happens If... */}
      <SectionCard
        icon={FlaskConical}
        title="What Happens If…"
        badge={
          whatIfActive ? (
            <button
              type="button"
              onClick={onResetWhatIf}
              className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600 hover:bg-slate-200 transition-colors"
            >
              <RotateCcw className="h-3 w-3" />
              Reset
            </button>
          ) : null
        }
      >
        <p className="text-[11px] text-slate-500 -mt-1">
          Adjust levers to compare Current vs Projected impact
        </p>

        <SliderControl
          label="Traffic Change"
          value={whatIf.trafficChangePct}
          onChange={(v) => updateWhatIf('trafficChangePct', v)}
          min={-80}
          max={500}
          step={5}
          suffix="%"
          highlightDelta
        />
        <SliderControl
          label="Form CVR Change"
          value={whatIf.formCvrDelta}
          onChange={(v) => updateWhatIf('formCvrDelta', v)}
          min={-10}
          max={30}
          step={0.1}
          suffix="%"
          highlightDelta
        />
        <SliderControl
          label="Call Click Change"
          value={whatIf.callClickDelta}
          onChange={(v) => updateWhatIf('callClickDelta', v)}
          min={-10}
          max={30}
          step={0.1}
          suffix="%"
          highlightDelta
        />
        <SliderControl
          label="WA Click Change"
          value={whatIf.waClickDelta}
          onChange={(v) => updateWhatIf('waClickDelta', v)}
          min={-10}
          max={30}
          step={0.1}
          suffix="%"
          highlightDelta
        />

        {inputs.detailedFunnel ? (
          <>
            <SliderControl
              label="Qualification Δ"
              value={whatIf.qualificationDelta}
              onChange={(v) => updateWhatIf('qualificationDelta', v)}
              min={-50}
              max={50}
              step={1}
              suffix="%"
              highlightDelta
            />
            <SliderControl
              label="Appointment Δ"
              value={whatIf.appointmentDelta}
              onChange={(v) => updateWhatIf('appointmentDelta', v)}
              min={-50}
              max={50}
              step={1}
              suffix="%"
              highlightDelta
            />
            <SliderControl
              label="Sales Conv. Δ"
              value={whatIf.salesConvDelta}
              onChange={(v) => updateWhatIf('salesConvDelta', v)}
              min={-25}
              max={50}
              step={1}
              suffix="%"
              highlightDelta
            />
          </>
        ) : (
          <SliderControl
            label="Lead-to-Sale Δ"
            value={whatIf.leadToSaleDelta}
            onChange={(v) => updateWhatIf('leadToSaleDelta', v)}
            min={-25}
            max={50}
            step={0.5}
            suffix="%"
            highlightDelta
          />
        )}

        <SliderControl
          label="Avg Price Δ"
          value={whatIf.avgPriceDelta}
          onChange={(v) => updateWhatIf('avgPriceDelta', v)}
          min={p.aspDeltaMin}
          max={p.aspDeltaMax}
          step={p.aspStep}
          prefix={curr.symbol}
          highlightDelta
        />
        <SliderControl
          label="Ad Spend Δ"
          value={whatIf.adSpendDelta}
          onChange={(v) => updateWhatIf('adSpendDelta', v)}
          min={p.adSpendDeltaMin}
          max={p.adSpendDeltaMax}
          step={p.adSpendStep}
          prefix={curr.symbol}
          highlightDelta
        />
      </SectionCard>
    </aside>
  )
}
