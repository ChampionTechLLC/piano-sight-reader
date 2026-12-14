import { useCallback, useEffect, useRef, useState } from 'react'
import { TrainerEngine } from '../core/trainerEngine'
import {
  buildGameScorecard,
  GAME_NOTE_COUNT,
  noteStatFromRecord,
  type GameScorecard,
  type NoteStat,
} from '../core/gameScoring'
import { gameSettingsFrom, loadSettings, saveSettings } from '../core/settings'
import { clampNoteCount } from '../core/noteGenerator'
import type { AnswerRecord, InputSource, NoteChallenge, TrainerSettings } from '../core/types'
import { tonePlayer } from '../audio/tonePlayer'
import { saveAttempt } from '../db/attempts'
import { digitalPianoProvider } from '../input/digitalPianoProvider'
import { midiInputProvider } from '../input/midiInputProvider'

export type GamePhase = 'idle' | 'running' | 'finished'

export interface GameFeedback {
  correct: boolean
  pressedMidi: number
  responseTimeMs: number
}

export function useGame() {
  const [settings, setSettings] = useState<TrainerSettings>(() => loadSettings())
  const engineRef = useRef(new TrainerEngine(gameSettingsFrom(settings)))
  const [phase, setPhase] = useState<GamePhase>('idle')
  const [challenge, setChallenge] = useState<NoteChallenge>(() =>
    engineRef.current.getChallenge(),
  )
  const [completedNotes, setCompletedNotes] = useState(0)
  const [elapsedMs, setElapsedMs] = useState(0)
  const [feedback, setFeedback] = useState<GameFeedback | null>(null)
  const [scorecard, setScorecard] = useState<GameScorecard | null>(null)
  const [fastestNote, setFastestNote] = useState<NoteStat | null>(null)
  const [slowestNote, setSlowestNote] = useState<NoteStat | null>(null)
  const [midiEnabled, setMidiEnabled] = useState(false)
  const [midiError, setMidiError] = useState<string | null>(null)

  const attemptsRef = useRef<AnswerRecord[]>([])
  const startedAtRef = useRef<number | null>(null)
  const completedRef = useRef(0)
  const phaseRef = useRef<GamePhase>('idle')
  const feedbackTimer = useRef<number | null>(null)
  const lastHandledRef = useRef<{ midi: number; at: number } | null>(null)
  const tickTimer = useRef<number | null>(null)
  const fastestRef = useRef<NoteStat | null>(null)
  const slowestRef = useRef<NoteStat | null>(null)

  phaseRef.current = phase

  const clearFeedbackSoon = useCallback(() => {
    if (feedbackTimer.current) window.clearTimeout(feedbackTimer.current)
    feedbackTimer.current = window.setTimeout(() => setFeedback(null), 500)
  }, [])

  const stopTicker = useCallback(() => {
    if (tickTimer.current) {
      window.clearInterval(tickTimer.current)
      tickTimer.current = null
    }
  }, [])

  const startGame = useCallback(() => {
    const gameSettings = gameSettingsFrom(settings)
    engineRef.current = new TrainerEngine(gameSettings)
    attemptsRef.current = []
    completedRef.current = 0
    fastestRef.current = null
    slowestRef.current = null
    startedAtRef.current = performance.now()
    setCompletedNotes(0)
    setElapsedMs(0)
    setScorecard(null)
    setFeedback(null)
    setFastestNote(null)
    setSlowestNote(null)
    setChallenge(engineRef.current.getChallenge())
    setPhase('running')

    stopTicker()
    tickTimer.current = window.setInterval(() => {
      if (startedAtRef.current == null) return
      setElapsedMs(Math.round(performance.now() - startedAtRef.current))
    }, 100)
  }, [settings, stopTicker])

  const finishGame = useCallback(
    (attempts: AnswerRecord[]) => {
      stopTicker()
      const overallTimeMs =
        startedAtRef.current == null
          ? 0
          : Math.round(performance.now() - startedAtRef.current)
      setElapsedMs(overallTimeMs)
      setScorecard(buildGameScorecard(attempts, overallTimeMs, GAME_NOTE_COUNT))
      setPhase('finished')
    },
    [stopTicker],
  )

  const handleNote = useCallback(
    async (midi: number, inputSource: InputSource) => {
      if (phaseRef.current !== 'running') return

      const now = performance.now()
      const last = lastHandledRef.current
      if (last && last.midi === midi && now - last.at < 350) return
      lastHandledRef.current = { midi, at: now }

      tonePlayer.playMidi(midi)
      const result = engineRef.current.submit(midi, inputSource)
      attemptsRef.current = [...attemptsRef.current, result.record]

      setFeedback({
        correct: result.record.correct,
        pressedMidi: midi,
        responseTimeMs: result.record.responseTimeMs,
      })
      clearFeedbackSoon()

      if (result.record.correct) {
        const stat = noteStatFromRecord(result.record)
        if (
          !fastestRef.current ||
          stat.responseTimeMs < fastestRef.current.responseTimeMs
        ) {
          fastestRef.current = stat
          setFastestNote(stat)
        }
        if (
          !slowestRef.current ||
          stat.responseTimeMs > slowestRef.current.responseTimeMs
        ) {
          slowestRef.current = stat
          setSlowestNote(stat)
        }
      }

      await saveAttempt(result.record)

      if (result.record.correct && result.sequenceComplete) {
        completedRef.current += 1
        setCompletedNotes(completedRef.current)
        if (completedRef.current >= GAME_NOTE_COUNT) {
          finishGame(attemptsRef.current)
          return
        }
      }

      setChallenge(result.nextChallenge)
    },
    [clearFeedbackSoon, finishGame],
  )

  useEffect(() => {
    void digitalPianoProvider.connect((event) => {
      void handleNote(event.midi, 'digital-piano')
    })
    return () => digitalPianoProvider.disconnect()
  }, [handleNote])

  useEffect(() => {
    return () => {
      stopTicker()
      if (feedbackTimer.current) window.clearTimeout(feedbackTimer.current)
    }
  }, [stopTicker])

  const enableMidi = useCallback(async () => {
    setMidiError(null)
    try {
      await midiInputProvider.connect((event) => {
        void handleNote(event.midi, 'midi')
      })
      setMidiEnabled(true)
    } catch (e) {
      setMidiError(e instanceof Error ? e.message : 'Could not enable MIDI')
      setMidiEnabled(false)
    }
  }, [handleNote])

  const disableMidi = useCallback(() => {
    midiInputProvider.disconnect()
    setMidiEnabled(false)
  }, [])

  const pressKey = useCallback((midi: number) => {
    digitalPianoProvider.emit(midi)
  }, [])

  const updateSettings = useCallback(
    (next: TrainerSettings) => {
      if (phaseRef.current === 'running') return
      const normalized: TrainerSettings = {
        ...next,
        minMidi: Math.min(next.minMidi, next.maxMidi),
        maxMidi: Math.max(next.minMidi, next.maxMidi),
        noteCount: clampNoteCount(next.noteCount),
      }
      setSettings(normalized)
      saveSettings(normalized)
      engineRef.current = new TrainerEngine(gameSettingsFrom(normalized))
      setChallenge(engineRef.current.getChallenge())
    },
    [],
  )

  const playAgain = useCallback(() => {
    startGame()
  }, [startGame])

  const backToStart = useCallback(() => {
    stopTicker()
    setPhase('idle')
    setScorecard(null)
    setFeedback(null)
    setFastestNote(null)
    setSlowestNote(null)
    setCompletedNotes(0)
    setElapsedMs(0)
  }, [stopTicker])

  return {
    phase,
    challenge,
    completedNotes,
    totalNotes: GAME_NOTE_COUNT,
    elapsedMs,
    feedback,
    fastestNote,
    slowestNote,
    scorecard,
    settings,
    updateSettings,
    startGame,
    playAgain,
    backToStart,
    pressKey,
    midiEnabled,
    midiError,
    enableMidi,
    disableMidi,
  }
}