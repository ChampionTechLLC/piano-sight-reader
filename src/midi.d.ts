/** Minimal Web MIDI typings used by the MIDI input provider. */
interface MIDIAccess extends EventTarget {
  readonly inputs: Map<string, MIDIInput>
  onstatechange: ((this: MIDIAccess, ev: Event) => void) | null
}

interface MIDIInput extends EventTarget {
  addEventListener(
    type: 'midimessage',
    listener: (ev: MIDIMessageEvent) => void,
    options?: boolean | AddEventListenerOptions,
  ): void
  removeEventListener(
    type: 'midimessage',
    listener: (ev: MIDIMessageEvent) => void,
    options?: boolean | EventListenerOptions,
  ): void
}

interface MIDIMessageEvent extends Event {
  readonly data: Uint8Array | null
}

interface Navigator {
  requestMIDIAccess(options?: { sysex?: boolean }): Promise<MIDIAccess>
}