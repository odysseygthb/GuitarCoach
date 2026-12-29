import type { AudioTrack } from '@core/audio/audioTrack'
import { detectOnsets } from '@core/audio/onsets'

// Кілька хвилин звуку аналізуються секунди, тому робота йде поза потоком інтерфейсу.
self.onmessage = ({ data }: MessageEvent<AudioTrack>) => {
  self.postMessage(detectOnsets(data))
}
