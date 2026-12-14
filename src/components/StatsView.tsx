import { useEffect, useState } from 'react'
import {
  clearAllAttempts,
  exportAttemptsJson,
  getNoteAggregates,
  getRecentAttempts,
} from '../db/attempts'
import type { AttemptRow, NoteAggregateRow } from '../db/database'

function formatMs(ms: number): string {
  return `${Math.round(ms)} ms`
}

function formatTime(ts: number): string {
  return new Date(ts).toLocaleString()
}

export function StatsView() {
  const [recent, setRecent] = useState<AttemptRow[]>([])
  const [aggregates, setAggregates] = useState<NoteAggregateRow[]>([])
  const [loading, setLoading] = useState(true)
  const [clearing, setClearing] = useState(false)

  const refresh = async () => {
    setLoading(true)
    const [r, a] = await Promise.all([getRecentAttempts(40), getNoteAggregates()])
    setRecent(r)
    setAggregates(a)
    setLoading(false)
  }

  useEffect(() => {
    void refresh()
  }, [])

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
    const hasData = recent.length > 0 || aggregates.length > 0
    if (!hasData) return
    const confirmed = window.confirm(
      'Clear all performance history? This cannot be undone.',
    )
    if (!confirmed) return
    setClearing(true)
    try {
      await clearAllAttempts()
      setRecent([])
      setAggregates([])
    } finally {
      setClearing(false)
    }
  }

  if (loading) {
    return <p className="muted">Loading stats…</p>
  }

  const hasHistory = recent.length > 0 || aggregates.length > 0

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
        <h2>Per-note averages</h2>
        {aggregates.length === 0 ? (
          <p className="muted">No attempts yet — start training.</p>
        ) : (
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>Note</th>
                  <th>Attempts</th>
                  <th>Accuracy</th>
                  <th>Avg time</th>
                  <th>Last played</th>
                </tr>
              </thead>
              <tbody>
                {aggregates.map((row) => (
                  <tr key={row.noteKey}>
                    <td>{row.pitchLabel}</td>
                    <td>{row.attemptCount}</td>
                    <td>
                      {Math.round((row.correctCount / row.attemptCount) * 100)}%
                    </td>
                    <td>{formatMs(row.avgResponseMs)}</td>
                    <td>{formatTime(row.lastAttemptAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="stats-block">
        <h2>Recent attempts</h2>
        {recent.length === 0 ? (
          <p className="muted">No attempts logged yet.</p>
        ) : (
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>When</th>
                  <th>Target</th>
                  <th>Pressed</th>
                  <th>Clef</th>
                  <th>Result</th>
                  <th>Time</th>
                </tr>
              </thead>
              <tbody>
                {recent.map((row) => (
                  <tr key={row.id} className={row.correct ? 'row-ok' : 'row-bad'}>
                    <td>{formatTime(row.timestamp)}</td>
                    <td>{row.pitchLabel}</td>
                    <td>{row.midi}</td>
                    <td>{row.clef}</td>
                    <td>{row.correct ? 'Correct' : 'Miss'}</td>
                    <td>{formatMs(row.responseTimeMs)}</td>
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