import { el } from '../../lib/dom'
import { micError } from '../../lib/errors'
import type { MicError } from '../../lib/errors'
import type { AudioEngine } from '../../audio/AudioEngine'
import { TonePlayer } from '../../audio/tones/tonePlayer'
import { playSnapshot } from '../../audio/recorder/playback'
import { createStore } from '../../app/store'
import { t } from '../../i18n/strings'
import type { StringKey } from '../../i18n/strings'
import { SessionGraphRenderer } from '../canvas/SessionGraphRenderer'
import type { GraphRenderer } from '../canvas/SessionGraphRenderer'
import { LaboDrawer } from '../labo/LaboDrawer'
import type { LaboViewFactory } from '../labo/LaboDrawer'
import { Stage } from './Stage'
import type { MicStatus } from './Stage'
import { PhrasePanel } from './PhrasePanel'
import { RefPanel } from './RefPanel'
import type { TonePort } from './RefPanel'
import { TakesPanel } from './TakesPanel'
import type { PlaybackPort } from './TakesPanel'
import { Recorder } from './recorder'
import { createPitchFeed } from './pitchFeed'
import { initialSessionState } from './sessionState'
import type { MobilePanel, SessionStore } from './sessionState'
import { shortcutFor } from './shortcuts'

export interface SessionPorts {
  tone: TonePort
  playback: PlaybackPort
  recorder: Recorder
  renderer: GraphRenderer
  laboFactory: LaboViewFactory
}

export interface SessionViewDeps {
  engine: AudioEngine
  onRequestMic: () => void
  ports?: Partial<SessionPorts>
}

const MOBILE_QUERY = '(max-width: 759px)'
const ENTER_CLASS = 'session--enter'
const ENTER_ANIMATION = 'session-rise'

const TABS: readonly { id: MobilePanel; label: StringKey }[] = [
  { id: 'phrase', label: 'mobile.tab.phrase' },
  { id: 'ref', label: 'mobile.tab.ref' },
  { id: 'takes', label: 'mobile.tab.takes' },
]

const enginePlayback = (engine: AudioEngine): PlaybackPort => ({
  play(samples, sampleRate, onEnded) {
    const ctx = engine.getContext()
    if (ctx === null) {
      onEnded()
      return { stop: () => undefined }
    }
    const source = playSnapshot(samples, sampleRate, ctx, onEnded)
    return { stop: () => source.stop() }
  },
})

/** The all in view session: graph, three panels, mobile bar and lab drawer, built once. */
export class SessionView {
  readonly element: HTMLElement
  readonly session: SessionStore = createStore(initialSessionState)
  private readonly engine: AudioEngine
  private readonly recorder: Recorder
  private readonly stage: Stage
  private readonly phrasePanel: PhrasePanel
  private readonly refPanel: RefPanel
  private readonly takesPanel: TakesPanel
  private readonly drawer: LaboDrawer
  private readonly tabs: ReadonlyMap<MobilePanel, HTMLButtonElement>
  private stopFeed: (() => void) | null = null
  private entering = 0
  /** Plays the reference tone while the mic is closed, created on first use. */
  private fallbackCtx: AudioContext | null = null
  private guardingUnload = false

  constructor(deps: SessionViewDeps) {
    const ports = deps.ports ?? {}
    this.engine = deps.engine
    this.recorder = ports.recorder ?? new Recorder()

    const canvas = el('canvas')
    this.stage = new Stage({
      session: this.session,
      renderer: ports.renderer ?? new SessionGraphRenderer(canvas),
      onRequestMic: deps.onRequestMic,
      canvas,
    })
    this.phrasePanel = new PhrasePanel()
    this.refPanel = new RefPanel(
      this.session,
      ports.tone ?? new TonePlayer(),
      () => this.engine.getContext() ?? (this.fallbackCtx ??= new AudioContext())
    )
    this.takesPanel = new TakesPanel({
      session: this.session,
      recorder: this.recorder,
      playback: ports.playback ?? enginePlayback(this.engine),
      onBeforeRecord: () => this.refPanel.stopTone(),
    })
    this.takesPanel.setOnChange(() => this.guardUnload())
    this.drawer = new LaboDrawer(this.engine, this.session, ports.laboFactory)

    this.phrasePanel.element.dataset.panelId = 'phrase'
    this.refPanel.element.dataset.panelId = 'ref'
    this.takesPanel.element.dataset.panelId = 'takes'

    this.tabs = new Map(TABS.map(({ id, label }) => [id, this.makeTab(id, label)]))
    const bar = el(
      'nav',
      { class: 'session__bar', 'aria-label': t('mobile.panels') },
      ...this.tabs.values(),
      this.takesPanel.fab
    )

    this.element = el(
      'div',
      { class: 'session', tabindex: '-1' },
      this.stage.element,
      this.phrasePanel.element,
      this.refPanel.element,
      this.takesPanel.element,
      bar,
      this.drawer.element
    )
    this.element.addEventListener('animationstart', (e) => this.onAnimation(e, 1))
    this.element.addEventListener('animationend', (e) => this.onAnimation(e, -1))
    // A panel hidden mid rise (mobile tab switch) cancels instead of ending.
    this.element.addEventListener('animationcancel', (e) => this.onAnimation(e, -1))

    this.applyPanel()
    this.session.subscribe(() => this.applyPanel())
    this.watchWidth()
  }

  setMic(status: MicStatus, error: MicError | null): void {
    this.stage.setMic(status, error)
  }

  async attachStream(stream: MediaStream): Promise<void> {
    // Re-attaching detaches the recorder, which would drop a take in progress.
    this.takesPanel.stopAll()
    const ctx = this.engine.getContext()
    const result = ctx === null ? null : await this.recorder.attach(ctx, stream)
    if (result?.ok) this.takesPanel.setMicReady(true)
    else this.takesPanel.showWorkletError()
  }

  resume(entering: boolean): void {
    if (this.stopFeed === null) {
      document.addEventListener('keydown', this.onKey)
      this.stopFeed = createPitchFeed(this.engine, (s) => {
        this.stage.pushSample(s)
        this.phrasePanel.pushPitch(s.hz)
      })
    }
    if (entering) {
      this.entering = 0
      this.element.classList.remove(ENTER_CLASS)
      // Force a reflow so the entrance restarts if the class was still there.
      void this.element.offsetWidth
      this.element.classList.add(ENTER_CLASS)
    }
  }

  suspend(): void {
    this.takesPanel.stopAll()
    this.detachMic()
    this.refPanel.stopTone()
    this.session.setState({ laboOpen: false })
    document.removeEventListener('keydown', this.onKey)
    this.stopFeed?.()
    this.stopFeed = null
  }

  /** The engine context closes behind the session: Record waits for the next stream. */
  detachMic(): void {
    this.takesPanel.setMicReady(false)
    this.recorder.detach()
  }

  micLost(): void {
    this.takesPanel.setMicReady(false)
    this.stage.setMic('error', micError('no-device'))
  }

  setLaboReturnFocus(target: HTMLElement): void {
    this.drawer.setReturnFocus(target)
  }

  private readonly onKey = (e: KeyboardEvent): void => {
    const { laboOpen } = this.session.getState()
    const action = shortcutFor(e, laboOpen)
    if (action === null || (action === 'escape' && !laboOpen)) return
    e.preventDefault()
    if (action === 'record') this.takesPanel.toggleRecord()
    else if (action === 'next') this.phrasePanel.next()
    else if (action === 'prev') this.phrasePanel.prev()
    else this.session.setState({ laboOpen: false })
  }

  /** Asks before a reload or a tab close would lose the takes (they live in memory only). */
  private guardUnload(): void {
    const guard = this.takesPanel.hasUnsavedWork
    if (guard === this.guardingUnload) return
    this.guardingUnload = guard
    if (guard) window.addEventListener('beforeunload', this.onBeforeUnload)
    else window.removeEventListener('beforeunload', this.onBeforeUnload)
  }

  private readonly onBeforeUnload = (e: BeforeUnloadEvent): void => {
    e.preventDefault()
    e.returnValue = ''
  }

  private makeTab(id: MobilePanel, label: StringKey): HTMLButtonElement {
    const btn = el('button', { type: 'button', class: 'session__tab' }, t(label))
    btn.addEventListener('click', () => this.session.setState({ mobilePanel: id }))
    return btn
  }

  private applyPanel(): void {
    const { mobilePanel } = this.session.getState()
    this.element.dataset.panel = mobilePanel
    for (const [id, btn] of this.tabs) btn.setAttribute('aria-pressed', String(id === mobilePanel))
  }

  private watchWidth(): void {
    if (typeof window.matchMedia !== 'function') return
    const query = window.matchMedia(MOBILE_QUERY)
    this.stage.setCompact(query.matches)
    query.addEventListener('change', (e) => this.stage.setCompact(e.matches))
  }

  /** Staggered entrance: the class goes once every rendered element has risen. */
  private onAnimation(e: AnimationEvent, delta: 1 | -1): void {
    if (e.animationName !== ENTER_ANIMATION) return
    // A cancel queued from an earlier entrance must not end this one early.
    if (delta < 0 && this.entering <= 0) return
    this.entering += delta
    if (delta < 0 && this.entering <= 0) this.element.classList.remove(ENTER_CLASS)
  }
}
