import { describe, expect, it } from 'vitest'
import { beatInterval, beatsBetween } from './beatGrid'

describe('beatInterval', () => {
  it('переводить темп у тривалість долі', () => {
    expect(beatInterval(120)).toBe(0.5)
    expect(beatInterval(60)).toBe(1)
  })
})

describe('beatsBetween', () => {
  const indices = (...args: Parameters<typeof beatsBetween>) =>
    beatsBetween(...args).map(({ index }) => index)

  it('відлічує долі від зсуву', () => {
    expect(beatsBetween({ bpm: 120, offset: 0.25 }, 0, 1.5)).toEqual([
      { index: 0, time: 0.25 },
      { index: 1, time: 0.75 },
      { index: 2, time: 1.25 },
    ])
  })

  it('продовжує сітку перед першою долею', () => {
    expect(beatsBetween({ bpm: 60, offset: 2.5 }, 0, 3)).toEqual([
      { index: -2, time: 0.5 },
      { index: -1, time: 1.5 },
      { index: 0, time: 2.5 },
    ])
  })

  it('включає обидві межі попри похибку округлення', () => {
    expect(indices({ bpm: 100, offset: 0.1 }, 0.1 + 3 * 0.6, 0.1 + 6 * 0.6)).toEqual([3, 4, 5, 6])
  })

  it('не накопичує похибку в довгому записі', () => {
    const beats = beatsBetween({ bpm: 93, offset: 0.3 }, 0, 3600)
    expect(beats).toHaveLength(5580)
    expect(beats.at(-1)?.time).toBeCloseTo(0.3 + (5579 * 60) / 93, 9)
  })

  it('порожня, коли в проміжку немає долей', () => {
    expect(indices({ bpm: 60, offset: 0 }, 1.2, 1.8)).toEqual([])
    expect(indices({ bpm: 60, offset: 0 }, 2, 1)).toEqual([])
  })
})
