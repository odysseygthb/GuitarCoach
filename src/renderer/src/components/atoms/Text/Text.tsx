import type { ReactNode } from 'react'
import { cx } from '@/lib/cx'
import styles from './Text.module.css'

interface TextProps {
  as?: 'p' | 'span'
  muted?: boolean
  small?: boolean
  children: ReactNode
}

export function Text({ as: Tag = 'p', muted = false, small = false, children }: TextProps) {
  return (
    <Tag className={cx(styles.text, muted && styles.muted, small && styles.small)}>{children}</Tag>
  )
}
