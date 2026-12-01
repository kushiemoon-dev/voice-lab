import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { Stage } from '../Stage'
import { initialSessionState } from '../sessionState'
import type { SessionStore } from '../sessionState'
import type { GraphPoint, GraphRenderer } from '../../canvas/SessionGraphRenderer'
import { createStore } from '../../../app/store'
import { clampRef } from '../targetZone'
import { plotYToHz } from '../../canvas/graphScale'
import { applyTheme, toggleTheme } from '../../theme'
import { micError } from '../../../lib/errors'
import { setLang, t } from '../../../i18n/strings'

const fakeRenderer = () => {
  const fake = {
    points: [] as GraphPoint[],
    hover: null as [number | null, string | null] | null,
    ref: null as [number, boolean] | null,
    plotTop: 0,
    plotBottom: 400,
    resize: vi.fn(),
    setColors: vi.fn(),
    setCompact: vi.fn(),
    setRef: vi.fn((hz: number, visible: boolean) => {
      fake.ref = [hz, visible]
    }),
    setHover: vi.fn((hz: number | null, label: string | null) => {
      fake.hover = [hz, label]
    }),
    push: vi.fn((p: GraphPoint) => {
      fake.points.push(p)
    }),
    draw: vi.fn(),
  }
  return fake satisfies GraphRenderer
}

describe('Stage', () => {
  let session: SessionStore
  let fake: ReturnType<typeof fakeRenderer>
  let onRequestMic: ReturnType<typeof vi.fn<() => void>>
  let stage: Stage

  beforeEach(() => {
    setLang('fr')
    session = createStore(initialSessionState)
    fake = fakeRenderer()
    onRequestMic = vi.fn<() => void>()
    stage = new Stage({ session, renderer: fake, onRequestMic })
  })

  afterEach(() => stage.destroy())

  it('starts from the initial session state', () => {
    expect(initialSessionState).toEqual({
      refHz: 220,
      zoneVisible: true,
      recording: false,
      mobilePanel: 'phrase',
      laboOpen: false,
    })
  })

  it('click sets the reference to the nearest hertz without sound', () => {
    stage.setMic('granted', null)
    stage.canvas.dispatchEvent(new MouseEvent('click', { clientY: 0 }))
    expect(session.getState().refHz).toBe(clampRef(plotYToHz(0, 0, 400)))
    expect(session.getState().refHz).toBe(350)
  })

  it('hover shows the set-zone label for a mouse only', () => {
    stage.setMic('granted', null)
    stage.canvas.dispatchEvent(
      new PointerEvent('pointermove', { clientY: 200, pointerType: 'touch' })
    )
    expect(fake.hover).toBeNull()
    stage.canvas.dispatchEvent(
      new PointerEvent('pointermove', { clientY: 200, pointerType: 'mouse' })
    )
    const hz = clampRef(plotYToHz(200, 0, 400))
    expect(fake.hover).toEqual([hz, `Poser la zone à ${hz} Hz`])
    stage.canvas.dispatchEvent(new PointerEvent('pointerleave', { pointerType: 'mouse' }))
    expect(fake.hover).toEqual([null, null])
  })

  it('pushes recording flag and zone status', () => {
    stage.setMic('granted', null)
    session.setState({ recording: true, refHz: 220 })
    stage.pushSample({ t: 1, hz: 230, vol: 0.4 })
    expect(fake.points.at(-1)).toEqual({ t: 1, hz: 230, vol: 0.4, rec: true })
    expect(fake.draw).toHaveBeenLastCalledWith(1)
    expect(stage.element.textContent).toContain('Dans ta zone')
  })

  it('hides the status when the zone is hidden', () => {
    session.setState({ zoneVisible: false })
    stage.pushSample({ t: 1, hz: 230, vol: 0.4 })
    expect(stage.element.textContent).not.toContain('ta zone')
  })

  it('forwards the reference and zone visibility to the renderer', () => {
    session.setState({ refHz: 180, zoneVisible: false })
    expect(fake.ref).toEqual([180, false])
    expect(fake.draw).toHaveBeenCalled()
  })

  it('repaints with new colors on theme change', () => {
    applyTheme('light')
    const before = fake.setColors.mock.calls.length
    toggleTheme()
    expect(fake.setColors.mock.calls.length).toBe(before + 1)
    expect(fake.draw).toHaveBeenCalled()
  })

  it('stops listening to the store and the theme after destroy', () => {
    stage.destroy()
    const colors = fake.setColors.mock.calls.length
    const refs = fake.setRef.mock.calls.length
    toggleTheme()
    session.setState({ refHz: 150 })
    expect(fake.setColors.mock.calls.length).toBe(colors)
    expect(fake.setRef.mock.calls.length).toBe(refs)
  })

  it('shows gate, requesting and each mic error in place of the graph', () => {
    stage.setMic('idle', null)
    expect(stage.element.textContent).toContain('Ouvre le micro pour voir ta voix')
    expect(stage.canvas.closest('[hidden]')).not.toBeNull()
    stage.element.querySelector('button')!.click()
    expect(onRequestMic).toHaveBeenCalledTimes(1)

    stage.setMic('requesting', null)
    expect(stage.element.textContent).toContain("Demande d'accès au micro")

    for (const kind of [
      'permission-denied',
      'no-device',
      'insecure-context',
      'unsupported-browser',
      'unknown',
    ] as const) {
      stage.setMic('error', micError(kind))
      expect(stage.element.querySelector('[role="alert"]')!.textContent).toBe(
        micError(kind).message
      )
    }
    stage.element.querySelector('button')!.click()
    expect(onRequestMic).toHaveBeenCalledTimes(2)

    stage.setMic('granted', null)
    expect(stage.canvas.closest('[hidden]')).toBeNull()
    expect(stage.element.querySelector('[role="alert"]')).toBeNull()
    expect(stage.element.textContent).toContain('Micro ouvert, rien ne quitte cet appareil')
  })

  it('keeps the gate as is when the mic state does not change', () => {
    const button = stage.element.querySelector('button')
    stage.setMic('idle', null)
    expect(stage.element.querySelector('button')).toBe(button)
    const error = micError('permission-denied')
    stage.setMic('error', error)
    const retry = stage.element.querySelector('button')
    stage.setMic('error', error)
    expect(stage.element.querySelector('button')).toBe(retry)
  })

  describe('focus after a request from the gate', () => {
    let wrapper: HTMLElement
    const gateButton = (): HTMLButtonElement => stage.element.querySelector('.stage__gate button')!

    beforeEach(() => {
      wrapper = document.createElement('div')
      wrapper.className = 'session'
      wrapper.tabIndex = -1
      wrapper.append(stage.element)
      document.body.append(wrapper)
    })

    afterEach(() => document.body.replaceChildren())

    it('moves to the retry button on error, then to the session once granted', () => {
      gateButton().focus()
      stage.setMic('requesting', null)
      stage.setMic('error', micError('permission-denied'))
      expect(document.activeElement).toBe(gateButton())
      expect(gateButton().textContent).toBe(t('gate.retry'))
      stage.setMic('requesting', null)
      stage.setMic('granted', null)
      expect(document.activeElement).toBe(wrapper)
    })

    it('leaves focus alone when it was elsewhere', () => {
      const other = document.createElement('button')
      document.body.append(other)
      other.focus()
      stage.setMic('requesting', null)
      stage.setMic('granted', null)
      expect(document.activeElement).toBe(other)
    })
  })

  it('volume label follows the meter', () => {
    stage.setMic('granted', null)
    stage.pushSample({ t: 1, hz: null, vol: 0.9 })
    expect(stage.element.textContent).toContain(t('volume.level.veryloud'))
    expect(stage.element.querySelector('[role="meter"]')!.getAttribute('aria-valuenow')).toBe('90')
    stage.pushSample({ t: 2, hz: null, vol: 0.1 })
    expect(stage.element.textContent).toContain(t('volume.level.verysoft'))
  })

  it('forwards compact mode to the renderer', () => {
    stage.setCompact(true)
    expect(fake.setCompact).toHaveBeenCalledWith(true)
  })
})
