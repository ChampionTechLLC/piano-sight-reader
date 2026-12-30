import { clefsForMidi, isBlackKey, midiToPitch, rangeForClef } from './pitch'
import type { Clef, NoteChallenge, Pitch, TrainerSettings } from './types'
import { MAX_NOTE_COUNT, MIN_NOTE_COUNT } from './types'

export interface NotePreferences {
  /** How often to show a note relative to others. Without it, all are equal. */
  weightOf?: (clef: Clef, pitchLabel: string) => number
  /** Key to skip, unless it's the only one in range. */
  avoidMidi?: number
}

function challengeId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`
}

export function clampNoteCount(count: number): number {
  return Math.min(MAX_NOTE_COUNT, Math.max(MIN_NOTE_COUNT, Math.round(count)))
}

/** Picks a key together with its clef and spelling. */
function pickNote(
  minMidi: number,
  maxMidi: number,
  clefMode: TrainerSettings['clefMode'],
  { weightOf, avoidMidi }: NotePreferences,
): { clef: Clef; pitch: Pitch } {
  const range = rangeForClef(minMidi, maxMidi, clefMode)
  const options: { clef: Clef; pitch: Pitch; weight: number }[] = []

  for (let midi = range.min; midi <= range.max; midi++) {
    if (midi === avoidMidi && range.min < range.max) continue
    const clefs = clefsForMidi(midi, clefMode)
    const spellings = isBlackKey(midi) ? [false, true] : [false]
    for (const clef of clefs) {
      for (const preferFlat of spellings) {
        const pitch = midiToPitch(midi, preferFlat)
        // Split between a key's variants, so keys written several ways aren't favoured.
        const share = 1 / (clefs.length * spellings.length)
        options.push({ clef, pitch, weight: share * (weightOf?.(clef, pitch.label) ?? 1) })
      }
    }
  }

  let remaining = Math.random() * options.reduce((sum, o) => sum + o.weight, 0)
  return options.find((option) => (remaining -= option.weight) < 0) ?? options.at(-1)!
}

export function createChallenge(
  settings: TrainerSettings,
  preferences: NotePreferences = {},
): NoteChallenge {
  const { minMidi, maxMidi, clefMode } = settings
  const first = pickNote(minMidi, maxMidi, clefMode, preferences)
  const pitches = [first.pitch]

  // Later notes in a series share the first note's clef, so they follow its limits.
  const count = clampNoteCount(settings.noteCount)
  while (pitches.length < count) {
    pitches.push(pickNote(minMidi, maxMidi, first.clef, preferences).pitch)
  }

  return {
    id: challengeId(),
    pitches,
    cursor: 0,
    clef: first.clef,
    shownAt: performance.now(),
  }
}
