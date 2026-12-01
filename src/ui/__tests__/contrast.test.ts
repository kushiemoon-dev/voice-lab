import { describe, expect, it } from 'vitest'
import css from '../../styles/theme-tokens.css?raw'

type ThemeName = 'light' | 'dark'

const channel = (hex: string, offset: number): number => {
  const c = parseInt(hex.slice(offset, offset + 2), 16) / 255
  return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
}

const luminance = (hex: string): number =>
  0.2126 * channel(hex, 1) + 0.7152 * channel(hex, 3) + 0.0722 * channel(hex, 5)

const ratio = (a: string, b: string): number => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number]
  return (hi + 0.05) / (lo + 0.05)
}

const tokens = (theme: ThemeName): Record<string, string> => {
  const block = new RegExp(`\\[data-theme='${theme}'\\]\\s*\\{([^}]*)\\}`).exec(css)
  if (!block?.[1]) throw new Error(`no block for ${theme}`)
  const entries = [...block[1].matchAll(/--([\w-]+):\s*(#[0-9a-fA-F]{6})\s*;/g)].map(
    (m) => [m[1] ?? '', (m[2] ?? '').toLowerCase()] as const
  )
  return Object.fromEntries(entries)
}

const TEXT_PAIRS = [
  ['ink', 'bg'],
  ['ink', 'surface'],
  ['muted', 'bg'],
  ['muted', 'surface'],
  ['solid-ink', 'solid'],
  ['rec-ink', 'rec'],
  ['voice-in', 'surface'],
] as const

describe('theme token contrast', () => {
  it('computes the WCAG ratio of black on white as 21', () => {
    expect(ratio('#000000', '#ffffff')).toBeCloseTo(21, 5)
  })

  for (const theme of ['light', 'dark'] as const) {
    it(`${theme}: text pairs reach AA 4.5`, () => {
      const t = tokens(theme)
      for (const [fg, bg] of TEXT_PAIRS) {
        expect(t[fg], `missing --${fg}`).toBeDefined()
        expect(t[bg], `missing --${bg}`).toBeDefined()
        expect(ratio(t[fg]!, t[bg]!), `${fg}/${bg}`).toBeGreaterThanOrEqual(4.5)
      }
    })

    it(`${theme}: tone reaches 3:1 for large figures`, () => {
      const t = tokens(theme)
      expect(ratio(t['tone']!, t['surface']!)).toBeGreaterThanOrEqual(3)
    })
  }
})
