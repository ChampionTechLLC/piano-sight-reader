import { ClefPicker } from './ClefPicker'
import { FreePlayStaff } from './FreePlayStaff'
import { InputBar } from './InputBar'
import { PianoKeyboard } from './PianoKeyboard'
import { useFreePlay } from '../hooks/useFreePlay'
import { usePianoVisible } from '../hooks/usePianoVisible'

export function FreePlayView() {
  const {
    clefMode,
    setClefMode,
    pitches,
    pressKey,
    releaseKey,
    midiEnabled,
    midiError,
    enableMidi,
    disableMidi,
  } = useFreePlay()
  const { pianoAvailable, pianoVisible, togglePiano } = usePianoVisible()

  const hint =
    pianoVisible || midiEnabled
      ? 'Press any key to see it on the staff'
      : pianoAvailable
        ? 'Show the piano or connect a MIDI keyboard to play'
        : 'Connect a MIDI keyboard to play'

  return (
    <div className="trainer">
      <section className="constraints" aria-label="Free play options">
        <ClefPicker value={clefMode} onChange={setClefMode} />
      </section>

      <FreePlayStaff clefMode={clefMode} pitches={pitches} hint={hint} />

      {pianoVisible && (
        <PianoKeyboard onKeyPress={pressKey} onKeyRelease={releaseKey} allowFastRepeats />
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
