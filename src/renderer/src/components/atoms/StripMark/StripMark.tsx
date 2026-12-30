import { cx } from '@/lib/cx'
import styles from './StripMark.module.css'

interface StripMarkProps {
  kind: 'beat' | 'firstBeat' | 'onset' | 'playhead'
  /** Відстань від лівого краю смуги: від 0 до 1. */
  position: number
}

/** Позначка на смузі часу; батьківський елемент має `position: relative`. */
export function StripMark({ kind, position }: StripMarkProps) {
  return (
    <span
      className={cx(styles.mark, styles[kind])}
      data-kind={kind}
      style={{ left: `${position * 100}%` }}
    />
  )
}
