const LOCALE = 'uk-UA'
const UNITS = ['Б', 'КБ', 'МБ', 'ГБ'] as const

const wholeNumber = new Intl.NumberFormat(LOCALE, { maximumFractionDigits: 0 })
const oneDecimal = new Intl.NumberFormat(LOCALE, { maximumFractionDigits: 1 })
const twoDecimals = new Intl.NumberFormat(LOCALE, { maximumFractionDigits: 2 })

export function formatFileSize(bytes: number): string {
  let value = bytes
  let unit = 0
  while (value >= 1024 && unit < UNITS.length - 1) {
    value /= 1024
    unit += 1
  }
  return `${oneDecimal.format(value)} ${UNITS[unit]}`
}

export function formatCount(count: number): string {
  return oneDecimal.format(count)
}

export function formatFrameRate(frameRate: number): string {
  return `${twoDecimals.format(frameRate)} к/с`
}

/** Амплітуда від 0 до 1 у децибелах відносно повної гучності. */
export function formatDecibels(amplitude: number): string {
  return `${oneDecimal.format(20 * Math.log10(amplitude))} дБ`
}

/** Ціле число відсотків. */
export function formatPercent(percent: number): string {
  return `${oneDecimal.format(percent)} %`
}

export function formatMilliseconds(seconds: number): string {
  return `${wholeNumber.format(seconds * 1000)} мс`
}

export function formatPlaybackRate(rate: number): string {
  return `${twoDecimals.format(rate)}×`
}
