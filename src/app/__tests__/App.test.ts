import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import type { AudioEngine } from '../../audio/AudioEngine'
import type { MicError } from '../../lib/errors'
import type { Result } from '../../lib/result'

type MicResult = Result<MediaStream, MicError>

const mocks = vi.hoisted(() => ({
  requestMicrophone: vi.fn<() => Promise<MicResult>>(),
  engine: null as AudioEngine | null,
}))

vi.mock('../../audio/microphone', () => ({ requestMicrophone: mocks.requestMicrophone }))
vi.mock('../../audio/AudioEngine', () => ({ createAudioEngine: () => mocks.engine }))

const { App } = await import('../App')

const fakeStream = () => {
  const track = { stop: vi.fn(), addEventListener: vi.fn() }
  return { track, stream: { getTracks: () => [track] } as unknown as MediaStream }
}

const go = (path: string): void => {
  history.pushState({}, '', path)
  window.dispatchEvent(new PopStateEvent('popstate'))
}

describe('App microphone requests', () => {
  let order: string[]
  let engine: { start: ReturnType<typeof vi.fn>; stop: ReturnType<typeof vi.fn> }

  beforeEach(() => {
    order = []
    engine = {
      start: vi.fn(() => {
        order.push('start')
        return Promise.resolve({ ok: true, value: undefined })
      }),
      stop: vi.fn(() => order.push('stop')),
    }
    mocks.engine = {
      ...engine,
      onFrame: () => () => undefined,
      onFreqFrame: () => () => undefined,
      getSampleRate: () => 48000,
      getFreqBinCount: () => 1024,
      getContext: () => null,
    } as unknown as AudioEngine
    mocks.requestMicrophone.mockReset()
    history.replaceState({}, '', '/app')
  })

  afterEach(() => {
    go('/')
    document.body.replaceChildren()
  })

  it('waits for a request dropped by leaving before starting a new one', async () => {
    const root = document.createElement('div')
    document.body.append(root)
    const app = new App(root)
    app.start()

    let resolveFirst: (r: MicResult) => void = () => undefined
    mocks.requestMicrophone.mockReturnValueOnce(
      new Promise<MicResult>((resolve) => {
        resolveFirst = resolve
      })
    )
    const first = app.openMic()
    go('/')
    go('/app')
    const second = fakeStream()
    mocks.requestMicrophone.mockResolvedValueOnce({ ok: true, value: second.stream })
    const next = app.openMic()
    await Promise.resolve()
    await Promise.resolve()
    expect(mocks.requestMicrophone).toHaveBeenCalledTimes(1)

    const stale = fakeStream()
    resolveFirst({ ok: true, value: stale.stream })
    expect(await first).toBe(false)
    expect(stale.track.stop).toHaveBeenCalled()
    expect(await next).toBe(true)
    expect(mocks.requestMicrophone).toHaveBeenCalledTimes(2)
    expect(engine.start).toHaveBeenCalledTimes(1)
    expect(engine.start).toHaveBeenCalledWith(second.stream)
    expect(order.at(-1)).toBe('start')
    expect(second.track.stop).not.toHaveBeenCalled()
  })
})
