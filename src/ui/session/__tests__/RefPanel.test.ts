import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { createStore } from '../../../app/store'
import { setLang } from '../../../i18n/strings'
import { RefPanel, TONE_RING_MS } from '../RefPanel'
import type { TonePort } from '../RefPanel'
import { initialSessionState } from '../sessionState'
import type { SessionStore } from '../sessionState'

describe('RefPanel', () => {
  let session: SessionStore
  let player: {
    play: ReturnType<typeof vi.fn<TonePort['play']>>
    stop: ReturnType<typeof vi.fn<TonePort['stop']>>
  }
  let panel: RefPanel
  let minus: HTMLButtonElement
  let plus: HTMLButtonElement
  let listen: HTMLButtonElement
  let hide: HTMLButtonElement

  const byName = (name: string): HTMLButtonElement =>
    panel.element.querySelector<HTMLButtonElement>(`button[aria-label="${name}"]`)!

  beforeEach(() => {
    setLang('fr')
    vi.useFakeTimers()
    session = createStore(initialSessionState)
    player = { play: vi.fn<TonePort['play']>(), stop: vi.fn<TonePort['stop']>() }
    panel = new RefPanel(session, player, () => null)
    minus = byName('Baisser le repère de 5 Hz')
    plus = byName('Monter le repère de 5 Hz')
    listen = panel.element.querySelector<HTMLButtonElement>('.ref-panel__listen')!
    hide = panel.element.querySelector<HTMLButtonElement>('.ref-panel__zone')!
  })

  afterEach(() => {
    panel.destroy()
    vi.useRealTimers()
  })

  it('is a labelled section with a title and real buttons', () => {
    expect(panel.element.tagName).toBe('SECTION')
    const h2 = panel.element.querySelector('h2')!
    expect(h2.textContent).toBe('Repère')
    expect(panel.element.getAttribute('aria-labelledby')).toBe(h2.id)
    expect(minus.textContent).toBe('−')
    expect(plus.textContent).toBe('+')
    for (const b of [minus, plus, listen, hide]) expect(b.type).toBe('button')
  })

  it('shows 220 Hz near A3 and the zone hint', () => {
    expect(panel.element.textContent).toContain('220')
    expect(panel.element.textContent).toContain('Hz, proche de A3')
    expect(panel.element.textContent).toContain('Ta zone cible va de 196 à 247 Hz.')
    expect(panel.element.textContent).toContain('Clique dans le graphe')
  })

  it('uses the touch hint on a coarse pointer', () => {
    const original = window.matchMedia
    window.matchMedia = ((q: string) => ({ matches: q === '(pointer: coarse)' })) as never
    try {
      const touch = new RefPanel(session, player, () => null)
      expect(touch.element.textContent).toContain('Touche le graphe')
      touch.destroy()
    } finally {
      window.matchMedia = original
    }
  })

  it('minus and plus step 5 Hz within 80 to 350', () => {
    plus.click()
    expect(session.getState().refHz).toBe(225)
    session.setState({ refHz: 80 })
    minus.click()
    expect(session.getState().refHz).toBe(80)
    session.setState({ refHz: 350 })
    plus.click()
    expect(session.getState().refHz).toBe(350)
  })

  it('listen plays the exact reference, then reverts to Écouter', () => {
    session.setState({ refHz: 223 })
    listen.click()
    expect(player.play).toHaveBeenCalledWith(223, undefined)
    expect(listen.textContent).toBe('Arrêter')
    vi.advanceTimersByTime(TONE_RING_MS)
    expect(listen.textContent).toBe('Écouter')
  })

  it('passes the shared audio context when there is one', () => {
    const ctx = {} as AudioContext
    const withCtx = new RefPanel(session, player, () => ctx)
    withCtx.element.querySelector<HTMLButtonElement>('.ref-panel__listen')!.click()
    expect(player.play).toHaveBeenCalledWith(220, ctx)
    withCtx.destroy()
  })

  it('clicking while ringing stops', () => {
    listen.click()
    listen.click()
    expect(player.stop).toHaveBeenCalled()
    expect(listen.textContent).toBe('Écouter')
  })

  it('stopTone stops and resets the label', () => {
    listen.click()
    panel.stopTone()
    expect(player.stop).toHaveBeenCalled()
    expect(listen.textContent).toBe('Écouter')
  })

  it('hide zone toggles visibility and copy', () => {
    expect(hide.textContent).toBe('Masquer la zone')
    hide.click()
    expect(session.getState().zoneVisible).toBe(false)
    expect(hide.textContent).toBe('Afficher la zone')
    expect(panel.element.textContent).toContain('Zone masquée.')
    hide.click()
    expect(session.getState().zoneVisible).toBe(true)
    expect(panel.element.textContent).toContain('196 à 247')
  })

  it('follows ref changes coming from the graph', () => {
    session.setState({ refHz: 200 })
    expect(panel.element.textContent).toContain('178 à 224')
  })

  it('destroy unsubscribes, clears the ring timer and stops the tone', () => {
    listen.click()
    player.stop.mockClear()
    panel.destroy()
    expect(player.stop).toHaveBeenCalled()
    session.setState({ refHz: 300 })
    expect(panel.element.textContent).not.toContain('300')
    expect(vi.getTimerCount()).toBe(0)
  })
})
