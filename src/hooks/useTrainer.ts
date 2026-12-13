import { useCallback, useEffect, useRef, useState } from 'react'
import { TrainerEngine } from '../core/trainerEngine'
import type { InputSource, NoteChallenge } from '../core/types'
import { saveAttempt } from '../db/attempts'
import { digitalPianoProvider } from '../input/digitalPianoProvider'
import { midiInputProvider } from '../input/midiInputProvider'

export interface TrainerFeedback {
  correct: boolean
  pressedMidi: number
  responseTimeMs: number
}

export function useTrainer() {
  const engineRef = useRef(new TrainerEngine())
  const [challenge, setChallenge] = useState<NoteChallenge>(() =>
    engineRef.current.getChallenge(),
  )
  const [streak, setStreak] = useState(0)
  const [feedback, setFeedback] = useState<TrainerFeedback | null>(null)
  const [midiEnabled, setMidiEnabled] = useState(false)
  const [midiError, setMidiError] = useState<string | null>(null)
  const feedbackTimer = useRef<number | null>(null)

  const clearFeedbackSoon = useCallback(() => {
    if (feedbackTimer.current) window.clearTimeout(feedbackTimer.current)
    feedbackTimer.current = window.setTimeout(() => setFeedback(null), 500)
  }, [])

  const handleNote = useCallback(
    async (midi: number, inputSource: InputSource) => {
      const result = engineRef.current.submit(midi, inputSource)
      setStreak(result.streak)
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

  return {
    challenge,
    streak,
    feedback,
    pressKey,
    midiEnabled,
    midiError,
    enableMidi,
    disableMidi,
  }
}