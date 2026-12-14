import type { AnswerRecord } from './types'

export const GAME_NOTE_COUNT = 100

export interface NoteStat {
  pitchLabel: string
  expectedMidi: number
  responseTimeMs: number
}

export interface GameScorecard {
  totalNotes: number
  correctCount: number
  attemptCount: number
  accuracyPercent: number
  overallTimeMs: number
  fastestNote: NoteStat | null
  slowestNote: NoteStat | null
}

export function noteStatFromRecord(record: AnswerRecord): NoteStat {
  return {
    pitchLabel: record.pitchLabel,
    expectedMidi: record.expectedMidi,
    responseTimeMs: record.responseTimeMs,
  }
}

export function buildGameScorecard(
  attempts: AnswerRecord[],
  overallTimeMs: number,
  totalNotes = GAME_NOTE_COUNT,
): GameScorecard {
  const attemptCount = attempts.length
  const correct = attempts.filter((a) => a.correct)
  const correctCount = correct.length
  const accuracyPercent =
    attemptCount === 0 ? 0 : Math.round((correctCount / attemptCount) * 1000) / 10

  let fastestNote: NoteStat | null = null
  let slowestNote: NoteStat | null = null

  for (const a of correct) {
    const stat = noteStatFromRecord(a)
    if (!fastestNote || a.responseTimeMs < fastestNote.responseTimeMs) {
      fastestNote = stat
    }
    if (!slowestNote || a.responseTimeMs > slowestNote.responseTimeMs) {
      slowestNote = stat
    }
  }

  return {
    totalNotes,
    correctCount,
    attemptCount,
    accuracyPercent,
    overallTimeMs,
    fastestNote,
    slowestNote,
  }
}

export function formatDuration(ms: number): string {
  const totalSec = Math.max(0, Math.round(ms / 1000))
  const minutes = Math.floor(totalSec / 60)
  const seconds = totalSec % 60
  if (minutes === 0) return `${seconds}s`
  return `${minutes}m ${seconds.toString().padStart(2, '0')}s`
}
