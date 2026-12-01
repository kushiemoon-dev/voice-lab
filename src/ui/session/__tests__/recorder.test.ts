import { describe, it, expect, vi } from 'vitest'
import { Recorder } from '../recorder'
import type { LoadCapture } from '../recorder'
import { err, ok } from '../../../lib/result'

const fakeCtx = (sampleRate: number): AudioContext => ({ sampleRate }) as AudioContext
const stream = {} as MediaStream

const setup = () => {
  let onFrame: (f: Float32Array) => void = () => undefined
  const nodes: { disconnect: ReturnType<typeof vi.fn> }[] = []
  const load: LoadCapture = (_ctx, _stream, cb) => {
    onFrame = cb
    const node = { disconnect: vi.fn(), port: { onmessage: null } }
    nodes.push(node)
    return Promise.resolve(node as unknown as AudioWorkletNode)
  }
  let next = 0
  const push = (n: number): void => {
    const frame = new Float32Array(n)
    for (let i = 0; i < n; i++) frame[i] = ++next
    onFrame(frame)
  }
  return { load, push, nodes }
}

describe('Recorder', () => {
  it('attaches and reports the context sample rate', async () => {
    const { load } = setup()
    const r = new Recorder(load)
    expect(await r.attach(fakeCtx(1000), stream)).toEqual(ok(undefined))
    expect(r.sampleRate).toBe(1000)
  })

  it('auto-stops exactly once at maxSamples', async () => {
    const { load, push } = setup()
    const r = new Recorder(load)
    await r.attach(fakeCtx(1000), stream)
    const done = vi.fn()
    r.start(256, done)
    push(128)
    push(128)
    push(128)
    expect(done).toHaveBeenCalledTimes(1)
    expect(done.mock.calls[0]![0]).toHaveLength(256)
    expect(r.isRecording).toBe(false)
  })

  it('trims an overshooting frame and keeps chronological order', async () => {
    const { load, push } = setup()
    const r = new Recorder(load)
    await r.attach(fakeCtx(1000), stream)
    const done = vi.fn()
    r.start(5, done)
    push(3)
    push(4)
    expect(Array.from(done.mock.calls[0]![0] as Float32Array)).toEqual([1, 2, 3, 4, 5])
  })

  it('counts recorded samples and returns them on stop', async () => {
    const { load, push } = setup()
    const r = new Recorder(load)
    await r.attach(fakeCtx(1000), stream)
    const done = vi.fn()
    r.start(1000, done)
    expect(r.isRecording).toBe(true)
    push(100)
    expect(r.recordedSamples).toBe(100)
    const out = r.stop()
    expect(out).toHaveLength(100)
    expect(done).not.toHaveBeenCalled()
    expect(r.isRecording).toBe(false)
    expect(r.recordedSamples).toBe(0)
  })

  it('ignores frames when idle and stop() when idle returns empty', async () => {
    const { load, push } = setup()
    const r = new Recorder(load)
    await r.attach(fakeCtx(1000), stream)
    push(64)
    expect(r.recordedSamples).toBe(0)
    expect(r.stop()).toHaveLength(0)
  })

  it('ignores a start with no room', async () => {
    const { load } = setup()
    const r = new Recorder(load)
    await r.attach(fakeCtx(1000), stream)
    r.start(0, vi.fn())
    expect(r.isRecording).toBe(false)
  })

  it('attach reports worklet failure', async () => {
    const r = new Recorder(() => Promise.reject(new Error('x')))
    expect(await r.attach(fakeCtx(1000), stream)).toEqual(err('worklet'))
  })

  it('disconnects the previous node on attach and on detach', async () => {
    const { load, push, nodes } = setup()
    const r = new Recorder(load)
    await r.attach(fakeCtx(1000), stream)
    await r.attach(fakeCtx(2000), stream)
    expect(nodes[0]!.disconnect).toHaveBeenCalledTimes(1)
    r.start(100, vi.fn())
    r.detach()
    expect(nodes[1]!.disconnect).toHaveBeenCalledTimes(1)
    expect(r.isRecording).toBe(false)
    push(10)
    expect(r.recordedSamples).toBe(0)
  })
})
