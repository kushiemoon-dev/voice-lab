import { RingBuffer } from '../../audio/recorder/ringBuffer'
import { loadCaptureWorklet } from '../../audio/worklet/workletLoader'
import { err, ok, type Result } from '../../lib/result'

export type LoadCapture = (
  ctx: AudioContext,
  stream: MediaStream,
  onFrame: (f: Float32Array) => void
) => Promise<AudioWorkletNode>

/** Used before `attach`, so a take length can be computed even without a context. */
const FALLBACK_SAMPLE_RATE = 48000

/** Captures microphone frames into a fresh buffer per take, up to `maxSamples`. */
export class Recorder {
  private readonly load: LoadCapture
  private node: AudioWorkletNode | null = null
  private rate = FALLBACK_SAMPLE_RATE
  private buffer: RingBuffer | null = null
  private onAutoStop: ((samples: Float32Array) => void) | null = null

  constructor(load: LoadCapture = loadCaptureWorklet) {
    this.load = load
  }

  get isRecording(): boolean {
    return this.buffer !== null
  }

  get recordedSamples(): number {
    return this.buffer?.filledSamples ?? 0
  }

  get sampleRate(): number {
    return this.rate
  }

  async attach(ctx: AudioContext, stream: MediaStream): Promise<Result<void, 'worklet'>> {
    this.detach()
    try {
      this.node = await this.load(ctx, stream, (frame) => this.onFrame(frame))
      this.rate = ctx.sampleRate
      return ok(undefined)
    } catch {
      return err('worklet')
    }
  }

  detach(): void {
    this.node?.disconnect()
    this.node = null
    this.buffer = null
    this.onAutoStop = null
  }

  start(maxSamples: number, onAutoStop: (samples: Float32Array) => void): void {
    if (maxSamples < 1) return
    this.buffer = new RingBuffer(maxSamples)
    this.onAutoStop = onAutoStop
  }

  stop(): Float32Array {
    const samples = this.buffer?.snapshot() ?? new Float32Array(0)
    this.buffer = null
    this.onAutoStop = null
    return samples
  }

  private onFrame(frame: Float32Array): void {
    const buffer = this.buffer
    if (buffer === null) return
    // Never wrap around: the snapshot must stay in recording order.
    const room = buffer.capacitySamples - buffer.filledSamples
    buffer.push(frame.length > room ? frame.subarray(0, room) : frame)
    if (buffer.filledSamples < buffer.capacitySamples) return
    const done = this.onAutoStop
    const samples = this.stop()
    done?.(samples)
  }
}
