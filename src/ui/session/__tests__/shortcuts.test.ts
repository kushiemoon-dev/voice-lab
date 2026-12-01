import { describe, it, expect } from 'vitest'
import { shortcutFor } from '../shortcuts'

const key = (k: string, o: Partial<KeyboardEventInit> = {}, target: Element = document.body) => {
  const e = new KeyboardEvent('keydown', { key: k, ...o })
  Object.defineProperty(e, 'target', { value: target })
  return e
}

const editable = (): Element => {
  const div = document.createElement('div')
  div.setAttribute('contenteditable', 'true')
  return div
}

describe('shortcutFor', () => {
  it.each([
    [key('r'), false, 'record'],
    [key('R'), false, 'record'],
    [key('r', { ctrlKey: true }), false, null],
    [key('r', { metaKey: true }), false, null],
    [key('r', { altKey: true }), false, null],
    [key('r', { repeat: true }), false, null],
    [key('ArrowRight'), false, 'next'],
    [key('ArrowLeft'), false, 'prev'],
    [key('ArrowRight'), true, null],
    [key('ArrowLeft'), true, null],
    [key('Escape'), true, 'escape'],
    [key('x'), false, null],
    [key('r', {}, document.createElement('select')), false, null],
    [key('ArrowLeft', {}, document.createElement('input')), false, null],
    [key('r', {}, document.createElement('textarea')), false, null],
    [key('r', {}, editable()), false, null],
  ])('%#', (e, labo, expected) => expect(shortcutFor(e, labo)).toBe(expected))
})
