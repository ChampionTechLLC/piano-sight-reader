import Dexie, { type EntityTable } from 'dexie'
import type { Clef, InputSource } from '../core/types'

export interface AttemptRow {
  id?: number
  challengeId: string
  midi: number
  expectedMidi: number
  pitchLabel: string
  clef: Clef
  correct: boolean
  responseTimeMs: number
  timestamp: number
  inputSource: InputSource
  sequenceIndex?: number
  sequenceLength?: number
}

export interface NoteAggregateRow {
  /** expectedMidi + pitchLabel */
  noteKey: string
  expectedMidi: number
  pitchLabel: string
  attemptCount: number
  correctCount: number
  avgResponseMs: number
  lastAttemptAt: number
}

class SightReaderDB extends Dexie {
  attempts!: EntityTable<AttemptRow, 'id'>

  constructor() {
    super('pianoSightReader')
    this.version(1).stores({
      attempts: '++id, timestamp, expectedMidi, pitchLabel, correct',
    })
    this.version(2).stores({
      attempts: '++id, timestamp, expectedMidi, pitchLabel, correct',
    })
  }
}

export const db = new SightReaderDB()
