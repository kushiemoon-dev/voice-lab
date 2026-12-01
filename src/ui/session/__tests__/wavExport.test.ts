import { describe, it, expect, vi, afterEach } from 'vitest'
import { downloadWav, REVOKE_DELAY_MS } from '../wavExport'

const originalCreate = URL.createObjectURL
const originalRevoke = URL.revokeObjectURL

afterEach(() => {
  vi.unstubAllGlobals()
  vi.useRealTimers()
  vi.restoreAllMocks()
  URL.createObjectURL = originalCreate
  URL.revokeObjectURL = originalRevoke
})

describe('downloadWav', () => {
  it('downloads through a blob link and never touches the network', () => {
    vi.useFakeTimers()
    const fetchSpy = vi.fn()
    vi.stubGlobal('fetch', fetchSpy)
    const xhrOpen = vi.spyOn(XMLHttpRequest.prototype, 'open')
    const create = vi.fn((_blob: Blob) => 'blob:voice')
    const revoke = vi.fn()
    Object.assign(URL, { createObjectURL: create, revokeObjectURL: revoke })
    const clicked: HTMLAnchorElement[] = []
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (
      this: HTMLAnchorElement
    ) {
      clicked.push(this)
    })

    downloadWav(new Float32Array([0, 0.5, -0.5]), 48000, 'voice-lab-prise-1.wav')

    expect(fetchSpy).not.toHaveBeenCalled()
    expect(xhrOpen).not.toHaveBeenCalled()
    expect(create.mock.calls[0]![0]).toBeInstanceOf(Blob)
    expect((create.mock.calls[0]![0] as Blob).type).toBe('audio/wav')
    expect(clicked[0]!.download).toBe('voice-lab-prise-1.wav')
    expect(clicked[0]!.href).toBe('blob:voice')
    expect(document.querySelector('a[download]')).toBeNull()
    expect(revoke).not.toHaveBeenCalled()
    vi.advanceTimersByTime(REVOKE_DELAY_MS)
    expect(revoke).toHaveBeenCalledWith('blob:voice')
  })
})
