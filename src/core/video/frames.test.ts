import { describe, expect, it } from 'vitest'
import { frameIndexAt, stepFrame } from './frames'

describe('frameIndexAt', () => {
  it('не губить кадр через обрізаний до мікросекунд час', () => {
    expect(frameIndexAt(0.033333, 30)).toBe(1)
    expect(frameIndexAt(0.066666, 30)).toBe(2)
  })

  it.each([30000 / 1001, 25, 60])('сталий на довгому відео (%d к/с)', (frameRate) => {
    const index = 20_000
    const truncated = Math.floor((index / frameRate) * 1e6) / 1e6
    expect(frameIndexAt(truncated, frameRate)).toBe(index)
  })
})

describe('stepFrame', () => {
  const base = { duration: 2, frameRate: 30 }

  it('проходить кожен кадр рівно один раз в обидва боки', () => {
    let time = 0
    for (let index = 1; index < 60; index += 1) {
      time = stepFrame({ ...base, time, direction: 1 })
      expect(frameIndexAt(time, 30)).toBe(index)
    }
    for (let index = 58; index >= 0; index -= 1) {
      time = stepFrame({ ...base, time, direction: -1 })
      expect(frameIndexAt(time, 30)).toBe(index)
    }
  })

  it('не виходить за межі відео', () => {
    expect(frameIndexAt(stepFrame({ ...base, time: 0, direction: -1 }), 30)).toBe(0)
    const last = stepFrame({ ...base, time: 2, direction: 1 })
    expect(frameIndexAt(last, 30)).toBe(59)
    expect(last).toBeLessThan(2)
  })
})
