import { el } from '../../lib/dom'
import { getLang, setLang, t } from '../../i18n/strings'
import type { Screen } from '../../app/state'
import { getTheme, onThemeChange, toggleTheme } from '../theme'
import type { Theme } from '../theme'

export interface HeaderOptions {
  readonly onHome: () => void
  readonly onToggleLabo: () => void
}

const themeLabel = (theme: Theme): string =>
  t(theme === 'dark' ? 'header.themeToLight' : 'header.themeToDark')

/** Top bar: logo back to the intro, then theme, language and Lab on the right. */
export class Header {
  readonly element: HTMLElement
  readonly laboButton: HTMLButtonElement
  private readonly themeButton: HTMLButtonElement
  private readonly unsubscribe: () => void

  constructor(opts: HeaderOptions) {
    const logo = el(
      'button',
      { type: 'button', class: 'topbar__logo', 'aria-label': t('header.home') },
      t('app.title')
    )
    logo.addEventListener('click', () => opts.onHome())

    this.themeButton = el(
      'button',
      { type: 'button', class: 'topbar__link topbar__push' },
      themeLabel(getTheme())
    )
    this.themeButton.addEventListener('click', () => toggleTheme())
    this.unsubscribe = onThemeChange((theme) => {
      this.themeButton.textContent = themeLabel(theme)
    })

    const otherLang = getLang() === 'fr' ? 'en' : 'fr'
    const langButton = el(
      'button',
      { type: 'button', class: 'topbar__link', lang: otherLang },
      t('header.lang')
    )
    langButton.addEventListener('click', () => {
      setLang(otherLang)
      window.location.reload()
    })

    this.laboButton = el(
      'button',
      { type: 'button', class: 'topbar__link', 'aria-expanded': 'false' },
      t('header.labo')
    )
    this.laboButton.hidden = true
    this.laboButton.addEventListener('click', () => opts.onToggleLabo())

    this.element = el(
      'header',
      { class: 'topbar' },
      logo,
      this.themeButton,
      langButton,
      this.laboButton
    )
  }

  setScreen(screen: Screen): void {
    this.laboButton.hidden = screen !== 'tool'
  }

  setLaboOpen(open: boolean): void {
    this.laboButton.setAttribute('aria-expanded', String(open))
  }

  destroy(): void {
    this.unsubscribe()
  }
}
