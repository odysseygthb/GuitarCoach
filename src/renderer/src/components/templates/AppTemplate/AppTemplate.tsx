import type { ReactNode } from 'react'
import { AppFooter, AppHeader } from '@/components/organisms'
import styles from './AppTemplate.module.css'

interface AppTemplateProps {
  actions?: ReactNode
  children: ReactNode
}

/** Спільна рамка всіх сторінок: шапка, вміст, підвал. */
export function AppTemplate({ actions, children }: AppTemplateProps) {
  return (
    <div className={styles.app}>
      <AppHeader actions={actions} />
      <main className={styles.main}>{children}</main>
      <AppFooter />
    </div>
  )
}
