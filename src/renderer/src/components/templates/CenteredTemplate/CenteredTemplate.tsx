import type { ReactNode } from 'react'
import { AppTemplate } from '../AppTemplate/AppTemplate'
import styles from './CenteredTemplate.module.css'

/** Один блок посередині вікна. */
export function CenteredTemplate({ children }: { children: ReactNode }) {
  return (
    <AppTemplate>
      <div className={styles.center}>
        <div className={styles.content}>{children}</div>
      </div>
    </AppTemplate>
  )
}
