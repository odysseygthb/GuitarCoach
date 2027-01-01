/** Синтетичні сигнали для тестів: записів гри в репозиторії немає. */
import { ANALYSIS_SAMPLE_RATE, type AudioTrack } from './audioTrack'

const HARMONICS = 12
const ATTACK_SECONDS = 0.002

export interface Pluck {
  time: number
  frequency: number
  amplitude?: number
}

/** Щипок струни: гармоніки з різкою атакою, високі згасають швидше. */
function addPluck(samples: Float32Array, { time, frequency, amplitude = 0.3 }: Pluck): void {
  const start = Math.round(time * ANALYSIS_SAMPLE_RATE)
  for (let index = start; index < samples.length; index += 1) {
    const elapsed = (index - start) / ANALYSIS_SAMPLE_RATE
    let value = 0
    for (let harmonic = 1; harmonic <= HARMONICS; harmonic += 1) {
      if (harmonic * frequency >= ANALYSIS_SAMPLE_RATE / 2) break
      const decay = Math.exp(-3 * elapsed * (1 + 0.3 * harmonic))
      value += (Math.sin(2 * Math.PI * harmonic * frequency * elapsed) / harmonic) * decay
    }
    samples[index]! += amplitude * value * Math.min(1, elapsed / ATTACK_SECONDS)
  }
}

export function pluckedTrack(
  duration: number,
  plucks: readonly Pluck[],
  noiseLevel = 0,
): AudioTrack {
  const samples = whiteNoise(duration, noiseLevel)
  for (const pluck of plucks) addPluck(samples, pluck)
  return { samples, sampleRate: ANALYSIS_SAMPLE_RATE, startTime: 0 }
}

/** Відтворюваний білий шум: генератор завжди починає з того самого числа. */
export function whiteNoise(duration: number, level: number): Float32Array {
  let state = 1
  return Float32Array.from({ length: Math.round(duration * ANALYSIS_SAMPLE_RATE) }, () => {
    state = (state * 16_807) % 2_147_483_647
    return level * ((state / 2_147_483_647) * 2 - 1)
  })
}
