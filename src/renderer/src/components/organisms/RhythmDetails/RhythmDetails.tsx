import { formatCount } from '@core/format/number'
import { formatTime } from '@core/format/time'
import { Card, DetailList, Heading, Text } from '@/components/atoms'
import { DetailRow } from '@/components/molecules'
import type { OnsetDetection } from '@/hooks/useOnsets'

/** `null` означає, що пошук атак ще триває. */
export function RhythmDetails({ detection }: { detection: OnsetDetection | null }) {
  return (
    <Card>
      <Heading level={2}>Ритм</Heading>
      <div role="status">
        {detection === null ? (
          <Text small muted>
            Шукаємо атаки нот…
          </Text>
        ) : 'error' in detection ? (
          <Text small>Не вдалося проаналізувати ритм. Відкрийте відео ще раз.</Text>
        ) : (
          <OnsetSummary onsets={detection.onsets} />
        )}
      </div>
    </Card>
  )
}

function OnsetSummary({ onsets }: { onsets: number[] }) {
  const [first] = onsets
  if (first === undefined) return <Text small>Атак нот не знайдено.</Text>

  return (
    <DetailList>
      <DetailRow label="Атак нот" value={formatCount(onsets.length)} />
      <DetailRow label="Перша атака" value={formatTime(first)} />
    </DetailList>
  )
}
