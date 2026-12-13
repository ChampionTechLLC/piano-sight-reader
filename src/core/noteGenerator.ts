import { midiToPitch, pickClefForMidi } from './pitch'
import type { Clef, NoteChallenge, TrainerSettings } from './types'
import { DEFAULT_TRAINER_SETTINGS } from './types'

function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min
}

function challengeId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`
}

export function randomMidiInRange(minMidi: number, maxMidi: number): number {
  return randomInt(minMidi, maxMidi)
}

export function createChallenge(
  settings: TrainerSettings = DEFAULT_TRAINER_SETTINGS,
  overrides?: { clef?: Clef; midi?: number },
): NoteChallenge {
  const midi = overrides?.midi ?? randomMidiInRange(settings.minMidi, settings.maxMidi)
  const clef = overrides?.clef ?? pickClefForMidi(midi, settings.clefMode)
  const pitch = midiToPitch(midi)
  return {
    id: challengeId(),
    pitch,
    clef,
    shownAt: performance.now(),
  }
}

/** Future: multi-note sequences */
export function createChallengeBatch(
  count: number,
  settings?: TrainerSettings,
): NoteChallenge[] {
  return Array.from({ length: count }, () => createChallenge(settings))
}