# Changelog

## v0.3.1 (2026-12-01)

### Internal
- Moved to Node 26 LTS (`.nvmrc`, `engines`, CI and deploy) and to the current `actions/checkout` and `actions/setup-node` releases.
- Upgraded to Vite 8, vite-plugin-pwa 2 and TypeScript 6.0; TypeScript 7 waits for typescript-eslint support.
- Bumped eslint, typescript-eslint, prettier and vitest, and resolved a `cross-spawn` advisory in dev dependencies.

## v0.3.0 (2026-12-01)

### Features
- **New interface**: the five separate modes are replaced by one session where everything stays in view on desktop: the live pitch graph, the sentence to read, the reference and your takes. On mobile the graph always stays on screen, with one panel at a time and a record button within thumb reach.
- **Free reference in hertz**: click the graph to set your reference to the exact hertz, or step it by 5 Hz. The target zone (two semitones on each side) glides to its new place and can be hidden.
- **Multiple takes**: choose a maximum length (30 s, 1 min, 2 min, 5 min) and keep several takes, up to 5 minutes in total, each with its own waveform, playback, WAV export and delete.
- **Lab drawer**: the advanced analyses (spectrum, spectrogram, harmonics, resonance, voice quality, statistics) open in a drawer over the session, which keeps running behind.
- New visual identity with light and dark themes (following the system by default), embedded fonts, and rewritten copy in a direct, friendly tone in French and English.

### Fixes
- WAV export is now fully local: it never sends the recording over the network.
- The browser warns before leaving the page while takes exist, so switching language no longer drops them silently.

### Internal
- Fonts are served locally (Bricolage Grotesque, Atkinson Hyperlegible, OFL), no request to any font CDN.
- The old mode based interface and its views are removed; the audio engine is unchanged.

## v0.2.1 (2026-09-23)

### Fixes
- Resolved 8 Dependabot alerts (3 critical) in dev dependencies: `vite` (server.fs.deny bypass, launch-editor NTLMv2 hash disclosure, path traversal in optimized deps map handling), `vitest` (UI server arbitrary file read/execute), `happy-dom` (VM context escape RCE, server-side script execution, cross-origin fetch credential leak), and `esbuild` (dev server allowed any website to read responses).
- Bumped `vitest` to v5 and updated transitive dependencies (`browserslist`, `fast-uri`, `baseline-browser-mapping`, `brace-expansion`, `postcss`) to resolve the remaining npm audit advisories, including a `nanoid` infinite-loop advisory (dev dependency only).
- Unified the project banner background color.

### Internal
- CI now deploys on version tags instead of every push to main.
- Dead code removed (unused `releaseMicrophone` export, `NoteName` type, and the `volumeStats` module).
- MIT LICENSE added; `nvmrc`/`engines` and eslint/prettier tooling added.

## v0.2.0 (2026-08-28)

### Features
- **Resonance tab**: new tab estimating vocal resonance from formant analysis, alongside the existing Pitch and Phrases tabs.
- **Volume level feedback**: PitchView now shows real time input volume, so users can tell a silent reading from a quiet one.
- **Intonation readout**: PhrasesView now reports intonation alongside pitch during phrase practice.
- Gendered pitch bands and curve stripes removed from the pitch display, replaced with a neutral presentation.

### Fixes
- Corrected the GitHub repository URL shown in the footer.

### Internal
- README's Phrases entry updated to mention the pitch graph and recording feature added in v0.1.0.

## v0.1.0 (2026-06-14)

### Features
- Initial release: Pitch and Phrases views, with a pitch graph and recording on the Phrases view, and a live Hz readout.
- Accessibility improvements and pre launch polish.

### Internal
- CI workflow added, with 80%+ coverage configuration.
