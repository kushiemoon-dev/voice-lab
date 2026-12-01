import { describe, it, expect, beforeEach, vi } from 'vitest'
import { setLang } from '../../../i18n/strings'
import { IntroView } from '../IntroView'

describe('IntroView', () => {
  let onOpen: ReturnType<typeof vi.fn<() => void>>
  let fakeCurve: {
    start: ReturnType<typeof vi.fn<() => void>>
    stop: ReturnType<typeof vi.fn<() => void>>
  }
  let v: IntroView

  const button = (label: string): HTMLButtonElement => {
    const found = Array.from(v.element.querySelectorAll('button')).find(
      (b) => b.textContent === label
    )
    if (!found) throw new Error(`no button ${label}`)
    return found
  }

  beforeEach(() => {
    setLang('fr')
    onOpen = vi.fn<() => void>()
    fakeCurve = { start: vi.fn<() => void>(), stop: vi.fn<() => void>() }
    v = new IntroView(onOpen, fakeCurve)
  })

  it('intro copy and actions', () => {
    expect(v.element.querySelector('h1')!.textContent).toBe('Entraîne ta voix, chez toi.')
    expect(v.element.textContent).toContain("en complément des séances d'orthophonie")
    expect([...v.element.querySelectorAll('li')].map((li) => li.textContent)).toEqual([
      "Rien n'est envoyé",
      'Pas de compte',
      'Gratuit et open source',
    ])
    expect(v.element.textContent).toContain('il ne remplace pas un suivi orthophonique')
    const gh = v.element.querySelector('a[href="https://github.com/kushiemoon-dev/voice-lab"]')!
    expect(gh.getAttribute('rel')).toBe('noopener noreferrer')
    expect(gh.getAttribute('target')).toBe('_blank')
    expect(gh.textContent).toBe('Code source sur GitHub')
    button('Ouvrir le micro').click()
    expect(onOpen).toHaveBeenCalledTimes(1)
  })

  it('has a decorative canvas inside the intro', () => {
    expect(v.element.contains(v.canvas)).toBe(true)
    expect(v.canvas.getAttribute('aria-hidden')).toBe('true')
  })

  it('show/hide drive the decorative curve and visibility', () => {
    v.show()
    expect(fakeCurve.start).toHaveBeenCalled()
    expect(v.element.hidden).toBe(false)
    v.hide()
    expect(fakeCurve.stop).toHaveBeenCalled()
    expect(v.element.hidden).toBe(true)
  })

  it('busy disables the button', () => {
    v.setBusy(true)
    expect(button('Ouvrir le micro').disabled).toBe(true)
    v.setBusy(false)
    expect(button('Ouvrir le micro').disabled).toBe(false)
  })

  it('works without an injected curve', () => {
    const plain = new IntroView(onOpen)
    expect(() => {
      plain.show()
      plain.hide()
    }).not.toThrow()
  })
})
