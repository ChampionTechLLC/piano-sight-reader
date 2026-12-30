import { useMemo } from 'react'
import type { NoteChallenge } from '../core/types'
import { GrandStaff, type StaffContent } from './GrandStaff'

interface StaffDisplayProps {
  challenge: NoteChallenge
  flashKey: string
  /** Instruction shown under a single note. */
  hint: string
  verdict?: 'yes' | 'no' | null
}

export function StaffDisplay({
  challenge,
  flashKey,
  hint,
  verdict = null,
}: StaffDisplayProps) {
  const { clef, pitches } = challenge
  const multi = pitches.length > 1
  const content = useMemo<StaffContent>(
    () => ({ [clef]: pitches.map((pitch) => [pitch]) }),
    [clef, pitches],
  )

  return (
    <div key={flashKey} className="staff-panel">
      <div className="staff-row">
        <GrandStaff
          content={content}
          cursor={challenge.cursor}
          label={`Note to play on the ${challenge.clef} clef`}
        />
        <div className="staff-verdict" aria-live="assertive">
          {verdict === 'yes' && <span className="verdict verdict--yes">Yes!</span>}
          {verdict === 'no' && <span className="verdict verdict--no">No!</span>}
        </div>
      </div>
      <p className="staff-hint">
        {multi
          ? `Play left to right · note ${challenge.cursor + 1} of ${challenge.pitches.length}`
          : hint}
      </p>
    </div>
  )
}
