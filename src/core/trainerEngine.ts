import { createChallenge } from './noteGenerator'
import type { AnswerRecord, InputSource, NoteChallenge, TrainerSettings } from './types'
import { DEFAULT_TRAINER_SETTINGS } from './types'

export interface SubmitResult {
  record: AnswerRecord
  streak: number
  nextChallenge: NoteChallenge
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

  updateSettings(settings: TrainerSettings): void {
    this.settings = settings
  }

  submit(midi: number, inputSource: InputSource): SubmitResult {
    const correct = midi === this.current.pitch.midi
    const responseTimeMs = Math.max(0, Math.round(performance.now() - this.current.shownAt))

    const record: AnswerRecord = {
      challengeId: this.current.id,
      midi,
      expectedMidi: this.current.pitch.midi,
      clef: this.current.clef,
      pitchLabel: this.current.pitch.label,
      correct,
      responseTimeMs,
      timestamp: Date.now(),
      inputSource,
    }

    if (correct) {
      this.streak += 1
    } else {
      this.streak = 0
    }

    this.current = createChallenge(this.settings)

    return {
      record,
      streak: this.streak,
      nextChallenge: this.current,
    }
  }
}