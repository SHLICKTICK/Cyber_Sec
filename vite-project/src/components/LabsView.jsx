import { Terminal, Radio, Globe, Network, ShieldAlert, Binary } from 'lucide-react'
import { TerminalLab } from './labs/TerminalLab.jsx'
import { PcapLab } from './labs/PcapLab.jsx'
import { HttpLab } from './labs/HttpLab.jsx'
import { CidrLab } from './labs/CidrLab.jsx'
import { CvssLab } from './labs/CvssLab.jsx'
import { BinaryLab } from './labs/BinaryLab.jsx'

const LAB_TABS = [
  { id: 'terminal', label: 'Linux Terminal', icon: Terminal },
  { id: 'pcap', label: 'Packet Inspector', icon: Radio },
  { id: 'http', label: 'HTTP Builder', icon: Globe },
  { id: 'cidr', label: 'CIDR Calculator', icon: Network },
  { id: 'cvss', label: 'CVSS v3.1', icon: ShieldAlert },
  { id: 'binary', label: 'Binary & YARA', icon: Binary },
]

export function LabsView({ activeLab, onSelectLab, completedMissions, onCompleteMission }) {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="max-w-2xl">
        <h1 className="font-display text-3xl font-bold tracking-tight text-slate-950 dark:text-white sm:text-4xl">
          Interactive Lab Workbench
        </h1>
        <p className="mt-2 text-base text-slate-600 dark:text-slate-400">
          Six self-contained cybersecurity simulators running entirely in browser memory—practice
          commands, packet filters, HTTP flaws, subnet math, CVSS scoring, and YARA rules offline.
        </p>
      </div>

      {/* Interactive Segmented Lab Selector */}
      <div
        role="tablist"
        aria-label="Cybersecurity lab tools"
        className="mt-7 flex flex-wrap gap-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-200/70 dark:bg-[#121826] p-1.5"
      >
        {LAB_TABS.map((tab) => {
          const Icon = tab.icon
          const active = activeLab === tab.id
          return (
            <button
              key={tab.id}
              role="tab"
              type="button"
              aria-selected={active}
              onClick={() => onSelectLab(tab.id)}
              className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                active
                  ? 'bg-white dark:bg-sky-600 text-slate-950 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Icon className="h-3.5 w-3.5 shrink-0" />
              <span>{tab.label}</span>
            </button>
          )
        })}
      </div>

      <div className="mt-8">
        {activeLab === 'terminal' && (
          <TerminalLab
            completedMissions={completedMissions}
            onCompleteMission={onCompleteMission}
          />
        )}
        {activeLab === 'pcap' && (
          <PcapLab
            completedMissions={completedMissions}
            onCompleteMission={onCompleteMission}
          />
        )}
        {activeLab === 'http' && <HttpLab />}
        {activeLab === 'cidr' && <CidrLab />}
        {activeLab === 'cvss' && <CvssLab />}
        {activeLab === 'binary' && <BinaryLab />}
      </div>
    </div>
  )
}
