import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { createStore } from '../../../app/store'
import { setLang, t } from '../../../i18n/strings'
import { Recorder } from '../recorder'
import type { LoadCapture } from '../recorder'
import { TakesPanel } from '../TakesPanel'
import type { PlaybackPort } from '../TakesPanel'
import { initialSessionState } from '../sessionState'
import type { SessionStore } from '../sessionState'
import type { downloadWav } from '../wavExport'

describe('TakesPanel', () => {
  let session: SessionStore
  let recorder: Recorder
  let onFrame: (f: Float32Array) => void
  let playbackHandle: { stop: ReturnType<typeof vi.fn<() => void>> }
  let playback: { play: ReturnType<typeof vi.fn<PlaybackPort['play']>> }
  let onBeforeRecord: ReturnType<typeof vi.fn<() => void>>
  let download: ReturnType<typeof vi.fn<typeof downloadWav>>
  let clock: number
  let panel: TakesPanel
  let recordBtn: HTMLButtonElement
  let select: HTMLSelectElement

  const text = (): string => panel.element.textContent ?? ''
  const byName = (name: string): HTMLButtonElement | null =>
    panel.element.querySelector<HTMLButtonElement>(`button[aria-label="${name}"]`)
  const alert = (): string | null =>
    panel.element.querySelector('[role="alert"]:not([hidden])')?.textContent ?? null
  const push = (n: number): void => {
    // Several frames, like a real worklet, so large takes stay cheap.
    for (let left = n; left > 0; left -= 5000) {
      onFrame(new Float32Array(Math.min(5000, left)).fill(0.2))
    }
  }
  const choose = (seconds: string): void => {
    select.value = seconds
    select.dispatchEvent(new Event('change'))
  }
  const record = (samples: number): void => {
    panel.toggleRecord()
    push(samples)
    if (session.getState().recording) panel.toggleRecord()
    // Let the live region accept the next announcement.
    vi.advanceTimersByTime(0)
  }

  beforeEach(async () => {
    setLang('fr')
    vi.useFakeTimers()
    session = createStore(initialSessionState)
    const load: LoadCapture = (_ctx, _stream, cb) => {
      onFrame = cb
      return Promise.resolve({ disconnect: vi.fn() } as unknown as AudioWorkletNode)
    }
    recorder = new Recorder(load)
    await recorder.attach({ sampleRate: 1000 } as AudioContext, {} as MediaStream)
    playbackHandle = { stop: vi.fn<() => void>() }
    playback = { play: vi.fn<PlaybackPort['play']>(() => playbackHandle) }
    onBeforeRecord = vi.fn<() => void>()
    download = vi.fn<typeof downloadWav>()
    clock = 0
    panel = new TakesPanel({
      session,
      recorder,
      playback,
      onBeforeRecord,
      download,
      now: () => clock,
    })
    document.body.append(panel.element, panel.fab)
    recordBtn = panel.element.querySelector<HTMLButtonElement>('.takes__rec')!
    select = panel.element.querySelector<HTMLSelectElement>('select')!
  })

  afterEach(() => {
    panel.destroy()
    document.body.replaceChildren()
    vi.useRealTimers()
  })

  it('is a labelled section with a duration choice defaulting to 30 s', () => {
    const h2 = panel.element.querySelector('h2')!
    expect(h2.textContent).toBe('Prises')
    expect(panel.element.getAttribute('aria-labelledby')).toBe(h2.id)
    expect(Array.from(select.options).map((o) => o.textContent)).toEqual([
      '30 s',
      '1 min',
      '2 min',
      '5 min',
    ])
    expect(select.value).toBe('30')
    expect(select.getAttribute('aria-label')).toBe(t('takes.maxDuration'))
    expect(text()).toContain('Il te reste 5:00')
    expect(text()).toContain('Enregistre un passage')
    expect(recordBtn.querySelector('kbd')!.textContent).toBe('R')
  })

  it('disabled without mic', () => {
    expect(recordBtn.disabled).toBe(true)
    expect(panel.fab.disabled).toBe(true)
    expect(text()).toContain('Ouvre le micro pour enregistrer.')
    panel.toggleRecord()
    expect(session.getState().recording).toBe(false)
  })

  it('record then stop adds Prise 1 and stops the tone first', () => {
    panel.setMicReady(true)
    expect(recordBtn.disabled).toBe(false)
    expect(text()).not.toContain('Ouvre le micro')
    panel.toggleRecord()
    expect(onBeforeRecord).toHaveBeenCalled()
    expect(session.getState().recording).toBe(true)
    expect(recordBtn.getAttribute('aria-label')).toBe(t('takes.stopRecord'))
    expect(select.disabled).toBe(true)
    push(1500)
    panel.toggleRecord()
    expect(session.getState().recording).toBe(false)
    expect(select.disabled).toBe(false)
    expect(recordBtn.getAttribute('aria-label')).toBe(t('takes.record'))
    expect(text()).toContain('Prise 1')
    expect(text()).toContain('0:01')
    expect(text()).toContain('Prise 1 ajoutée')
    expect(text()).not.toContain('Enregistre un passage')
    const row = panel.element.querySelector('.take')!
    expect(row.querySelector('canvas')).not.toBeNull()
    for (const name of ['Écouter la prise 1', 'Exporter la prise 1 en WAV', 'Effacer la prise 1']) {
      const b = byName(name)!
      expect(b.type).toBe('button')
      expect(b.querySelector('svg')!.getAttribute('aria-hidden')).toBe('true')
    }
  })

  it('shows a live chrono and countdown while recording', () => {
    panel.setMicReady(true)
    panel.toggleRecord()
    expect(recordBtn.textContent).toContain('0:00')
    clock = 2400
    vi.advanceTimersByTime(200)
    expect(recordBtn.textContent).toContain('0:02')
    expect(panel.fab.textContent).toContain('0:02')
    expect(text()).toContain('Il te reste 4:57')
  })

  it('auto-stops at the chosen duration', () => {
    panel.setMicReady(true)
    panel.toggleRecord()
    push(30_000)
    expect(session.getState().recording).toBe(false)
    expect(text()).toContain('Prise 1')
    expect(text()).toContain('0:30')
    expect(text()).toContain('Il te reste 4:30')
    clock = 99_000
    vi.advanceTimersByTime(1000)
    expect(text()).toContain('Il te reste 4:30')
  })

  it('never exceeds the remaining time', () => {
    panel.setMicReady(true)
    choose('300')
    record(290_000)
    panel.toggleRecord()
    push(10_000)
    expect(session.getState().recording).toBe(false)
    expect(panel.takes.takes[0]!.samples).toHaveLength(10_000)
  })

  it('cap disables recording until a take is deleted', () => {
    panel.setMicReady(true)
    choose('300')
    record(300_000)
    expect(recordBtn.disabled).toBe(true)
    expect(panel.fab.disabled).toBe(true)
    expect(text()).toContain('Mémoire pleine. Efface une prise pour en enregistrer une autre.')
    panel.toggleRecord()
    expect(session.getState().recording).toBe(false)
    byName('Effacer la prise 1')!.click()
    expect(recordBtn.disabled).toBe(false)
    expect(text()).not.toContain('Mémoire pleine')
    expect(text()).toContain('Enregistre un passage')
    expect(document.activeElement).toBe(recordBtn)
  })

  it('export names the file and passes the samples', () => {
    panel.setMicReady(true)
    record(1200)
    const take = panel.takes.takes[0]!
    byName('Exporter la prise 1 en WAV')!.click()
    expect(download).toHaveBeenCalledWith(take.samples, 1000, 'voice-lab-prise-1.wav')
  })

  it('plays one take at a time and toggles to stop', () => {
    panel.setMicReady(true)
    record(1000)
    record(1000)
    const play1 = byName('Écouter la prise 1')!
    play1.click()
    expect(playback.play).toHaveBeenCalledWith(
      panel.takes.takes[1]!.samples,
      1000,
      expect.any(Function)
    )
    expect(play1.getAttribute('aria-label')).toBe('Arrêter la prise 1')
    byName('Écouter la prise 2')!.click()
    expect(playbackHandle.stop).toHaveBeenCalledTimes(1)
    expect(play1.getAttribute('aria-label')).toBe('Écouter la prise 1')
    const play2 = byName('Arrêter la prise 2')!
    play2.click()
    expect(playbackHandle.stop).toHaveBeenCalledTimes(2)
    expect(play2.getAttribute('aria-label')).toBe('Écouter la prise 2')
  })

  it('resets the play button when playback ends on its own', () => {
    panel.setMicReady(true)
    record(1000)
    byName('Écouter la prise 1')!.click()
    const onEnded = playback.play.mock.calls[0]![2]
    onEnded()
    expect(byName('Écouter la prise 1')).not.toBeNull()
  })

  it('starting a recording stops playback', () => {
    panel.setMicReady(true)
    record(1000)
    byName('Écouter la prise 1')!.click()
    panel.toggleRecord()
    expect(playbackHandle.stop).toHaveBeenCalled()
  })

  it('fab and panel button share one recording state', () => {
    panel.setMicReady(true)
    panel.fab.click()
    expect(recordBtn.getAttribute('aria-pressed')).toBe('true')
    expect(panel.fab.getAttribute('aria-pressed')).toBe('true')
    expect(panel.fab.getAttribute('aria-label')).toBe(t('takes.stopRecord'))
    recordBtn.click()
    expect(panel.fab.getAttribute('aria-pressed')).toBe('false')
    expect(panel.fab.getAttribute('aria-label')).toBe(t('takes.record'))
  })

  it('worklet error disables recording with a message', () => {
    panel.setMicReady(true)
    panel.showWorkletError()
    expect(recordBtn.disabled).toBe(true)
    expect(panel.fab.disabled).toBe(true)
    expect(alert()).toBe(t('takes.workletError'))
  })

  it('a later successful attach clears the worklet error', () => {
    panel.showWorkletError()
    panel.setMicReady(true)
    expect(recordBtn.disabled).toBe(false)
    expect(panel.fab.disabled).toBe(false)
    expect(alert()).toBeNull()
  })

  it('reports whether takes exist or a recording runs', () => {
    const onChange = vi.fn<() => void>()
    panel.setOnChange(onChange)
    expect(panel.hasUnsavedWork).toBe(false)
    panel.setMicReady(true)
    panel.toggleRecord()
    expect(panel.hasUnsavedWork).toBe(true)
    push(500)
    panel.toggleRecord()
    expect(panel.hasUnsavedWork).toBe(true)
    byName('Effacer la prise 1')!.click()
    expect(panel.hasUnsavedWork).toBe(false)
    expect(onChange).toHaveBeenCalled()
  })

  it('delete moves focus', () => {
    panel.setMicReady(true)
    record(1000)
    record(1000)
    byName('Effacer la prise 2')!.click()
    expect(document.activeElement).toBe(byName('Écouter la prise 1'))
    expect(panel.element.querySelector('.takes__list')!.textContent).not.toContain('Prise 2')
    expect(text()).toContain('Prise 2 effacée')
  })

  it('deleting the last take on mobile focuses the round record button', () => {
    vi.stubGlobal('matchMedia', (query: string) => ({ matches: query === '(max-width: 759px)' }))
    panel.setMicReady(true)
    record(1000)
    byName('Effacer la prise 1')!.click()
    expect(document.activeElement).toBe(panel.fab)
    vi.unstubAllGlobals()
  })

  it('deleting the last take on desktop focuses the panel record button', () => {
    panel.setMicReady(true)
    record(1000)
    byName('Effacer la prise 1')!.click()
    expect(document.activeElement).toBe(recordBtn)
  })

  it('deleting the playing take stops it', () => {
    panel.setMicReady(true)
    record(1000)
    byName('Écouter la prise 1')!.click()
    byName('Effacer la prise 1')!.click()
    expect(playbackHandle.stop).toHaveBeenCalled()
  })

  it('losing the mic mid-take keeps what was recorded', () => {
    panel.setMicReady(true)
    panel.toggleRecord()
    push(2000)
    panel.setMicReady(false)
    expect(session.getState().recording).toBe(false)
    expect(panel.takes.takes).toHaveLength(1)
    expect(recordBtn.disabled).toBe(true)
  })

  it('stopAll ends recording, playback and the chrono', () => {
    panel.setMicReady(true)
    record(1000)
    byName('Écouter la prise 1')!.click()
    panel.stopAll()
    expect(playbackHandle.stop).toHaveBeenCalledTimes(1)
    panel.toggleRecord()
    push(500)
    panel.stopAll()
    expect(session.getState().recording).toBe(false)
    expect(panel.takes.takes).toHaveLength(2)
    vi.advanceTimersByTime(0)
    expect(vi.getTimerCount()).toBe(0)
  })

  it('destroy stops everything and ignores later session changes', () => {
    panel.setMicReady(true)
    panel.toggleRecord()
    panel.destroy()
    expect(recorder.isRecording).toBe(false)
    expect(vi.getTimerCount()).toBe(0)
  })
})
