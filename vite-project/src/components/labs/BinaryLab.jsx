import { useMemo, useState } from 'react'
import { CheckCircle2, AlertTriangle } from 'lucide-react'
import { BINARY_SAMPLE, YARA_TEST_CORPUS } from '../../data/LabData.js'
import { evaluateSimpleYara } from '../../utils/SecurityCalculators.js'

const DEFAULT_YARA_RULE = `rule Suspicious_SyncAgent_Dropper {
  strings:
    $path = "/tmp/.svc_cache"
    $cmd  = "curl -fsSL"
    $ua   = "SyncAgent"
  condition:
    2 of them
}`

export function BinaryLab() {
  const [yaraRule, setYaraRule] = useState(DEFAULT_YARA_RULE)
  const yaraEval = useMemo(() => evaluateSimpleYara(yaraRule, YARA_TEST_CORPUS), [yaraRule])

  return (
    <div className="space-y-6">
      {/* Static Triage Overview */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#121826] p-5 lg:col-span-6">
          <p className="text-xs text-slate-500 dark:text-slate-400">Static Artifact Summary</p>
          <h3 className="mt-1 font-display text-xl font-semibold text-slate-900 dark:text-white">
            {BINARY_SAMPLE.filename}
          </h3>
          <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
            {BINARY_SAMPLE.format} · {BINARY_SAMPLE.sizeBytes.toLocaleString()} bytes · Stripped:{' '}
            {BINARY_SAMPLE.stripped ? 'Yes' : 'No'}
          </p>
          <p className="mt-2 font-mono text-[11px] break-all text-sky-700 dark:text-sky-400">
            SHA-256: {BINARY_SAMPLE.sha256}
          </p>

          <h4 className="mt-5 text-xs font-semibold text-slate-600 dark:text-slate-300">
            Section Entropy (0.0 – 8.0 bits/byte)
          </h4>
          <div className="mt-3 space-y-2.5">
            {BINARY_SAMPLE.sections.map((sec) => {
              const highEntropy = sec.entropy >= 7.2
              return (
                <div key={sec.name}>
                  <div className="flex items-center justify-between font-mono text-xs">
                    <span className="text-slate-800 dark:text-slate-200">
                      {sec.name} <span className="text-slate-400">({sec.flags})</span>
                    </span>
                    <span
                      className={`tabular-nums font-semibold ${
                        highEntropy ? 'text-rose-600 dark:text-rose-400' : 'text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {sec.entropy.toFixed(2)} {highEntropy ? '· Packed/Encrypted' : ''}
                    </span>
                  </div>
                  <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                    <div
                      className={`h-full ${highEntropy ? 'bg-rose-500' : 'bg-sky-500'}`}
                      style={{ width: `${(sec.entropy / 8) * 100}%` }}
                    />
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Imports & Disassembly */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#121826] p-5 lg:col-span-6">
          <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
            x86-64 Disassembly Snippet
          </h3>
          <pre className="thin-scroll mt-3 overflow-x-auto rounded-lg bg-slate-950 p-4 font-mono text-xs leading-6 text-slate-200">
            <code>{BINARY_SAMPLE.disassembly}</code>
          </pre>

          <h4 className="mt-5 text-xs font-semibold text-slate-600 dark:text-slate-300">
            Notable Imported Symbols
          </h4>
          <div className="mt-2 divide-y divide-slate-100 dark:divide-slate-800">
            {BINARY_SAMPLE.imports.map((imp) => (
              <div key={imp.name} className="flex items-center justify-between gap-3 py-2 text-xs">
                <div>
                  <code className="font-mono font-semibold text-slate-900 dark:text-slate-100">
                    {imp.name}
                  </code>
                  <span className="ml-2 text-slate-500 dark:text-slate-400">{imp.note}</span>
                </div>
                <span
                  className={`shrink-0 font-medium ${
                    imp.risk === 'High'
                      ? 'text-rose-600 dark:text-rose-400'
                      : imp.risk === 'Medium'
                        ? 'text-amber-600 dark:text-amber-400'
                        : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {imp.risk}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Interactive YARA Rule Matcher */}
      <div className="grid grid-cols-1 gap-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#121826] p-5 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
            Live YARA Rule Tester
          </h3>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Edit quoted ASCII strings and condition (<code className="font-mono">any of them</code>,{' '}
            <code className="font-mono">2 of them</code>, or <code className="font-mono">all of them</code>)
            to sweep the offline corpus cleanly with zero false positives.
          </p>
          <textarea
            rows={9}
            value={yaraRule}
            onChange={(e) => setYaraRule(e.target.value)}
            aria-label="YARA rule editor"
            className="mt-3 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-950 p-4 font-mono text-xs leading-6 text-sky-200 focus:border-sky-500 focus:outline-none"
          />
          {yaraEval.error && (
            <p className="mt-2 text-xs text-rose-600 dark:text-rose-400">{yaraEval.error}</p>
          )}
        </div>

        <div className="lg:col-span-6">
          <h4 className="text-xs font-semibold text-slate-600 dark:text-slate-300">
            Sweep Results Against Offline Sample Corpus
          </h4>
          <div className="mt-3 space-y-2.5">
            {yaraEval.results.map((item) => {
              const isTruePositive = item.matched && item.truth === 'Malicious'
              const isFalsePositive = item.matched && item.truth === 'Clean'
              const isTrueNegative = !item.matched && item.truth === 'Clean'
              return (
                <div
                  key={item.id}
                  className="flex items-start justify-between gap-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B0F17] p-3.5"
                >
                  <div>
                    <p className="font-mono text-xs font-semibold text-slate-900 dark:text-slate-100">
                      {item.name}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                      Ground truth: {item.truth} · Matched strings:{' '}
                      {item.matchedIds.length ? item.matchedIds.join(', ') : 'none'}
                    </p>
                  </div>
                  <div className="inline-flex items-center gap-1.5 shrink-0 text-xs font-semibold">
                    {isTruePositive || isTrueNegative ? (
                      <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                    ) : (
                      <AlertTriangle className="h-4 w-4 text-rose-500" />
                    )}
                    <span
                      className={
                        isFalsePositive
                          ? 'text-rose-600 dark:text-rose-400'
                          : item.matched
                            ? 'text-amber-600 dark:text-amber-400'
                            : 'text-emerald-600 dark:text-emerald-400'
                      }
                    >
                      {isFalsePositive
                        ? 'False Positive'
                        : item.matched
                          ? 'Detected'
                          : item.truth === 'Malicious'
                            ? 'Missed'
                            : 'Clean Pass'}
                    </span>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}
