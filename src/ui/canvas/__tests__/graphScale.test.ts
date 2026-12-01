import { describe, it, expect } from 'vitest'
import {
  hzToPlotY,
  plotYToHz,
  TICKS_DESKTOP_HZ,
  TICKS_MOBILE_HZ,
  WINDOW_DESKTOP_S,
  WINDOW_MOBILE_S,
  HEAD_RATIO,
} from '../graphScale'

describe('hzToPlotY', () => {
  it('maps display bounds to plot edges and clamps outside them', () => {
    expect(hzToPlotY(60, 10, 410)).toBeCloseTo(410)
    expect(hzToPlotY(500, 10, 410)).toBeCloseTo(10)
    expect(hzToPlotY(30, 10, 410)).toBeCloseTo(410)
    expect(hzToPlotY(900, 10, 410)).toBeCloseTo(10)
  })
})

describe('plotYToHz', () => {
  it('inverts hzToPlotY', () => {
    for (const hz of [75, 120, 220, 347]) {
      expect(plotYToHz(hzToPlotY(hz, 12, 300), 12, 300)).toBeCloseTo(hz, 6)
    }
  })

  it('clamps outside the plot', () => {
    expect(plotYToHz(-50, 0, 100)).toBe(500)
    expect(plotYToHz(500, 0, 100)).toBe(60)
  })
})

describe('graph scale constants', () => {
  it('exposes ticks, windows and head ratio', () => {
    expect(TICKS_DESKTOP_HZ).toEqual([75, 100, 125, 150, 200, 250, 300, 400, 500])
    expect(TICKS_MOBILE_HZ).toEqual([100, 150, 200, 250, 300])
    expect([WINDOW_DESKTOP_S, WINDOW_MOBILE_S, HEAD_RATIO]).toEqual([12, 6, 0.7])
  })
})

describe('tick lists', () => {
  it('are read only', () => {
    const mutate = (): void => {
      // @ts-expect-error the tick lists are shared and read only
      TICKS_DESKTOP_HZ.push(1)
      // @ts-expect-error the tick lists are shared and read only
      TICKS_MOBILE_HZ.push(1)
    }
    expect(mutate).toBeTypeOf('function')
  })
})
