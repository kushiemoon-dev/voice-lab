import type { Store } from '../../app/store'
import { REF_DEFAULT_HZ } from './targetZone'

export type MobilePanel = 'phrase' | 'ref' | 'takes'

export interface SessionState {
  readonly refHz: number
  readonly zoneVisible: boolean
  readonly recording: boolean
  readonly mobilePanel: MobilePanel
  readonly laboOpen: boolean
}

export const initialSessionState: SessionState = {
  refHz: REF_DEFAULT_HZ,
  zoneVisible: true,
  recording: false,
  mobilePanel: 'phrase',
  laboOpen: false,
}

export type SessionStore = Store<SessionState>
