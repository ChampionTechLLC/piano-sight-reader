import { useMemo } from 'react'
import { CLEF_LIMITS, midiInRange } from '../core/pitch'
import type { Pitch, TrainerSettings } from '../core/types'
import { GrandStaff, type StaffContent } from './GrandStaff'

const MIDDLE_C_MIDI = 60
/** From B5 up, notes are drawn as high as the letters above the staff. */
const HIGH_NOTE_MIDI = 83

interface FreePlayStaffProps {
  clefMode: TrainerSettings['clefMode']
  /** Every key currently held, lowest first. Keep the reference stable. */
  pitches: Pitch[]
  hint: string
}

function labels(pitches: Pitch[]): string {
  return pitches.map((pitch) => pitch.label).join(', ')
}

export function FreePlayStaff({ clefMode, pitches, hint }: FreePlayStaffProps) {
  const { visible, hidden, content } = useMemo(() => {
    const { min, max } = CLEF_LIMITS[clefMode]
    const visible = pitches.filter((p) => midiInRange(p.midi, min, max))
    const hidden = pitches.filter((p) => !midiInRange(p.midi, min, max))

    const isTreble = (p: Pitch) =>
      clefMode === 'both-random' ? p.midi >= MIDDLE_C_MIDI : clefMode === 'treble'
    const treble = visible.filter(isTreble)
    const bass = visible.filter((p) => !isTreble(p))
    const content: StaffContent = {
      treble: treble.length > 0 ? [treble] : [],
      bass: bass.length > 0 ? [bass] : [],
    }
    return { visible, hidden, content }
  }, [clefMode, pitches])

  const letterClasses = ['note-letters']
  if (pitches.length > 6) letterClasses.push('note-letters--many')
  // One or two letters sit to the right of the notes, so only wider rows can collide.
  if (pitches.length > 2 && visible.some((p) => p.midi >= HIGH_NOTE_MIDI)) {
    letterClasses.push('note-letters--raised')
  }

  return (
    <div className="staff-panel">
      <div className="staff-row">
        <p className={letterClasses.join(' ')}>
          {pitches.map((pitch) => (
            <span key={pitch.midi}>{pitch.letter}</span>
          ))}
        </p>
        <GrandStaff
          content={content}
          label={visible.length > 0 ? `${labels(visible)} on the staff` : 'Blank staff'}
        />
      </div>
      <p className="staff-hint">
        {hidden.length > 0
          ? `${labels(hidden)} ${hidden.length === 1 ? 'is' : 'are'} outside the ${clefMode} clef range`
          : hint}
      </p>
    </div>
  )
}
