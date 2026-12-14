import { ConstraintsMenu } from './ConstraintsMenu'
import { PianoKeyboard } from './PianoKeyboard'
import { ScoreCard } from './ScoreCard'
import { StaffDisplay } from './StaffDisplay'
import { formatDuration } from '../core/gameScoring'
import { useGame } from '../hooks/useGame'
import { midiInputProvider } from '../input/midiInputProvider'

export function GameView() {
  const {
    phase,
    challenge,
    completedNotes,
    totalNotes,
    elapsedMs,
    feedback,
    fastestNote,
    slowestNote,
    scorecard,
    settings,
    updateSettings,
    startGame,
    playAgain,
    backToStart,
    pressKey,
    midiEnabled,
    midiError,
    enableMidi,
    disableMidi,
  } = useGame()

  if (phase === 'finished' && scorecard) {
    return (
      <div className="game">
        <ScoreCard
          scorecard={scorecard}
          onPlayAgain={playAgain}
          onBack={backToStart}
        />
      </div>
    )
  }

  if (phase === 'idle') {
    return (
      <div className="game">
        <ConstraintsMenu settings={settings} onChange={updateSettings} hideNoteCount />
        <div className="game-start">
          <h2 className="game-start-title">Play game</h2>
          <p className="game-start-copy">
            Hit Start to play {totalNotes} random notes in a row. A timer runs until you
            finish — then you get a score card with accuracy, fastest/slowest notes, and
            overall time.
          </p>
          <p className="muted">
            Uses your clef and range settings above. Notes are always shown one at a time.
          </p>
          <button type="button" className="btn game-start-btn" onClick={startGame}>
            Start
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="game">
      <div className="trainer-readout">
        <div className="readout-card">
          <span className="readout-label">Progress</span>
          <span className="readout-value">
            {completedNotes}/{totalNotes}
          </span>
        </div>
        <div className="readout-card">
          <span className="readout-label">Time</span>
          <span className="readout-value readout-value--streak">
            {formatDuration(elapsedMs)}
          </span>
        </div>
        <div className="readout-card">
          <span className="readout-label">Fastest</span>
          <span className="readout-value">
            {fastestNote ? fastestNote.pitchLabel : '—'}
          </span>
          {fastestNote && (
            <span className="readout-sub">{fastestNote.responseTimeMs} ms</span>
          )}
        </div>
        <div className="readout-card">
          <span className="readout-label">Slowest</span>
          <span className="readout-value">
            {slowestNote ? slowestNote.pitchLabel : '—'}
          </span>
          {slowestNote && (
            <span className="readout-sub">{slowestNote.responseTimeMs} ms</span>
          )}
        </div>
        {feedback && (
          <div
            className={`readout-card readout-card--feedback ${feedback.correct ? 'ok' : 'bad'}`}
          >
            <span className="readout-label">
              {feedback.correct ? 'Correct' : 'Miss'}
            </span>
            <span className="readout-value">{feedback.responseTimeMs} ms</span>
          </div>
        )}
      </div>

      <StaffDisplay
        challenge={challenge}
        flashKey={challenge.id}
        verdict={feedback ? (feedback.correct ? 'yes' : 'no') : null}
      />

      <PianoKeyboard
        onKeyPress={pressKey}
        highlightMidi={feedback?.pressedMidi ?? null}
        feedbackCorrect={feedback ? feedback.correct : null}
      />

      <div className="midi-bar">
        {midiInputProvider.isAvailable() ? (
          midiEnabled ? (
            <button type="button" className="btn btn--ghost" onClick={disableMidi}>
              Disconnect MIDI
            </button>
          ) : (
            <button type="button" className="btn" onClick={() => void enableMidi()}>
              Connect MIDI keyboard
            </button>
          )
        ) : (
          <p className="muted">MIDI not supported in this browser (optional).</p>
        )}
        {midiError && <p className="error-text">{midiError}</p>}
      </div>
    </div>
  )
}