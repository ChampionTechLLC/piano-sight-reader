import { useSyncExternalStore } from 'react'

/** Touch devices whose short side is phone-sized, in either orientation. */
const phoneQuery = window.matchMedia(
  '(pointer: coarse) and (max-width: 500px), (pointer: coarse) and (max-height: 500px)',
)

function subscribe(onChange: () => void) {
  phoneQuery.addEventListener('change', onChange)
  return () => phoneQuery.removeEventListener('change', onChange)
}

export function useIsPhone(): boolean {
  return useSyncExternalStore(subscribe, () => phoneQuery.matches)
}
