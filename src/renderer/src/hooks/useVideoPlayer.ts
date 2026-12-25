import { useRef, useState } from 'react'
import { DEFAULT_FRAME_RATE, estimateFrameRate } from '@core/video/frameRate'
import { type FrameDirection, stepFrame } from '@core/video/frames'
import { DEFAULT_PLAYBACK_RATE, type PlaybackRate } from '@core/video/playbackRates'
import { useVideoFrames } from './useVideoFrames'

/** Скільки кадрів відтворення потрібно, щоб один раз виміряти частоту. */
const FRAME_SAMPLE_SIZE = 40

export interface VideoMetadata {
  duration: number
  width: number
  height: number
}

export type VideoError = 'unsupported' | 'no-video-track'

/** Стан і керування елементом `<video>`. Джерело істини — сам елемент. */
export function useVideoPlayer() {
  const videoRef = useRef<HTMLVideoElement>(null)
  const frameTimes = useRef<number[]>([])

  const [metadata, setMetadata] = useState<VideoMetadata | null>(null)
  const [error, setError] = useState<VideoError | null>(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [playbackRate, setPlaybackRateState] = useState<PlaybackRate>(DEFAULT_PLAYBACK_RATE)
  const [measuredFrameRate, setMeasuredFrameRate] = useState<number | null>(null)

  const frameRate = measuredFrameRate ?? DEFAULT_FRAME_RATE

  useVideoFrames(videoRef, (mediaTime) => {
    // Під час перемотування сюди ще надходять кадри з попередньої позиції.
    if (videoRef.current?.seeking) return
    setCurrentTime(mediaTime)

    if (measuredFrameRate !== null || videoRef.current?.paused) return
    frameTimes.current.push(mediaTime)
    if (frameTimes.current.length >= FRAME_SAMPLE_SIZE) {
      setMeasuredFrameRate(estimateFrameRate(frameTimes.current))
      frameTimes.current = []
    }
  })

  const seek = (time: number) => {
    const video = videoRef.current
    if (!video) return
    video.currentTime = time
    setCurrentTime(time)
  }

  const togglePlay = () => {
    const video = videoRef.current
    if (!video) return
    if (video.paused) {
      // Про помилку декодування повідомляє onError, а пауза під час запуску не є помилкою.
      video.play().catch(() => undefined)
    } else {
      video.pause()
    }
  }

  const step = (direction: FrameDirection) => {
    const video = videoRef.current
    if (!video || !metadata) return
    video.pause()
    const { duration } = metadata
    // Відлік від показаного кадру: на паузі він може випереджати video.currentTime.
    seek(stepFrame({ time: currentTime, duration, frameRate, direction }))
  }

  const setPlaybackRate = (rate: PlaybackRate) => {
    if (videoRef.current) videoRef.current.playbackRate = rate
    setPlaybackRateState(rate)
  }

  const videoEvents = {
    onLoadedMetadata: () => {
      const video = videoRef.current
      if (!video) return
      const { duration, videoWidth: width, videoHeight: height } = video
      // Коли відеокодек не підтримується, Chromium може відкрити лише звук.
      if (width === 0) setError('no-video-track')
      else setMetadata({ duration: Number.isFinite(duration) ? duration : 0, width, height })
    },
    onError: () => setError('unsupported'),
    onPlay: () => setIsPlaying(true),
    onPause: () => setIsPlaying(false),
    onEnded: () => setIsPlaying(false),
  }

  return {
    videoRef,
    videoEvents,
    metadata,
    error,
    isPlaying,
    currentTime,
    playbackRate,
    frameRate,
    isFrameRateMeasured: measuredFrameRate !== null,
    seek,
    togglePlay,
    step,
    setPlaybackRate,
  }
}
