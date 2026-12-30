import {
  CLEF_LIMITS,
  midiInRange,
  midiToPitch,
  PIANO_MAX_MIDI,
  PIANO_MIN_MIDI,
  rangeForClef,
  RECOMMENDED_RANGES,
} from '../core/pitch'
import type { TrainerSettings } from '../core/types'
import { ClefPicker } from './ClefPicker'

const NOTE_OPTIONS = Array.from(
  { length: PIANO_MAX_MIDI - PIANO_MIN_MIDI + 1 },
  (_, i) => {
    const midi = PIANO_MIN_MIDI + i
    return { midi, label: midiToPitch(midi, false).label }
  },
)

export interface ConstraintsMenuProps {
  settings: TrainerSettings
  onChange: (next: TrainerSettings) => void
}

export function ConstraintsMenu({ settings, onChange }: ConstraintsMenuProps) {
  // Show the range actually in use for this clef.
  const limits = CLEF_LIMITS[settings.clefMode]
  const range = rangeForClef(settings.minMidi, settings.maxMidi, settings.clefMode)
  const noteOptions = NOTE_OPTIONS.filter((opt) =>
    midiInRange(opt.midi, limits.min, limits.max),
  )

  const setMinMidi = (minMidi: number) => {
    onChange({ ...settings, minMidi, maxMidi: Math.max(range.max, minMidi) })
  }

  const setMaxMidi = (maxMidi: number) => {
    onChange({ ...settings, maxMidi, minMidi: Math.min(range.min, maxMidi) })
  }

  // Each clef choice starts from its recommended notes, including a return after customizing.
  const setClefMode = (clefMode: TrainerSettings['clefMode']) => {
    const recommended = RECOMMENDED_RANGES[clefMode]
    onChange({
      ...settings,
      clefMode,
      minMidi: recommended.min,
      maxMidi: recommended.max,
    })
  }

  return (
    <section className="constraints" aria-label="Practice constraints">
      <h2 className="constraints-title">Constraints</h2>

      <div className="constraints-grid">
        <ClefPicker
          value={settings.clefMode}
          onChange={setClefMode}
        >
          <p className="constraints-hint">
            <strong>Recommended:</strong> Treble A3–E6 · Bass A1–E4 · Both A1–E6
          </p>
        </ClefPicker>

        <label className="constraints-field">
          <span>Min note</span>
          <select value={range.min} onChange={(e) => setMinMidi(Number(e.target.value))}>
            {noteOptions.map((opt) => (
              <option key={opt.midi} value={opt.midi}>
                {opt.label}
              </option>
            ))}
          </select>
        </label>

        <label className="constraints-field">
          <span>Max note</span>
          <select value={range.max} onChange={(e) => setMaxMidi(Number(e.target.value))}>
            {noteOptions.map((opt) => (
              <option key={opt.midi} value={opt.midi}>
                {opt.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <label className="focus-toggle">
        <input
          type="checkbox"
          role="switch"
          checked={settings.focusWeakNotes}
          onChange={(e) => onChange({ ...settings, focusWeakNotes: e.target.checked })}
        />
        Focus on weak notes
      </label>
    </section>
  )
}
