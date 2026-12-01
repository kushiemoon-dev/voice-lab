import { el } from '../../lib/dom'
import { PitchyEstimator } from '../../audio/pitch/pitchyEstimator'
import { MedianSmoother } from '../../audio/pitch/pitchSmoothing'
import { PitchStatsAccumulator } from '../../analysis/pitchStats'
import type { AudioEngine } from '../../audio/AudioEngine'
import { t } from '../../i18n/strings'

const EMPTY = '-'

export class StatsView {
  private readonly root: HTMLElement
  private readonly accumulator = new PitchStatsAccumulator()
  private readonly estimator = new PitchyEstimator()
  private readonly smoother = new MedianSmoother(7, 0.85)

  private readonly valMin: HTMLElement
  private readonly valMax: HTMLElement
  private readonly valMean: HTMLElement
  private readonly valRange: HTMLElement
  private readonly valDominant: HTMLElement
  private readonly valCount: HTMLElement

  private unsubFrame: (() => void) | null = null
  private intervalId: ReturnType<typeof setInterval> | null = null

  constructor(private readonly engine: AudioEngine) {
    const makeCard = (label: string, valueEl: HTMLElement): HTMLElement =>
      el('div', { class: 'labo-stat' }, el('div', { class: 'labo-stat__label' }, label), valueEl)

    this.valMin = el('div', { class: 'labo-stat__value' }, EMPTY)
    this.valMax = el('div', { class: 'labo-stat__value' }, EMPTY)
    this.valMean = el('div', { class: 'labo-stat__value' }, EMPTY)
    this.valRange = el('div', { class: 'labo-stat__value' }, EMPTY)
    this.valDominant = el('div', { class: 'labo-stat__value' }, EMPTY)
    this.valCount = el('div', { class: 'labo-stat__value' }, '0')

    const grid = el(
      'div',
      { class: 'labo-stats' },
      makeCard(t('stats.min'), this.valMin),
      makeCard(t('stats.max'), this.valMax),
      makeCard(t('stats.mean'), this.valMean),
      makeCard(t('stats.range'), this.valRange),
      makeCard(t('stats.dominant'), this.valDominant),
      makeCard(t('stats.frames'), this.valCount)
    )

    const resetBtn = el('button', { type: 'button', class: 'labo-view__btn' }, t('stats.reset'))
    resetBtn.addEventListener('click', () => {
      this.accumulator.reset()
      this.smoother.reset()
      this.renderStats()
    })

    this.root = el(
      'div',
      { class: 'labo-view' },
      el('h3', { class: 'labo-view__title' }, t('stats.title')),
      el('p', { class: 'labo-view__desc' }, t('stats.description')),
      grid,
      resetBtn
    )
  }

  private renderStats(): void {
    const s = this.accumulator.getStats()
    this.valMin.textContent = s.minHz !== null ? `${s.minHz} Hz` : EMPTY
    this.valMax.textContent = s.maxHz !== null ? `${s.maxHz} Hz` : EMPTY
    this.valMean.textContent = s.meanHz !== null ? `${s.meanHz} Hz` : EMPTY
    this.valRange.textContent = s.rangeHz !== null ? `${s.rangeHz} Hz` : EMPTY
    this.valDominant.textContent = s.dominantRange ?? EMPTY
    this.valCount.textContent = `${s.count}`
  }

  mount(): void {
    this.unsubFrame = this.engine.onFrame((frame) => {
      const sr = this.engine.getSampleRate()
      const raw = this.estimator.estimate(frame, sr)
      const hz = this.smoother.push(raw.hz ?? 0, raw.clarity)
      if (hz !== null) {
        this.accumulator.push(hz)
      }
    })

    this.intervalId = setInterval(() => {
      this.renderStats()
    }, 2000)
  }

  destroy(): void {
    if (this.intervalId !== null) clearInterval(this.intervalId)
    this.unsubFrame?.()
    this.smoother.reset()
  }

  get element(): HTMLElement {
    return this.root
  }
}
