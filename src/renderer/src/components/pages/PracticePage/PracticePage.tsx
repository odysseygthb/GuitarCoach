import { Alert, FilePicker, RhythmStrip } from '@/components/molecules'
import {
  AudioDetails,
  RhythmDetails,
  ShortcutsPanel,
  TempoSettings,
  TimingDetails,
  VideoDetails,
  VideoPlayer,
} from '@/components/organisms'
import { WorkspaceTemplate } from '@/components/templates'
import { useAudioTrack } from '@/hooks/useAudioTrack'
import { useBeatGrid } from '@/hooks/useBeatGrid'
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
  const onsets = onsetDetection && 'onsets' in onsetDetection ? onsetDetection.onsets : []
  const { bpm, offset, grid, subdivision, setBpm, setOffset, setSubdivision } = useBeatGrid(
    onsets[0] ?? 0,
  )

  usePlayerShortcuts({ onTogglePlay: togglePlay, onStep: step })

  const duration = metadata?.duration ?? 0
  const isReady = metadata !== null && error === null
  const hasRhythm = isReady && onsets.length > 0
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
          {hasRhythm && (
            <TempoSettings
              bpm={bpm}
              offset={offset}
              currentTime={currentTime}
              duration={duration}
              onBpmChange={setBpm}
              onOffsetChange={setOffset}
            />
          )}
          {hasRhythm && grid && (
            <TimingDetails
              onsets={onsets}
              grid={grid}
              subdivision={subdivision}
              onSubdivisionChange={setSubdivision}
            />
          )}
          <ShortcutsPanel />
        </>
      }
    >
      <VideoPlayer
        src={video.url}
        videoRef={videoRef}
        videoEvents={videoEvents}
        duration={duration}
        currentTime={currentTime}
        isPlaying={isPlaying}
        isReady={isReady}
        playbackRate={playbackRate}
        strip={
          hasRhythm && (
            <RhythmStrip
              currentTime={currentTime}
              duration={duration}
              onsets={onsets}
              grid={grid}
            />
          )
        }
        onSeek={seek}
        onTogglePlay={togglePlay}
        onStep={step}
        onPlaybackRateChange={setPlaybackRate}
      />
    </WorkspaceTemplate>
  )
}
