import { useCallback, useMemo, useState } from 'react'
import { tonePlayer } from '../audio/tonePlayer'
import { midiInRange, midiToPitch, PIANO_MAX_MIDI, PIANO_MIN_MIDI } from '../core/pitch'
import { loadSettings, saveSettings } from '../core/settings'
import type { TrainerSettings } from '../core/types'
import { useMidi } from './useMidi'

/** Shows every key while it is held. Nothing here is scored or saved to stats. */
export function useFreePlay() {
  const [clefMode, setClefModeState] = useState(() => loadSettings().clefMode)
  /** Keys currently down, lowest first. */
  const [heldKeys, setHeldKeys] = useState<number[]>([])

  const pressKey = useCallback((midi: number) => {
    if (!midiInRange(midi, PIANO_MIN_MIDI, PIANO_MAX_MIDI)) return
    tonePlayer.playMidi(midi)
    setHeldKeys((held) =>
      held.includes(midi) ? held : [...held, midi].sort((a, b) => a - b),
    )
  }, [])

  const releaseKey = useCallback((midi: number) => {
    setHeldKeys((held) => held.filter((key) => key !== midi))
  }, [])

  const midi = useMidi(pressKey, releaseKey)

  const pitches = useMemo(
    () => heldKeys.map((key) => midiToPitch(key, false)),
    [heldKeys],
  )

  const setClefMode = useCallback((next: TrainerSettings['clefMode']) => {
    setClefModeState(next)
    saveSettings({ ...loadSettings(), clefMode: next })
  }, [])

  return { clefMode, setClefMode, pitches, pressKey, releaseKey, ...midi }
}
