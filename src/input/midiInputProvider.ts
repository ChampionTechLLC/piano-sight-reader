import type { InputProvider, NoteInputEvent } from './types'

/**
 * Web MIDI hookup — connect when a keyboard is available.
 * Trainer can subscribe alongside the on-screen piano.
 */
export class MidiInputProvider implements InputProvider {
  readonly id = 'midi'
  readonly label = 'MIDI keyboard'

  private handler: ((event: NoteInputEvent) => void) | null = null
  private access: MIDIAccess | null = null
  private listeners = new Map<MIDIInput, (e: MIDIMessageEvent) => void>()

  isAvailable(): boolean {
    return typeof navigator !== 'undefined' && 'requestMIDIAccess' in navigator
  }

  async connect(onNoteOn: (event: NoteInputEvent) => void): Promise<void> {
    if (!this.isAvailable()) {
      throw new Error('Web MIDI is not supported in this browser')
    }
    this.handler = onNoteOn
    this.access = await navigator.requestMIDIAccess()
    this.access.inputs.forEach((input) => this.attachInput(input))
    this.access.onstatechange = () => {
      this.access?.inputs.forEach((input) => {
        if (!this.listeners.has(input)) this.attachInput(input)
      })
    }
  }

  disconnect(): void {
    this.listeners.forEach((listener, input) => {
      input.removeEventListener('midimessage', listener)
    })
    this.listeners.clear()
    this.access = null
    this.handler = null
  }

  private attachInput(input: MIDIInput): void {
    if (this.listeners.has(input)) return
    const listener = (message: MIDIMessageEvent) => {
      const data = message.data
      if (!data || data.length < 3) return
      const [status, note, velocity] = data
      const command = status & 0xf0
      if (command !== 0x90 || velocity === 0) return
      this.handler?.({
        midi: note,
        velocity,
        timestamp: performance.now(),
      })
    }
    input.addEventListener('midimessage', listener)
    this.listeners.set(input, listener)
  }
}

export const midiInputProvider = new MidiInputProvider()