import { el } from '../../lib/dom'
import { Meter } from '../components/Meter'
import { PitchyEstimator } from '../../audio/pitch/pitchyEstimator'
import { MedianSmoother } from '../../audio/pitch/pitchSmoothing'
import type { AudioEngine } from '../../audio/AudioEngine'
import { t } from '../../i18n/strings'
import { estimateFormants, apertureNorm, brightnessNorm } from '../../analysis/formants'

const UPDATE_MS = 150
const EMA_ALPHA = 0.6 // temporal smoothing for meter display

export class ResonanceView {
  private readonly root: HTMLElement
  private readonly apertureEl: HTMLElement
  private readonly brightnessEl: HTMLElement
  private readonly apertureMeter = new Meter(t('resonance.aperture'))
  private readonly brightnessMeter = new Meter(t('resonance.brightness'))
  private readonly statusEl: HTMLElement

  private latestFreqData: Float32Array | null = null
  private lastUpdateAt = 0
  private smoothAperture = 0.5
  private smoothBrightness = 0.5
  private unsubFreq: (() => void) | null = null
  private unsubFrame: (() => void) | null = null
  private readonly estimator = new PitchyEstimator()
  private readonly smoother = new MedianSmoother(5, 0.85)

  constructor(private readonly engine: AudioEngine) {
    this.apertureEl = el('span', { class: 'labo-meter__hint' })
    this.brightnessEl = el('span', { class: 'labo-meter__hint' })
    this.statusEl = el(
      'p',
      { class: 'labo-view__info', 'aria-live': 'polite' },
      t('resonance.waiting')
    )

    const apertureBlock = el(
      'div',
      { class: 'labo-meter' },
      el('div', { class: 'labo-meter__label' }, t('resonance.aperture')),
      this.apertureMeter.element,
      this.apertureEl
    )
    const brightnessBlock = el(
      'div',
      { class: 'labo-meter' },
      el('div', { class: 'labo-meter__label' }, t('resonance.brightness')),
      this.brightnessMeter.element,
      this.brightnessEl
    )

    this.root = el(
      'div',
      { class: 'labo-view' },
      el('p', { class: 'labo-view__desc' }, t('resonance.description')),
      el('p', { class: 'labo-view__desc' }, t('resonance.holdVowel')),
      apertureBlock,
      brightnessBlock,
      this.statusEl
    )
  }

  mount(): void {
    const sr = this.engine.getSampleRate()
    const binCount = this.engine.getFreqBinCount()

    this.unsubFreq = this.engine.onFreqFrame((data) => {
      this.latestFreqData = data
    })

    this.unsubFrame = this.engine.onFrame((frame) => {
      const raw = this.estimator.estimate(frame, sr)
      const hz = this.smoother.push(raw.hz ?? 0, raw.clarity)

      const now = performance.now()
      if (now - this.lastUpdateAt < UPDATE_MS) return
      this.lastUpdateAt = now

      if (!this.latestFreqData) return

      const result = estimateFormants(this.latestFreqData, sr, binCount, hz)
      if (!result.valid) {
        this.statusEl.textContent = t('resonance.waiting')
        return
      }

      this.statusEl.textContent = ''

      const ap = apertureNorm(result.f1)
      const br = brightnessNorm(result.f2)
      this.smoothAperture = EMA_ALPHA * this.smoothAperture + (1 - EMA_ALPHA) * ap
      this.smoothBrightness = EMA_ALPHA * this.smoothBrightness + (1 - EMA_ALPHA) * br

      this.apertureMeter.update(this.smoothAperture)
      this.brightnessMeter.update(this.smoothBrightness)
      this.apertureEl.textContent = this.apertureLabel(this.smoothAperture)
      this.brightnessEl.textContent = this.brightnessLabel(this.smoothBrightness)
    })
  }

  private apertureLabel(norm: number): string {
    if (norm < 0.33) return t('resonance.closed')
    if (norm < 0.67) return t('resonance.mid')
    return t('resonance.open')
  }

  private brightnessLabel(norm: number): string {
    if (norm < 0.33) return t('resonance.dark')
    if (norm < 0.67) return t('resonance.neutral')
    return t('resonance.bright')
  }

  destroy(): void {
    this.unsubFreq?.()
    this.unsubFrame?.()
    this.smoother.reset()
  }

  get element(): HTMLElement {
    return this.root
  }
}
