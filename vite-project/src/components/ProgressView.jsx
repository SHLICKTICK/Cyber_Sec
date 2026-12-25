import { useRef, useState } from 'react'
import { Download, Upload, RotateCcw, ChevronLeft, ChevronRight } from 'lucide-react'
import { TRACKS, FLASHCARDS } from '../data/CurriculumData.js'
import { TERMINAL_MISSIONS, PCAP_CHALLENGES } from '../data/LabData.js'
import { PwaInstallButton } from './PwaControls.jsx'

export function ProgressView({
  progress,
  onGradeFlashcard,
  onExportBackup,
  onImportBackup,
  onResetProgress,
  onOpenTrack,
}) {
  const [cardIdx, setCardIdx] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const [statusMessage, setStatusMessage] = useState('')
  const [confirmReset, setConfirmReset] = useState(false)
  const fileInputRef = useRef(null)

  const totalLessons = TRACKS.reduce((sum, t) => sum + t.lessons.length, 0)
  const doneLessons = progress.completedLessons.length
  const pct = totalLessons ? Math.round((doneLessons / totalLessons) * 100) : 0
  const totalMissions = TERMINAL_MISSIONS.length + PCAP_CHALLENGES.length
  const doneMissions = progress.completedMissions.length

  const currentCard = FLASHCARDS[cardIdx] || FLASHCARDS[0]
  const currentTrackName =
    TRACKS.find((t) => t.id === currentCard.trackId)?.title || 'Core Security'

  const handleGrade = (grade) => {
    onGradeFlashcard(currentCard.id, grade)
    setFlipped(false)
    setCardIdx((prev) => (prev + 1) % FLASHCARDS.length)
  }

  const handleFileImport = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      const ok = onImportBackup(String(reader.result || ''))
      setStatusMessage(
        ok ? 'Backup imported successfully.' : 'Invalid backup file. Choose a FieldSec JSON export.'
      )
      setTimeout(() => setStatusMessage(''), 4000)
    }
    reader.readAsText(file)
    e.target.value = ''
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-slate-950 dark:text-white sm:text-4xl">
            Progress & Active Recall
          </h1>
          <p className="mt-2 text-base text-slate-600 dark:text-slate-400">
            All scores, bookmarks, notes, and flashcard reviews stay stored privately on your device.
          </p>
        </div>
        <PwaInstallButton />
      </div>

      {/* Overview Stats */}
      <div className="mt-8 grid grid-cols-2 gap-4 border-y border-slate-200 dark:border-slate-800 py-6 lg:grid-cols-4">
        <div>
          <p className="text-xs text-slate-500 dark:text-slate-400">Overall Completion</p>
          <p className="mt-1 font-display text-3xl font-bold text-slate-900 dark:text-white tabular-nums">
            {pct}%
          </p>
        </div>
        <div>
          <p className="text-xs text-slate-500 dark:text-slate-400">Lessons Finished</p>
          <p className="mt-1 font-display text-3xl font-bold text-slate-900 dark:text-white tabular-nums">
            {doneLessons} / {totalLessons}
          </p>
        </div>
        <div>
          <p className="text-xs text-slate-500 dark:text-slate-400">Lab Missions</p>
          <p className="mt-1 font-display text-3xl font-bold text-slate-900 dark:text-white tabular-nums">
            {doneMissions} / {totalMissions}
          </p>
        </div>
        <div>
          <p className="text-xs text-slate-500 dark:text-slate-400">Cards Reviewed</p>
          <p className="mt-1 font-display text-3xl font-bold text-slate-900 dark:text-white tabular-nums">
            {Object.keys(progress.flashcardStats).length} / {FLASHCARDS.length}
          </p>
        </div>
      </div>

      <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Active Recall Flashcard Deck */}
        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#121826] p-6 lg:col-span-7">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-white">
                Flashcard Review Deck
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                Card {cardIdx + 1} of {FLASHCARDS.length} · {currentTrackName}
              </p>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                aria-label="Previous flashcard"
                onClick={() => {
                  setFlipped(false)
                  setCardIdx((prev) => (prev - 1 + FLASHCARDS.length) % FLASHCARDS.length)
                }}
                className="rounded-lg border border-slate-300 dark:border-slate-700 p-2 text-slate-600 dark:text-slate-300 hover:border-sky-500 cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                aria-label="Next flashcard"
                onClick={() => {
                  setFlipped(false)
                  setCardIdx((prev) => (prev + 1) % FLASHCARDS.length)
                }}
                className="rounded-lg border border-slate-300 dark:border-slate-700 p-2 text-slate-600 dark:text-slate-300 hover:border-sky-500 cursor-pointer"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setFlipped((prev) => !prev)}
            className="mt-5 flex min-h-[190px] w-full flex-col items-center justify-center rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B0F17] p-6 text-center transition-colors hover:border-sky-500 cursor-pointer"
          >
            <p className="text-xs font-medium text-sky-600 dark:text-sky-400">
              {flipped ? 'Answer' : 'Question'} (click to flip)
            </p>
            <p className="mt-3 max-w-xl font-display text-lg font-medium leading-relaxed text-slate-900 dark:text-slate-100">
              {flipped ? currentCard.back : currentCard.front}
            </p>
          </button>

          <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={() => handleGrade('review')}
              className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-4 py-2 text-xs font-semibold text-rose-700 dark:text-rose-300 hover:bg-rose-500/20 cursor-pointer"
            >
              Review Again
            </button>
            <button
              type="button"
              onClick={() => handleGrade('good')}
              className="rounded-lg border border-sky-500/40 bg-sky-500/10 px-4 py-2 text-xs font-semibold text-sky-700 dark:text-sky-300 hover:bg-sky-500/20 cursor-pointer"
            >
              Good
            </button>
            <button
              type="button"
              onClick={() => handleGrade('easy')}
              className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-4 py-2 text-xs font-semibold text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/20 cursor-pointer"
            >
              Confident
            </button>
          </div>
        </section>

        {/* Local Backup Controls */}
        <aside className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#121826] p-6 lg:col-span-5">
          <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-white">
            Offline Data & Backups
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            Export your completed lessons, lab missions, notes, and flashcard history as a portable
            JSON file to back up or transfer between browsers.
          </p>

          <div className="mt-6 flex flex-col gap-3">
            <button
              type="button"
              onClick={onExportBackup}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-sky-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-sky-500 transition-colors cursor-pointer"
            >
              <Download className="h-4 w-4" />
              <span>Export Progress JSON</span>
            </button>

            <input
              ref={fileInputRef}
              type="file"
              accept="application/json"
              onChange={handleFileImport}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0B0F17] px-4 py-2.5 text-sm font-medium text-slate-800 dark:text-slate-200 hover:border-sky-500 transition-colors cursor-pointer"
            >
              <Upload className="h-4 w-4" />
              <span>Import Backup JSON</span>
            </button>

            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="mt-2 inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 px-4 py-2 text-xs font-medium text-slate-600 dark:text-slate-400 hover:border-rose-500 hover:text-rose-600 dark:hover:text-rose-400 transition-colors cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset Local Progress</span>
              </button>
            ) : (
              <div className="mt-2 rounded-lg border border-rose-500/40 bg-rose-500/10 p-3 text-center">
                <p className="text-xs text-rose-700 dark:text-rose-300">
                  Clear all saved lessons, notes, and quiz scores on this device?
                </p>
                <div className="mt-3 flex justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onResetProgress()
                      setConfirmReset(false)
                      setStatusMessage('Local progress cleared.')
                      setTimeout(() => setStatusMessage(''), 3000)
                    }}
                    className="rounded-md bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white cursor-pointer"
                  >
                    Confirm Reset
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="rounded-md border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}

            {statusMessage && (
              <p className="text-xs font-medium text-sky-600 dark:text-sky-400">{statusMessage}</p>
            )}
          </div>
        </aside>
      </div>

      {/* Per-Track Breakdown */}
      <section className="mt-10 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#121826] p-6">
        <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-white">
          Track Mastery Breakdown
        </h2>
        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {TRACKS.map((track) => {
            const done = track.lessons.filter((l) =>
              progress.completedLessons.includes(l.id)
            ).length
            const ratio = track.lessons.length ? done / track.lessons.length : 0
            return (
              <button
                key={track.id}
                type="button"
                onClick={() => onOpenTrack(track.id)}
                className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B0F17] p-4 text-left hover:border-sky-500 transition-colors cursor-pointer"
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-medium text-slate-900 dark:text-slate-100 truncate">
                    {track.number}. {track.title}
                  </span>
                  <span className="text-slate-500 dark:text-slate-400 tabular-nums shrink-0">
                    {done}/{track.lessons.length}
                  </span>
                </div>
                <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                  <div
                    className="h-full bg-sky-600 dark:bg-sky-400 origin-left"
                    style={{ transform: `scaleX(${ratio})` }}
                  />
                </div>
              </button>
            )
          })}
        </div>
      </section>
    </div>
  )
}
