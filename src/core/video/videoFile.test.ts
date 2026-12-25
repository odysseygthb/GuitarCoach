import { describe, expect, it } from 'vitest'
import { isVideoFile } from './videoFile'

describe('isVideoFile', () => {
  it.each([
    [{ name: 'riff.mp4', type: 'video/mp4' }, true],
    [{ name: 'RIFF.MKV', type: '' }, true],
    [{ name: 'riff.mp3', type: 'audio/mpeg' }, false],
    [{ name: 'riff.mp4', type: 'text/plain' }, false],
    [{ name: 'mp4', type: '' }, false],
  ])('%o → %s', (file, expected) => {
    expect(isVideoFile(file)).toBe(expected)
  })
})
