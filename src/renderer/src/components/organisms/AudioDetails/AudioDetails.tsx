import { useMemo } from 'react'
import { type AudioTrack, audioDuration, isSilent, peakLevel } from '@core/audio/audioTrack'
import { formatDecibels, formatMilliseconds } from '@core/format/number'
import { formatTime } from '@core/format/time'
import { Card, DetailList, Heading, Text } from '@/components/atoms'
import { DetailRow } from '@/components/molecules'
import type { AudioError, AudioExtraction } from '@/lib/extractAudioTrack'

const AUDIO_ERRORS: Record<AudioError, string> = {
  'too-large': 'Файл більший за 1,9 ГБ, тому звук не вдасться проаналізувати. Обріжте відео.',
  unreadable: 'Не вдалося прочитати файл. Можливо, його переміщено або бракує пам’яті.',
  undecodable: 'У файлі немає звуку або його кодек не підтримується.',
}

/** Коротша пауза перед звуком непомітна й лише відволікала б. */
const MIN_SHOWN_DELAY = 0.001

/** `null` означає, що звук ще обробляється. */
export function AudioDetails({ extraction }: { extraction: AudioExtraction | null }) {
  return (
    <Card>
      <Heading level={2}>Звук</Heading>
      <div role="status">
        {extraction === null ? (
          <Text small muted>
            Готуємо звук до аналізу…
          </Text>
        ) : 'error' in extraction ? (
          <Text small>{AUDIO_ERRORS[extraction.error]}</Text>
        ) : (
          <TrackSummary track={extraction.track} />
        )}
      </div>
    </Card>
  )
}

function TrackSummary({ track }: { track: AudioTrack }) {
  const peak = useMemo(() => peakLevel(track.samples), [track])

  if (isSilent(peak)) return <Text small>Доріжка беззвучна: ритм оцінити не вдасться.</Text>

  return (
    <DetailList>
      <DetailRow label="Тривалість" value={formatTime(audioDuration(track))} />
      {track.startTime >= MIN_SHOWN_DELAY && (
        <DetailRow label="Пізніше за відео на" value={formatMilliseconds(track.startTime)} />
      )}
      <DetailRow label="Піковий рівень" value={formatDecibels(peak)} />
    </DetailList>
  )
}
