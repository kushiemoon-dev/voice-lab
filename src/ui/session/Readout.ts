import { el } from '../../lib/dom'
import { t } from '../../i18n/strings'
import type { StringKey } from '../../i18n/strings'
import { ScreenReaderLive } from '../components/ScreenReaderLive'
import type { ZoneStatus } from './targetZone'

const STATUS_KEY: Record<ZoneStatus, StringKey> = {
  in: 'stage.in',
  above: 'stage.above',
  below: 'stage.below',
}

/** Big live frequency in the top right of the stage, with the zone status line. */
export class Readout {
  readonly element: HTMLElement
  private readonly value: HTMLElement
  private readonly hz: HTMLElement
  private readonly status: HTMLElement
  private readonly live = new ScreenReaderLive(2000)
  private heard = false

  constructor() {
    this.value = el('span', { class: 'readout__value' })
    this.hz = el('div', { class: 'readout__hz' }, this.value, el('small', {}, 'Hz'))
    this.hz.hidden = true
    this.status = el('div', { class: 'readout__status' }, t('stage.idle'))
    this.element = el('div', { class: 'readout' }, this.hz, this.status, this.live.element)
  }

  update(hz: number | null, status: ZoneStatus | null): void {
    if (hz === null) {
      if (!this.heard) return
      this.element.classList.add('readout--silent')
      if (status === null) this.hideStatus()
      return
    }
    const rounded = Math.round(hz)
    this.heard = true
    this.hz.hidden = false
    this.value.textContent = String(rounded)
    this.element.classList.remove('readout--silent')
    this.element.classList.toggle('readout--in', status === 'in')
    if (status === null) {
      this.hideStatus()
      this.live.announce(`${rounded} Hz`)
      return
    }
    const text = t(STATUS_KEY[status])
    this.status.hidden = false
    this.status.replaceChildren(el('b', {}, text))
    this.live.announce(`${rounded} Hz, ${text}`)
  }

  private hideStatus(): void {
    this.status.hidden = true
    this.status.replaceChildren()
  }
}
