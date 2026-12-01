import { encodeWav } from '../../audio/recorder/wav'

// Delay before revoking the object URL, so the browser has time to start the download.
export const REVOKE_DELAY_MS = 1000

// Saves the samples as a WAV file through a local blob URL. Nothing leaves the device.
export function downloadWav(samples: Float32Array, sampleRate: number, filename: string): void {
  const blob = new Blob([encodeWav(samples, sampleRate)], { type: 'audio/wav' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  try {
    a.click()
  } finally {
    a.remove()
    setTimeout(() => URL.revokeObjectURL(url), REVOKE_DELAY_MS)
  }
}
