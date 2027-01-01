import { describe, expect, it } from 'vitest'
import { audioDuration, isSilent, mixToMono, peakLevel } from './audioTrack'

describe('mixToMono', () => {
  it('усереднює канали й не змінює вхідні дані', () => {
    const left = Float32Array.of(1, 0.5, 0)
    const right = Float32Array.of(0, 0.5, -1)
    expect([...mixToMono([left, right])]).toEqual([0.5, 0.5, -0.5])
    expect([...left]).toEqual([1, 0.5, 0])
  })

  it('залишає один канал без змін', () => {
    expect([...mixToMono([Float32Array.of(0.25, -0.75)])]).toEqual([0.25, -0.75])
  })

  it('без каналів повертає порожню доріжку', () => {
    expect(mixToMono([])).toHaveLength(0)
  })
})

describe('рівень і тривалість', () => {
  it("враховує від'ємні піки", () => {
    expect(peakLevel(Float32Array.of(0.25, -0.5, 0))).toBe(0.5)
    expect(peakLevel(new Float32Array())).toBe(0)
  })

  it('відрізняє тишу від тихої гри', () => {
    expect(isSilent(0)).toBe(true)
    expect(isSilent(0.0005)).toBe(true)
    expect(isSilent(0.01)).toBe(false)
  })

  it('рахує тривалість у секундах', () => {
    expect(
      audioDuration({ samples: new Float32Array(33_075), sampleRate: 22_050, startTime: 1 }),
    ).toBe(1.5)
  })
})
