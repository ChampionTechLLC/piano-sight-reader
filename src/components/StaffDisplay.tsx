import { useEffect, useRef } from 'react'
import { Accidental, Formatter, Renderer, Stave, StaveNote } from 'vexflow'
import type { NoteChallenge } from '../core/types'

interface StaffDisplayProps {
  challenge: NoteChallenge
  flashKey: string
  verdict?: 'yes' | 'no' | null
}

export function StaffDisplay({ challenge, flashKey, verdict = null }: StaffDisplayProps) {
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = containerRef.current
    if (!el) return
    el.innerHTML = ''

    const noteCount = challenge.pitches.length
    const parentWidth = el.parentElement?.clientWidth ?? 640
    const width = Math.min(Math.max(360, 180 + noteCount * 56), parentWidth)
    const renderer = new Renderer(el, Renderer.Backends.SVG)
    renderer.resize(width, 160)
    const context = renderer.getContext()

    const stave = new Stave(16, 24, width - 32)
    stave.addClef(challenge.clef)
    stave.setContext(context).draw()

    const duration = noteCount === 1 ? 'w' : 'q'
    const notes = challenge.pitches.map((pitch, index) => {
      const note = new StaveNote({
        keys: [pitch.vexKey],
        duration,
        clef: challenge.clef,
      })

      if (pitch.accidental === 'sharp') {
        note.addModifier(new Accidental('#'))
      } else if (pitch.accidental === 'flat') {
        note.addModifier(new Accidental('b'))
      }

      if (index < challenge.cursor) {
        note.setStyle({ fillStyle: '#2a8f4a', strokeStyle: '#2a8f4a' })
      } else if (index === challenge.cursor) {
        note.setStyle({ fillStyle: '#1c241c', strokeStyle: '#1c241c' })
      } else {
        note.setStyle({ fillStyle: '#7a857a', strokeStyle: '#7a857a' })
      }

      return note
    })

    Formatter.FormatAndDraw(context, stave, notes)
  }, [challenge.id, challenge.clef, challenge.cursor, challenge.pitches])

  const multi = challenge.pitches.length > 1

  return (
    <div key={flashKey} className="staff-panel">
      <div className="staff-row">
        <div ref={containerRef} className="staff-canvas" aria-live="polite" />
        <div className="staff-verdict" aria-live="assertive">
          {verdict === 'yes' && <span className="verdict verdict--yes">Yes!</span>}
          {verdict === 'no' && <span className="verdict verdict--no">No!</span>}
        </div>
      </div>
      <p className="staff-hint">
        {multi
          ? `Play left to right · note ${challenge.cursor + 1} of ${challenge.pitches.length}`
          : 'Play this note on the piano below'}
      </p>
    </div>
  )
}