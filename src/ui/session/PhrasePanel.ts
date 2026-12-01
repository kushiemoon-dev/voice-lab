import { el } from '../../lib/dom'
import { t, tf, type StringKey } from '../../i18n/strings'
import { getPhrasesByTheme, getRandomPhrase, THEME_LABELS, THEMES } from '../../domain/phrases'
import type { Phrase, PhraseTheme } from '../../domain/phrases'
import { PitchStatsAccumulator } from '../../analysis/pitchStats'
import { createSelect } from '../components/Select'

/** How long the `phrase--swap` class stays on, matching the CSS fade. */
const SWAP_MS = 220
/** Pitches below this are treated as noise, as in the former Phrases tool. */
const MIN_VOICE_HZ = 60
/** The range line refreshes at most this often. */
const REFRESH_MS = 1000

export type IntonationKind = 'flat' | 'melodic' | 'varied'

export const intonationKind = (semitones: number): IntonationKind =>
  semitones < 3 ? 'flat' : semitones <= 9 ? 'melodic' : 'varied'

const KIND_KEYS = {
  flat: 'intonation.flat',
  melodic: 'intonation.melodic',
  varied: 'intonation.varied',
} as const satisfies Record<IntonationKind, StringKey>

let nextId = 0

/** The "Sentence to read" panel: phrase, navigation, theme, intonation range. */
export class PhrasePanel {
  readonly element: HTMLElement
  private readonly now: () => number
  private readonly text: HTMLElement
  private readonly counter: HTMLElement
  private readonly intonation: HTMLElement
  private readonly acc = new PitchStatsAccumulator()
  private theme: PhraseTheme = 'general'
  private phrases: readonly Phrase[] = getPhrasesByTheme('general')
  private index = 0
  private lastRefresh: number | null = null
  private swapTimer: ReturnType<typeof setTimeout> | null = null

  constructor(now: () => number = () => performance.now()) {
    this.now = now
    const titleId = `phrase-panel-title-${++nextId}`
    this.text = el('p', { class: 'phrase-panel__text', 'aria-live': 'polite' })
    this.counter = el('span', { class: 'phrase-panel__counter' })
    this.intonation = el('div', { class: 'phrase-panel__intonation' })

    const prev = this.button(t('phrase.prev'), () => this.prev())
    const next = this.button(t('phrase.next'), () => this.next())
    const random = this.button(t('phrase.random'), () => this.random())
    const select = createSelect(
      THEMES.map((th) => ({ value: th, label: THEME_LABELS[th] })),
      (theme) => this.setTheme(theme),
      t('phrase.theme')
    )
    select.classList.add('phrase-panel__theme')

    this.element = el(
      'section',
      { class: 'panel phrase-panel', 'aria-labelledby': titleId },
      el('h2', { class: 'panel__title', id: titleId }, t('phrase.title')),
      this.text,
      el('div', { class: 'phrase-panel__ctl' }, prev, this.counter, next, random, select),
      this.intonation
    )

    this.show(0, false)
  }

  next(): void {
    this.show((this.index + 1) % this.phrases.length)
  }

  prev(): void {
    this.show((this.index - 1 + this.phrases.length) % this.phrases.length)
  }

  pushPitch(hz: number | null): void {
    if (hz === null || hz < MIN_VOICE_HZ) return
    this.acc.push(hz)
    const now = this.now()
    if (this.lastRefresh === null) {
      this.lastRefresh = now
      return
    }
    if (now - this.lastRefresh < REFRESH_MS) return
    this.lastRefresh = now
    this.renderIntonation()
  }

  destroy(): void {
    this.clearSwapTimer()
  }

  private button(label: string, onClick: () => void): HTMLButtonElement {
    const b = el('button', { type: 'button' }, label)
    b.addEventListener('click', onClick)
    return b
  }

  private setTheme(theme: PhraseTheme): void {
    this.theme = theme
    this.phrases = getPhrasesByTheme(theme)
    this.show(0)
  }

  private random(): void {
    // getRandomPhrase excludes the current id, so it only repeats in a one phrase theme.
    const picked = getRandomPhrase(this.phrases[this.index]?.id, this.theme)
    const idx = this.phrases.findIndex((p) => p.id === picked.id)
    if (idx >= 0) this.show(idx)
  }

  private show(index: number, animate = true): void {
    const phrase = this.phrases[index]
    if (!phrase) return
    this.index = index
    this.text.textContent = phrase.text
    this.counter.textContent = tf('phrase.counter', { n: index + 1, total: this.phrases.length })
    this.acc.reset()
    this.lastRefresh = null
    this.renderIntonation()
    if (animate) this.swap()
  }

  private clearSwapTimer(): void {
    if (this.swapTimer === null) return
    clearTimeout(this.swapTimer)
    this.swapTimer = null
  }

  private swap(): void {
    this.clearSwapTimer()
    this.text.classList.remove('phrase--swap')
    // Force a reflow so the fade restarts on quick successive changes.
    void this.text.offsetWidth
    this.text.classList.add('phrase--swap')
    this.swapTimer = setTimeout(() => {
      this.swapTimer = null
      this.text.classList.remove('phrase--swap')
    }, SWAP_MS)
  }

  private renderIntonation(): void {
    const st = this.acc.getStats().f0RangeSemitones
    if (st === null) {
      this.intonation.replaceChildren(
        el('p', { class: 'phrase-panel__waiting' }, t('intonation.waiting'))
      )
      return
    }
    const kind = t(KIND_KEYS[intonationKind(st)])
    this.intonation.replaceChildren(
      el(
        'p',
        { class: 'phrase-panel__range' },
        el('span', {}, t('intonation.rangeLabel'), t('intonation.rangeSep')),
        el('b', {}, `${st} ${t('intonation.semitones')}, ${kind}`)
      ),
      el('p', { class: 'phrase-panel__context' }, t('intonation.context'))
    )
  }
}
