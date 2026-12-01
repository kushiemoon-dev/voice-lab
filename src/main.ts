import './styles/fonts.css'
import './styles/tokens.css'
import './styles/base.css'
import './styles/session.css'
import './styles/intro.css'
import './styles/labo.css'
import { App } from './app/App'
import { el } from './lib/dom'
import { t, getLang } from './i18n/strings'
import { applyTheme, initialTheme } from './ui/theme'

// Sync <html lang> with persisted/detected language before first render
document.documentElement.lang = getLang()

const root = document.getElementById('app')
if (!root) throw new Error('#app element not found in DOM')

applyTheme(initialTheme())

const app = new App(root)
app.start()

// PWA service worker registration + update toast
if ('serviceWorker' in navigator) {
  import('virtual:pwa-register')
    .then(({ registerSW }) => {
      const updateSW = registerSW({
        onNeedRefresh() {
          const btn = el('button', { type: 'button', class: 'toast__btn' }, t('pwa.reload'))
          btn.addEventListener('click', () => {
            void updateSW(true)
          })
          document.body.append(
            el(
              'div',
              { class: 'toast', role: 'status' },
              el('span', {}, t('pwa.updateAvailable')),
              btn
            )
          )
        },
        onOfflineReady() {
          // App ready to work offline, no user-visible notification needed
        },
      })
    })
    .catch(() => {
      // SW registration failed silently; app still works online
    })
}
