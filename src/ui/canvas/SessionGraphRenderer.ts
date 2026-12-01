import type { CanvasColors } from '../theme'
import { zoneBounds, zoneStatus } from '../session/targetZone'
import {
  HEAD_RATIO,
  TICKS_DESKTOP_HZ,
  TICKS_MOBILE_HZ,
  WINDOW_DESKTOP_S,
  WINDOW_MOBILE_S,
  hzToPlotY,
} from './graphScale'

export interface GraphPoint {
  readonly t: number
  readonly hz: number | null
  readonly vol: number
  readonly rec: boolean
}

export interface GraphRenderer {
  resize(w: number, h: number): void
  setColors(c: CanvasColors): void
  setCompact(compact: boolean): void
  setRef(refHz: number, visible: boolean): void
  setHover(hz: number | null, label: string | null): void
  push(p: GraphPoint): void
  draw(nowMs: number): void
  readonly plotTop: number
  readonly plotBottom: number
}

const GUTTER = 48
const PAD_TOP = 24
const PAD_BOTTOM = 56
// Under 760px the mic line wraps onto two lines: the recording mark sits above it.
const PAD_BOTTOM_COMPACT = 88
const LINE_WIDTH = 5
const REC_WIDTH = 4
const ZONE_SPEED = 7
const LABEL_GAP = 14
const FONT_FAMILY = "'Atkinson Hyperlegible', system-ui, sans-serif"

const toSemitones = (hz: number): number => 12 * Math.log2(hz / 440)
const fromSemitones = (st: number): number => 440 * 2 ** (st / 12)

/** Live pitch graph of the session: zone, reference, voice curve, recording mark, hover. */
export class SessionGraphRenderer implements GraphRenderer {
  private readonly ctx: CanvasRenderingContext2D | null
  private readonly reducedMotion: MediaQueryList | null
  private width = 0
  private height = 0
  private colors: CanvasColors | null = null
  private compact = false
  private refHz = 220
  private zoneVisible = true
  private zoneSt: number | null = null
  private hoverHz: number | null = null
  private hoverLabel: string | null = null
  private points: GraphPoint[] = []
  private lastDrawMs: number | null = null

  constructor(private readonly canvas: HTMLCanvasElement) {
    this.ctx = canvas.getContext('2d')
    this.reducedMotion =
      typeof window.matchMedia === 'function'
        ? window.matchMedia('(prefers-reduced-motion: reduce)')
        : null
  }

  get plotTop(): number {
    return PAD_TOP
  }

  get plotBottom(): number {
    const pad = this.compact ? PAD_BOTTOM_COMPACT : PAD_BOTTOM
    return Math.max(PAD_TOP + 1, this.height - pad)
  }

  resize(w: number, h: number): void {
    if (!this.ctx) return
    const dpr = window.devicePixelRatio || 1
    this.width = w
    this.height = h
    this.canvas.width = Math.round(w * dpr)
    this.canvas.height = Math.round(h * dpr)
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  }

  setColors(c: CanvasColors): void {
    if (!this.ctx) return
    this.colors = c
  }

  setCompact(compact: boolean): void {
    if (!this.ctx) return
    this.compact = compact
  }

  setRef(refHz: number, visible: boolean): void {
    if (!this.ctx) return
    this.refHz = refHz
    this.zoneVisible = visible
  }

  setHover(hz: number | null, label: string | null): void {
    if (!this.ctx) return
    this.hoverHz = hz
    this.hoverLabel = label
  }

  push(p: GraphPoint): void {
    if (!this.ctx) return
    const oldest = p.t - WINDOW_DESKTOP_S * 1000
    this.points = [...this.points.filter((q) => q.t >= oldest), p]
  }

  draw(nowMs: number): void {
    const { ctx, colors } = this
    if (!ctx || !colors || this.width === 0 || this.height === 0) return
    this.stepZone(nowMs)
    ctx.clearRect(0, 0, this.width, this.height)
    this.drawZone(ctx, colors)
    this.drawTicks(ctx, colors)
    this.drawHover(ctx, colors)
    const xOf = this.timeToX(nowMs)
    this.drawCurve(ctx, colors, xOf)
    this.drawRec(ctx, colors, xOf)
    this.drawHead(ctx, colors, nowMs)
  }

  private y(hz: number): number {
    return hzToPlotY(hz, this.plotTop, this.plotBottom)
  }

  private stepZone(nowMs: number): void {
    const target = toSemitones(this.refHz)
    const dt = this.lastDrawMs === null ? 0 : Math.max(0, (nowMs - this.lastDrawMs) / 1000)
    this.lastDrawMs = nowMs
    if (this.zoneSt === null || this.reducedMotion?.matches) {
      this.zoneSt = target
      return
    }
    this.zoneSt += (target - this.zoneSt) * Math.min(1, dt * ZONE_SPEED)
  }

  private timeToX(nowMs: number): (t: number) => number {
    const head = this.width * HEAD_RATIO
    const windowMs = (this.compact ? WINDOW_MOBILE_S : WINDOW_DESKTOP_S) * 1000
    return (t) => head - ((nowMs - t) / windowMs) * (head - GUTTER)
  }

  private drawZone(ctx: CanvasRenderingContext2D, c: CanvasColors): void {
    if (!this.zoneVisible || this.zoneSt === null) return
    const { minHz, maxHz } = zoneBounds(fromSemitones(this.zoneSt))
    const top = this.y(maxHz)
    ctx.fillStyle = c.zone
    ctx.fillRect(GUTTER, top, this.width - GUTTER, this.y(minHz) - top)

    const refY = this.y(this.refHz)
    ctx.strokeStyle = c.tone
    ctx.lineWidth = 1.5
    ctx.setLineDash([2, 7])
    ctx.beginPath()
    ctx.moveTo(GUTTER, refY)
    ctx.lineTo(this.width, refY)
    ctx.stroke()
    ctx.setLineDash([])
  }

  private drawTicks(ctx: CanvasRenderingContext2D, c: CanvasColors): void {
    const ticks = this.compact ? TICKS_MOBILE_HZ : TICKS_DESKTOP_HZ
    const refY = this.zoneVisible ? this.y(this.refHz) : null
    ctx.textAlign = 'right'
    ctx.textBaseline = 'middle'
    ctx.font = `14px ${FONT_FAMILY}`
    for (const hz of ticks) {
      const y = this.y(hz)
      ctx.strokeStyle = c.grid
      ctx.lineWidth = hz % 100 === 0 ? 2 : 1
      ctx.beginPath()
      ctx.moveTo(GUTTER, y)
      ctx.lineTo(this.width, y)
      ctx.stroke()
      if (refY !== null && Math.abs(y - refY) < LABEL_GAP) continue
      ctx.fillStyle = c.muted
      ctx.fillText(String(hz), GUTTER - 10, y)
    }
    if (refY === null) return
    ctx.font = `700 14px ${FONT_FAMILY}`
    ctx.fillStyle = c.tone
    ctx.fillText(String(Math.round(this.refHz)), GUTTER - 10, refY)
  }

  private drawHover(ctx: CanvasRenderingContext2D, c: CanvasColors): void {
    if (this.hoverHz === null) return
    const y = this.y(this.hoverHz)
    ctx.strokeStyle = c.muted
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.moveTo(GUTTER, y)
    ctx.lineTo(this.width, y)
    ctx.stroke()
    if (this.hoverLabel === null) return
    ctx.textAlign = 'left'
    ctx.textBaseline = 'middle'
    ctx.font = `14px ${FONT_FAMILY}`
    ctx.fillStyle = c.muted
    ctx.fillText(this.hoverLabel, GUTTER + 12, y - 12)
  }

  private segmentColor(hz: number, c: CanvasColors): string {
    if (!this.zoneVisible) return c.voiceOut
    return zoneStatus(hz, this.refHz) === 'in' ? c.voiceIn : c.voiceOut
  }

  /** One path per run of same colour points, stroked once, so translucent colours never stack. */
  private drawCurve(
    ctx: CanvasRenderingContext2D,
    c: CanvasColors,
    xOf: (t: number) => number
  ): void {
    ctx.save()
    ctx.beginPath()
    ctx.rect(GUTTER, 0, this.width - GUTTER, this.height)
    ctx.clip()
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    ctx.lineWidth = LINE_WIDTH
    let prev: { x: number; y: number } | null = null
    let runColor: string | null = null
    for (const p of this.points) {
      if (p.hz === null) {
        if (runColor !== null) ctx.stroke()
        prev = null
        runColor = null
        continue
      }
      const next = { x: xOf(p.t), y: this.y(p.hz) }
      const color = this.segmentColor(p.hz, c)
      if (prev && color !== runColor) {
        if (runColor !== null) ctx.stroke()
        runColor = color
        ctx.strokeStyle = color
        ctx.beginPath()
        ctx.moveTo(prev.x, prev.y)
      }
      if (prev) ctx.lineTo(next.x, next.y)
      prev = next
    }
    if (runColor !== null) ctx.stroke()
    ctx.restore()
  }

  private drawRec(
    ctx: CanvasRenderingContext2D,
    c: CanvasColors,
    xOf: (t: number) => number
  ): void {
    const y = this.plotBottom - REC_WIDTH / 2
    ctx.strokeStyle = c.rec
    ctx.lineWidth = REC_WIDTH
    ctx.lineCap = 'butt'
    ctx.beginPath()
    let open = false
    for (const p of this.points) {
      const x = Math.max(xOf(p.t), GUTTER)
      if (p.rec && open) ctx.lineTo(x, y)
      else if (p.rec) ctx.moveTo(x, y)
      open = p.rec
    }
    ctx.stroke()
  }

  private drawHead(ctx: CanvasRenderingContext2D, c: CanvasColors, nowMs: number): void {
    const last = this.points.at(-1)
    if (!last || last.hz === null || last.t !== nowMs) return
    const x = this.width * HEAD_RATIO
    const y = this.y(last.hz)
    ctx.fillStyle = this.segmentColor(last.hz, c)
    ctx.globalAlpha = 0.18
    ctx.beginPath()
    ctx.arc(x, y, 10 + last.vol * 20, 0, Math.PI * 2)
    ctx.fill()
    ctx.globalAlpha = 1
    ctx.beginPath()
    ctx.arc(x, y, LINE_WIDTH * 1.3, 0, Math.PI * 2)
    ctx.fill()
  }
}
