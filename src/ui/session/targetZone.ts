import { clamp } from '../../lib/math'

export const REF_MIN_HZ = 80
export const REF_MAX_HZ = 350
export const REF_DEFAULT_HZ = 220
export const REF_STEP_HZ = 5
export const ZONE_RATIO = 2 ** (2 / 12)

export type ZoneStatus = 'in' | 'above' | 'below'

export const zoneBounds = (refHz: number): { minHz: number; maxHz: number } => ({
  minHz: refHz / ZONE_RATIO,
  maxHz: refHz * ZONE_RATIO,
})

export const zoneStatus = (hz: number, refHz: number): ZoneStatus => {
  const { minHz, maxHz } = zoneBounds(refHz)
  if (hz > maxHz) return 'above'
  if (hz < minHz) return 'below'
  return 'in'
}

export const clampRef = (hz: number): number =>
  clamp(Math.round(hz), REF_MIN_HZ, REF_MAX_HZ)

export const stepRef = (refHz: number, direction: 1 | -1): number =>
  clampRef(refHz + REF_STEP_HZ * direction)
