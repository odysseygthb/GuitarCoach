export const MIN_BPM = 30
export const MAX_BPM = 300

/** Рівномірна сітка долей: темп і час першої долі в секундах від початку запису. */
export interface BeatGrid {
  bpm: number
  offset: number
}

export interface Beat {
  /** Номер відносно першої долі: 0 для неї самої, від'ємний для затакту. */
  index: number
  time: number
}

/** Запас на похибку округлення, щоб не загубити долю на межі проміжку. */
const EPSILON = 1e-6

/** Тривалість долі в секундах. */
export function beatInterval(bpm: number): number {
  return 60 / bpm
}

/** Долі в проміжку від `start` до `end` включно. Сітка тягнеться в обидва боки від першої долі. */
export function beatsBetween({ bpm, offset }: BeatGrid, start: number, end: number): Beat[] {
  const interval = beatInterval(bpm)
  const first = Math.ceil((start - offset) / interval - EPSILON)
  const last = Math.floor((end - offset) / interval + EPSILON)
  return Array.from({ length: Math.max(0, last - first + 1) }, (_, position) => {
    const index = first + position
    // Множення, а не додавання: похибка не накопичується в довгих записах.
    return { index, time: offset + index * interval }
  })
}
