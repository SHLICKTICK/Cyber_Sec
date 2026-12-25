import { useState } from 'react'
import { Send } from 'lucide-react'
import { HTTP_PRESETS } from '../../data/LabData.js'
import { simulateHttpRequest } from '../../utils/SecurityCalculators.js'

const METHODS = ['GET', 'POST', 'PUT', 'DELETE']

export function HttpLab() {
  const [method, setMethod] = useState(HTTP_PRESETS[0].method)
  const [path, setPath] = useState(HTTP_PRESETS[0].path)
  const [headers, setHeaders] = useState(HTTP_PRESETS[0].headers)
  const [body, setBody] = useState(HTTP_PRESETS[0].body)
  const [response, setResponse] = useState(() => simulateHttpRequest(HTTP_PRESETS[0]))

  const applyPreset = (preset) => {
    setMethod(preset.method)
    setPath(preset.path)
    setHeaders(preset.headers)
    setBody(preset.body)
    setResponse(simulateHttpRequest(preset))
  }

  const handleSend = (e) => {
    e.preventDefault()
    setResponse(simulateHttpRequest({ method, path, headers, body }))
  }

  const severityLabel =
    response.severity === 'Critical'
      ? 'text-rose-700 dark:text-rose-300 border-rose-500/40 bg-rose-500/10'
      : response.severity === 'High'
        ? 'text-amber-700 dark:text-amber-300 border-amber-500/40 bg-amber-500/10'
        : response.severity === 'Safe'
          ? 'text-emerald-700 dark:text-emerald-300 border-emerald-500/40 bg-emerald-500/10'
          : 'text-sky-700 dark:text-sky-300 border-sky-500/40 bg-sky-500/10'

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2">
        {HTTP_PRESETS.map((preset) => (
          <button
            key={preset.id}
            type="button"
            onClick={() => applyPreset(preset)}
            className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#121826] px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-sky-500 hover:text-sky-600 dark:hover:text-sky-400 transition-colors cursor-pointer"
          >
            {preset.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Request Builder */}
        <form
          onSubmit={handleSend}
          className="space-y-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#121826] p-5"
        >
          <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
            Offline Request Builder
          </h3>

          <div className="flex gap-2">
            <select
              value={method}
              onChange={(e) => setMethod(e.target.value)}
              aria-label="HTTP Method"
              className="rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0B0F17] px-3 py-2 font-mono text-xs font-semibold text-slate-900 dark:text-slate-100 focus:border-sky-500 focus:outline-none"
            >
              {METHODS.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
            <input
              type="text"
              value={path}
              onChange={(e) => setPath(e.target.value)}
              aria-label="Request path"
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0B0F17] px-3 py-2 font-mono text-xs text-slate-900 dark:text-slate-100 focus:border-sky-500 focus:outline-none"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-lg bg-sky-600 px-4 py-2 text-xs font-semibold text-white hover:bg-sky-500 transition-colors shrink-0 cursor-pointer"
            >
              <Send className="h-3.5 w-3.5" />
              <span>Send</span>
            </button>
          </div>

          <div>
            <label htmlFor="http-headers" className="text-xs font-medium text-slate-600 dark:text-slate-400">
              Request Headers
            </label>
            <textarea
              id="http-headers"
              rows={3}
              value={headers}
              onChange={(e) => setHeaders(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0B0F17] p-3 font-mono text-xs text-slate-900 dark:text-slate-100 focus:border-sky-500 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="http-body" className="text-xs font-medium text-slate-600 dark:text-slate-400">
              Request Body
            </label>
            <textarea
              id="http-body"
              rows={4}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder='Optional JSON payload...'
              className="mt-1.5 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0B0F17] p-3 font-mono text-xs text-slate-900 dark:text-slate-100 focus:border-sky-500 focus:outline-none"
            />
          </div>
        </form>

        {/* Simulated Wire Response */}
        <div className="flex flex-col space-y-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#121826] p-5">
          <div className="flex items-center justify-between gap-3">
            <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
              Simulated Wire Response
            </h3>
            <span className="font-mono text-xs font-semibold text-slate-700 dark:text-slate-200 tabular-nums">
              HTTP/1.1 {response.status} {response.statusText}
            </span>
          </div>

          <div className={`rounded-lg border p-3.5 text-xs leading-relaxed ${severityLabel}`}>
            <strong>Security Assessment ({response.severity}):</strong> {response.finding}
          </div>

          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Response Headers</p>
            <pre className="thin-scroll mt-1.5 overflow-x-auto rounded-lg bg-slate-950 p-3 font-mono text-xs leading-5 text-sky-300">
              {Object.entries(response.headers)
                .map(([k, v]) => `${k}: ${v}`)
                .join('\n')}
            </pre>
          </div>

          <div className="flex-1">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Response Body</p>
            <pre className="thin-scroll mt-1.5 max-h-52 overflow-auto rounded-lg bg-slate-950 p-3 font-mono text-xs leading-5 text-slate-200">
              {response.body}
            </pre>
          </div>
        </div>
      </div>
    </div>
  )
}
