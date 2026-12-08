import InfoTooltip from './InfoTooltip'

export default function SliderControl({
  label,
  value,
  onChange,
  min,
  max,
  step = 1,
  prefix = '',
  suffix = '',
  tooltip = '',
  highlightDelta = false,
}) {
  const pct =
    max > min ? Math.min(100, Math.max(0, ((value - min) / (max - min)) * 100)) : 0

  const handleNumberChange = (e) => {
    const raw = e.target.value
    if (raw === '' || raw === '-') return
    const parsed = parseFloat(raw)
    if (!Number.isNaN(parsed)) {
      onChange(Math.min(max, Math.max(min, parsed)))
    }
  }

  const deltaColor =
    highlightDelta && value > 0
      ? 'text-emerald-600 font-semibold'
      : highlightDelta && value < 0
        ? 'text-rose-600 font-semibold'
        : 'text-slate-800'

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <label className="text-xs font-medium text-slate-700 flex items-center">
          <span>{label}</span>
          <InfoTooltip text={tooltip} />
        </label>
        <div className="flex items-center rounded-md border border-slate-200 bg-slate-50 px-2 py-1 focus-within:border-blue-500 focus-within:bg-white transition-colors">
          {prefix && (
            <span className="text-xs text-slate-400 mr-1 select-none">{prefix}</span>
          )}
          <input
            type="number"
            value={value}
            min={min}
            max={max}
            step={step}
            onChange={handleNumberChange}
            className={`w-20 bg-transparent text-right text-xs font-medium focus:outline-none ${deltaColor}`}
          />
          {suffix && (
            <span className="text-xs text-slate-400 ml-1 select-none">{suffix}</span>
          )}
        </div>
      </div>

      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={Math.min(max, Math.max(min, value))}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="sim-slider w-full"
        style={{
          background: `linear-gradient(to right, #2563eb 0%, #2563eb ${pct}%, #e2e8f0 ${pct}%, #e2e8f0 100%)`,
        }}
      />
    </div>
  )
}
