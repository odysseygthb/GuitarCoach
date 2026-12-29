import { type AudioTrack, isSilent, peakLevel } from './audioTrack'
import { createMagnitudeSpectrum } from './fft'

/** 46 мс за частоти 22,05 кГц: досить, щоб розрізнити сусідні ноти низьких струн. */
const FRAME_SIZE = 1024

/** Крок між кадрами: 5,8 мс за частоти 22,05 кГц. */
const HOP_SIZE = 128

/** Порівнюємо кадри на відстані 17 мс: атака за один крок наростає лише частково. */
const FRAME_LAG = 3

/** Стискання гучності: тихі ноти після гучних лишаються помітними. */
const COMPRESSION = 100

/** Крива «новизни» звуку: піки відповідають моментам, коли з'являється нова енергія. */
export interface NoveltyCurve {
  values: Float32Array
  /** Час значення з номером `index` у секундах: `offset + index * step`. */
  offset: number
  step: number
}

/**
 * Spectral flux: наскільки зросла енергія частот порівняно з попереднім кадром.
 * Згасання нот не враховується, а вібрато й підтяжки приглушує максимум
 * сусідніх частот попереднього кадру (метод SuperFlux).
 */
export function spectralFlux({ samples, sampleRate }: AudioTrack): NoveltyCurve {
  const frameCount = Math.max(0, Math.floor((samples.length - FRAME_SIZE) / HOP_SIZE) + 1)
  const values = new Float32Array(frameCount)
  const curve = { values, offset: FRAME_SIZE / 2 / sampleRate, step: HOP_SIZE / sampleRate }

  const peak = peakLevel(samples)
  if (isSilent(peak)) return curve

  // Синусоїда на повній гучності дає амплітуду 1, тож рівень запису не впливає на поріг.
  const window = hannWindow(FRAME_SIZE)
  const gain = 4 / FRAME_SIZE / peak
  const spectrum = createMagnitudeSpectrum(FRAME_SIZE)
  const binCount = FRAME_SIZE / 2 + 1
  const frame = new Float32Array(FRAME_SIZE)
  // Кільце останніх кадрів: зберігати весь спектр довгого відео задорого.
  const history = Array.from({ length: FRAME_LAG + 1 }, () => new Float32Array(binCount))

  for (let index = 0; index < frameCount; index += 1) {
    const start = index * HOP_SIZE
    for (let position = 0; position < FRAME_SIZE; position += 1) {
      frame[position] = samples[start + position]! * window[position]! * gain
    }

    const magnitudes = spectrum(frame)
    const current = history[index % history.length]!
    for (let bin = 0; bin < binCount; bin += 1) {
      current[bin] = Math.log1p(COMPRESSION * magnitudes[bin]!)
    }

    if (index >= FRAME_LAG) {
      const previous = history[(index - FRAME_LAG) % history.length]!
      values[index] = positiveChange(previous, current)
    }
  }
  return curve
}

function positiveChange(previous: Float32Array, current: Float32Array): number {
  let sum = 0
  for (let bin = 1; bin < current.length - 1; bin += 1) {
    const reference = Math.max(previous[bin - 1]!, previous[bin]!, previous[bin + 1]!)
    sum += Math.max(0, current[bin]! - reference)
  }
  return sum / current.length
}

function hannWindow(size: number): Float32Array {
  return Float32Array.from(
    { length: size },
    (_, index) => 0.5 - 0.5 * Math.cos((2 * Math.PI * index) / size),
  )
}
