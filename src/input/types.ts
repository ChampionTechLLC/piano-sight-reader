export interface NoteInputEvent {
  midi: number
  velocity?: number
  timestamp: number
}

export interface InputProvider {
  readonly id: string
  readonly label: string
  isAvailable(): boolean
  connect(onNoteOn: (event: NoteInputEvent) => void): Promise<void>
  disconnect(): void
}