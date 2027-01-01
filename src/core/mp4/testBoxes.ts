/** Мінімальні файли MP4 для тестів: справжніх відео в репозиторії немає. */
export const u32 = (value: number) => [24, 16, 8, 0].map((shift) => (value >>> shift) & 0xff)
export const u64 = (value: number) => [...u32(value < 0 ? -1 : 0), ...u32(value)]
export const text = (value: string) => [...value].map((char) => char.charCodeAt(0))
export const box = (type: string, ...content: number[][]) => {
  const body = content.flat()
  return [...u32(body.length + 8), ...text(type), ...body]
}

type Edit = [duration: number, mediaTime: number]

export const RATE = u32(0x10000)
export const editList = (edits: Edit[]) =>
  box(
    'edts',
    box('elst', u32(0), u32(edits.length), ...edits.map((e) => [...e.flatMap(u32), ...RATE])),
  )
export const longEditList = (edits: Edit[]) =>
  box(
    'edts',
    box(
      'elst',
      u32(0x01000000),
      u32(edits.length),
      ...edits.map((e) => [...e.flatMap(u64), ...RATE]),
    ),
  )
export const track = (handler: string, edits: number[] = []) =>
  box('trak', box('tkhd', u32(0)), edits, box('mdia', box('hdlr', u32(0), u32(0), text(handler))))

const movieHeader = box('mvhd', u32(0), u32(0), u32(0), u32(1000))
export const movie = (...tracks: number[][]) => box('moov', movieHeader, ...tracks)
export const file = (...boxes: number[][]) =>
  Uint8Array.from([...box('ftyp', text('isom')), ...boxes.flat()]).buffer
