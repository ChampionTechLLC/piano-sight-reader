import { useState } from 'react'
import { TrainerView } from './components/TrainerView'
import { FreePlayView } from './components/FreePlayView'
import { StatsView } from './components/StatsView'
import { useIsPhone } from './hooks/useIsPhone'
import './App.css'

type Tab = 'train' | 'free-play' | 'stats'

export default function App() {
  const [tab, setTab] = useState<Tab>('train')
  const isPhone = useIsPhone()

  return (
    <div className={isPhone ? 'app-shell phone' : 'app-shell'}>
      {isPhone && (
        <div className="rotate-notice">
          <p className="brand-mark">Turn your phone sideways</p>
          <p className="muted">
            If the screen doesn't turn, switch off Portrait Orientation Lock in Control
            Center.
          </p>
        </div>
      )}
      <header className="app-header">
        <div className="brand">
          <p className="brand-mark">Piano Sight Reader</p>
          <p className="brand-sub">Local practice · one note at a time</p>
        </div>
        <nav className="tabs" aria-label="Primary">
          <button
            type="button"
            className={tab === 'train' ? 'tab active' : 'tab'}
            onClick={() => setTab('train')}
          >
            Train
          </button>
          <button
            type="button"
            className={tab === 'free-play' ? 'tab active' : 'tab'}
            onClick={() => setTab('free-play')}
          >
            Free play
          </button>
          <button
            type="button"
            className={tab === 'stats' ? 'tab active' : 'tab'}
            onClick={() => setTab('stats')}
          >
            Stats
          </button>
        </nav>
      </header>

      <main className="app-main">
        {tab === 'train' ? (
          <TrainerView />
        ) : tab === 'free-play' ? (
          <FreePlayView />
        ) : (
          <StatsView />
        )}
      </main>
    </div>
  )
}
