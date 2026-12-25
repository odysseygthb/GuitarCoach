/** Поки частоту не виміряно, вважаємо її типовою для телефонів. */
export const DEFAULT_FRAME_RATE = 30

const STANDARD_FRAME_RATES = [24000 / 1001, 24, 25, 30000 / 1001, 30, 50, 60000 / 1001, 60]

const MIN_INTERVALS = 12
const MAX_FRAME_INTERVAL = 0.2
const SNAP_TOLERANCE = 0.02

/**
 * Оцінює частоту кадрів за часом послідовно показаних кадрів.
 * Медіана відкидає поодинокі пропуски, середнє біля неї згладжує округлення.
 * Повертає `null`, коли даних замало.
 */
export function estimateFrameRate(frameTimes: readonly number[]): number | null {
  const intervals = frameTimes
    .slice(1)
    .map((time, index) => time - (frameTimes[index] ?? time))
    // Від'ємні та великі інтервали означають перемотування, а не сусідні кадри.
    .filter((interval) => interval > 0 && interval < MAX_FRAME_INTERVAL)
    .sort((a, b) => a - b)

  const median = intervals[Math.floor(intervals.length / 2)]
  if (median === undefined || intervals.length < MIN_INTERVALS) return null

  const typical = intervals.filter((interval) => Math.abs(interval - median) < median * 0.2)
  const mean = typical.reduce((sum, interval) => sum + interval, 0) / typical.length
  return snapToStandard(1 / mean)
}

function snapToStandard(frameRate: number): number {
  const nearest = STANDARD_FRAME_RATES.reduce((best, candidate) =>
    Math.abs(candidate - frameRate) < Math.abs(best - frameRate) ? candidate : best,
  )
  return Math.abs(nearest - frameRate) / nearest < SNAP_TOLERANCE ? nearest : frameRate
}
