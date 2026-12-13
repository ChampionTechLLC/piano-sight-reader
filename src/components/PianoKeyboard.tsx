import { useMemo } from 'react'
import { isBlackKey, PIANO_MAX_MIDI, PIANO_MIN_MIDI } from '../core/pitch'

const WHITE_W = 20
const WHITE_H = 132
const BLACK_W = 12
const BLACK_H = 84

export interface PianoKeyboardProps {
  onKeyPress: (midi: number) => void
  highlightMidi?: number | null
  feedbackCorrect?: boolean | null
}

interface KeyLayout {
  midi: number
  isBlack: boolean
  whiteIndex: number
}

function buildKeys(): KeyLayout[] {
  const keys: KeyLayout[] = []
  let whiteIndex = 0
  for (let midi = PIANO_MIN_MIDI; midi <= PIANO_MAX_MIDI; midi += 1) {
    const black = isBlackKey(midi)
    if (!black) {
      keys.push({ midi, isBlack: false, whiteIndex })
      whiteIndex += 1
    } else {
      keys.push({ midi, isBlack: true, whiteIndex: whiteIndex - 1 })
    }
  }
  return keys
}

const ALL_KEYS = buildKeys()
const WHITE_COUNT = ALL_KEYS.filter((k) => !k.isBlack).length
const TOTAL_WIDTH = WHITE_COUNT * WHITE_W

export function PianoKeyboard({
  onKeyPress,
  highlightMidi,
  feedbackCorrect,
}: PianoKeyboardProps) {
  const blackOffset = useMemo(() => {
    const map = new Map<number, number>()
    for (const k of ALL_KEYS) {
      if (!k.isBlack) continue
      const prevWhite = ALL_KEYS.filter((w) => !w.isBlack && w.midi < k.midi).length
      map.set(k.midi, prevWhite * WHITE_W - BLACK_W / 2 + WHITE_W * 0.65)
    }
    return map
  }, [])

  return (
    <div className="piano-wrap">
      <div
        className="piano"
        style={{ width: TOTAL_WIDTH }}
        role="group"
        aria-label="88-key piano"
      >
        {ALL_KEYS.filter((k) => !k.isBlack).map((key) => {
          const active = highlightMidi === key.midi
          const state =
            active && feedbackCorrect === true
              ? 'correct'
              : active && feedbackCorrect === false
                ? 'wrong'
                : active
                  ? 'active'
                  : ''
          return (
            <button
              key={key.midi}
              type="button"
              className={`piano-key piano-key--white ${state}`}
              style={{
                left: key.whiteIndex * WHITE_W,
                width: WHITE_W,
                height: WHITE_H,
              }}
              onPointerDown={(e) => {
                e.preventDefault()
                onKeyPress(key.midi)
              }}
              aria-label={`MIDI ${key.midi}`}
            />
          )
        })}
        {ALL_KEYS.filter((k) => k.isBlack).map((key) => {
          const left = blackOffset.get(key.midi) ?? 0
          const active = highlightMidi === key.midi
          const state =
            active && feedbackCorrect === true
              ? 'correct'
              : active && feedbackCorrect === false
                ? 'wrong'
                : active
                  ? 'active'
                  : ''
          return (
            <button
              key={key.midi}
              type="button"
              className={`piano-key piano-key--black ${state}`}
              style={{
                left,
                width: BLACK_W,
                height: BLACK_H,
              }}
              onPointerDown={(e) => {
                e.preventDefault()
                onKeyPress(key.midi)
              }}
              aria-label={`MIDI ${key.midi}`}
            />
          )
        })}
      </div>
    </div>
  )
}