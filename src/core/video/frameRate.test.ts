import { describe, expect, it } from 'vitest'
import { estimateFrameRate } from './frameRate'

const framesAt = (frameRate: number, count = 40) =>
  Array.from({ length: count }, (_, index) => Math.floor((index / frameRate) * 1e6) / 1e6)

describe('estimateFrameRate', () => {
  it.each([24, 25, 30000 / 1001, 30, 50, 60000 / 1001, 60])('розпізнає %d к/с', (frameRate) => {
    expect(estimateFrameRate(framesAt(frameRate))).toBe(frameRate)
  })

  it('стійка до пропущених кадрів і перемотування', () => {
    const times = framesAt(30).filter((_, index) => index % 9 !== 4)
    expect(estimateFrameRate([...times, 10, 10.033333, 3, 3.033333])).toBe(30)
  })

  it('залишає нестандартну частоту без змін', () => {
    expect(estimateFrameRate(framesAt(15))).toBeCloseTo(15, 2)
  })

  it('не вгадує, коли кадрів замало', () => {
    expect(estimateFrameRate([])).toBeNull()
    expect(estimateFrameRate(framesAt(30, 5))).toBeNull()
  })
})
