import { describe, it, expect, beforeEach } from 'vitest'
import type { CanvasColors } from '../../theme'
import { zoneBounds } from '../../session/targetZone'
import { SessionGraphRenderer } from '../SessionGraphRenderer'

const COLORS: CanvasColors = {
  bg: 'bg',
  surface: 'surface',
  ink: 'ink',
  muted: 'muted',
  grid: 'grid',
  line: 'line',
  voiceIn: 'in',
  voiceOut: 'out',
  zone: 'zone',
  tone: 'tone',
  rec: 'rec',
}
const CURVE_WIDTH = 5

interface Paint {
  readonly op: 'stroke' | 'fill'
  readonly style: string
  readonly lineWidth: number
  readonly alpha: number
}

/** A 2D context that records each stroke and fill with the state it was drawn with. */
const recordingContext = () => {
  const paints: Paint[] = []
  const state: Record<string, unknown> = { lineWidth: 1, globalAlpha: 1 }
  const ctx = new Proxy(state, {
    get(target, prop: string) {
      if (prop in target) return target[prop]
      return (): void => {
        if (prop !== 'stroke' && prop !== 'fill') return
        paints.push({
          op: prop,
          style: String(target[prop === 'stroke' ? 'strokeStyle' : 'fillStyle']),
          lineWidth: Number(target.lineWidth),
          alpha: Number(target.globalAlpha),
        })
      }
    },
    set(target, prop: string, value: unknown) {
      target[prop] = value
      return true
    },
  })
  return { ctx, paints }
}

describe('SessionGraphRenderer', () => {
  let paints: Paint[]
  let renderer: SessionGraphRenderer
  const { minHz, maxHz } = zoneBounds(220)
  const inHz = 220
  const outHz = maxHz * 1.3

  const feed = (hzs: readonly (number | null)[]): number => {
    hzs.forEach((hz, i) => renderer.push({ t: i * 20, hz, vol: 0.5, rec: false }))
    return (hzs.length - 1) * 20
  }
  const curveStrokes = (): Paint[] =>
    paints.filter((p) => p.op === 'stroke' && p.lineWidth === CURVE_WIDTH)
  const headFills = (): Paint[] => paints.filter((p) => p.op === 'fill' && p.style !== 'zone')

  beforeEach(() => {
    const recording = recordingContext()
    paints = recording.paints
    const canvas = { getContext: () => recording.ctx, width: 0, height: 0 }
    renderer = new SessionGraphRenderer(canvas as unknown as HTMLCanvasElement)
    renderer.resize(800, 400)
    renderer.setColors(COLORS)
    renderer.setRef(220, true)
    expect(minHz).toBeLessThan(inHz)
  })

  it('strokes a run of same colour points once', () => {
    renderer.draw(feed([outHz, outHz, outHz, outHz, outHz, outHz]))
    expect(curveStrokes()).toEqual([{ op: 'stroke', style: 'out', lineWidth: 5, alpha: 1 }])
  })

  it('starts a new run at each colour change or gap', () => {
    renderer.draw(feed([inHz, inHz, outHz, outHz, null, outHz, outHz, inHz]))
    expect(curveStrokes().map((p) => p.style)).toEqual(['in', 'out', 'out', 'in'])
  })

  it('colours the head like the curve: out of zone, then zone hidden', () => {
    const now = feed([inHz, outHz])
    renderer.draw(now)
    expect(new Set(headFills().map((p) => p.style))).toEqual(new Set(['out']))
    paints.length = 0
    renderer.setRef(220, false)
    renderer.draw(now)
    expect(new Set(headFills().map((p) => p.style))).toEqual(new Set(['out']))
  })

  it('colours the head with the in zone colour inside the zone', () => {
    renderer.draw(feed([outHz, inHz]))
    expect(new Set(headFills().map((p) => p.style))).toEqual(new Set(['in']))
  })

  it('leaves more room under the plot in compact mode for the wrapped mic line', () => {
    const desktop = renderer.plotBottom
    renderer.setCompact(true)
    expect(renderer.plotBottom).toBeLessThanOrEqual(desktop - 30)
  })
})
