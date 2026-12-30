import { useEffect, useMemo, useState } from 'react'
import { formatSeconds } from '../core/format'
import {
  MIN_READINGS,
  summarizeNotes,
  weakestNotes,
  type NoteSummary,
  type Reading,
} from '../core/noteStats'
import { clearAllAttempts, exportAttemptsJson, getReadings } from '../db/attempts'

const WEAKEST_COUNT = 5

function formatTime(ts: number): string {
  return new Date(ts).toLocaleString()
}

function formatPercent(rate: number): string {
  return `${Math.round(rate * 100)}%`
}

function formatResponse(ms: number | null): string {
  return ms === null ? '—' : formatSeconds(ms)
}

function clefName(note: NoteSummary): string {
  return note.clef === 'treble' ? 'Treble' : 'Bass'
}

export function StatsView() {
  const [readings, setReadings] = useState<Reading[]>([])
  const [loading, setLoading] = useState(true)
  const [clearing, setClearing] = useState(false)

  const refresh = async () => {
    setLoading(true)
    setReadings(await getReadings())
    setLoading(false)
  }

  useEffect(() => {
    void refresh()
  }, [])

  const { notes, weakest } = useMemo(() => {
    const notes = [...summarizeNotes(readings).values()].sort(
      (a, b) => a.midi - b.midi || a.key.localeCompare(b.key),
    )
    return { notes, weakest: weakestNotes(notes, WEAKEST_COUNT) }
  }, [readings])

  const hasHistory = readings.length > 0

  const downloadJson = async () => {
    const json = await exportAttemptsJson()
    const blob = new Blob([json], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `sight-reader-attempts-${Date.now()}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  const clearHistory = async () => {
    if (!hasHistory) return
    const confirmed = window.confirm(
      'Clear all performance history? This also resets weak-note practice and cannot be undone.',
    )
    if (!confirmed) return
    setClearing(true)
    try {
      await clearAllAttempts()
      setReadings([])
    } finally {
      setClearing(false)
    }
  }

  if (loading) {
    return <p className="muted">Loading stats…</p>
  }

  return (
    <div className="stats">
      <div className="stats-toolbar">
        <button type="button" className="btn btn--ghost" onClick={() => void refresh()}>
          Refresh
        </button>
        <button type="button" className="btn btn--ghost" onClick={() => void downloadJson()}>
          Export JSON
        </button>
        <button
          type="button"
          className="btn btn--danger"
          disabled={!hasHistory || clearing}
          onClick={() => void clearHistory()}
        >
          {clearing ? 'Clearing…' : 'Clear history'}
        </button>
      </div>

      <section className="stats-block">
        <h2>Your weakest notes</h2>
        {weakest.length === 0 ? (
          <p className="muted">
            Nothing stands out yet. A note is judged once you've seen it {MIN_READINGS}{' '}
            times.
          </p>
        ) : (
          <>
            <p className="muted stats-note">
              Based on the last 10 times you saw each note. Focus on weak notes shows these
              more often.
            </p>
            <div className="table-scroll">
              <table>
                <thead>
                  <tr>
                    <th>Note</th>
                    <th>Clef</th>
                    <th>Right first try</th>
                    <th>Typical time</th>
                    <th>Shown</th>
                  </tr>
                </thead>
                <tbody>
                  {weakest.map((note) => (
                    <tr key={note.key}>
                      <td>{note.pitchLabel}</td>
                      <td>{clefName(note)}</td>
                      <td>{formatPercent(note.recentFirstTryRate)}</td>
                      <td>{formatResponse(note.recentTypicalMs)}</td>
                      <td>{note.weight.toFixed(1)}× as often</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </section>

      <section className="stats-block">
        <h2>Per-note averages</h2>
        {notes.length === 0 ? (
          <p className="muted">No notes played yet. Start training to see them here.</p>
        ) : (
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>Note</th>
                  <th>Clef</th>
                  <th>Times seen</th>
                  <th>Right first try</th>
                  <th>Avg time</th>
                  <th>Last played</th>
                </tr>
              </thead>
              <tbody>
                {notes.map((note) => (
                  <tr key={note.key}>
                    <td>{note.pitchLabel}</td>
                    <td>{clefName(note)}</td>
                    <td>{note.timesSeen}</td>
                    <td>{formatPercent(note.firstTryRate)}</td>
                    <td>{formatResponse(note.avgTimeMs)}</td>
                    <td>{formatTime(note.lastSeenAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  )
}
