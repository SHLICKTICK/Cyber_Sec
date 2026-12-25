import { useMemo, useState } from 'react'
import { Bookmark, Search, ArrowRight } from 'lucide-react'
import { TRACKS } from '../data/CurriculumData.js'

const GROUP_FILTERS = ['All', 'Foundation', 'Intermediate', 'Advanced', 'Bookmarked']

export function CurriculumView({ progress, onOpenTrack, onToggleBookmark }) {
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('All')

  const filteredTracks = useMemo(() => {
    const needle = query.trim().toLowerCase()
    return TRACKS.filter((track) => {
      if (filter === 'Bookmarked' && !progress.bookmarks.includes(track.id)) return false
      if (['Foundation', 'Intermediate', 'Advanced'].includes(filter) && track.difficulty !== filter) {
        return false
      }
      if (!needle) return true
      return `${track.title} ${track.category} ${track.summary} ${track.lessons.map((l) => l.title).join(' ')}`
        .toLowerCase()
        .includes(needle)
    })
  }, [query, filter, progress.bookmarks])

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="max-w-2xl">
        <h1 className="font-display text-3xl font-bold tracking-tight text-slate-950 dark:text-white sm:text-4xl">
          Cybersecurity Curriculum
        </h1>
        <p className="mt-3 text-base text-slate-600 dark:text-slate-400">
          Twelve progressive tracks covering Linux, scripting, networking, enumeration, web security,
          privilege escalation, packet analysis, reverse engineering, malware triage, incident
          response, vulnerability assessment, and cryptography.
        </p>
      </div>

      {/* Filter & Search Bar */}
      <div className="mt-8 flex flex-col gap-4 border-b border-slate-200 dark:border-slate-800 pb-6 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-200/70 dark:bg-[#121826] p-1 border border-slate-200 dark:border-slate-800">
          {GROUP_FILTERS.map((level) => (
            <button
              key={level}
              type="button"
              onClick={() => setFilter(level)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                filter === level
                  ? 'bg-white dark:bg-sky-600 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {level}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter topics, tools, or lessons..."
            aria-label="Filter curriculum tracks"
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#121826] py-2 pl-9 pr-3 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/20"
          />
        </div>
      </div>

      {/* Track List */}
      {filteredTracks.length === 0 ? (
        <div className="mt-12 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#121826] p-10 text-center">
          <p className="text-base font-medium text-slate-900 dark:text-white">
            No tracks match your filter.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('')
              setFilter('All')
            }}
            className="mt-3 text-sm font-medium text-sky-600 dark:text-sky-400 hover:underline cursor-pointer"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {filteredTracks.map((track) => {
            const doneCount = track.lessons.filter((l) =>
              progress.completedLessons.includes(l.id)
            ).length
            const pct = Math.round((doneCount / track.lessons.length) * 100)
            const isBookmarked = progress.bookmarks.includes(track.id)

            return (
              <div
                key={track.id}
                className="flex flex-col rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#121826] p-5 transition-colors hover:border-sky-500/70"
              >
                <div className="flex items-start justify-between gap-3">
                  <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                    {track.number}. {track.category} · {track.difficulty}
                  </p>
                  <button
                    type="button"
                    onClick={() => onToggleBookmark(track.id)}
                    aria-label={isBookmarked ? `Remove bookmark for ${track.title}` : `Bookmark ${track.title}`}
                    className={`rounded-md p-1 transition-colors cursor-pointer ${
                      isBookmarked
                        ? 'text-sky-600 dark:text-sky-400'
                        : 'text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
                    }`}
                  >
                    <Bookmark className="h-4 w-4" fill={isBookmarked ? 'currentColor' : 'none'} />
                  </button>
                </div>

                <h2 className="mt-2 font-display text-xl font-semibold text-slate-900 dark:text-white">
                  {track.title}
                </h2>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  {track.summary}
                </p>

                <div className="mt-5">
                  <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                    <span>
                      {doneCount} of {track.lessons.length} lessons · {track.estimatedMinutes} min
                    </span>
                    <span>{pct}%</span>
                  </div>
                  <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                    <div
                      className="h-full bg-sky-600 dark:bg-sky-400 transition-transform origin-left duration-200"
                      style={{ transform: `scaleX(${pct / 100})` }}
                    />
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onOpenTrack(track.id)}
                  className="mt-5 inline-flex items-center justify-between rounded-lg border border-slate-300 dark:border-slate-700 px-3.5 py-2 text-xs font-semibold text-slate-800 dark:text-slate-100 hover:border-sky-500 hover:text-sky-600 dark:hover:text-sky-400 transition-colors cursor-pointer"
                >
                  <span>{doneCount > 0 ? 'Continue Track' : 'Open Track'}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
