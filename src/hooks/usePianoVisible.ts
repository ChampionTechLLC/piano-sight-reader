import { useCallback, useState } from 'react'
import { useIsPhone } from './useIsPhone'

const STORAGE_KEY = 'piano-sight-reader:show-piano'

/**
 * Whether the on-screen piano is shown. Remembered across tabs and visits.
 * Phones never show it, because 88 keys are too small to tap.
 */
export function usePianoVisible() {
  const pianoAvailable = !useIsPhone()
  const [wantsPiano, setWantsPiano] = useState(
    () => localStorage.getItem(STORAGE_KEY) !== 'false',
  )

  const togglePiano = useCallback(() => {
    const next = !wantsPiano
    localStorage.setItem(STORAGE_KEY, String(next))
    setWantsPiano(next)
  }, [wantsPiano])

  return { pianoAvailable, pianoVisible: pianoAvailable && wantsPiano, togglePiano }
}
