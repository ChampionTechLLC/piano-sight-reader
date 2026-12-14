declare module 'react-piano' {
  import type { ReactNode } from 'react'

  export interface NoteRange {
    first: number
    last: number
  }

  export interface KeyboardShortcut {
    key: string
    midiNumber: number
  }

  export interface PianoProps {
    noteRange: NoteRange
    playNote: (midiNumber: number) => void
    stopNote: (midiNumber: number) => void
    width?: number
    activeNotes?: number[]
    disabled?: boolean
    keyWidthToHeight?: number
    className?: string
    keyboardShortcuts?: KeyboardShortcut[]
    onPlayNoteInput?: (
      midiNumber: number,
      args: { prevActiveNotes: number[] },
    ) => void
    onStopNoteInput?: (
      midiNumber: number,
      args: { prevActiveNotes: number[] },
    ) => void
    renderNoteLabel?: (args: {
      keyboardShortcut: string | null
      midiNumber: number
      isActive: boolean
      isAccidental: boolean
    }) => ReactNode
  }

  export const Piano: React.ComponentType<PianoProps>
  export const ControlledPiano: React.ComponentType<PianoProps>

  export const MidiNumbers: {
    fromNote: (note: string) => number
    getAttributes: (midiNumber: number) => {
      note: string
      pitchName: string
      octave: number
      midiNumber: number
      isAccidental: boolean
    }
    NATURAL_MIDI_NUMBERS: number[]
  }

  export const KeyboardShortcuts: {
    create: (args: {
      firstNote: number
      lastNote: number
      keyboardConfig: Array<{ natural: string; flat?: string; sharp?: string }>
    }) => KeyboardShortcut[]
    HOME_ROW: Array<{ natural: string; flat?: string; sharp?: string }>
    BOTTOM_ROW: Array<{ natural: string; flat?: string; sharp?: string }>
  }
}
