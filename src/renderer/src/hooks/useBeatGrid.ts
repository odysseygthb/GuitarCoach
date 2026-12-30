import { useState } from 'react'
import type { BeatGrid } from '@core/rhythm/beatGrid'

/**
 * Темп і перша доля, задані вручну. Поки першу долю не змінено, нею є перша атака.
 * `grid` дорівнює `null`, доки темп не введено.
 */
export function useBeatGrid(firstOnset: number) {
  const [bpm, setBpm] = useState<number | null>(null)
  const [customOffset, setOffset] = useState<number | null>(null)

  const offset = customOffset ?? firstOnset
  const grid: BeatGrid | null = bpm === null ? null : { bpm, offset }
  return { bpm, offset, grid, setBpm, setOffset }
}
