import type { InputProvider, NoteInputEvent } from './types'

/** Bridge for future unified input routing; clicks invoke the callback directly in UI. */
export class DigitalPianoProvider implements InputProvider {
  readonly id = 'digital-piano'
  readonly label = 'On-screen piano'

  private handler: ((event: NoteInputEvent) => void) | null = null

  isAvailable(): boolean {
    return true
  }

  async connect(onNoteOn: (event: NoteInputEvent) => void): Promise<void> {
    this.handler = onNoteOn
  }

  disconnect(): void {
    this.handler = null
  }

  emit(midi: number, velocity = 100): void {
    this.handler?.({
      midi,
      velocity,
      timestamp: performance.now(),
    })
  }
}

export const digitalPianoProvider = new DigitalPianoProvider()