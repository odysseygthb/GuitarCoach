import { formatTime } from '@core/format/time'
import styles from './TimeCode.module.css'

export function TimeCode({ seconds }: { seconds: number }) {
  return <span className={styles.timeCode}>{formatTime(seconds)}</span>
}
