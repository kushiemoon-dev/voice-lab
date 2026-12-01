import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { getLang, setLang } from '../../../i18n/strings'
import { applyTheme } from '../../theme'
import { Header } from '../Header'

describe('Header', () => {
  let opts: {
    onHome: ReturnType<typeof vi.fn<() => void>>
    onToggleLabo: ReturnType<typeof vi.fn<() => void>>
  }
  let h: Header

  const btn = (label: string): HTMLButtonElement => {
    const found = Array.from(h.element.querySelectorAll('button')).find(
      (b) => b.textContent === label
    )
    if (!found) throw new Error(`no button ${label}`)
    return found
  }

  beforeEach(() => {
    setLang('fr')
    applyTheme('light')
    opts = { onHome: vi.fn<() => void>(), onToggleLabo: vi.fn<() => void>() }
    h = new Header(opts)
  })

  afterEach(() => {
    h.destroy()
    vi.restoreAllMocks()
    setLang('fr')
  })

  it('header theme button flips theme and label', () => {
    btn('Thème sombre').click()
    expect(document.documentElement.dataset.theme).toBe('dark')
    expect(btn('Thème clair')).toBeTruthy()
  })

  it('theme label follows a theme change made elsewhere', () => {
    applyTheme('dark')
    expect(btn('Thème clair')).toBeTruthy()
  })

  it('labo button only in session, reflects open state', () => {
    h.setScreen('landing')
    expect(h.laboButton.hidden).toBe(true)
    h.setScreen('tool')
    expect(h.laboButton.hidden).toBe(false)
    expect(h.laboButton.getAttribute('aria-expanded')).toBe('false')
    h.setLaboOpen(true)
    expect(h.laboButton.getAttribute('aria-expanded')).toBe('true')
    h.setLaboOpen(false)
    expect(h.laboButton.getAttribute('aria-expanded')).toBe('false')
  })

  it('labo button calls onToggleLabo', () => {
    h.setScreen('tool')
    btn('Labo').click()
    expect(opts.onToggleLabo).toHaveBeenCalledTimes(1)
  })

  it('logo is a button named for home and calls onHome', () => {
    const logo = btn('Voice Lab')
    expect(logo.getAttribute('aria-label')).toBe("Voice Lab, retour à l'accueil")
    expect(h.element.querySelector('h1')).toBeNull()
    logo.click()
    expect(opts.onHome).toHaveBeenCalledTimes(1)
  })

  const stubReload = (): ReturnType<typeof vi.fn<() => void>> => {
    const reload = vi.fn<() => void>()
    vi.spyOn(window, 'location', 'get').mockReturnValue({
      ...window.location,
      reload,
    } as Location)
    return reload
  }

  it('language button is named by its text, switches to English then reloads', () => {
    const reload = stubReload()
    const lang = btn('English')
    expect(lang.hasAttribute('aria-label')).toBe(false)
    expect(lang.getAttribute('lang')).toBe('en')
    lang.click()
    expect(getLang()).toBe('en')
    expect(reload).toHaveBeenCalledTimes(1)
  })

  it('language button switches from English to French', () => {
    h.destroy()
    setLang('en')
    h = new Header(opts)
    const reload = stubReload()
    const lang = btn('Français')
    expect(lang.getAttribute('lang')).toBe('fr')
    lang.click()
    expect(getLang()).toBe('fr')
    expect(reload).toHaveBeenCalledTimes(1)
  })

  it('language button still reloads when storage is blocked', () => {
    const reload = stubReload()
    const blocked = vi.spyOn(localStorage, 'setItem').mockImplementation(() => {
      throw new Error('blocked')
    })
    try {
      btn('English').click()
      expect(getLang()).toBe('en')
      expect(reload).toHaveBeenCalledTimes(1)
    } finally {
      blocked.mockRestore()
    }
  })

  it('destroy stops following theme changes', () => {
    h.destroy()
    applyTheme('dark')
    expect(btn('Thème sombre')).toBeTruthy()
  })
})
