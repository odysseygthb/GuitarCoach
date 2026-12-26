import type { ReactNode } from 'react'
import styles from './Heading.module.css'

interface HeadingProps {
  level: 1 | 2
  children: ReactNode
}

export function Heading({ level, children }: HeadingProps) {
  const Tag = `h${level}` as const
  return <Tag className={styles[Tag]}>{children}</Tag>
}
