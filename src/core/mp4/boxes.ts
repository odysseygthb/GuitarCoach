/** Блок MP4 або MOV: тип і межі вмісту без заголовка. */
export interface Box {
  type: string
  start: number
  end: number
}

const HEADER_SIZE = 8
const LARGE_HEADER_SIZE = 16

/**
 * Сусідні блоки в проміжку від `start` до `end`. Зупиняється на першому
 * пошкодженому: для файлу іншого формату результат зазвичай порожній.
 */
function* readBoxes(view: DataView, start: number, end: number): Generator<Box> {
  let position = start
  while (position + HEADER_SIZE <= end) {
    const box = readBox(view, position, end)
    if (!box) return
    yield box
    position = box.end
  }
}

/** Перший блок у проміжку, що задовольняє умову. */
export function findFirst(
  view: DataView,
  range: { start: number; end: number },
  matches: (box: Box) => boolean,
): Box | null {
  for (const box of readBoxes(view, range.start, range.end)) {
    if (matches(box)) return box
  }
  return null
}

/** Перший вкладений блок за шляхом типів, наприклад `['mdia', 'hdlr']`. */
export function findBox(view: DataView, parent: Box, path: readonly string[]): Box | null {
  let current = parent
  for (const type of path) {
    const child = findFirst(view, current, (box) => box.type === type)
    if (!child) return null
    current = child
  }
  return current
}

export function readType(view: DataView, position: number): string {
  return String.fromCharCode(...[0, 1, 2, 3].map((index) => view.getUint8(position + index)))
}

function readBox(view: DataView, position: number, limit: number): Box | null {
  const type = readType(view, position + 4)
  let size = view.getUint32(position)
  let headerSize = HEADER_SIZE
  if (size === 1) {
    // Розмір понад 4 ГБ записано окремим 64-бітним полем після типу.
    if (position + LARGE_HEADER_SIZE > limit) return null
    size = Number(view.getBigUint64(position + HEADER_SIZE))
    headerSize = LARGE_HEADER_SIZE
  } else if (size === 0) {
    // Нуль означає «до кінця файлу».
    size = limit - position
  }
  const end = position + size
  return size < headerSize || end > limit ? null : { type, start: position + headerSize, end }
}
