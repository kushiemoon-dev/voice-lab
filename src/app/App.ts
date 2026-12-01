import { createStore } from './store'
import { initialState } from './state'
import type { AppState, Screen } from './state'
import { initRouter, navigate } from './router'
import { createAudioEngine } from '../audio/AudioEngine'
import { requestMicrophone } from '../audio/microphone'
import { micError } from '../lib/errors'
import type { MicError } from '../lib/errors'
import { el } from '../lib/dom'
import { t } from '../i18n/strings'
import { Header } from '../ui/shell/Header'
import { IntroView } from '../ui/intro/IntroView'
import { SessionView } from '../ui/session/SessionView'

/** Wires the intro, the session and the header to the router and the microphone. */
export class App {
  private readonly store = createStore(initialState)
  private readonly engine = createAudioEngine()
  private readonly header: Header
  private readonly intro: IntroView
  private readonly session: SessionView
  private readonly main: HTMLElement
  private stream: MediaStream | null = null
  private shown: Screen | null = null
  private entrance = false
  /** Bumped on release, so a request still pending when the session closes is dropped. */
  private micEpoch = 0
  /** The request in flight: the next one waits for it, so a stale cleanup never hits a new mic. */
  private pending: Promise<boolean> | null = null

  constructor(private readonly root: Element) {
    this.header = new Header({
      onHome: () => navigate(this.store, 'landing'),
      onToggleLabo: () => this.toggleLabo(),
    })
    this.intro = new IntroView(() => void this.enterFromIntro())
    this.session = new SessionView({ engine: this.engine, onRequestMic: () => void this.openMic() })
    this.main = el('main', { id: 'main-content', class: 'app__main', tabindex: '-1' })
  }

  start(): void {
    const skipLink = el('a', { class: 'skip-link', href: '#main-content' }, t('a11y.skipToContent'))
    this.root.replaceChildren(skipLink, this.header.element, this.main)

    this.session.setLaboReturnFocus(this.header.laboButton)
    this.session.session.subscribe(({ laboOpen }) => this.header.setLaboOpen(laboOpen))
    this.store.subscribe((state) => this.render(state))
    initRouter(this.store)
  }

  /** Asks for the microphone and starts the engine; resolves true once the mic is live. */
  openMic(): Promise<boolean> {
    const next = (): Promise<boolean> => this.requestMic()
    const run = this.pending === null ? next() : this.pending.then(next, next)
    this.pending = run
    const clear = (): void => {
      if (this.pending === run) this.pending = null
    }
    run.then(clear, clear)
    return run
  }

  private async requestMic(): Promise<boolean> {
    if (this.store.getState().micStatus === 'granted') return true

    const epoch = this.micEpoch
    this.store.setState({ micStatus: 'requesting', micError: null })
    const mic = await requestMicrophone()
    if (epoch !== this.micEpoch) {
      if (mic.ok) stopTracks(mic.value)
      return false
    }
    if (!mic.ok) return this.failMic(mic.error)
    const stream = mic.value
    const started = await this.engine.start(stream)
    if (epoch !== this.micEpoch) {
      stopTracks(stream)
      this.engine.stop()
      return false
    }
    if (!started.ok) {
      stopTracks(stream)
      return this.failMic(started.error)
    }

    if (this.stream !== null) stopTracks(this.stream)
    this.stream = stream
    this.store.setState({ micStatus: 'granted', micError: null })
    for (const track of stream.getTracks()) track.addEventListener('ended', this.onTrackEnded)
    await this.session.attachStream(stream)
    if (epoch !== this.micEpoch) {
      // Left during the attach: the stream is already released, undo the recorder side.
      this.session.detachMic()
      return false
    }
    return true
  }

  private render(state: AppState): void {
    this.session.setMic(state.micStatus, state.micError)
    if (state.screen === this.shown) return
    const first = this.shown === null
    this.shown = state.screen
    this.header.setScreen(state.screen)
    if (state.screen === 'tool') this.showSession()
    else this.showIntro()
    if (!first) this.main.focus({ preventScroll: true })
  }

  private showSession(): void {
    this.intro.hide()
    this.main.replaceChildren(this.session.element)
    this.session.resume(this.entrance)
    this.entrance = false
  }

  private showIntro(): void {
    this.releaseMic()
    this.main.replaceChildren(this.intro.element)
    this.intro.show()
  }

  private async enterFromIntro(): Promise<void> {
    this.intro.setBusy(true)
    await this.openMic()
    this.intro.setBusy(false)
    this.entrance = true
    navigate(this.store, 'tool')
  }

  private releaseMic(): void {
    this.session.suspend()
    this.micEpoch += 1
    if (this.stream !== null) stopTracks(this.stream)
    this.stream = null
    this.engine.stop()
    this.store.setState({ micStatus: 'idle', micError: null })
  }

  private failMic(error: MicError): false {
    this.store.setState({ micStatus: 'error', micError: error })
    return false
  }

  private toggleLabo(): void {
    const { laboOpen } = this.session.session.getState()
    this.session.session.setState({ laboOpen: !laboOpen })
  }

  private readonly onTrackEnded = (): void => {
    this.session.micLost()
    this.store.setState({ micStatus: 'error', micError: micError('no-device') })
  }
}

const stopTracks = (stream: MediaStream): void => {
  for (const track of stream.getTracks()) track.stop()
}
