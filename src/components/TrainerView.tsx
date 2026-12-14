import { StaffDisplay } from './StaffDisplay'
import { PianoKeyboard } from './PianoKeyboard'
import { ConstraintsMenu } from './ConstraintsMenu'
import { useTrainer } from '../hooks/useTrainer'
import { midiInputProvider } from '../input/midiInputProvider'

export function TrainerView() {
  const {
    challenge,
    streak,
    bestStreak,
    feedback,
    pressKey,
    settings,
    updateSettings,
    midiEnabled,
    midiError,
    enableMidi,
    disableMidi,
  } = useTrainer()

  return (
    <div className="trainer">
      <ConstraintsMenu settings={settings} onChange={updateSettings} />

      <div className="trainer-readout">
        <div className="readout-card">
          <span className="readout-label">Streak</span>
          <span className="readout-value readout-value--streak">{streak}</span>
        </div>
        <div className="readout-card">
          <span className="readout-label">Longest ever</span>
          <span className="readout-value readout-value--best">{bestStreak}</span>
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
        verdict={
          feedback ? (feedback.correct ? 'yes' : 'no') : null
        }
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