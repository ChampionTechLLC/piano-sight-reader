import { midiToPitch, PIANO_MAX_MIDI, PIANO_MIN_MIDI } from '../core/pitch'
import type { TrainerSettings } from '../core/types'
import { MAX_NOTE_COUNT, MIN_NOTE_COUNT } from '../core/types'

const NOTE_OPTIONS = Array.from(
  { length: PIANO_MAX_MIDI - PIANO_MIN_MIDI + 1 },
  (_, i) => {
    const midi = PIANO_MIN_MIDI + i
    return { midi, label: midiToPitch(midi, false).label }
  },
)

const NOTE_COUNT_OPTIONS = Array.from(
  { length: MAX_NOTE_COUNT - MIN_NOTE_COUNT + 1 },
  (_, i) => MIN_NOTE_COUNT + i,
)

export interface ConstraintsMenuProps {
  settings: TrainerSettings
  onChange: (next: TrainerSettings) => void
  /** Hide the multi-note series control (e.g. game mode is always single notes). */
  hideNoteCount?: boolean
}

export function ConstraintsMenu({
  settings,
  onChange,
  hideNoteCount = false,
}: ConstraintsMenuProps) {
  const setClefMode = (clefMode: TrainerSettings['clefMode']) => {
    onChange({ ...settings, clefMode })
  }

  const setMinMidi = (minMidi: number) => {
    onChange({
      ...settings,
      minMidi,
      maxMidi: Math.max(settings.maxMidi, minMidi),
    })
  }

  const setMaxMidi = (maxMidi: number) => {
    onChange({
      ...settings,
      maxMidi,
      minMidi: Math.min(settings.minMidi, maxMidi),
    })
  }

  const setNoteCount = (noteCount: number) => {
    onChange({ ...settings, noteCount })
  }

  return (
    <section className="constraints" aria-label="Practice constraints">
      <h2 className="constraints-title">Constraints</h2>

      <div
        className={`constraints-grid${hideNoteCount ? ' constraints-grid--compact' : ''}`}
      >
        <fieldset className="constraints-field">
          <legend>Clef</legend>
          <div className="segmented" role="radiogroup" aria-label="Clef mode">
            <label className={settings.clefMode === 'both-random' ? 'seg active' : 'seg'}>
              <input
                type="radio"
                name="clefMode"
                checked={settings.clefMode === 'both-random'}
                onChange={() => setClefMode('both-random')}
              />
              Both
            </label>
            <label className={settings.clefMode === 'treble' ? 'seg active' : 'seg'}>
              <input
                type="radio"
                name="clefMode"
                checked={settings.clefMode === 'treble'}
                onChange={() => setClefMode('treble')}
              />
              Treble only
            </label>
            <label className={settings.clefMode === 'bass' ? 'seg active' : 'seg'}>
              <input
                type="radio"
                name="clefMode"
                checked={settings.clefMode === 'bass'}
                onChange={() => setClefMode('bass')}
              />
              Bass only
            </label>
          </div>
        </fieldset>

        {!hideNoteCount && (
          <label className="constraints-field">
            <span>Notes at once</span>
            <select
              value={settings.noteCount}
              onChange={(e) => setNoteCount(Number(e.target.value))}
            >
              {NOTE_COUNT_OPTIONS.map((count) => (
                <option key={count} value={count}>
                  {count === 1 ? '1 (single)' : `${count} in a series`}
                </option>
              ))}
            </select>
          </label>
        )}

        <label className="constraints-field">
          <span>Min note</span>
          <select
            value={settings.minMidi}
            onChange={(e) => setMinMidi(Number(e.target.value))}
          >
            {NOTE_OPTIONS.map((opt) => (
              <option key={opt.midi} value={opt.midi}>
                {opt.label}
              </option>
            ))}
          </select>
        </label>

        <label className="constraints-field">
          <span>Max note</span>
          <select
            value={settings.maxMidi}
            onChange={(e) => setMaxMidi(Number(e.target.value))}
          >
            {NOTE_OPTIONS.map((opt) => (
              <option key={opt.midi} value={opt.midi}>
                {opt.label}
              </option>
            ))}
          </select>
        </label>
      </div>
    </section>
  )
}
