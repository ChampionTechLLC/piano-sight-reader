import type { AccidentalDisplay, Clef, Pitch } from './types'

const LETTERS_SHARP = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'] as const
const LETTERS_FLAT = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'] as const

const BLACK_PITCH_CLASSES = new Set([1, 3, 6, 8, 10])

export const PIANO_MIN_MIDI = 21
export const PIANO_MAX_MIDI = 108

export function midiToOctave(midi: number): number {
  return Math.floor(midi / 12) - 1
}

export function isBlackKey(midi: number): boolean {
  return BLACK_PITCH_CLASSES.has(midi % 12)
}

export function midiToPitch(midi: number, preferFlat?: boolean): Pitch {
  const pitchClass = ((midi % 12) + 12) % 12
  const octave = midiToOctave(midi)
  const useFlat =
    preferFlat ?? (isBlackKey(midi) ? Math.random() < 0.5 : false)
  const letter = useFlat ? LETTERS_FLAT[pitchClass]! : LETTERS_SHARP[pitchClass]!

  let accidental: AccidentalDisplay = 'natural'
  if (letter.includes('#')) accidental = 'sharp'
  if (letter.includes('b')) accidental = 'flat'

  const base = letter.replace('#', '').replace('b', '').toLowerCase()
  let vexKey = `${base}/${octave}`
  if (accidental === 'sharp') vexKey = `${base}#/${octave}`
  if (accidental === 'flat') vexKey = `${base}b/${octave}`

  return {
    midi,
    vexKey,
    letter: letter.replace('#', '♯').replace('b', '♭'),
    accidental,
    octave,
    label: `${letter}${octave}`,
  }
}

/** Notes the trainer may ask for on each clef: treble from A3 up, bass up to E4. */
export const CLEF_LIMITS: Record<'both-random' | Clef, { min: number; max: number }> = {
  treble: { min: 57, max: PIANO_MAX_MIDI },
  bass: { min: PIANO_MIN_MIDI, max: 64 },
  'both-random': { min: PIANO_MIN_MIDI, max: PIANO_MAX_MIDI },
}

/** Recommended starting range for each clef choice: Treble A3–E6, Bass A1–E4, Both A1–E6. */
export const RECOMMENDED_RANGES: typeof CLEF_LIMITS = {
  treble: { min: 57, max: 88 },
  bass: { min: 33, max: 64 },
  'both-random': { min: 33, max: 88 },
}

/** The chosen range narrowed to what the clef allows. */
export function rangeForClef(
  minMidi: number,
  maxMidi: number,
  mode: 'both-random' | Clef,
): { min: number; max: number } {
  const limits = CLEF_LIMITS[mode]
  const min = Math.max(minMidi, limits.min)
  const max = Math.min(maxMidi, limits.max)
  return min <= max ? { min, max } : RECOMMENDED_RANGES[mode]
}

/** Every clef a key may be written on. */
export function clefsForMidi(midi: number, mode: 'both-random' | Clef): Clef[] {
  if (mode === 'treble' || mode === 'bass') return [mode]
  if (midi < CLEF_LIMITS.treble.min) return ['bass']
  if (midi > CLEF_LIMITS.bass.max) return ['treble']
  return ['treble', 'bass']
}

export function midiInRange(midi: number, min: number, max: number): boolean {
  return midi >= min && midi <= max
}