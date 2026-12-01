import { describe, it, expect } from 'vitest'
import {
  zoneBounds,
  zoneStatus,
  clampRef,
  stepRef,
  REF_MIN_HZ,
  REF_MAX_HZ,
  REF_DEFAULT_HZ,
  REF_STEP_HZ,
  ZONE_RATIO,
} from '../targetZone'

describe('targetZone constants', () => {
  it('exposes the reference range, default, step and zone ratio', () => {
    expect([REF_MIN_HZ, REF_MAX_HZ, REF_DEFAULT_HZ, REF_STEP_HZ]).toEqual([80, 350, 220, 5])
    expect(ZONE_RATIO).toBeCloseTo(2 ** (2 / 12), 12)
  })
})

describe('zoneBounds', () => {
  it('zone of 220 Hz runs 196 to 247 Hz', () => {
    const z = zoneBounds(220)
    expect(Math.round(z.minHz)).toBe(196)
    expect(Math.round(z.maxHz)).toBe(247)
  })

  it('zone of 200 Hz runs 178 to 224 Hz', () => {
    const z = zoneBounds(200)
    expect([Math.round(z.minHz), Math.round(z.maxHz)]).toEqual([178, 224])
  })
})

describe('zoneStatus', () => {
  it('reports in, above and below, with bounds included in the zone', () => {
    expect(zoneStatus(220, 220)).toBe('in')
    expect(zoneStatus(zoneBounds(220).maxHz, 220)).toBe('in')
    expect(zoneStatus(zoneBounds(220).minHz, 220)).toBe('in')
    expect(zoneStatus(260, 220)).toBe('above')
    expect(zoneStatus(150, 220)).toBe('below')
  })
})

describe('clampRef', () => {
  it('rounds to an integer and bounds to 80 to 350', () => {
    expect(clampRef(203.6)).toBe(204)
    expect(clampRef(40)).toBe(80)
    expect(clampRef(900)).toBe(350)
  })
})

describe('stepRef', () => {
  it('moves 5 Hz without snapping and stays in range', () => {
    expect(stepRef(222, 1)).toBe(227)
    expect(stepRef(222, -1)).toBe(217)
    expect(stepRef(80, -1)).toBe(80)
    expect(stepRef(348, 1)).toBe(350)
  })
})
