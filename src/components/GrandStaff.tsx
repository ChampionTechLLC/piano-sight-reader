import { useEffect, useRef } from 'react'
import {
  Accidental,
  Formatter,
  Renderer,
  Stave,
  StaveConnector,
  StaveNote,
  Voice,
} from 'vexflow'
import type { Clef, Pitch } from '../core/types'

const BASE_WIDTH = 420
/** Tall enough that all 88 keys fit without clipping. */
const HEIGHT = 340
const TREBLE_TOP_LINE = 110
const BASS_TOP_LINE = 210
/** VexFlow draws the top staff line this far below the stave's y. */
const STAVE_HEADROOM = 40

const COLOR_DONE = '#2a8f4a'
const COLOR_CURRENT = '#1c241c'
const COLOR_UPCOMING = '#7a857a'

/** For each staff, chords from left to right. A single note is a chord of one. */
export type StaffContent = Partial<Record<Clef, Pitch[][]>>

interface GrandStaffProps {
  /** Keep the reference stable; an empty object means a blank staff. */
  content: StaffContent
  /** Index of the chord to play next, used for colouring. */
  cursor?: number
  label: string
}

function createChord(pitches: Pitch[], clef: Clef, duration: string): StaveNote {
  // VexFlow expects chord notes from lowest to highest.
  const sorted = [...pitches].sort((a, b) => a.midi - b.midi)
  const note = new StaveNote({ keys: sorted.map((p) => p.vexKey), duration, clef })

  sorted.forEach((pitch, index) => {
    if (pitch.accidental === 'sharp') note.addModifier(new Accidental('#'), index)
    if (pitch.accidental === 'flat') note.addModifier(new Accidental('b'), index)
    // C and C♯ share a line, so mark the plain one to tell them apart.
    const sharesLine = sorted.some(
      (other) =>
        other !== pitch &&
        other.octave === pitch.octave &&
        other.letter.charAt(0) === pitch.letter.charAt(0),
    )
    if (pitch.accidental === 'natural' && sharesLine) {
      note.addModifier(new Accidental('n'), index)
    }
  })
  return note
}

/** Treble and bass staves joined by a brace. Shared by every mode. */
export function GrandStaff({ content, cursor = 0, label }: GrandStaffProps) {
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = containerRef.current
    if (!el) return
    el.innerHTML = ''

    const columns = Math.max(content.treble?.length ?? 0, content.bass?.length ?? 0)
    // Drawn at a fixed size; CSS scales it to fit, so rotating a phone needs no redraw.
    const width = Math.max(BASE_WIDTH, 180 + columns * 56)
    const renderer = new Renderer(el, Renderer.Backends.SVG)
    renderer.resize(width, HEIGHT)
    // VexFlow also sets the size inline, which would override the CSS scaling.
    el.querySelector('svg')?.removeAttribute('style')
    const context = renderer.getContext()

    const createStave = (clef: Clef, topLine: number) =>
      new Stave(24, topLine - STAVE_HEADROOM, width - 40).addClef(clef).setContext(context)
    const staves: Record<Clef, Stave> = {
      treble: createStave('treble', TREBLE_TOP_LINE),
      bass: createStave('bass', BASS_TOP_LINE),
    }
    const noteStartX = Math.max(
      staves.treble.getNoteStartX(),
      staves.bass.getNoteStartX(),
    )
    for (const stave of [staves.treble, staves.bass]) {
      stave.setNoteStartX(noteStartX)
      stave.draw()
    }
    for (const type of ['brace', 'singleLeft', 'singleRight'] as const) {
      new StaveConnector(staves.treble, staves.bass)
        .setType(type)
        .setContext(context)
        .draw()
    }

    const parts = (['treble', 'bass'] as const).flatMap((clef) => {
      const chords = content[clef]
      if (!chords?.length) return []
      const notes = chords.map((pitches, index) => {
        const note = createChord(pitches, clef, columns === 1 ? 'w' : 'q')
        const color =
          index < cursor ? COLOR_DONE : index === cursor ? COLOR_CURRENT : COLOR_UPCOMING
        note.setStyle({ fillStyle: color, strokeStyle: color })
        return note
      })
      const stave = staves[clef]
      const voice = new Voice('4/4').setStrict(false).addTickables(notes).setStave(stave)
      return [{ stave, voice }]
    })
    if (parts.length === 0) return

    // Formatting both staves together keeps notes played at the same time lined up.
    const formatter = new Formatter()
    parts.forEach(({ voice }) => formatter.joinVoices([voice]))
    formatter.formatToStave(
      parts.map(({ voice }) => voice),
      staves.treble,
    )
    parts.forEach(({ stave, voice }) => voice.draw(context, stave))
  }, [content, cursor])

  return <div ref={containerRef} className="staff-canvas" role="img" aria-label={label} />
}
