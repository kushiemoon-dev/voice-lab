import { onThemeChange, readCanvasColors } from '../theme'
import type { CanvasColors } from '../theme'
import type { CurvePort } from '../intro/IntroView'

const LINE_WIDTH = 5
const WINDOW_S = 12
const STEP_S = 1 / 60
const HEAD_RATIO = 0.72
const MIDI_CENTER = 56
const MIDI_SCALE = 0.045
const STATIC_T = 100

/** Synthetic speaking voice in hertz, null during pauses (phrases of about 3 s). */
const syntheticHz = (t: number): number | null => {
  const phase = (t % 3.7) / 3.7
  if (phase > 0.8 || Math.sin(t * 9.3) < -0.88) return null
  const st =
    2.6 * Math.sin(t * 0.47) +
    1.9 * Math.sin(t * 2.3 + 1) +
    1.1 * Math.sin(t * 5.3) -
    3.2 * phase +
    1
  return 208 * 2 ** (st / 12)
}

const hzToMidi = (hz: number): number => 69 + 12 * Math.log2(hz / 440)

/** Decorative moving voice curve behind the intro title. It never reads the microphone. */
export class IntroCurveRenderer implements CurvePort {
  private readonly ctx: CanvasRenderingContext2D | null
  private readonly reducedMotion: MediaQueryList | null
  private colors: CanvasColors | null = null
  private width = 0
  private height = 0
  private frame: number | null = null
  private unsubscribe: (() => void) | null = null
  private readonly onResize = (): void => this.drawStatic()

  constructor(private readonly canvas: HTMLCanvasElement) {
    this.ctx = canvas.getContext('2d')
    this.reducedMotion =
      typeof window.matchMedia === 'function'
        ? window.matchMedia('(prefers-reduced-motion: reduce)')
        : null
  }

  start(): void {
    if (!this.ctx || this.unsubscribe) return
    this.colors = readCanvasColors()
    this.unsubscribe = onThemeChange(() => {
      this.colors = readCanvasColors()
      if (this.frame === null) this.drawStatic()
    })
    if (this.reducedMotion?.matches) {
      window.addEventListener('resize', this.onResize)
      this.drawStatic()
      return
    }
    const tick = (nowMs: number): void => {
      this.draw(nowMs / 1000)
      this.frame = requestAnimationFrame(tick)
    }
    this.frame = requestAnimationFrame(tick)
  }

  stop(): void {
    if (this.frame !== null) cancelAnimationFrame(this.frame)
    this.frame = null
    window.removeEventListener('resize', this.onResize)
    this.unsubscribe?.()
    this.unsubscribe = null
  }

  private drawStatic(): void {
    this.draw(STATIC_T)
  }

  private fit(ctx: CanvasRenderingContext2D): void {
    const w = this.canvas.clientWidth
    const h = this.canvas.clientHeight
    if (w === this.width && h === this.height) return
    const dpr = window.devicePixelRatio || 1
    this.width = w
    this.height = h
    this.canvas.width = Math.round(w * dpr)
    this.canvas.height = Math.round(h * dpr)
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  }

  private draw(nowS: number): void {
    const { ctx, colors } = this
    if (!ctx || !colors) return
    this.fit(ctx)
    const { width, height } = this
    if (width === 0 || height === 0) return
    ctx.clearRect(0, 0, width, height)
    ctx.strokeStyle = colors.voiceIn
    ctx.lineWidth = LINE_WIDTH
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    const head = width * HEAD_RATIO
    const xOf = (t: number): number => head - ((nowS - t) / WINDOW_S) * head
    const yOf = (hz: number): number =>
      height * 0.5 - (hzToMidi(hz) - MIDI_CENTER) * height * MIDI_SCALE
    ctx.beginPath()
    let drawing = false
    for (let t = nowS - WINDOW_S; t <= nowS; t += STEP_S) {
      const hz = syntheticHz(t)
      if (hz === null) {
        drawing = false
        continue
      }
      if (drawing) ctx.lineTo(xOf(t), yOf(hz))
      else ctx.moveTo(xOf(t), yOf(hz))
      drawing = true
    }
    ctx.stroke()
  }
}
