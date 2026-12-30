export type Clef = 'treble' | 'bass'

export type InputSource = 'digital-piano' | 'midi' | 'computer-keyboard'

export type AccidentalDisplay = 'sharp' | 'flat' | 'natural'

export interface Pitch {
  midi: number
  /** VexFlow key, e.g. `c/4`, `f#/4`, `bb/3` */
  vexKey: string
  letter: string
  accidental: AccidentalDisplay
  octave: number
  label: string
}

export interface NoteChallenge {
  id: string
  /** One or more pitches shown together on a single clef (left → right). */
  pitches: Pitch[]
  /** Index of the next pitch the player must hit. */
  cursor: number
  clef: Clef
  shownAt: number
}

export interface AnswerRecord {
  challengeId: string
  midi: number
  expectedMidi: number
  clef: Clef
  pitchLabel: string
  correct: boolean
  responseTimeMs: number
  timestamp: number
  inputSource: InputSource
  /** Position in the on-screen series (0-based). */
  sequenceIndex: number
  sequenceLength: number
}

export interface TrainerSettings {
  minMidi: number
  maxMidi: number
  clefMode: 'both-random' | 'treble' | 'bass'
  /** How many notes appear at once (1–10). */
  noteCount: number
  /** Show notes that are missed or slow more often. */
  focusWeakNotes: boolean
  includeDoubleAccidentals: boolean
}

export const DEFAULT_TRAINER_SETTINGS: TrainerSettings = {
  // Recommended range for both clefs: A1–E6.
  minMidi: 33,
  maxMidi: 88,
  clefMode: 'both-random',
  noteCount: 1,
  focusWeakNotes: true,
  includeDoubleAccidentals: false,
}

export const MIN_NOTE_COUNT = 1
export const MAX_NOTE_COUNT = 10
