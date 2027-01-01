import { formatPlaybackRate } from '@core/format/number'
import { PLAYBACK_RATES, type PlaybackRate } from '@core/video/playbackRates'
import { SegmentedControl } from '../SegmentedControl/SegmentedControl'

interface PlaybackRateControlProps {
  value: PlaybackRate
  onChange: (rate: PlaybackRate) => void
}

export function PlaybackRateControl({ value, onChange }: PlaybackRateControlProps) {
  return (
    <SegmentedControl
      label="Швидкість"
      options={PLAYBACK_RATES}
      value={value}
      format={formatPlaybackRate}
      onChange={onChange}
    />
  )
}
