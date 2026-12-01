import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  base: '/',
  build: {
    target: 'es2022',
    outDir: 'dist',
  },
  plugins: [
    VitePWA({
      registerType: 'autoUpdate',
      injectRegister: false,
      includeAssets: [
        'favicon.ico',
        'favicon.svg',
        'apple-touch-icon.png',
        'robots.txt',
        'worklet/capture-processor.js',
      ],
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,ico,woff2,webmanifest}'],
      },
      devOptions: {
        enabled: false,
      },
      manifest: {
        name: 'Voice Lab: Voice Training',
        short_name: 'Voice Lab',
        description:
          'Free, 100% local voice training tool for trans and non-binary voices. Nothing leaves your device.',
        lang: 'en',
        dir: 'ltr',
        theme_color: '#0e1116',
        background_color: '#0e1116',
        display: 'standalone',
        start_url: '/',
        scope: '/',
        categories: ['health', 'education', 'utilities'],
        icons: [
          {
            src: 'icon-192.png',
            sizes: '192x192',
            type: 'image/png',
            purpose: 'any',
          },
          {
            src: 'icon-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any',
          },
          {
            src: 'icon-maskable-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
    }),
  ],
  test: {
    environment: 'happy-dom',
    // Lets tests read stylesheets as text via ?raw (Vitest empties CSS by default)
    css: { include: [/\.css\?raw$/] },
    include: ['src/**/__tests__/*.test.ts'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json-summary'],
      include: ['src/**/*.ts'],
      exclude: [
        'src/**/__tests__/**',
        'src/vite-env.d.ts',
        // Entry point & app bootstrap
        'src/main.ts',
        'src/app/App.ts',
        // Web Audio API: not available in happy-dom
        'src/audio/AudioEngine.ts',
        'src/audio/featureDetect.ts',
        'src/audio/microphone.ts',
        'src/audio/pitch/PitchEstimator.ts',
        'src/audio/pitch/pitchyEstimator.ts',
        'src/audio/recorder/playback.ts',
        'src/audio/tones/**',
        'src/audio/worklet/**',
        // Canvas 2D API: not available in happy-dom
        'src/ui/canvas/canvasUtils.ts',
        'src/ui/canvas/*Renderer.ts',
        // UI views & layout: DOM-heavy, integration-tested elsewhere
        'src/ui/views/**',
        'src/ui/layout/**',
        'src/ui/components/**',
      ],
      thresholds: {
        statements: 80,
        functions: 80,
        lines: 80,
        branches: 70,
      },
    },
  },
})
