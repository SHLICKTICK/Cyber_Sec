import { useMemo, useState } from 'react'
import { calculateSubnet } from '../../utils/SecurityCalculators.js'

const SUBNET_PRESETS = [
  { label: '10.10.20.14/24', ip: '10.10.20.14', prefix: 24 },
  { label: '192.168.10.70/26', ip: '192.168.10.70', prefix: 26 },
  { label: '172.16.4.12/28', ip: '172.16.4.12', prefix: 28 },
  { label: '10.0.0.1/30', ip: '10.0.0.1', prefix: 30 },
]

export function CidrLab() {
  const [ipInput, setIpInput] = useState('10.10.20.14')
  const [prefix, setPrefix] = useState(26)

  const info = useMemo(() => calculateSubnet(ipInput, prefix), [ipInput, prefix])

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#121826] p-6">
        <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
            <div>
              <label htmlFor="cidr-ip" className="block text-xs font-medium text-slate-600 dark:text-slate-400">
                IPv4 Address
              </label>
              <input
                id="cidr-ip"
                type="text"
                value={ipInput}
                onChange={(e) => setIpInput(e.target.value)}
                className="mt-1.5 w-48 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0B0F17] px-3 py-2 font-mono text-sm text-slate-900 dark:text-slate-100 focus:border-sky-500 focus:outline-none"
              />
            </div>

            <div className="w-64">
              <div className="flex items-center justify-between text-xs font-medium text-slate-600 dark:text-slate-400">
                <label htmlFor="cidr-prefix">CIDR Prefix Length</label>
                <span className="font-mono text-sky-600 dark:text-sky-400 tabular-nums">/{prefix}</span>
              </div>
              <input
                id="cidr-prefix"
                type="range"
                min={8}
                max={30}
                value={prefix}
                onChange={(e) => setPrefix(Number(e.target.value))}
                className="mt-2.5 w-full accent-sky-600 cursor-pointer"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {SUBNET_PRESETS.map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => {
                  setIpInput(p.ip)
                  setPrefix(p.prefix)
                }}
                className="rounded-md border border-slate-300 dark:border-slate-700 px-2.5 py-1.5 font-mono text-[11px] text-slate-700 dark:text-slate-300 hover:border-sky-500 cursor-pointer"
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        {!info ? (
          <p className="mt-6 text-sm text-rose-600 dark:text-rose-400">
            Enter a valid dotted-decimal IPv4 address (for example, 10.10.20.14).
          </p>
        ) : (
          <>
            <div className="mt-8 grid grid-cols-2 gap-4 border-y border-slate-200 dark:border-slate-800 py-6 md:grid-cols-4">
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">Network Address</p>
                <p className="mt-1 font-mono text-base font-semibold text-slate-900 dark:text-white tabular-nums">
                  {info.network}/{info.prefix}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">Subnet Mask</p>
                <p className="mt-1 font-mono text-base font-semibold text-slate-900 dark:text-white tabular-nums">
                  {info.mask}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">Broadcast Address</p>
                <p className="mt-1 font-mono text-base font-semibold text-slate-900 dark:text-white tabular-nums">
                  {info.broadcast}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">Usable Hosts</p>
                <p className="mt-1 font-mono text-base font-semibold text-sky-600 dark:text-sky-400 tabular-nums">
                  {info.usableHosts.toLocaleString()}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">First Usable IP</p>
                <p className="mt-1 font-mono text-sm text-slate-800 dark:text-slate-200 tabular-nums">
                  {info.firstUsable}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">Last Usable IP</p>
                <p className="mt-1 font-mono text-sm text-slate-800 dark:text-slate-200 tabular-nums">
                  {info.lastUsable}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">Wildcard Mask</p>
                <p className="mt-1 font-mono text-sm text-slate-800 dark:text-slate-200 tabular-nums">
                  {info.wildcard}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">Address Classification</p>
                <p className="mt-1 text-sm font-medium text-slate-800 dark:text-slate-200">
                  {info.ipClass}
                </p>
              </div>
            </div>

            {/* 32-bit Binary Split Visualizer */}
            <div className="mt-6">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <p className="font-semibold text-slate-700 dark:text-slate-300">
                  32-Bit Network / Host Boundary
                </p>
                <p className="text-slate-500 dark:text-slate-400 tabular-nums">
                  {prefix} network bits · {32 - prefix} host bits
                </p>
              </div>

              <div className="mt-3 grid grid-cols-4 gap-3 font-mono text-xs">
                {[0, 8, 16, 24].map((start) => {
                  const octetBits = info.binaryIp.slice(start, start + 8).split('')
                  return (
                    <div
                      key={start}
                      className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B0F17] p-3"
                    >
                      <p className="text-[10px] text-slate-500 dark:text-slate-400">
                        Octet {start / 8 + 1} ({info.ip.split('.')[start / 8]})
                      </p>
                      <div className="mt-2 flex flex-wrap gap-0.5">
                        {octetBits.map((bit, bIdx) => {
                          const globalIdx = start + bIdx
                          const isNetworkBit = globalIdx < prefix
                          return (
                            <span
                              key={globalIdx}
                              className={`inline-flex h-6 w-5 items-center justify-center rounded text-[11px] font-semibold tabular-nums ${
                                isNetworkBit
                                  ? 'bg-sky-600/20 text-sky-700 dark:text-sky-300'
                                  : 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                              }`}
                            >
                              {bit}
                            </span>
                          )
                        })}
                      </div>
                    </div>
                  )
                })}
              </div>
              <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
                Blue bits identify the fixed network prefix; green bits identify assignable host
                addresses inside the subnet.
              </p>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
