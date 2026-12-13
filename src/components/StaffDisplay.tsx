import { useEffect, useRef } from 'react'
import { Accidental, Formatter, Renderer, Stave, StaveNote } from 'vexflow'
import type { NoteChallenge } from '../core/types'

interface StaffDisplayProps {
  challenge: NoteChallenge
  flashKey: string
}

export function StaffDisplay({ challenge, flashKey }: StaffDisplayProps) {
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = containerRef.current
    if (!el) return
    el.innerHTML = ''

    const width = Math.min(520, el.parentElement?.clientWidth ?? 520)
    const renderer = new Renderer(el, Renderer.Backends.SVG)
    renderer.resize(width, 160)
    const context = renderer.getContext()

    const stave = new Stave(16, 24, width - 32)
    stave.addClef(challenge.clef)
    stave.setContext(context).draw()

    const note = new StaveNote({
      keys: [challenge.pitch.vexKey],
      duration: 'w',
      clef: challenge.clef,
    })

    if (challenge.pitch.accidental === 'sharp') {
      note.addModifier(new Accidental('#'))
    } else if (challenge.pitch.accidental === 'flat') {
      note.addModifier(new Accidental('b'))
    }

    Formatter.FormatAndDraw(context, stave, [note])
  }, [challenge])

  return (
    <div key={flashKey} className="staff-panel">
      <div ref={containerRef} className="staff-canvas" aria-live="polite" />
      <p className="staff-hint">Play this note on the piano below</p>
    </div>
  )
}