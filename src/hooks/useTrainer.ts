import { useCallback, useEffect, useRef, useState } from 'react'
import { TrainerEngine } from '../core/trainerEngine'
import { clampNoteCount } from '../core/noteGenerator'
import { loadSettings, saveSettings } from '../core/settings'
import type { InputSource, NoteChallenge, TrainerSettings } from '../core/types'
import { tonePlayer } from '../audio/tonePlayer'
import { saveAttempt } from '../db/attempts'
import { digitalPianoProvider } from '../input/digitalPianoProvider'
import { midiInputProvider } from '../input/midiInputProvider'

const BEST_STREAK_STORAGE_KEY = 'piano-sight-reader:best-streak'

function loadBestStreak(): number {
  try {
    const raw = localStorage.getItem(BEST_STREAK_STORAGE_KEY)
    const value = raw == null ? 0 : Number(raw)
    return Number.isFinite(value) && value > 0 ? Math.floor(value) : 0
  } catch {
    return 0
  }
}

export interface TrainerFeedback {
  correct: boolean
  pressedMidi: number
  responseTimeMs: number
}

export function useTrainer() {
  const [settings, setSettings] = useState<TrainerSettings>(() => loadSettings())
  const engineRef = useRef(new TrainerEngine(settings))
  const [challenge, setChallenge] = useState<NoteChallenge>(() =>
    engineRef.current.getChallenge(),
  )
  const [streak, setStreak] = useState(0)
  const [bestStreak, setBestStreak] = useState(() => loadBestStreak())
  const [feedback, setFeedback] = useState<TrainerFeedback | null>(null)
  const [midiEnabled, setMidiEnabled] = useState(false)
  const [midiError, setMidiError] = useState<string | null>(null)
  const feedbackTimer = useRef<number | null>(null)
  const lastHandledRef = useRef<{ midi: number; at: number } | null>(null)

  const clearFeedbackSoon = useCallback(() => {
    if (feedbackTimer.current) window.clearTimeout(feedbackTimer.current)
    feedbackTimer.current = window.setTimeout(() => setFeedback(null), 500)
  }, [])

  const handleNote = useCallback(
    async (midi: number, inputSource: InputSource) => {
      // Guard against double-fires (react-piano gliss / mouseenter flicker after a hit).
      const now = performance.now()
      const last = lastHandledRef.current
      if (last && last.midi === midi && now - last.at < 350) {
        return
      }
      lastHandledRef.current = { midi, at: now }

      tonePlayer.playMidi(midi)
      const result = engineRef.current.submit(midi, inputSource)
      setStreak(result.streak)
      setBestStreak((prev) => {
        if (result.streak <= prev) return prev
        localStorage.setItem(BEST_STREAK_STORAGE_KEY, String(result.streak))
        return result.streak
      })
      setChallenge(result.nextChallenge)
      setFeedback({
        correct: result.record.correct,
        pressedMidi: midi,
        responseTimeMs: result.record.responseTimeMs,
      })
      clearFeedbackSoon()
      await saveAttempt(result.record)
    },
    [clearFeedbackSoon],
  )

  useEffect(() => {
    void digitalPianoProvider.connect((event) => {
      void handleNote(event.midi, 'digital-piano')
    })
    return () => digitalPianoProvider.disconnect()
  }, [handleNote])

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

  const updateSettings = useCallback((next: TrainerSettings) => {
    const normalized: TrainerSettings = {
      ...next,
      minMidi: Math.min(next.minMidi, next.maxMidi),
      maxMidi: Math.max(next.minMidi, next.maxMidi),
      noteCount: clampNoteCount(next.noteCount),
    }
    setSettings(normalized)
    saveSettings(normalized)
    const refreshed = engineRef.current.updateSettings(normalized, true)
    setChallenge(refreshed)
    setFeedback(null)
  }, [])

  return {
    challenge,
    streak,
    bestStreak,
    feedback,
    pressKey,
    settings,
    updateSettings,
    midiEnabled,
    midiError,
    enableMidi,
    disableMidi,
  }
}
