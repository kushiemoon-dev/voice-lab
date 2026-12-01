import { describe, it, expect, vi } from 'vitest'
import { createPitchFeed } from '../pitchFeed'
import type { VoiceSample } from '../pitchFeed'

type FrameCb = (f: Float32Array) => void

const sine = (hz: number, sr = 48000, n = 4096): Float32Array =>
  Float32Array.from({ length: n }, (_, i) => 0.5 * Math.sin((2 * Math.PI * hz * i) / sr))

const fakeEngine = (unsub: () => void = () => {}) => {
  let cb: FrameCb = () => {}
  const engine = {
    onFrame: (f: FrameCb) => {
      cb = f
      return unsub
    },
    getSampleRate: () => 48000,
  }
  return { engine, emit: (frame: Float32Array) => cb(frame) }
}

describe('createPitchFeed', () => {
  it('turns frames into hz and volume samples', () => {
    const { engine, emit } = fakeEngine()
    const out: VoiceSample[] = []
    createPitchFeed(
      engine,
      (s) => out.push(s),
      () => 42
    )
    for (let i = 0; i < 5; i++) emit(sine(220))
    expect(out.at(-1)!.hz!).toBeCloseTo(220, 0)
    expect(out.at(-1)!.vol).toBeGreaterThan(0)
    expect(out.at(-1)!.t).toBe(42)
  })

  it('silence gives null hz', () => {
    const { engine, emit } = fakeEngine()
    const out: VoiceSample[] = []
    createPitchFeed(
      engine,
      (s) => out.push(s),
      () => 0
    )
    for (let i = 0; i < 3; i++) emit(new Float32Array(4096))
    expect(out).toHaveLength(3)
    expect(out.every((s) => s.hz === null)).toBe(true)
    expect(out.at(-1)!.vol).toBe(0)
  })

  it('unsubscribe stops samples', () => {
    const unsub = vi.fn()
    const { engine } = fakeEngine(unsub)
    const stop = createPitchFeed(engine, () => {})
    stop()
    expect(unsub).toHaveBeenCalledOnce()
  })
})
