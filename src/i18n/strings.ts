export type Lang = 'en' | 'fr'

const en = {
  // App-level
  'app.title': 'Voice Lab',
  'app.tagline': 'Real-time voice training for trans and non-binary voices',
  'app.unsupported': "Your browser doesn't support the audio features Voice Lab needs.",
  'app.unsupportedHint': 'Use an up-to-date Chrome, Edge or Firefox, over HTTPS.',

  // Navigation
  'nav.pitch': 'Pitch',
  'nav.tones': 'Tones',
  'nav.phrases': 'Phrases',
  'nav.record': 'Record',
  'nav.labo': 'Lab',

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

  // Landing page
  'landing.hero.tagline': 'Train your voice in real time, right in your browser.',
  'landing.hero.audience':
    'Built for trans and non-binary voice work, alongside speech therapy sessions.',
  'landing.cta': 'Get started',
  'landing.privacy.title': 'Your voice never leaves your device',
  'landing.privacy.local': '100% local, nothing is sent anywhere',
  'landing.privacy.noRecord': 'Nothing is recorded or kept',
  'landing.privacy.noTrack': 'No account, no tracking, no ads',
  'landing.privacy.free': 'Free and open source',
  'landing.features.title': 'Features',
  'landing.features.pitch': 'See your voice pitch live.',
  'landing.features.tones': 'Reference notes and scales for your range.',
  'landing.features.phrases': 'Practice sentences to read aloud.',
  'landing.features.record': 'Record yourself and listen back. Nothing is sent.',
  'landing.features.labo': 'Spectrogram, harmonics and voice quality analysis.',

  // Footer
  'footer.privacy': '100% local, no data leaves your device.',
  'footer.disclaimer': 'A practice tool. It does not replace speech therapy.',
  'footer.openSource': 'Open source on GitHub',

  // Pitch view
  'pitch.title': 'Pitch',
  'pitch.idle': 'Speak to see your pitch',
  'pitch.target': 'Reference:',
  'pitch.targetNone': 'None',
  'pitch.band.low': 'Low (60–150 Hz)',
  'pitch.band.mid': 'Mid (150–250 Hz)',
  'pitch.band.high': 'High (250–500 Hz)',
  'pitch.volume': 'Volume',
  'pitch.targetLabel': 'Frequency reference',

  // Record view
  'record.privacy': 'Nothing leaves your device. The recording stays in memory only.',
  'record.listen': 'Listen back',
  'record.listenStop': 'Stop',
  'record.clear': 'Clear',
  'record.status.ready': 'Ready',
  'record.title': 'Recording',
  'record.status.initializing': 'Waiting for the microphone…',
  'record.audioUnavailable': 'Audio is unavailable',
  'record.status.progress': 'Recording',
  'record.status.cleared': 'Recording cleared',
  'record.start': 'Record',
  'record.stop': 'Stop',
  'record.recorded': 'recorded',

  // Labo view
  'labo.title': 'Acoustic analysis lab',
  'labo.close': 'Close',
  'labo.intro': 'Advanced analysis. Your session keeps running behind, the mic stays on.',
  'labo.tab.spectrum': 'Spectrum',
  'labo.tab.spectrogram': 'Spectrogram',
  'labo.tab.harmonics': 'Harmonics',
  'labo.tab.stats': 'Statistics',
  'labo.tab.quality': 'Voice quality',
  'labo.navLabel': 'Lab analysis views',

  // Stats
  'stats.reset': 'Reset',
  'stats.noData': 'Speak to start collecting statistics.',
  'stats.title': 'Session statistics',
  'stats.description': 'Speak to build up statistics over the session.',
  'stats.min': 'Minimum',
  'stats.max': 'Maximum',
  'stats.mean': 'Average',
  'stats.range': 'Range',
  'stats.dominant': 'Dominant range',
  'stats.frames': 'Frames analysed',

  // Voice quality
  'quality.title': 'Voice quality',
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

  // Phrases view
  'phrases.title': 'Sentences to read',
  'phrases.subtitle': 'Read these sentences aloud and watch your intonation curve.',
  'phrases.theme': 'Theme',
  'phrases.prev': 'Previous',
  'phrases.next': 'Next',
  'phrases.random': 'Random',

  // Tones view
  'tones.title': 'Reference tones',
  'tones.description': 'Pick a note and match it. The pitch graph shows whether you are in tune.',
  'tones.selectPlaceholder': 'Pick a note',
  'tones.play': 'Play',
  'tones.stop': 'Stop',

  // Labo sub-views
  'spectrum.description': 'Live frequency spectrum, 0 to 8,000 Hz',
  'spectrogram.description':
    'Time and frequency: colour shows intensity, from black through blue and pink to white',
  'harmonics.description':
    'Harmonic structure: pink for the fundamental (H1), blue for the harmonics',
  'harmonics.holdVowel': 'Hold a vowel to see the harmonics.',
  'harmonics.fundamental': 'Fundamental',
  'harmonics.detected': 'harmonics detected',

  // Phrases counter prefix
  'phrases.counter': 'Sentence',

  // Voice quality interpretation fragments
  'quality.issue.highJitter': 'high jitter',
  'quality.issue.highShimmer': 'high shimmer',
  'quality.issue.lowHNR': 'low HNR',
  'quality.warning.borderlineJitter': 'borderline jitter',
  'quality.warning.borderlineShimmer': 'borderline shimmer',
  'quality.warning.borderlineHNR': 'borderline HNR',

  // Record export
  'record.export': 'Export as WAV',
  'record.workletError':
    "Recording won't start in this browser. Try an up-to-date Chrome, Edge or Firefox.",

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
  'a11y.switchLanguage': 'Switch to French',
  'a11y.nav': 'Navigation',
  'a11y.modes': 'Modes',

  // Record export filename
  'record.exportFilename': 'voice-recording.wav',

  // Intonation (PhrasesView)
  'intonation.rangeLabel': 'Intonation range',
  'intonation.semitones': 'st',
  'intonation.flat': 'fairly flat',
  'intonation.melodic': 'melodic',
  'intonation.varied': 'very varied',
  'intonation.context': 'There is no ideal value. Context and emotion shape intonation.',
  'intonation.waiting': 'Speak to measure your intonation',

  // Volume (PitchView)
  'volume.level.verysoft': 'Very soft',
  'volume.level.soft': 'Soft',
  'volume.level.moderate': 'Moderate',
  'volume.level.loud': 'Loud',
  'volume.level.veryloud': 'Very loud',

  // Resonance / Formants (LaboView)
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
  'app.tagline': 'Entraînement vocal en temps réel pour voix trans et non binaires',
  'app.unsupported': 'Ton navigateur ne gère pas les fonctions audio dont Voice Lab a besoin.',
  'app.unsupportedHint': 'Utilise Chrome, Edge ou Firefox à jour, en HTTPS.',

  // Navigation
  'nav.pitch': 'Fréquence',
  'nav.tones': 'Tonalités',
  'nav.phrases': 'Phrases',
  'nav.record': 'Enregistrer',
  'nav.labo': 'Labo',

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

  // Landing page
  'landing.hero.tagline': 'Entraîne ta voix en temps réel, directement dans ton navigateur.',
  'landing.hero.audience':
    "Conçu pour le travail vocal trans et non binaire, en complément des séances d'orthophonie.",
  'landing.cta': 'Commencer',
  'landing.privacy.title': 'Ta voix ne quitte jamais ton appareil',
  'landing.privacy.local': "100 % local, rien n'est envoyé nulle part",
  'landing.privacy.noRecord': "Rien n'est enregistré ni conservé",
  'landing.privacy.noTrack': 'Pas de compte, pas de pistage, pas de pub',
  'landing.privacy.free': 'Gratuit et open source',
  'landing.features.title': 'Fonctionnalités',
  'landing.features.pitch': 'Vois ta fréquence vocale en direct.',
  'landing.features.tones': 'Des notes de référence et des gammes pour ton registre.',
  'landing.features.phrases': 'Des phrases à lire à voix haute.',
  'landing.features.record': "Enregistre-toi et réécoute-toi. Rien n'est envoyé.",
  'landing.features.labo': 'Spectrogramme, harmoniques et analyse de la qualité vocale.',

  // Footer
  'footer.privacy': '100 % local, aucune donnée ne quitte ton appareil.',
  'footer.disclaimer': "Un outil d'exercice, il ne remplace pas un suivi orthophonique.",
  'footer.openSource': 'Open source sur GitHub',

  // Pitch view
  'pitch.title': 'Fréquence',
  'pitch.idle': 'Parle pour voir ta fréquence',
  'pitch.target': 'Repère :',
  'pitch.targetNone': 'Aucun',
  'pitch.band.low': 'Graves (60–150 Hz)',
  'pitch.band.mid': 'Médiums (150–250 Hz)',
  'pitch.band.high': 'Aigus (250–500 Hz)',
  'pitch.volume': 'Volume',
  'pitch.targetLabel': 'Repère de fréquence',

  // Record view
  'record.privacy': "Rien ne quitte ton appareil. L'enregistrement reste en mémoire vive.",
  'record.listen': 'Écouter',
  'record.listenStop': 'Arrêter',
  'record.clear': 'Effacer',
  'record.status.ready': 'Prêt',
  'record.title': 'Enregistrement',
  'record.status.initializing': 'En attente du micro…',
  'record.audioUnavailable': "L'audio est indisponible",
  'record.status.progress': 'Enregistrement en cours',
  'record.status.cleared': 'Enregistrement effacé',
  'record.start': 'Enregistrer',
  'record.stop': 'Arrêter',
  'record.recorded': 'enregistrées',

  // Labo view
  'labo.title': "Laboratoire d'analyse acoustique",
  'labo.close': 'Fermer',
  'labo.intro': 'Les analyses avancées. La séance continue derrière, le micro reste ouvert.',
  'labo.tab.spectrum': 'Spectre',
  'labo.tab.spectrogram': 'Spectrogramme',
  'labo.tab.harmonics': 'Harmoniques',
  'labo.tab.stats': 'Statistiques',
  'labo.tab.quality': 'Qualité vocale',
  'labo.navLabel': "Vues d'analyse du labo",

  // Stats
  'stats.reset': 'Réinitialiser',
  'stats.noData': 'Parle pour commencer à collecter des statistiques.',
  'stats.title': 'Statistiques de la séance',
  'stats.description': 'Parle pour accumuler des statistiques au fil de la séance.',
  'stats.min': 'Minimum',
  'stats.max': 'Maximum',
  'stats.mean': 'Moyenne',
  'stats.range': 'Étendue',
  'stats.dominant': 'Registre dominant',
  'stats.frames': 'Trames analysées',

  // Voice quality
  'quality.title': 'Qualité vocale',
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

  // Phrases view
  'phrases.title': 'Phrases à lire',
  'phrases.subtitle': 'Lis ces phrases à voix haute et observe la courbe de ton intonation.',
  'phrases.theme': 'Thème',
  'phrases.prev': 'Précédente',
  'phrases.next': 'Suivante',
  'phrases.random': 'Au hasard',

  // Tones view
  'tones.title': 'Tons de référence',
  'tones.description':
    'Choisis une note et imite-la. Le graphe de hauteur te montre si tu es dans le ton.',
  'tones.selectPlaceholder': 'Choisis une note',
  'tones.play': 'Jouer',
  'tones.stop': 'Arrêter',

  // Labo sub-views
  'spectrum.description': 'Spectre de fréquences en direct, de 0 à 8 000 Hz',
  'spectrogram.description':
    "Temps et fréquence : la couleur montre l'intensité, du noir au blanc en passant par le bleu et le rose",
  'harmonics.description':
    'Structure harmonique : rose pour la fondamentale (H1), bleu pour les harmoniques',
  'harmonics.holdVowel': 'Tiens une voyelle pour voir les harmoniques.',
  'harmonics.fundamental': 'Fondamentale',
  'harmonics.detected': 'harmoniques détectées',

  // Phrases counter prefix
  'phrases.counter': 'Phrase',

  // Voice quality interpretation fragments
  'quality.issue.highJitter': 'jitter élevé',
  'quality.issue.highShimmer': 'shimmer élevé',
  'quality.issue.lowHNR': 'HNR faible',
  'quality.warning.borderlineJitter': 'jitter limite',
  'quality.warning.borderlineShimmer': 'shimmer limite',
  'quality.warning.borderlineHNR': 'HNR limite',

  // Record export
  'record.export': 'Exporter en WAV',
  'record.workletError':
    "L'enregistrement ne démarre pas dans ce navigateur. Essaie Chrome, Edge ou Firefox à jour.",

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
  'a11y.switchLanguage': 'Passer en anglais',
  'a11y.nav': 'Navigation',
  'a11y.modes': 'Modes',

  // Record export filename
  'record.exportFilename': 'voix-enregistrement.wav',

  // Intonation (PhrasesView)
  'intonation.rangeLabel': "Étendue d'intonation",
  'intonation.semitones': 'st',
  'intonation.flat': 'plutôt plate',
  'intonation.melodic': 'mélodieuse',
  'intonation.varied': 'très variée',
  'intonation.context': "Il n'y a pas de valeur idéale. Le contexte et l'émotion font tout.",
  'intonation.waiting': 'Parle pour mesurer ton intonation',

  // Volume (PitchView)
  'volume.level.verysoft': 'Très douce',
  'volume.level.soft': 'Douce',
  'volume.level.moderate': 'Modérée',
  'volume.level.loud': 'Forte',
  'volume.level.veryloud': 'Très forte',

  // Resonance / Formants (LaboView)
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
    vars[name] === undefined ? placeholder : String(vars[name])
  )
}

/** Read-only view of a language catalog. */
export function catalogFor(lang: Lang): Readonly<Record<StringKey, string>> {
  return catalogs[lang]
}
