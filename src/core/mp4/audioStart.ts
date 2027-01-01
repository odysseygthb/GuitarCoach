import { type Box, findBox, findFirst, readType } from './boxes'

const FULL_BOX_HEADER = 4

/**
 * Початок звуку на шкалі часу відео, у секундах. Програвач відтворює звук із цією
 * паузою, а декодована доріжка її не містить.
 *
 * Паузу записано порожніми фрагментами на початку списку монтажу (`elst`).
 * Якщо їх немає або це не MP4 чи MOV, повертає 0.
 */
export function readAudioStart(data: ArrayBuffer): number {
  const view = new DataView(data)
  try {
    const movie = findFirst(view, { start: 0, end: view.byteLength }, ({ type }) => type === 'moov')
    const track =
      movie && findFirst(view, movie, (box) => box.type === 'trak' && isAudioTrack(view, box))
    if (!track) return 0

    const timescale = readMovieTimescale(view, movie)
    const edits = findBox(view, track, ['edts', 'elst'])
    return edits && timescale > 0 ? leadingPause(view, edits) / timescale : 0
  } catch (error) {
    // Читання за межами обрізаного файлу не має заважати аналізу.
    if (error instanceof RangeError) return 0
    throw error
  }
}

function isAudioTrack(view: DataView, track: Box): boolean {
  const handler = findBox(view, track, ['mdia', 'hdlr'])
  return handler !== null && readType(view, handler.start + FULL_BOX_HEADER + 4) === 'soun'
}

/** Одиниць часу фільму за секунду: саме в них записано тривалість фрагментів. */
function readMovieTimescale(view: DataView, movie: Box): number {
  const header = findBox(view, movie, ['mvhd'])
  if (!header) return 0
  // Перед полем два значення дати: по 8 байтів у версії 1, по 4 у версії 0.
  const datesSize = view.getUint8(header.start) === 1 ? 16 : 8
  return view.getUint32(header.start + FULL_BOX_HEADER + datesSize)
}

/** Сумарна тривалість порожніх фрагментів до першого звуку. */
function leadingPause(view: DataView, edits: Box): number {
  const isLong = view.getUint8(edits.start) === 1
  const entrySize = isLong ? 20 : 12
  const count = view.getUint32(edits.start + FULL_BOX_HEADER)
  let position = edits.start + FULL_BOX_HEADER + 4
  let pause = 0

  for (let index = 0; index < count && position + entrySize <= edits.end; index += 1) {
    const duration = isLong ? Number(view.getBigUint64(position)) : view.getUint32(position)
    const mediaTime = isLong ? view.getBigInt64(position + 8) : view.getInt32(position + 4)
    // Час −1 позначає порожній фрагмент.
    if (Number(mediaTime) !== -1) return pause
    pause += duration
    position += entrySize
  }
  // Після пауз немає жодного фрагмента зі звуком: довіряти списку не можна.
  return 0
}
