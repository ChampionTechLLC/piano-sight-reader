import type { NoteInputEvent } from './types'

export interface MidiListener {
  onPress: (event: NoteInputEvent) => void
  onRelease?: (midi: number) => void
}

/**
 * Web MIDI connection for the whole app. It outlives any single view: views add and
 * remove listeners as they come and go, and only `disconnect` closes it.
 */
export class MidiInputProvider {
  private connected = false
  private access: MIDIAccess | null = null
  private inputs = new Map<MIDIInput, (e: MIDIMessageEvent) => void>()
  private listeners = new Set<MidiListener>()
  private statusListeners = new Set<() => void>()
  private held = new Set<number>()

  isAvailable(): boolean {
    return typeof navigator !== 'undefined' && 'requestMIDIAccess' in navigator
  }

  isConnected = (): boolean => this.connected

  subscribeStatus = (onChange: () => void): (() => void) => {
    this.statusListeners.add(onChange)
    return () => this.statusListeners.delete(onChange)
  }

  addListener(listener: MidiListener): () => void {
    this.listeners.add(listener)
    return () => this.listeners.delete(listener)
  }

  async connect(): Promise<void> {
    if (!this.isAvailable()) {
      throw new Error('Web MIDI is not supported in this browser')
    }
    const access = await navigator.requestMIDIAccess()
    this.access = access
    access.inputs.forEach((input) => this.attachInput(input))
    access.onstatechange = (event) => {
      // An unplugged keyboard never sends Note Off for keys that were down.
      if (event.port?.state === 'disconnected') this.releaseAll()
      access.inputs.forEach((input) => this.attachInput(input))
    }
    this.setConnected(true)
  }

  disconnect(): void {
    this.inputs.forEach((listener, input) => {
      input.removeEventListener('midimessage', listener)
    })
    this.inputs.clear()
    if (this.access) this.access.onstatechange = null
    this.access = null
    this.releaseAll()
    this.setConnected(false)
  }

  private setConnected(connected: boolean): void {
    this.connected = connected
    this.statusListeners.forEach((onChange) => onChange())
  }

  private release(midi: number): void {
    this.held.delete(midi)
    this.listeners.forEach((listener) => listener.onRelease?.(midi))
  }

  private releaseAll(): void {
    for (const midi of [...this.held]) this.release(midi)
  }

  private attachInput(input: MIDIInput): void {
    if (this.inputs.has(input)) return
    const listener = (message: MIDIMessageEvent) => {
      const data = message.data
      if (!data || data.length < 3) return
      const [status, note, velocity] = data
      const command = status & 0xf0
      // Many keyboards send Note On with velocity 0 instead of Note Off.
      if (command === 0x80 || (command === 0x90 && velocity === 0)) {
        this.release(note)
        return
      }
      if (command !== 0x90) return
      this.held.add(note)
      const event = { midi: note, velocity, timestamp: performance.now() }
      this.listeners.forEach((l) => l.onPress(event))
    }
    input.addEventListener('midimessage', listener)
    this.inputs.set(input, listener)
  }
}

export const midiInputProvider = new MidiInputProvider()
