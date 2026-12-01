export const TAKE_DURATIONS_S = [30, 60, 120, 300] as const
export type TakeDuration = (typeof TAKE_DURATIONS_S)[number]
export const DEFAULT_TAKE_DURATION_S: TakeDuration = 30

// Shared budget across all takes of a session.
export const TOTAL_CAP_S = 300
// Below this many seconds left, the cap counts as reached.
export const MIN_REMAINING_S = 1

export interface Take {
  readonly n: number
  readonly samples: Float32Array
  readonly sampleRate: number
  readonly durationS: number
}

// Most recent take first.
export interface TakeList {
  readonly takes: readonly Take[]
  readonly nextN: number
}

export const emptyTakeList: TakeList = Object.freeze({ takes: Object.freeze([]), nextN: 1 })

export const addTake = (list: TakeList, samples: Float32Array, sampleRate: number): TakeList => {
  if (samples.length === 0) return list
  const take: Take = {
    n: list.nextN,
    samples,
    sampleRate,
    durationS: samples.length / sampleRate,
  }
  return { takes: [take, ...list.takes], nextN: list.nextN + 1 }
}

export const removeTake = (list: TakeList, n: number): TakeList => ({
  takes: list.takes.filter((t) => t.n !== n),
  nextN: list.nextN,
})

export const usedSeconds = (list: TakeList): number =>
  list.takes.reduce((sum, t) => sum + t.durationS, 0)

export const remainingSeconds = (list: TakeList, inProgressS = 0): number =>
  Math.max(0, TOTAL_CAP_S - usedSeconds(list) - inProgressS)

export const canRecord = (list: TakeList): boolean => remainingSeconds(list) >= MIN_REMAINING_S

export const nextTakeMaxSamples = (
  list: TakeList,
  choiceS: TakeDuration,
  sampleRate: number
): number => Math.floor(Math.min(choiceS, remainingSeconds(list)) * sampleRate)

export const formatClock = (seconds: number): string => {
  // A clock never runs backwards: negative or missing times show 0:00.
  const total = Number.isFinite(seconds) ? Math.max(0, Math.floor(seconds)) : 0
  const minutes = Math.floor(total / 60)
  const secs = total % 60
  return `${minutes}:${String(secs).padStart(2, '0')}`
}
