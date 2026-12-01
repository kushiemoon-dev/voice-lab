export type Rgb = readonly [number, number, number]

const BLACK: Rgb = [0, 0, 0]

const fromHex = (hex: string): Rgb | null => {
  const full =
    hex.length === 3
      ? hex
          .split('')
          .map((c) => c + c)
          .join('')
      : hex
  if (!/^[0-9a-f]{6}$/i.test(full)) return null
  const channel = (i: number): number => parseInt(full.slice(i, i + 2), 16)
  return [channel(0), channel(2), channel(4)]
}

const fromFunction = (color: string): Rgb | null => {
  const match = /^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)/i.exec(color)
  if (!match) return null
  return [Number(match[1]), Number(match[2]), Number(match[3])]
}

/** Reads a token colour (hex or rgb/rgba) as RGB channels; alpha is dropped. */
export function parseRgb(color: string): Rgb {
  const value = color.trim()
  const parsed = value.startsWith('#') ? fromHex(value.slice(1)) : fromFunction(value)
  return parsed ?? BLACK
}

export function mixRgb(a: Rgb, b: Rgb, t: number): Rgb {
  return [
    Math.round(a[0] + (b[0] - a[0]) * t),
    Math.round(a[1] + (b[1] - a[1]) * t),
    Math.round(a[2] + (b[2] - a[2]) * t),
  ]
}
