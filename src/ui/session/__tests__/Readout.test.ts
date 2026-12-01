import { describe, it, expect, beforeEach } from 'vitest'
import { Readout } from '../Readout'
import { setLang } from '../../../i18n/strings'

describe('Readout', () => {
  beforeEach(() => setLang('fr'))

  it('idle, then value, then silent', () => {
    const r = new Readout()
    expect(r.element.textContent).toContain('Parle pour voir ta fréquence')
    expect(r.element.textContent).not.toMatch(/\d/)
    r.update(201.4, 'in')
    expect(r.element.textContent).toContain('201')
    expect(r.element.textContent).toContain('Hz')
    expect(r.element.textContent).toContain('Dans ta zone')
    expect(r.element.classList.contains('readout--in')).toBe(true)
    r.update(null, 'in')
    expect(r.element.classList.contains('readout--silent')).toBe(true)
    expect(r.element.textContent).toContain('201')
  })

  it('shows above and below, and leaves the in class', () => {
    const r = new Readout()
    r.update(300, 'above')
    expect(r.element.textContent).toContain('Au-dessus de ta zone')
    expect(r.element.classList.contains('readout--in')).toBe(false)
    r.update(120, 'below')
    expect(r.element.textContent).toContain('En dessous de ta zone')
    expect(r.element.classList.contains('readout--silent')).toBe(false)
  })

  it('stays idle on silence before any sound', () => {
    const r = new Readout()
    r.update(null, 'in')
    expect(r.element.textContent).toContain('Parle pour voir ta fréquence')
    expect(r.element.classList.contains('readout--silent')).toBe(false)
  })

  it('hides the status line when the zone is hidden', () => {
    const r = new Readout()
    r.update(180, null)
    expect(r.element.textContent).toContain('180')
    expect(r.element.textContent).not.toContain('zone')
    const line = r.element.querySelector<HTMLElement>('.readout__status')!
    expect(line.hidden).toBe(true)
  })

  it('announces the value and status to screen readers', () => {
    const r = new Readout()
    r.update(201.4, 'in')
    const live = r.element.querySelector('[aria-live]')!
    expect(live.textContent).toBe('201 Hz, Dans ta zone')
  })
})
