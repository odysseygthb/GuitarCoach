import { ANALYSIS_SAMPLE_RATE, type AudioTrack, mixToMono } from '@core/audio/audioTrack'
import { readAudioStart } from '@core/mp4/audioStart'

/** Chromium не читає в пам'ять файли близько 2 ГБ; 1900 МБ перевірено в Electron 45. */
const MAX_FILE_SIZE = 1900 * 1024 ** 2

export type AudioError = 'too-large' | 'unreadable' | 'undecodable'

export type AudioExtraction = { track: AudioTrack } | { error: AudioError }

/**
 * Декодує звук відеофайлу й зводить його в один канал із частотою аналізу.
 * Декодер відкидає паузу перед початком звуку, тому її прочитано окремо.
 */
export async function extractAudioTrack(file: File): Promise<AudioExtraction> {
  if (file.size > MAX_FILE_SIZE) return { error: 'too-large' }

  let data: ArrayBuffer
  try {
    data = await file.arrayBuffer()
  } catch {
    return { error: 'unreadable' }
  }

  // Читаємо до декодування: decodeAudioData забирає буфер собі.
  const startTime = readAudioStart(data)

  try {
    // decodeAudioData сам приводить звук до частоти контексту.
    const context = new OfflineAudioContext(1, 1, ANALYSIS_SAMPLE_RATE)
    const buffer = await context.decodeAudioData(data)
    const channels = Array.from({ length: buffer.numberOfChannels }, (_, index) =>
      buffer.getChannelData(index),
    )
    return { track: { samples: mixToMono(channels), sampleRate: buffer.sampleRate, startTime } }
  } catch {
    // Chromium не розрізняє файл без звуку й непідтримуваний кодек.
    return { error: 'undecodable' }
  }
}
