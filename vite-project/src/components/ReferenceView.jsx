import { useMemo, useState } from 'react'
import { Check, Copy, Search } from 'lucide-react'
import { REFERENCE_SECTIONS } from '../data/CurriculumData.js'

export function ReferenceView() {
  const [query, setQuery] = useState('')
  const [copiedId, setCopiedId] = useState(null)

  const filteredSections = useMemo(() => {
    const needle = query.trim().toLowerCase()
    if (!needle) return REFERENCE_SECTIONS
    return REFERENCE_SECTIONS.map((sec) => ({
      ...sec,
      items: sec.items.filter((item) =>
        `${sec.title} ${sec.category} ${item.cmd} ${item.desc}`.toLowerCase().includes(needle)
      ),
    })).filter((sec) => sec.items.length > 0)
  }, [query])

  const copyCommand = (cmd, id) => {
    navigator.clipboard?.writeText(cmd).catch(() => {})
    setCopiedId(id)
    setTimeout(() => setCopiedId(null), 1500)
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
        <div className="max-w-2xl">
          <h1 className="font-display text-3xl font-bold tracking-tight text-slate-950 dark:text-white sm:text-4xl">
            Offline Reference Library
          </h1>
          <p className="mt-2 text-base text-slate-600 dark:text-slate-400">
            Instant cheat sheets for Linux triage, Nmap flags, Wireshark filters, HTTP headers,
            x86-64 registers, and incident response playbooks.
          </p>
        </div>

        <div className="relative w-full md:w-80">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search command, flag, or concept..."
            aria-label="Search reference cheat sheets"
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#121826] py-2 pl-9 pr-3 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/20"
          />
        </div>
      </div>

      {filteredSections.length === 0 ? (
        <p className="mt-12 text-center text-sm text-slate-500 dark:text-slate-400">
          No reference entries match "{query}".
        </p>
      ) : (
        <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-2">
          {filteredSections.map((sec) => (
            <section
              key={sec.id}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#121826] overflow-hidden"
            >
              <div className="border-b border-slate-200 dark:border-slate-800 px-5 py-4">
                <p className="text-xs text-slate-500 dark:text-slate-400">{sec.category}</p>
                <h2 className="mt-0.5 font-display text-lg font-semibold text-slate-900 dark:text-white">
                  {sec.title}
                </h2>
              </div>
              <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {sec.items.map((item, idx) => {
                  const id = `${sec.id}-${idx}`
                  return (
                    <div
                      key={id}
                      className="flex flex-col gap-2 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="min-w-0">
                        <code className="block break-all font-mono text-xs font-medium text-sky-700 dark:text-sky-300">
                          {item.cmd}
                        </code>
                        <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                          {item.desc}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => copyCommand(item.cmd, id)}
                        aria-label={`Copy ${item.cmd}`}
                        className="inline-flex items-center gap-1 self-start rounded-md border border-slate-200 dark:border-slate-700 px-2.5 py-1 text-xs font-medium text-slate-600 dark:text-slate-300 hover:border-sky-500 hover:text-sky-600 dark:hover:text-sky-400 transition-colors shrink-0 sm:self-center cursor-pointer"
                      >
                        {copiedId === id ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-emerald-500" />
                            <span>Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" />
                            <span>Copy</span>
                          </>
                        )}
                      </button>
                    </div>
                  )
                })}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  )
}
