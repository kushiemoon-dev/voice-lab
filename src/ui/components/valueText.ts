import { el } from '../../lib/dom'
import { t } from '../../i18n/strings'

/** Placeholder shown for a measure that has no value yet. */
export const EMPTY = '-'

/** Shows `value`, or the placeholder, which screen readers announce as "no value". */
export const showValue = (target: HTMLElement, value: string | null): void => {
  if (value !== null) {
    target.textContent = value
    return
  }
  target.replaceChildren(
    el('span', { 'aria-hidden': 'true' }, EMPTY),
    el('span', { class: 'sr-only' }, t('a11y.noValue'))
  )
}
