import { Info } from 'lucide-react'
import { useState } from 'react'

export default function InfoTooltip({ text }) {
  const [open, setOpen] = useState(false)
  if (!text) return null

  return (
    <span
      className="relative inline-flex items-center ml-1.5"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <button
        type="button"
        aria-label={text}
        onClick={() => setOpen((v) => !v)}
        className="text-slate-400 hover:text-blue-600 focus:outline-none transition-colors"
      >
        <Info className="w-3.5 h-3.5" />
      </button>
      {open && (
        <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 z-50 w-56 rounded-lg bg-slate-900 px-3 py-2 text-xs font-normal leading-relaxed text-white shadow-lg pointer-events-none">
          {text}
        </span>
      )}
    </span>
  )
}
