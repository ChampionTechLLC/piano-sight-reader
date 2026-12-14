import { midiToPitch, pickClefForMidi } from './pitch'
import type { Clef, NoteChallenge, Pitch, TrainerSettings } from './types'
import {
  DEFAULT_TRAINER_SETTINGS,
  MAX_NOTE_COUNT,
  MIN_NOTE_COUNT,
} from './types'

function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min
}

function challengeId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`
}

export function randomMidiInRange(minMidi: number, maxMidi: number): number {
  return randomInt(minMidi, maxMidi)
}

export function clampNoteCount(count: number): number {
  return Math.min(MAX_NOTE_COUNT, Math.max(MIN_NOTE_COUNT, Math.round(count)))
}

function pickSharedClef(firstMidi: number, mode: TrainerSettings['clefMode']): Clef {
  if (mode === 'treble' || mode === 'bass') return mode
  return pickClefForMidi(firstMidi, 'both-random')
}

export function createChallenge(
  settings: TrainerSettings = DEFAULT_TRAINER_SETTINGS,
  overrides?: { clef?: Clef; midis?: number[] },
): NoteChallenge {
  const count = clampNoteCount(overrides?.midis?.length ?? settings.noteCount)
  const midis =
    overrides?.midis ??
    Array.from({ length: count }, () =>
      randomMidiInRange(settings.minMidi, settings.maxMidi),
    )

  const clef = overrides?.clef ?? pickSharedClef(midis[0]!, settings.clefMode)
  const pitches: Pitch[] = midis.map((midi) => midiToPitch(midi))

  return {
    id: challengeId(),
    pitches,
    cursor: 0,
    clef,
    shownAt: performance.now(),
  }
}
