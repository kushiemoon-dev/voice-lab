export interface Peak {
  readonly min: number
  readonly max: number
}

/** Below this peak the take is near silence and is drawn as is. */
const SILENCE_PEAK = 0.001
/** The loudest column reaches this fraction of the half height. */
const HEADROOM = 0.9

/** Min and max per column, scaled so the loudest sample reaches 0.9. */
export const waveformPeaks = (samples: Float32Array, columns: number): Peak[] => {
  if (columns <= 0) return []
  const raw = Array.from({ length: columns }, (_, c) => {
    const start = Math.floor((c * samples.length) / columns)
    const end = Math.floor(((c + 1) * samples.length) / columns)
    let min = 0
    let max = 0
    for (let i = start; i < end; i++) {
      const v = samples[i] ?? 0
      if (v < min) min = v
      if (v > max) max = v
    }
    return { min, max }
  })
  const peak = raw.reduce((p, { min, max }) => Math.max(p, -min, max), 0)
  if (peak < SILENCE_PEAK) return raw
  const scale = HEADROOM / peak
  return raw.map(({ min, max }) => ({ min: min * scale, max: max * scale }))
}
