import { MAX_BPM, MIN_BPM } from '@core/rhythm/beatGrid'
import { Button, Card, Heading } from '@/components/atoms'
import { NumberField } from '@/components/molecules'

interface TempoSettingsProps {
  bpm: number | null
  offset: number
  currentTime: number
  duration: number
  /** `null` прибирає сітку. */
  onBpmChange: (bpm: number | null) => void
  /** `null` повертає першу долю до першої атаки. */
  onOffsetChange: (offset: number | null) => void
}

export function TempoSettings({
  bpm,
  offset,
  currentTime,
  duration,
  onBpmChange,
  onOffsetChange,
}: TempoSettingsProps) {
  return (
    <Card>
      <Heading level={2}>Темп</Heading>
      <NumberField
        label="Темп, BPM"
        hint={`Від ${MIN_BPM} до ${MAX_BPM}, можна дробовий`}
        value={bpm}
        min={MIN_BPM}
        max={MAX_BPM}
        step={1}
        onChange={onBpmChange}
      />
      <NumberField
        label="Перша доля, с"
        hint="Порожнє поле: час першої атаки"
        value={roundToMilliseconds(offset)}
        min={0}
        max={duration}
        step={0.01}
        onChange={onOffsetChange}
      />
      <Button onClick={() => onOffsetChange(currentTime)}>Перша доля тут</Button>
    </Card>
  )
}

function roundToMilliseconds(seconds: number): number {
  return Math.round(seconds * 1000) / 1000
}
