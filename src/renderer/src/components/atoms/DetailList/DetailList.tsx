import type { ReactNode } from 'react'
import styles from './DetailList.module.css'

/** Список властивостей «назва — значення». */
export function DetailList({ children }: { children: ReactNode }) {
  return <dl className={styles.list}>{children}</dl>
}
