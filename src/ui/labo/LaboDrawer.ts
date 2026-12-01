import { el } from '../../lib/dom'
import type { AudioEngine } from '../../audio/AudioEngine'
import { t } from '../../i18n/strings'
import type { StringKey } from '../../i18n/strings'
import type { SessionStore } from '../session/sessionState'
import { SpectrumView } from '../views/SpectrumView'
import { SpectrogramView } from '../views/SpectrogramView'
import { HarmonicsView } from '../views/HarmonicsView'
import { ResonanceView } from '../views/ResonanceView'
import { VoiceQualityView } from '../views/VoiceQualityView'
import { StatsView } from '../views/StatsView'

export type LaboViewId =
  'spectrum' | 'spectrogram' | 'harmonics' | 'resonance' | 'quality' | 'stats'

export interface LaboViewHandle {
  element: HTMLElement
  mount(): void
  destroy(): void
}

export type LaboViewFactory = (id: LaboViewId, engine: AudioEngine) => LaboViewHandle

const CHIPS: readonly { id: LaboViewId; label: StringKey }[] = [
  { id: 'spectrum', label: 'labo.tab.spectrum' },
  { id: 'spectrogram', label: 'labo.tab.spectrogram' },
  { id: 'harmonics', label: 'labo.tab.harmonics' },
  { id: 'resonance', label: 'labo.tab.resonance' },
  { id: 'quality', label: 'labo.tab.quality' },
  { id: 'stats', label: 'labo.tab.stats' },
]

const VIEWS: Record<LaboViewId, new (engine: AudioEngine) => LaboViewHandle> = {
  spectrum: SpectrumView,
  spectrogram: SpectrogramView,
  harmonics: HarmonicsView,
  resonance: ResonanceView,
  quality: VoiceQualityView,
  stats: StatsView,
}

const defaultFactory: LaboViewFactory = (id, engine) => new VIEWS[id](engine)

const TITLE_ID = 'labo-title'

// happy-dom and older engines may not reflect `inert`; keep property and attribute in step.
const setInert = (target: HTMLElement, inert: boolean): void => {
  target.inert = inert
  target.toggleAttribute('inert', inert)
}

export class LaboDrawer {
  readonly element: HTMLElement
  private readonly closeBtn: HTMLButtonElement
  private readonly chipBtns: ReadonlyMap<LaboViewId, HTMLButtonElement>
  private readonly viewZone: HTMLElement
  private readonly unsubscribe: () => void
  private current: LaboViewId = 'spectrum'
  private view: LaboViewHandle | null = null
  private open = false
  private returnFocus: HTMLElement | null = null

  constructor(
    private readonly engine: AudioEngine,
    private readonly session: SessionStore,
    private readonly factory: LaboViewFactory = defaultFactory
  ) {
    this.closeBtn = el('button', { type: 'button', class: 'labo__close' }, t('labo.close'))
    this.closeBtn.addEventListener('click', () => this.session.setState({ laboOpen: false }))

    this.chipBtns = new Map(CHIPS.map(({ id, label }) => [id, this.makeChip(id, label)]))
    this.viewZone = el('div', { class: 'labo__view' })

    this.element = el(
      'aside',
      { class: 'labo', 'aria-labelledby': TITLE_ID },
      el(
        'header',
        { class: 'labo__head' },
        el('h2', { id: TITLE_ID, class: 'labo__title' }, t('labo.title')),
        this.closeBtn
      ),
      el('p', { class: 'labo__intro' }, t('labo.intro')),
      el('div', { class: 'labo__chips' }, ...this.chipBtns.values()),
      this.viewZone
    )

    this.syncChips()
    setInert(this.element, true)
    this.unsubscribe = this.session.subscribe((s) => this.apply(s.laboOpen))
    this.apply(this.session.getState().laboOpen)
  }

  setReturnFocus(target: HTMLElement): void {
    this.returnFocus = target
  }

  destroy(): void {
    this.unsubscribe()
    this.unmountView()
  }

  private makeChip(id: LaboViewId, label: StringKey): HTMLButtonElement {
    const btn = el('button', { type: 'button', class: 'labo__chip' }, t(label))
    btn.addEventListener('click', () => this.choose(id))
    return btn
  }

  private apply(laboOpen: boolean): void {
    if (laboOpen === this.open) return
    this.open = laboOpen
    this.element.classList.toggle('labo--open', laboOpen)
    setInert(this.element, !laboOpen)
    // The drawer overlays the session: the rest of it stays out of reach while open.
    for (const sibling of this.element.parentElement?.children ?? []) {
      if (sibling !== this.element) setInert(sibling as HTMLElement, laboOpen)
    }
    if (laboOpen) {
      this.mountView()
      this.closeBtn.focus()
    } else {
      this.unmountView()
      // Without a target, fall back on the session around the drawer, never on body.
      ;(this.returnFocus ?? this.element.parentElement)?.focus()
    }
  }

  private choose(id: LaboViewId): void {
    if (id === this.current) return
    this.current = id
    this.syncChips()
    if (!this.open) return
    this.unmountView()
    this.mountView()
  }

  private mountView(): void {
    const view = this.factory(this.current, this.engine)
    this.viewZone.replaceChildren(view.element)
    view.mount()
    this.view = view
  }

  private unmountView(): void {
    this.view?.destroy()
    this.view = null
    this.viewZone.replaceChildren()
  }

  private syncChips(): void {
    for (const [id, btn] of this.chipBtns) {
      btn.setAttribute('aria-pressed', String(id === this.current))
    }
  }
}
