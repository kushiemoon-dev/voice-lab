import { el } from '../../lib/dom'
import type { MicError } from '../../lib/errors'
import { t, tf } from '../../i18n/strings'
import type { StringKey } from '../../i18n/strings'
import { Meter } from '../components/Meter'
import { onThemeChange, readCanvasColors } from '../theme'
import { plotYToHz } from '../canvas/graphScale'
import type { GraphRenderer } from '../canvas/SessionGraphRenderer'
import { Readout } from './Readout'
import { clampRef, zoneStatus } from './targetZone'
import type { ZoneStatus } from './targetZone'
import type { SessionStore } from './sessionState'
import type { VoiceSample } from './pitchFeed'

export type MicStatus = 'idle' | 'requesting' | 'granted' | 'error'

export interface StageDeps {
  session: SessionStore
  renderer: GraphRenderer
  onRequestMic: () => void
  /** Canvas the renderer draws on; created here when omitted. */
  canvas?: HTMLCanvasElement
}

const volLevelKey = (vol: number): StringKey => {
  if (vol < 0.15) return 'volume.level.verysoft'
  if (vol < 0.35) return 'volume.level.soft'
  if (vol < 0.65) return 'volume.level.moderate'
  if (vol < 0.82) return 'volume.level.loud'
  return 'volume.level.veryloud'
}

const focusIsLost = (): boolean =>
  document.activeElement === null || document.activeElement === document.body

/** The live graph area: canvas, readout, mic line, or the mic gate in their place. */
export class Stage {
  readonly element: HTMLElement
  readonly canvas: HTMLCanvasElement
  private readonly session: SessionStore
  private readonly renderer: GraphRenderer
  private readonly onRequestMic: () => void
  private readonly graph: HTMLElement
  private readonly gate: HTMLElement
  private readonly readout = new Readout()
  private readonly meter = new Meter(t('stage.volume'))
  private readonly volLabel: HTMLElement
  private readonly cleanups: Array<() => void> = []
  private lastT = 0
  private lastStatus: ZoneStatus | null = null
  private mic: { status: MicStatus; error: MicError | null } | null = null
  /** Set while a request started from the gate is pending, so focus lands after it. */
  private focusAfterRequest = false

  constructor(deps: StageDeps) {
    this.session = deps.session
    this.renderer = deps.renderer
    this.onRequestMic = deps.onRequestMic
    this.canvas = deps.canvas ?? el('canvas')
    this.canvas.classList.add('stage__canvas')
    this.canvas.setAttribute('aria-hidden', 'true')

    this.volLabel = el('span', { class: 'stage__vol-label' })
    const micLine = el(
      'div',
      { class: 'stage__mic' },
      el('span', { class: 'stage__dot', 'aria-hidden': 'true' }),
      el('span', {}, t('stage.micOn')),
      this.meter.element,
      this.volLabel
    )
    this.graph = el('div', { class: 'stage__graph' }, this.canvas, this.readout.element, micLine)
    this.gate = el('div', { class: 'stage__gate' })
    this.element = el('section', { class: 'stage' }, this.graph, this.gate)

    this.bindPointer()
    this.renderer.setColors(readCanvasColors())
    this.applySession()
    this.cleanups.push(
      this.session.subscribe(() => this.applySession()),
      onThemeChange(() => {
        this.renderer.setColors(readCanvasColors())
        this.redraw()
      })
    )
    this.observeSize()
    this.setMic('idle', null)
  }

  setMic(status: MicStatus, error: MicError | null): void {
    if (this.mic?.status === status && this.mic.error === error) return
    this.mic = { status, error }
    const granted = status === 'granted'
    const hadFocus = this.gate.contains(document.activeElement) || this.focusAfterRequest
    this.graph.hidden = !granted
    this.gate.hidden = granted
    this.gate.replaceChildren(...(granted ? [] : this.gateContent(status, error)))
    this.focusAfterRequest = hadFocus && status === 'requesting'
    if (!hadFocus || status === 'requesting' || !focusIsLost()) return
    if (granted) this.element.closest<HTMLElement>('.session')?.focus()
    else this.gate.querySelector('button')?.focus()
  }

  pushSample(s: VoiceSample): void {
    const { refHz, zoneVisible, recording } = this.session.getState()
    if (s.hz !== null) this.lastStatus = zoneStatus(s.hz, refHz)
    this.readout.update(s.hz, zoneVisible ? this.lastStatus : null)
    this.meter.update(s.vol)
    this.volLabel.textContent = t(volLevelKey(s.vol))
    this.lastT = s.t
    this.renderer.push({ ...s, rec: recording })
    this.renderer.draw(s.t)
  }

  setCompact(compact: boolean): void {
    this.renderer.setCompact(compact)
    this.redraw()
  }

  destroy(): void {
    this.cleanups.splice(0).forEach((off) => off())
  }

  private redraw(): void {
    this.renderer.draw(this.lastT)
  }

  private applySession(): void {
    const { refHz, zoneVisible } = this.session.getState()
    this.renderer.setRef(refHz, zoneVisible)
    this.redraw()
  }

  private refAt(clientY: number): number {
    const y = clientY - this.canvas.getBoundingClientRect().top
    return clampRef(plotYToHz(y, this.renderer.plotTop, this.renderer.plotBottom))
  }

  private bindPointer(): void {
    this.canvas.addEventListener('click', (e) => {
      this.session.setState({ refHz: this.refAt(e.clientY) })
    })
    this.canvas.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return
      const hz = this.refAt(e.clientY)
      this.renderer.setHover(hz, tf('stage.setZone', { hz }))
      this.redraw()
    })
    this.canvas.addEventListener('pointerleave', () => {
      this.renderer.setHover(null, null)
      this.redraw()
    })
  }

  private observeSize(): void {
    if (typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width, height } = entry.contentRect
        this.renderer.resize(Math.round(width), Math.round(height))
        this.redraw()
      }
    })
    observer.observe(this.graph)
    this.cleanups.push(() => observer.disconnect())
  }

  private gateContent(status: MicStatus, error: MicError | null): HTMLElement[] {
    if (status === 'requesting') {
      return [el('p', { class: 'stage__gate-text', role: 'status' }, t('gate.requesting'))]
    }
    if (status === 'error') {
      const message = error?.message ?? t('error.micUnknown')
      return [
        el('p', { class: 'stage__gate-text', role: 'alert' }, message),
        this.gateButton(t('gate.retry')),
      ]
    }
    return [
      el('h2', { class: 'stage__gate-title' }, t('gate.title')),
      el('p', { class: 'stage__gate-text' }, t('gate.description')),
      this.gateButton(t('gate.button')),
    ]
  }

  private gateButton(label: string): HTMLButtonElement {
    const button = el('button', { type: 'button', class: 'stage__gate-btn' }, label)
    button.addEventListener('click', () => this.onRequestMic())
    return button
  }
}
