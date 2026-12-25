import { ArrowRight, BookOpen, Terminal, FileCode2, ShieldCheck } from 'lucide-react'
import { TRACKS } from '../data/CurriculumData.js'
import { TERMINAL_MISSIONS, PCAP_CHALLENGES } from '../data/LabData.js'
import { MEDIA_ASSETS } from '../utils/MediaAssets.js'
import { PwaInstallButton } from './PwaControls.jsx'

const LAB_SHOWCASES = [
  {
    id: 'terminal',
    title: 'Linux & Enumeration Terminal',
    meta: 'Sandbox · 6 Missions',
    description: 'Practice ls -la, grep, find -perm -4000, sudo -l, nmap, curl, and static binary triage.',
    icon: Terminal,
  },
  {
    id: 'pcap',
    title: 'Packet & Traffic Inspector',
    meta: 'Detection · 14 Frames',
    description: 'Filter SYN scans, DNS exfiltration, plaintext HTTP logins, ARP spoofing, and TLS beacons.',
    icon: ShieldCheck,
  },
  {
    id: 'http',
    title: 'HTTP Request Workbench',
    meta: 'Web Security · Offline API',
    description: 'Craft requests to inspect 401/403 controls, IDOR exposure, SQL injection, and reflected XSS.',
    icon: FileCode2,
  },
  {
    id: 'binary',
    title: 'Binary & YARA Triage',
    meta: 'Analysis · Live Matcher',
    description: 'Examine ELF section entropy, risky imports, x86-64 assembly, and test custom YARA rules.',
    icon: BookOpen,
  },
]

export function HomeView({ progress, onOpenTrack, onOpenLab, onNavigate }) {
  const totalLessons = TRACKS.reduce((sum, t) => sum + t.lessons.length, 0)
  const completedLessons = progress.completedLessons.length
  const totalMissions = TERMINAL_MISSIONS.length + PCAP_CHALLENGES.length
  const completedMissions = progress.completedMissions.length
  const lastTrack = TRACKS.find((t) => t.id === progress.lastTrackId) || TRACKS[0]
  const featuredTracks = [TRACKS[0], TRACKS[3], TRACKS[6], TRACKS[8]]

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      {/* Split Hero with Balanced Visual Anchor */}
      <section className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12">
        <div className="flex flex-col justify-center lg:col-span-6 lg:pr-4">
          <p className="text-xs font-medium text-slate-600 dark:text-slate-400">
            Offline Cybersecurity Academy · 12 Core Tracks · 6 Interactive Labs
          </p>
          <h1 className="mt-4 font-display text-4xl font-bold tracking-tight text-slate-950 dark:text-white sm:text-5xl">
            Learn practical security completely offline.
          </h1>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600 dark:text-slate-300">
            Structured field lessons paired with sandboxed Linux, networking, web request, packet
            analysis, reverse engineering, malware triage, and CVSS workbenches cached right in
            your browser.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onOpenTrack(lastTrack.id)}
              className="inline-flex items-center gap-2 rounded-lg bg-sky-600 px-5 py-3 text-sm font-semibold text-white hover:bg-sky-500 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>{completedLessons > 0 ? `Continue ${lastTrack.title}` : 'Start Track 01'}</span>
              <ArrowRight className="w-4 h-4 shrink-0" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('labs')}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#121826] px-5 py-3 text-sm font-medium text-slate-800 dark:text-slate-100 hover:border-sky-500 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Open Lab Workbench</span>
            </button>
            <PwaInstallButton />
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="relative h-64 overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-900 sm:h-80 lg:h-full lg:min-h-[340px]">
            <img
              src={MEDIA_ASSETS.hero}
              alt="Minimalist dark slate cybersecurity analyst desk displaying network topology diagrams"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0B0F17]/80 via-[#0B0F17]/15 to-transparent" />
            <div className="absolute bottom-4 left-5 right-5 flex items-end justify-between gap-4 text-slate-100">
              <div>
                <p className="text-xs text-slate-300">Works without internet</p>
                <p className="mt-0.5 font-display text-base font-semibold">
                  Service-worker cached lessons, assets, and simulators
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Full-Width 4-Column Summary Strip */}
      <section className="mt-10 grid grid-cols-2 gap-4 border-y border-slate-200 dark:border-slate-800 py-6 lg:grid-cols-4 lg:gap-8">
        <div>
          <p className="text-xs text-slate-500 dark:text-slate-400">Core Curriculum</p>
          <p className="mt-1 font-display text-2xl font-semibold text-slate-900 dark:text-white tabular-nums">
            {TRACKS.length} Tracks
          </p>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">Systems to Incident Response</p>
        </div>
        <div>
          <p className="text-xs text-slate-500 dark:text-slate-400">Lessons Completed</p>
          <p className="mt-1 font-display text-2xl font-semibold text-slate-900 dark:text-white tabular-nums">
            {completedLessons} / {totalLessons}
          </p>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">Saved locally on device</p>
        </div>
        <div>
          <p className="text-xs text-slate-500 dark:text-slate-400">Lab Missions</p>
          <p className="mt-1 font-display text-2xl font-semibold text-slate-900 dark:text-white tabular-nums">
            {completedMissions} / {totalMissions}
          </p>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">Terminal & PCAP checks</p>
        </div>
        <div>
          <p className="text-xs text-slate-500 dark:text-slate-400">Active Recall</p>
          <p className="mt-1 font-display text-2xl font-semibold text-slate-900 dark:text-white tabular-nums">
            {Object.keys(progress.flashcardStats).length} / 21
          </p>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">Flashcards reviewed</p>
        </div>
      </section>

      {/* Featured Domains */}
      <section className="mt-14">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-semibold text-slate-900 dark:text-white sm:text-3xl">
              Featured Learning Tracks
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Move cleanly from Linux basics and packet capture triage into reverse engineering and malware defense.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('curriculum')}
            className="text-sm font-medium text-sky-600 dark:text-sky-400 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
          >
            View all 12 tracks
          </button>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
          {featuredTracks.map((track) => {
            const doneCount = track.lessons.filter((l) =>
              progress.completedLessons.includes(l.id)
            ).length
            return (
              <button
                key={track.id}
                type="button"
                onClick={() => onOpenTrack(track.id)}
                className="group flex flex-col overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#121826] text-left transition-colors hover:border-sky-500/70 cursor-pointer"
              >
                <div className="relative h-36 w-full overflow-hidden bg-slate-900">
                  <img
                    src={MEDIA_ASSETS[track.imageKey] || MEDIA_ASSETS.hero}
                    alt={`${track.title} visual illustration`}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0B0F17]/75 to-transparent" />
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                    {track.number}. {track.category} · {track.difficulty}
                  </p>
                  <h3 className="mt-2 font-display text-lg font-semibold text-slate-900 dark:text-white group-hover:text-sky-600 dark:group-hover:text-sky-400 transition-colors">
                    {track.title}
                  </h3>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                    {track.summary}
                  </p>
                  <p className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                    {doneCount}/{track.lessons.length} lessons · {track.estimatedMinutes} min
                  </p>
                </div>
              </button>
            )
          })}
        </div>
      </section>

      {/* Interactive Labs Strip */}
      <section className="mt-16">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-semibold text-slate-900 dark:text-white sm:text-3xl">
              Interactive Offline Labs
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Hands-on simulators running purely in client memory—no cloud VMs, no external servers required.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('labs')}
            className="text-sm font-medium text-sky-600 dark:text-sky-400 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
          >
            All 6 lab tools
          </button>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
          {LAB_SHOWCASES.map((lab) => {
            const Icon = lab.icon
            return (
              <button
                key={lab.id}
                type="button"
                onClick={() => onOpenLab(lab.id)}
                className="flex items-start gap-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#121826] p-5 text-left hover:border-sky-500/70 transition-colors cursor-pointer"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B0F17] text-sky-600 dark:text-sky-400">
                  <Icon className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs text-slate-500 dark:text-slate-400">{lab.meta}</p>
                  <h3 className="mt-1 font-display text-lg font-semibold text-slate-900 dark:text-white">
                    {lab.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                    {lab.description}
                  </p>
                </div>
              </button>
            )
          })}
        </div>
      </section>
    </div>
  )
}
