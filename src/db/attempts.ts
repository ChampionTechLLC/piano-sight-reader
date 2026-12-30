import { readingsFromAttempts, type Reading } from '../core/noteStats'
import type { AnswerRecord } from '../core/types'
import { db, type AttemptRow } from './database'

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

export async function getReadings(): Promise<Reading[]> {
  return readingsFromAttempts(await db.attempts.orderBy('timestamp').toArray())
}

export async function exportAttemptsJson(): Promise<string> {
  const rows = await db.attempts.orderBy('timestamp').toArray()
  return JSON.stringify(rows, null, 2)
}

export async function clearAllAttempts(): Promise<void> {
  await db.attempts.clear()
}
