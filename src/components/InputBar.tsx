import { tonePlayer } from '../audio/tonePlayer'
import { useWakeLock } from '../hooks/useWakeLock'
import { midiInputProvider } from '../input/midiInputProvider'

interface InputBarProps {
  /** False on phones, which have no on-screen piano to toggle. */
  pianoAvailable: boolean
  pianoVisible: boolean
  togglePiano: () => void
  midiEnabled: boolean
  midiError: string | null
  enableMidi: () => Promise<void>
  disableMidi: () => void
}

/** Piano toggle and MIDI connection controls, shared by Train and Free play. */
export function InputBar({
  pianoAvailable,
  pianoVisible,
  togglePiano,
  midiEnabled,
  midiError,
  enableMidi,
  disableMidi,
}: InputBarProps) {
  useWakeLock(midiEnabled)

  const connect = () => {
    // iPhones only allow sound that was started by a tap, and MIDI notes don't count.
    void tonePlayer.resume()
    void enableMidi()
  }

  return (
    <div className="midi-bar">
      {pianoAvailable && (
        <button type="button" className="btn btn--ghost" onClick={togglePiano}>
          {pianoVisible ? 'Hide piano' : 'Show piano'}
        </button>
      )}
      {midiInputProvider.isAvailable() ? (
        midiEnabled ? (
          <button type="button" className="btn btn--ghost" onClick={disableMidi}>
            Disconnect MIDI
          </button>
        ) : (
          <button type="button" className="btn" onClick={connect}>
            Connect MIDI keyboard
          </button>
        )
      ) : pianoAvailable ? (
        <p className="muted">MIDI not supported in this browser (optional).</p>
      ) : (
        <p className="muted">
          This browser can't use MIDI. Open this page in the{' '}
          <a href="https://apps.apple.com/us/app/midiweb-browser/id6757226617">
            MIDIWeb Browser
          </a>{' '}
          app.
        </p>
      )}
      {midiError && <p className="error-text">{midiError}</p>}
    </div>
  )
}
