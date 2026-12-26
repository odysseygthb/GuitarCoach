import { useId } from 'react'
import { formatPlaybackRate } from '@core/format/number'
import { PLAYBACK_RATES, type PlaybackRate } from '@core/video/playbackRates'
import styles from './PlaybackRateControl.module.css'

interface PlaybackRateControlProps {
  value: PlaybackRate
  onChange: (rate: PlaybackRate) => void
}

export function PlaybackRateControl({ value, onChange }: PlaybackRateControlProps) {
  const name = useId()

  return (
    <fieldset className={styles.group}>
      <legend className={styles.legend}>Швидкість</legend>
      {PLAYBACK_RATES.map((rate) => (
        <label key={rate} className={styles.option}>
          <input
            type="radio"
            className={styles.input}
            name={name}
            checked={rate === value}
            onChange={() => onChange(rate)}
          />
          {formatPlaybackRate(rate)}
        </label>
      ))}
    </fieldset>
  )
}
