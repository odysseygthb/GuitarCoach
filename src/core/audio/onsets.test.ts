import { describe, expect, it } from 'vitest'
import { ANALYSIS_SAMPLE_RATE } from './audioTrack'
import { detectOnsets, pickPeaks } from './onsets'
import { pluckedTrack, whiteNoise } from './testSignals'

/** Допустима похибка в секундах: значно менша за помітну на слух неточність ритму. */
const TOLERANCE = 0.012

function expectOnsets(actual: number[], expected: number[]) {
  const summary = `знайдено: ${actual.map((time) => time.toFixed(3)).join(', ')}`
  expect(actual, summary).toHaveLength(expected.length)
  expected.forEach((time, index) => {
    expect(Math.abs(actual[index]! - time), summary).toBeLessThan(TOLERANCE)
  })
}

describe('detectOnsets', () => {
  it.each([
    ['низька струна E', 82.4],
    ['відкрита струна E', 329.6],
    ['високі лади', 880],
  ])('знаходить повторення однієї ноти: %s', (_name, frequency) => {
    const times = [0.2, 0.7, 0.95, 1.2, 1.45, 2]
    const track = pluckedTrack(
      3,
      times.map((time) => ({ time, frequency })),
      0.003,
    )
    expectOnsets(detectOnsets(track), times)
  })

  it('розрізняє шістнадцяті за темпу 180', () => {
    const scale = [220, 246.9, 261.6, 293.7, 329.6, 349.2, 392, 440]
    const times = Array.from({ length: 24 }, (_, index) => 0.2 + (index * 60) / 180 / 4)
    const plucks = times.map((time, index) => ({ time, frequency: scale[index % 8]! }))
    expectOnsets(detectOnsets(pluckedTrack(3, plucks)), times)
  })

  it('чує тиху ноту після гучної', () => {
    const track = pluckedTrack(2, [
      { time: 0.3, frequency: 220, amplitude: 0.4 },
      { time: 0.8, frequency: 293.7, amplitude: 0.04 },
    ])
    expectOnsets(detectOnsets(track), [0.3, 0.8])
  })

  it('удар по шести струнах рахує як одну атаку', () => {
    const chord = [82.4, 123.5, 164.8, 207.7, 246.9, 329.6]
    const plucks = [0.3, 0.8, 1.3].flatMap((time) =>
      chord.map((frequency, string) => ({
        time: time + string * 0.004,
        frequency,
        amplitude: 0.1,
      })),
    )
    // Удар триває 20 мс, його середина — через 10 мс після першої струни.
    expectOnsets(detectOnsets(pluckedTrack(2, plucks, 0.002)), [0.31, 0.81, 1.31])
  })

  it('не залежить від гучності запису', () => {
    const track = pluckedTrack(2, [
      { time: 0.3, frequency: 220 },
      { time: 1, frequency: 330 },
    ])
    const quiet = { ...track, samples: track.samples.map((sample) => sample * 0.01) }
    expectOnsets(detectOnsets(quiet), detectOnsets(track))
    expectOnsets(detectOnsets(quiet), [0.3, 1])
  })

  it('відлічує час від початку відео, коли звук починається пізніше', () => {
    const track = pluckedTrack(2, [{ time: 0.5, frequency: 220 }])
    expectOnsets(detectOnsets({ ...track, startTime: 0.478 }), [0.978])
  })

  it('не приймає вібрато за нові ноти', () => {
    let phase = 0
    const samples = Float32Array.from({ length: 3 * ANALYSIS_SAMPLE_RATE }, (_, index) => {
      const time = index / ANALYSIS_SAMPLE_RATE
      const frequency = 330 * (1 + 0.02 * Math.sin(2 * Math.PI * 6 * time))
      phase += (2 * Math.PI * frequency) / ANALYSIS_SAMPLE_RATE
      if (time < 0.3) return 0
      return 0.3 * Math.exp(0.3 - time) * (Math.sin(phase) + 0.5 * Math.sin(2 * phase))
    })
    expectOnsets(detectOnsets({ samples, sampleRate: ANALYSIS_SAMPLE_RATE, startTime: 0 }), [0.3])
  })

  it('не знаходить атак у тиші, шумі та надто короткому записі', () => {
    const detect = (samples: Float32Array) =>
      detectOnsets({ samples, sampleRate: ANALYSIS_SAMPLE_RATE, startTime: 0 })
    expect(detect(new Float32Array(ANALYSIS_SAMPLE_RATE))).toEqual([])
    expect(detect(whiteNoise(10, 0.01))).toEqual([])
    expect(detect(whiteNoise(0.01, 0.5))).toEqual([])
    expect(detect(new Float32Array())).toEqual([])
  })

  it('запис, що починається посеред ноти, не має зайвої атаки', () => {
    const track = pluckedTrack(2, [
      { time: 0, frequency: 220 },
      { time: 1, frequency: 220 },
    ])
    const trimmed = { ...track, samples: track.samples.slice(track.sampleRate / 2) }
    expectOnsets(detectOnsets(trimmed), [0.5])
  })
})

describe('pickPeaks', () => {
  it('з близьких піків лишає вищий, а з рівних — перший', () => {
    const values = new Float32Array(100)
    values[20] = 0.3
    values[23] = 0.5
    values[60] = 0.4
    values[61] = 0.4
    const times = pickPeaks({ values, offset: 1, step: 0.01 })
    expect(times.map((time) => Number(time.toFixed(2)))).toEqual([1.23, 1.6])
  })
})
