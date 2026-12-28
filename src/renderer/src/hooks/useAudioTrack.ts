import { useEffect, useState } from 'react'
import { type AudioExtraction, extractAudioTrack } from '@/lib/extractAudioTrack'

/** Звук вибраного відео; `null`, поки триває обробка. */
export function useAudioTrack(file: File): AudioExtraction | null {
  const [result, setResult] = useState<{ file: File; extraction: AudioExtraction } | null>(null)

  useEffect(() => {
    let isStale = false
    void extractAudioTrack(file).then((extraction) => {
      if (!isStale) setResult({ file, extraction })
    })
    return () => {
      isStale = true
    }
  }, [file])

  return result?.file === file ? result.extraction : null
}
