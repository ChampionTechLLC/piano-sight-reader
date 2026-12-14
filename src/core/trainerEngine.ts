import { createChallenge } from './noteGenerator'
import type { AnswerRecord, InputSource, NoteChallenge, TrainerSettings } from './types'
import { DEFAULT_TRAINER_SETTINGS } from './types'

export interface SubmitResult {
  record: AnswerRecord
  streak: number
  nextChallenge: NoteChallenge
  /** True when the full on-screen series was completed by this press. */
  sequenceComplete: boolean
}

export class TrainerEngine {
  private streak = 0
  private settings: TrainerSettings
  private current: NoteChallenge

  constructor(settings: TrainerSettings = DEFAULT_TRAINER_SETTINGS) {
    this.settings = settings
    this.current = createChallenge(settings)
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

  updateSettings(settings: TrainerSettings, refreshChallenge = true): NoteChallenge {
    this.settings = { ...settings }
    if (refreshChallenge) {
      this.current = createChallenge(this.settings)
    }
    return this.current
  }

  submit(midi: number, inputSource: InputSource): SubmitResult {
    const expected = this.current.pitches[this.current.cursor]!
    const correct = midi === expected.midi
    const responseTimeMs = Math.max(0, Math.round(performance.now() - this.current.shownAt))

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
      const nextCursor = this.current.cursor + 1
      if (nextCursor >= this.current.pitches.length) {
        sequenceComplete = true
        this.current = createChallenge(this.settings)
      } else {
        this.current = {
          ...this.current,
          cursor: nextCursor,
          shownAt: performance.now(),
        }
      }
    } else {
      this.streak = 0
      // Keep the same note until answered correctly; reset timer for the next try.
      this.current = { ...this.current, shownAt: performance.now() }
    }

    return {
      record,
      streak: this.streak,
      nextChallenge: this.current,
      sequenceComplete,
    }
  }
}
