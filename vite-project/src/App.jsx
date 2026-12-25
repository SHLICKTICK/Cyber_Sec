import { useState, useCallback } from 'react'
import { TRACKS } from './data/CurriculumData.js'
import { useProgress } from './hooks/UseProgress.js'
import { TopNav } from './components/TopNav.jsx'
import { SiteFooter } from './components/SiteFooter.jsx'
import { OfflineBanner } from './components/PwaControls.jsx'
import { HomeView } from './components/HomeView.jsx'
import { CurriculumView } from './components/CurriculumView.jsx'
import { TrackView } from './components/TrackView.jsx'
import { LabsView } from './components/LabsView.jsx'
import { ReferenceView } from './components/ReferenceView.jsx'
import { ProgressView } from './components/ProgressView.jsx'

function App() {
  const {
    progress,
    toggleTheme,
    setLastTrack,
    toggleLessonComplete,
    recordQuizScore,
    markMissionComplete,
    toggleBookmark,
    saveNote,
    gradeFlashcard,
    exportBackup,
    importBackup,
    resetProgress,
  } = useProgress()

  const [view, setView] = useState('home')
  const [selectedTrackId, setSelectedTrackId] = useState(progress.lastTrackId || TRACKS[0].id)
  const [activeLab, setActiveLab] = useState('terminal')

  const scrollTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleNavigate = useCallback((nextView) => {
    setView(nextView)
    scrollTop()
  }, [])

  const handleOpenTrack = useCallback(
    (trackId) => {
      setSelectedTrackId(trackId)
      setLastTrack(trackId)
      setView('track')
      scrollTop()
    },
    [setLastTrack]
  )

  const handleOpenLab = useCallback((labId) => {
    setActiveLab(labId || 'terminal')
    setView('labs')
    scrollTop()
  }, [])

  const handleResume = useCallback(() => {
    const resumeId = progress.lastTrackId || TRACKS[0].id
    handleOpenTrack(resumeId)
  }, [progress.lastTrackId, handleOpenTrack])

  const activeTrack = TRACKS.find((t) => t.id === selectedTrackId) || TRACKS[0]

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900 dark:bg-[#0B0F17] dark:text-slate-100">
      <TopNav activeView={view} onNavigate={handleNavigate} onResume={handleResume} />

      <main className="flex-1">
        {view === 'home' && (
          <HomeView
            progress={progress}
            onOpenTrack={handleOpenTrack}
            onOpenLab={handleOpenLab}
            onNavigate={handleNavigate}
          />
        )}

        {view === 'curriculum' && (
          <CurriculumView
            progress={progress}
            onOpenTrack={handleOpenTrack}
            onToggleBookmark={toggleBookmark}
          />
        )}

        {view === 'track' && (
          <TrackView
            track={activeTrack}
            progress={progress}
            onBack={() => handleNavigate('curriculum')}
            onOpenLab={handleOpenLab}
            onToggleLesson={toggleLessonComplete}
            onRecordQuiz={recordQuizScore}
            onToggleBookmark={toggleBookmark}
            onSaveNote={saveNote}
          />
        )}

        {view === 'labs' && (
          <LabsView
            activeLab={activeLab}
            onSelectLab={setActiveLab}
            completedMissions={progress.completedMissions}
            onCompleteMission={markMissionComplete}
          />
        )}

        {view === 'reference' && <ReferenceView />}

        {view === 'progress' && (
          <ProgressView
            progress={progress}
            onGradeFlashcard={gradeFlashcard}
            onExportBackup={exportBackup}
            onImportBackup={importBackup}
            onResetProgress={resetProgress}
            onOpenTrack={handleOpenTrack}
          />
        )}
      </main>

      <SiteFooter
        theme={progress.theme}
        onToggleTheme={toggleTheme}
        onNavigate={handleNavigate}
      />
      <OfflineBanner />
    </div>
  )
}

export default App