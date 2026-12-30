import { createChallenge } from './noteGenerator'
import {
  NEW_NOTE_WEIGHT,
  noteKey,
  readingId,
  summarizeNotes,
  type Reading,
} from './noteStats'
import type { AnswerRecord, InputSource, NoteChallenge, TrainerSettings } from './types'
import { DEFAULT_TRAINER_SETTINGS } from './types'

export interface SubmitResult {
  record: AnswerRecord
  /** Time since the note first appeared, including any misses. */
  totalTimeMs: number
  streak: number
  nextChallenge: NoteChallenge
  /** True when the full on-screen series was completed by this press. */
  sequenceComplete: boolean
}

export class TrainerEngine {
  private streak = 0
  private settings: TrainerSettings
  private current: NoteChallenge
  /** Unlike `current.shownAt`, this isn't reset by a miss. */
  private firstShownAt: number
  private missed = false
  /** Past results, keyed by reading id. */
  private readings = new Map<string, Reading>()

  constructor(settings: TrainerSettings = DEFAULT_TRAINER_SETTINGS) {
    this.settings = settings
    this.current = createChallenge(settings)
    this.firstShownAt = this.current.shownAt
  }

  getChallenge(): NoteChallenge {
    return this.current
  }

  getStreak(): number {
    return this.streak
  }

  getSettings(): TrainerSettings {
    return { ...this.settings }
  }

  /** Adds saved results, which take effect from the next note. */
  loadHistory(readings: Reading[]): void {
    for (const reading of readings) this.readings.set(reading.id, reading)
  }

  updateSettings(settings: TrainerSettings, refreshChallenge = true): NoteChallenge {
    this.settings = { ...settings }
    if (refreshChallenge) this.show(this.nextChallenge())
    return this.current
  }

  submit(midi: number, inputSource: InputSource): SubmitResult {
    const expected = this.current.pitches[this.current.cursor]!
    const correct = midi === expected.midi
    const now = performance.now()
    const responseTimeMs = Math.max(0, Math.round(now - this.current.shownAt))
    const totalTimeMs = Math.max(0, Math.round(now - this.firstShownAt))

    const record: AnswerRecord = {
      challengeId: this.current.id,
      midi,
      expectedMidi: expected.midi,
      clef: this.current.clef,
      pitchLabel: expected.label,
      correct,
      responseTimeMs,
      timestamp: Date.now(),
      inputSource,
      sequenceIndex: this.current.cursor,
      sequenceLength: this.current.pitches.length,
    }

    let sequenceComplete = false

    if (correct) {
      this.streak += 1
      const id = readingId(record.challengeId, record.sequenceIndex)
      this.readings.set(id, {
        id,
        midi: expected.midi,
        clef: record.clef,
        pitchLabel: record.pitchLabel,
        firstTry: !this.missed,
        timeMs: totalTimeMs,
        at: record.timestamp,
      })

      const nextCursor = this.current.cursor + 1
      if (nextCursor >= this.current.pitches.length) {
        sequenceComplete = true
        this.show(this.nextChallenge(expected.midi))
      } else {
        this.show({ ...this.current, cursor: nextCursor, shownAt: performance.now() })
      }
    } else {
      this.streak = 0
      this.missed = true
      // Keep the same note until answered correctly; reset timer for the next try.
      this.current = { ...this.current, shownAt: performance.now() }
    }

    return {
      record,
      totalTimeMs,
      streak: this.streak,
      nextChallenge: this.current,
      sequenceComplete,
    }
  }

  private show(challenge: NoteChallenge): void {
    this.current = challenge
    this.firstShownAt = challenge.shownAt
    this.missed = false
  }

  private nextChallenge(previousMidi?: number): NoteChallenge {
    if (!this.settings.focusWeakNotes) return createChallenge(this.settings)
    const summaries = summarizeNotes(this.readings.values())
    return createChallenge(this.settings, {
      weightOf: (clef, label) =>
        summaries.get(noteKey(clef, label))?.weight ?? NEW_NOTE_WEIGHT,
      avoidMidi: previousMidi,
    })
  }
}
