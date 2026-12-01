import { el } from '../../lib/dom'
import { t } from '../../i18n/strings'
import { IntroCurveRenderer } from '../canvas/IntroCurveRenderer'

export interface CurvePort {
  start(): void
  stop(): void
}

const GITHUB_URL = 'https://github.com/kushiemoon-dev/voice-lab'

/** Intro screen: big title, short lead, open-mic button, promises and a decorative curve. */
export class IntroView {
  readonly element: HTMLElement
  readonly canvas: HTMLCanvasElement
  private readonly openButton: HTMLButtonElement
  private readonly curve: CurvePort

  constructor(onOpenMic: () => void, curve?: CurvePort) {
    this.canvas = el('canvas', { class: 'intro__curve', 'aria-hidden': 'true' })
    this.curve = curve ?? new IntroCurveRenderer(this.canvas)

    this.openButton = el('button', { type: 'button', class: 'intro__go' }, t('intro.cta'))
    this.openButton.addEventListener('click', () => onOpenMic())

    this.element = el(
      'section',
      { class: 'intro' },
      this.canvas,
      el(
        'div',
        { class: 'intro__body' },
        el('h1', { class: 'intro__title' }, t('intro.title')),
        el('p', { class: 'intro__lead' }, t('intro.lead')),
        this.openButton,
        el(
          'ul',
          { class: 'intro__promises' },
          el('li', {}, t('intro.promise.local')),
          el('li', {}, t('intro.promise.account')),
          el('li', {}, t('intro.promise.free'))
        )
      ),
      el(
        'footer',
        { class: 'intro__foot' },
        el('p', {}, t('intro.disclaimer')),
        el(
          'a',
          { href: GITHUB_URL, target: '_blank', rel: 'noopener noreferrer' },
          t('intro.github')
        )
      )
    )
  }

  show(): void {
    this.element.hidden = false
    this.curve.start()
  }

  hide(): void {
    this.curve.stop()
    this.element.hidden = true
  }

  setBusy(busy: boolean): void {
    this.openButton.disabled = busy
  }
}
