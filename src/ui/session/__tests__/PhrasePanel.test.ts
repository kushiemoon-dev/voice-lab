import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { setLang, t } from '../../../i18n/strings'
import { getPhrasesByTheme } from '../../../domain/phrases'
import { PhrasePanel, intonationKind } from '../PhrasePanel'

describe('PhrasePanel', () => {
  const N = getPhrasesByTheme('general').length
  let panel: PhrasePanel
  let select: HTMLSelectElement
  let random: HTMLButtonElement

  const counter = (): string =>
    panel.element.querySelector('.phrase-panel__counter')?.textContent ?? ''
  const text = (): string => panel.element.querySelector('.phrase-panel__text')?.textContent ?? ''
  const button = (label: string): HTMLButtonElement =>
    [...panel.element.querySelectorAll('button')].find((b) => b.textContent === label)!

  beforeEach(() => {
    setLang('fr')
    vi.useFakeTimers()
    panel = new PhrasePanel()
    select = panel.element.querySelector('select')!
    random = button(t('phrase.random'))
  })

  afterEach(() => {
    panel.destroy()
    vi.useRealTimers()
  })

  it('renders the title, the first phrase without added quotes and the theme select', () => {
    expect(panel.element.querySelector('h2')?.textContent).toBe(t('phrase.title'))
    expect(text()).toBe(getPhrasesByTheme('general')[0]!.text)
    expect(select.getAttribute('aria-label')).toBe(t('phrase.theme'))
    expect(select.options).toHaveLength(9)
  })

  it('starts on 1 of N', () => expect(panel.element.textContent).toContain(`1 sur ${N}`))

  it('next and prev wrap', () => {
    panel.prev()
    expect(counter()).toBe(`${N} sur ${N}`)
    panel.next()
    expect(counter()).toBe(`1 sur ${N}`)
  })

  it('previous and next buttons navigate', () => {
    button(t('phrase.next')).click()
    expect(counter()).toBe(`2 sur ${N}`)
    button(t('phrase.prev')).click()
    expect(counter()).toBe(`1 sur ${N}`)
  })

  it('theme change resets to 1 and shows a phrase of that theme', () => {
    panel.next()
    select.value = 'questions'
    select.dispatchEvent(new Event('change'))
    expect(counter()).toBe(`1 sur ${getPhrasesByTheme('questions').length}`)
    expect(text()).toBe(getPhrasesByTheme('questions')[0]!.text)
  })

  it('random never repeats the current phrase', () => {
    for (let i = 0; i < 20; i++) {
      const before = text()
      random.click()
      expect(text()).not.toBe(before)
    }
  })

  it('marks a phrase change with the swap class for 220 ms', () => {
    const p = panel.element.querySelector('.phrase-panel__text')!
    expect(p.classList.contains('phrase--swap')).toBe(false)
    panel.next()
    expect(p.classList.contains('phrase--swap')).toBe(true)
    vi.advanceTimersByTime(220)
    expect(p.classList.contains('phrase--swap')).toBe(false)
  })

  it('destroy clears the swap timer', () => {
    panel.next()
    panel.destroy()
    expect(vi.getTimerCount()).toBe(0)
  })

  it('intonationKind thresholds', () => {
    expect([2, 3, 9, 10].map(intonationKind)).toEqual(['flat', 'melodic', 'melodic', 'varied'])
  })

  it('waits for voice before showing a range', () => {
    expect(panel.element.textContent).toContain(t('intonation.waiting'))
    expect(panel.element.textContent).not.toContain(t('intonation.rangeLabel'))
  })

  it('shows the intonation range after a second of voice, resets on phrase change', () => {
    let now = 0
    const p = new PhrasePanel(() => now)
    p.pushPitch(200)
    now = 1001
    p.pushPitch(283) // about 6 st
    const range = (): string => p.element.querySelector('.phrase-panel__range')!.textContent ?? ''
    expect(range()).toBe("Étendue d'intonation : 6 st, mélodieuse")
    expect(p.element.textContent).toContain(t('intonation.context'))
    setLang('en')
    now = 2002
    p.pushPitch(283)
    expect(range()).toBe('Intonation range: 6 st, melodic')
    setLang('fr')
    p.next()
    expect(p.element.textContent).toContain(t('intonation.waiting'))
    p.destroy()
  })

  it('refreshes the range at most once per second and ignores silence and low pitch', () => {
    let now = 0
    const p = new PhrasePanel(() => now)
    p.pushPitch(200)
    now = 500
    p.pushPitch(400)
    expect(p.element.textContent).toContain(t('intonation.waiting'))
    now = 1000
    p.pushPitch(null)
    p.pushPitch(40)
    expect(p.element.textContent).toContain(t('intonation.waiting'))
    p.pushPitch(210)
    expect(p.element.textContent).toMatch(/12 st, très variée/)
    p.destroy()
  })
})
