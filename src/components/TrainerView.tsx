import { StaffDisplay } from './StaffDisplay'
import { PianoKeyboard } from './PianoKeyboard'
import { ConstraintsMenu } from './ConstraintsMenu'
import { InputBar } from './InputBar'
import { formatSeconds } from '../core/format'
import { usePianoVisible } from '../hooks/usePianoVisible'
import { useTrainer } from '../hooks/useTrainer'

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
  const { pianoAvailable, pianoVisible, togglePiano } = usePianoVisible()

  const hint = pianoVisible
    ? 'Play this note on the piano below'
    : midiEnabled
      ? 'Play this note on your MIDI keyboard'
      : pianoAvailable
        ? 'Show the piano or connect a MIDI keyboard to play'
        : 'Connect a MIDI keyboard to play'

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
            <span className="readout-value">{formatSeconds(feedback.totalTimeMs)}</span>
          </div>
        )}
      </div>

      <StaffDisplay
        challenge={challenge}
        flashKey={challenge.id}
        hint={hint}
        verdict={
          feedback ? (feedback.correct ? 'yes' : 'no') : null
        }
      />

      {pianoVisible && (
        <PianoKeyboard
          onKeyPress={pressKey}
          highlightMidi={feedback?.pressedMidi ?? null}
          feedbackCorrect={feedback ? feedback.correct : null}
        />
      )}

      <InputBar
        pianoAvailable={pianoAvailable}
        pianoVisible={pianoVisible}
        togglePiano={togglePiano}
        midiEnabled={midiEnabled}
        midiError={midiError}
        enableMidi={enableMidi}
        disableMidi={disableMidi}
      />
    </div>
  )
}
