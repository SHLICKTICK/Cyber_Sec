import { useState } from 'react'
import { ArrowLeft, Bookmark, Check, Copy, Terminal, CheckCircle2, AlertCircle } from 'lucide-react'

const LAB_LABELS = {
  terminal: 'Launch Linux & Enum Terminal',
  pcap: 'Launch Packet Inspector Lab',
  http: 'Launch HTTP Request Workbench',
  cidr: 'Launch CIDR Subnet Calculator',
  cvss: 'Launch CVSS v3.1 Scorer',
  binary: 'Launch Binary & YARA Workbench',
}

export function TrackView({
  track,
  progress,
  onBack,
  onOpenLab,
  onToggleLesson,
  onRecordQuiz,
  onToggleBookmark,
  onSaveNote,
}) {
  const [activeLessonIdx, setActiveLessonIdx] = useState(0)
  const [selectedAnswers, setSelectedAnswers] = useState({})
  const [submittedQuizzes, setSubmittedQuizzes] = useState({})
  const [copiedKey, setCopiedKey] = useState(null)

  const lesson = track.lessons[activeLessonIdx] || track.lessons[0]
  const isCompleted = progress.completedLessons.includes(lesson.id)
  const isBookmarked = progress.bookmarks.includes(track.id)
  const noteValue = progress.notes[track.id] || ''
  const quizSubmitted = submittedQuizzes[lesson.id]
  const savedScore = progress.quizScores[lesson.id]

  const handleCopy = (text, key) => {
    navigator.clipboard?.writeText(text).catch(() => {})
    setCopiedKey(key)
    setTimeout(() => setCopiedKey(null), 1500)
  }

  const handleSubmitQuiz = () => {
    const questions = lesson.quiz || []
    let correct = 0
    questions.forEach((q, idx) => {
      if (selectedAnswers[`${lesson.id}-${idx}`] === q.answer) correct += 1
    })
    onRecordQuiz(lesson.id, correct, questions.length)
    setSubmittedQuizzes((prev) => ({ ...prev, [lesson.id]: true }))
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-6">
        <div>
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Curriculum</span>
          </button>
          <p className="mt-3 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            {track.number}. {track.category} · {track.difficulty} · {track.estimatedMinutes} min
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold text-slate-950 dark:text-white">
            {track.title}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => onToggleBookmark(track.id)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#121826] px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-sky-500 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Bookmark className="h-3.5 w-3.5" fill={isBookmarked ? 'currentColor' : 'none'} />
            <span>{isBookmarked ? 'Bookmarked' : 'Bookmark'}</span>
          </button>
          <button
            type="button"
            onClick={() => onOpenLab(track.labId)}
            className="inline-flex items-center gap-2 rounded-lg bg-sky-600 px-4 py-2 text-xs font-semibold text-white hover:bg-sky-500 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Terminal className="h-3.5 w-3.5" />
            <span>{LAB_LABELS[track.labId] || 'Open Lab'}</span>
          </button>
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left Sidebar: Lessons + Notes */}
        <aside className="space-y-6 lg:col-span-4">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#121826] p-4">
            <h2 className="px-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
              Lessons in this track
            </h2>
            <div className="mt-2 space-y-1">
              {track.lessons.map((item, idx) => {
                const done = progress.completedLessons.includes(item.id)
                const active = idx === activeLessonIdx
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveLessonIdx(idx)}
                    className={`flex w-full items-start gap-3 rounded-lg px-3 py-2.5 text-left transition-colors cursor-pointer ${
                      active
                        ? 'bg-sky-500/10 text-sky-700 dark:text-sky-300'
                        : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/60'
                    }`}
                  >
                    <span className="mt-0.5 text-xs font-mono tabular-nums text-slate-400">
                      {done ? 'OK' : `0${idx + 1}`}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium leading-snug">{item.title}</p>
                      <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                        {item.minutes} min{done ? ' · Completed' : ''}
                      </p>
                    </div>
                  </button>
                )
              })}
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#121826] p-4">
            <h2 className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Learning Objectives
            </h2>
            <ul className="mt-3 space-y-2 text-sm text-slate-600 dark:text-slate-300">
              {track.objectives.map((obj) => (
                <li key={obj} className="leading-relaxed">
                  · {obj}
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#121826] p-4">
            <label
              htmlFor={`notes-${track.id}`}
              className="block text-xs font-semibold text-slate-500 dark:text-slate-400"
            >
              Personal Field Notes (saved offline)
            </label>
            <textarea
              id={`notes-${track.id}`}
              rows={5}
              value={noteValue}
              onChange={(e) => onSaveNote(track.id, e.target.value)}
              placeholder="Jot down commands, IOCs, or questions to revisit..."
              className="mt-2.5 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0B0F17] p-3 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:border-sky-500 focus:outline-none"
            />
          </div>
        </aside>

        {/* Main Lesson Content */}
        <article className="space-y-8 lg:col-span-8">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#121826] p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-5">
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                  Lesson 0{activeLessonIdx + 1} · {lesson.minutes} min read
                </p>
                <h2 className="mt-1 font-display text-2xl font-semibold text-slate-950 dark:text-white">
                  {lesson.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onToggleLesson(lesson.id)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isCompleted
                    ? 'bg-emerald-600/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30'
                    : 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 hover:opacity-90'
                }`}
              >
                <Check className="h-3.5 w-3.5" />
                <span>{isCompleted ? 'Completed' : 'Mark Complete'}</span>
              </button>
            </div>

            <p className="mt-5 max-w-[70ch] text-base leading-relaxed text-slate-700 dark:text-slate-300">
              {lesson.overview}
            </p>

            <div className="mt-7 space-y-7">
              {lesson.sections.map((section, sIdx) => (
                <div key={section.heading} className="space-y-3">
                  <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                    {section.heading}
                  </h3>
                  {section.body && (
                    <p className="max-w-[70ch] text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                      {section.body}
                    </p>
                  )}
                  {section.bullets && (
                    <ul className="space-y-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                      {section.bullets.map((bullet) => (
                        <li key={bullet} className="pl-3">
                          · {bullet}
                        </li>
                      ))}
                    </ul>
                  )}
                  {section.code && (
                    <div className="overflow-hidden rounded-lg border border-slate-200 dark:border-slate-700/80 bg-slate-950">
                      <div className="flex items-center justify-between border-b border-slate-800 px-3.5 py-2 text-xs text-slate-400">
                        <span className="font-mono">{section.language || 'code'}</span>
                        <button
                          type="button"
                          onClick={() => handleCopy(section.code, `${lesson.id}-${sIdx}`)}
                          className="inline-flex items-center gap-1 text-slate-300 hover:text-white cursor-pointer"
                        >
                          {copiedKey === `${lesson.id}-${sIdx}` ? (
                            <>
                              <Check className="h-3.5 w-3.5 text-emerald-400" />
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
                      <pre className="thin-scroll overflow-x-auto p-4 text-xs leading-6 text-slate-100 sm:text-sm">
                        <code>{section.code}</code>
                      </pre>
                    </div>
                  )}
                </div>
              ))}
            </div>

            {lesson.defenseTip && (
              <div className="mt-8 rounded-lg border border-sky-500/25 bg-sky-500/5 p-4">
                <p className="text-xs font-semibold text-sky-700 dark:text-sky-300">
                  Defensive Takeaway
                </p>
                <p className="mt-1 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                  {lesson.defenseTip}
                </p>
              </div>
            )}
          </div>

          {/* Knowledge Check Quiz */}
          {lesson.quiz && lesson.quiz.length > 0 && (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#121826] p-6 sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="font-display text-xl font-semibold text-slate-900 dark:text-white">
                  Knowledge Check
                </h3>
                {savedScore && (
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400 tabular-nums">
                    Best saved: {savedScore.correct} / {savedScore.total}
                  </p>
                )}
              </div>

              <div className="mt-5 space-y-6">
                {lesson.quiz.map((q, qIdx) => {
                  const key = `${lesson.id}-${qIdx}`
                  const picked = selectedAnswers[key]
                  return (
                    <div key={q.question} className="space-y-3">
                      <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                        {qIdx + 1}. {q.question}
                      </p>
                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                        {q.options.map((opt, optIdx) => {
                          const isSelected = picked === optIdx
                          const isRight = optIdx === q.answer
                          let style =
                            'border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0B0F17] text-slate-800 dark:text-slate-200 hover:border-sky-500'
                          if (quizSubmitted) {
                            if (isRight) {
                              style =
                                'border-emerald-500 bg-emerald-500/10 text-emerald-800 dark:text-emerald-200'
                            } else if (isSelected && !isRight) {
                              style = 'border-rose-500 bg-rose-500/10 text-rose-800 dark:text-rose-200'
                            }
                          } else if (isSelected) {
                            style = 'border-sky-500 bg-sky-500/10 text-sky-900 dark:text-sky-100'
                          }
                          return (
                            <button
                              key={opt}
                              type="button"
                              onClick={() =>
                                setSelectedAnswers((prev) => ({ ...prev, [key]: optIdx }))
                              }
                              className={`rounded-lg border px-3.5 py-2.5 text-left text-sm transition-colors cursor-pointer ${style}`}
                            >
                              {opt}
                            </button>
                          )
                        })}
                      </div>
                      {quizSubmitted && (
                        <p className="flex items-start gap-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                          {picked === q.answer ? (
                            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                          ) : (
                            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-500" />
                          )}
                          <span>
                            <strong>{picked === q.answer ? 'Correct.' : 'Review:'}</strong>{' '}
                            {q.explanation}
                          </span>
                        </p>
                      )}
                    </div>
                  )
                })}
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 dark:border-slate-800 pt-5">
                <button
                  type="button"
                  onClick={handleSubmitQuiz}
                  className="rounded-lg bg-sky-600 px-4 py-2 text-xs font-semibold text-white hover:bg-sky-500 transition-colors cursor-pointer"
                >
                  Check Answers
                </button>
                {activeLessonIdx < track.lessons.length - 1 && (
                  <button
                    type="button"
                    onClick={() => setActiveLessonIdx((prev) => prev + 1)}
                    className="text-xs font-medium text-sky-600 dark:text-sky-400 hover:underline cursor-pointer"
                  >
                    Next Lesson
                  </button>
                )}
              </div>
            </div>
          )}
        </article>
      </div>
    </div>
  )
}
