import { el } from '../../lib/dom'
import { SpectrumRenderer } from '../canvas/SpectrumRenderer'
import type { AudioEngine } from '../../audio/AudioEngine'
import { createResizeObserver } from '../canvas/canvasUtils'
import { ScreenReaderLive } from '../components/ScreenReaderLive'
import { t } from '../../i18n/strings'
import { onThemeChange, readCanvasColors } from '../theme'

const SILENCE_DB = -80

export class SpectrumView {
  private readonly root: HTMLElement
  private readonly canvas: HTMLCanvasElement
  private readonly canvasWrap: HTMLElement
  private readonly renderer: SpectrumRenderer
  private readonly liveRegion = new ScreenReaderLive(3000)
  private sampleRate = 0
  private freqBinCount = 0
  private unsubFreq: (() => void) | null = null
  private resizeObserver: ResizeObserver | null = null
  private unsubTheme: (() => void) | null = null

  constructor(private readonly engine: AudioEngine) {
    this.canvas = el('canvas', { class: 'labo-view__canvas', 'aria-hidden': 'true' })
    this.canvasWrap = el('div', { class: 'labo-view__plot' }, this.canvas)
    this.renderer = new SpectrumRenderer(this.canvas)

    this.root = el(
      'div',
      { class: 'labo-view' },
      el('p', { class: 'labo-view__desc' }, t('spectrum.description')),
      this.canvasWrap,
      this.liveRegion.element
    )
  }

  mount(): void {
    this.sampleRate = this.engine.getSampleRate()
    this.freqBinCount = this.engine.getFreqBinCount()
    this.renderer.setSampleRate(this.sampleRate, this.freqBinCount)
    this.renderer.setColors(readCanvasColors())
    this.unsubTheme = onThemeChange(() => this.renderer.setColors(readCanvasColors()))
    this.resizeObserver = createResizeObserver(this.canvasWrap, (w) => {
      this.renderer.resize(w, 260)
    })
    this.unsubFreq = this.engine.onFreqFrame((data) => {
      this.renderer.render(data)
      if (this.freqBinCount > 0) {
        let peakBin = 1
        for (let i = 2; i < data.length; i++) {
          if ((data[i] ?? -Infinity) > (data[peakBin] ?? -Infinity)) peakBin = i
        }
        if ((data[peakBin] ?? -Infinity) > SILENCE_DB) {
          const peakHz = Math.round((peakBin * this.sampleRate) / (2 * this.freqBinCount))
          this.liveRegion.announce(`${peakHz} Hz`)
        }
      }
    })
  }

  destroy(): void {
    this.unsubFreq?.()
    this.unsubTheme?.()
    this.resizeObserver?.disconnect()
  }

  get element(): HTMLElement {
    return this.root
  }
}
