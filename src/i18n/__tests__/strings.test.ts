import { describe, it, expect, afterEach } from 'vitest'
import { t, tf, setLang, getLang, catalogFor, type StringKey } from '../strings'

afterEach(() => {
  setLang('en')
})

const keys = Object.keys(catalogFor('en')) as StringKey[]
const SYMBOLS = /[←-⇿⏩-⏺■-◿⚠\u{1F300}-\u{1FAFF}]/u
const DASH_PUNCT = /\u2014| \u2013 | - /

describe('strings catalog', () => {
  it('getLang() returns "en" by default', () => {
    expect(getLang()).toBe('en')
  })

  it('setLang() updates current language', () => {
    setLang('fr')
    expect(getLang()).toBe('fr')
    setLang('en')
    expect(getLang()).toBe('en')
  })

  it('fr and en catalogs have the same keys', () => {
    expect(Object.keys(catalogFor('fr')).sort()).toEqual([...keys].sort())
  })

  it.each(['en', 'fr'] as const)('%s: every key is non empty, symbol and dash free', (lang) => {
    setLang(lang)
    for (const k of keys) {
      expect(t(k).trim(), k).not.toBe('')
      expect(t(k), k).not.toMatch(SYMBOLS)
      expect(t(k), k).not.toMatch(DASH_PUNCT)
    }
  })

  it('fr uses tu, never vous', () => {
    setLang('fr')
    for (const k of keys) expect(t(k), k).not.toMatch(/\b(vous|votre|vos)\b/i)
  })

  it('tf interpolates and leaves unknown placeholders', () => {
    setLang('fr')
    expect(tf('ref.zoneHint', { min: 196, max: 247 })).toBe(
      'Ta zone cible va de 196 à 247 Hz. Clique dans le graphe pour la déplacer.'
    )
    expect(tf('phrase.counter', { n: 1 })).toBe('1 sur {total}')
  })

  it('pinned copy', () => {
    setLang('fr')
    expect(t('intro.title')).toBe('Entraîne ta voix, chez toi.')
    expect(t('takes.full')).toBe('Mémoire pleine. Efface une prise pour en enregistrer une autre.')
  })
})
