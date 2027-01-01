import { describe, expect, it } from 'vitest'
import { readAudioStart } from './audioStart'
import { box, editList, file, longEditList, movie, RATE, text, track, u32, u64 } from './testBoxes'

describe('readAudioStart', () => {
  it('бере паузу зі списку монтажу звуку, а не відео', () => {
    const video = track(
      'vide',
      editList([
        [300, -1],
        [8000, 1024],
      ]),
    )
    const audio = track(
      'soun',
      editList([
        [478, -1],
        [7521, 0],
      ]),
    )
    expect(readAudioStart(file(movie(video, audio)))).toBe(0.478)
    expect(readAudioStart(file(movie(audio, video)))).toBe(0.478)
  })

  it('знаходить опис фільму після даних, зокрема з 64-бітним розміром', () => {
    const audio = track(
      'soun',
      editList([
        [250, -1],
        [1000, 0],
      ]),
    )
    const largeData = [...u32(1), ...text('mdat'), ...u64(20), ...u32(7)]
    expect(readAudioStart(file(largeData, movie(audio)))).toBe(0.25)
  })

  it('підтримує версію 1 заголовка і списку', () => {
    const header = box('mvhd', u32(0x01000000), u64(0), u64(0), u32(600))
    const audio = track(
      'soun',
      longEditList([
        [150, -1],
        [150, -1],
        [6000, 2112],
      ]),
    )
    expect(readAudioStart(file(box('moov', header, audio)))).toBe(0.5)
  })

  it('повертає 0, коли паузи на початку немає', () => {
    expect(readAudioStart(file(movie(track('soun'))))).toBe(0)
    // Ненульовий час лише пропускає службовий початок AAC: декодер робить це сам.
    expect(readAudioStart(file(movie(track('soun', editList([[8000, 1024]])))))).toBe(0)
    const pauseInside = editList([
      [1000, 0],
      [500, -1],
      [1000, 48_000],
    ])
    expect(readAudioStart(file(movie(track('soun', pauseInside))))).toBe(0)
    expect(readAudioStart(file(movie(track('soun', editList([[500, -1]])))))).toBe(0)
  })

  it('повертає 0 для файлу без звуку, іншого формату й порожнього файлу', () => {
    expect(
      readAudioStart(
        file(
          movie(
            track(
              'vide',
              editList([
                [300, -1],
                [1, 0],
              ]),
            ),
          ),
        ),
      ),
    ).toBe(0)
    expect(readAudioStart(Uint8Array.from([0x1a, 0x45, 0xdf, 0xa3, ...u64(5)]).buffer)).toBe(0)
    expect(readAudioStart(new ArrayBuffer(0))).toBe(0)
  })

  it('не падає на обрізаному файлі', () => {
    const audio = track(
      'soun',
      editList([
        [478, -1],
        [7521, 0],
      ]),
    )
    const bytes = file(movie(audio))
    for (let length = 0; length < bytes.byteLength; length += 1) {
      expect(readAudioStart(bytes.slice(0, length))).toBe(0)
    }
    // Список обіцяє більше фрагментів, ніж містить.
    const broken = box('edts', box('elst', u32(0), u32(9), u32(478), u32(-1), RATE))
    expect(readAudioStart(file(movie(track('soun', broken))))).toBe(0)
    expect(readAudioStart(file(movie(track('soun', box('edts', box('elst'))))))).toBe(0)
  })
})
