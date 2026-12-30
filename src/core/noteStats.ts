import type { AnswerRecord, Clef } from './types'

/** One time a note was shown, from first appearing until it was played correctly. */
export interface Reading {
  id: string
  midi: number
  clef: Clef
  pitchLabel: string
  firstTry: boolean
  /** Total time including misses, or null if it was never played correctly. */
  timeMs: number | null
  at: number
}

/** How a note is going, as written: clef and sharp/flat spelling count separately. */
export interface NoteSummary {
  key: string
  midi: number
  clef: Clef
  pitchLabel: string
  timesSeen: number
  firstTryRate: number
  avgTimeMs: number | null
  lastSeenAt: number
  /** Same measures over the latest readings only, which is what weakness is based on. */
  recentFirstTryRate: number
  recentTypicalMs: number | null
  /** How much more often to show this note. 1 is normal. */
  weight: number
}

type Attempt = Pick<
  AnswerRecord,
  | 'challengeId'
  | 'expectedMidi'
  | 'clef'
  | 'pitchLabel'
  | 'correct'
  | 'responseTimeMs'
  | 'timestamp'
> & { sequenceIndex?: number }

const RECENT_READINGS = 10
/** Readings needed before a note is judged on its own results. */
export const MIN_READINGS = 3
export const NEW_NOTE_WEIGHT = 2
const MISS_WEIGHT = 4
const SLOW_WEIGHT = 2
const MAX_SLOWNESS = 3

export function readingId(challengeId: string, sequenceIndex = 0): string {
  return `${challengeId}:${sequenceIndex}`
}

export function noteKey(clef: Clef, pitchLabel: string): string {
  return `${clef}:${pitchLabel}`
}

/**
 * Combines each note's presses into one reading. The saved time restarts after every
 * miss, so adding them up gives the full time. Expects attempts oldest first.
 */
export function readingsFromAttempts(attempts: Attempt[]): Reading[] {
  const readings = new Map<string, Reading>()
  const elapsed = new Map<string, number>()

  for (const attempt of attempts) {
    const id = readingId(attempt.challengeId, attempt.sequenceIndex)
    const total = (elapsed.get(id) ?? 0) + attempt.responseTimeMs
    elapsed.set(id, total)

    const existing = readings.get(id)
    readings.set(id, {
      id,
      midi: attempt.expectedMidi,
      clef: attempt.clef,
      pitchLabel: attempt.pitchLabel,
      firstTry: existing ? existing.firstTry : attempt.correct,
      timeMs: attempt.correct ? total : null,
      at: attempt.timestamp,
    })
  }
  return [...readings.values()]
}

function median(values: number[]): number | null {
  if (values.length === 0) return null
  const sorted = [...values].sort((a, b) => a - b)
  const middle = Math.floor(sorted.length / 2)
  return sorted.length % 2 === 1
    ? sorted[middle]!
    : (sorted[middle - 1]! + sorted[middle]!) / 2
}

function firstTryRate(readings: Reading[]): number {
  return readings.filter((r) => r.firstTry).length / readings.length
}

function times(readings: Reading[]): number[] {
  return readings.flatMap((r) => (r.timeMs === null ? [] : [r.timeMs]))
}

export function summarizeNotes(readings: Iterable<Reading>): Map<string, NoteSummary> {
  const byNote = new Map<string, Reading[]>()
  for (const reading of readings) {
    const key = noteKey(reading.clef, reading.pitchLabel)
    const group = byNote.get(key)
    if (group) group.push(reading)
    else byNote.set(key, [reading])
  }

  const summaries = new Map<string, NoteSummary>()
  for (const [key, group] of byNote) {
    group.sort((a, b) => a.at - b.at)
    const recent = group.slice(-RECENT_READINGS)
    const latest = group.at(-1)!
    const allTimes = times(group)
    summaries.set(key, {
      key,
      midi: latest.midi,
      clef: latest.clef,
      pitchLabel: latest.pitchLabel,
      timesSeen: group.length,
      firstTryRate: firstTryRate(group),
      avgTimeMs:
        allTimes.length > 0
          ? allTimes.reduce((sum, ms) => sum + ms, 0) / allTimes.length
          : null,
      lastSeenAt: latest.at,
      recentFirstTryRate: firstTryRate(recent),
      // The median ignores the odd long pause, such as walking away mid-note.
      recentTypicalMs: median(times(recent)),
      weight: NEW_NOTE_WEIGHT,
    })
  }

  const normalMs = median(
    [...summaries.values()].flatMap((s) =>
      s.recentTypicalMs === null ? [] : [s.recentTypicalMs],
    ),
  )
  for (const summary of summaries.values()) {
    if (summary.timesSeen < MIN_READINGS) continue
    const slowness =
      summary.recentTypicalMs !== null && normalMs
        ? Math.min(MAX_SLOWNESS, Math.max(1, summary.recentTypicalMs / normalMs))
        : 1
    summary.weight =
      1 + MISS_WEIGHT * (1 - summary.recentFirstTryRate) + SLOW_WEIGHT * (slowness - 1)
  }
  return summaries
}

/** Notes shown noticeably more often than normal, weakest first. */
export function weakestNotes(summaries: Iterable<NoteSummary>, limit: number): NoteSummary[] {
  return [...summaries]
    .filter((s) => s.timesSeen >= MIN_READINGS && s.weight >= 1.2)
    .sort((a, b) => b.weight - a.weight)
    .slice(0, limit)
}
