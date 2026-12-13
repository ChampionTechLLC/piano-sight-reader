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

export function pickClefForMidi(midi: number, mode: 'both-random' | Clef): Clef {
  if (mode === 'treble' || mode === 'bass') return mode
  if (midi < 55) return 'bass'
  if (midi > 67) return 'treble'
  return Math.random() < 0.5 ? 'treble' : 'bass'
}

export function midiInRange(midi: number, min: number, max: number): boolean {
  return midi >= min && midi <= max
}