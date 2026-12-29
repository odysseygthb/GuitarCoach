import { useEffect, useState } from 'react'
import type { AudioTrack } from '@core/audio/audioTrack'

export type OnsetDetection = { onsets: number[] } | { error: 'failed' }

/** Атаки нот доріжки; `null`, поки доріжки немає або триває аналіз. */
export function useOnsets(track: AudioTrack | null): OnsetDetection | null {
  const [result, setResult] = useState<{ track: AudioTrack; detection: OnsetDetection } | null>(
    null,
  )

  useEffect(() => {
    if (!track) return
    const worker = new Worker(new URL('../lib/onsets.worker.ts', import.meta.url), {
      type: 'module',
    })
    const finish = (detection: OnsetDetection) => {
      setResult({ track, detection })
      worker.terminate()
    }
    worker.onmessage = ({ data }: MessageEvent<number[]>) => finish({ onsets: data })
    worker.onerror = () => finish({ error: 'failed' })
    worker.postMessage(track)
    return () => worker.terminate()
  }, [track])

  return track && result?.track === track ? result.detection : null
}
