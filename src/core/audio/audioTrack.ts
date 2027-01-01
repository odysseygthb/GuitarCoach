/**
 * Частота дискретизації для аналізу. Атаки нот гітари добре видно до 11 кГц,
 * а нижча частота вдвічі зменшує пам'ять порівняно з 44,1 кГц.
 */
export const ANALYSIS_SAMPLE_RATE = 22_050

/** Пік, нижчий за цей рівень (−60 дБ), вважаємо тишею. */
const SILENCE_PEAK = 0.001

/** Одноканальний звук, готовий до аналізу. */
export interface AudioTrack {
  samples: Float32Array
  sampleRate: number
  /** Коли на шкалі часу відео звучить перший відлік, у секундах. */
  startTime: number
}

export function audioDuration({ samples, sampleRate }: AudioTrack): number {
  return samples.length / sampleRate
}

/** Зводить канали в один, усереднюючи їх. */
export function mixToMono(channels: readonly Float32Array[]): Float32Array {
  const mono = new Float32Array(channels[0]?.length ?? 0)
  for (const channel of channels) {
    for (let index = 0; index < mono.length; index += 1) {
      mono[index] = (mono[index] ?? 0) + (channel[index] ?? 0) / channels.length
    }
  }
  return mono
}

/** Найбільша амплітуда: 1 відповідає повній гучності. */
export function peakLevel(samples: Float32Array): number {
  let peak = 0
  for (const sample of samples) peak = Math.max(peak, Math.abs(sample))
  return peak
}

export function isSilent(peak: number): boolean {
  return peak < SILENCE_PEAK
}
