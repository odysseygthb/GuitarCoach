import { PracticePage, StartPage } from '@/components/pages'
import { useVideoFile } from '@/hooks/useVideoFile'

export function App() {
  const { video, error, selectFile } = useVideoFile()

  if (!video) return <StartPage error={error} onSelectFile={selectFile} />

  return (
    // Ключ скидає стан програвача, коли відкрито інше відео.
    <PracticePage key={video.url} video={video} fileError={error} onSelectFile={selectFile} />
  )
}
