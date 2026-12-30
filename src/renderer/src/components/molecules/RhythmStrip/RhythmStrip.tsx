import { type BeatGrid, beatsBetween } from '@core/rhythm/beatGrid'
import { StripMark, Text } from '@/components/atoms'
import styles from './RhythmStrip.module.css'

/** Скільки секунд видно з кожного боку від поточної позиції. */
const RADIUS = 2

interface RhythmStripProps {
  currentTime: number
  duration: number
  onsets: readonly number[]
  grid: BeatGrid | null
}

/** Наближений фрагмент запису: атаки нот і долі навколо поточної позиції. */
export function RhythmStrip({ currentTime, duration, onsets, grid }: RhythmStripProps) {
  const start = Math.max(0, currentTime - RADIUS)
  const end = Math.min(duration, currentTime + RADIUS)
  const toPosition = (time: number) => (time - currentTime + RADIUS) / (2 * RADIUS)

  const beats = grid ? beatsBetween(grid, start, end) : []
  const visibleOnsets = onsets.filter((time) => time >= start && time <= end)

  return (
    <div>
      <div
        className={styles.strip}
        role="img"
        aria-label="Атаки нот і долі поруч із поточною позицією"
      >
        {beats.map(({ index, time }) => (
          <StripMark
            key={`beat-${index}`}
            kind={index === 0 ? 'firstBeat' : 'beat'}
            position={toPosition(time)}
          />
        ))}
        <StripMark kind="playhead" position={0.5} />
        {visibleOnsets.map((time) => (
          <StripMark key={`onset-${time}`} kind="onset" position={toPosition(time)} />
        ))}
      </div>
      <Text small muted>
        {grid
          ? 'Кружки: атаки нот. Лінії: долі, товста лінія: перша доля.'
          : 'Кружки: атаки нот. Введіть темп, щоб побачити долі.'}
      </Text>
    </div>
  )
}
