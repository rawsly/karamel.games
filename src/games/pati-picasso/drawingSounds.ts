import type { DrawingState } from '../../../server/drawingGame'
export type DrawingSound = 'guess' | 'correct' | 'round'
export function drawingSoundEvents(
  previous: DrawingState | null,
  next: DrawingState,
): DrawingSound[] {
  if (!previous) return []
  const last = previous.messages.at(-1)?.id ?? 0
  const events: DrawingSound[] = next.messages
    .filter((message) => message.id > last)
    .slice(-3)
    .map((message) => (message.correct ? 'correct' : 'guess'))
  if (
    next.phase === 'drawing' &&
    (previous.phase === 'choosing' || previous.round !== next.round)
  )
    events.push('round')
  return events
}
/** Tiny original tones, generated locally. Audio availability never gates gameplay. */
export class DrawingSounds {
  private context: AudioContext | null = null
  private voices = new Set<OscillatorNode>()
  unlock() {
    try {
      this.context ??= new AudioContext()
      if (this.context.state === 'suspended')
        void this.context.resume().catch(() => undefined)
    } catch {
      /* Unsupported/blocked audio: gameplay remains usable. */
    }
  }
  play(sound: DrawingSound) {
    const ctx = this.context
    if (!ctx || ctx.state !== 'running') return
    try {
      const notes =
        sound === 'correct'
          ? [523, 659, 784]
          : sound === 'round'
            ? [440, 660]
            : [280]
      notes.forEach((frequency, index) => {
        const start = ctx.currentTime + index * 0.075,
          duration = sound === 'guess' ? 0.055 : 0.11
        const oscillator = ctx.createOscillator(),
          gain = ctx.createGain()
        oscillator.type = 'sine'
        oscillator.frequency.value = frequency
        gain.gain.setValueAtTime(0, start)
        gain.gain.linearRampToValueAtTime(0.035, start + 0.008)
        gain.gain.exponentialRampToValueAtTime(0.0001, start + duration)
        oscillator.connect(gain)
        gain.connect(ctx.destination)
        this.voices.add(oscillator)
        oscillator.onended = () => {
          this.voices.delete(oscillator)
          oscillator.disconnect()
          gain.disconnect()
        }
        oscillator.start(start)
        oscillator.stop(start + duration)
      })
    } catch {
      /* Audio-device failures do not affect the room. */
    }
  }
  silence() {
    for (const voice of this.voices) {
      try {
        voice.stop()
      } catch {
        /* Already ended. */
      }
    }
    this.voices.clear()
  }
  dispose() {
    this.silence()
    const context = this.context
    this.context = null
    if (context && context.state !== 'closed')
      void context.close().catch(() => undefined)
  }
}
