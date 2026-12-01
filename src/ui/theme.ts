export type Theme = 'light' | 'dark'

export const THEME_STORAGE_KEY = 'theme'

const THEME_EVENT = 'themechange'

export interface CanvasColors {
  bg: string
  surface: string
  ink: string
  muted: string
  grid: string
  line: string
  voiceIn: string
  voiceOut: string
  zone: string
  tone: string
  rec: string
}

const CANVAS_PROPERTIES: Record<keyof CanvasColors, string> = {
  bg: '--bg',
  surface: '--surface',
  ink: '--ink',
  muted: '--muted',
  grid: '--grid',
  line: '--line',
  voiceIn: '--voice-in',
  voiceOut: '--voice-out',
  zone: '--zone',
  tone: '--tone',
  rec: '--rec',
}

const isTheme = (value: unknown): value is Theme => value === 'light' || value === 'dark'

const readStored = (): Theme | null => {
  try {
    const stored = localStorage.getItem(THEME_STORAGE_KEY)
    return isTheme(stored) ? stored : null
  } catch {
    return null
  }
}

const systemTheme = (): Theme =>
  window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'

const cssVar = (name: string): string =>
  getComputedStyle(document.documentElement).getPropertyValue(name).trim()

export function initialTheme(): Theme {
  return readStored() ?? systemTheme()
}

export function getTheme(): Theme {
  const current = document.documentElement.dataset.theme
  return isTheme(current) ? current : initialTheme()
}

export function applyTheme(theme: Theme): void {
  document.documentElement.dataset.theme = theme
  const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')
  if (meta) meta.content = cssVar('--bg')
  document.dispatchEvent(new CustomEvent<Theme>(THEME_EVENT, { detail: theme }))
}

export function toggleTheme(): Theme {
  const next: Theme = getTheme() === 'dark' ? 'light' : 'dark'
  applyTheme(next)
  try {
    localStorage.setItem(THEME_STORAGE_KEY, next)
  } catch {
    // Storage blocked: the choice lasts for this page only.
  }
  return next
}

export function onThemeChange(cb: (theme: Theme) => void): () => void {
  const listener = (event: Event): void => {
    const theme = (event as CustomEvent<unknown>).detail
    if (isTheme(theme)) cb(theme)
  }
  document.addEventListener(THEME_EVENT, listener)
  return () => document.removeEventListener(THEME_EVENT, listener)
}

export function readCanvasColors(): CanvasColors {
  const entries = Object.entries(CANVAS_PROPERTIES).map(([key, name]) => [key, cssVar(name)])
  return Object.fromEntries(entries) as CanvasColors
}
