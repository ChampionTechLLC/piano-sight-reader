import { useCallback, useEffect, useState, useSyncExternalStore } from 'react'
import { midiInputProvider } from '../input/midiInputProvider'

/**
 * Listens to the app-wide MIDI connection while the calling view is on screen.
 * Leaving the view stops its listening but keeps the keyboard connected.
 * Pass stable callbacks.
 */
export function useMidi(
  onPress: (midi: number) => void,
  onRelease?: (midi: number) => void,
) {
  const midiEnabled = useSyncExternalStore(
    midiInputProvider.subscribeStatus,
    midiInputProvider.isConnected,
  )
  const [midiError, setMidiError] = useState<string | null>(null)

  useEffect(
    () =>
      midiInputProvider.addListener({
        onPress: (event) => onPress(event.midi),
        onRelease,
      }),
    [onPress, onRelease],
  )

  const enableMidi = useCallback(async () => {
    setMidiError(null)
    try {
      await midiInputProvider.connect()
    } catch (e) {
      setMidiError(e instanceof Error ? e.message : 'Could not enable MIDI')
    }
  }, [])

  const disableMidi = useCallback(() => midiInputProvider.disconnect(), [])

  return { midiEnabled, midiError, enableMidi, disableMidi }
}
