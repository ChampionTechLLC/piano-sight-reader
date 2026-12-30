import { useEffect, useRef, useState } from 'react'
import { MidiNumbers, Piano } from 'react-piano'
import 'react-piano/dist/styles.css'
import { midiToPitch, PIANO_MAX_MIDI, PIANO_MIN_MIDI } from '../core/pitch'

/** Keyboard target width as a fraction of the viewport */
const VIEWPORT_WIDTH_RATIO = 0.95
const MIDDLE_C_MIDI = 60
/** Ignore duplicate play events for the same key (gliss / mouseenter flicker). */
const DUPLICATE_PRESS_MS = 350

const NOTE_RANGE = {
  first: PIANO_MIN_MIDI,
  last: PIANO_MAX_MIDI,
} as const

// react-piano requires natural (white-key) endpoints; A0 and C8 are natural.
if (
  !MidiNumbers.NATURAL_MIDI_NUMBERS.includes(NOTE_RANGE.first) ||
  !MidiNumbers.NATURAL_MIDI_NUMBERS.includes(NOTE_RANGE.last)
) {
  throw new Error('Piano note range endpoints must be natural MIDI notes')
}

export interface PianoKeyboardProps {
  onKeyPress: (midi: number) => void
  onKeyRelease?: (midi: number) => void
  /** Skip the duplicate-press guard where a repeat can't be mis-scored. */
  allowFastRepeats?: boolean
  highlightMidi?: number | null
  feedbackCorrect?: boolean | null
}

function widthForViewport(): number {
  if (typeof window === 'undefined') return 1000
  return Math.floor(window.innerWidth * VIEWPORT_WIDTH_RATIO)
}

export function PianoKeyboard({
  onKeyPress,
  onKeyRelease,
  allowFastRepeats = false,
  feedbackCorrect,
}: PianoKeyboardProps) {
  const [width, setWidth] = useState(widthForViewport)
  const [hoveredMidi, setHoveredMidi] = useState<number | null>(null)
  const lastPressRef = useRef<{ midi: number; at: number } | null>(null)

  useEffect(() => {
    const update = () => setWidth(widthForViewport())
    update()
    window.addEventListener('resize', update)
    return () => window.removeEventListener('resize', update)
  }, [])

  const feedbackClass =
    feedbackCorrect === true
      ? 'piano-wrap--ok'
      : feedbackCorrect === false
        ? 'piano-wrap--bad'
        : ''

  const hoveredLabel =
    hoveredMidi === null ? null : midiToPitch(hoveredMidi, false).label

  return (
    <div className={`piano-wrap ${feedbackClass}`}>
      {hoveredLabel && (
        <div className="piano-hover-label" aria-live="polite">
          {hoveredLabel}
        </div>
      )}
      <div
        className="piano-react-root"
        onPointerLeave={() => setHoveredMidi(null)}
        onPointerOver={(event) => {
          const target = event.target as HTMLElement | null
          const key = target?.closest?.('.ReactPiano__Key') as HTMLElement | null
          if (!key) return
          const label = key.querySelector('[data-midi]') as HTMLElement | null
          const midi = label?.dataset.midi
          if (midi) setHoveredMidi(Number(midi))
        }}
      >
        <Piano
          className="piano-react"
          noteRange={NOTE_RANGE}
          width={width}
          playNote={() => {
            /* Tone + scoring happen in onPlayNoteInput via onKeyPress */
          }}
          stopNote={(midiNumber) => {
            // Tone decay is handled by the tone player envelope.
            onKeyRelease?.(midiNumber)
          }}
          onPlayNoteInput={(midiNumber, { prevActiveNotes }) => {
            // Already-held key: ignore gliss/mouseenter re-fires.
            if (prevActiveNotes.includes(midiNumber)) return

            const now = performance.now()
            const last = lastPressRef.current
            if (
              !allowFastRepeats &&
              last &&
              last.midi === midiNumber &&
              now - last.at < DUPLICATE_PRESS_MS
            ) {
              return
            }
            lastPressRef.current = { midi: midiNumber, at: now }
            onKeyPress(midiNumber)
          }}
          renderNoteLabel={({ midiNumber }) => (
            <span
              className={`piano-note-meta${midiNumber === MIDDLE_C_MIDI ? ' piano-note-meta--middle-c' : ''}`}
              data-midi={midiNumber}
            >
              {midiNumber === MIDDLE_C_MIDI ? 'C4' : null}
            </span>
          )}
        />
      </div>
    </div>
  )
}
