import { useEffect } from 'react'

/**
 * Keeps the screen on while active. Playing a MIDI keyboard doesn't count as touching
 * the phone, so it would otherwise lock mid-practice.
 */
export function useWakeLock(active: boolean) {
  useEffect(() => {
    if (!active || !('wakeLock' in navigator)) return
    let lock: WakeLockSentinel | null = null
    let stopped = false

    // The browser drops the lock whenever the page is hidden, so ask again on return.
    const request = async () => {
      if (document.visibilityState !== 'visible') return
      try {
        const next = await navigator.wakeLock.request('screen')
        if (stopped) void next.release()
        else lock = next
      } catch {
        // Refused, for example in Low Power Mode. Practice still works without it.
      }
    }

    void request()
    document.addEventListener('visibilitychange', request)
    return () => {
      stopped = true
      document.removeEventListener('visibilitychange', request)
      void lock?.release()
    }
  }, [active])
}
