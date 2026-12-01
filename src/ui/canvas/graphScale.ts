import { MIN_DISPLAY_HZ, MAX_DISPLAY_HZ } from '../../domain/voiceRanges'
import { clamp, hzToLogY } from '../../lib/math'

export const TICKS_DESKTOP_HZ: readonly number[] = [75, 100, 125, 150, 200, 250, 300, 400, 500]
export const TICKS_MOBILE_HZ: readonly number[] = [100, 150, 200, 250, 300]
export const WINDOW_DESKTOP_S = 12
export const WINDOW_MOBILE_S = 6
export const HEAD_RATIO = 0.7

export const hzToPlotY = (hz: number, top: number, bottom: number): number =>
  hzToLogY(hz, MIN_DISPLAY_HZ, MAX_DISPLAY_HZ, bottom - top) + top

export const plotYToHz = (y: number, top: number, bottom: number): number => {
  const t = clamp((bottom - y) / (bottom - top), 0, 1)
  if (t === 0) return MIN_DISPLAY_HZ
  if (t === 1) return MAX_DISPLAY_HZ
  const logMin = Math.log2(MIN_DISPLAY_HZ)
  const logMax = Math.log2(MAX_DISPLAY_HZ)
  return 2 ** (logMin + t * (logMax - logMin))
}
