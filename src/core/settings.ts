import { clampNoteCount } from './noteGenerator'
import type { TrainerSettings } from './types'
import { DEFAULT_TRAINER_SETTINGS } from './types'

export const SETTINGS_STORAGE_KEY = 'piano-sight-reader:settings'

export function loadSettings(): TrainerSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY)
    if (!raw) return { ...DEFAULT_TRAINER_SETTINGS }
    const parsed = JSON.parse(raw) as Partial<TrainerSettings>
    return {
      ...DEFAULT_TRAINER_SETTINGS,
      ...parsed,
      minMidi: Math.min(
        Math.max(parsed.minMidi ?? DEFAULT_TRAINER_SETTINGS.minMidi, 21),
        108,
      ),
      maxMidi: Math.min(
        Math.max(parsed.maxMidi ?? DEFAULT_TRAINER_SETTINGS.maxMidi, 21),
        108,
      ),
      noteCount: clampNoteCount(
        parsed.noteCount ?? DEFAULT_TRAINER_SETTINGS.noteCount,
      ),
    }
  } catch {
    return { ...DEFAULT_TRAINER_SETTINGS }
  }
}

export function saveSettings(settings: TrainerSettings): void {
  localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings))
}

/** Game mode always uses one note at a time. */
export function gameSettingsFrom(settings: TrainerSettings): TrainerSettings {
  return { ...settings, noteCount: 1 }
}
