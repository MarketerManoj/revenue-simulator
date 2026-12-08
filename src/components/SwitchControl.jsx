import InfoTooltip from './InfoTooltip'

export default function SwitchControl({ label, checked, onChange, tooltip = '' }) {
  return (
    <div className="flex items-center justify-between gap-3 py-1">
      <span className="text-xs font-medium text-slate-700 flex items-center">
        <span>{label}</span>
        <InfoTooltip text={tooltip} />
      </span>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-1 ${
          checked ? 'bg-blue-600' : 'bg-slate-200'
        }`}
      >
        <span
          className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
            checked ? 'translate-x-4' : 'translate-x-0'
          }`}
        />
      </button>
    </div>
  )
}
