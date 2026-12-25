import type { ReactNode } from 'react'
import { Heading } from '@/components/atoms'
import styles from './AppHeader.module.css'

export function AppHeader({ actions }: { actions?: ReactNode }) {
  return (
    <header className={styles.header}>
      <Heading level={1}>GuitarCoach</Heading>
      {actions}
    </header>
  )
}
