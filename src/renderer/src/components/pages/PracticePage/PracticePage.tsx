import { Alert, FilePicker } from '@/components/molecules'
import {
  AudioDetails,
  RhythmDetails,
  ShortcutsPanel,
  VideoDetails,
  VideoPlayer,
} from '@/components/organisms'
import { WorkspaceTemplate } from '@/components/templates'
import { useAudioTrack } from '@/hooks/useAudioTrack'
import { useOnsets } from '@/hooks/useOnsets'
import { usePlayerShortcuts } from '@/hooks/usePlayerShortcuts'
import type { SelectedVideo } from '@/hooks/useVideoFile'
import { useVideoPlayer, type VideoError } from '@/hooks/useVideoPlayer'

const VIDEO_ERRORS: Record<VideoError, string> = {
  unsupported: 'Не вдалося відтворити відео. Спробуйте файл MP4 з кодеком H.264.',
  'no-video-track':
    'У файлі немає зображення, яке можна показати. Спробуйте файл MP4 з кодеком H.264.',
}

interface PracticePageProps {
  video: SelectedVideo
  fileError: string | null
  onSelectFile: (file: File) => void
}

export function PracticePage({ video, fileError, onSelectFile }: PracticePageProps) {
  const {
    videoRef,
    videoEvents,
    metadata,
    error,
    isPlaying,
    currentTime,
    playbackRate,
    frameRate,
    isFrameRateMeasured,
    seek,
    togglePlay,
    step,
    setPlaybackRate,
  } = useVideoPlayer()
  const audio = useAudioTrack(video.file)
  const track = audio && 'track' in audio ? audio.track : null
  const onsetDetection = useOnsets(track)

  usePlayerShortcuts({ onTogglePlay: togglePlay, onStep: step })

  const errorMessage = fileError ?? (error && VIDEO_ERRORS[error])

  return (
    <WorkspaceTemplate
      actions={<FilePicker label="Відкрити інше відео" onSelect={onSelectFile} />}
      notice={errorMessage && <Alert>{errorMessage}</Alert>}
      sidebar={
        <>
          <VideoDetails
            file={video.file}
            metadata={metadata}
            frameRate={frameRate}
            isFrameRateMeasured={isFrameRateMeasured}
          />
          <AudioDetails extraction={audio} />
          {track && <RhythmDetails detection={onsetDetection} />}
          <ShortcutsPanel />
        </>
      }
    >
      <VideoPlayer
        src={video.url}
        videoRef={videoRef}
        videoEvents={videoEvents}
        duration={metadata?.duration ?? 0}
        currentTime={currentTime}
        isPlaying={isPlaying}
        isReady={metadata !== null && error === null}
        playbackRate={playbackRate}
        onSeek={seek}
        onTogglePlay={togglePlay}
        onStep={step}
        onPlaybackRateChange={setPlaybackRate}
      />
    </WorkspaceTemplate>
  )
}
