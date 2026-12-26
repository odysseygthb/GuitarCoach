const LOCALE = 'uk-UA'
const UNITS = ['Б', 'КБ', 'МБ', 'ГБ'] as const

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

export function formatFrameRate(frameRate: number): string {
  return `${twoDecimals.format(frameRate)} к/с`
}

export function formatPlaybackRate(rate: number): string {
  return `${twoDecimals.format(rate)}×`
}
