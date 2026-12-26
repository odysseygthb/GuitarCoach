import { useState } from 'react'
import { isVideoFile } from '@core/video/videoFile'

export interface SelectedVideo {
  file: File
  url: string
}

/** Вибраний файл і його blob-адреса. Файл не копіюється й не залишає комп'ютер. */
export function useVideoFile() {
  const [video, setVideo] = useState<SelectedVideo | null>(null)
  const [error, setError] = useState<string | null>(null)

  const selectFile = (file: File) => {
    if (!isVideoFile(file)) {
      setError(`Файл «${file.name}» не схожий на відео.`)
      return
    }
    if (video) URL.revokeObjectURL(video.url)
    setError(null)
    setVideo({ file, url: URL.createObjectURL(file) })
  }

  return { video, error, selectFile }
}
