import { BookOpen, CheckCircle2, Languages, Play, Sparkles, Video, X } from 'lucide-react'
import { useState } from 'react'

const PRESETS = [
  {
    name: 'Standard Lead Gen (Default)',
    desc: 'Balanced form, call & WhatsApp funnel with ₹1L / $2.5K monthly spend.',
    patch: {
      manualTraffic: true,
      impressionModel: false,
      detailedFunnel: true,
      ltvEnabled: false,
      formCvr: 2,
      callClickRate: 1.5,
      waClickRate: 3,
      qualificationRate: 50,
      appointmentRate: 60,
      salesConversion: 25,
      grossMargin: 70,
    },
  },
  {
    name: 'High-Ticket B2B Consulting',
    desc: 'Lower CVR, higher qualification & LTV modeling enabled.',
    patch: {
      manualTraffic: false,
      impressionModel: false,
      detailedFunnel: true,
      ltvEnabled: true,
      formCvr: 1.5,
      callClickRate: 0.8,
      waClickRate: 1.2,
      qualificationRate: 65,
      appointmentRate: 70,
      salesConversion: 30,
      grossMargin: 80,
      customerLifetime: 18,
      repeatPurchaseRate: 40,
      monthlyChurn: 3,
      referralRate: 15,
    },
  },
  {
    name: 'Impression Share Scale Test',
    desc: 'Tests Google Ads Impression Share, CTR & Quality Score impact.',
    patch: {
      manualTraffic: false,
      impressionModel: true,
      monthlyImpressions: 250000,
      impressionShare: 55,
      ctr: 4.5,
      qualityScore: 8,
      detailedFunnel: true,
      ltvEnabled: true,
    },
  },
]

const STEPS_EN = [
  {
    step: '1. Choose Currency & Client Pitch Details',
    body: 'Select your currency (INR ₹, USD $, EUR €, GBP £, AED) from the header. Fill Client Name, Campaign Title, and Agency Name in the sidebar so your screen-share and PDF/Excel exports look client-ready.',
  },
  {
    step: '2. Configure Budget, CPC or Platform Media Mix',
    body: 'Set Monthly Ad Spend and CPC, upload a Google Keyword Planner (.csv/.xlsx) sheet for auto-CPC, or enable "Platform Media Mix" to split budget across Google Search, Meta Ads, LinkedIn, and YouTube.',
  },
  {
    step: '3. Choose Traffic Mode & Impression Model',
    body: 'Use Manual Traffic, Budget-Driven (Spend ÷ CPC), or enable Impression Model to simulate Monthly Impressions × Impression Share % × CTR % with Quality Score-adjusted CPC.',
  },
  {
    step: '4. Set Multi-Channel Leads, Funnel & Agency Fee',
    body: 'Configure Form, Call, and WhatsApp lead rates, Sales Funnel (Detailed or Simple), Agency Management Fee (% or fixed), and LTV Modeling to view True ROI (MER) and Payback.',
  },
  {
    step: '5. Present Mode, 3-Scenarios & Export',
    body: 'Use "What Happens If…" sliders to test changes, check Conservative/Expected/Aggressive projections, click "Present Mode" for client calls, or share via "Share Link" and PDF/Excel/CSV.',
  },
]

const STEPS_HI = [
  {
    step: '1. Currency aur Client Pitch Details Set Karein',
    body: 'Header se apni currency (INR ₹, USD $, EUR €, GBP £, AED) chunein. Sidebar me "Client Name", "Campaign Title" aur "Prepared By" bharein taaki screen-share aur PDF export par client ka naam dikhe.',
  },
  {
    step: '2. Ad Budget, CPC ya Platform Media Mix Dalein',
    body: 'Monthly Ad Spend aur CPC set karein, ya Google Keyword Planner ki .csv/.xlsx sheet upload karke auto-CPC nikalein. Agar budget Google, Meta, LinkedIn me divide karna ho toh "Platform Media Mix" ON karein.',
  },
  {
    step: '3. Traffic Mode aur Impression Model Chunein',
    body: 'Manual Traffic ON karke direct visitors daal sakte hain, ya OFF karke Spend ÷ CPC se traffic nikal sakte hain. Impression Model ON karne par Impressions × Impression Share % × CTR % se traffic calculate hoga.',
  },
  {
    step: '4. Leads, Sales Funnel aur Agency Fee Set Karein',
    body: 'Form, Call aur WhatsApp lead rates set karein. Detailed Mode me Qualification → Appointment → Sales step-by-step model hota hai. Agency Fee ON karke aap Total Investment aur MER (True ROI) bhi dikha sakte hain.',
  },
  {
    step: '5. Client Presentation, Share Link aur PDF Export',
    body: 'Client call par "Present Mode" dabayein (saare sliders hide ho jayenge). 3-Scenario cards (Conservative / Expected / Aggressive) dikhayein, "Share Link" se client ko live URL bhejein, ya PDF/Excel download karein.',
  },
]

function toEmbedUrl(url) {
  if (!url) return ''
  try {
    const u = new URL(url.trim())
    if (u.hostname.includes('youtube.com') && u.searchParams.get('v')) {
      return `https://www.youtube.com/embed/${u.searchParams.get('v')}`
    }
    if (u.hostname === 'youtu.be') {
      return `https://www.youtube.com/embed/${u.pathname.slice(1)}`
    }
    if (u.hostname.includes('loom.com') && u.pathname.includes('/share/')) {
      return `https://www.loom.com/embed/${u.pathname.split('/share/')[1]}`
    }
    return url.trim()
  } catch {
    return ''
  }
}

export default function TutorialModal({ open, onClose, onApplyPreset }) {
  const [lang, setLang] = useState('hi')
  const [videoUrl, setVideoUrl] = useState('')
  const embedSrc = toEmbedUrl(videoUrl)

  if (!open) return null

  const steps = lang === 'hi' ? STEPS_HI : STEPS_EN

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
      <div className="relative w-full max-w-3xl max-h-[88vh] overflow-y-auto rounded-2xl bg-white shadow-2xl border border-slate-200">
        {/* Header */}
        <div className="sticky top-0 z-10 flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-white px-6 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
              <BookOpen className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">
                {lang === 'hi'
                  ? 'Revenue Simulator — हिंदी ट्यूटोरियल और गाइड'
                  : 'Revenue Simulator — Complete Tutorial & Guide'}
              </h2>
              <p className="text-xs text-slate-500">
                {lang === 'hi'
                  ? 'Ad Spend, Leads, Media Mix, LTV aur Client Pitch samajhne ki step-by-step guide'
                  : 'Step-by-step guide to modeling ad spend, leads, LTV, and client pitches'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Language Switcher */}
            <div className="inline-flex items-center rounded-lg border border-slate-200 bg-slate-50 p-0.5">
              <Languages className="h-3.5 w-3.5 text-slate-500 ml-2 mr-1" />
              <button
                type="button"
                onClick={() => setLang('hi')}
                className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                  lang === 'hi' ? 'bg-blue-600 text-white' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                हिंदी / Hinglish
              </button>
              <button
                type="button"
                onClick={() => setLang('en')}
                className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                  lang === 'en' ? 'bg-blue-600 text-white' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                English
              </button>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="p-6 space-y-6 text-sm text-slate-700">
          {/* Hindi Video Tutorial Embed Section */}
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 font-semibold text-slate-900 text-xs">
                <Video className="h-4 w-4 text-blue-600" />
                <span>
                  {lang === 'hi'
                    ? 'Hindi Video Tutorial (YouTube / Loom Embed)'
                    : 'Video Tutorial Embed (YouTube / Loom)'}
                </span>
              </div>
            </div>
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="url"
                placeholder="Paste YouTube or Loom Hindi video URL here (e.g., https://youtu.be/...)"
                value={videoUrl}
                onChange={(e) => setVideoUrl(e.target.value)}
                className="flex-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-800 focus:border-blue-500 focus:outline-none"
              />
            </div>
            {embedSrc ? (
              <div className="aspect-video w-full overflow-hidden rounded-lg border border-slate-200 bg-black">
                <iframe
                  src={embedSrc}
                  title="Revenue Simulator Hindi Tutorial"
                  className="h-full w-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
            ) : (
              <p className="text-[11px] text-slate-500">
                {lang === 'hi'
                  ? 'Aap apni Loom ya YouTube Hindi walkthrough video ka link yahan paste karke seedha app ke andar play kar sakte hain.'
                  : 'Paste any YouTube or Loom walkthrough link above to preview it directly inside this modal.'}
              </p>
            )}
          </div>

          {/* Quick Presets */}
          <div className="rounded-xl border border-blue-100 bg-blue-50/50 p-4 space-y-3">
            <div className="flex items-center gap-2 font-semibold text-slate-900">
              <Sparkles className="h-4 w-4 text-blue-600" />
              <span>Quick-Load Sample Scenarios (1-Click Try)</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {PRESETS.map((preset) => (
                <button
                  key={preset.name}
                  type="button"
                  onClick={() => {
                    onApplyPreset(preset.patch)
                    onClose()
                  }}
                  className="text-left rounded-lg border border-slate-200 bg-white p-3 hover:border-blue-400 hover:shadow-sm transition-all group cursor-pointer"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-900 group-hover:text-blue-600">
                      {preset.name}
                    </span>
                    <Play className="h-3.5 w-3.5 text-blue-500 shrink-0" />
                  </div>
                  <p className="mt-1 text-[11px] text-slate-500 leading-snug">
                    {preset.desc}
                  </p>
                </button>
              ))}
            </div>
          </div>

          {/* 5-Step Walkthrough */}
          <div className="space-y-3">
            <h3 className="text-sm font-bold text-slate-900">
              {lang === 'hi'
                ? 'Simulator Kaise Use Karein (5 Aasan Steps)'
                : 'How to Use This Simulator (5 Simple Steps)'}
            </h3>
            <div className="grid grid-cols-1 gap-3">
              {steps.map((item) => (
                <div
                  key={item.step}
                  className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5"
                >
                  <div className="font-semibold text-slate-900 text-xs">{item.step}</div>
                  <p className="mt-1 text-xs text-slate-600 leading-relaxed">{item.body}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Core Formulas */}
          <div className="space-y-2">
            <h3 className="text-sm font-bold text-slate-900">Key Formulas Used</h3>
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
              <div>
                <span className="font-semibold text-slate-900">Net Profit:</span>{' '}
                <code className="text-blue-700">(Revenue × Margin%) − Total Investment</code>
              </div>
              <div>
                <span className="font-semibold text-slate-900">ROAS / MER:</span>{' '}
                <code className="text-blue-700">Revenue ÷ Spend (or Total Inv.)</code>
              </div>
              <div>
                <span className="font-semibold text-slate-900">Impression Traffic:</span>{' '}
                <code className="text-blue-700">Impressions × Share% × CTR%</code>
              </div>
              <div>
                <span className="font-semibold text-slate-900">Effective CPC (QS):</span>{' '}
                <code className="text-blue-700">Base CPC × (1 + (7 − QS) × 0.10)</code>
              </div>
              <div>
                <span className="font-semibold text-slate-900">Max CPC Breakeven:</span>{' '}
                <code className="text-blue-700">Blended CVR × Net Lead-to-Sale × ASP × Margin%</code>
              </div>
              <div>
                <span className="font-semibold text-slate-900">Churn-Adjusted LTV:</span>{' '}
                <code className="text-blue-700">ASP × (1 + Repeat × Retention + Referral) × Margin%</code>
              </div>
            </div>
          </div>

          {/* What's Fixed */}
          <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-4 space-y-2">
            <div className="flex items-center gap-2 font-semibold text-emerald-900 text-xs">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              <span>Included Client-Ready Capabilities</span>
            </div>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs text-emerald-800 list-disc pl-4">
              <li>Switchable multi-currency (INR, USD, EUR, GBP, AED).</li>
              <li>Present Mode + Client &amp; Agency branding on screen &amp; exports.</li>
              <li>Multi-Platform Media Mix (Google, Meta, LinkedIn, YouTube).</li>
              <li>Agency Management Fee + MER (Total ROI) &amp; 3-Tier Scenarios.</li>
              <li>Shareable client URL link + PDF, Excel &amp; CSV exports.</li>
              <li>Impression Share, Churn-adjusted LTV &amp; 12M Forecast fixes.</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}
