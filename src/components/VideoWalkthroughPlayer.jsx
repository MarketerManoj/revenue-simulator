import {
  Activity,
  AlertTriangle,
  BarChart3,
  Briefcase,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Download,
  FileSpreadsheet,
  FileText,
  Filter,
  FlaskConical,
  Layers,
  MessageCircle,
  MonitorPlay,
  Pause,
  Phone,
  Play,
  RotateCcw,
  Share2,
  Sparkles,
  Target,
  TrendingUp,
  Upload,
  Wallet,
} from 'lucide-react'
import { useEffect, useState } from 'react'

const SCENES = [
  {
    id: 1,
    durationSec: 8,
    titleHi: 'Ch 1: Tool Overview, Currency & Client Details',
    titleEn: 'Ch 1: Tool Overview, Currency & Client Details',
    captionHi:
      'Step 1: Top-right se apni Currency (INR ₹ ya USD $) chunein. Left sidebar ke "Client & Pitch Details" me Client Name, Campaign Title aur apna naam (Prepared By) likhein.',
    captionEn:
      'Step 1: Choose Currency (INR, USD, EUR) in the header. Fill Client Name, Campaign Title, and Prepared By in the sidebar.',
    tipHi: 'Assignment Tip: Client Name me ek sample business (jaise "FitLife Gym") daalein.',
    tipEn: 'Assignment Tip: Use a sample business name like "FitLife Gym" for your assignment.',
  },
  {
    id: 2,
    durationSec: 8,
    titleHi: 'Ch 2: Traffic & Ad Spend (Budget vs Manual)',
    titleEn: 'Ch 2: Traffic & Ad Spend (Budget vs Manual)',
    captionHi:
      'Step 2: Monthly Ad Spend (e.g. ₹1,00,000) aur CPC (e.g. ₹20) set karein. "Manual traffic input" OFF karne par Traffic automatically Spend ÷ CPC (5,000 clicks) ban jata hai.',
    captionEn:
      'Step 2: Set Monthly Ad Spend and CPC. Turn Manual Traffic OFF to auto-calculate Traffic = Ad Spend ÷ CPC.',
    tipHi: 'Assignment Tip: Manual Traffic OFF rakhna realistic media planning ke liye best hai.',
    tipEn: 'Assignment Tip: Keeping Manual Traffic OFF is best for realistic budget-based planning.',
  },
  {
    id: 3,
    durationSec: 8,
    titleHi: 'Ch 3: Keyword Sheet Upload (.csv / .xlsx)',
    titleEn: 'Ch 3: Keyword Sheet Upload (.csv / .xlsx)',
    captionHi:
      'Step 3: Agar aapke paas Google Keyword Planner ki sheet hai jisme "Low" aur "High" bid columns hain, toh "Upload keyword sheet" dabayein — tool khud Average CPC nikal lega.',
    captionEn:
      'Step 3: Upload a .csv/.xlsx Keyword Planner sheet with "low" and "high" bid columns to auto-calculate Average CPC.',
    tipHi: 'Assignment Tip: Aap Excel me 3 keywords (Low=15, High=35) banakar bhi test kar sakte hain.',
    tipEn: 'Assignment Tip: You can test with a 3-row CSV containing Keyword, Low Bid, and High Bid.',
  },
  {
    id: 4,
    durationSec: 8,
    titleHi: 'Ch 4: Impression Model (Reach & Quality Score)',
    titleEn: 'Ch 4: Impression Model (Reach & Quality Score)',
    captionHi:
      'Step 4: "Impression Model" ON karne par Traffic = Monthly Impressions × Impression Share % × CTR % hota hai. Quality Score (1–10) badhane se Effective CPC kam hota hai.',
    captionEn:
      'Step 4: Enable Impression Model to compute Traffic = Impressions × Impression Share × CTR, with Quality Score adjusting CPC.',
    tipHi: 'Assignment Tip: Impression Share 60% se 30% karke dekhein traffic kaise aadha hota hai.',
    tipEn: 'Assignment Tip: Change Impression Share from 60% to 30% to see reach impact.',
  },
  {
    id: 5,
    durationSec: 8,
    titleHi: 'Ch 5: Platform Media Mix (Google, Meta, YouTube)',
    titleEn: 'Ch 5: Platform Media Mix (Google, Meta, YouTube)',
    captionHi:
      'Step 5: "Platform Media Mix" ON karke apna budget Google Search (50%), Meta Ads (35%), aur YouTube (15%) me baantein. Tool har platform ke Clicks aur Leads alag dikhayega.',
    captionEn:
      'Step 5: Enable Platform Media Mix to split budget across Google, Meta, LinkedIn, and YouTube with platform CPCs.',
    tipHi: 'Assignment Tip: Media Mix ON karne par Dashboard me ek alag Allocation Table aa jata hai.',
    tipEn: 'Assignment Tip: Enabling Media Mix adds a full Platform Allocation table to your report.',
  },
  {
    id: 6,
    durationSec: 8,
    titleHi: 'Ch 6: Multi-Channel Leads (Form, Call & WhatsApp)',
    titleEn: 'Ch 6: Multi-Channel Leads (Form, Call & WhatsApp)',
    captionHi:
      'Step 6: Teen lead sources set karein — Form CVR (2%), Call Leads (Click × Connect × Valid), aur WhatsApp Leads. Teeno milkar Total Leads aur Blended CVR banate hain.',
    captionEn:
      'Step 6: Configure Form CVR, Call Leads (Click × Connect × Valid), and WhatsApp Leads to get Blended CVR.',
    tipHi: 'Assignment Tip: Lead Source Split pie chart me dekhein kaunsa channel sabse zyada leads de raha hai.',
    tipEn: 'Assignment Tip: Check the Lead Source Split chart to see your top lead channel.',
  },
  {
    id: 7,
    durationSec: 8,
    titleHi: 'Ch 7: Sales Funnel, Price & Agency Fee (MER)',
    titleEn: 'Ch 7: Sales Funnel, Price & Agency Fee (MER)',
    captionHi:
      'Step 7: Sales Funnel me Qualification → Appointment → Sales % aur Avg Selling Price + Margin % dalein. Agency Fee (15%) ON karke Total Investment aur MER (True ROI) dekhein.',
    captionEn:
      'Step 7: Set Funnel rates, Avg Selling Price, and Gross Margin. Enable Agency Fee to view Total Investment & MER.',
    tipHi: 'Assignment Tip: Detailed Mode OFF karke aap single Lead-to-Sale % bhi use kar sakte hain.',
    tipEn: 'Assignment Tip: Toggle Detailed Mode OFF to use a single Lead-to-Sale % slider.',
  },
  {
    id: 8,
    durationSec: 8,
    titleHi: 'Ch 8: Unit Economics (LTV, CAC & Payback)',
    titleEn: 'Ch 8: Unit Economics (LTV, CAC & Payback)',
    captionHi:
      'Step 8: "Enable LTV modeling" ON karein. Customer Lifetime (12 mo), Repeat Purchase %, aur Monthly Churn % daalkar dekhein ki LTV:CAC ratio 3.0x se upar hai ya nahi.',
    captionEn:
      'Step 8: Enable LTV modeling to check Lifetime Value, CAC, LTV:CAC (target 3.0x+), and Payback months.',
    tipHi: 'Assignment Tip: Monthly Churn kam rakhne se LTV aur Payback dono improve hote hain.',
    tipEn: 'Assignment Tip: Lowering Monthly Churn directly boosts LTV and shortens Payback.',
  },
  {
    id: 9,
    durationSec: 8,
    titleHi: 'Ch 9: Growth Levers, Breakeven & What-If',
    titleEn: 'Ch 9: Growth Levers, Breakeven & What-If',
    captionHi:
      'Step 9: "What Happens If…" sliders se +20% Traffic ya +1% CVR test karein. Dashboard par "Biggest Growth Levers", "Breakeven Thresholds" (Safe/At risk) aur 12-Month Forecast dekhein.',
    captionEn:
      'Step 9: Use What-If sliders to compare Current vs Projected, check Growth Levers, Breakeven Safe/At-risk, and 12M Forecast.',
    tipHi: 'Assignment Tip: What-If chalane par "Current vs Projected" table apne-aap khul jata hai.',
    tipEn: 'Assignment Tip: Moving any What-If slider reveals the Current vs Projected comparison table.',
  },
  {
    id: 10,
    durationSec: 8,
    titleHi: 'Ch 10: 3-Scenarios, Present Mode & PDF Export',
    titleEn: 'Ch 10: 3-Scenarios, Present Mode & PDF Export',
    captionHi:
      'Step 10: Assignment submit karne ke liye 3-Scenario cards (Conservative / Expected / Aggressive) check karein. "Present Mode" se full-screen dikhayein aur PDF / Excel / Share Link export karein!',
    captionEn:
      'Step 10: Review Conservative/Expected/Aggressive scenarios, use Present Mode, and export PDF, Excel, CSV, or Share Link!',
    tipHi: 'Assignment Tip: Neeche "PDF" button dabakar apna complete Media Plan submit karein.',
    tipEn: 'Assignment Tip: Click the PDF button at the bottom to download your assignment report.',
  },
]

function SceneVisual({ sceneId }) {
  switch (sceneId) {
    case 1:
      return (
        <div className="w-full max-w-md space-y-2.5">
          <div className="flex items-center justify-between rounded-lg bg-slate-800 border border-slate-700 px-3 py-2">
            <div className="flex items-center gap-2">
              <div className="h-6 w-6 rounded bg-blue-600 flex items-center justify-center">
                <Activity className="h-3.5 w-3.5 text-white" />
              </div>
              <span className="text-xs font-bold text-white">Revenue Simulator</span>
            </div>
            <span className="rounded bg-blue-600/30 border border-blue-400 px-2 py-0.5 text-[10px] font-bold text-blue-200">
              INR (₹) ⇄ USD ($)
            </span>
          </div>
          <div className="rounded-xl bg-linear-to-r from-blue-900 to-slate-800 border border-blue-500/40 p-3 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <Briefcase className="h-5 w-5 text-blue-300" />
              <div>
                <div className="text-[10px] text-blue-300 font-semibold uppercase">
                  Prepared for FitLife Gym • By Your Name
                </div>
                <div className="text-xs font-bold text-white">Lead Generation Media Plan</div>
              </div>
            </div>
          </div>
        </div>
      )
    case 2:
      return (
        <div className="w-full max-w-md rounded-xl bg-slate-800 border border-slate-700 p-3.5 space-y-2.5">
          <div className="flex justify-between text-xs text-white font-semibold">
            <span>Monthly Ad Spend: ₹1,00,000</span>
            <span className="text-blue-400">CPC: ₹20</span>
          </div>
          <div className="h-2 w-full rounded-full bg-slate-700 overflow-hidden">
            <div className="h-full w-2/3 bg-blue-500 rounded-full" />
          </div>
          <div className="flex items-center justify-between rounded-lg bg-slate-900/80 px-3 py-2 text-[11px]">
            <span className="text-slate-300">Manual Traffic: OFF</span>
            <span className="text-emerald-400 font-bold">Auto Traffic = 5,000 clicks</span>
          </div>
        </div>
      )
    case 3:
      return (
        <div className="w-full max-w-md rounded-xl bg-slate-800 border border-slate-700 p-3.5 space-y-2.5">
          <div className="flex items-center justify-center gap-2 rounded-lg border border-dashed border-blue-400/60 bg-blue-950/40 py-2 text-xs font-semibold text-blue-200">
            <Upload className="h-4 w-4" />
            <span>keywords-planner.csv uploaded</span>
          </div>
          <div className="rounded-lg bg-slate-900/80 p-2.5 text-[10px] text-slate-300 space-y-1 font-mono">
            <div className="flex justify-between"><span>digital marketing course</span><span>Low ₹15 – High ₹35 → ₹25</span></div>
            <div className="flex justify-between"><span>ppc training online</span><span>Low ₹20 – High ₹60 → ₹40</span></div>
          </div>
          <div className="text-right text-xs font-bold text-emerald-400">
            Auto-Filled Avg CPC: ₹32.50
          </div>
        </div>
      )
    case 4:
      return (
        <div className="w-full max-w-md rounded-xl bg-slate-800 border border-slate-700 p-3.5 space-y-2.5">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-300">
            <BarChart3 className="h-4 w-4" /> Impression Model ON
          </div>
          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="rounded bg-slate-900 p-2">
              <div className="text-[9px] text-slate-400">Impressions</div>
              <div className="text-xs font-bold text-white">1,00,000</div>
            </div>
            <div className="rounded bg-slate-900 p-2">
              <div className="text-[9px] text-slate-400">Imp. Share</div>
              <div className="text-xs font-bold text-blue-400">60%</div>
            </div>
            <div className="rounded bg-slate-900 p-2">
              <div className="text-[9px] text-slate-400">CTR / QS</div>
              <div className="text-xs font-bold text-emerald-400">5% / 8</div>
            </div>
          </div>
          <div className="text-center text-[11px] text-slate-300">
            Captured: <strong className="text-white">60,000</strong> → Traffic: <strong className="text-emerald-400">3,000 clicks</strong>
          </div>
        </div>
      )
    case 5:
      return (
        <div className="w-full max-w-md rounded-xl bg-slate-800 border border-slate-700 p-3.5 space-y-2">
          <div className="flex justify-between text-xs text-white font-semibold">
            <span className="flex items-center gap-1.5"><Layers className="h-3.5 w-3.5 text-blue-400" /> Platform Media Mix</span>
            <span className="text-emerald-400 text-[10px]">Blended CPC: ₹17.91</span>
          </div>
          {[
            { name: 'Google Search (50%)', w: '50%', c: 'bg-blue-500', v: '₹50,000' },
            { name: 'Meta Ads (35%)', w: '35%', c: 'bg-emerald-500', v: '₹35,000' },
            { name: 'YouTube (15%)', w: '15%', c: 'bg-amber-500', v: '₹15,000' },
          ].map((p) => (
            <div key={p.name} className="space-y-1">
              <div className="flex justify-between text-[10px] text-slate-300">
                <span>{p.name}</span><span className="text-white font-semibold">{p.v}</span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-slate-700">
                <div className={`h-full ${p.c} rounded-full`} style={{ width: p.w }} />
              </div>
            </div>
          ))}
        </div>
      )
    case 6:
      return (
        <div className="w-full max-w-md grid grid-cols-3 gap-2">
          <div className="rounded-lg bg-slate-800 border border-blue-500/40 p-3 text-center space-y-1">
            <FileSpreadsheet className="h-4 w-4 text-blue-400 mx-auto" />
            <div className="text-[10px] text-slate-300">Form (2%)</div>
            <div className="text-sm font-extrabold text-white">100</div>
          </div>
          <div className="rounded-lg bg-slate-800 border border-emerald-500/40 p-3 text-center space-y-1">
            <Phone className="h-4 w-4 text-emerald-400 mx-auto" />
            <div className="text-[10px] text-slate-300">Call Leads</div>
            <div className="text-sm font-extrabold text-white">23</div>
          </div>
          <div className="rounded-lg bg-slate-800 border border-amber-500/40 p-3 text-center space-y-1">
            <MessageCircle className="h-4 w-4 text-amber-400 mx-auto" />
            <div className="text-[10px] text-slate-300">WhatsApp</div>
            <div className="text-sm font-extrabold text-white">42</div>
          </div>
        </div>
      )
    case 7:
      return (
        <div className="w-full max-w-md space-y-2">
          <div className="rounded-lg bg-slate-800 border border-slate-700 p-2.5 flex items-center justify-between text-[11px] text-slate-200">
            <span className="flex items-center gap-1"><Filter className="h-3.5 w-3.5 text-blue-400" /> Qual 50% → Appt 60% → Sale 25%</span>
            <span className="font-bold text-emerald-400">12.34 Sales</span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div className="rounded-lg bg-slate-800 border border-slate-700 p-2.5 flex items-center justify-between">
              <span className="text-[10px] text-slate-400 flex items-center gap-1"><Wallet className="h-3 w-3" /> Agency Fee</span>
              <span className="text-xs font-bold text-amber-300">₹15,000</span>
            </div>
            <div className="rounded-lg bg-blue-900/50 border border-blue-500/40 p-2.5 flex items-center justify-between">
              <span className="text-[10px] text-blue-200">MER (True ROI)</span>
              <span className="text-xs font-bold text-white">2.68x</span>
            </div>
          </div>
        </div>
      )
    case 8:
      return (
        <div className="w-full max-w-md rounded-xl bg-slate-800 border border-slate-700 p-3.5 space-y-2.5">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-300">
            <Target className="h-4 w-4" /> Unit Economics (LTV Modeling)
          </div>
          <div className="grid grid-cols-4 gap-1.5 text-center">
            <div className="rounded bg-slate-900 p-2">
              <div className="text-[9px] text-slate-400">LTV</div>
              <div className="text-xs font-bold text-white">₹23.2K</div>
            </div>
            <div className="rounded bg-slate-900 p-2">
              <div className="text-[9px] text-slate-400">CAC</div>
              <div className="text-xs font-bold text-white">₹8.1K</div>
            </div>
            <div className="rounded bg-emerald-950/70 border border-emerald-500/40 p-2">
              <div className="text-[9px] text-emerald-300">LTV:CAC</div>
              <div className="text-xs font-bold text-emerald-400">2.87x</div>
            </div>
            <div className="rounded bg-slate-900 p-2">
              <div className="text-[9px] text-slate-400">Payback</div>
              <div className="text-xs font-bold text-blue-300">4.2 mo</div>
            </div>
          </div>
        </div>
      )
    case 9:
      return (
        <div className="w-full max-w-md space-y-2">
          <div className="rounded-lg bg-slate-800 border border-slate-700 p-2.5 flex items-center justify-between text-[11px]">
            <span className="flex items-center gap-1 text-blue-300 font-semibold"><FlaskConical className="h-3.5 w-3.5" /> What-If: +20% Traffic</span>
            <span className="text-emerald-400 font-bold">+₹61,688 Revenue</span>
          </div>
          <div className="grid grid-cols-2 gap-2 text-[10px]">
            <div className="rounded-lg bg-emerald-950/50 border border-emerald-500/40 p-2 flex items-center justify-between text-emerald-200">
              <span>Max CPC Breakeven</span>
              <span className="flex items-center gap-1 font-bold text-emerald-400"><CheckCircle2 className="h-3 w-3" /> Safe</span>
            </div>
            <div className="rounded-lg bg-amber-950/50 border border-amber-500/40 p-2 flex items-center justify-between text-amber-200">
              <span>Top Lever: Form CVR</span>
              <span className="flex items-center gap-1 font-bold text-amber-300"><AlertTriangle className="h-3 w-3" /> +₹93.7K</span>
            </div>
          </div>
        </div>
      )
    default:
      return (
        <div className="w-full max-w-md space-y-2.5">
          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="rounded bg-slate-800 border border-slate-700 p-2">
              <div className="text-[9px] text-slate-400">Conservative</div>
              <div className="text-xs font-bold text-white">₹2.10L</div>
            </div>
            <div className="rounded bg-blue-900/50 border border-blue-400 p-2">
              <div className="text-[9px] text-blue-200">Expected</div>
              <div className="text-xs font-bold text-white">₹3.08L</div>
            </div>
            <div className="rounded bg-emerald-950/50 border border-emerald-500/40 p-2">
              <div className="text-[9px] text-emerald-300">Aggressive</div>
              <div className="text-xs font-bold text-white">₹4.61L</div>
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2">
            <span className="inline-flex items-center gap-1 rounded bg-blue-600 px-2.5 py-1 text-[10px] font-bold text-white">
              <MonitorPlay className="h-3 w-3" /> Present Mode
            </span>
            <span className="inline-flex items-center gap-1 rounded bg-emerald-600 px-2.5 py-1 text-[10px] font-bold text-white">
              <Share2 className="h-3 w-3" /> <Check className="h-3 w-3" /> Share Link
            </span>
            <span className="inline-flex items-center gap-1 rounded bg-slate-800 border border-slate-600 px-2.5 py-1 text-[10px] font-bold text-white">
              <FileText className="h-3 w-3" /> PDF
            </span>
            <span className="inline-flex items-center gap-1 rounded bg-slate-800 border border-slate-600 px-2.5 py-1 text-[10px] font-bold text-white">
              <Download className="h-3 w-3" /> Excel / CSV
            </span>
          </div>
        </div>
      )
  }
}

export default function VideoWalkthroughPlayer({ lang = 'hi' }) {
  const [sceneIdx, setSceneIdx] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [elapsed, setElapsed] = useState(0)
  const [speed, setSpeed] = useState(1)

  const currentScene = SCENES[sceneIdx]
  const totalDuration = SCENES.reduce((sum, s) => sum + s.durationSec, 0)
  const completedBefore = SCENES.slice(0, sceneIdx).reduce((sum, s) => sum + s.durationSec, 0)
  const overallProgressPct = Math.min(
    100,
    ((completedBefore + elapsed) / totalDuration) * 100
  )

  useEffect(() => {
    if (!playing) return
    const timer = setInterval(() => {
      setElapsed((prev) => {
        const next = prev + 0.2 * speed
        if (next >= currentScene.durationSec) {
          if (sceneIdx < SCENES.length - 1) {
            setSceneIdx((i) => i + 1)
            return 0
          }
          setPlaying(false)
          return currentScene.durationSec
        }
        return next
      })
    }, 200)
    return () => clearInterval(timer)
  }, [playing, sceneIdx, currentScene.durationSec, speed])

  const handleRestart = () => {
    setSceneIdx(0)
    setElapsed(0)
    setPlaying(true)
  }

  return (
    <div className="rounded-xl border border-slate-200 bg-slate-950 overflow-hidden shadow-md">
      {/* 16:9 Animated Video Viewport */}
      <div className="relative bg-linear-to-br from-slate-900 via-slate-950 to-blue-950 px-5 py-5 min-h-[260px] flex flex-col items-center justify-between gap-3">
        {/* Top bar inside player */}
        <div className="w-full flex items-center justify-between gap-2 text-[11px]">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-0.5 font-semibold text-blue-200">
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                playing ? 'bg-emerald-400 animate-ping' : 'bg-blue-400'
              }`}
            />
            {lang === 'hi' ? currentScene.titleHi : currentScene.titleEn}
          </span>
          <span className="font-mono text-slate-400 shrink-0">
            00:{String(Math.floor(completedBefore + elapsed)).padStart(2, '0')} / 01:20
          </span>
        </div>

        {/* Center Visual */}
        <div className="w-full flex items-center justify-center py-1">
          <SceneVisual sceneId={currentScene.id} />
        </div>

        {/* Subtitles / Captions + Assignment Tip */}
        <div className="w-full space-y-1.5">
          <div className="w-full rounded-lg bg-black/65 border border-white/10 px-3.5 py-2 text-center">
            <p className="text-xs leading-relaxed text-slate-100">
              {lang === 'hi' ? currentScene.captionHi : currentScene.captionEn}
            </p>
          </div>
          <div className="text-center text-[11px] font-medium text-amber-300">
            {lang === 'hi' ? currentScene.tipHi : currentScene.tipEn}
          </div>
        </div>
      </div>

      {/* Player Controls Bar */}
      <div className="bg-slate-900 px-4 py-2.5 space-y-2 border-t border-slate-800">
        <div className="h-1.5 w-full rounded-full bg-slate-800 overflow-hidden">
          <div
            className="h-full bg-blue-500 transition-all duration-200"
            style={{ width: `${overallProgressPct}%` }}
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setPlaying((p) => !p)}
              className="inline-flex items-center gap-1.5 rounded-md bg-blue-600 px-3 py-1 text-xs font-semibold text-white hover:bg-blue-500 transition-colors cursor-pointer"
            >
              {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              <span>{playing ? 'Pause' : 'Play Full Tutorial'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setSceneIdx((i) => Math.max(0, i - 1))
                setElapsed(0)
              }}
              disabled={sceneIdx === 0}
              className="rounded-md bg-slate-800 p-1 text-slate-300 hover:bg-slate-700 disabled:opacity-40 cursor-pointer"
              title="Previous Chapter"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                setSceneIdx((i) => Math.min(SCENES.length - 1, i + 1))
                setElapsed(0)
              }}
              disabled={sceneIdx === SCENES.length - 1}
              className="rounded-md bg-slate-800 p-1 text-slate-300 hover:bg-slate-700 disabled:opacity-40 cursor-pointer"
              title="Next Chapter"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={handleRestart}
              title="Restart Tutorial"
              className="rounded-md bg-slate-800 p-1 text-slate-300 hover:bg-slate-700 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setSpeed((s) => (s === 1 ? 1.5 : 1))}
              className="rounded-md bg-slate-800 px-2 py-1 text-[11px] font-bold text-slate-300 hover:bg-slate-700 cursor-pointer"
              title="Playback Speed"
            >
              {speed}x
            </button>
          </div>

          {/* Chapter Pills 1-10 */}
          <div className="flex flex-wrap items-center gap-1">
            {SCENES.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                onClick={() => {
                  setSceneIdx(idx)
                  setElapsed(0)
                }}
                className={`rounded px-1.5 py-0.5 text-[10px] font-semibold transition-colors cursor-pointer ${
                  idx === sceneIdx
                    ? 'bg-blue-600 text-white'
                    : 'bg-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                {idx + 1}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
