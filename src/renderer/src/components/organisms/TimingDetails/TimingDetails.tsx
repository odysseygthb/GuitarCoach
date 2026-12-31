import { useMemo } from 'react'
import { formatCount, formatMilliseconds, formatPercent } from '@core/format/number'
import type { BeatGrid } from '@core/rhythm/beatGrid'
import {
  measureTiming,
  type Subdivision,
  summarizeTiming,
  timingTolerance,
} from '@core/rhythm/timing'
import { Card, DetailList, Heading, Text } from '@/components/atoms'
import { DetailRow, SubdivisionControl } from '@/components/molecules'

/** Зсув, менший за 1 мс, після округлення не має напрямку. */
const MIN_BIAS = 0.0005

interface TimingDetailsProps {
  onsets: readonly number[]
  grid: BeatGrid
  subdivision: Subdivision
  onSubdivisionChange: (subdivision: Subdivision) => void
}

/** Наскільки точно атаки нот збігаються із сіткою долей. */
export function TimingDetails({
  onsets,
  grid,
  subdivision,
  onSubdivisionChange,
}: TimingDetailsProps) {
  const summary = useMemo(
    () => summarizeTiming(measureTiming(onsets, grid, subdivision)),
    [onsets, grid, subdivision],
  )
  if (!summary) return null

  const { counts, score, meanDeviation, bias } = summary
  const tolerance = timingTolerance(grid, subdivision)

  return (
    <Card>
      <Heading level={2}>Точність</Heading>
      <SubdivisionControl value={subdivision} onChange={onSubdivisionChange} />
      <DetailList>
        <DetailRow label="Оцінка" value={formatPercent(score)} />
        <DetailRow label="Вчасно" value={formatCount(counts.onTime)} />
        <DetailRow label="Рано" value={formatCount(counts.early)} />
        <DetailRow label="Пізно" value={formatCount(counts.late)} />
        <DetailRow label="Середнє відхилення" value={formatMilliseconds(meanDeviation)} />
        <DetailRow label="Загальний зсув" value={describeBias(bias)} />
      </DetailList>
      {Math.abs(bias) > tolerance && (
        <Text small>
          Більшість атак зміщена в один бік. Перевірте кількість нот на долю та час першої долі.
        </Text>
      )}
      <Text small muted>
        Оцінка: частка атак у межах ±{formatMilliseconds(tolerance)} від сітки. Вона правильна, лише
        коли темп і перша доля збігаються із записом.
      </Text>
    </Card>
  )
}

function describeBias(bias: number): string {
  if (Math.abs(bias) < MIN_BIAS) return 'немає'
  return `${formatMilliseconds(Math.abs(bias))} ${bias < 0 ? 'раніше' : 'пізніше'}`
}
