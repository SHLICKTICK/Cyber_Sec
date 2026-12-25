import { useState, useEffect, useCallback } from 'react'

const STORAGE_KEY = 'fieldsec_offline_state_v1'

const DEFAULT_STATE = {
  completedLessons: [],
  quizScores: {},
  completedMissions: [],
  bookmarks: [],
  notes: {},
  flashcardStats: {},
  lastTrackId: 'linux-fundamentals',
  theme: 'dark',
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return DEFAULT_STATE
    const parsed = JSON.parse(raw)
    return { ...DEFAULT_STATE, ...parsed }
  } catch {
    return DEFAULT_STATE
  }
}

export function useProgress() {
  const [state, setState] = useState(loadState)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    } catch {
      // Ignore storage quota errors gracefully
    }
  }, [state])

  useEffect(() => {
    const root = document.documentElement
    if (state.theme === 'dark') {
      root.classList.add('dark')
    } else {
      root.classList.remove('dark')
    }
    const metaTheme = document.querySelector('meta[name="theme-color"]')
    if (metaTheme) {
      metaTheme.setAttribute('content', state.theme === 'dark' ? '#0B0F17' : '#F8FAFC')
    }
  }, [state.theme])

  const toggleTheme = useCallback(() => {
    setState((prev) => ({ ...prev, theme: prev.theme === 'dark' ? 'light' : 'dark' }))
  }, [])

  const setLastTrack = useCallback((trackId) => {
    setState((prev) => (prev.lastTrackId === trackId ? prev : { ...prev, lastTrackId: trackId }))
  }, [])

  const toggleLessonComplete = useCallback((lessonId) => {
    setState((prev) => {
      const exists = prev.completedLessons.includes(lessonId)
      return {
        ...prev,
        completedLessons: exists
          ? prev.completedLessons.filter((id) => id !== lessonId)
          : [...prev.completedLessons, lessonId],
      }
    })
  }, [])

  const markLessonComplete = useCallback((lessonId) => {
    setState((prev) =>
      prev.completedLessons.includes(lessonId)
        ? prev
        : { ...prev, completedLessons: [...prev.completedLessons, lessonId] }
    )
  }, [])

  const recordQuizScore = useCallback((lessonId, correct, total) => {
    setState((prev) => ({
      ...prev,
      quizScores: {
        ...prev.quizScores,
        [lessonId]: { correct, total, completedAt: new Date().toISOString() },
      },
    }))
  }, [])

  const markMissionComplete = useCallback((missionId) => {
    setState((prev) =>
      prev.completedMissions.includes(missionId)
        ? prev
        : { ...prev, completedMissions: [...prev.completedMissions, missionId] }
    )
  }, [])

  const toggleBookmark = useCallback((trackId) => {
    setState((prev) => {
      const exists = prev.bookmarks.includes(trackId)
      return {
        ...prev,
        bookmarks: exists
          ? prev.bookmarks.filter((id) => id !== trackId)
          : [...prev.bookmarks, trackId],
      }
    })
  }, [])

  const saveNote = useCallback((trackId, text) => {
    setState((prev) => ({
      ...prev,
      notes: { ...prev.notes, [trackId]: text },
    }))
  }, [])

  const gradeFlashcard = useCallback((cardId, grade) => {
    setState((prev) => ({
      ...prev,
      flashcardStats: {
        ...prev.flashcardStats,
        [cardId]: { grade, reviewedAt: new Date().toISOString() },
      },
    }))
  }, [])

  const exportBackup = useCallback(() => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `fieldsec-progress-${new Date().toISOString().slice(0, 10)}.json`
    document.body.appendChild(link)
    link.click()
    link.remove()
    URL.revokeObjectURL(url)
  }, [state])

  const importBackup = useCallback((jsonString) => {
    try {
      const parsed = JSON.parse(jsonString)
      if (!parsed || typeof parsed !== 'object') return false
      setState({
        ...DEFAULT_STATE,
        ...parsed,
        completedLessons: Array.isArray(parsed.completedLessons) ? parsed.completedLessons : [],
        completedMissions: Array.isArray(parsed.completedMissions) ? parsed.completedMissions : [],
        bookmarks: Array.isArray(parsed.bookmarks) ? parsed.bookmarks : [],
      })
      return true
    } catch {
      return false
    }
  }, [])

  const resetProgress = useCallback(() => {
    setState((prev) => ({ ...DEFAULT_STATE, theme: prev.theme }))
  }, [])

  return {
    progress: state,
    toggleTheme,
    setLastTrack,
    toggleLessonComplete,
    markLessonComplete,
    recordQuizScore,
    markMissionComplete,
    toggleBookmark,
    saveNote,
    gradeFlashcard,
    exportBackup,
    importBackup,
    resetProgress,
  }
}
