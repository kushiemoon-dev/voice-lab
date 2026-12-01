import type { Peak } from './waveform'

/** Draws one bar per peak, centred on the canvas middle, in device pixels. */
export function drawWaveform(
  canvas: HTMLCanvasElement,
  peaks: readonly Peak[],
  color: string
): void {
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  const { width, height } = canvas
  const mid = height / 2
  const step = peaks.length > 0 ? width / peaks.length : 0
  ctx.clearRect(0, 0, width, height)
  ctx.fillStyle = color
  peaks.forEach(({ min, max }, i) => {
    const top = mid - max * mid
    const bottom = mid - min * mid
    ctx.fillRect(i * step, top, Math.max(1, step - 1), Math.max(1, bottom - top))
  })
}
