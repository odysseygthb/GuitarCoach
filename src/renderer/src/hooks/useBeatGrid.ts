import { useMemo, useState } from 'react'
import type { BeatGrid } from '@core/rhythm/beatGrid'
import { DEFAULT_SUBDIVISION, type Subdivision } from '@core/rhythm/timing'

/**
 * Темп і перша доля, задані вручну. Поки першу долю не змінено, нею є перша атака.
 * `grid` дорівнює `null`, доки темп не введено.
 */
export function useBeatGrid(firstOnset: number) {
  const [bpm, setBpm] = useState<number | null>(null)
  const [customOffset, setOffset] = useState<number | null>(null)
  const [subdivision, setSubdivision] = useState<Subdivision>(DEFAULT_SUBDIVISION)

  const offset = customOffset ?? firstOnset
  // Сторінка оновлюється з кожним кадром відео, а оцінка залежить лише від сітки.
  const grid = useMemo<BeatGrid | null>(
    () => (bpm === null ? null : { bpm, offset }),
    [bpm, offset],
  )
  return { bpm, offset, grid, subdivision, setBpm, setOffset, setSubdivision }
}
