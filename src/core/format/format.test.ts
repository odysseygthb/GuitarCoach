import { describe, expect, it } from 'vitest'
import {
  formatCount,
  formatDecibels,
  formatFileSize,
  formatFrameRate,
  formatMilliseconds,
  formatPercent,
  formatPlaybackRate,
} from './number'
import { formatTime } from './time'

describe('formatTime', () => {
  it.each([
    [0, '0:00.000'],
    [61.5, '1:01.500'],
    [59.9996, '1:00.000'],
    [3723.042, '1:02:03.042'],
    [Number.NaN, '0:00.000'],
    [Number.POSITIVE_INFINITY, '0:00.000'],
  ])('%d → %s', (seconds, expected) => {
    expect(formatTime(seconds)).toBe(expected)
  })
})

describe('числа', () => {
  it('форматує українською', () => {
    expect(formatFileSize(512)).toBe('512 Б')
    expect(formatFileSize(1.5 * 1024 ** 2)).toBe('1,5 МБ')
    expect(formatCount(12_500)).toMatch(/^12\s500$/)
    expect(formatFrameRate(30000 / 1001)).toBe('29,97 к/с')
    expect(formatDecibels(1)).toBe('0 дБ')
    expect(formatDecibels(0.5)).toMatch(/^[-−]6 дБ$/)
    expect(formatPercent(82)).toBe('82 %')
    expect(formatMilliseconds(0.0124)).toBe('12 мс')
    expect(formatPlaybackRate(0.25)).toBe('0,25×')
  })
})
