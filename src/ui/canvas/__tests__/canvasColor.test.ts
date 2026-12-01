import { describe, it, expect } from 'vitest'
import { parseRgb, mixRgb } from '../canvasColor'

describe('parseRgb', () => {
  it('reads long and short hex', () => {
    expect(parseRgb('#c81d5f')).toEqual([200, 29, 95])
    expect(parseRgb('#fff')).toEqual([255, 255, 255])
  })

  it('reads rgb and rgba functions, ignoring alpha', () => {
    expect(parseRgb('rgba(27, 20, 70, .13)')).toEqual([27, 20, 70])
    expect(parseRgb('rgb(1,2,3)')).toEqual([1, 2, 3])
  })

  it('falls back to black on anything else', () => {
    expect(parseRgb('')).toEqual([0, 0, 0])
    expect(parseRgb('tomato')).toEqual([0, 0, 0])
  })
})

describe('mixRgb', () => {
  it('interpolates between two colours', () => {
    expect(mixRgb([0, 0, 0], [200, 100, 50], 0)).toEqual([0, 0, 0])
    expect(mixRgb([0, 0, 0], [200, 100, 50], 0.5)).toEqual([100, 50, 25])
    expect(mixRgb([0, 0, 0], [200, 100, 50], 1)).toEqual([200, 100, 50])
  })
})
