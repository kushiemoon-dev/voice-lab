import { el } from '../../lib/dom'
import { t, tf } from '../../i18n/strings'
import { createSelect } from '../components/Select'
import { ScreenReaderLive } from '../components/ScreenReaderLive'
import { waveformPeaks, type Peak } from '../canvas/waveform'
import { drawWaveform } from '../canvas/WaveformRenderer'
import { onThemeChange, readCanvasColors } from '../theme'
import { downloadWav } from './wavExport'
import type { Recorder } from './recorder'
import type { SessionStore } from './sessionState'
import {
  DEFAULT_TAKE_DURATION_S,
  TAKE_DURATIONS_S,
  addTake,
  canRecord,
  emptyTakeList,
  formatClock,
  nextTakeMaxSamples,
  remainingSeconds,
  removeTake,
  type Take,
  type TakeDuration,
  type TakeList,
} from './takes'

/** What the panel needs to play a take; built by the session view around `playSnapshot`. */
export interface PlaybackPort {
  play(samples: Float32Array, sampleRate: number, onEnded: () => void): { stop(): void }
}

export interface TakesPanelDeps {
  session: SessionStore
  recorder: Recorder
  playback: PlaybackPort
  onBeforeRecord: () => void
  download?: typeof downloadWav
  now?: () => number
}

const CHRONO_MS = 200
const MOBILE_QUERY = '(max-width: 759px)'
const THUMB_W = 90
const THUMB_H = 26

const svg = (body: string): string =>
  `<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false">${body}</svg>`
const ICONS = {
  play: svg('<path d="M8 5v14l11-7z" fill="currentColor"/>'),
  stop: svg('<rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor"/>'),
  export: svg(
    '<path d="M12 4v11m-5-5 5 5 5-5M5 20h14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>'
  ),
  delete: svg(
    '<path d="M6 6l12 12M18 6 6 18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>'
  ),
} as const

const durationLabel = (s: TakeDuration): string => (s < 60 ? `${s} s` : `${s / 60} min`)

interface Row {
  readonly li: HTMLElement
  readonly play: HTMLButtonElement
  readonly canvas: HTMLCanvasElement
  readonly peaks: readonly Peak[]
}

let nextId = 0

/** The "Takes" panel: record button, duration choice, list of takes. */
export class TakesPanel {
  readonly element: HTMLElement
  readonly fab: HTMLButtonElement
  private readonly deps: Required<TakesPanelDeps>
  private readonly recordBtn: HTMLButtonElement
  private readonly recordLabel: HTMLElement
  private readonly fabLabel: HTMLElement
  private readonly select: HTMLSelectElement
  private readonly remaining: HTMLElement
  private readonly status: HTMLElement
  private readonly alert: HTMLElement
  private readonly empty: HTMLElement
  private readonly list: HTMLElement
  private readonly live = new ScreenReaderLive(0)
  private readonly rows = new Map<number, Row>()
  private readonly unsubscribeTheme: () => void
  private state: TakeList = emptyTakeList
  private choice: TakeDuration = DEFAULT_TAKE_DURATION_S
  private micReady = false
  private workletFailed = false
  private startedAt = 0
  private chrono: ReturnType<typeof setInterval> | null = null
  private playing: { n: number; handle: { stop(): void } } | null = null
  private onChange: () => void = () => undefined

  constructor(deps: TakesPanelDeps) {
    this.deps = { download: downloadWav, now: () => performance.now(), ...deps }
    const titleId = `takes-panel-title-${++nextId}`

    this.recordLabel = el('span', { class: 'takes__rec-label' })
    this.recordBtn = el(
      'button',
      { type: 'button', class: 'takes__rec' },
      el('i', { class: 'takes__dot', 'aria-hidden': 'true' }),
      this.recordLabel,
      el('kbd', { class: 'takes__kbd', 'aria-hidden': 'true' }, 'R')
    )
    this.fabLabel = el('span', { class: 'takes-fab__chrono' })
    this.fab = el(
      'button',
      { type: 'button', class: 'takes-fab' },
      el('i', { class: 'takes__dot', 'aria-hidden': 'true' }),
      this.fabLabel
    )
    for (const b of [this.recordBtn, this.fab]) {
      b.addEventListener('click', () => this.toggleRecord())
    }

    this.select = createSelect(
      TAKE_DURATIONS_S.map((s) => ({ value: String(s), label: durationLabel(s) })),
      (value) => {
        this.choice = Number(value) as TakeDuration
      },
      t('takes.maxDuration')
    )
    this.select.classList.add('takes__duration')
    this.select.value = String(this.choice)

    this.remaining = el('span', { class: 'takes__remaining' })
    this.status = el('p', { class: 'takes__status' })
    this.alert = el('p', { class: 'takes__status', role: 'alert', hidden: '' })
    this.empty = el('p', { class: 'takes__empty' }, t('takes.empty'))
    this.list = el('ul', { class: 'takes__list' })

    this.element = el(
      'section',
      { class: 'panel takes-panel', 'aria-labelledby': titleId },
      el('h2', { class: 'panel__title', id: titleId }, t('takes.title')),
      el('div', { class: 'takes__head' }, this.recordBtn, this.select, this.remaining),
      this.status,
      this.alert,
      this.empty,
      this.list,
      this.live.element
    )

    this.render()
    this.unsubscribeTheme = onThemeChange(() => this.redrawThumbs())
  }

  get takes(): TakeList {
    return this.state
  }

  /** True while takes exist or a recording runs: leaving the page would lose them. */
  get hasUnsavedWork(): boolean {
    return this.state.takes.length > 0 || this.deps.recorder.isRecording
  }

  /** Called after each change of the list or of the recording state. */
  setOnChange(onChange: () => void): void {
    this.onChange = onChange
  }

  toggleRecord(): void {
    if (this.deps.recorder.isRecording) {
      this.finish(this.deps.recorder.stop())
      return
    }
    if (this.blocked()) return
    this.deps.onBeforeRecord()
    this.stopPlayback()
    const { recorder } = this.deps
    const max = nextTakeMaxSamples(this.state, this.choice, recorder.sampleRate)
    recorder.start(max, (samples) => this.finish(samples))
    if (!recorder.isRecording) return
    this.startedAt = this.deps.now()
    this.chrono = setInterval(() => this.render(), CHRONO_MS)
    this.deps.session.setState({ recording: true })
    this.render()
  }

  setMicReady(ready: boolean): void {
    this.micReady = ready
    // A successful attach means the worklet loaded this time.
    if (ready) this.workletFailed = false
    if (!ready && this.deps.recorder.isRecording) this.finish(this.deps.recorder.stop())
    this.render()
  }

  showWorkletError(): void {
    this.workletFailed = true
    this.render()
  }

  stopAll(): void {
    if (this.deps.recorder.isRecording) this.finish(this.deps.recorder.stop())
    this.stopPlayback()
    this.clearChrono()
  }

  destroy(): void {
    this.unsubscribeTheme()
    this.stopAll()
  }

  private blocked(): boolean {
    return !this.micReady || this.workletFailed || !canRecord(this.state)
  }

  private finish(samples: Float32Array): void {
    this.clearChrono()
    this.deps.session.setState({ recording: false })
    const before = this.state
    this.state = addTake(before, samples, this.deps.recorder.sampleRate)
    const take = this.state.takes[0]
    if (take && this.state !== before) {
      this.list.prepend(this.createRow(take))
      this.live.announce(tf('takes.saved', { n: take.n }))
    }
    this.render()
  }

  private clearChrono(): void {
    if (this.chrono === null) return
    clearInterval(this.chrono)
    this.chrono = null
  }

  private createRow(take: Take): HTMLElement {
    const { n } = take
    const canvas = el('canvas', { class: 'take__wave', 'aria-hidden': 'true' })
    const dpr = window.devicePixelRatio || 1
    canvas.width = THUMB_W * dpr
    canvas.height = THUMB_H * dpr
    const play = this.iconButton(ICONS.play, tf('takes.play', { n }), () => this.togglePlay(take))
    const exportBtn = this.iconButton(ICONS.export, tf('takes.export', { n }), () =>
      this.deps.download(take.samples, take.sampleRate, tf('takes.filename', { n }))
    )
    const del = this.iconButton(ICONS.delete, tf('takes.delete', { n }), () => this.delete(n))
    const li = el(
      'li',
      { class: 'take' },
      el('span', { class: 'take__name' }, tf('takes.name', { n })),
      el('span', { class: 'take__dur' }, formatClock(take.durationS)),
      canvas,
      el('span', { class: 'take__btns' }, play, exportBtn, del)
    )
    const row: Row = { li, play, canvas, peaks: waveformPeaks(take.samples, THUMB_W) }
    this.rows.set(n, row)
    drawWaveform(canvas, row.peaks, readCanvasColors().voiceIn)
    return li
  }

  private iconButton(icon: string, label: string, onClick: () => void): HTMLButtonElement {
    const b = el('button', { type: 'button', class: 'take__btn', 'aria-label': label })
    b.innerHTML = icon
    b.addEventListener('click', onClick)
    return b
  }

  private togglePlay(take: Take): void {
    const wasPlaying = this.playing?.n === take.n
    this.stopPlayback()
    if (wasPlaying) return
    const handle = this.deps.playback.play(take.samples, take.sampleRate, () => {
      if (this.playing?.handle !== handle) return
      this.playing = null
      this.setPlayButton(take.n, false)
    })
    this.playing = { n: take.n, handle }
    this.setPlayButton(take.n, true)
  }

  private stopPlayback(): void {
    const current = this.playing
    if (current === null) return
    this.playing = null
    current.handle.stop()
    this.setPlayButton(current.n, false)
  }

  private setPlayButton(n: number, playing: boolean): void {
    const row = this.rows.get(n)
    if (!row) return
    row.play.innerHTML = playing ? ICONS.stop : ICONS.play
    row.play.setAttribute('aria-label', tf(playing ? 'takes.stopPlay' : 'takes.play', { n }))
  }

  private delete(n: number): void {
    if (this.playing?.n === n) this.stopPlayback()
    const row = this.rows.get(n)
    const nextLi = row?.li.nextElementSibling
    row?.li.remove()
    this.rows.delete(n)
    this.state = removeTake(this.state, n)
    this.live.announce(tf('takes.deleted', { n }))
    this.render()
    const next = [...this.rows.values()].find((r) => r.li === nextLi)
    ;(next?.play ?? this.recordTarget()).focus()
  }

  /** Under 760px the panel button is hidden and only the round one in the bar remains. */
  private recordTarget(): HTMLButtonElement {
    return window.matchMedia?.(MOBILE_QUERY).matches === true ? this.fab : this.recordBtn
  }

  private redrawThumbs(): void {
    const color = readCanvasColors().voiceIn
    for (const row of this.rows.values()) drawWaveform(row.canvas, row.peaks, color)
  }

  private render(): void {
    const recording = this.deps.recorder.isRecording
    const elapsedS = recording ? (this.deps.now() - this.startedAt) / 1000 : 0
    const label = t(recording ? 'takes.stopRecord' : 'takes.record')
    const disabled = !recording && this.blocked()
    for (const b of [this.recordBtn, this.fab]) {
      b.disabled = disabled
      b.setAttribute('aria-pressed', String(recording))
      b.setAttribute('aria-label', label)
      b.classList.toggle('is-live', recording)
    }
    this.recordLabel.textContent = recording ? formatClock(elapsedS) : t('takes.record')
    this.fabLabel.textContent = recording ? formatClock(elapsedS) : ''
    this.select.disabled = recording
    this.remaining.textContent = tf('takes.remaining', {
      time: formatClock(remainingSeconds(this.state, elapsedS)),
    })
    this.alert.hidden = !this.workletFailed
    this.alert.textContent = this.workletFailed ? t('takes.workletError') : ''
    this.status.textContent = this.workletFailed
      ? ''
      : !this.micReady
        ? t('takes.noMic')
        : !recording && !canRecord(this.state)
          ? t('takes.full')
          : ''
    this.status.hidden = this.status.textContent === ''
    if (this.state.takes.length > 0) this.empty.remove()
    else if (!this.empty.isConnected) this.list.before(this.empty)
    this.onChange()
  }
}
