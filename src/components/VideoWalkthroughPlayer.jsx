import {
  Activity,
  Briefcase,
  Check,
  Download,
  FileText,
  Layers,
  MonitorPlay,
  Pause,
  Play,
  RotateCcw,
  Share2,
  Sparkles,
  TrendingUp,
} from 'lucide-react'
import { useEffect, useState } from 'react'

const SCENES = [
  {
    id: 1,
    durationSec: 6,
    titleHi: '1. Currency aur Client Branding Set Karein',
    titleEn: '1. Set Currency & Client Branding',
    captionHi:
      'Header se INR (₹), USD ($), EUR (€) chunein. Sidebar me Client Name aur Agency Name daalne par top par Executive Pitch Banner aa jata hai.',
    captionEn:
      'Pick INR, USD, EUR, GBP, or AED from the header. Enter Client & Agency Name to display the Executive Pitch Banner.',
  },
  {
    id: 2,
    durationSec: 6,
    titleHi: '2. Ad Spend, CPC aur Platform Media Mix',
    titleEn: '2. Ad Spend, CPC & Platform Media Mix',
    captionHi:
      'Monthly Ad Spend set karein, Keyword Sheet (.csv/.xlsx) se auto-CPC nikalein, ya Platform Media Mix ON karke Google, Meta aur YouTube me budget split karein.',
    captionEn:
      'Set Monthly Ad Spend, upload a Keyword Sheet for auto-CPC, or split budget across Google, Meta & YouTube.',
  },
  {
    id: 3,
    durationSec: 6,
    titleHi: '3. Leads, Funnel aur Agency Fee (MER)',
    titleEn: '3. Leads, Funnel & Agency Fee (MER)',
    captionHi:
      'Form, Call aur WhatsApp lead rates set karein. Agency Fee ON karne par client ko Total Investment aur True ROI (MER) saaf dikhta hai.',
    captionEn:
      'Configure Form, Call & WhatsApp rates. Enable Agency Fee to show Total Investment and True ROI (MER).',
  },
  {
    id: 4,
    durationSec: 6,
    titleHi: '4. What-If aur 3-Scenario Comparison',
    titleEn: '4. What-If & 3-Scenario Comparison',
    captionHi:
      'What-If sliders se impact test karein. 3-Scenario cards me Conservative, Expected aur Aggressive projections ek saath dikhte hain.',
    captionEn:
      'Test changes with What-If sliders and compare Conservative, Expected, and Aggressive projections side by side.',
  },
  {
    id: 5,
    durationSec: 6,
    titleHi: '5. Present Mode, Share Link aur PDF Export',
    titleEn: '5. Present Mode, Share Link & PDF Export',
    captionHi:
      'Client call par Present Mode dabayein, Share Link copy karke client ko live URL bhejein, ya branded PDF / Excel / CSV download karein.',
    captionEn:
      'Click Present Mode for client calls, copy a live Share Link, or export branded PDF, Excel & CSV reports.',
  },
]

function SceneVisual({ sceneId }) {
  if (sceneId === 1) {
    return (
      <div className="w-full max-w-md space-y-3 animate-fadeIn">
        <div className="flex items-center justify-between rounded-lg bg-slate-800/90 border border-slate-700 px-3 py-2">
          <div className="flex items-center gap-2">
            <div className="h-6 w-6 rounded bg-blue-600 flex items-center justify-center">
              <Activity className="h-3.5 w-3.5 text-white" />
            </div>
            <span className="text-xs font-bold text-white">Revenue Simulator</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="rounded bg-blue-600/30 border border-blue-400 px-2 py-0.5 text-[10px] font-bold text-blue-200 animate-pulse">
              INR ₹ ⇄ USD $
            </span>
          </div>
        </div>
        <div className="rounded-xl bg-linear-to-r from-blue-900/90 to-slate-800 border border-blue-500/40 p-3.5 flex items-center justify-between shadow-lg">
          <div className="flex items-center gap-2.5">
            <div className="h-8 w-8 rounded-lg bg-white/10 flex items-center justify-center">
              <Briefcase className="h-4 w-4 text-blue-300" />
            </div>
            <div>
              <div className="text-[10px] uppercase tracking-wider text-blue-300 font-semibold">
                Prepared for Acme Corp • By Growth Studio
              </div>
              <div className="text-xs font-bold text-white">Q1 Lead Generation Media Plan</div>
            </div>
          </div>
          <div className="text-right text-[10px] text-emerald-300 font-bold">₹1.00L / mo</div>
        </div>
      </div>
    )
  }

  if (sceneId === 2) {
    return (
      <div className="w-full max-w-md rounded-xl bg-slate-800/90 border border-slate-700 p-3.5 space-y-2.5">
        <div className="flex items-center justify-between text-xs text-white font-semibold">
          <span className="flex items-center gap-1.5">
            <Layers className="h-3.5 w-3.5 text-blue-400" />
            Platform Media Mix
          </span>
          <span className="text-[10px] text-emerald-400">Blended CPC: ₹17.91</span>
        </div>
        {[
          { name: 'Google Search', pct: '50%', w: '50%', color: 'bg-blue-500', leads: '66 leads' },
          { name: 'Meta Ads (FB/IG)', pct: '35%', w: '35%', color: 'bg-emerald-500', leads: '77 leads' },
          { name: 'YouTube / Display', pct: '15%', w: '15%', color: 'bg-amber-500', leads: '41 leads' },
        ].map((p) => (
          <div key={p.name} className="space-y-1">
            <div className="flex justify-between text-[10px] text-slate-300">
              <span>{p.name} ({p.pct})</span>
              <span className="text-white font-semibold">{p.leads}</span>
            </div>
            <div className="h-2 w-full rounded-full bg-slate-700 overflow-hidden">
              <div className={`h-full ${p.color} rounded-full transition-all duration-700`} style={{ width: p.w }} />
            </div>
          </div>
        ))}
      </div>
    )
  }

  if (sceneId === 3) {
    return (
      <div className="w-full max-w-md space-y-2.5">
        <div className="grid grid-cols-3 gap-2">
          <div className="rounded-lg bg-slate-800 border border-slate-700 p-2.5 text-center">
            <div className="text-[9px] uppercase text-slate-400">Ad Spend</div>
            <div className="text-sm font-extrabold text-white mt-0.5">₹1.00L</div>
          </div>
          <div className="rounded-lg bg-slate-800 border border-slate-700 p-2.5 text-center">
            <div className="text-[9px] uppercase text-slate-400">Agency Fee (15%)</div>
            <div className="text-sm font-extrabold text-amber-300 mt-0.5">₹15,000</div>
          </div>
          <div className="rounded-lg bg-blue-900/60 border border-blue-500/50 p-2.5 text-center">
            <div className="text-[9px] uppercase text-blue-200">Total Inv.</div>
            <div className="text-sm font-extrabold text-white mt-0.5">₹1.15L</div>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div className="rounded-lg bg-emerald-950/60 border border-emerald-500/40 p-2.5 flex items-center justify-between">
            <span className="text-[10px] text-emerald-200 font-semibold">ROAS</span>
            <span className="text-sm font-extrabold text-emerald-400">3.44x</span>
          </div>
          <div className="rounded-lg bg-blue-950/60 border border-blue-500/40 p-2.5 flex items-center justify-between">
            <span className="text-[10px] text-blue-200 font-semibold">MER (True ROI)</span>
            <span className="text-sm font-extrabold text-blue-300">2.99x</span>
          </div>
        </div>
      </div>
    )
  }

  if (sceneId === 4) {
    return (
      <div className="w-full max-w-md space-y-2.5">
        <div className="flex items-center gap-1.5 text-[11px] font-semibold text-blue-300">
          <Sparkles className="h-3.5 w-3.5" />
          3-Scenario Client Pitch Comparison
        </div>
        <div className="grid grid-cols-3 gap-2">
          {[
            { name: 'Conservative', rev: '₹2.34L', roas: '2.34x', cls: 'border-slate-700 bg-slate-800' },
            { name: 'Expected', rev: '₹3.44L', roas: '3.44x', cls: 'border-blue-500 bg-blue-900/40 ring-1 ring-blue-400/50' },
            { name: 'Aggressive', rev: '₹5.15L', roas: '5.15x', cls: 'border-emerald-500/50 bg-emerald-950/40' },
          ].map((s) => (
            <div key={s.name} className={`rounded-lg border p-2.5 ${s.cls}`}>
              <div className="text-[10px] text-slate-300 font-semibold">{s.name}</div>
              <div className="text-sm font-extrabold text-white mt-1">{s.rev}</div>
              <div className="text-[10px] text-emerald-300 mt-0.5">ROAS {s.roas}</div>
            </div>
          ))}
        </div>
        <div className="rounded-lg bg-slate-800/80 border border-slate-700 px-3 py-1.5 flex items-center justify-between text-[10px] text-slate-300">
          <span className="flex items-center gap-1">
            <TrendingUp className="h-3 w-3 text-emerald-400" /> What-If: +20% Traffic
          </span>
          <span className="text-emerald-400 font-bold">+₹68,800 Revenue</span>
        </div>
      </div>
    )
  }

  return (
    <div className="w-full max-w-md space-y-3">
      <div className="flex flex-wrap items-center justify-center gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-bold text-white shadow">
          <MonitorPlay className="h-3.5 w-3.5" /> Present Mode
        </span>
        <span className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white shadow">
          <Share2 className="h-3.5 w-3.5" /> <Check className="h-3 w-3" /> Link Copied!
        </span>
      </div>
      <div className="rounded-xl bg-slate-800 border border-slate-700 p-3 flex items-center justify-between">
        <span className="text-[11px] text-slate-300 font-medium">Generate Media Plan</span>
        <div className="flex items-center gap-1.5">
          <span className="inline-flex items-center gap-1 rounded bg-slate-900 border border-slate-600 px-2 py-1 text-[10px] font-semibold text-white">
            <FileText className="h-3 w-3" /> PDF
          </span>
          <span className="inline-flex items-center gap-1 rounded bg-emerald-700 px-2 py-1 text-[10px] font-semibold text-white">
            <Download className="h-3 w-3" /> Excel
          </span>
          <span className="inline-flex items-center gap-1 rounded bg-slate-700 px-2 py-1 text-[10px] font-semibold text-white">
            CSV
          </span>
        </div>
      </div>
    </div>
  )
}

export default function VideoWalkthroughPlayer({ lang = 'hi' }) {
  const [sceneIdx, setSceneIdx] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [elapsed, setElapsed] = useState(0)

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
        if (prev + 0.2 >= currentScene.durationSec) {
          if (sceneIdx < SCENES.length - 1) {
            setSceneIdx((i) => i + 1)
            return 0
          }
          setPlaying(false)
          return currentScene.durationSec
        }
        return prev + 0.2
      })
    }, 200)
    return () => clearInterval(timer)
  }, [playing, sceneIdx, currentScene.durationSec])

  const handleRestart = () => {
    setSceneIdx(0)
    setElapsed(0)
    setPlaying(true)
  }

  return (
    <div className="rounded-xl border border-slate-200 bg-slate-950 overflow-hidden shadow-md">
      {/* 16:9 Animated Video Viewport */}
      <div className="relative bg-linear-to-br from-slate-900 via-slate-950 to-blue-950 px-5 py-6 min-h-[230px] flex flex-col items-center justify-between gap-4">
        {/* Top bar inside player */}
        <div className="w-full flex items-center justify-between text-[11px]">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-0.5 font-semibold text-blue-200">
            <span className={`h-1.5 w-1.5 rounded-full ${playing ? 'bg-emerald-400 animate-ping' : 'bg-blue-400'}`} />
            {lang === 'hi' ? currentScene.titleHi : currentScene.titleEn}
          </span>
          <span className="font-mono text-slate-400">
            00:{String(Math.floor(completedBefore + elapsed)).padStart(2, '0')} / 00:{totalDuration}
          </span>
        </div>

        {/* Center Visual */}
        <div className="w-full flex items-center justify-center py-1">
          <SceneVisual sceneId={currentScene.id} />
        </div>

        {/* Subtitles / Captions */}
        <div className="w-full rounded-lg bg-black/60 border border-white/10 px-3.5 py-2 text-center">
          <p className="text-xs leading-relaxed text-slate-100">
            {lang === 'hi' ? currentScene.captionHi : currentScene.captionEn}
          </p>
        </div>
      </div>

      {/* Player Controls Bar */}
      <div className="bg-slate-900 px-4 py-2.5 space-y-2 border-t border-slate-800">
        {/* Progress Bar */}
        <div className="h-1.5 w-full rounded-full bg-slate-800 overflow-hidden">
          <div
            className="h-full bg-blue-500 transition-all duration-200"
            style={{ width: `${overallProgressPct}%` }}
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setPlaying((p) => !p)}
              className="inline-flex items-center gap-1.5 rounded-md bg-blue-600 px-3 py-1 text-xs font-semibold text-white hover:bg-blue-500 transition-colors cursor-pointer"
            >
              {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              <span>{playing ? 'Pause' : 'Play Walkthrough'}</span>
            </button>
            <button
              type="button"
              onClick={handleRestart}
              title="Restart Walkthrough"
              className="inline-flex items-center gap-1 rounded-md bg-slate-800 px-2 py-1 text-xs text-slate-300 hover:bg-slate-700 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Chapter Pills */}
          <div className="flex items-center gap-1">
            {SCENES.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                onClick={() => {
                  setSceneIdx(idx)
                  setElapsed(0)
                }}
                className={`rounded px-2 py-0.5 text-[11px] font-semibold transition-colors cursor-pointer ${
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
