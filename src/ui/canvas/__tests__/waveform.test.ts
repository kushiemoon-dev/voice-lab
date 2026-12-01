import { describe, it, expect } from 'vitest'
import { waveformPeaks } from '../waveform'

describe('waveformPeaks', () => {
  it('normalises to 0.9 of the peak', () => {
    const p = waveformPeaks(Float32Array.from([0.5, -0.25, 0.1, 0]), 2)
    expect(p).toEqual(
      [
        { min: -0.45, max: 0.9 },
        { min: 0, max: 0.18 },
      ].map(({ min, max }) => ({ min: expect.closeTo(min), max: expect.closeTo(max) }))
    )
  })

  it('leaves near silence unscaled', () => {
    const p = waveformPeaks(Float32Array.from([0.0005, -0.0002]), 1)
    expect(p[0]!.max).toBeCloseTo(0.0005)
    expect(p[0]!.min).toBeCloseTo(-0.0002)
  })

  it('returns one entry per column, flat when there is nothing to show', () => {
    expect(waveformPeaks(new Float32Array(0), 3)).toEqual([
      { min: 0, max: 0 },
      { min: 0, max: 0 },
      { min: 0, max: 0 },
    ])
    expect(waveformPeaks(Float32Array.from([1]), 0)).toEqual([])
  })
})
