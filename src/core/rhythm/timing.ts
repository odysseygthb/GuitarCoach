import { type BeatGrid, beatInterval } from './beatGrid'

/** На скільки рівних нот ділиться доля: чверті, восьмі, тріолі, шістнадцяті. */
export const SUBDIVISIONS = [1, 2, 3, 4] as const

export type Subdivision = (typeof SUBDIVISIONS)[number]

export const DEFAULT_SUBDIVISION: Subdivision = 2

/** Відхилення в секундах, яке ще вважаємо влучним. Похибка визначення атак — до 12 мс. */
const MAX_TOLERANCE = 0.03

/**
 * Найбільша частка кроку сітки, яку може займати допуск з одного боку.
 * Без цієї межі на дрібній сітці влучною була б майже кожна випадкова атака.
 */
const MAX_TOLERANCE_SHARE = 0.25

/** Запас на похибку округлення на межі допуску. */
const EPSILON = 1e-6

export type TimingVerdict = 'early' | 'onTime' | 'late'

export interface OnsetTiming {
  time: number
  /** Секунди від найближчої позначки сітки: від'ємні, коли атака зарано. */
  deviation: number
  verdict: TimingVerdict
}

export interface TimingSummary {
  counts: Record<TimingVerdict, number>
  /** Оцінка: цілий відсоток атак, зіграних вчасно. 100 лише тоді, коли вчасні всі. */
  score: number
  /** Середнє відхилення без урахування напрямку, у секундах. */
  meanDeviation: number
  /** Медіана відхилень зі знаком: загальна схильність поспішати або запізнюватися. */
  bias: number
}

function gridStep({ bpm }: BeatGrid, subdivision: Subdivision): number {
  return beatInterval(bpm) / subdivision
}

/** Допуск у секундах для вибраної сітки. */
export function timingTolerance(grid: BeatGrid, subdivision: Subdivision): number {
  return Math.min(MAX_TOLERANCE, gridStep(grid, subdivision) * MAX_TOLERANCE_SHARE)
}

/** Порівнює кожну атаку з найближчою позначкою сітки, поділеної на `subdivision`. */
export function measureTiming(
  onsets: readonly number[],
  grid: BeatGrid,
  subdivision: Subdivision,
): OnsetTiming[] {
  const step = gridStep(grid, subdivision)
  const tolerance = timingTolerance(grid, subdivision) + EPSILON

  return onsets.map((time) => {
    const nearest = grid.offset + Math.round((time - grid.offset) / step) * step
    const deviation = time - nearest
    const verdict = Math.abs(deviation) <= tolerance ? 'onTime' : deviation < 0 ? 'early' : 'late'
    return { time, deviation, verdict }
  })
}

/** Підсумок за всіма атаками; `null`, коли оцінювати нічого. */
export function summarizeTiming(timings: readonly OnsetTiming[]): TimingSummary | null {
  if (timings.length === 0) return null

  const counts: TimingSummary['counts'] = { early: 0, onTime: 0, late: 0 }
  let total = 0
  for (const { verdict, deviation } of timings) {
    counts[verdict] += 1
    total += Math.abs(deviation)
  }

  return {
    counts,
    score: Math.floor((100 * counts.onTime) / timings.length),
    meanDeviation: total / timings.length,
    bias: median(timings.map(({ deviation }) => deviation)),
  }
}

/** Масив не порожній. */
function median(values: readonly number[]): number {
  const sorted = values.toSorted((a, b) => a - b)
  const middle = Math.floor(sorted.length / 2)
  return sorted.length % 2 === 1 ? sorted[middle]! : (sorted[middle - 1]! + sorted[middle]!) / 2
}
