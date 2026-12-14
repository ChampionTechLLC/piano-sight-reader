import type { AnswerRecord } from '../core/types'
import { db, type AttemptRow, type NoteAggregateRow } from './database'

export async function saveAttempt(record: AnswerRecord): Promise<number> {
  const row: Omit<AttemptRow, 'id'> = {
    challengeId: record.challengeId,
    midi: record.midi,
    expectedMidi: record.expectedMidi,
    pitchLabel: record.pitchLabel,
    clef: record.clef,
    correct: record.correct,
    responseTimeMs: record.responseTimeMs,
    timestamp: record.timestamp,
    inputSource: record.inputSource,
    sequenceIndex: record.sequenceIndex,
    sequenceLength: record.sequenceLength,
  }
  const id = await db.attempts.add(row)
  if (id === undefined) {
    throw new Error('Failed to save attempt')
  }
  return id
}

export async function getRecentAttempts(limit = 50): Promise<AttemptRow[]> {
  return db.attempts.orderBy('timestamp').reverse().limit(limit).toArray()
}

export async function getNoteAggregates(): Promise<NoteAggregateRow[]> {
  const attempts = await db.attempts.toArray()
  const map = new Map<string, NoteAggregateRow>()

  for (const a of attempts) {
    const noteKey = `${a.expectedMidi}:${a.pitchLabel}`
    const existing = map.get(noteKey)
    if (!existing) {
      map.set(noteKey, {
        noteKey,
        expectedMidi: a.expectedMidi,
        pitchLabel: a.pitchLabel,
        attemptCount: 1,
        correctCount: a.correct ? 1 : 0,
        avgResponseMs: a.responseTimeMs,
        lastAttemptAt: a.timestamp,
      })
    } else {
      const n = existing.attemptCount + 1
      existing.attemptCount = n
      existing.correctCount += a.correct ? 1 : 0
      existing.avgResponseMs =
        (existing.avgResponseMs * (n - 1) + a.responseTimeMs) / n
      existing.lastAttemptAt = Math.max(existing.lastAttemptAt, a.timestamp)
    }
  }

  return [...map.values()].sort((a, b) => a.expectedMidi - b.expectedMidi)
}

export async function exportAttemptsJson(): Promise<string> {
  const rows = await db.attempts.orderBy('timestamp').toArray()
  return JSON.stringify(rows, null, 2)
}

export async function clearAllAttempts(): Promise<void> {
  await db.attempts.clear()
}
