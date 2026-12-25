import { useState } from 'react'
import { Menu, X } from 'lucide-react'

const NAV_ITEMS = [
  { id: 'curriculum', label: 'Curriculum' },
  { id: 'labs', label: 'Labs' },
  { id: 'reference', label: 'Reference' },
  { id: 'progress', label: 'Progress' },
]

export function TopNav({ activeView, onNavigate, onResume }) {
  const [menuOpen, setMenuOpen] = useState(false)

  const handleSelect = (view) => {
    setMenuOpen(false)
    onNavigate(view)
  }

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 dark:border-slate-800/90 bg-slate-50/95 dark:bg-[#0B0F17]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Single-element brand wordmark */}
        <button
          type="button"
          onClick={() => handleSelect('home')}
          className="font-display text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100 hover:text-sky-600 dark:hover:text-sky-400 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          FieldSec
        </button>

        {/* Zone 2: Concise single-line navigation links */}
        <nav className="hidden md:flex items-center gap-7 text-sm font-medium" aria-label="Primary">
          {NAV_ITEMS.map((item) => {
            const isActive =
              activeView === item.id || (item.id === 'curriculum' && activeView === 'track')
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                className={`relative py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive
                    ? 'text-slate-950 dark:text-white'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-[21px] h-0.5 bg-sky-600 dark:bg-sky-400"
                  />
                )}
              </button>
            )
          })}
        </nav>

        {/* Zone 3: Single primary action (+ mobile menu toggle) */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onResume}
            className="hidden sm:inline-flex items-center justify-center rounded-lg bg-sky-600 px-4 py-2 text-xs font-semibold text-white hover:bg-sky-500 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Resume Track
          </button>

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex md:hidden items-center justify-center rounded-lg border border-slate-300 dark:border-slate-700 p-2 text-slate-700 dark:text-slate-200 cursor-pointer"
          >
            {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F1522] px-4 py-4 md:hidden">
          <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                className={`rounded-lg px-3 py-2.5 text-left text-sm font-medium transition-colors cursor-pointer ${
                  activeView === item.id
                    ? 'bg-sky-500/10 text-sky-700 dark:text-sky-300'
                    : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70'
                }`}
              >
                {item.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false)
                onResume()
              }}
              className="mt-2 rounded-lg bg-sky-600 px-4 py-2.5 text-center text-sm font-semibold text-white cursor-pointer"
            >
              Resume Track
            </button>
          </nav>
        </div>
      )}
    </header>
  )
}
