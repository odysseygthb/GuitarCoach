import { formatTime } from '@core/format/time'
import { RangeInput, TimeCode } from '@/components/atoms'
import styles from './Timeline.module.css'

interface TimelineProps {
  currentTime: number
  duration: number
  disabled: boolean
  onSeek: (time: number) => void
}

export function Timeline({ currentTime, duration, disabled, onSeek }: TimelineProps) {
  return (
    <div className={styles.timeline}>
      <TimeCode seconds={currentTime} />
      <RangeInput
        aria-label="Позиція відео"
        aria-valuetext={formatTime(currentTime)}
        min={0}
        max={duration}
        step={0.001}
        value={currentTime}
        disabled={disabled}
        onValueChange={onSeek}
      />
      <TimeCode seconds={duration} />
    </div>
  )
}
