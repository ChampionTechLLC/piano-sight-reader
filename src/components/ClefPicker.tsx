import type { ReactNode } from 'react'
import type { TrainerSettings } from '../core/types'

type ClefMode = TrainerSettings['clefMode']

const CLEF_OPTIONS: { value: ClefMode; label: string }[] = [
  { value: 'both-random', label: 'Both' },
  { value: 'treble', label: 'Treble only' },
  { value: 'bass', label: 'Bass only' },
]

interface ClefPickerProps {
  value: ClefMode
  onChange: (next: ClefMode) => void
  /** Optional hint shown between the label and the buttons. */
  children?: ReactNode
}

export function ClefPicker({ value, onChange, children }: ClefPickerProps) {
  return (
    <fieldset className="constraints-field">
      <legend>Clef</legend>
      {children}
      <div className="segmented" role="radiogroup" aria-label="Clef mode">
        {CLEF_OPTIONS.map((option) => (
          <label key={option.value} className={value === option.value ? 'seg active' : 'seg'}>
            <input
              type="radio"
              name="clefMode"
              checked={value === option.value}
              onChange={() => onChange(option.value)}
            />
            {option.label}
          </label>
        ))}
      </div>
    </fieldset>
  )
}
