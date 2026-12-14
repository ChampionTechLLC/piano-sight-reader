import type { GameScorecard } from '../core/gameScoring'
import { formatDuration } from '../core/gameScoring'

interface ScoreCardProps {
  scorecard: GameScorecard
  onPlayAgain: () => void
  onBack: () => void
}

export function ScoreCard({ scorecard, onPlayAgain, onBack }: ScoreCardProps) {
  return (
    <div className="scorecard" role="dialog" aria-labelledby="scorecard-title">
      <p className="scorecard-eyebrow">Run complete</p>
      <h2 id="scorecard-title" className="scorecard-title">
        Score card
      </h2>

      <div className="scorecard-grid">
        <div className="scorecard-stat">
          <span className="scorecard-label">Accuracy</span>
          <span className="scorecard-value">{scorecard.accuracyPercent}%</span>
          <span className="scorecard-sub">
            {scorecard.correctCount} correct / {scorecard.attemptCount} presses
          </span>
        </div>
        <div className="scorecard-stat">
          <span className="scorecard-label">Overall time</span>
          <span className="scorecard-value">
            {formatDuration(scorecard.overallTimeMs)}
          </span>
          <span className="scorecard-sub">{scorecard.totalNotes} notes</span>
        </div>
        <div className="scorecard-stat">
          <span className="scorecard-label">Fastest note</span>
          <span className="scorecard-value">
            {scorecard.fastestNote ? scorecard.fastestNote.pitchLabel : '—'}
          </span>
          <span className="scorecard-sub">
            {scorecard.fastestNote
              ? `${scorecard.fastestNote.responseTimeMs} ms`
              : 'No correct hits'}
          </span>
        </div>
        <div className="scorecard-stat">
          <span className="scorecard-label">Slowest note</span>
          <span className="scorecard-value">
            {scorecard.slowestNote ? scorecard.slowestNote.pitchLabel : '—'}
          </span>
          <span className="scorecard-sub">
            {scorecard.slowestNote
              ? `${scorecard.slowestNote.responseTimeMs} ms`
              : 'No correct hits'}
          </span>
        </div>
      </div>

      <div className="scorecard-actions">
        <button type="button" className="btn" onClick={onPlayAgain}>
          Play again
        </button>
        <button type="button" className="btn btn--ghost" onClick={onBack}>
          Back
        </button>
      </div>
    </div>
  )
}
