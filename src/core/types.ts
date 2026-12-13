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
  pitch: Pitch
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
}

export interface TrainerSettings {
  minMidi: number
  maxMidi: number
  clefMode: 'both-random' | 'treble' | 'bass'
  includeDoubleAccidentals: boolean
}

export const DEFAULT_TRAINER_SETTINGS: TrainerSettings = {
  minMidi: 21,
  maxMidi: 108,
  clefMode: 'both-random',
  includeDoubleAccidentals: false,
}