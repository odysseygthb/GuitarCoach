import { describe, expect, it } from 'vitest'
import { createMagnitudeSpectrum } from './fft'

describe('createMagnitudeSpectrum', () => {
  it('збігається з прямим обчисленням за означенням', () => {
    const size = 16
    const frame = Float32Array.from({ length: size }, (_, index) => ((index * 7) % 5) - 2)
    const expected = Array.from({ length: size / 2 + 1 }, (_, bin) => {
      let real = 0
      let imaginary = 0
      frame.forEach((value, index) => {
        real += value * Math.cos((2 * Math.PI * bin * index) / size)
        imaginary -= value * Math.sin((2 * Math.PI * bin * index) / size)
      })
      return Math.hypot(real, imaginary)
    })

    const actual = createMagnitudeSpectrum(size)(frame)
    expect(actual).toHaveLength(expected.length)
    expected.forEach((value, bin) => expect(actual[bin]).toBeCloseTo(value, 4))
  })

  it('не залежить від попереднього кадру', () => {
    const spectrum = createMagnitudeSpectrum(8)
    spectrum(Float32Array.of(5, -3, 2, 8, 1, 0, 4, -7))
    expect([...spectrum(Float32Array.of(1, 0, 0, 0, 0, 0, 0, 0))]).toEqual([1, 1, 1, 1, 1])
  })

  it.each([0, 1, 12, 7.5])('відхиляє розмір %d', (size) => {
    expect(() => createMagnitudeSpectrum(size)).toThrow(RangeError)
  })
})
