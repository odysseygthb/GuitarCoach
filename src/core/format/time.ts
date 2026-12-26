/** Секунди у вигляді `хв:сс.мс`, з годинами за потреби. */
export function formatTime(seconds: number): string {
  const totalMs = Number.isFinite(seconds) ? Math.max(0, Math.round(seconds * 1000)) : 0
  const ms = totalMs % 1000
  const totalSeconds = Math.floor(totalMs / 1000)
  const hours = Math.floor(totalSeconds / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)

  const tail = `${pad(totalSeconds % 60)}.${pad(ms, 3)}`
  return hours > 0 ? `${hours}:${pad(minutes)}:${tail}` : `${minutes}:${tail}`
}

function pad(value: number, length = 2): string {
  return String(value).padStart(length, '0')
}
