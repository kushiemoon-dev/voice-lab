import { setupHiDpiCanvas, clearCanvas } from './canvasUtils'
import { mixRgb, parseRgb } from './canvasColor'
import type { Rgb } from './canvasColor'
import type { CanvasColors } from '../theme'

interface ColorStop {
  t: number
  rgb: Rgb
}

// Quiet to loud: background, tone, voice, ink.
const STOP_POSITIONS = [0, 0.35, 0.7, 1] as const

function interpColor(stops: readonly ColorStop[], t: number): Rgb {
  for (let i = 0; i < stops.length - 1; i++) {
    const lo = stops[i]!
    const hi = stops[i + 1]!
    if (t >= lo.t && t <= hi.t) {
      return mixRgb(lo.rgb, hi.rgb, hi.t === lo.t ? 0 : (t - lo.t) / (hi.t - lo.t))
    }
  }
  return stops[stops.length - 1]!.rgb
}

export class SpectrogramRenderer {
  private ctx2d: CanvasRenderingContext2D
  private width = 800
  private height = 260
  private sampleRate = 48000
  private freqBinCount = 2048
  private stops: readonly ColorStop[] = STOP_POSITIONS.map((t) => ({ t, rgb: [0, 0, 0] }))
  private label = ''

  constructor(private readonly canvas: HTMLCanvasElement) {
    this.ctx2d = setupHiDpiCanvas(canvas, this.width, this.height)
  }

  // A new palette restarts the scroll so old and new colours never mix.
  setColors(c: CanvasColors): void {
    const palette = [c.bg, c.tone, c.voiceIn, c.ink].map(parseRgb)
    this.stops = STOP_POSITIONS.map((t, i) => ({ t, rgb: palette[i]! }))
    this.label = c.muted
    clearCanvas(this.ctx2d, this.width, this.height, c.bg)
  }

  resize(w: number, h: number): void {
    const existing = this.ctx2d.getImageData(0, 0, this.width, this.height)
    this.width = w
    this.height = h
    this.ctx2d = setupHiDpiCanvas(this.canvas, w, h)
    this.ctx2d.putImageData(existing, 0, 0)
  }

  setSampleRate(sr: number, binCount: number): void {
    this.sampleRate = sr
    this.freqBinCount = binCount
  }

  render(freqData: Float32Array): void {
    const { ctx2d: ctx, width: W, height: H } = this
    const nyquist = this.sampleRate / 2
    const maxFreq = 8000
    const maxBin = Math.floor((maxFreq / nyquist) * this.freqBinCount)
    const usedBins = Math.min(maxBin, freqData.length)

    // Décaler l'image d'1px vers la gauche
    const imageData = ctx.getImageData(1, 0, W - 1, H)
    ctx.putImageData(imageData, 0, 0)

    // Nouvelle colonne à droite (x = W-1)
    const col = ctx.createImageData(1, H)
    for (let row = 0; row < H; row++) {
      const freqRatio = 1 - row / H
      const binIndex = Math.floor(freqRatio * usedBins)
      const db = freqData[binIndex] ?? -90
      const normalized = Math.max(0, Math.min(1, (db + 90) / 90))
      const [r, g, b] = interpColor(this.stops, normalized)
      const idx = row * 4
      col.data[idx] = r
      col.data[idx + 1] = g
      col.data[idx + 2] = b
      col.data[idx + 3] = 255
    }
    ctx.putImageData(col, W - 1, 0)

    // Labels fréquence axe Y (droite)
    ctx.fillStyle = this.label
    ctx.font = '9px system-ui, sans-serif'
    ctx.textAlign = 'left'
    for (const freq of [1000, 2000, 4000, 8000]) {
      if (freq > maxFreq) break
      const y = H - (freq / maxFreq) * H
      ctx.fillText(freq >= 1000 ? `${freq / 1000}k` : `${freq}`, W - 28, y + 3)
    }
  }
}
