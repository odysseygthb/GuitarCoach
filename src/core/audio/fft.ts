/** Обчислює амплітуди спектра дійсного сигналу. Повертає спільний буфер: копіюйте, якщо треба зберегти. */
export type MagnitudeSpectrum = (frame: Float32Array) => Float32Array

/**
 * Готує швидке перетворення Фур'є (radix-2) для кадрів довжиною `size`.
 * Результат має `size / 2 + 1` значень: від нульової частоти до половини частоти дискретизації.
 */
export function createMagnitudeSpectrum(size: number): MagnitudeSpectrum {
  if (size < 2 || !Number.isInteger(Math.log2(size))) {
    throw new RangeError('Розмір кадру має бути степенем двійки.')
  }

  const reversed = bitReversedIndices(size)
  const cosines = Float64Array.from({ length: size / 2 }, (_, k) =>
    Math.cos((2 * Math.PI * k) / size),
  )
  const sines = Float64Array.from({ length: size / 2 }, (_, k) =>
    Math.sin((2 * Math.PI * k) / size),
  )
  const real = new Float64Array(size)
  const imaginary = new Float64Array(size)
  const magnitudes = new Float32Array(size / 2 + 1)

  return (frame) => {
    for (let index = 0; index < size; index += 1) real[index] = frame[reversed[index]!] ?? 0
    imaginary.fill(0)

    for (let half = 1; half < size; half *= 2) {
      const twiddleStep = size / (half * 2)
      for (let start = 0; start < size; start += half * 2) {
        for (let offset = 0; offset < half; offset += 1) {
          const even = start + offset
          const odd = even + half
          const cosine = cosines[offset * twiddleStep]!
          const sine = sines[offset * twiddleStep]!
          const oddReal = real[odd]! * cosine + imaginary[odd]! * sine
          const oddImaginary = imaginary[odd]! * cosine - real[odd]! * sine
          real[odd] = real[even]! - oddReal
          imaginary[odd] = imaginary[even]! - oddImaginary
          real[even]! += oddReal
          imaginary[even]! += oddImaginary
        }
      }
    }

    for (let bin = 0; bin < magnitudes.length; bin += 1) {
      magnitudes[bin] = Math.sqrt(real[bin]! ** 2 + imaginary[bin]! ** 2)
    }
    return magnitudes
  }
}

function bitReversedIndices(size: number): Uint32Array {
  const indices = new Uint32Array(size)
  for (let index = 1; index < size; index += 1) {
    indices[index] = (indices[index >> 1]! >> 1) | (index & 1 ? size >> 1 : 0)
  }
  return indices
}
