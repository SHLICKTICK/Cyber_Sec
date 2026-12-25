import { useMemo, useState } from 'react'
import { Check, Copy } from 'lucide-react'
import { CVSS_SCENARIOS } from '../../data/LabData.js'
import { calculateCvss } from '../../utils/SecurityCalculators.js'

const METRIC_DEFS = [
  { key: 'AV', label: 'Attack Vector', options: [['N', 'Network'], ['A', 'Adjacent'], ['L', 'Local'], ['P', 'Physical']] },
  { key: 'AC', label: 'Attack Complexity', options: [['L', 'Low'], ['H', 'High']] },
  { key: 'PR', label: 'Privileges Required', options: [['N', 'None'], ['L', 'Low'], ['H', 'High']] },
  { key: 'UI', label: 'User Interaction', options: [['N', 'None'], ['R', 'Required']] },
  { key: 'S', label: 'Scope', options: [['U', 'Unchanged'], ['C', 'Changed']] },
  { key: 'C', label: 'Confidentiality', options: [['N', 'None'], ['L', 'Low'], ['H', 'High']] },
  { key: 'I', label: 'Integrity', options: [['N', 'None'], ['L', 'Low'], ['H', 'High']] },
  { key: 'A', label: 'Availability', options: [['N', 'None'], ['L', 'Low'], ['H', 'High']] },
]

export function CvssLab() {
  const [metrics, setMetrics] = useState({
    AV: 'N',
    AC: 'L',
    PR: 'N',
    UI: 'N',
    S: 'U',
    C: 'H',
    I: 'H',
    A: 'H',
  })
  const [copied, setCopied] = useState(false)

  const result = useMemo(() => calculateCvss(metrics), [metrics])

  const scoreTone =
    result.severity === 'Critical'
      ? 'text-rose-600 dark:text-rose-400'
      : result.severity === 'High'
        ? 'text-amber-600 dark:text-amber-400'
        : result.severity === 'Medium'
          ? 'text-sky-600 dark:text-sky-400'
          : 'text-emerald-600 dark:text-emerald-400'

  const copyVector = () => {
    navigator.clipboard?.writeText(result.vector).catch(() => {})
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Metric Controls */}
      <div className="grid grid-cols-1 gap-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#121826] p-6 sm:grid-cols-2 lg:col-span-8">
        {METRIC_DEFS.map((def) => (
          <div key={def.key}>
            <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">
              {def.label} ({def.key})
            </p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {def.options.map(([code, name]) => {
                const active = metrics[def.key] === code
                return (
                  <button
                    key={code}
                    type="button"
                    onClick={() => setMetrics((prev) => ({ ...prev, [def.key]: code }))}
                    className={`rounded-md border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                      active
                        ? 'border-sky-600 bg-sky-600 text-white'
                        : 'border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0B0F17] text-slate-700 dark:text-slate-300 hover:border-sky-500'
                    }`}
                  >
                    {name}
                  </button>
                )
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Live Score Summary */}
      <aside className="flex flex-col justify-between gap-6 lg:col-span-4">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#121826] p-6">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            CVSS v3.1 Base Score
          </p>
          <div className="mt-2 flex items-baseline gap-3">
            <span className={`font-display text-5xl font-bold tabular-nums ${scoreTone}`}>
              {result.score.toFixed(1)}
            </span>
            <span className={`text-sm font-semibold ${scoreTone}`}>{result.severity}</span>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-3 border-t border-slate-200 dark:border-slate-800 pt-4 text-xs">
            <div>
              <p className="text-slate-500 dark:text-slate-400">Impact Subscore</p>
              <p className="mt-0.5 font-mono text-sm font-semibold text-slate-900 dark:text-white tabular-nums">
                {result.impact}
              </p>
            </div>
            <div>
              <p className="text-slate-500 dark:text-slate-400">Exploitability</p>
              <p className="mt-0.5 font-mono text-sm font-semibold text-slate-900 dark:text-white tabular-nums">
                {result.exploitability}
              </p>
            </div>
          </div>

          <div className="mt-5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B0F17] p-3">
            <p className="font-mono text-[11px] break-all text-slate-800 dark:text-slate-200">
              {result.vector}
            </p>
            <button
              type="button"
              onClick={copyVector}
              className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-sky-600 dark:text-sky-400 hover:underline cursor-pointer"
            >
              {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{copied ? 'Vector copied' : 'Copy vector string'}</span>
            </button>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#121826] p-5">
          <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
            Load Sample Scenarios
          </h3>
          <div className="mt-3 space-y-2">
            {CVSS_SCENARIOS.map((sc) => (
              <button
                key={sc.id}
                type="button"
                onClick={() => setMetrics(sc.expected)}
                className="w-full rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B0F17] p-3 text-left hover:border-sky-500 transition-colors cursor-pointer"
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                    {sc.title}
                  </p>
                  <span className="font-mono text-xs font-semibold text-sky-600 dark:text-sky-400 tabular-nums">
                    {sc.expectedScore.toFixed(1)}
                  </span>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                  {sc.description}
                </p>
              </button>
            ))}
          </div>
        </div>
      </aside>
    </div>
  )
}
