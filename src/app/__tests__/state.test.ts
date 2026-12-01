import { describe, it, expect } from 'vitest'
import { initialState } from '../state'

describe('initialState', () => {
  it('mic starts idle', () => expect(initialState.micStatus).toBe('idle'))
  it('mic error starts null', () => expect(initialState.micError).toBeNull())
  it('holds no active mode, the session replaces the five modes', () =>
    expect(Object.keys(initialState)).not.toContain('activeMode'))
  it('screen starts on landing', () => expect(initialState.screen).toBe('landing'))
  it('sample rate is a positive number', () => expect(initialState.sampleRate).toBeGreaterThan(0))
})
