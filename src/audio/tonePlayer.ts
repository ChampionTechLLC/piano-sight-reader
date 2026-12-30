/** Lightweight Web Audio piano tones for key presses. */

function midiToFrequency(midi: number): number {
  return 440 * 2 ** ((midi - 69) / 12)
}

class TonePlayer {
  private context: AudioContext | null = null

  private ensureContext(): AudioContext {
    if (!this.context) {
      this.context = new AudioContext()
    }
    return this.context
  }

  async resume(): Promise<void> {
    const ctx = this.ensureContext()
    // Not just 'suspended': Safari also uses 'interrupted', e.g. after a phone call.
    if (ctx.state !== 'running') {
      await ctx.resume()
    }
  }

  playMidi(midi: number, durationSec = 0.55): void {
    const ctx = this.ensureContext()
    void this.resume()

    const now = ctx.currentTime
    const freq = midiToFrequency(midi)
    const master = ctx.createGain()
    master.gain.setValueAtTime(0.0001, now)
    master.gain.exponentialRampToValueAtTime(0.22, now + 0.012)
    master.gain.exponentialRampToValueAtTime(0.0001, now + durationSec)
    master.connect(ctx.destination)

    // Soft layered partials for a slightly more piano-like timbre
    const partials: Array<{ ratio: number; gain: number; type: OscillatorType }> = [
      { ratio: 1, gain: 1, type: 'triangle' },
      { ratio: 2, gain: 0.28, type: 'sine' },
      { ratio: 3, gain: 0.12, type: 'sine' },
    ]

    for (const partial of partials) {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = partial.type
      osc.frequency.setValueAtTime(freq * partial.ratio, now)
      gain.gain.setValueAtTime(partial.gain, now)
      osc.connect(gain)
      gain.connect(master)
      osc.start(now)
      osc.stop(now + durationSec + 0.02)
    }
  }
}

export const tonePlayer = new TonePlayer()
