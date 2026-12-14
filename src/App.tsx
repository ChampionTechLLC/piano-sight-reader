import { useState } from 'react'
import { TrainerView } from './components/TrainerView'
import { GameView } from './components/GameView'
import { StatsView } from './components/StatsView'
import './App.css'

type Tab = 'train' | 'game' | 'stats'

export default function App() {
  const [tab, setTab] = useState<Tab>('train')

  return (
    <div className="app-shell">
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
            className={tab === 'game' ? 'tab active' : 'tab'}
            onClick={() => setTab('game')}
          >
            Play game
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
        ) : tab === 'game' ? (
          <GameView />
        ) : (
          <StatsView />
        )}
      </main>
    </div>
  )
}
