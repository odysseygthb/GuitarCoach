/** Запас на округлення часу кадру: браузер обрізає його до мікросекунд. */
const FRAME_EPSILON = 0.05

export type FrameDirection = -1 | 1

/** Номер кадру (від нуля), який показано в момент `time`. */
export function frameIndexAt(time: number, frameRate: number): number {
  return Math.max(0, Math.floor(time * frameRate + FRAME_EPSILON))
}

/** Час середини кадру: перехід туди не залежить від похибки на межі кадрів. */
export function frameCenter(index: number, frameRate: number): number {
  return (index + 0.5) / frameRate
}

export interface StepFrameOptions {
  time: number
  duration: number
  frameRate: number
  direction: FrameDirection
}

/** Час, на який треба перейти, щоб показати сусідній кадр. */
export function stepFrame({ time, duration, frameRate, direction }: StepFrameOptions): number {
  const lastFrame = Math.max(0, Math.ceil(duration * frameRate - FRAME_EPSILON) - 1)
  const target = frameIndexAt(time, frameRate) + direction
  return frameCenter(Math.min(Math.max(target, 0), lastFrame), frameRate)
}
