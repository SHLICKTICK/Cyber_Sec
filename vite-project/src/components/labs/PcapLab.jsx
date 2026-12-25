import { useMemo, useState } from 'react'
import { CheckCircle2 } from 'lucide-react'
import { PCAP_PACKETS, PCAP_CHALLENGES } from '../../data/LabData.js'
import { filterPackets } from '../../utils/SecurityCalculators.js'

const PRESET_FILTERS = [
  '',
  'tcp.flags.syn == 1 && tcp.flags.ack == 0',
  'dns',
  'http.request.method == "POST"',
  'arp',
  'tls',
]

export function PcapLab({ completedMissions, onCompleteMission }) {
  const [filterText, setFilterText] = useState('')
  const [selectedId, setSelectedId] = useState(PCAP_PACKETS[8].id)
  const [answers, setAnswers] = useState({})
  const [feedback, setFeedback] = useState({})

  const visiblePackets = useMemo(() => filterPackets(PCAP_PACKETS, filterText), [filterText])
  const selectedPacket =
    visiblePackets.find((p) => p.id === selectedId) || visiblePackets[0] || null

  const checkChallenge = (challenge) => {
    const val = (answers[challenge.id] || '').trim().toLowerCase()
    const ok = val === challenge.answerIp.toLowerCase()
    setFeedback((prev) => ({ ...prev, [challenge.id]: ok ? 'correct' : 'retry' }))
    if (ok) onCompleteMission(challenge.id)
  }

  return (
    <div className="space-y-6">
      {/* Filter Bar */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#121826] p-4">
        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          <label htmlFor="pcap-filter" className="text-xs font-semibold text-slate-600 dark:text-slate-300 shrink-0">
            Display Filter
          </label>
          <input
            id="pcap-filter"
            type="text"
            value={filterText}
            onChange={(e) => setFilterText(e.target.value)}
            placeholder='Try: tcp.flags.syn == 1, dns, http.request.method == "POST", ip.addr == 10.10.20.88'
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0B0F17] px-3 py-2 font-mono text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:border-sky-500 focus:outline-none"
          />
          <button
            type="button"
            onClick={() => setFilterText('')}
            className="rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-sky-500 shrink-0 cursor-pointer"
          >
            Clear
          </button>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          {PRESET_FILTERS.map((preset) => (
            <button
              key={preset || 'all'}
              type="button"
              onClick={() => setFilterText(preset)}
              className={`rounded-md px-2.5 py-1 font-mono text-[11px] transition-colors cursor-pointer ${
                filterText === preset
                  ? 'bg-sky-600 text-white'
                  : 'border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B0F17] text-slate-600 dark:text-slate-300 hover:border-sky-500'
              }`}
            >
              {preset || 'All frames'}
            </button>
          ))}
        </div>
      </div>

      {/* Packet Table + Inspector */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#121826] lg:col-span-8">
          <div className="thin-scroll max-h-[380px] overflow-auto">
            <table className="w-full min-w-[640px] border-collapse text-left font-mono text-xs">
              <thead className="sticky top-0 bg-slate-100 dark:bg-[#0D131F] text-slate-600 dark:text-slate-400">
                <tr>
                  <th className="px-3 py-2.5 font-medium">No.</th>
                  <th className="px-3 py-2.5 font-medium">Time</th>
                  <th className="px-3 py-2.5 font-medium">Source</th>
                  <th className="px-3 py-2.5 font-medium">Destination</th>
                  <th className="px-3 py-2.5 font-medium">Proto</th>
                  <th className="px-3 py-2.5 font-medium">Info</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {visiblePackets.map((pkt) => {
                  const isSelected = selectedPacket?.id === pkt.id
                  return (
                    <tr
                      key={pkt.id}
                      onClick={() => setSelectedId(pkt.id)}
                      className={`cursor-pointer transition-colors ${
                        isSelected
                          ? 'bg-sky-500/15 text-slate-950 dark:text-white'
                          : 'text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                      }`}
                    >
                      <td className="px-3 py-2 tabular-nums">{pkt.id}</td>
                      <td className="px-3 py-2 tabular-nums">{pkt.time}</td>
                      <td className="px-3 py-2 tabular-nums">{pkt.src}</td>
                      <td className="px-3 py-2 tabular-nums">{pkt.dst}</td>
                      <td className="px-3 py-2 font-semibold">{pkt.proto}</td>
                      <td className="px-3 py-2 max-w-[300px] truncate">{pkt.info}</td>
                    </tr>
                  )
                })}
                {visiblePackets.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-slate-500">
                      No packets match that display filter.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Selected Packet Dissection */}
        <aside className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#121826] p-5 lg:col-span-4">
          <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
            Packet Dissection
          </h3>
          {selectedPacket ? (
            <div className="mt-4 space-y-4">
              <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                Frame #{selectedPacket.id} · {selectedPacket.proto} · {selectedPacket.length} bytes
              </p>

              {selectedPacket.suspicious && (
                <div className="rounded-lg border border-amber-500/35 bg-amber-500/10 p-3 text-xs text-amber-800 dark:text-amber-200">
                  <strong>Analyst Flag:</strong> {selectedPacket.note}
                </div>
              )}

              <div className="space-y-2">
                {Object.entries(selectedPacket.layers).map(([layer, details]) => (
                  <div
                    key={layer}
                    className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B0F17] p-2.5"
                  >
                    <p className="font-mono text-[11px] font-semibold uppercase text-sky-700 dark:text-sky-400">
                      {layer}
                    </p>
                    <p className="mt-0.5 font-mono text-[11px] leading-relaxed text-slate-700 dark:text-slate-300">
                      {details}
                    </p>
                  </div>
                ))}
              </div>

              <div>
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Decoded ASCII Payload
                </p>
                <pre className="thin-scroll mt-1.5 overflow-x-auto rounded-lg bg-slate-950 p-3 font-mono text-[11px] leading-5 text-slate-200">
                  {selectedPacket.ascii}
                </pre>
              </div>
            </div>
          ) : (
            <p className="mt-4 text-xs text-slate-500">Select a packet frame to inspect layers.</p>
          )}
        </aside>
      </div>

      {/* Investigation Questions */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#121826] p-5">
        <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
          Capture Investigation Checks
        </h3>
        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
          {PCAP_CHALLENGES.map((ch) => {
            const done = completedMissions.includes(ch.id)
            const fb = feedback[ch.id]
            return (
              <div
                key={ch.id}
                className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B0F17] p-4"
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm font-medium text-slate-900 dark:text-slate-100">{ch.title}</p>
                  {done && <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />}
                </div>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Hint filter: <code className="font-mono">{ch.filterHint}</code>
                </p>
                <div className="mt-3 flex gap-2">
                  <input
                    type="text"
                    value={answers[ch.id] || ''}
                    onChange={(e) => setAnswers((prev) => ({ ...prev, [ch.id]: e.target.value }))}
                    placeholder="Enter observed value..."
                    aria-label={ch.title}
                    className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#121826] px-2.5 py-1.5 font-mono text-xs text-slate-900 dark:text-slate-100 focus:border-sky-500 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => checkChallenge(ch)}
                    className="rounded-md bg-sky-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-sky-500 transition-colors shrink-0 cursor-pointer"
                  >
                    Verify
                  </button>
                </div>
                {fb === 'correct' && (
                  <p className="mt-2 text-xs text-emerald-600 dark:text-emerald-400">
                    Verified. Recorded in your offline progress.
                  </p>
                )}
                {fb === 'retry' && (
                  <p className="mt-2 text-xs text-rose-600 dark:text-rose-400">
                    Not quite — inspect the matching packet payload and try again.
                  </p>
                )}
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
