export type ShortcutAction = 'record' | 'next' | 'prev' | 'escape'

const isField = (target: EventTarget | null): boolean =>
  target instanceof Element && target.closest('input, select, textarea, [contenteditable]') !== null

/** Maps a keydown to a session action, or null when it is not one of ours. */
export function shortcutFor(e: KeyboardEvent, laboOpen: boolean): ShortcutAction | null {
  if (e.ctrlKey || e.metaKey || e.altKey) return null
  if (isField(e.target)) return null
  switch (e.key) {
    case 'r':
    case 'R':
      return e.repeat ? null : 'record'
    case 'ArrowLeft':
      return laboOpen ? null : 'prev'
    case 'ArrowRight':
      return laboOpen ? null : 'next'
    case 'Escape':
      return 'escape'
    default:
      return null
  }
}
