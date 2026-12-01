import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import type { MockInstance } from 'vitest'
import { setLang } from '../../../i18n/strings'
import { micError } from '../../../lib/errors'
import type { AudioEngine } from '../../../audio/AudioEngine'
import type { GraphRenderer } from '../../canvas/SessionGraphRenderer'
import type { LaboViewFactory } from '../../labo/LaboDrawer'
import { Recorder } from '../recorder'
import type { LoadCapture } from '../recorder'
import type { PlaybackPort } from '../TakesPanel'
import type { TonePort } from '../RefPanel'
import { SessionView } from '../SessionView'

const MOBILE = '(max-width: 759px)'

type FrameCallback = (frame: Float32Array) => void

const fakeRenderer = () =>
  ({
    plotTop: 0,
    plotBottom: 400,
    resize: vi.fn(),
    setColors: vi.fn(),
    setCompact: vi.fn(),
    setRef: vi.fn(),
    setHover: vi.fn(),
    push: vi.fn(),
    draw: vi.fn(),
  }) satisfies GraphRenderer

describe('SessionView', () => {
  let frameCbs: Set<FrameCallback>
  let ctx: AudioContext | null
  let engine: AudioEngine
  let tone: {
    play: ReturnType<typeof vi.fn<TonePort['play']>>
    stop: ReturnType<typeof vi.fn<() => void>>
  }
  let playback: { play: ReturnType<typeof vi.fn<PlaybackPort['play']>> }
  let recorder: Recorder
  let pushRec: (f: Float32Array) => void
  let failLoad: boolean
  let renderer: ReturnType<typeof fakeRenderer>
  let mobile: boolean
  let mqlListeners: Set<(e: { matches: boolean }) => void>
  let view: SessionView
  let addListener: MockInstance<typeof window.addEventListener>

  const setMobile = (matches: boolean): void => {
    mobile = matches
    for (const fn of mqlListeners) fn({ matches })
  }
  const press = (key: string, target: EventTarget = document.body): KeyboardEvent => {
    const e = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true })
    target.dispatchEvent(e)
    return e
  }
  const text = (): string => view.element.textContent ?? ''
  const counter = (): string =>
    view.element.querySelector('.phrase-panel__counter')?.textContent ?? ''
  const tab = (label: string): HTMLButtonElement => {
    const nav = view.element.querySelector('nav')!
    const found = Array.from(nav.querySelectorAll('button')).find((b) => b.textContent === label)
    if (!found) throw new Error(`no tab ${label}`)
    return found
  }
  const button = (label: string): HTMLButtonElement => {
    const found = Array.from(view.element.querySelectorAll('button')).find(
      (b) => b.textContent === label
    )
    if (!found) throw new Error(`no button ${label}`)
    return found
  }
  const recordTake = (): void => {
    press('r')
    pushRec(new Float32Array(500).fill(0.2))
    press('r')
  }

  beforeEach(async () => {
    addListener = vi.spyOn(window, 'addEventListener')
    setLang('fr')
    frameCbs = new Set()
    ctx = { sampleRate: 1000 } as AudioContext
    engine = {
      onFrame: vi.fn((cb: FrameCallback) => {
        frameCbs.add(cb)
        return () => frameCbs.delete(cb)
      }),
      getSampleRate: () => 48000,
      getContext: () => ctx,
    } as unknown as AudioEngine
    tone = { play: vi.fn<TonePort['play']>(), stop: vi.fn<() => void>() }
    playback = { play: vi.fn<PlaybackPort['play']>(() => ({ stop: vi.fn() })) }
    failLoad = false
    const load: LoadCapture = (_ctx, _stream, cb) => {
      if (failLoad) return Promise.reject(new Error('worklet'))
      pushRec = cb
      return Promise.resolve({ disconnect: vi.fn() } as unknown as AudioWorkletNode)
    }
    recorder = new Recorder(load)
    renderer = fakeRenderer()
    mobile = false
    mqlListeners = new Set()
    vi.stubGlobal('matchMedia', (query: string) => ({
      get matches() {
        return query === MOBILE && mobile
      },
      media: query,
      addEventListener: (_: string, fn: (e: { matches: boolean }) => void) => {
        if (query === MOBILE) mqlListeners.add(fn)
      },
      removeEventListener: (_: string, fn: (e: { matches: boolean }) => void) => {
        mqlListeners.delete(fn)
      },
    }))
    const laboFactory: LaboViewFactory = () => ({
      element: document.createElement('div'),
      mount: vi.fn(),
      destroy: vi.fn(),
    })
    view = new SessionView({
      engine,
      onRequestMic: vi.fn(),
      ports: { tone, playback, recorder, renderer, laboFactory },
    })
    document.body.append(view.element)
    await view.attachStream({} as MediaStream)
    view.setMic('granted', null)
    view.resume(false)
  })

  afterEach(() => {
    // Views are never torn down in the app; drop their page listeners between tests.
    for (const [type, fn] of addListener.mock.calls) {
      if (type === 'beforeunload') window.removeEventListener(type, fn)
    }
    addListener.mockRestore()
    view.suspend()
    document.body.replaceChildren()
    vi.unstubAllGlobals()
  })

  it('lays out stage, three panels, the mobile bar and the lab in order', () => {
    const kids = Array.from(view.element.children)
    expect(view.element.classList.contains('session')).toBe(true)
    expect(kids[0]!.classList.contains('stage')).toBe(true)
    expect(kids.slice(1, 4).map((k) => (k as HTMLElement).dataset.panelId)).toEqual([
      'phrase',
      'ref',
      'takes',
    ])
    const nav = kids[4]!
    expect(nav.tagName).toBe('NAV')
    expect(nav.getAttribute('aria-label')).toBe('Panneaux')
    const navButtons = Array.from(nav.querySelectorAll('button'))
    expect(navButtons.slice(0, 3).map((b) => b.textContent)).toEqual(['Phrase', 'Repère', 'Prises'])
    expect(navButtons[3]!.classList.contains('takes-fab')).toBe(true)
    expect(kids[5]!.classList.contains('labo')).toBe(true)
    expect(view.element.dataset.panel).toBe('phrase')
  })

  it('single TakesPanel instance whatever the width', () => {
    const takes = view.element.querySelector('[data-panel-id="takes"]')
    expect(view.element.querySelectorAll('[data-panel-id="takes"]')).toHaveLength(1)
    setMobile(true)
    expect(renderer.setCompact).toHaveBeenLastCalledWith(true)
    setMobile(false)
    expect(renderer.setCompact).toHaveBeenLastCalledWith(false)
    const sameNode = view.element.querySelector('[data-panel-id="takes"]') === takes
    expect(sameNode).toBe(true)
    expect(view.element.querySelectorAll('[data-panel-id="takes"]')).toHaveLength(1)
  })

  it('starts compact when already narrow', () => {
    view.suspend()
    mobile = true
    const narrow = new SessionView({ engine, onRequestMic: vi.fn(), ports: { renderer } })
    expect(renderer.setCompact).toHaveBeenLastCalledWith(true)
    narrow.suspend()
  })

  it('feeds engine frames to the graph', () => {
    for (const cb of frameCbs) cb(new Float32Array(2048))
    expect(renderer.push).toHaveBeenCalled()
  })

  it('R toggles recording and stops the reference tone', () => {
    button('Écouter').click()
    expect(tone.play).toHaveBeenCalledWith(220, ctx)
    const e = press('r')
    expect(e.defaultPrevented).toBe(true)
    expect(tone.stop).toHaveBeenCalled()
    expect(view.session.getState().recording).toBe(true)
    press('R')
    expect(view.session.getState().recording).toBe(false)
  })

  it('ignores shortcuts typed in a field', () => {
    const select = view.element.querySelector('select')!
    press('r', select)
    expect(view.session.getState().recording).toBe(false)
  })

  it('arrows change sentence, but not with the lab open', () => {
    const first = counter()
    expect(first).toMatch(/^1 sur/)
    const e = press('ArrowRight')
    expect(e.defaultPrevented).toBe(true)
    expect(counter()).toMatch(/^2 sur/)
    press('ArrowLeft')
    expect(counter()).toBe(first)
    view.session.setState({ laboOpen: true })
    press('ArrowRight')
    expect(counter()).toBe(first)
  })

  it('Escape closes the lab', () => {
    view.session.setState({ laboOpen: true })
    const e = press('Escape')
    expect(view.session.getState().laboOpen).toBe(false)
    expect(e.defaultPrevented).toBe(true)
    expect(press('Escape').defaultPrevented).toBe(false)
  })

  it('closing the lab returns focus to the given element, else to the session', () => {
    const laboBtn = document.createElement('button')
    document.body.append(laboBtn)
    view.session.setState({ laboOpen: true })
    press('Escape')
    expect(document.activeElement).toBe(view.element)
    view.setLaboReturnFocus(laboBtn)
    view.session.setState({ laboOpen: true })
    press('Escape')
    expect(document.activeElement).toBe(laboBtn)
  })

  it('mobile tabs switch the visible panel', () => {
    expect(tab('Phrase').getAttribute('aria-pressed')).toBe('true')
    tab('Repère').click()
    expect(view.session.getState().mobilePanel).toBe('ref')
    expect(view.element.dataset.panel).toBe('ref')
    expect(tab('Repère').getAttribute('aria-pressed')).toBe('true')
    expect(tab('Phrase').getAttribute('aria-pressed')).toBe('false')
  })

  it('keeps takes and ref across suspend/resume', () => {
    recordTake()
    view.session.setState({ refHz: 240, zoneVisible: false })
    view.suspend()
    view.resume(false)
    expect(text()).toContain('Prise 1')
    expect(view.session.getState().refHz).toBe(240)
    expect(view.session.getState().zoneVisible).toBe(false)
  })

  it('suspend stops an ongoing recording and keeps it', () => {
    view.session.setState({ laboOpen: true })
    press('r')
    pushRec(new Float32Array(500).fill(0.2))
    view.suspend()
    expect(view.session.getState().recording).toBe(false)
    expect(view.session.getState().laboOpen).toBe(false)
    expect(text()).toContain('Prise 1')
    expect(tone.stop).toHaveBeenCalled()
    view.suspend()
  })

  it('suspend releases the recorder until a new stream is attached', async () => {
    const detach = vi.spyOn(recorder, 'detach')
    const rec = (): HTMLButtonElement => view.element.querySelector('.takes__rec')!
    const fab = (): HTMLButtonElement => view.element.querySelector('.takes-fab')!
    recordTake()
    view.suspend()
    expect(detach).toHaveBeenCalled()
    expect(rec().disabled).toBe(true)
    expect(fab().disabled).toBe(true)
    expect(text()).toContain('Prise 1')
    view.resume(false)
    expect(rec().disabled).toBe(true)
    expect(fab().disabled).toBe(true)
    await view.attachStream({} as MediaStream)
    expect(rec().disabled).toBe(false)
    expect(fab().disabled).toBe(false)
  })

  it('track ended stops recording and shows no-device error', () => {
    press('r')
    pushRec(new Float32Array(500).fill(0.2))
    view.micLost()
    expect(text()).toContain('Prise 1')
    expect(view.session.getState().recording).toBe(false)
    expect(view.element.querySelector<HTMLButtonElement>('.takes__rec')!.disabled).toBe(true)
    expect(view.element.querySelector<HTMLButtonElement>('.takes-fab')!.disabled).toBe(true)
    const alert = view.element.querySelector('.stage [role="alert"]')
    expect(alert?.textContent).toBe(micError('no-device').message)
  })

  it('crossing 760px while recording keeps the same nodes and the take running', () => {
    const takes = view.element.querySelector('[data-panel-id="takes"]')
    const fab = view.element.querySelector<HTMLButtonElement>('.takes-fab')!
    press('r')
    setMobile(true)
    expect(view.session.getState().recording).toBe(true)
    expect(view.element.querySelector('[data-panel-id="takes"]')).toBe(takes)
    expect(view.element.querySelector('.takes-fab')).toBe(fab)
    expect(fab.classList.contains('is-live')).toBe(true)
    expect(fab.textContent).toMatch(/^\d+:\d\d$/)
    setMobile(false)
    expect(view.session.getState().recording).toBe(true)
  })

  it('asks before leaving the page while takes exist or a recording runs', () => {
    const leave = (): boolean => {
      const e = new Event('beforeunload', { cancelable: true })
      window.dispatchEvent(e)
      return e.defaultPrevented
    }
    expect(leave()).toBe(false)
    press('r')
    expect(leave()).toBe(true)
    pushRec(new Float32Array(500).fill(0.2))
    press('r')
    expect(leave()).toBe(true)
    view.element
      .querySelector<HTMLButtonElement>('button[aria-label="Effacer la prise 1"]')!
      .click()
    expect(leave()).toBe(false)
  })

  it('plays the reference on one fallback context when the mic is off', () => {
    ctx = null
    const made: object[] = []
    vi.stubGlobal(
      'AudioContext',
      class {
        constructor() {
          made.push(this)
        }
      }
    )
    button('Écouter').click()
    button('Arrêter').click()
    button('Écouter').click()
    expect(made).toHaveLength(1)
    expect(tone.play).toHaveBeenNthCalledWith(1, 220, made[0])
    expect(tone.play).toHaveBeenNthCalledWith(2, 220, made[0])
  })

  it('makes the rest of the session inert while the lab is open', () => {
    const others = Array.from(view.element.children).filter((k) => !k.classList.contains('labo'))
    view.session.setState({ laboOpen: true })
    for (const k of others) expect(k.hasAttribute('inert'), k.className).toBe(true)
    view.session.setState({ laboOpen: false })
    for (const k of others) expect(k.hasAttribute('inert'), k.className).toBe(false)
  })

  it('no keyboard handling after suspend', () => {
    const start = vi.spyOn(recorder, 'start')
    view.suspend()
    press('r')
    expect(start).not.toHaveBeenCalled()
  })

  it('resume twice keeps a single key listener', () => {
    view.resume(false)
    press('ArrowRight')
    expect(counter()).toMatch(/^2 sur/)
  })

  it('a cancelled entrance animation still drops the class', () => {
    view.suspend()
    view.resume(true)
    const panel = view.element.querySelector('[data-panel-id="phrase"]')!
    panel.dispatchEvent(
      new AnimationEvent('animationstart', { animationName: 'session-rise', bubbles: true })
    )
    panel.dispatchEvent(
      new AnimationEvent('animationcancel', { animationName: 'session-rise', bubbles: true })
    )
    expect(view.element.classList.contains('session--enter')).toBe(false)
  })

  it('a stray cancel before any start does not end the entrance early', () => {
    view.suspend()
    view.resume(true)
    const stage = view.element.querySelector('.stage')!
    const panel = view.element.querySelector('[data-panel-id="phrase"]')!
    const fire = (target: Element, type: string): void => {
      target.dispatchEvent(
        new AnimationEvent(type, { animationName: 'session-rise', bubbles: true })
      )
    }
    fire(panel, 'animationcancel')
    fire(stage, 'animationstart')
    fire(panel, 'animationstart')
    fire(stage, 'animationend')
    expect(view.element.classList.contains('session--enter')).toBe(true)
    fire(panel, 'animationend')
    expect(view.element.classList.contains('session--enter')).toBe(false)
  })

  it('entering animates once, then drops the class', () => {
    view.suspend()
    view.resume(true)
    expect(view.element.classList.contains('session--enter')).toBe(true)
    const stage = view.element.querySelector('.stage')!
    const panel = view.element.querySelector('[data-panel-id="phrase"]')!
    const fire = (target: Element, type: string, animationName: string): void => {
      target.dispatchEvent(new AnimationEvent(type, { animationName, bubbles: true }))
    }
    fire(stage, 'animationstart', 'session-rise')
    fire(panel, 'animationstart', 'session-rise')
    fire(panel, 'animationstart', 'phrase-swap')
    fire(stage, 'animationend', 'session-rise')
    expect(view.element.classList.contains('session--enter')).toBe(true)
    fire(panel, 'animationend', 'session-rise')
    expect(view.element.classList.contains('session--enter')).toBe(false)
  })

  it('a worklet failure disables recording with a message', async () => {
    failLoad = true
    await view.attachStream({} as MediaStream)
    expect(view.element.querySelector('.takes-panel [role="alert"]')?.textContent).toContain(
      'enregistr'
    )
  })

  it('re-attaching the mic keeps the take in progress', async () => {
    press('r')
    pushRec(new Float32Array(500).fill(0.2))
    await view.attachStream({} as MediaStream)
    expect(view.session.getState().recording).toBe(false)
    expect(text()).toContain('Prise 1')
  })

  it('plays takes through the playback port', () => {
    recordTake()
    view.element
      .querySelector<HTMLButtonElement>('button[aria-label="Écouter la prise 1"]')!
      .click()
    expect(playback.play).toHaveBeenCalledTimes(1)
  })

  it('plays takes on the engine context by default', async () => {
    view.suspend()
    const source = { connect: vi.fn(), start: vi.fn(), stop: vi.fn(), onended: null }
    ctx = {
      sampleRate: 1000,
      destination: {},
      createBuffer: () => ({ copyToChannel: vi.fn() }),
      createBufferSource: () => source,
    } as unknown as AudioContext
    view = new SessionView({ engine, onRequestMic: vi.fn(), ports: { recorder, renderer } })
    document.body.append(view.element)
    await view.attachStream({} as MediaStream)
    view.resume(false)
    recordTake()
    const play = (): void =>
      view.element
        .querySelector<HTMLButtonElement>(
          'button[aria-label^="Écouter la prise 1"], button[aria-label^="Arrêter"]'
        )!
        .click()
    play()
    expect(source.start).toHaveBeenCalled()
    play()
    expect(source.stop).toHaveBeenCalled()
  })
})
