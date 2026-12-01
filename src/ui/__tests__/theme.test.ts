import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  applyTheme,
  getTheme,
  initialTheme,
  onThemeChange,
  readCanvasColors,
  THEME_STORAGE_KEY,
  toggleTheme,
} from '../theme'

const mockSystemDark = (matches: boolean): void => {
  vi.spyOn(window, 'matchMedia').mockReturnValue({ matches } as MediaQueryList)
}

describe('theme', () => {
  const unsubscribers: Array<() => void> = []

  beforeEach(() => {
    localStorage.clear()
    delete document.documentElement.dataset.theme
    document.querySelector('meta[name="theme-color"]')?.remove()
  })

  afterEach(() => {
    unsubscribers.splice(0).forEach((off) => off())
    document.documentElement.removeAttribute('style')
    vi.restoreAllMocks()
  })

  it('uses the storage key "theme"', () => {
    expect(THEME_STORAGE_KEY).toBe('theme')
  })

  it('follows the system when nothing is stored', () => {
    mockSystemDark(true)
    expect(initialTheme()).toBe('dark')
  })

  it('falls back to light when the system is not dark', () => {
    mockSystemDark(false)
    expect(initialTheme()).toBe('light')
  })

  it('stored choice wins', () => {
    mockSystemDark(true)
    localStorage.setItem('theme', 'light')
    expect(initialTheme()).toBe('light')
  })

  it('ignores an invalid stored value', () => {
    mockSystemDark(false)
    localStorage.setItem('theme', 'pink')
    expect(initialTheme()).toBe('light')
  })

  it('applyTheme sets the attribute and updates the theme-color meta', () => {
    const meta = document.createElement('meta')
    meta.name = 'theme-color'
    document.head.append(meta)
    document.documentElement.style.setProperty('--bg', '#130d26')
    applyTheme('dark')
    expect(document.documentElement.dataset.theme).toBe('dark')
    expect(getTheme()).toBe('dark')
    expect(meta.content).toBe('#130d26')
  })

  it('applyTheme works without a theme-color meta', () => {
    expect(() => applyTheme('light')).not.toThrow()
    expect(getTheme()).toBe('light')
  })

  it('toggle applies, persists and notifies', () => {
    applyTheme('light')
    const cb = vi.fn()
    unsubscribers.push(onThemeChange(cb))
    expect(toggleTheme()).toBe('dark')
    expect(document.documentElement.dataset.theme).toBe('dark')
    expect(localStorage.getItem('theme')).toBe('dark')
    expect(cb).toHaveBeenCalledWith('dark')
  })

  it('unsubscribe stops notifications', () => {
    const cb = vi.fn()
    const off = onThemeChange(cb)
    off()
    applyTheme('dark')
    expect(cb).not.toHaveBeenCalled()
  })

  it('survives a storage that throws', () => {
    mockSystemDark(true)
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('blocked')
    })
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('blocked')
    })
    expect(initialTheme()).toBe('dark')
    expect(() => toggleTheme()).not.toThrow()
  })

  it('readCanvasColors reads the custom properties', () => {
    const root = document.documentElement
    const values: Record<string, string> = {
      '--bg': '#000001',
      '--surface': '#000002',
      '--ink': '#000003',
      '--muted': '#000004',
      '--grid': '#000005',
      '--line': '#000006',
      '--voice-in': '#000007',
      '--voice-out': '#000008',
      '--zone': '#000009',
      '--tone': '#00000a',
      '--rec': '#00000b',
    }
    Object.entries(values).forEach(([name, value]) => root.style.setProperty(name, ` ${value} `))
    expect(readCanvasColors()).toEqual({
      bg: '#000001',
      surface: '#000002',
      ink: '#000003',
      muted: '#000004',
      grid: '#000005',
      line: '#000006',
      voiceIn: '#000007',
      voiceOut: '#000008',
      zone: '#000009',
      tone: '#00000a',
      rec: '#00000b',
    })
  })
})
