import { el } from '../../lib/dom'
import { SpectrogramRenderer } from '../canvas/SpectrogramRenderer'
import type { AudioEngine } from '../../audio/AudioEngine'
import { createResizeObserver } from '../canvas/canvasUtils'
import { t } from '../../i18n/strings'
import { onThemeChange, readCanvasColors } from '../theme'

export class SpectrogramView {
  private readonly root: HTMLElement
  private readonly canvas: HTMLCanvasElement
  private readonly canvasWrap: HTMLElement
  private readonly renderer: SpectrogramRenderer
  private unsubFreq: (() => void) | null = null
  private resizeObserver: ResizeObserver | null = null
  private unsubTheme: (() => void) | null = null

  constructor(private readonly engine: AudioEngine) {
    this.canvas = el('canvas', { class: 'labo-view__canvas', 'aria-hidden': 'true' })
    this.canvasWrap = el('div', { class: 'labo-view__plot' }, this.canvas)
    this.renderer = new SpectrogramRenderer(this.canvas)

    this.root = el(
      'div',
      { class: 'labo-view' },
      el('p', { class: 'labo-view__desc' }, t('spectrogram.description')),
      this.canvasWrap
    )
  }

  mount(): void {
    this.renderer.setSampleRate(this.engine.getSampleRate(), this.engine.getFreqBinCount())
    this.renderer.setColors(readCanvasColors())
    this.unsubTheme = onThemeChange(() => this.renderer.setColors(readCanvasColors()))
    this.resizeObserver = createResizeObserver(this.canvasWrap, (w) => {
      this.renderer.resize(w, 260)
    })
    this.unsubFreq = this.engine.onFreqFrame((data) => {
      this.renderer.render(data)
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
