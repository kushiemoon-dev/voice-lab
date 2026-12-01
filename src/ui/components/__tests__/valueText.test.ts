import { describe, it, expect, beforeEach } from 'vitest'
import { setLang, t } from '../../../i18n/strings'
import { EMPTY, showValue } from '../valueText'

describe('showValue', () => {
  let target: HTMLElement

  beforeEach(() => {
    setLang('fr')
    target = document.createElement('div')
  })

  it('shows a value as plain text', () => {
    showValue(target, '220 Hz')
    expect(target.textContent).toBe('220 Hz')
  })

  it('shows the dash to the eye and a spoken "no value" to screen readers', () => {
    showValue(target, null)
    const [dash, spoken] = Array.from(target.children)
    expect(dash!.textContent).toBe(EMPTY)
    expect(dash!.getAttribute('aria-hidden')).toBe('true')
    expect(spoken!.classList.contains('sr-only')).toBe(true)
    expect(spoken!.textContent).toBe(t('a11y.noValue'))
    showValue(target, '1 Hz')
    expect(target.children).toHaveLength(0)
  })
})
