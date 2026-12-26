import type { ReactNode } from 'react'
import { AppTemplate } from '../AppTemplate/AppTemplate'
import styles from './WorkspaceTemplate.module.css'

interface WorkspaceTemplateProps {
  actions: ReactNode
  notice?: ReactNode
  sidebar: ReactNode
  children: ReactNode
}

/** Робоча область із бічною панеллю. */
export function WorkspaceTemplate({ actions, notice, sidebar, children }: WorkspaceTemplateProps) {
  return (
    <AppTemplate actions={actions}>
      <div className={styles.stack}>
        {notice}
        <div className={styles.columns}>
          <div className={styles.content}>{children}</div>
          <aside className={styles.sidebar}>{sidebar}</aside>
        </div>
      </div>
    </AppTemplate>
  )
}
