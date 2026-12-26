import { type RefObject, useEffect, useEffectEvent } from 'react'

/** Викликає `onFrame` із часом кожного показаного кадру, зокрема після перемотування. */
export function useVideoFrames(
  videoRef: RefObject<HTMLVideoElement | null>,
  onFrame: (mediaTime: number) => void,
) {
  const handleFrame = useEffectEvent(onFrame)

  useEffect(() => {
    const video = videoRef.current
    if (!video) return

    const listen = () =>
      video.requestVideoFrameCallback((_now, { mediaTime }) => {
        handleFrame(mediaTime)
        handle = listen()
      })
    let handle = listen()

    return () => video.cancelVideoFrameCallback(handle)
  }, [videoRef])
}
