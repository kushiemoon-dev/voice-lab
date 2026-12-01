import { el } from '../../lib/dom'
import { t, tf } from '../../i18n/strings'
import { hzToNoteName } from '../../domain/noteFrequencies'
import { stepRef, zoneBounds } from './targetZone'
import type { SessionStore } from './sessionState'

/** What the panel needs from a tone player; `TonePlayer` fits as is. */
export interface TonePort {
  play(hz: number, ctx?: AudioContext): void
  stop(): void
}

/** How long the listen button says "Stop": the player's note fades in about 2.5 s. */
export const TONE_RING_MS = 2600

let nextId = 0

const isCoarsePointer = (): boolean => window.matchMedia?.('(pointer: coarse)').matches === true

/** The "Reference" panel: free hertz target, − and + steps, listen, zone toggle. */
export class RefPanel {
  readonly element: HTMLElement
  private readonly session: SessionStore
  private readonly player: TonePort
  private readonly getContext: () => AudioContext | null
  private readonly value: HTMLElement
  private readonly near: HTMLElement
  private readonly listen: HTMLButtonElement
  private readonly zoneBtn: HTMLButtonElement
  private readonly hint: HTMLElement
  private readonly unsubscribe: () => void
  private ringTimer: ReturnType<typeof setTimeout> | null = null

  constructor(session: SessionStore, player: TonePort, getContext: () => AudioContext | null) {
    this.session = session
    this.player = player
    this.getContext = getContext

    const titleId = `ref-panel-title-${++nextId}`
    this.value = el('span', { class: 'ref-panel__value' })
    this.near = el('span', { class: 'ref-panel__near' })
    const down = this.button('ref-panel__step', '−', t('ref.down'))
    const up = this.button('ref-panel__step', '+', t('ref.up'))
    this.listen = this.button('ref-panel__listen', t('ref.listen'))
    this.zoneBtn = this.button('ref-panel__zone', '')
    this.hint = el('p', { class: 'ref-panel__hint' })

    down.addEventListener('click', () => this.step(-1))
    up.addEventListener('click', () => this.step(1))
    this.listen.addEventListener('click', () => this.toggleTone())
    this.zoneBtn.addEventListener('click', () =>
      this.session.setState({ zoneVisible: !this.session.getState().zoneVisible })
    )

    this.element = el(
      'section',
      { class: 'panel ref-panel', 'aria-labelledby': titleId },
      el('h2', { class: 'panel__title', id: titleId }, t('ref.title')),
      el('div', { class: 'ref-panel__ref' }, this.value, this.near),
      el('div', { class: 'ref-panel__btns' }, down, up, this.listen, this.zoneBtn),
      this.hint
    )

    this.render()
    this.unsubscribe = this.session.subscribe(() => this.render())
  }

  stopTone(): void {
    this.clearRing()
    this.player.stop()
    this.listen.textContent = t('ref.listen')
  }

  destroy(): void {
    this.unsubscribe()
    this.stopTone()
  }

  private button(cls: string, text: string, label?: string): HTMLButtonElement {
    const attrs: Record<string, string> = { type: 'button', class: cls }
    if (label !== undefined) attrs['aria-label'] = label
    return el('button', attrs, text)
  }

  private step(direction: 1 | -1): void {
    this.session.setState({ refHz: stepRef(this.session.getState().refHz, direction) })
  }

  private toggleTone(): void {
    if (this.ringTimer !== null) {
      this.stopTone()
      return
    }
    this.player.play(this.session.getState().refHz, this.getContext() ?? undefined)
    this.listen.textContent = t('ref.stop')
    this.ringTimer = setTimeout(() => {
      this.ringTimer = null
      this.listen.textContent = t('ref.listen')
    }, TONE_RING_MS)
  }

  private clearRing(): void {
    if (this.ringTimer === null) return
    clearTimeout(this.ringTimer)
    this.ringTimer = null
  }

  private render(): void {
    const { refHz, zoneVisible } = this.session.getState()
    this.value.textContent = String(refHz)
    this.near.textContent = tf('ref.near', { note: hzToNoteName(refHz) })
    this.zoneBtn.textContent = t(zoneVisible ? 'ref.hideZone' : 'ref.showZone')
    if (!zoneVisible) {
      this.hint.textContent = t('ref.zoneHidden')
      return
    }
    const { minHz, maxHz } = zoneBounds(refHz)
    const key = isCoarsePointer() ? 'ref.zoneHintTouch' : 'ref.zoneHint'
    this.hint.textContent = tf(key, { min: Math.round(minHz), max: Math.round(maxHz) })
  }
}
