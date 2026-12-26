export const PLAYBACK_RATES = [0.25, 0.5, 0.75, 1] as const

export type PlaybackRate = (typeof PLAYBACK_RATES)[number]

export const DEFAULT_PLAYBACK_RATE: PlaybackRate = 1
