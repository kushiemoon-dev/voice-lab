import type { AudioEngine } from '../../audio/AudioEngine'
import { PitchyEstimator } from '../../audio/pitch/pitchyEstimator'
import { MedianSmoother } from '../../audio/pitch/pitchSmoothing'
import { RmsSmoothed } from '../../audio/volume/rms'

export interface VoiceSample {
  readonly t: number
  readonly hz: number | null
  readonly vol: number
}

/** Subscribes to the engine frames and emits one smoothed voice sample per frame. */
export function createPitchFeed(
  engine: Pick<AudioEngine, 'onFrame' | 'getSampleRate'>,
  onSample: (s: VoiceSample) => void,
  now: () => number = () => performance.now()
): () => void {
  const estimator = new PitchyEstimator()
  const smoother = new MedianSmoother(5, 0.85)
  const rms = new RmsSmoothed()

  const unsub = engine.onFrame((frame) => {
    const raw = estimator.estimate(frame, engine.getSampleRate())
    const hz = smoother.push(raw.hz ?? 0, raw.clarity)
    const vol = rms.update(frame)
    onSample({ t: now(), hz, vol })
  })

  return () => {
    unsub()
    smoother.reset()
  }
}
