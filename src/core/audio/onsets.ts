import type { AudioTrack } from './audioTrack'
import { type NoveltyCurve, spectralFlux } from './spectralFlux'

/**
 * Найменший проміжок між атаками в секундах. Струни одного удару звучать
 * із різницею до 30 мс, а шістнадцяті за темпу 240 — через 62 мс.
 */
const MIN_INTERVAL = 0.05

/** Околиця в секундах з кожного боку, за якою оцінюємо рівень фону. */
const BACKGROUND_RADIUS = 0.25

const BACKGROUND_FACTOR = 1.3
const MIN_RISE = 0.025

/**
 * Час атак нот у секундах на шкалі часу відео, за зростанням.
 * Удар по кількох струнах вважається однією атакою.
 * Атаку в перші 40 мс запису виявити не можна: немає з чим порівняти.
 */
export function detectOnsets(track: AudioTrack): number[] {
  return pickPeaks(spectralFlux(track)).map((time) => time + track.startTime)
}

/** Локальні максимуми, що помітно вищі за фон навколо них. */
export function pickPeaks({ values, offset, step }: NoveltyCurve): number[] {
  const intervalRadius = Math.max(1, Math.round(MIN_INTERVAL / step))
  const backgroundRadius = Math.max(1, Math.round(BACKGROUND_RADIUS / step))
  const times: number[] = []

  values.forEach((value, index) => {
    if (value <= MIN_RISE || !isLocalMaximum(values, index, intervalRadius)) return
    const background = medianAround(values, index, backgroundRadius)
    if (value > background * BACKGROUND_FACTOR + MIN_RISE) times.push(offset + index * step)
  })
  return times
}

/** З однакових сусідніх значень максимумом є перше. */
function isLocalMaximum(values: Float32Array, index: number, radius: number): boolean {
  const value = values[index]!
  const end = Math.min(values.length - 1, index + radius)
  for (let other = Math.max(0, index - radius); other <= end; other += 1) {
    if (other < index ? values[other]! >= value : values[other]! > value) return false
  }
  return true
}

function medianAround(values: Float32Array, index: number, radius: number): number {
  const nearby = values.slice(Math.max(0, index - radius), index + radius + 1).sort()
  return nearby[Math.floor(nearby.length / 2)] ?? 0
}
