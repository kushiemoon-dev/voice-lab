import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { createStore } from '../../../app/store'
import { setLang } from '../../../i18n/strings'
import type { AudioEngine } from '../../../audio/AudioEngine'
import { initialSessionState } from '../../session/sessionState'
import type { SessionStore } from '../../session/sessionState'
import { LaboDrawer } from '../LaboDrawer'
import type { LaboViewFactory, LaboViewId } from '../LaboDrawer'

interface FakeView {
  element: HTMLElement
  mount: ReturnType<typeof vi.fn<() => void>>
  destroy: ReturnType<typeof vi.fn<() => void>>
}

describe('LaboDrawer', () => {
  const engine = {} as AudioEngine
  let session: SessionStore
  let views: Partial<Record<LaboViewId, FakeView>>
  let factory: ReturnType<typeof vi.fn<LaboViewFactory>>
  let drawer: LaboDrawer
  let laboBtn: HTMLButtonElement

  const chipButtons = (): HTMLButtonElement[] =>
    Array.from(drawer.element.querySelectorAll<HTMLButtonElement>('button[aria-pressed]'))
  const chips = (): string[] => chipButtons().map((b) => b.textContent ?? '')
  const chip = (label: string): HTMLButtonElement => {
    const found = chipButtons().find((b) => b.textContent === label)
    if (!found) throw new Error(`no chip ${label}`)
    return found
  }
  const closeBtn = (): HTMLButtonElement => {
    const found = Array.from(drawer.element.querySelectorAll('button')).find(
      (b) => b.textContent === 'Fermer'
    )
    if (!found) throw new Error('no close button')
    return found
  }

  beforeEach(() => {
    setLang('fr')
    session = createStore(initialSessionState)
    views = {}
    factory = vi.fn<LaboViewFactory>((id) => {
      const view: FakeView = {
        element: document.createElement('div'),
        mount: vi.fn<() => void>(),
        destroy: vi.fn<() => void>(),
      }
      views[id] = view
      return view
    })
    drawer = new LaboDrawer(engine, session, factory)
    laboBtn = document.createElement('button')
    laboBtn.textContent = 'Labo'
    document.body.append(laboBtn, drawer.element)
  })

  afterEach(() => {
    drawer.destroy()
    document.body.replaceChildren()
  })

  it('is an aside labelled by its title', () => {
    expect(drawer.element.tagName).toBe('ASIDE')
    const id = drawer.element.getAttribute('aria-labelledby')
    expect(id).toBeTruthy()
    const title = drawer.element.querySelector(`#${id}`)
    expect(title?.tagName).toBe('H2')
    expect(title?.textContent).toBe("Laboratoire d'analyse acoustique")
  })

  it('closed drawer is inert and mounts nothing', () => {
    expect(drawer.element.inert).toBe(true)
    expect(factory).not.toHaveBeenCalled()
  })

  it('opening mounts Spectre and focuses Fermer', () => {
    session.setState({ laboOpen: true })
    expect(drawer.element.inert).toBe(false)
    expect(factory).toHaveBeenCalledWith('spectrum', engine)
    expect(views.spectrum?.mount).toHaveBeenCalledTimes(1)
    expect(drawer.element.contains(views.spectrum?.element ?? null)).toBe(true)
    expect(document.activeElement?.textContent).toBe('Fermer')
    expect(chip('Spectre').getAttribute('aria-pressed')).toBe('true')
    expect(chip('Statistiques').getAttribute('aria-pressed')).toBe('false')
  })

  it('ignores session changes that keep the drawer state', () => {
    session.setState({ laboOpen: true })
    session.setState({ refHz: 200 })
    expect(factory).toHaveBeenCalledTimes(1)
  })

  it('chip switches the single visible view', () => {
    session.setState({ laboOpen: true })
    chip('Statistiques').click()
    expect(views.spectrum?.destroy).toHaveBeenCalled()
    expect(factory).toHaveBeenLastCalledWith('stats', engine)
    expect(views.stats?.mount).toHaveBeenCalledTimes(1)
    expect(drawer.element.contains(views.spectrum?.element ?? null)).toBe(false)
    expect(drawer.element.contains(views.stats?.element ?? null)).toBe(true)
    expect(chip('Statistiques').getAttribute('aria-pressed')).toBe('true')
    expect(chip('Spectre').getAttribute('aria-pressed')).toBe('false')
  })

  it('clicking the current chip keeps the view mounted', () => {
    session.setState({ laboOpen: true })
    chip('Spectre').click()
    expect(factory).toHaveBeenCalledTimes(1)
    expect(views.spectrum?.destroy).not.toHaveBeenCalled()
  })

  it('close destroys the view and returns focus', () => {
    session.setState({ laboOpen: true })
    chip('Statistiques').click()
    drawer.setReturnFocus(laboBtn)
    closeBtn().click()
    expect(session.getState().laboOpen).toBe(false)
    expect(views.stats?.destroy).toHaveBeenCalled()
    expect(document.activeElement).toBe(laboBtn)
    expect(drawer.element.inert).toBe(true)
  })

  it('close without a return target focuses the session around the drawer', () => {
    const session$ = document.createElement('div')
    session$.tabIndex = -1
    session$.append(drawer.element)
    document.body.append(session$)
    session.setState({ laboOpen: true })
    closeBtn().click()
    expect(document.activeElement).toBe(session$)
  })

  it('reopening restores the last chosen view', () => {
    session.setState({ laboOpen: true })
    chip('Harmoniques').click()
    session.setState({ laboOpen: false })
    factory.mockClear()
    session.setState({ laboOpen: true })
    expect(factory).toHaveBeenCalledTimes(1)
    expect(factory).toHaveBeenCalledWith('harmonics', engine)
    expect(chip('Harmoniques').getAttribute('aria-pressed')).toBe('true')
  })

  it('six chips in spec order', () => {
    expect(chips()).toEqual([
      'Spectre',
      'Spectrogramme',
      'Harmoniques',
      'Résonance',
      'Qualité vocale',
      'Statistiques',
    ])
    for (const b of chipButtons()) expect(b.getAttribute('role')).toBeNull()
  })

  it('destroy unsubscribes and destroys the mounted view', () => {
    session.setState({ laboOpen: true })
    drawer.destroy()
    expect(views.spectrum?.destroy).toHaveBeenCalledTimes(1)
    session.setState({ laboOpen: false })
    session.setState({ laboOpen: true })
    expect(factory).toHaveBeenCalledTimes(1)
  })
})
