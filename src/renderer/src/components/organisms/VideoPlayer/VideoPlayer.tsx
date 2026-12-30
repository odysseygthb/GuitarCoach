import type { ComponentProps, ReactNode, RefObject } from 'react'
import type { PlaybackRate } from '@core/video/playbackRates'
import type { FrameDirection } from '@core/video/frames'
import { Card } from '@/components/atoms'
import { PlaybackRateControl, Timeline, TransportControls } from '@/components/molecules'
import styles from './VideoPlayer.module.css'

interface VideoPlayerProps {
  src: string
  videoRef: RefObject<HTMLVideoElement | null>
  videoEvents: Pick<
    ComponentProps<'video'>,
    'onLoadedMetadata' | 'onError' | 'onPlay' | 'onPause' | 'onEnded'
  >
  duration: number
  currentTime: number
  isPlaying: boolean
  isReady: boolean
  playbackRate: PlaybackRate
  /** Додаткова смуга під шкалою часу. */
  strip?: ReactNode
  onSeek: (time: number) => void
  onTogglePlay: () => void
  onStep: (direction: FrameDirection) => void
  onPlaybackRateChange: (rate: PlaybackRate) => void
}

export function VideoPlayer({
  src,
  videoRef,
  videoEvents,
  duration,
  currentTime,
  isPlaying,
  isReady,
  playbackRate,
  strip,
  onSeek,
  onTogglePlay,
  onStep,
  onPlaybackRateChange,
}: VideoPlayerProps) {
  return (
    <Card>
      <video
        ref={videoRef}
        className={styles.video}
        src={src}
        preload="auto"
        playsInline
        aria-label="Відео гри"
        onClick={onTogglePlay}
        {...videoEvents}
      />
      <Timeline currentTime={currentTime} duration={duration} disabled={!isReady} onSeek={onSeek} />
      {strip}
      <div className={styles.controls}>
        <TransportControls
          isPlaying={isPlaying}
          disabled={!isReady}
          onTogglePlay={onTogglePlay}
          onStep={onStep}
        />
        <PlaybackRateControl value={playbackRate} onChange={onPlaybackRateChange} />
      </div>
    </Card>
  )
}
