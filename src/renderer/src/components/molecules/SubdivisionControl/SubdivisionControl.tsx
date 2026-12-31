import { type Subdivision, SUBDIVISIONS } from '@core/rhythm/timing'
import { Text } from '@/components/atoms'
import { SegmentedControl } from '../SegmentedControl/SegmentedControl'

const NOTE_NAMES: Record<Subdivision, string> = {
  1: 'чверті',
  2: 'восьмі',
  3: 'тріолі',
  4: 'шістнадцяті',
}

interface SubdivisionControlProps {
  value: Subdivision
  onChange: (subdivision: Subdivision) => void
}

export function SubdivisionControl({ value, onChange }: SubdivisionControlProps) {
  return (
    <div>
      <SegmentedControl
        label="Нот на долю"
        options={SUBDIVISIONS}
        value={value}
        format={String}
        onChange={onChange}
      />
      <Text small muted>
        Найдрібніші ноти у вправі: {NOTE_NAMES[value]}
      </Text>
    </div>
  )
}
