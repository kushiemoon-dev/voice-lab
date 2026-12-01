import type { MicError } from '../lib/errors'

type MicStatus = 'idle' | 'requesting' | 'granted' | 'error'
export type Screen = 'landing' | 'tool'

export interface AppState {
  readonly micStatus: MicStatus
  readonly micError: MicError | null
  readonly sampleRate: number
  readonly screen: Screen
}

export const initialState: AppState = {
  micStatus: 'idle',
  micError: null,
  sampleRate: 48000,
  screen: 'landing',
}
