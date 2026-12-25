import { useRef, useState, useEffect } from 'react'
import { CheckCircle2, RotateCcw } from 'lucide-react'
import { TERMINAL_MISSIONS } from '../../data/LabData.js'
import { executeTerminalCommand } from '../../utils/TerminalEngine.js'

const QUICK_COMMANDS = [
  'ls -la',
  'cat notes.txt',
  'grep "Failed password" /var/log/auth.log',
  'find / -perm -4000',
  'sudo -l',
  'nmap -sV 10.10.20.14',
  'curl -I http://10.10.20.14',
  'strings suspicious.bin',
  'sha256sum suspicious.bin',
]

export function TerminalLab({ completedMissions, onCompleteMission }) {
  const [cwd, setCwd] = useState('/home/analyst')
  const [input, setInput] = useState('')
  const [cmdHistory, setCmdHistory] = useState([])
  const [historyIndex, setHistoryIndex] = useState(-1)
  const [lines, setLines] = useState([
    {
      type: 'system',
      text: 'FieldSec Offline Linux & Enumeration Sandbox. Type "help" for supported commands.',
    },
  ])
  const endRef = useRef(null)

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [lines])

  const runCommand = (raw) => {
    const cmd = raw.trim()
    if (!cmd) return
    const result = executeTerminalCommand(cmd, cwd)

    TERMINAL_MISSIONS.forEach((m) => {
      if (m.check(cmd)) {
        onCompleteMission(m.id)
      }
    })

    setCmdHistory((prev) => [cmd, ...prev])
    setHistoryIndex(-1)
    setCwd(result.nextCwd)
    if (result.clear) {
      setLines([])
    } else {
      setLines((prev) => [
        ...prev,
        { type: 'prompt', cwd, text: cmd },
        ...(result.output ? [{ type: 'output', text: result.output }] : []),
      ])
    }
    setInput('')
  }

  const handleKeyDown = (e) => {
    if (e.key === 'ArrowUp') {
      e.preventDefault()
      if (cmdHistory.length > 0 && historyIndex < cmdHistory.length - 1) {
        const nextIdx = historyIndex + 1
        setHistoryIndex(nextIdx)
        setInput(cmdHistory[nextIdx])
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault()
      if (historyIndex > 0) {
        const nextIdx = historyIndex - 1
        setHistoryIndex(nextIdx)
        setInput(cmdHistory[nextIdx])
      } else {
        setHistoryIndex(-1)
        setInput('')
      }
    }
  }

  const handleReset = () => {
    setCwd('/home/analyst')
    setLines([
      {
        type: 'system',
        text: 'Session reset. Type "help" or click a quick command below.',
      },
    ])
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Terminal Stage */}
      <div className="flex flex-col lg:col-span-8">
        <div className="overflow-hidden rounded-xl border border-slate-700 bg-[#070B12] text-slate-100">
          <div className="flex items-center justify-between border-b border-slate-800 px-4 py-2.5">
            <p className="font-mono text-xs text-slate-300 truncate">
              analyst@fieldsec-lab01:{cwd === '/home/analyst' ? '~' : cwd}
            </p>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-white transition-colors cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset</span>
            </button>
          </div>

          <div className="thin-scroll h-[380px] overflow-y-auto p-4 font-mono text-xs leading-6 sm:text-[13px]">
            {lines.map((line, idx) => {
              if (line.type === 'system') {
                return (
                  <p key={idx} className="mb-2 text-sky-400">
                    {line.text}
                  </p>
                )
              }
              if (line.type === 'prompt') {
                const shortCwd = line.cwd === '/home/analyst' ? '~' : line.cwd
                return (
                  <p key={idx} className="mt-2 text-slate-100">
                    <span className="text-emerald-400">analyst@fieldsec</span>:
                    <span className="text-sky-400">{shortCwd}</span>$ {line.text}
                  </p>
                )
              }
              return (
                <pre key={idx} className="whitespace-pre-wrap break-words text-slate-300">
                  {line.text}
                </pre>
              )
            })}
            <div ref={endRef} />
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault()
              runCommand(input)
            }}
            className="flex items-center gap-2 border-t border-slate-800 bg-[#0B101A] px-4 py-3"
          >
            <span className="font-mono text-xs text-emerald-400 shrink-0">$</span>
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Enter command (e.g., ls -la, nmap -sV 10.10.20.14)..."
              aria-label="Terminal command input"
              className="w-full bg-transparent font-mono text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none sm:text-sm"
            />
            <button
              type="submit"
              className="rounded-md bg-sky-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-sky-500 transition-colors shrink-0 cursor-pointer"
            >
              Run
            </button>
          </form>
        </div>

        <div className="mt-4">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Quick commands</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {QUICK_COMMANDS.map((cmd) => (
              <button
                key={cmd}
                type="button"
                onClick={() => runCommand(cmd)}
                className="rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#121826] px-2.5 py-1 font-mono text-[11px] text-slate-700 dark:text-slate-300 hover:border-sky-500 hover:text-sky-600 dark:hover:text-sky-400 transition-colors cursor-pointer"
              >
                {cmd}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Mission Deck */}
      <aside className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#121826] p-5 lg:col-span-4">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
            Guided Missions
          </h3>
          <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            {TERMINAL_MISSIONS.filter((m) => completedMissions.includes(m.id)).length} /{' '}
            {TERMINAL_MISSIONS.length}
          </span>
        </div>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          Run the right triage commands to automatically verify each objective.
        </p>

        <div className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
          {TERMINAL_MISSIONS.map((m) => {
            const done = completedMissions.includes(m.id)
            return (
              <div key={m.id} className="py-3">
                <div className="flex items-start gap-2.5">
                  <CheckCircle2
                    className={`mt-0.5 h-4 w-4 shrink-0 ${
                      done ? 'text-emerald-500' : 'text-slate-300 dark:text-slate-700'
                    }`}
                  />
                  <div>
                    <p
                      className={`text-sm font-medium ${
                        done
                          ? 'text-emerald-700 dark:text-emerald-300'
                          : 'text-slate-800 dark:text-slate-200'
                      }`}
                    >
                      {m.title}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{m.hint}</p>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </aside>
    </div>
  )
}
