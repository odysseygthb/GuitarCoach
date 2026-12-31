import { describe, expect, it } from 'vitest'
import { detectOnsets } from '../audio/onsets'
import { pluckedTrack } from '../audio/testSignals'
import type { BeatGrid } from './beatGrid'
import { measureTiming, summarizeTiming, timingTolerance } from './timing'

const grid: BeatGrid = { bpm: 120, offset: 0.5 }

describe('measureTiming', () => {
  it('визначає напрямок відхилення від найближчої долі', () => {
    const timings = measureTiming([0.5, 0.94, 1.56], grid, 1)
    expect(timings.map(({ verdict }) => verdict)).toEqual(['onTime', 'early', 'late'])
    expect(timings[1]!.deviation).toBeCloseTo(-0.06, 9)
    expect(timings[2]!.deviation).toBeCloseTo(0.06, 9)
  })

  it('порівнює з поділеною долею', () => {
    const verdict = (time: number, subdivision: 1 | 2 | 3 | 4) =>
      measureTiming([time], grid, subdivision)[0]!.verdict
    expect(verdict(0.75, 1)).not.toBe('onTime')
    expect(verdict(0.75, 2)).toBe('onTime')
    expect(verdict(0.5 + 0.5 / 3, 3)).toBe('onTime')
    expect(verdict(0.625, 4)).toBe('onTime')
  })

  it('оцінює затакт перед першою долею', () => {
    expect(measureTiming([0.05], grid, 1)[0]).toMatchObject({ verdict: 'late' })
    expect(measureTiming([0.25], grid, 2)[0]).toMatchObject({ verdict: 'onTime' })
  })

  it('включає межу допуску', () => {
    const verdicts = measureTiming([0.97, 1.03, 0.969, 1.031], grid, 1).map((t) => t.verdict)
    expect(verdicts).toEqual(['onTime', 'onTime', 'early', 'late'])
  })

  it('не накопичує похибку в довгому записі', () => {
    const long: BeatGrid = { bpm: 93, offset: 0.3 }
    const [timing] = measureTiming([0.3 + (5579 * 60) / 93], long, 4)
    expect(timing!.deviation).toBeCloseTo(0, 9)
  })
})

describe('timingTolerance', () => {
  it('звужується на дрібній сітці', () => {
    expect(timingTolerance({ bpm: 60, offset: 0 }, 2)).toBe(0.03)
    // Шістнадцята за темпу 240 триває 62,5 мс.
    expect(timingTolerance({ bpm: 240, offset: 0 }, 4)).toBeCloseTo(0.015625, 9)
  })
})

describe('summarizeTiming', () => {
  it('рахує оцінку, середнє відхилення та схильність', () => {
    const summary = summarizeTiming(measureTiming([0.5, 1.01, 1.54, 2.05], grid, 1))!
    expect(summary.counts).toEqual({ early: 0, onTime: 2, late: 2 })
    expect(summary.score).toBe(50)
    expect(summary.meanDeviation).toBeCloseTo(0.025, 9)
    expect(summary.bias).toBeCloseTo(0.025, 9)
  })

  it('медіана не зважає на поодинокий промах', () => {
    const summary = summarizeTiming(measureTiming([0.5, 1, 1.3], grid, 1))!
    expect(summary.bias).toBeCloseTo(0, 9)
  })

  it('не округлює до 100, коли є промах', () => {
    const onsets = Array.from({ length: 300 }, (_, index) => 0.5 + index * 0.5)
    expect(summarizeTiming(measureTiming(onsets, grid, 1))!.score).toBe(100)
    onsets[7]! += 0.1
    expect(summarizeTiming(measureTiming(onsets, grid, 1))!.score).toBe(99)
  })

  it('без атак оцінки немає', () => {
    expect(summarizeTiming([])).toBeNull()
  })

  it('знаходить запізнілі й ранні ноти в синтетичному записі', () => {
    const shifts = [0, 0, 0.06, 0, -0.06, 0, 0, 0.06]
    const plucks = shifts.map((shift, index) => ({
      time: 0.5 + index * 0.25 + shift,
      frequency: index % 2 ? 220 : 293.7,
    }))
    const onsets = detectOnsets(pluckedTrack(3, plucks, 0.002))
    const verdicts = measureTiming(onsets, grid, 2).map(({ verdict }) => verdict)
    expect(verdicts).toEqual(
      shifts.map((shift) => (shift === 0 ? 'onTime' : shift < 0 ? 'early' : 'late')),
    )
  })
})
