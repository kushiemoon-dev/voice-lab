export type Lang = 'en' | 'fr'

const en = {
  // App-level
  'app.title': 'Voice Lab',

  // Header
  'header.home': 'Voice Lab, back to home',
  'header.themeToDark': 'Dark theme',
  'header.themeToLight': 'Light theme',
  'header.lang': 'Français',
  'header.labo': 'Lab',

  // Intro
  'intro.title': 'Train your voice, at home.',
  'intro.lead':
    'Your frequency live, a reference to train your ear, sentences to read, and a way to hear yourself back. Everything runs in your browser. Built for trans and non-binary voice work, alongside speech therapy sessions.',
  'intro.cta': 'Open the microphone',
  'intro.promise.local': 'Nothing is sent',
  'intro.promise.account': 'No account',
  'intro.promise.free': 'Free and open source',
  'intro.disclaimer': 'A practice tool. It does not replace speech therapy.',
  'intro.github': 'Source code on GitHub',

  // Stage
  'stage.idle': 'Speak to see your frequency',
  'stage.in': 'In your zone',
  'stage.above': 'Above your zone',
  'stage.below': 'Below your zone',
  'stage.micOn': 'Mic on, nothing leaves this device',
  'stage.volume': 'Volume',
  'stage.setZone': 'Set the zone at {hz} Hz',

  // Mic gate
  'gate.title': 'Open the microphone to see your voice',
  'gate.description': 'Voice Lab listens to your voice live. Nothing is recorded or sent.',
  'gate.button': 'Open the microphone',
  'gate.requesting': 'Asking for the microphone…',
  'gate.retry': 'Try again',

  // Phrase panel
  'phrase.title': 'Sentence to read',
  'phrase.prev': 'Previous',
  'phrase.next': 'Next',
  'phrase.random': 'Random',
  'phrase.theme': 'Theme',
  'phrase.counter': '{n} of {total}',

  // Reference panel
  'ref.title': 'Reference',
  'ref.near': 'Hz, near {note}',
  'ref.down': 'Lower the reference by 5 Hz',
  'ref.up': 'Raise the reference by 5 Hz',
  'ref.listen': 'Listen',
  'ref.stop': 'Stop',
  'ref.hideZone': 'Hide the zone',
  'ref.showZone': 'Show the zone',
  'ref.zoneHint': 'Your target zone runs from {min} to {max} Hz. Click the graph to move it.',
  'ref.zoneHintTouch': 'Your target zone runs from {min} to {max} Hz. Tap the graph to move it.',
  'ref.zoneHidden': 'Zone hidden.',

  // Takes panel
  'takes.title': 'Takes',
  'takes.record': 'Record',
  'takes.stopRecord': 'Stop recording',
  'takes.maxDuration': 'Maximum take length',
  'takes.remaining': '{time} left',
  'takes.full': 'Memory full. Delete a take to record another.',
  'takes.empty': 'Record a passage to hear yourself back. Nothing is kept after the session.',
  'takes.noMic': 'Open the microphone to record.',
  'takes.name': 'Take {n}',
  'takes.play': 'Play take {n}',
  'takes.stopPlay': 'Stop take {n}',
  'takes.export': 'Export take {n} as WAV',
  'takes.delete': 'Delete take {n}',
  'takes.filename': 'voice-lab-take-{n}.wav',
  'takes.saved': 'Take {n} added',
  'takes.deleted': 'Take {n} deleted',
  'takes.workletError':
    "Recording won't start in this browser. Try an up-to-date Chrome, Edge or Firefox.",

  // Mobile panels
  'mobile.panels': 'Panels',
  'mobile.tab.phrase': 'Sentence',
  'mobile.tab.ref': 'Reference',
  'mobile.tab.takes': 'Takes',

  // Labo view
  'labo.title': 'Lab',
  'labo.close': 'Close',
  'labo.intro': 'Advanced analysis. Your session keeps running behind, the mic stays on.',
  'labo.tab.spectrum': 'Spectrum',
  'labo.tab.spectrogram': 'Spectrogram',
  'labo.tab.harmonics': 'Harmonics',
  'labo.tab.stats': 'Statistics',
  'labo.tab.quality': 'Voice quality',

  // Stats
  'stats.reset': 'Reset',
  'stats.title': 'Session statistics',
  'stats.description': 'Speak to build up statistics over the session.',
  'stats.min': 'Minimum',
  'stats.max': 'Maximum',
  'stats.mean': 'Average',
  'stats.range': 'Range',
  'stats.dominant': 'Dominant range',
  'stats.frames': 'Frames analysed',

  // Voice quality
  'quality.jitter': 'Jitter',
  'quality.shimmer': 'Shimmer',
  'quality.hnr': 'HNR',
  'quality.sustainedVowel': 'Hold a vowel for a reliable reading.',
  'quality.waiting': 'Waiting for your voice…',
  'quality.normal': 'Your voice quality is in the normal range.',
  'quality.issues': 'Disturbances detected',
  'quality.warnings': 'Borderline values',
  'quality.monitor': 'Keep an eye on it.',
  'quality.level.normal': 'Normal',
  'quality.level.borderline': 'Borderline',
  'quality.level.high': 'High',
  'quality.level.low': 'Low',

  // PWA update toast
  'pwa.updateAvailable': 'A new version is available.',
  'pwa.reload': 'Reload',

  // Error messages
  'error.micPermissionDenied':
    'The microphone is blocked. Allow it in the site settings, then try again.',
  'error.micNoDevice': 'No microphone found. Plug one in, then try again.',
  'error.micInsecureContext':
    'The microphone only works over HTTPS. Open this page over HTTPS or on localhost.',
  'error.micUnsupportedBrowser':
    "Your browser can't use the microphone. Try an up-to-date Chrome, Edge or Firefox.",
  'error.micUnknown': "The microphone couldn't start. Try again, or reload the page.",

  // Labo sub-views
  'spectrum.description': 'Live frequency spectrum, 0 to 8,000 Hz',
  'spectrogram.description':
    'Time and frequency: colour shows intensity, from black through blue and pink to white',
  'harmonics.description':
    'Harmonic structure: pink for the fundamental (H1), blue for the harmonics',
  'harmonics.holdVowel': 'Hold a vowel to see the harmonics.',
  'harmonics.fundamental': 'Fundamental',
  'harmonics.detected': 'harmonics detected',

  // Voice quality interpretation fragments
  'quality.issue.highJitter': 'high jitter',
  'quality.issue.highShimmer': 'high shimmer',
  'quality.issue.lowHNR': 'low HNR',
  'quality.warning.borderlineJitter': 'borderline jitter',
  'quality.warning.borderlineShimmer': 'borderline shimmer',
  'quality.warning.borderlineHNR': 'borderline HNR',

  // Theme labels
  'theme.general': 'General',
  'theme.questions': 'Questions',
  'theme.douceur': 'Gentle voice',
  'theme.quotidien': 'Daily life',
  'theme.respiration': 'Breath control',
  'theme.nature': 'Nature',
  'theme.emotions': 'Emotions',
  'theme.histoires': 'Short stories',
  'theme.virelangues': 'Tongue twisters',

  // Accessibility
  'a11y.skipToContent': 'Skip to content',
  'a11y.noValue': 'No value',

  // Intonation
  'intonation.rangeLabel': 'Intonation range',
  'intonation.rangeSep': ': ',
  'intonation.semitones': 'st',
  'intonation.flat': 'fairly flat',
  'intonation.melodic': 'melodic',
  'intonation.varied': 'very varied',
  'intonation.context': 'There is no ideal value. Context and emotion shape intonation.',
  'intonation.waiting': 'Speak to measure your intonation',

  // Volume
  'volume.level.verysoft': 'Very soft',
  'volume.level.soft': 'Soft',
  'volume.level.moderate': 'Moderate',
  'volume.level.loud': 'Loud',
  'volume.level.veryloud': 'Very loud',

  // Resonance and formants
  'labo.tab.resonance': 'Resonance',
  'resonance.description': 'Experimental, most reliable on held vowels.',
  'resonance.holdVowel': 'Hold a vowel (A, E, I, O, U) for a steady reading.',
  'resonance.aperture': 'Mouth opening',
  'resonance.brightness': 'Resonance',
  'resonance.open': 'open',
  'resonance.mid': 'half-open',
  'resonance.closed': 'closed',
  'resonance.bright': 'bright',
  'resonance.neutral': 'neutral',
  'resonance.dark': 'dark',
  'resonance.waiting': 'Hold a vowel…',
} as const

const fr: Record<keyof typeof en, string> = {
  // App-level
  'app.title': 'Voice Lab',

  // Header
  'header.home': "Voice Lab, retour à l'accueil",
  'header.themeToDark': 'Thème sombre',
  'header.themeToLight': 'Thème clair',
  'header.lang': 'English',
  'header.labo': 'Labo',

  // Intro
  'intro.title': 'Entraîne ta voix, chez toi.',
  'intro.lead':
    "Ta fréquence en direct, un repère à l'oreille, des phrases à lire, et de quoi te réécouter. Tout tourne dans ton navigateur. Conçu pour le travail vocal trans et non binaire, en complément des séances d'orthophonie.",
  'intro.cta': 'Ouvrir le micro',
  'intro.promise.local': "Rien n'est envoyé",
  'intro.promise.account': 'Pas de compte',
  'intro.promise.free': 'Gratuit et open source',
  'intro.disclaimer': "Un outil d'exercice, il ne remplace pas un suivi orthophonique.",
  'intro.github': 'Code source sur GitHub',

  // Stage
  'stage.idle': 'Parle pour voir ta fréquence',
  'stage.in': 'Dans ta zone',
  'stage.above': 'Au-dessus de ta zone',
  'stage.below': 'En dessous de ta zone',
  'stage.micOn': 'Micro ouvert, rien ne quitte cet appareil',
  'stage.volume': 'Volume',
  'stage.setZone': 'Poser la zone à {hz} Hz',

  // Mic gate
  'gate.title': 'Ouvre le micro pour voir ta voix',
  'gate.description': "Voice Lab écoute ta voix en direct. Rien n'est enregistré ni envoyé.",
  'gate.button': 'Ouvrir le micro',
  'gate.requesting': "Demande d'accès au micro…",
  'gate.retry': 'Réessayer',

  // Phrase panel
  'phrase.title': 'Phrase à lire',
  'phrase.prev': 'Précédente',
  'phrase.next': 'Suivante',
  'phrase.random': 'Au hasard',
  'phrase.theme': 'Thème',
  'phrase.counter': '{n} sur {total}',

  // Reference panel
  'ref.title': 'Repère',
  'ref.near': 'Hz, proche de {note}',
  'ref.down': 'Baisser le repère de 5 Hz',
  'ref.up': 'Monter le repère de 5 Hz',
  'ref.listen': 'Écouter',
  'ref.stop': 'Arrêter',
  'ref.hideZone': 'Masquer la zone',
  'ref.showZone': 'Afficher la zone',
  'ref.zoneHint': 'Ta zone cible va de {min} à {max} Hz. Clique dans le graphe pour la déplacer.',
  'ref.zoneHintTouch': 'Ta zone cible va de {min} à {max} Hz. Touche le graphe pour la déplacer.',
  'ref.zoneHidden': 'Zone masquée.',

  // Takes panel
  'takes.title': 'Prises',
  'takes.record': 'Enregistrer',
  'takes.stopRecord': "Arrêter l'enregistrement",
  'takes.maxDuration': "Durée maximale d'une prise",
  'takes.remaining': 'Il te reste {time}',
  'takes.full': 'Mémoire pleine. Efface une prise pour en enregistrer une autre.',
  'takes.empty': "Enregistre un passage pour te réécouter. Rien n'est conservé après la séance.",
  'takes.noMic': 'Ouvre le micro pour enregistrer.',
  'takes.name': 'Prise {n}',
  'takes.play': 'Écouter la prise {n}',
  'takes.stopPlay': 'Arrêter la prise {n}',
  'takes.export': 'Exporter la prise {n} en WAV',
  'takes.delete': 'Effacer la prise {n}',
  'takes.filename': 'voice-lab-prise-{n}.wav',
  'takes.saved': 'Prise {n} ajoutée',
  'takes.deleted': 'Prise {n} effacée',
  'takes.workletError':
    "L'enregistrement ne démarre pas dans ce navigateur. Essaie Chrome, Edge ou Firefox à jour.",

  // Mobile panels
  'mobile.panels': 'Panneaux',
  'mobile.tab.phrase': 'Phrase',
  'mobile.tab.ref': 'Repère',
  'mobile.tab.takes': 'Prises',

  // Labo view
  'labo.title': 'Labo',
  'labo.close': 'Fermer',
  'labo.intro': 'Les analyses avancées. La séance continue derrière, le micro reste ouvert.',
  'labo.tab.spectrum': 'Spectre',
  'labo.tab.spectrogram': 'Spectrogramme',
  'labo.tab.harmonics': 'Harmoniques',
  'labo.tab.stats': 'Statistiques',
  'labo.tab.quality': 'Qualité vocale',

  // Stats
  'stats.reset': 'Réinitialiser',
  'stats.title': 'Statistiques de la séance',
  'stats.description': 'Parle pour accumuler des statistiques au fil de la séance.',
  'stats.min': 'Minimum',
  'stats.max': 'Maximum',
  'stats.mean': 'Moyenne',
  'stats.range': 'Étendue',
  'stats.dominant': 'Registre dominant',
  'stats.frames': 'Trames analysées',

  // Voice quality
  'quality.jitter': 'Jitter',
  'quality.shimmer': 'Shimmer',
  'quality.hnr': 'HNR',
  'quality.sustainedVowel': 'Tiens une voyelle pour une mesure fiable.',
  'quality.waiting': 'En attente de ta voix…',
  'quality.normal': 'Ta qualité vocale est dans la plage normale.',
  'quality.issues': 'Perturbations détectées',
  'quality.warnings': 'Valeurs limites',
  'quality.monitor': 'À surveiller.',
  'quality.level.normal': 'Normal',
  'quality.level.borderline': 'Limite',
  'quality.level.high': 'Élevé',
  'quality.level.low': 'Faible',

  // PWA update toast
  'pwa.updateAvailable': 'Une nouvelle version est disponible.',
  'pwa.reload': 'Recharger',

  // Error messages
  'error.micPermissionDenied':
    'Le micro est bloqué. Autorise-le dans les réglages du site, puis réessaie.',
  'error.micNoDevice': 'Aucun micro détecté. Branches-en un, puis réessaie.',
  'error.micInsecureContext':
    "Le micro ne marche qu'en HTTPS. Ouvre cette page en HTTPS ou sur localhost.",
  'error.micUnsupportedBrowser':
    'Ton navigateur ne gère pas le micro. Essaie Chrome, Edge ou Firefox à jour.',
  'error.micUnknown': "Le micro n'a pas pu s'ouvrir. Réessaie, ou recharge la page.",

  // Labo sub-views
  'spectrum.description': 'Spectre de fréquences en direct, de 0 à 8 000 Hz',
  'spectrogram.description':
    "Temps et fréquence : la couleur montre l'intensité, du noir au blanc en passant par le bleu et le rose",
  'harmonics.description':
    'Structure harmonique : rose pour la fondamentale (H1), bleu pour les harmoniques',
  'harmonics.holdVowel': 'Tiens une voyelle pour voir les harmoniques.',
  'harmonics.fundamental': 'Fondamentale',
  'harmonics.detected': 'harmoniques détectées',

  // Voice quality interpretation fragments
  'quality.issue.highJitter': 'jitter élevé',
  'quality.issue.highShimmer': 'shimmer élevé',
  'quality.issue.lowHNR': 'HNR faible',
  'quality.warning.borderlineJitter': 'jitter limite',
  'quality.warning.borderlineShimmer': 'shimmer limite',
  'quality.warning.borderlineHNR': 'HNR limite',

  // Theme labels
  'theme.general': 'Général',
  'theme.questions': 'Questions',
  'theme.douceur': 'Voix douce',
  'theme.quotidien': 'Quotidien',
  'theme.respiration': 'Souffle',
  'theme.nature': 'Nature',
  'theme.emotions': 'Émotions',
  'theme.histoires': 'Histoires courtes',
  'theme.virelangues': 'Virelangues',

  // Accessibility
  'a11y.skipToContent': 'Aller au contenu',
  'a11y.noValue': 'Aucune valeur',

  // Intonation
  'intonation.rangeLabel': "Étendue d'intonation",
  'intonation.rangeSep': ' : ',
  'intonation.semitones': 'st',
  'intonation.flat': 'plutôt plate',
  'intonation.melodic': 'mélodieuse',
  'intonation.varied': 'très variée',
  'intonation.context': "Il n'y a pas de valeur idéale. Le contexte et l'émotion font tout.",
  'intonation.waiting': 'Parle pour mesurer ton intonation',

  // Volume
  'volume.level.verysoft': 'Très douce',
  'volume.level.soft': 'Douce',
  'volume.level.moderate': 'Modérée',
  'volume.level.loud': 'Forte',
  'volume.level.veryloud': 'Très forte',

  // Resonance and formants
  'labo.tab.resonance': 'Résonance',
  'resonance.description': 'Expérimental, plus fiable sur les voyelles tenues.',
  'resonance.holdVowel': 'Tiens une voyelle (A, E, I, O, U) pour une mesure stable.',
  'resonance.aperture': 'Ouverture de la bouche',
  'resonance.brightness': 'Résonance',
  'resonance.open': 'ouverte',
  'resonance.mid': 'mi-ouverte',
  'resonance.closed': 'fermée',
  'resonance.bright': 'claire',
  'resonance.neutral': 'neutre',
  'resonance.dark': 'sombre',
  'resonance.waiting': 'Tiens une voyelle…',
}

export type StringKey = keyof typeof en

const catalogs: Record<Lang, Record<StringKey, string>> = { en, fr }

function detectLang(): Lang {
  try {
    return navigator.language.startsWith('fr') ? 'fr' : 'en'
  } catch {
    return 'en'
  }
}

const isLang = (value: unknown): value is Lang => value === 'fr' || value === 'en'

const readStoredLang = (): Lang | null => {
  try {
    const stored = localStorage.getItem('lang')
    return isLang(stored) ? stored : null
  } catch {
    return null
  }
}

let current: Lang = readStoredLang() ?? detectLang()

export function getLang(): Lang {
  return current
}

export function setLang(l: Lang): void {
  current = l
  try {
    localStorage.setItem('lang', l)
  } catch {
    // Storage blocked: the choice lasts for this page only.
  }
}

export function t(key: StringKey): string {
  return catalogs[current][key]
}

/** Replaces each `{name}` with its value; a placeholder without a value is left as is. */
export function tf(key: StringKey, vars: Record<string, string | number>): string {
  return t(key).replace(/\{(\w+)\}/g, (placeholder, name: string) =>
    Object.hasOwn(vars, name) ? String(vars[name]) : placeholder
  )
}

/** Read-only view of a language catalog. */
export function catalogFor(lang: Lang): Readonly<Record<StringKey, string>> {
  return catalogs[lang]
}
