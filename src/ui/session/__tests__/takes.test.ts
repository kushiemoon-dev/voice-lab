import { describe, it, expect } from 'vitest'
import {
  addTake,
  removeTake,
  usedSeconds,
  remainingSeconds,
  canRecord,
  nextTakeMaxSamples,
  formatClock,
  emptyTakeList,
  TAKE_DURATIONS_S,
  DEFAULT_TAKE_DURATION_S,
  TOTAL_CAP_S,
  MIN_REMAINING_S,
} from '../takes'

const s = (secs: number, sr = 1000) => new Float32Array(secs * sr)

describe('take constants', () => {
  it('exposes the durations, default, cap and minimum remaining', () => {
    expect(TAKE_DURATIONS_S).toEqual([30, 60, 120, 300])
    expect(DEFAULT_TAKE_DURATION_S).toBe(30)
    expect(TOTAL_CAP_S).toBe(300)
    expect(MIN_REMAINING_S).toBe(1)
  })
})

describe('addTake and removeTake', () => {
  it('adds newest first with monotonic numbering', () => {
    let l = addTake(addTake(emptyTakeList, s(5), 1000), s(3), 1000)
    expect(l.takes.map((t) => t.n)).toEqual([2, 1])
    l = addTake(removeTake(l, 2), s(1), 1000)
    expect(l.takes.map((t) => t.n)).toEqual([3, 1])
  })

  it('ignores empty recordings', () => {
    expect(addTake(emptyTakeList, new Float32Array(0), 1000)).toBe(emptyTakeList)
  })

  it('does not mutate the input list', () => {
    const l = addTake(emptyTakeList, s(2), 1000)
    removeTake(l, 1)
    expect(l.takes).toHaveLength(1)
  })
})

describe('budget', () => {
  it('computes used, remaining and next take maximum samples', () => {
    const l = addTake(addTake(emptyTakeList, s(100), 1000), s(50), 1000)
    expect(usedSeconds(l)).toBe(150)
    expect(remainingSeconds(l)).toBe(150)
    expect(remainingSeconds(l, 20)).toBe(130)
    expect(nextTakeMaxSamples(l, 300, 48000)).toBe(7_200_000)
    expect(nextTakeMaxSamples(l, 30, 48000)).toBe(1_440_000)
  })

  it('treats the cap as reached under one second left', () => {
    expect(canRecord(addTake(emptyTakeList, s(299.5), 1000))).toBe(false)
    expect(canRecord(addTake(emptyTakeList, s(299), 1000))).toBe(true)
    expect(remainingSeconds(addTake(emptyTakeList, s(300), 1000))).toBe(0)
  })
})

describe('formatClock', () => {
  it('formats m:ss with truncated seconds', () => {
    expect(formatClock(8.9)).toBe('0:08')
    expect(formatClock(252)).toBe('4:12')
    expect(formatClock(300)).toBe('5:00')
  })

  it('shows 0:00 for a negative or missing time', () => {
    expect(formatClock(-3)).toBe('0:00')
    expect(formatClock(Number.NaN)).toBe('0:00')
  })

  it('shares an empty list nobody can change', () => {
    expect(Object.isFrozen(emptyTakeList)).toBe(true)
    expect(Object.isFrozen(emptyTakeList.takes)).toBe(true)
  })
})
